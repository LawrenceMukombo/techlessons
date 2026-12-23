import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import type {
  DailyQuestItem,
  FlashcardItem,
  GuardianOverview,
  LessonContent,
  LiveSessionRecord,
  NotificationRecord,
  ProjectSubmissionRecord,
  UserProfile,
  UserRole,
} from '../shared/types.js';
import { logAudit, mapUserRow, updateUserStreakAndGamification } from './helpers.js';

export interface PremiumAuthedRequest extends Request {
  user?: UserProfile;
  token?: string;
}

const paramStr = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] || '' : v || '');

// In-memory SSE subscribers keyed by userId
const sseClients = new Map<string, Set<Response>>();

export function pushNotification(
  db: DatabaseSync,
  userId: string,
  type: string,
  title: string,
  body: string,
  linkTab: string | null = null
): NotificationRecord {
  const id = `notif-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO notifications (id, user_id, type, title, body, link_tab, read_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`
  ).run(id, userId, type, title, body, linkTab, createdAt);

  const record: NotificationRecord = {
    id,
    userId,
    type,
    title,
    body,
    linkTab,
    readAt: null,
    createdAt,
  };

  const subs = sseClients.get(userId);
  if (subs) {
    const payload = `event: notification\ndata: ${JSON.stringify(record)}\n\n`;
    for (const res of subs) {
      try {
        res.write(payload);
      } catch {
        subs.delete(res);
      }
    }
  }
  return record;
}

interface RouterDeps {
  db: DatabaseSync;
  requireAuth: (req: PremiumAuthedRequest, res: Response, next: NextFunction) => void;
  requireActiveProfile: (req: PremiumAuthedRequest, res: Response, next: NextFunction) => void;
  requireRole: (roles: UserRole[]) => (req: PremiumAuthedRequest, res: Response, next: NextFunction) => void;
}

export function createPremiumRouter({ db, requireAuth, requireActiveProfile, requireRole }: RouterDeps): Router {
  const router = express.Router();

  const ok = (res: Response, data: unknown, message = 'Operation completed successfully.', status = 200) =>
    res.status(status).json({ success: true, message, data });
  const fail = (res: Response, status: number, message: string, code: string) =>
    res.status(status).json({ success: false, message, code });

  // =========================================================================
  // 1. BOOKMARKS & PERSONAL STUDY NOTES (OFFLINE-SYNC READY)
  // =========================================================================
  router.get('/api/bookmarks', requireAuth, (req: PremiumAuthedRequest, res) => {
    const rows = db
      .prepare('SELECT lesson_id, created_at FROM user_bookmarks WHERE user_id = ? ORDER BY created_at DESC')
      .all(req.user!.id) as Array<{ lesson_id: string; created_at: string }>;
    return ok(res, {
      lessonIds: rows.map((r) => r.lesson_id),
      bookmarks: rows.map((r) => ({ lessonId: r.lesson_id, createdAt: r.created_at })),
    });
  });

  router.post('/api/bookmarks/:lessonId', requireActiveProfile, (req: PremiumAuthedRequest, res) => {
    const lessonId = paramStr(req.params.lessonId);
    const exists = db.prepare('SELECT id FROM lessons WHERE id = ?').get(lessonId);
    if (!exists) return fail(res, 404, 'Lesson not found.', 'NOT_FOUND');

    const existing = db
      .prepare('SELECT lesson_id FROM user_bookmarks WHERE user_id = ? AND lesson_id = ?')
      .get(req.user!.id, lessonId);
    if (existing) {
      db.prepare('DELETE FROM user_bookmarks WHERE user_id = ? AND lesson_id = ?').run(req.user!.id, lessonId);
      return ok(res, { lessonId, bookmarked: false }, 'Bookmark removed.');
    }
    db.prepare('INSERT INTO user_bookmarks (user_id, lesson_id, created_at) VALUES (?, ?, ?)').run(
      req.user!.id,
      lessonId,
      new Date().toISOString()
    );
    return ok(res, { lessonId, bookmarked: true }, 'Lesson bookmarked.');
  });

  router.get('/api/notes', requireAuth, (req: PremiumAuthedRequest, res) => {
    const rows = db
      .prepare('SELECT lesson_id, content, updated_at FROM user_notes WHERE user_id = ? ORDER BY updated_at DESC')
      .all(req.user!.id) as Array<{ lesson_id: string; content: string; updated_at: string }>;
    const notes: Record<string, { content: string; updatedAt: string }> = {};
    for (const r of rows) {
      notes[r.lesson_id] = { content: r.content, updatedAt: r.updated_at };
    }
    return ok(res, { notes });
  });

  router.put('/api/notes/:lessonId', requireActiveProfile, (req: PremiumAuthedRequest, res) => {
    const lessonId = paramStr(req.params.lessonId);
    const parsed = z.object({ content: z.string().max(4000) }).safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Note content is too long or invalid.', 'VALIDATION_ERROR');
    const exists = db.prepare('SELECT id FROM lessons WHERE id = ?').get(lessonId);
    if (!exists) return fail(res, 404, 'Lesson not found.', 'NOT_FOUND');

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO user_notes (id, user_id, lesson_id, content, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, lesson_id) DO UPDATE SET
         content = excluded.content,
         updated_at = excluded.updated_at`
    ).run(`note-${crypto.randomUUID()}`, req.user!.id, lessonId, parsed.data.content.trim(), now);
    return ok(res, { lessonId, content: parsed.data.content.trim(), updatedAt: now }, 'Study note saved.');
  });

  // =========================================================================
  // 2. REAL-TIME NOTIFICATION CENTER (SSE + REST)
  // =========================================================================
  router.get('/api/notifications/stream', (req: Request, res: Response) => {
    const queryToken = typeof req.query.token === 'string' ? req.query.token : '';
    const authHeader = req.headers.authorization || '';
    const token = queryToken || (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '');
    if (!token) return res.status(401).end();

    const row = db
      .prepare(
        `SELECT u.* FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ? AND s.expires_at > ?`
      )
      .get(token, new Date().toISOString()) as Record<string, unknown> | undefined;
    if (!row) return res.status(401).end();

    const user = mapUserRow(row);
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(`event: connected\ndata: ${JSON.stringify({ userId: user.id })}\n\n`);

    let set = sseClients.get(user.id);
    if (!set) {
      set = new Set();
      sseClients.set(user.id, set);
    }
    set.add(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      set?.delete(res);
      if (set && set.size === 0) sseClients.delete(user.id);
    });
  });

  router.get('/api/notifications', requireAuth, (req: PremiumAuthedRequest, res) => {
    const rows = db
      .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 40')
      .all(req.user!.id) as Array<Record<string, unknown>>;
    const notifications: NotificationRecord[] = rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      type: String(r.type),
      title: String(r.title),
      body: String(r.body),
      linkTab: r.link_tab ? String(r.link_tab) : null,
      readAt: r.read_at ? String(r.read_at) : null,
      createdAt: String(r.created_at),
    }));
    const unreadCount = notifications.filter((n) => !n.readAt).length;
    return ok(res, { notifications, unreadCount });
  });

  router.patch('/api/notifications/read-all', requireAuth, (req: PremiumAuthedRequest, res) => {
    db.prepare('UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL').run(
      new Date().toISOString(),
      req.user!.id
    );
    return ok(res, { readAll: true }, 'All notifications marked as read.');
  });

  // =========================================================================
  // 3. PUBLIC VERIFIABLE CERTIFICATES (QR CODE LOOKUP)
  // =========================================================================
  router.get('/api/certificates/verify/:code', (req, res) => {
    const code = paramStr(req.params.code).trim().toUpperCase();
    const row = db
      .prepare(
        `SELECT c.*, u.display_name, s.name AS school_name, s.logo_text AS school_logo_text
         FROM certificates c
         JOIN users u ON u.id = c.user_id
         LEFT JOIN schools s ON s.id = c.school_id
         WHERE UPPER(c.certificate_code) = ?`
      )
      .get(code) as Record<string, unknown> | undefined;
    if (!row) {
      return fail(res, 404, 'Certificate verification code was not found.', 'CERTIFICATE_NOT_FOUND');
    }
    return ok(res, {
      verified: Number(row.revoked) === 0,
      certificate: {
        id: String(row.id),
        certificateCode: String(row.certificate_code),
        displayName: String(row.display_name),
        courseTitle: String(row.course_title),
        schoolName: row.school_name ? String(row.school_name) : 'DigiSpark Learning Platform',
        schoolLogoText: row.school_logo_text ? String(row.school_logo_text) : 'DS',
        averageMastery: Number(row.average_mastery),
        issuedAt: String(row.issued_at),
        revoked: Number(row.revoked) === 1,
        revokedReason: row.revoked_reason ? String(row.revoked_reason) : null,
      },
    });
  });

  // =========================================================================
  // 4. DAILY QUESTS, STREAK FREEZES & SPACED-REPETITION FLASHCARDS
  // =========================================================================
  function buildQuestsForUser(userId: string): { quests: DailyQuestItem[]; streakFreezes: number; arcadeXp: number } {
    const today = new Date().toISOString().slice(0, 10);
    const completedToday = (
      db
        .prepare("SELECT COUNT(*) AS c FROM lesson_progress WHERE user_id = ? AND completed = 1 AND substr(updated_at, 1, 10) = ?")
        .get(userId, today) as { c: number }
    ).c;
    const reviewsToday = (
      db
        .prepare("SELECT COUNT(*) AS c FROM flashcard_reviews WHERE user_id = ? AND substr(last_reviewed_at, 1, 10) = ?")
        .get(userId, today) as { c: number }
    ).c;
    const collabOrNoteToday =
      (
        db
          .prepare("SELECT COUNT(*) AS c FROM collaboration_requests WHERE sender_id = ? AND substr(created_at, 1, 10) = ?")
          .get(userId, today) as { c: number }
      ).c +
      (
        db
          .prepare("SELECT COUNT(*) AS c FROM user_notes WHERE user_id = ? AND substr(updated_at, 1, 10) = ?")
          .get(userId, today) as { c: number }
      ).c;

    const claims = new Set(
      (
        db
          .prepare('SELECT quest_id FROM daily_quest_claims WHERE user_id = ? AND quest_date = ?')
          .all(userId, today) as Array<{ quest_id: string }>
      ).map((r) => r.quest_id)
    );

    const gam = db
      .prepare('SELECT arcade_xp, streak_freezes FROM user_gamification WHERE user_id = ?')
      .get(userId) as { arcade_xp: number; streak_freezes: number } | undefined;

    const quests: DailyQuestItem[] = [
      {
        id: 'quest-lesson-1',
        title: 'Daily Lesson Explorer',
        description: 'Complete at least 1 interactive lesson today.',
        xpReward: 75,
        progress: Math.min(1, completedToday),
        target: 1,
        completed: completedToday >= 1,
        claimed: claims.has('quest-lesson-1'),
      },
      {
        id: 'quest-flashcards-3',
        title: 'Memory Spark Sprint',
        description: 'Review 3 spaced-repetition flashcards today.',
        xpReward: 60,
        progress: Math.min(3, reviewsToday),
        target: 3,
        completed: reviewsToday >= 3,
        claimed: claims.has('quest-flashcards-3'),
      },
      {
        id: 'quest-note-collab',
        title: 'Reflect & Connect',
        description: 'Save a study note on any lesson or start a collaboration thread today.',
        xpReward: 50,
        progress: Math.min(1, collabOrNoteToday),
        target: 1,
        completed: collabOrNoteToday >= 1,
        claimed: claims.has('quest-note-collab'),
      },
    ];

    return {
      quests,
      streakFreezes: gam?.streak_freezes ?? 1,
      arcadeXp: gam?.arcade_xp ?? 0,
    };
  }

  router.get('/api/quests', requireAuth, (req: PremiumAuthedRequest, res) => {
    return ok(res, buildQuestsForUser(req.user!.id));
  });

  router.post('/api/quests/:questId/claim', requireActiveProfile, (req: PremiumAuthedRequest, res) => {
    const questId = paramStr(req.params.questId);
    const today = new Date().toISOString().slice(0, 10);
    const { quests } = buildQuestsForUser(req.user!.id);
    const quest = quests.find((q) => q.id === questId);
    if (!quest) return fail(res, 404, 'Quest not found.', 'NOT_FOUND');
    if (!quest.completed) return fail(res, 400, 'Complete the quest goal before claiming XP.', 'QUEST_INCOMPLETE');
    if (quest.claimed) return fail(res, 409, 'Quest reward already claimed today.', 'ALREADY_CLAIMED');

    db.prepare(
      'INSERT INTO daily_quest_claims (user_id, quest_date, quest_id, xp_awarded, claimed_at) VALUES (?, ?, ?, ?, ?)'
    ).run(req.user!.id, today, questId, quest.xpReward, new Date().toISOString());

    const gam = updateUserStreakAndGamification(db, req.user!.id, { addArcadeXp: quest.xpReward });
    return ok(res, { questId, xpAwarded: quest.xpReward, gamification: gam }, `Claimed +${quest.xpReward} XP!`);
  });

  router.post('/api/gamification/streak-freeze', requireActiveProfile, (req: PremiumAuthedRequest, res) => {
    const cost = 100;
    const gam = db
      .prepare('SELECT arcade_xp, streak_freezes FROM user_gamification WHERE user_id = ?')
      .get(req.user!.id) as { arcade_xp: number; streak_freezes: number } | undefined;
    const currentXp = gam?.arcade_xp ?? 0;
    const currentFreezes = gam?.streak_freezes ?? 1;
    if (currentXp < cost) {
      return fail(res, 400, `You need at least ${cost} Arcade XP to equip a Streak Freeze.`, 'INSUFFICIENT_XP');
    }
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO user_gamification (user_id, arcade_xp, current_streak, last_active_date, missed_questions_json, streak_freezes, updated_at)
       VALUES (?, ?, 1, ?, '[]', ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         arcade_xp = MAX(0, arcade_xp - ?),
         streak_freezes = streak_freezes + 1,
         updated_at = excluded.updated_at`
    ).run(req.user!.id, Math.max(0, currentXp - cost), now.slice(0, 10), currentFreezes + 1, now, cost);

    return ok(
      res,
      { streakFreezes: currentFreezes + 1, arcadeXp: currentXp - cost },
      'Streak Freeze equipped! Your learning streak is protected on offline days.'
    );
  });

  router.get('/api/flashcards', requireAuth, (req: PremiumAuthedRequest, res) => {
    const lessonRows = db
      .prepare("SELECT id, title, content_json FROM lessons WHERE status = 'published' ORDER BY sort_order ASC LIMIT 24")
      .all() as Array<{ id: string; title: string; content_json: string }>;
    const reviewRows = db
      .prepare('SELECT * FROM flashcard_reviews WHERE user_id = ?')
      .all(req.user!.id) as Array<Record<string, unknown>>;
    const reviewMap = new Map(reviewRows.map((r) => [String(r.card_id), r]));
    const nowIso = new Date().toISOString();

    const cards: FlashcardItem[] = [];
    for (const l of lessonRows) {
      let content: LessonContent | null = null;
      try {
        content = JSON.parse(l.content_json) as LessonContent;
      } catch {
        continue;
      }
      const glossary = content.glossary || [];
      for (let i = 0; i < Math.min(2, glossary.length); i++) {
        const g = glossary[i];
        const cardId = `${l.id}:gloss:${i}`;
        const rev = reviewMap.get(cardId);
        const nextReviewAt = rev ? String(rev.next_review_at) : null;
        cards.push({
          cardId,
          lessonId: l.id,
          lessonTitle: l.title,
          front: `What does "${g.term}" mean?`,
          back: g.definition,
          due: !nextReviewAt || nextReviewAt <= nowIso,
          intervalDays: rev ? Number(rev.interval_days) : 0,
          repetitions: rev ? Number(rev.repetitions) : 0,
          nextReviewAt,
        });
      }
      if (glossary.length === 0 && content.objective) {
        const cardId = `${l.id}:obj`;
        const rev = reviewMap.get(cardId);
        const nextReviewAt = rev ? String(rev.next_review_at) : null;
        cards.push({
          cardId,
          lessonId: l.id,
          lessonTitle: l.title,
          front: `Key Goal: ${l.title}`,
          back: content.objective,
          due: !nextReviewAt || nextReviewAt <= nowIso,
          intervalDays: rev ? Number(rev.interval_days) : 0,
          repetitions: rev ? Number(rev.repetitions) : 0,
          nextReviewAt,
        });
      }
    }

    cards.sort((a, b) => Number(b.due) - Number(a.due));
    return ok(res, { cards: cards.slice(0, 30), dueCount: cards.filter((c) => c.due).length });
  });

  router.post('/api/flashcards/review', requireActiveProfile, (req: PremiumAuthedRequest, res) => {
    const parsed = z
      .object({
        cardId: z.string().min(3).max(120),
        rating: z.enum(['again', 'good', 'easy']),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Invalid flashcard rating.', 'VALIDATION_ERROR');

    const { cardId, rating } = parsed.data;
    const prev = db
      .prepare('SELECT * FROM flashcard_reviews WHERE user_id = ? AND card_id = ?')
      .get(req.user!.id, cardId) as Record<string, unknown> | undefined;

    let ease = prev ? Number(prev.ease_factor) : 2.5;
    let reps = prev ? Number(prev.repetitions) : 0;
    let intervalDays = prev ? Number(prev.interval_days) : 1;

    if (rating === 'again') {
      reps = 0;
      intervalDays = 1;
      ease = Math.max(1.3, ease - 0.2);
    } else if (rating === 'good') {
      reps += 1;
      intervalDays = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(intervalDays * ease);
    } else {
      reps += 1;
      ease = Math.min(3.0, ease + 0.15);
      intervalDays = reps === 1 ? 3 : Math.round(intervalDays * ease * 1.3);
    }

    const now = new Date();
    const nextReview = new Date(now.getTime() + intervalDays * 86400000).toISOString();
    db.prepare(
      `INSERT INTO flashcard_reviews (user_id, card_id, ease_factor, interval_days, repetitions, next_review_at, last_reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, card_id) DO UPDATE SET
         ease_factor = excluded.ease_factor,
         interval_days = excluded.interval_days,
         repetitions = excluded.repetitions,
         next_review_at = excluded.next_review_at,
         last_reviewed_at = excluded.last_reviewed_at`
    ).run(req.user!.id, cardId, ease, intervalDays, reps, nextReview, now.toISOString());

    updateUserStreakAndGamification(db, req.user!.id, { addArcadeXp: 10 });
    return ok(res, { cardId, intervalDays, repetitions: reps, nextReviewAt: nextReview }, 'Review recorded (+10 XP).');
  });

  // =========================================================================
  // 5. CHILD-SAFE SOCRATIC AI STUDY COACH
  // =========================================================================
  router.post('/api/tutor/ask', requireAuth, (req: PremiumAuthedRequest, res) => {
    const parsed = z
      .object({
        lessonId: z.string().min(1),
        question: z.string().trim().min(2).max(400),
        learningPath: z.enum(['explore', 'build', 'apply', 'beginner']).optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Please enter a short question for Sparky.', 'VALIDATION_ERROR');

    const row = db
      .prepare('SELECT id, title, summary, content_json FROM lessons WHERE id = ?')
      .get(parsed.data.lessonId) as { id: string; title: string; summary: string; content_json: string } | undefined;
    if (!row) return fail(res, 404, 'Lesson not found.', 'NOT_FOUND');

    const content = JSON.parse(row.content_json) as LessonContent;
    const qLower = parsed.data.question.toLowerCase();
    const pathKey = parsed.data.learningPath || req.user!.learningPath;

    // Guardrail: never leak quiz answers directly
    const askingForQuizAnswer =
      /\b(answer|which option|tell me the answer|cheat|letter a|letter b|letter c|letter d|quiz solution)\b/.test(qLower);

    let reply = '';
    const suggestions: string[] = [];

    if (askingForQuizAnswer) {
      const hint = content.guidedPractice?.hints?.[0] || content.objective;
      reply =
        `Great try! As your Socratic Study Coach, I won't spoil the quiz answer—because figuring it out yourself locks it into your memory! ` +
        `Here is a helpful nudge for "${row.title}": ${hint}. ` +
        `Try checking step 1 of the guided practice, then test your idea in the quiz!`;
      suggestions.push('Explain this lesson in simpler words', 'Give me a real-life example');
    } else {
      // Match glossary terms or explanation sentences
      const matchedTerm = (content.glossary || []).find(
        (g) => qLower.includes(g.term.toLowerCase()) || g.definition.toLowerCase().includes(qLower.slice(0, 12))
      );
      if (matchedTerm) {
        reply = `**${matchedTerm.term}** means: ${matchedTerm.definition}\n\nThink of it inside "${row.title}" like this: ${content.pathExamples?.[pathKey] || row.summary}`;
      } else if (/\b(simple|easy|explain|understand|confused|help)\b/.test(qLower)) {
        const cleanExp = (content.explanation?.[0] || row.summary).replace(/\*\*/g, '');
        reply = `Here is the simplest way to picture **${row.title}**:\n\n${cleanExp}\n\n**Everyday example:** ${content.pathExamples?.[pathKey] || row.summary}\n\nReady to try the first hands-on step?`;
      } else if (/\b(example|real life|why|use)\b/.test(qLower)) {
        reply = `In real life, **${row.title}** helps you do this:\n\n${content.pathExamples?.[pathKey] || row.summary}\n\n**Your mission goal:** ${content.objective}`;
      } else {
        const stepTip = content.guidedPractice?.steps?.[0] || content.explanation?.[0] || row.summary;
        const hintTip = content.guidedPractice?.hints?.[0] || 'Take it one step at a time in the interactive lab.';
        reply = `Good question about **${row.title}**!\n\nStart here: ${stepTip}\n\n**Coach Tip:** ${hintTip}\n\nWhat part would you like me to break down next?`;
      }
      suggestions.push('Give me a real-life example', 'Explain key vocabulary terms', 'Give me a gentle hint for the lab');
    }

    logAudit(db, req.user!, 'tutor_question', 'lesson', row.id, `Asked Socratic coach (${pathKey})`);
    return ok(res, { coachName: 'Sparky', reply, suggestions, moderated: true });
  });

  // =========================================================================
  // 6. OPEN-ENDED PROJECT SANDBOXES & TEACHER RUBRIC GRADING
  // =========================================================================
  router.get('/api/projects', requireAuth, (req: PremiumAuthedRequest, res) => {
    const isStaff = req.user!.role === 'teacher' || req.user!.role === 'admin';
    const rows = isStaff
      ? (db
          .prepare(
            `SELECT p.*, u.display_name AS author_name
             FROM project_submissions p
             JOIN users u ON u.id = p.user_id
             WHERE p.user_id = ? OR p.status IN ('submitted', 'graded')
             ORDER BY p.updated_at DESC LIMIT 80`
          )
          .all(req.user!.id) as Array<Record<string, unknown>>)
      : (db
          .prepare(
            `SELECT p.*, u.display_name AS author_name
             FROM project_submissions p
             JOIN users u ON u.id = p.user_id
             WHERE p.user_id = ?
             ORDER BY p.updated_at DESC LIMIT 40`
          )
          .all(req.user!.id) as Array<Record<string, unknown>>);

    const projects: ProjectSubmissionRecord[] = rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      authorName: r.author_name ? String(r.author_name) : undefined,
      classId: r.class_id ? String(r.class_id) : null,
      projectType: String(r.project_type) as ProjectSubmissionRecord['projectType'],
      title: String(r.title),
      payload: JSON.parse(String(r.payload_json || '{}')),
      status: String(r.status) as ProjectSubmissionRecord['status'],
      rubricClarity: r.rubric_clarity !== null && r.rubric_clarity !== undefined ? Number(r.rubric_clarity) : null,
      rubricAccuracy: r.rubric_accuracy !== null && r.rubric_accuracy !== undefined ? Number(r.rubric_accuracy) : null,
      rubricCreativity: r.rubric_creativity !== null && r.rubric_creativity !== undefined ? Number(r.rubric_creativity) : null,
      teacherFeedback: String(r.teacher_feedback || ''),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
    return ok(res, { projects });
  });

  router.post('/api/projects', requireActiveProfile, (req: PremiumAuthedRequest, res) => {
    const parsed = z
      .object({
        id: z.string().optional(),
        projectType: z.enum(['document', 'spreadsheet', 'code']),
        title: z.string().trim().min(2).max(120),
        payload: z.record(z.unknown()),
        status: z.enum(['draft', 'submitted']).default('draft'),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Invalid project data.', 'VALIDATION_ERROR');

    const now = new Date().toISOString();
    const enrollment = db
      .prepare('SELECT class_id FROM class_enrollments WHERE learner_id = ? LIMIT 1')
      .get(req.user!.id) as { class_id: string } | undefined;

    const projectId = parsed.data.id || `proj-${crypto.randomUUID()}`;
    const existing = db.prepare('SELECT user_id FROM project_submissions WHERE id = ?').get(projectId) as
      | { user_id: string }
      | undefined;
    if (existing && existing.user_id !== req.user!.id) {
      return fail(res, 403, 'You can only edit your own project.', 'FORBIDDEN');
    }

    if (existing) {
      db.prepare(
        `UPDATE project_submissions
         SET title = ?, payload_json = ?, status = ?, updated_at = ?
         WHERE id = ?`
      ).run(parsed.data.title, JSON.stringify(parsed.data.payload), parsed.data.status, now, projectId);
    } else {
      db.prepare(
        `INSERT INTO project_submissions (id, user_id, class_id, project_type, title, payload_json, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        projectId,
        req.user!.id,
        enrollment?.class_id || null,
        parsed.data.projectType,
        parsed.data.title,
        JSON.stringify(parsed.data.payload),
        parsed.data.status,
        now,
        now
      );
    }

    if (parsed.data.status === 'submitted') {
      updateUserStreakAndGamification(db, req.user!.id, { addArcadeXp: 40 });
      if (enrollment?.class_id) {
        const cls = db.prepare('SELECT teacher_id FROM classes WHERE id = ?').get(enrollment.class_id) as
          | { teacher_id: string }
          | undefined;
        if (cls?.teacher_id) {
          pushNotification(
            db,
            cls.teacher_id,
            'project_submitted',
            'New Project Submitted',
            `${req.user!.displayName} submitted "${parsed.data.title}" (${parsed.data.projectType}).`,
            'projects'
          );
        }
      }
    }

    return ok(
      res,
      { id: projectId, status: parsed.data.status },
      parsed.data.status === 'submitted' ? 'Project submitted for teacher rubric review (+40 XP)!' : 'Project draft saved.',
      existing ? 200 : 201
    );
  });

  router.patch(
    '/api/teacher/projects/:id/grade',
    requireAuth,
    requireRole(['teacher', 'admin']),
    (req: PremiumAuthedRequest, res) => {
      const id = paramStr(req.params.id);
      const parsed = z
        .object({
          rubricClarity: z.number().int().min(1).max(5),
          rubricAccuracy: z.number().int().min(1).max(5),
          rubricCreativity: z.number().int().min(1).max(5),
          teacherFeedback: z.string().trim().max(1000).default(''),
        })
        .safeParse(req.body);
      if (!parsed.success) return fail(res, 400, 'Rubric scores must be between 1 and 5.', 'VALIDATION_ERROR');

      const proj = db.prepare('SELECT id, user_id, title FROM project_submissions WHERE id = ?').get(id) as
        | { id: string; user_id: string; title: string }
        | undefined;
      if (!proj) return fail(res, 404, 'Project not found.', 'NOT_FOUND');

      db.prepare(
        `UPDATE project_submissions
         SET status = 'graded', rubric_clarity = ?, rubric_accuracy = ?, rubric_creativity = ?,
             teacher_feedback = ?, graded_by = ?, updated_at = ?
         WHERE id = ?`
      ).run(
        parsed.data.rubricClarity,
        parsed.data.rubricAccuracy,
        parsed.data.rubricCreativity,
        parsed.data.teacherFeedback,
        req.user!.id,
        new Date().toISOString(),
        id
      );

      pushNotification(
        db,
        proj.user_id,
        'project_graded',
        'Project Graded!',
        `${req.user!.displayName} reviewed your project "${proj.title}".`,
        'projects'
      );
      logAudit(db, req.user!, 'grade_project', 'project', id, `Graded "${proj.title}"`);
      return ok(res, { id, status: 'graded' }, 'Project graded and learner notified.');
    }
  );

  // =========================================================================
  // 7. LIVE CLASSROOM MODE (TEACHER-LED INTERACTIVE QUIZ & PACING)
  // =========================================================================
  function mapLiveSession(row: Record<string, unknown>): LiveSessionRecord {
    const stats = db
      .prepare(
        `SELECT COUNT(DISTINCT user_id) AS participants,
                COUNT(*) AS total_responses,
                SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correct_count
         FROM live_session_responses WHERE session_id = ?`
      )
      .get(String(row.id)) as { participants: number; total_responses: number; correct_count: number | null };
    return {
      id: String(row.id),
      classId: row.class_id ? String(row.class_id) : null,
      teacherId: String(row.teacher_id),
      teacherName: String(row.teacher_name || 'Teacher'),
      lessonId: String(row.lesson_id),
      lessonTitle: String(row.lesson_title || 'Lesson'),
      title: String(row.title),
      status: String(row.status) as LiveSessionRecord['status'],
      currentQuestionIndex: Number(row.current_question_index),
      joinCode: String(row.join_code),
      participantCount: stats.participants || 0,
      correctCount: stats.correct_count || 0,
      totalResponses: stats.total_responses || 0,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  router.get('/api/live-sessions/active', requireAuth, (_req, res) => {
    const rows = db
      .prepare(
        `SELECT ls.*, u.display_name AS teacher_name, l.title AS lesson_title
         FROM live_sessions ls
         JOIN users u ON u.id = ls.teacher_id
         JOIN lessons l ON l.id = ls.lesson_id
         WHERE ls.status IN ('waiting', 'active')
         ORDER BY ls.updated_at DESC LIMIT 10`
      )
      .all() as Array<Record<string, unknown>>;
    return ok(res, { sessions: rows.map(mapLiveSession) });
  });

  router.post('/api/live-sessions', requireAuth, requireRole(['teacher', 'admin']), (req: PremiumAuthedRequest, res) => {
    const parsed = z
      .object({
        lessonId: z.string().min(1),
        classId: z.string().nullable().optional(),
        title: z.string().trim().min(3).max(140),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Please choose a lesson and session title.', 'VALIDATION_ERROR');

    const lesson = db.prepare('SELECT id, title FROM lessons WHERE id = ?').get(parsed.data.lessonId) as
      | { id: string; title: string }
      | undefined;
    if (!lesson) return fail(res, 404, 'Lesson not found.', 'NOT_FOUND');

    const id = `live-${crypto.randomUUID()}`;
    const joinCode = `LIVE-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO live_sessions (id, class_id, teacher_id, lesson_id, title, status, current_question_index, join_code, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'active', 0, ?, ?, ?)`
    ).run(id, parsed.data.classId || null, req.user!.id, lesson.id, parsed.data.title, joinCode, now, now);

    if (parsed.data.classId) {
      const enrolled = db
        .prepare('SELECT learner_id FROM class_enrollments WHERE class_id = ?')
        .all(parsed.data.classId) as Array<{ learner_id: string }>;
      for (const e of enrolled) {
        pushNotification(
          db,
          e.learner_id,
          'live_session',
          'Live Classroom Started!',
          `${req.user!.displayName} launched "${parsed.data.title}" (Code: ${joinCode}).`,
          'live'
        );
      }
    }

    logAudit(db, req.user!, 'start_live_session', 'live_session', id, parsed.data.title);
    return ok(res, { id, joinCode }, 'Live Classroom session launched!', 201);
  });

  router.patch(
    '/api/live-sessions/:id/advance',
    requireAuth,
    requireRole(['teacher', 'admin']),
    (req: PremiumAuthedRequest, res) => {
      const id = paramStr(req.params.id);
      const parsed = z
        .object({
          currentQuestionIndex: z.number().int().min(0).max(20).optional(),
          status: z.enum(['waiting', 'active', 'ended']).optional(),
        })
        .safeParse(req.body);
      if (!parsed.success) return fail(res, 400, 'Invalid live session update.', 'VALIDATION_ERROR');

      const existing = db.prepare('SELECT * FROM live_sessions WHERE id = ?').get(id) as Record<string, unknown> | undefined;
      if (!existing) return fail(res, 404, 'Live session not found.', 'NOT_FOUND');

      const nextIdx = parsed.data.currentQuestionIndex ?? Number(existing.current_question_index);
      const nextStatus = parsed.data.status ?? String(existing.status);
      db.prepare('UPDATE live_sessions SET current_question_index = ?, status = ?, updated_at = ? WHERE id = ?').run(
        nextIdx,
        nextStatus,
        new Date().toISOString(),
        id
      );
      return ok(res, { id, currentQuestionIndex: nextIdx, status: nextStatus }, 'Live session updated.');
    }
  );

  router.post('/api/live-sessions/:id/respond', requireActiveProfile, (req: PremiumAuthedRequest, res) => {
    const id = paramStr(req.params.id);
    const parsed = z
      .object({
        questionIndex: z.number().int().min(0).max(20),
        selectedIndex: z.number().int().min(0).max(10),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Invalid response.', 'VALIDATION_ERROR');

    const session = db
      .prepare('SELECT ls.*, l.content_json FROM live_sessions ls JOIN lessons l ON l.id = ls.lesson_id WHERE ls.id = ?')
      .get(id) as { id: string; status: string; content_json: string } | undefined;
    if (!session || session.status !== 'active') {
      return fail(res, 400, 'This live session is no longer active.', 'SESSION_INACTIVE');
    }

    const content = JSON.parse(session.content_json) as LessonContent;
    const question = content.quiz?.[parsed.data.questionIndex];
    if (!question) return fail(res, 404, 'Quiz question not found.', 'NOT_FOUND');

    const isCorrect = question.correctIndex === parsed.data.selectedIndex;
    db.prepare(
      `INSERT INTO live_session_responses (id, session_id, user_id, question_index, selected_index, is_correct, answered_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(session_id, user_id, question_index) DO UPDATE SET
         selected_index = excluded.selected_index,
         is_correct = excluded.is_correct,
         answered_at = excluded.answered_at`
    ).run(
      `lsr-${crypto.randomUUID()}`,
      id,
      req.user!.id,
      parsed.data.questionIndex,
      parsed.data.selectedIndex,
      isCorrect ? 1 : 0,
      new Date().toISOString()
    );

    if (isCorrect) updateUserStreakAndGamification(db, req.user!.id, { addArcadeXp: 25 });
    return ok(res, { isCorrect, explanation: question.explanation }, isCorrect ? 'Correct! (+25 XP)' : 'Answer recorded.');
  });

  // =========================================================================
  // 8. DEDICATED PARENT / GUARDIAN PORTAL
  // =========================================================================
  function buildGuardianOverview(linkRow: Record<string, unknown>): GuardianOverview | null {
    const learner = db.prepare('SELECT * FROM users WHERE id = ?').get(String(linkRow.learner_id)) as
      | Record<string, unknown>
      | undefined;
    if (!learner) return null;

    const prog = db
      .prepare(
        `SELECT COUNT(CASE WHEN completed = 1 THEN 1 END) AS completed,
                COUNT(CASE WHEN mastered = 1 THEN 1 END) AS mastered,
                COALESCE(SUM(time_spent_seconds), 0) AS total_seconds,
                COALESCE(AVG(best_score), 0) AS avg_score
         FROM lesson_progress WHERE user_id = ?`
      )
      .get(String(learner.id)) as { completed: number; mastered: number; total_seconds: number; avg_score: number };

    const certRows = db
      .prepare(
        `SELECT c.*, s.name AS school_name, s.logo_text AS school_logo_text
         FROM certificates c
         LEFT JOIN schools s ON s.id = c.school_id
         WHERE c.user_id = ? ORDER BY c.issued_at DESC`
      )
      .all(String(learner.id)) as Array<Record<string, unknown>>;

    return {
      learnerId: String(learner.id),
      learnerName: String(learner.display_name),
      username: String(learner.username),
      learningPath: String(learner.learning_path) as GuardianOverview['learningPath'],
      consentStatus: String(learner.consent_status),
      guardianName: String(linkRow.guardian_name || ''),
      guardianContact: String(linkRow.guardian_contact || ''),
      weeklyGoalMinutes: Number(linkRow.weekly_goal_minutes || 60),
      verifiedAt: linkRow.verified_at ? String(linkRow.verified_at) : null,
      completedLessons: prog.completed || 0,
      masteredLessons: prog.mastered || 0,
      totalMinutesLearned: Math.round((prog.total_seconds || 0) / 60),
      averageScore: Math.round(prog.avg_score || 0),
      certificates: certRows.map((c) => ({
        id: String(c.id),
        certificateCode: String(c.certificate_code),
        userId: String(c.user_id),
        displayName: String(learner.display_name),
        courseTitle: String(c.course_title),
        schoolId: c.school_id ? String(c.school_id) : null,
        schoolName: c.school_name ? String(c.school_name) : null,
        schoolLogoText: c.school_logo_text ? String(c.school_logo_text) : null,
        averageMastery: Number(c.average_mastery),
        issuedAt: String(c.issued_at),
        revoked: Number(c.revoked) === 1,
        revokedReason: c.revoked_reason ? String(c.revoked_reason) : null,
      })),
    };
  }

  router.post('/api/guardian/link-code', requireAuth, (req: PremiumAuthedRequest, res) => {
    const existing = db
      .prepare('SELECT link_code, verified_at, weekly_goal_minutes FROM guardian_links WHERE learner_id = ?')
      .get(req.user!.id) as { link_code: string; verified_at: string | null; weekly_goal_minutes: number } | undefined;
    if (existing) {
      return ok(res, {
        linkCode: existing.link_code,
        verifiedAt: existing.verified_at,
        weeklyGoalMinutes: existing.weekly_goal_minutes,
      });
    }
    const linkCode = `GRD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    db.prepare(
      `INSERT INTO guardian_links (id, learner_id, link_code, weekly_goal_minutes, created_at)
       VALUES (?, ?, ?, 60, ?)`
    ).run(`glink-${crypto.randomUUID()}`, req.user!.id, linkCode, new Date().toISOString());
    return ok(res, { linkCode, verifiedAt: null, weeklyGoalMinutes: 60 }, 'Guardian Link Code generated.', 201);
  });

  router.post('/api/guardian/verify', (req, res) => {
    const parsed = z
      .object({
        linkCode: z.string().trim().min(5).max(32),
        guardianName: z.string().trim().min(2).max(80),
        guardianContact: z.string().trim().min(3).max(120),
        affirmativeConsent: z.boolean(),
        weeklyGoalMinutes: z.number().int().min(15).max(600).default(60),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Please fill in all guardian verification fields.', 'VALIDATION_ERROR');
    if (!parsed.data.affirmativeConsent) {
      return fail(res, 400, 'Parent/guardian consent checkbox must be confirmed.', 'CONSENT_REQUIRED');
    }

    const code = parsed.data.linkCode.toUpperCase();
    const link = db.prepare('SELECT * FROM guardian_links WHERE UPPER(link_code) = ?').get(code) as
      | Record<string, unknown>
      | undefined;
    if (!link) return fail(res, 404, 'Guardian Link Code not found.', 'NOT_FOUND');

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE guardian_links
       SET guardian_name = ?, guardian_contact = ?, weekly_goal_minutes = ?, verified_at = ?
       WHERE id = ?`
    ).run(parsed.data.guardianName, parsed.data.guardianContact, parsed.data.weeklyGoalMinutes, now, String(link.id));

    // Also verify minor consent on user account if pending
    db.prepare(
      `UPDATE users
       SET consent_status = 'verified', guardian_contact_hint = ?, updated_at = ?
       WHERE id = ? AND is_minor = 1 AND consent_status = 'pending_guardian_verification'`
    ).run(parsed.data.guardianContact, now, String(link.learner_id));

    const updated = db.prepare('SELECT * FROM guardian_links WHERE id = ?').get(String(link.id)) as Record<string, unknown>;
    const overview = buildGuardianOverview(updated);
    pushNotification(
      db,
      String(link.learner_id),
      'guardian_verified',
      'Guardian Linked & Verified',
      `${parsed.data.guardianName} connected to your DigiSpark Guardian Portal.`,
      'profile'
    );
    return ok(res, { overview }, 'Guardian verified successfully.');
  });

  router.get('/api/guardian/overview/:code', (req, res) => {
    const code = paramStr(req.params.code).trim().toUpperCase();
    const link = db.prepare('SELECT * FROM guardian_links WHERE UPPER(link_code) = ?').get(code) as
      | Record<string, unknown>
      | undefined;
    if (!link) return fail(res, 404, 'Guardian Link Code not found.', 'NOT_FOUND');
    const overview = buildGuardianOverview(link);
    if (!overview) return fail(res, 404, 'Learner record not found.', 'NOT_FOUND');
    return ok(res, { overview });
  });

  router.patch('/api/guardian/goal/:code', (req, res) => {
    const code = paramStr(req.params.code).trim().toUpperCase();
    const parsed = z.object({ weeklyGoalMinutes: z.number().int().min(15).max(600) }).safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Weekly goal must be between 15 and 600 minutes.', 'VALIDATION_ERROR');
    const link = db.prepare('SELECT * FROM guardian_links WHERE UPPER(link_code) = ?').get(code) as
      | Record<string, unknown>
      | undefined;
    if (!link) return fail(res, 404, 'Guardian Link Code not found.', 'NOT_FOUND');
    db.prepare('UPDATE guardian_links SET weekly_goal_minutes = ? WHERE id = ?').run(
      parsed.data.weeklyGoalMinutes,
      String(link.id)
    );
    return ok(res, { weeklyGoalMinutes: parsed.data.weeklyGoalMinutes }, 'Weekly study goal updated.');
  });

  // =========================================================================
  // 9. SELF-SERVICE CHANGE PASSWORD & ADMIN/TEACHER PASSWORD RESET
  // =========================================================================
  router.post('/api/auth/change-password', requireAuth, (req: PremiumAuthedRequest, res) => {
    const parsed = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return fail(res, 400, parsed.error.issues[0]?.message || 'Invalid password input.', 'VALIDATION_ERROR');
    }
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as
      | { password_hash: string }
      | undefined;
    if (!row || !bcrypt.compareSync(parsed.data.currentPassword, row.password_hash)) {
      return fail(res, 400, 'Current password is incorrect.', 'INVALID_PASSWORD');
    }
    const nextHash = bcrypt.hashSync(parsed.data.newPassword, 10);
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      nextHash,
      new Date().toISOString(),
      req.user!.id
    );
    logAudit(db, req.user!, 'PASSWORD_CHANGED', 'user', req.user!.id, 'User updated own password');
    return ok(res, { changed: true }, 'Password updated successfully.');
  });

  router.post(
    '/api/admin/users/:id/reset-password',
    requireAuth,
    requireRole(['admin', 'teacher']),
    (req: PremiumAuthedRequest, res) => {
      const targetId = paramStr(req.params.id);
      const parsed = z.object({ newPassword: z.string().min(8).max(128) }).safeParse(req.body);
      if (!parsed.success) {
        return fail(res, 400, 'New password must be at least 8 characters.', 'VALIDATION_ERROR');
      }
      const target = db.prepare('SELECT id, username, role FROM users WHERE id = ?').get(targetId) as
        | { id: string; username: string; role: string }
        | undefined;
      if (!target) return fail(res, 404, 'User not found.', 'NOT_FOUND');
      if (req.user!.role === 'teacher' && target.role !== 'learner') {
        return fail(res, 403, 'Teachers can only reset learner passwords.', 'FORBIDDEN');
      }
      const nextHash = bcrypt.hashSync(parsed.data.newPassword, 10);
      db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
        nextHash,
        new Date().toISOString(),
        targetId
      );
      logAudit(db, req.user!, 'PASSWORD_RESET_BY_STAFF', 'user', targetId, `Reset password for @${target.username}`);
      return ok(res, { userId: targetId, username: target.username }, `Password reset for @${target.username}.`);
    }
  );

  // =========================================================================
  // 10. ADMIN SAFE NON-SECRET PLATFORM BACKUP EXPORT (JSON)
  // =========================================================================
  router.get(
    '/api/admin/backup-export',
    requireAuth,
    requireRole(['admin']),
    (req: PremiumAuthedRequest, res) => {
      const snapshot = {
        exportedAt: new Date().toISOString(),
        exportedBy: req.user!.username,
        platform: 'DigiSpark',
        counts: {
          modules: (db.prepare('SELECT COUNT(*) AS c FROM modules').get() as { c: number }).c,
          lessons: (db.prepare('SELECT COUNT(*) AS c FROM lessons').get() as { c: number }).c,
          users: (db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c,
          scamStories: (db.prepare('SELECT COUNT(*) AS c FROM scam_stories').get() as { c: number }).c,
          customScamGames: (db.prepare('SELECT COUNT(*) AS c FROM scam_custom_games').get() as { c: number }).c,
          helplines: (db.prepare('SELECT COUNT(*) AS c FROM anti_fraud_helplines').get() as { c: number }).c,
          scormPackages: (db.prepare('SELECT COUNT(*) AS c FROM scorm_packages').get() as { c: number }).c,
        },
        modules: db.prepare('SELECT * FROM modules ORDER BY sort_order ASC').all(),
        lessons: db.prepare('SELECT id, module_id, slug, title, summary, status, version, updated_at FROM lessons').all(),
        schools: db.prepare('SELECT * FROM schools').all(),
        classes: db.prepare('SELECT * FROM classes').all(),
        scamStories: db.prepare('SELECT * FROM scam_stories ORDER BY created_at DESC').all(),
        scamComments: db.prepare('SELECT * FROM scam_story_comments ORDER BY created_at ASC').all(),
        customScamGames: db.prepare('SELECT * FROM scam_custom_games ORDER BY created_at DESC').all(),
        helplines: db.prepare('SELECT * FROM anti_fraud_helplines ORDER BY country ASC').all(),
        certificates: db.prepare('SELECT * FROM certificates ORDER BY issued_at DESC').all(),
      };
      logAudit(db, req.user!, 'BACKUP_EXPORTED', 'system', 'digispark', 'Downloaded JSON platform backup');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="digispark-backup-${new Date().toISOString().slice(0, 10)}.json"`
      );
      return res.send(JSON.stringify(snapshot, null, 2));
    }
  );

  return router;
}

import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import type {
  AntiFraudHelplineRecord,
  ScamCategoryId,
  ScamCommentRecord,
  ScamCustomGameRecord,
  ScamCustomGameType,
  ScamStoryRecord,
  UserProfile,
  UserRole,
} from '../shared/types.js';
import { logAudit } from './helpers.js';
import { SCAM_CATEGORIES } from './seedScams.js';

export interface ScamAuthedRequest extends Request {
  user?: UserProfile;
}

const MAX_COMMENTS_PER_STORY = 10;

const paramStr = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] || '' : v || '');

const VALID_CATEGORIES = [
  'mobile_money',
  'phishing_sms',
  'investment_crypto',
  'job_scholarship',
  'romance_social',
  'online_shopping',
  'impersonation_gov',
  'tech_support_ai',
] as const;

// Offline-safe multilingual phrase translator fallback for African & international languages
const LOCAL_PHRASE_MAP: Array<[RegExp, string]> = [
  [/\bmwashibukeni\b/gi, 'hello'],
  [/\bmulishani\b/gi, 'how are you'],
  [/\bbalinyengele\b|\bbalinyenga\b/gi, 'they scammed me'],
  [/\bindalama\b|\bndalama\b|\bpesa\b/gi, 'money'],
  [/\bfoni\b|\bsimu\b/gi, 'phone'],
  [/\bumulumbe\b|\buthenga\b|\bujumbe\b/gi, 'message'],
  [/\bubufi\b|\bbodza\b|\butapeli\b|\barnaque\b/gi, 'scam'],
  [/\bnamba ya nkama\b|\bchinsinsi\b|\bnamba ya siri\b/gi, 'PIN / secret code'],
  [/\bnatuma\b|\bninatumiza\b|\bnilituma\b/gi, 'I sent'],
  [/\bbonjour\b/gi, 'hello'],
  [/\bj'ai été arnaqué\b|\bje me suis fait arnaquer\b/gi, 'I was scammed'],
  [/\bargent\b/gi, 'money'],
  [/\bmot de passe\b/gi, 'password'],
  [/\bnilitapeliwa\b/gi, 'I was scammed'],
];

async function translateToEnglish(text: string, sourceLang: string): Promise<{ translatedText: string; engine: string }> {
  const clean = text.trim();
  if (!clean || sourceLang === 'en' || sourceLang === 'en-ZA' || sourceLang === 'en-US' || sourceLang === 'en-GB') {
    return { translatedText: clean, engine: 'passthrough' };
  }

  // Try free MyMemory translation API (2.5s timeout) for high-quality translation when online
  const iso = sourceLang.split('-')[0].toLowerCase();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 500))}&langpair=${encodeURIComponent(iso)}|en`;
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (resp.ok) {
      const json = (await resp.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
      const t = json.responseData?.translatedText?.trim();
      if (t && !t.toUpperCase().includes('INVALID LANGUAGE PAIR') && t.toLowerCase() !== clean.toLowerCase()) {
        return { translatedText: t, engine: 'online-translate' };
      }
    }
  } catch {
    // Fall back gracefully to local offline phrase translator
  }

  let local = clean;
  for (const [pattern, replacement] of LOCAL_PHRASE_MAP) {
    local = local.replace(pattern, replacement);
  }
  return {
    translatedText: local,
    engine: 'offline-dictionary',
  };
}

interface ScamRouterDeps {
  db: DatabaseSync;
  requireAuth: (req: ScamAuthedRequest, res: Response, next: NextFunction) => void;
  requireRole: (roles: UserRole[]) => (req: ScamAuthedRequest, res: Response, next: NextFunction) => void;
}

export function createScamRouter({ db, requireAuth, requireRole }: ScamRouterDeps): Router {
  const router = express.Router();

  const ok = (res: Response, data: unknown, message = 'Operation completed successfully.', status = 200) =>
    res.status(status).json({ success: true, message, data });
  const fail = (res: Response, status: number, message: string, code: string) =>
    res.status(status).json({ success: false, message, code });

  // Public anti-spam IP rate limiter for open guest story & comment submission
  const scamBuckets = new Map<string, { count: number; resetAt: number }>();
  const scamRateLimit = (maxCount: number, bucketKey: string) => (req: Request, res: Response, next: NextFunction) => {
    const key = `${bucketKey}:${req.ip || 'local'}`;
    const now = Date.now();
    if (scamBuckets.size > 500) {
      for (const [k, v] of scamBuckets) {
        if (now > v.resetAt) scamBuckets.delete(k);
      }
    }
    const b = scamBuckets.get(key);
    if (!b || now > b.resetAt) {
      scamBuckets.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
      return next();
    }
    b.count += 1;
    if (b.count > maxCount) {
      return fail(res, 429, 'Too many submissions in a short time. Please wait a few minutes.', 'RATE_LIMITED');
    }
    next();
  };

  // List categorized scam awareness stories + comments (publicly readable so everyone learns)
  router.get('/api/scams', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const sort = req.query.sort === 'most_liked' ? 'most_liked' : 'recent';

    const orderClause = sort === 'most_liked' ? 'likes_count DESC, created_at DESC' : 'created_at DESC';
    const rows = (
      category && category !== 'all'
        ? db
            .prepare(`SELECT * FROM scam_stories WHERE status = 'published' AND category = ? ORDER BY ${orderClause}`)
            .all(category)
        : db.prepare(`SELECT * FROM scam_stories WHERE status = 'published' ORDER BY ${orderClause}`).all()
    ) as Array<Record<string, unknown>>;

    const allComments = db
      .prepare('SELECT * FROM scam_story_comments ORDER BY created_at ASC')
      .all() as Array<Record<string, unknown>>;
    const commentsByStory = new Map<string, ScamCommentRecord[]>();
    for (const c of allComments) {
      const sid = String(c.story_id);
      const list = commentsByStory.get(sid) || [];
      list.push({
        id: String(c.id),
        storyId: sid,
        isAnonymous: Number(c.is_anonymous) === 1,
        authorDisplayName: String(c.author_display_name),
        body: String(c.body),
        createdAt: String(c.created_at),
      });
      commentsByStory.set(sid, list);
    }

    const countsRows = db
      .prepare("SELECT category, COUNT(*) AS cnt FROM scam_stories WHERE status = 'published' GROUP BY category")
      .all() as Array<{ category: string; cnt: number }>;
    const categoryCounts: Record<string, number> = {};
    for (const r of countsRows) categoryCounts[r.category] = r.cnt;

    let stories: ScamStoryRecord[] = rows.map((r) => {
      const id = String(r.id);
      const cmts = commentsByStory.get(id) || [];
      let redFlags: string[] = [];
      try {
        redFlags = JSON.parse(String(r.red_flags_json || '[]'));
      } catch {
        redFlags = [];
      }
      return {
        id,
        isAnonymous: Number(r.is_anonymous) === 1,
        authorDisplayName: String(r.author_display_name),
        category: String(r.category) as ScamCategoryId,
        title: String(r.title),
        storyText: String(r.story_text),
        originalLanguage: String(r.original_language || 'en'),
        originalTranscript: String(r.original_transcript || ''),
        inputMode: String(r.input_mode) === 'voice' ? 'voice' : 'typed',
        redFlags,
        lessonLearned: String(r.lesson_learned || ''),
        amountLostHint: String(r.amount_lost_hint || ''),
        channel: String(r.channel || 'Phone / SMS'),
        likesCount: Number(r.likes_count || 0),
        status: String(r.status) === 'hidden' ? 'hidden' : 'published',
        createdAt: String(r.created_at),
        comments: cmts,
        commentCount: cmts.length,
        commentLimit: MAX_COMMENTS_PER_STORY,
      };
    });

    if (search) {
      stories = stories.filter(
        (s) =>
          s.title.toLowerCase().includes(search) ||
          s.storyText.toLowerCase().includes(search) ||
          s.lessonLearned.toLowerCase().includes(search) ||
          s.channel.toLowerCase().includes(search) ||
          s.redFlags.some((rf) => rf.toLowerCase().includes(search))
      );
    }

    return ok(res, {
      stories,
      categories: SCAM_CATEGORIES,
      categoryCounts,
      totalPublished: Object.values(categoryCounts).reduce((a, b) => a + b, 0),
    });
  });

  // Share a "How I Was Scammed" experience (anyone — guest or signed-in, anonymous or named, typed or voice)
  router.post('/api/scams', scamRateLimit(15, 'post'), async (req: ScamAuthedRequest, res) => {
    const parsed = z
      .object({
        category: z.enum(VALID_CATEGORIES),
        title: z.string().trim().min(4).max(160),
        storyText: z.string().trim().min(15).max(4000),
        isAnonymous: z.boolean().default(true),
        authorName: z.string().trim().max(80).optional(),
        originalLanguage: z.string().trim().max(20).default('en'),
        originalTranscript: z.string().trim().max(4000).default(''),
        inputMode: z.enum(['typed', 'voice']).default('typed'),
        redFlags: z.array(z.string().trim().min(2).max(200)).max(6).default([]),
        lessonLearned: z.string().trim().max(600).default(''),
        amountLostHint: z.string().trim().max(80).default(''),
        channel: z.string().trim().max(80).default('Phone / SMS'),
      })
      .safeParse(req.body);

    if (!parsed.success) {
      return fail(res, 400, 'Please enter a title and at least a short description of what happened.', 'VALIDATION_ERROR');
    }

    const d = parsed.data;
    const authorDisplayName = d.isAnonymous
      ? 'Anonymous Survivor'
      : d.authorName?.trim() || req.user?.displayName || 'Community Member';

    let finalStoryText = d.storyText;
    let origTranscript = d.originalTranscript;
    if (d.originalLanguage !== 'en' && !origTranscript) {
      origTranscript = d.storyText;
      const tr = await translateToEnglish(d.storyText, d.originalLanguage);
      finalStoryText = tr.translatedText;
    }

    const id = `scam-${crypto.randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO scam_stories
       (id, user_id, is_anonymous, author_display_name, category, title, story_text, original_language, original_transcript, input_mode, red_flags_json, lesson_learned, amount_lost_hint, channel, likes_count, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'published', ?)`
    ).run(
      id,
      req.user?.id || null,
      d.isAnonymous ? 1 : 0,
      authorDisplayName,
      d.category,
      d.title,
      finalStoryText,
      d.originalLanguage,
      origTranscript,
      d.inputMode,
      JSON.stringify(d.redFlags),
      d.lessonLearned,
      d.amountLostHint,
      d.channel,
      now
    );

    if (req.user) {
      logAudit(db, req.user, 'SCAM_STORY_POSTED', 'scam_story', id, `${d.category}: ${d.title}`);
    }

    return ok(
      res,
      { id, title: d.title, authorDisplayName, isAnonymous: d.isAnonymous, storyText: finalStoryText },
      'Thank you for sharing your story to help protect others!',
      201
    );
  });

  // Unlimited helpful likes / awareness boosts
  router.post('/api/scams/:id/like', (req, res) => {
    const id = paramStr(req.params.id);
    const exists = db.prepare("SELECT id, likes_count FROM scam_stories WHERE id = ? AND status = 'published'").get(id) as
      | { id: string; likes_count: number }
      | undefined;
    if (!exists) return fail(res, 404, 'Scam story not found.', 'NOT_FOUND');

    const nextLikes = Number(exists.likes_count || 0) + 1;
    db.prepare('UPDATE scam_stories SET likes_count = ? WHERE id = ?').run(nextLikes, id);
    return ok(res, { id, likesCount: nextLikes }, 'Helpful boost added!');
  });

  // Add a comment (strictly capped at 10 comments maximum per story!)
  router.post('/api/scams/:id/comments', scamRateLimit(45, 'comment'), (req: ScamAuthedRequest, res) => {
    const storyId = paramStr(req.params.id);
    const parsed = z
      .object({
        body: z.string().trim().min(2).max(600),
        isAnonymous: z.boolean().default(false),
        authorName: z.string().trim().max(80).optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Please write a short supportive or educational comment.', 'VALIDATION_ERROR');

    const exists = db.prepare("SELECT id FROM scam_stories WHERE id = ? AND status = 'published'").get(storyId);
    if (!exists) return fail(res, 404, 'Scam story not found.', 'NOT_FOUND');

    const currentCount = (
      db.prepare('SELECT COUNT(*) AS cnt FROM scam_story_comments WHERE story_id = ?').get(storyId) as { cnt: number }
    ).cnt;
    if (currentCount >= MAX_COMMENTS_PER_STORY) {
      return fail(
        res,
        400,
        `This story has reached the maximum of ${MAX_COMMENTS_PER_STORY} comments.`,
        'COMMENT_LIMIT_REACHED'
      );
    }

    const authorDisplayName = parsed.data.isAnonymous
      ? 'Anonymous Reader'
      : parsed.data.authorName?.trim() || req.user?.displayName || 'Community Reader';
    const id = `scam-cmt-${crypto.randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO scam_story_comments (id, story_id, user_id, is_anonymous, author_display_name, body, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, storyId, req.user?.id || null, parsed.data.isAnonymous ? 1 : 0, authorDisplayName, parsed.data.body, now);

    return ok(
      res,
      {
        comment: {
          id,
          storyId,
          isAnonymous: parsed.data.isAnonymous,
          authorDisplayName,
          body: parsed.data.body,
          createdAt: now,
        },
        commentCount: currentCount + 1,
        commentLimit: MAX_COMMENTS_PER_STORY,
      },
      'Comment added.',
      201
    );
  });

  // Translate voice note transcript into clear English text
  router.post('/api/scams/translate', async (req, res) => {
    const parsed = z
      .object({
        text: z.string().trim().min(1).max(4000),
        sourceLanguage: z.string().trim().max(20).default('en'),
      })
      .safeParse(req.body);
    if (!parsed.success) return fail(res, 400, 'Provide transcript text to translate.', 'VALIDATION_ERROR');

    const result = await translateToEnglish(parsed.data.text, parsed.data.sourceLanguage);
    return ok(res, result, 'Transcript processed.');
  });

  // Teacher & Admin moderation (hide/restore inappropriate posts without deleting data)
  router.patch(
    '/api/scams/:id/moderate',
    requireAuth,
    requireRole(['teacher', 'admin']),
    (req: ScamAuthedRequest, res) => {
      const id = paramStr(req.params.id);
      const parsed = z.object({ status: z.enum(['published', 'hidden']) }).safeParse(req.body);
      if (!parsed.success) return fail(res, 400, 'Invalid moderation status.', 'VALIDATION_ERROR');
      db.prepare('UPDATE scam_stories SET status = ? WHERE id = ?').run(parsed.data.status, id);
      logAudit(db, req.user!, 'SCAM_STORY_MODERATED', 'scam_story', id, `Status -> ${parsed.data.status}`);
      return ok(res, { id, status: parsed.data.status }, 'Moderation status updated.');
    }
  );

  // =========================================================================
  // ADMIN CUSTOM SCAM AWARENESS GAMES (CREATE, LIST, SOFT-ARCHIVE)
  // =========================================================================
  router.get('/api/scams/games', (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM scam_custom_games WHERE status = 'published' ORDER BY created_at DESC")
      .all() as Array<Record<string, unknown>>;
    const games: ScamCustomGameRecord[] = rows.map((r) => ({
      id: String(r.id),
      gameType: String(r.game_type) as ScamCustomGameType,
      title: String(r.title),
      category: String(r.category) as ScamCategoryId,
      xpReward: Number(r.xp_reward || 30),
      payload: JSON.parse(String(r.payload_json || '{}')),
      createdBy: r.created_by ? String(r.created_by) : null,
      status: String(r.status) === 'archived' ? 'archived' : 'published',
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
    return ok(res, { games });
  });

  router.post(
    '/api/scams/games',
    requireAuth,
    requireRole(['admin']),
    (req: ScamAuthedRequest, res) => {
      const parsed = z
        .object({
          gameType: z.enum(['rapid_scenario', 'chat_roleplay', 'red_flag_detective']),
          title: z.string().trim().min(3).max(160),
          category: z.enum(VALID_CATEGORIES).default('mobile_money'),
          xpReward: z.number().int().min(10).max(150).default(30),
          payload: z.record(z.unknown()),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        return fail(res, 400, 'Please fill in all required game fields.', 'VALIDATION_ERROR');
      }

      const id = `scam-game-${crypto.randomUUID().slice(0, 12)}`;
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO scam_custom_games (id, game_type, title, category, xp_reward, payload_json, created_by, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)`
      ).run(
        id,
        parsed.data.gameType,
        parsed.data.title,
        parsed.data.category,
        parsed.data.xpReward,
        JSON.stringify(parsed.data.payload),
        req.user!.id,
        now,
        now
      );

      logAudit(db, req.user!, 'SCAM_GAME_CREATED', 'scam_custom_game', id, `${parsed.data.gameType}: ${parsed.data.title}`);
      return ok(res, { id, title: parsed.data.title, gameType: parsed.data.gameType }, 'New scam awareness game published!', 201);
    }
  );

  router.delete(
    '/api/scams/games/:id',
    requireAuth,
    requireRole(['admin']),
    (req: ScamAuthedRequest, res) => {
      const id = paramStr(req.params.id);
      const exists = db.prepare('SELECT id, title FROM scam_custom_games WHERE id = ?').get(id) as
        | { id: string; title: string }
        | undefined;
      if (!exists) return fail(res, 404, 'Custom scam game not found.', 'NOT_FOUND');

      db.prepare("UPDATE scam_custom_games SET status = 'archived', updated_at = ? WHERE id = ?").run(
        new Date().toISOString(),
        id
      );
      logAudit(db, req.user!, 'SCAM_GAME_ARCHIVED', 'scam_custom_game', id, exists.title);
      return ok(res, { id, status: 'archived' }, 'Custom scam game archived.');
    }
  );

  // =========================================================================
  // MULTI-COUNTRY ANTI-FRAUD HELPLINES (PUBLIC READ, ADMIN CREATE/ARCHIVE)
  // =========================================================================
  router.get('/api/scams/helplines', (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM anti_fraud_helplines WHERE status = 'published' ORDER BY country ASC, created_at ASC")
      .all() as Array<Record<string, unknown>>;
    const helplines: AntiFraudHelplineRecord[] = rows.map((r) => ({
      id: String(r.id),
      country: String(r.country || 'Zambia'),
      agency: String(r.agency),
      category: String(r.category),
      primaryNumber: String(r.primary_number),
      altNumber: String(r.alt_number || ''),
      ussdOrWeb: String(r.ussd_or_web || ''),
      description: String(r.description || ''),
      status: String(r.status) === 'archived' ? 'archived' : 'published',
      createdAt: String(r.created_at),
    }));
    return ok(res, { helplines });
  });

  router.post(
    '/api/scams/helplines',
    requireAuth,
    requireRole(['admin']),
    (req: ScamAuthedRequest, res) => {
      const parsed = z
        .object({
          country: z.string().trim().min(2).max(60).default('Zambia'),
          agency: z.string().trim().min(3).max(160),
          category: z.string().trim().min(2).max(80).default('National Cybercrime & Police'),
          primaryNumber: z.string().trim().min(3).max(40),
          altNumber: z.string().trim().max(40).default(''),
          ussdOrWeb: z.string().trim().max(200).default(''),
          description: z.string().trim().max(400).default(''),
        })
        .safeParse(req.body);
      if (!parsed.success) {
        return fail(res, 400, 'Please enter the agency name and phone number.', 'VALIDATION_ERROR');
      }
      const id = `hl-${crypto.randomUUID().slice(0, 10)}`;
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO anti_fraud_helplines
         (id, country, agency, category, primary_number, alt_number, ussd_or_web, description, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
      ).run(
        id,
        parsed.data.country,
        parsed.data.agency,
        parsed.data.category,
        parsed.data.primaryNumber,
        parsed.data.altNumber,
        parsed.data.ussdOrWeb,
        parsed.data.description,
        now
      );
      logAudit(db, req.user!, 'HELPLINE_ADDED', 'anti_fraud_helpline', id, `${parsed.data.country}: ${parsed.data.agency}`);
      return ok(res, { id, agency: parsed.data.agency }, 'Anti-fraud helpline added!', 201);
    }
  );

  router.delete(
    '/api/scams/helplines/:id',
    requireAuth,
    requireRole(['admin']),
    (req: ScamAuthedRequest, res) => {
      const id = paramStr(req.params.id);
      const exists = db.prepare('SELECT id, agency FROM anti_fraud_helplines WHERE id = ?').get(id) as
        | { id: string; agency: string }
        | undefined;
      if (!exists) return fail(res, 404, 'Helpline not found.', 'NOT_FOUND');
      db.prepare("UPDATE anti_fraud_helplines SET status = 'archived' WHERE id = ?").run(id);
      logAudit(db, req.user!, 'HELPLINE_ARCHIVED', 'anti_fraud_helpline', id, exists.agency);
      return ok(res, { id, status: 'archived' }, 'Helpline archived.');
    }
  );

  return router;
}

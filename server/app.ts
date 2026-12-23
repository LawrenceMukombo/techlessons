import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import express, { type Request, type Response, type NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import { CONSENT_NOTICE_VERSION, type LessonItem, type UserProfile, type UserRole } from '../shared/types.js';
import {
  bumpMinorVersion,
  calculateAgeYears,
  evaluateAchievementsAndCertificates,
  generateClassCode,
  isMastered,
  isSafeMediaUrl,
  logAudit,
  mapLessonRow,
  mapUserRow,
  slugify,
  updateUserStreakAndGamification,
} from './helpers.js';
import { AFRICAN_NEURAL_VOICES, synthesizeAfricanSpeech } from './tts.js';
import { createPremiumRouter, pushNotification } from './premiumRoutes.js';
import { createScormRouter } from './scormRoutes.js';
import { createScamRouter } from './scamRoutes.js';

interface AuthedRequest extends Request {
  user?: UserProfile;
  token?: string;
}

const paramStr = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] || '' : v || '');

const registerSchema = z.object({
  username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9._-]+$/, 'Use letters, numbers, dots, underscores, or hyphens'),
  password: z.string().min(8).max(128),
  displayName: z.string().trim().min(2).max(80),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  learningPath: z.enum(['explore', 'build', 'apply', 'beginner']).optional(),
  affirmativeConsent: z.boolean().optional(),
  guardianContactHint: z.string().trim().max(120).optional(),
  classCode: z.string().trim().max(20).optional(),
});

const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

const lessonPayloadSchema = z.object({
  moduleId: z.string().min(1),
  title: z.string().trim().min(3).max(160),
  summary: z.string().trim().min(5).max(400),
  durationMinutes: z.number().int().min(2).max(60).default(7),
  sortOrder: z.number().int().min(1).max(200).optional(),
  status: z.enum(['draft', 'review', 'published', 'archived']).default('draft'),
  recommendedPaths: z.array(z.enum(['explore', 'build', 'apply', 'beginner'])).min(1),
  skills: z.array(z.string().trim().min(1)).default([]),
  changeSummary: z.string().trim().max(240).optional(),
  content: z.object({
    objective: z.string().trim().min(5),
    explanation: z.array(z.string().trim().min(1)).min(1),
    narrationScript: z.string().trim().default(''),
    media: z
      .object({
        imageUrl: z
          .string()
          .trim()
          .max(500)
          .refine((v) => isSafeMediaUrl(v, 'image'), 'Image URL must be a safe /media/... path or https:// URL')
          .optional(),
        imageAlt: z.string().trim().max(240).optional(),
        videoUrl: z
          .string()
          .trim()
          .max(500)
          .refine((v) => isSafeMediaUrl(v, 'video'), 'Video URL must be /media/..., an https:// .mp4/.webm, or YouTube/Vimeo')
          .optional(),
        videoTitle: z.string().trim().max(160).optional(),
        captions: z.string().trim().max(2000).optional(),
      })
      .optional(),
    pathExamples: z.object({
      explore: z.string().default(''),
      build: z.string().default(''),
      apply: z.string().default(''),
      beginner: z.string().default(''),
    }),
    simulation: z.object({
      type: z.enum([
        'device-sorter',
        'file-organizer',
        'typing-practice',
        'browser-inspector',
        'password-lab',
        'phishing-inspector',
        'document-editor',
        'slide-builder',
        'spreadsheet-lab',
        'email-composer',
        'code-debugger',
        'desktop-sandbox',
        'escape-room',
        'boss-battle',
      ]),
      title: z.string().trim().min(2),
      instructions: z.string().trim().min(5),
      touchAlternativeNote: z.string().default('Tap buttons to complete without dragging.'),
      data: z.record(z.unknown()),
    }),
    guidedPractice: z.object({
      steps: z.array(z.string().trim().min(1)).default([]),
      hints: z.array(z.string().trim().min(1)).default([]),
    }),
    independentChallenge: z.object({
      prompt: z.string().trim().min(5),
      checklist: z.array(z.string().trim().min(1)).default([]),
      sampleSolution: z.string().default(''),
    }),
    quiz: z
      .array(
        z.object({
          id: z.string().min(1),
          prompt: z.string().trim().min(3),
          options: z.array(z.string().trim().min(1)).min(2),
          correctIndex: z.number().int().min(0),
          hint: z.string().default(''),
          explanation: z.string().default(''),
        })
      )
      .min(1),
    recap: z.array(z.string().trim().min(1)).default([]),
  }),
});

export function createApp(db: DatabaseSync): express.Express {
  const app = express();
  // Trust Nginx reverse proxy on VPS so req.ip reflects real client IPs for rate limiting
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' https: data:; media-src 'self' https: blob:; frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline';"
    );
    next();
  });

  // Serve public/media (including admin-uploaded lesson images)
  const mediaDir = path.join(process.cwd(), 'public', 'media');
  if (fs.existsSync(mediaDir)) {
    app.use('/media', express.static(mediaDir));
  }

  // Simple in-memory rate limiter for auth endpoints (with periodic cleanup)
  const authBuckets = new Map<string, { count: number; resetAt: number }>();
  const authRateLimit = (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'local';
    const maxAttempts = process.env.ICT_AUTH_RATE_LIMIT ? Number(process.env.ICT_AUTH_RATE_LIMIT) : 60;
    const now = Date.now();
    if (authBuckets.size > 500) {
      for (const [k, v] of authBuckets) {
        if (now > v.resetAt) authBuckets.delete(k);
      }
    }
    const bucket = authBuckets.get(ip);
    if (!bucket || now > bucket.resetAt) {
      authBuckets.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > maxAttempts) {
      return res.status(429).json({
        success: false,
        message: 'Too many authentication attempts. Please wait a few minutes and try again.',
        code: 'RATE_LIMITED',
      });
    }
    next();
  };

  app.use(express.json({ limit: '5mb' }));

  const attachAuth = (req: AuthedRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) return next();

    const row = db
      .prepare(
        `SELECT s.token, s.expires_at, u.*, sc.name as school_name, sc.logo_text as school_logo_text
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         LEFT JOIN schools sc ON sc.id = u.school_id
         WHERE s.token = ?`
      )
      .get(token) as Record<string, unknown> | undefined;

    if (!row) return next();
    if (new Date(String(row.expires_at)).getTime() < Date.now()) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      return next();
    }

    req.user = mapUserRow(row);
    req.token = token;
    next();
  };

  app.use(attachAuth);

  const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Please sign in to continue.', code: 'UNAUTHORIZED' });
    }
    next();
  };

  const requireActiveProfile = (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Please sign in to continue.', code: 'UNAUTHORIZED' });
    }
    if (req.user.isMinor && req.user.consentStatus !== 'verified') {
      return res.status(403).json({
        success: false,
        message: 'This minor profile is pending guardian consent verification. Use Offline Classroom Guest Mode while awaiting verification.',
        code: 'CONSENT_PENDING',
      });
    }
    next();
  };

  const requireRole = (...roles: UserRole[]) => (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Please sign in to continue.', code: 'UNAUTHORIZED' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission for this action.', code: 'FORBIDDEN' });
    }
    next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'DigiSpark API healthy.', data: { status: 'ok' } });
  });

  // Natural African Neural TTS (disk-cached MP3, zero robotic browser voices)
  app.get('/api/tts/voices', (_req, res) => {
    res.json({ success: true, message: 'African neural voices loaded.', data: { voices: AFRICAN_NEURAL_VOICES } });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const schema = z.object({
      text: z.string().trim().min(1).max(1800),
      voice: z.string().trim().max(60).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Provide text to narrate.', code: 'VALIDATION_ERROR' });
    }
    try {
      const mp3 = await synthesizeAfricanSpeech(parsed.data.text, parsed.data.voice);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(mp3);
    } catch {
      res.status(503).json({
        success: false,
        message: 'Natural voice service is temporarily unavailable offline.',
        code: 'TTS_UNAVAILABLE',
      });
    }
  });

  // ================= AUTH & CONSENT =================
  app.post('/api/auth/register', authRateLimit, (req: AuthedRequest, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid registration details.',
        code: 'VALIDATION_ERROR',
      });
    }
    const input = parsed.data;
    const existing = db.prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)').get(input.username);
    if (existing) {
      return res.status(409).json({ success: false, message: 'That username is already taken.', code: 'USERNAME_TAKEN' });
    }

    const age = calculateAgeYears(input.dateOfBirth);
    const isMinor = age < 18;

    if (isMinor && !input.affirmativeConsent) {
      return res.status(400).json({
        success: false,
        message: 'Affirmative parent or guardian consent acknowledgement is required for learners under 18.',
        code: 'CONSENT_REQUIRED',
      });
    }

    let recommendedPath = input.learningPath;
    if (!recommendedPath) {
      if (age <= 11) recommendedPath = 'explore';
      else if (age <= 14) recommendedPath = 'build';
      else if (age <= 17) recommendedPath = 'apply';
      else recommendedPath = 'beginner';
    }

    const now = new Date().toISOString();
    const userId = `usr-${crypto.randomUUID()}`;
    const hash = bcrypt.hashSync(input.password, 10);
    const consentStatus = isMinor ? 'pending_consent' : 'not_required';
    const consentMethod = isMinor ? 'awaiting_guardian_verification' : null;

    db.prepare(`
      INSERT INTO users (
        id, username, password_hash, display_name, role, date_of_birth, is_minor,
        consent_status, consent_method, consent_notice_version, guardian_contact_hint,
        learning_path, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'learner', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      input.username,
      hash,
      input.displayName,
      input.dateOfBirth,
      isMinor ? 1 : 0,
      consentStatus,
      consentMethod,
      isMinor ? CONSENT_NOTICE_VERSION : null,
      isMinor && input.guardianContactHint ? input.guardianContactHint : null,
      recommendedPath,
      now,
      now
    );

    if (input.classCode) {
      const cls = db
        .prepare('SELECT id, school_id FROM classes WHERE UPPER(class_code) = UPPER(?) AND code_active = 1')
        .get(input.classCode) as Record<string, unknown> | undefined;
      if (cls) {
        db.prepare('INSERT OR IGNORE INTO class_enrollments (id, class_id, learner_id, joined_at) VALUES (?, ?, ?, ?)').run(
          crypto.randomUUID(),
          String(cls.id),
          userId,
          now
        );
        if (cls.school_id) {
          db.prepare('UPDATE users SET school_id = ? WHERE id = ?').run(String(cls.school_id), userId);
        }
      }
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString();
    db.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(token, userId, expiresAt, now);

    const userRow = db
      .prepare('SELECT u.*, sc.name as school_name, sc.logo_text as school_logo_text FROM users u LEFT JOIN schools sc ON sc.id = u.school_id WHERE u.id = ?')
      .get(userId) as Record<string, unknown>;

    logAudit(
      db,
      { id: userId, displayName: input.displayName },
      'USER_REGISTERED',
      'user',
      userId,
      isMinor ? 'Minor account created in pending_consent state' : 'Adult learner account created'
    );

    res.status(201).json({
      success: true,
      message: isMinor
        ? 'Account created and awaiting guardian consent verification. You can explore Offline Classroom Guest Mode in the meantime.'
        : 'Welcome to ICT Foundations!',
      data: { token, user: mapUserRow(userRow) },
    });
  });

  app.post('/api/auth/login', authRateLimit, (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Enter both username and password.', code: 'VALIDATION_ERROR' });
    }
    const row = db
      .prepare(
        `SELECT u.*, sc.name as school_name, sc.logo_text as school_logo_text
         FROM users u LEFT JOIN schools sc ON sc.id = u.school_id
         WHERE LOWER(u.username) = LOWER(?)`
      )
      .get(parsed.data.username) as Record<string, unknown> | undefined;

    if (!row || !bcrypt.compareSync(parsed.data.password, String(row.password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.', code: 'INVALID_CREDENTIALS' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString();
    db.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(token, String(row.id), expiresAt, now);

    res.json({
      success: true,
      message: 'Signed in successfully.',
      data: { token, user: mapUserRow(row) },
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res: Response) => {
    if (req.token) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(req.token);
    }
    res.json({ success: true, message: 'Signed out cleanly.', data: {} });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ success: true, message: 'Profile loaded.', data: { user: req.user } });
  });

  app.patch('/api/auth/preferences', requireAuth, (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      displayName: z.string().trim().min(2).max(80).optional(),
      learningPath: z.enum(['explore', 'build', 'apply', 'beginner']).optional(),
      preferredTextSize: z.enum(['sm', 'md', 'lg', 'xl']).optional(),
      highContrast: z.boolean().optional(),
      simpleReadingMode: z.boolean().optional(),
      narrationEnabled: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid preference values.', code: 'VALIDATION_ERROR' });
    }
    const d = parsed.data;
    const u = req.user!;
    db.prepare(`
      UPDATE users
      SET display_name = ?, learning_path = ?, preferred_text_size = ?,
          high_contrast = ?, simple_reading_mode = ?, narration_enabled = ?, updated_at = ?
      WHERE id = ?
    `).run(
      d.displayName ?? u.displayName,
      d.learningPath ?? u.learningPath,
      d.preferredTextSize ?? u.preferredTextSize,
      (d.highContrast ?? u.highContrast) ? 1 : 0,
      (d.simpleReadingMode ?? u.simpleReadingMode) ? 1 : 0,
      (d.narrationEnabled ?? u.narrationEnabled) ? 1 : 0,
      new Date().toISOString(),
      u.id
    );

    const updated = db
      .prepare('SELECT u.*, sc.name as school_name, sc.logo_text as school_logo_text FROM users u LEFT JOIN schools sc ON sc.id = u.school_id WHERE u.id = ?')
      .get(u.id) as Record<string, unknown>;
    res.json({ success: true, message: 'Preferences updated.', data: { user: mapUserRow(updated) } });
  });

  // ================= MODULES & LESSONS =================
  app.get('/api/modules', (req: AuthedRequest, res: Response) => {
    const isAdmin = req.user?.role === 'admin';
    const rows = db
      .prepare(
        `SELECT m.*,
         (SELECT COUNT(*) FROM lessons l WHERE l.module_id = m.id ${isAdmin ? '' : "AND l.status = 'published'"}) as lesson_count
         FROM modules m
         ORDER BY m.sort_order ASC`
      )
      .all() as Array<Record<string, unknown>>;

    const modules = rows.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      title: String(r.title),
      description: String(r.description),
      icon: String(r.icon),
      sortOrder: Number(r.sort_order),
      color: String(r.color),
      lessonCount: Number(r.lesson_count || 0),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
    res.json({ success: true, message: 'Modules loaded.', data: { modules } });
  });

  app.get('/api/lessons', (req: AuthedRequest, res: Response) => {
    const isAdmin = req.user?.role === 'admin';
    const moduleId = typeof req.query.moduleId === 'string' ? req.query.moduleId : null;
    const includeAll = isAdmin && req.query.includeAll === 'true';

    let sql = `
      SELECT l.*, m.title as module_title
      FROM lessons l
      JOIN modules m ON m.id = l.module_id
      WHERE 1=1
    `;
    const params: string[] = [];
    if (!includeAll) {
      sql += " AND l.status = 'published'";
    }
    if (moduleId) {
      sql += ' AND l.module_id = ?';
      params.push(moduleId);
    }
    sql += ' ORDER BY m.sort_order ASC, l.sort_order ASC';

    const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
    res.json({ success: true, message: 'Lessons loaded.', data: { lessons: rows.map(mapLessonRow) } });
  });

  app.get('/api/lessons/:id', (req: AuthedRequest, res: Response) => {
    const isAdmin = req.user?.role === 'admin';
    const lessonId = paramStr(req.params.id);
    const row = db
      .prepare(
        `SELECT l.*, m.title as module_title
         FROM lessons l
         JOIN modules m ON m.id = l.module_id
         WHERE l.id = ? ${isAdmin ? '' : "AND l.status = 'published'"}`
      )
      .get(lessonId) as Record<string, unknown> | undefined;

    if (!row) {
      return res.status(404).json({ success: false, message: 'Lesson not found.', code: 'NOT_FOUND' });
    }
    res.json({ success: true, message: 'Lesson loaded.', data: { lesson: mapLessonRow(row) } });
  });

  // ================= LEARNER PROGRESS, SYNC, CLASSES, PRIVACY =================
  app.get('/api/progress', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const userId = req.user!.id;
    const progressRows = db.prepare('SELECT * FROM lesson_progress WHERE user_id = ?').all(userId) as Array<Record<string, unknown>>;
    const badges = db.prepare('SELECT * FROM badges WHERE user_id = ? ORDER BY earned_at DESC').all(userId) as Array<Record<string, unknown>>;
    const certs = db.prepare('SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC').all(userId) as Array<Record<string, unknown>>;

    const enrollments = db
      .prepare(
        `SELECT c.id, c.name, c.grade_level, c.class_code, u.display_name as teacher_name
         FROM class_enrollments ce
         JOIN classes c ON c.id = ce.class_id
         JOIN users u ON u.id = c.teacher_id
         WHERE ce.learner_id = ?`
      )
      .all(userId) as Array<Record<string, unknown>>;

    const assignments = db
      .prepare(
        `SELECT a.*, c.name as class_name, l.title as lesson_title
         FROM assignments a
         JOIN class_enrollments ce ON ce.class_id = a.class_id
         JOIN classes c ON c.id = a.class_id
         JOIN lessons l ON l.id = a.lesson_id
         WHERE ce.learner_id = ? AND l.status = 'published'
         ORDER BY a.created_at DESC`
      )
      .all(userId) as Array<Record<string, unknown>>;

    const gamRow = db.prepare('SELECT * FROM user_gamification WHERE user_id = ?').get(userId) as Record<string, unknown> | undefined;
    let missedQuestions: unknown[] = [];
    try {
      missedQuestions = JSON.parse(String(gamRow?.missed_questions_json || '[]'));
    } catch {
      missedQuestions = [];
    }

    res.json({
      success: true,
      message: 'Progress loaded.',
      data: {
        gamification: {
          arcadeXp: Number(gamRow?.arcade_xp || 0),
          currentStreak: Number(gamRow?.current_streak || 0),
          lastActiveDate: gamRow?.last_active_date ? String(gamRow.last_active_date) : null,
          missedQuestions,
        },
        progress: progressRows.map((r) => ({
          id: String(r.id),
          userId: String(r.user_id),
          lessonId: String(r.lesson_id),
          completed: Boolean(r.completed),
          mastered: Boolean(r.mastered),
          simulationCompleted: Boolean(r.simulation_completed),
          bestScore: Number(r.best_score || 0),
          lastScore: Number(r.last_score || 0),
          attempts: Number(r.attempts || 0),
          timeSpentSeconds: Number(r.time_spent_seconds || 0),
          flaggedForHelp: Boolean(r.flagged_for_help),
          helpNote: r.help_note ? String(r.help_note) : null,
          completedAt: r.completed_at ? String(r.completed_at) : null,
          updatedAt: String(r.updated_at),
        })),
        badges: badges.map((b) => ({
          id: String(b.id),
          code: String(b.code),
          title: String(b.title),
          description: String(b.description),
          icon: String(b.icon),
          earnedAt: String(b.earned_at),
        })),
        certificates: certs.map((c) => ({
          id: String(c.id),
          certificateCode: String(c.certificate_code),
          userId: String(c.user_id),
          displayName: String(c.display_name),
          courseTitle: String(c.course_title),
          schoolId: c.school_id ? String(c.school_id) : null,
          schoolName: c.school_name ? String(c.school_name) : null,
          schoolLogoText: c.school_logo_text ? String(c.school_logo_text) : null,
          averageMastery: Number(c.average_mastery || 0),
          issuedAt: String(c.issued_at),
          revoked: Boolean(c.revoked),
          revokedReason: c.revoked_reason ? String(c.revoked_reason) : null,
        })),
        classes: enrollments,
        assignments: assignments.map((a) => ({
          id: String(a.id),
          classId: String(a.class_id),
          className: String(a.class_name),
          lessonId: String(a.lesson_id),
          lessonTitle: String(a.lesson_title),
          instructions: String(a.instructions || ''),
          dueDate: a.due_date ? String(a.due_date) : null,
          createdAt: String(a.created_at),
        })),
      },
    });
  });

  const progressEventSchema = z.object({
    clientEventId: z.string().min(4).max(120).optional(),
    lessonId: z.string().min(1),
    scorePercent: z.number().int().min(0).max(100),
    answers: z.record(z.number().int().min(0)).optional(),
    simulationCompleted: z.boolean().default(false),
    timeSpentSeconds: z.number().int().min(0).max(36000).default(60),
    completed: z.boolean().default(true),
  });

  const applyProgressEvent = (userId: string, ev: z.infer<typeof progressEventSchema>) => {
    const now = new Date().toISOString();
    if (ev.clientEventId) {
      const seen = db.prepare('SELECT client_event_id FROM sync_events WHERE client_event_id = ?').get(ev.clientEventId);
      if (seen) return { duplicate: true };
    }

    // Server-side quiz verification & missed-question capture when raw answers are supplied
    let effectiveScore = ev.scorePercent;
    const newlyMissed: Array<{ lessonId: string; lessonTitle: string; question: unknown; missedAt: string }> = [];
    if (ev.answers && Object.keys(ev.answers).length > 0) {
      const lessonRow = db.prepare('SELECT title, content_json FROM lessons WHERE id = ?').get(ev.lessonId) as Record<string, unknown> | undefined;
      if (lessonRow) {
        try {
          const content = JSON.parse(String(lessonRow.content_json)) as { quiz?: Array<{ id: string; correctIndex: number }> };
          const quiz = content.quiz || [];
          if (quiz.length > 0) {
            let correct = 0;
            for (const q of quiz) {
              if (ev.answers[q.id] === q.correctIndex) {
                correct++;
              } else {
                newlyMissed.push({ lessonId: ev.lessonId, lessonTitle: String(lessonRow.title), question: q, missedAt: now });
              }
            }
            effectiveScore = Math.round((correct / quiz.length) * 100);
          }
        } catch {
          // fallback to provided score
        }
      }
    }

    const existing = db
      .prepare('SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?')
      .get(userId, ev.lessonId) as Record<string, unknown> | undefined;

    const mergedSim = Boolean(existing?.simulation_completed) || ev.simulationCompleted;
    const mergedBest = Math.max(Number(existing?.best_score || 0), effectiveScore);
    const mergedCompleted = Boolean(existing?.completed) || ev.completed;
    const mergedMastered = Boolean(existing?.mastered) || isMastered(mergedBest, mergedSim);
    const mergedAttempts = Number(existing?.attempts || 0) + 1;
    const mergedTime = Number(existing?.time_spent_seconds || 0) + ev.timeSpentSeconds;
    const completedAt = existing?.completed_at ? String(existing.completed_at) : mergedCompleted ? now : null;

    db.prepare(`
      INSERT INTO lesson_progress (
        id, user_id, lesson_id, completed, mastered, simulation_completed,
        best_score, last_score, attempts, time_spent_seconds, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET
        completed = excluded.completed,
        mastered = excluded.mastered,
        simulation_completed = excluded.simulation_completed,
        best_score = excluded.best_score,
        last_score = excluded.last_score,
        attempts = excluded.attempts,
        time_spent_seconds = excluded.time_spent_seconds,
        completed_at = COALESCE(lesson_progress.completed_at, excluded.completed_at),
        updated_at = excluded.updated_at
    `).run(
      existing ? String(existing.id) : crypto.randomUUID(),
      userId,
      ev.lessonId,
      mergedCompleted ? 1 : 0,
      mergedMastered ? 1 : 0,
      mergedSim ? 1 : 0,
      mergedBest,
      effectiveScore,
      mergedAttempts,
      mergedTime,
      completedAt,
      now
    );

    if (ev.clientEventId) {
      db.prepare('INSERT OR IGNORE INTO sync_events (client_event_id, user_id, lesson_id, processed_at) VALUES (?, ?, ?, ?)').run(
        ev.clientEventId,
        userId,
        ev.lessonId,
        now
      );
    }

    updateUserStreakAndGamification(db, userId, { missedQuestions: newlyMissed });
    evaluateAchievementsAndCertificates(db, userId);
    return { duplicate: false, mastered: mergedMastered, bestScore: mergedBest, verifiedScore: effectiveScore };
  };

  app.post('/api/progress/submit', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const parsed = progressEventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid progress payload.', code: 'VALIDATION_ERROR' });
    }
    const lesson = db.prepare('SELECT id FROM lessons WHERE id = ?').get(parsed.data.lessonId);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found.', code: 'NOT_FOUND' });
    }
    const result = applyProgressEvent(req.user!.id, parsed.data);
    res.json({ success: true, message: 'Progress saved.', data: result });
  });

  app.post('/api/progress/sync', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const schema = z.object({ events: z.array(progressEventSchema).max(200) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid sync batch.', code: 'VALIDATION_ERROR' });
    }
    let synced = 0;
    let duplicates = 0;
    for (const ev of parsed.data.events) {
      const lesson = db.prepare('SELECT id FROM lessons WHERE id = ?').get(ev.lessonId);
      if (!lesson) continue;
      const r = applyProgressEvent(req.user!.id, ev);
      if (r.duplicate) duplicates++;
      else synced++;
    }
    res.json({ success: true, message: `Synced ${synced} offline events (${duplicates} duplicates skipped).`, data: { synced, duplicates } });
  });

  app.post('/api/gamification/arcade-xp', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const schema = z.object({ xp: z.number().int().min(5).max(150), reason: z.string().trim().max(120).default('Arcade Practice') });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid XP payload.', code: 'VALIDATION_ERROR' });
    updateUserStreakAndGamification(db, req.user!.id, { addArcadeXp: parsed.data.xp });
    const row = db.prepare('SELECT arcade_xp, current_streak FROM user_gamification WHERE user_id = ?').get(req.user!.id) as Record<string, unknown>;
    res.json({
      success: true,
      message: `+${parsed.data.xp} XP saved!`,
      data: { arcadeXp: Number(row?.arcade_xp || 0), currentStreak: Number(row?.current_streak || 1) },
    });
  });

  app.post('/api/gamification/mistakes/resolve', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const schema = z.object({ questionId: z.string().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid question ID.', code: 'VALIDATION_ERROR' });
    updateUserStreakAndGamification(db, req.user!.id, { addArcadeXp: 25, resolveQuestionId: parsed.data.questionId });
    res.json({ success: true, message: 'Great fix! +25 XP earned and removed from your review queue.', data: { bonusXp: 25 } });
  });

  app.post('/api/progress/flag-help', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const schema = z.object({ lessonId: z.string().min(1), note: z.string().trim().max(300).default('') });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid help request.', code: 'VALIDATION_ERROR' });
    }
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO lesson_progress (id, user_id, lesson_id, flagged_for_help, help_note, updated_at)
      VALUES (?, ?, ?, 1, ?, ?)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET
        flagged_for_help = 1,
        help_note = excluded.help_note,
        updated_at = excluded.updated_at
    `).run(crypto.randomUUID(), req.user!.id, parsed.data.lessonId, parsed.data.note, now);
    res.json({ success: true, message: 'Activity flagged for teacher help.', data: {} });
  });

  app.post('/api/classes/join', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const schema = z.object({ classCode: z.string().trim().min(3).max(20) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Enter a valid class code.', code: 'VALIDATION_ERROR' });
    }
    const cls = db
      .prepare('SELECT * FROM classes WHERE UPPER(class_code) = UPPER(?) AND code_active = 1')
      .get(parsed.data.classCode) as Record<string, unknown> | undefined;
    if (!cls) {
      return res.status(404).json({ success: false, message: 'Class code not found or currently inactive.', code: 'CLASS_NOT_FOUND' });
    }
    const now = new Date().toISOString();
    db.prepare('INSERT OR IGNORE INTO class_enrollments (id, class_id, learner_id, joined_at) VALUES (?, ?, ?, ?)').run(
      crypto.randomUUID(),
      String(cls.id),
      req.user!.id,
      now
    );
    if (cls.school_id && !req.user!.schoolId) {
      db.prepare('UPDATE users SET school_id = ? WHERE id = ?').run(String(cls.school_id), req.user!.id);
    }
    res.json({ success: true, message: `Joined ${String(cls.name)}! Your existing progress is preserved.`, data: { className: String(cls.name) } });
  });

  app.patch('/api/certificates/:id/name', requireAuth, (req: AuthedRequest, res: Response) => {
    const schema = z.object({ displayName: z.string().trim().min(2).max(80) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Enter a valid display name.', code: 'VALIDATION_ERROR' });
    }
    const certId = paramStr(req.params.id);
    const cert = db.prepare('SELECT * FROM certificates WHERE id = ?').get(certId) as Record<string, unknown> | undefined;
    if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found.', code: 'NOT_FOUND' });
    if (String(cert.user_id) !== req.user!.id && req.user!.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this certificate.', code: 'FORBIDDEN' });
    }
    db.prepare('UPDATE certificates SET display_name = ? WHERE id = ?').run(parsed.data.displayName, certId);
    logAudit(db, req.user!, 'CERTIFICATE_NAME_CORRECTED', 'certificate', certId, `Updated display name to ${parsed.data.displayName}`);
    res.json({ success: true, message: 'Certificate display name updated.', data: {} });
  });

  app.post('/api/privacy/requests', requireAuth, (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      requestType: z.enum(['withdrawal', 'access', 'correction', 'deletion']),
      details: z.string().trim().max(500).default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid privacy request.', code: 'VALIDATION_ERROR' });
    }
    const id = crypto.randomUUID();
    db.prepare("INSERT INTO privacy_requests (id, user_id, request_type, details, status, created_at) VALUES (?, ?, ?, ?, 'open', ?)").run(
      id,
      req.user!.id,
      parsed.data.requestType,
      parsed.data.details,
      new Date().toISOString()
    );
    logAudit(db, req.user!, 'PRIVACY_REQUEST_SUBMITTED', 'privacy_request', id, `Type: ${parsed.data.requestType}`);
    res.status(201).json({ success: true, message: 'Your privacy request has been recorded for review.', data: { id } });
  });

  app.post('/api/incidents', (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      category: z.enum(['cyberbullying', 'safety_concern', 'technical_issue', 'content_feedback']),
      description: z.string().trim().min(5).max(1000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Please describe the concern (at least 5 characters).', code: 'VALIDATION_ERROR' });
    }
    const id = crypto.randomUUID();
    db.prepare("INSERT INTO incident_reports (id, user_id, category, description, status, created_at) VALUES (?, ?, ?, ?, 'open', ?)").run(
      id,
      req.user?.id ?? null,
      parsed.data.category,
      parsed.data.description,
      new Date().toISOString()
    );
    res.status(201).json({ success: true, message: 'Thank you. Your safety/help report has been logged for review.', data: { id } });
  });

  // ================= ONLINE PRESENCE & SAFE COLLABORATION =================
  app.post('/api/presence/heartbeat', requireAuth, (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      availability: z.enum(['available', 'focus']).optional(),
      statusText: z.string().trim().max(100).optional(),
    });
    const parsed = schema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid presence payload.', code: 'VALIDATION_ERROR' });
    }
    const existing = db.prepare('SELECT availability, status_text FROM user_presence WHERE user_id = ?').get(req.user!.id) as
      | Record<string, unknown>
      | undefined;
    const avail = parsed.data.availability ?? (existing?.availability ? String(existing.availability) : 'available');
    const stText = parsed.data.statusText ?? (existing?.status_text ? String(existing.status_text) : 'Learning on DigiSpark');
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO user_presence (user_id, availability, status_text, last_seen_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        availability = excluded.availability,
        status_text = excluded.status_text,
        last_seen_at = excluded.last_seen_at
    `).run(req.user!.id, avail, stText, now);

    res.json({ success: true, message: 'Presence updated.', data: { availability: avail, statusText: stText, lastSeenAt: now } });
  });

  app.get('/api/presence/online', requireAuth, (req: AuthedRequest, res: Response) => {
    const cutoffIso = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const rows = db
      .prepare(
        `SELECT u.id, u.display_name, u.username, u.role, u.learning_path,
                p.availability, p.status_text, p.last_seen_at
         FROM user_presence p
         JOIN users u ON u.id = p.user_id
         WHERE p.last_seen_at >= ?
         ORDER BY p.last_seen_at DESC`
      )
      .all(cutoffIso) as Array<Record<string, unknown>>;

    const users = rows.map((r) => ({
      id: String(r.id),
      displayName: String(r.display_name),
      username: String(r.username),
      role: String(r.role),
      learningPath: String(r.learning_path),
      availability: String(r.availability) as 'available' | 'focus',
      statusText: String(r.status_text || 'Learning on DigiSpark'),
      lastSeenAt: String(r.last_seen_at),
      isMe: String(r.id) === req.user!.id,
    }));

    res.json({
      success: true,
      message: 'Online users loaded.',
      data: { onlineCount: users.length, users },
    });
  });

  app.get('/api/collaboration/requests', requireAuth, (req: AuthedRequest, res: Response) => {
    const isModerator = req.user!.role === 'admin' || req.user!.role === 'teacher';
    const rows = (isModerator
      ? db
          .prepare(
            `SELECT cr.*, s.display_name as sender_name, s.role as sender_role,
                    r.display_name as recipient_name
             FROM collaboration_requests cr
             JOIN users s ON s.id = cr.sender_id
             LEFT JOIN users r ON r.id = cr.recipient_id
             ORDER BY cr.updated_at DESC LIMIT 60`
          )
          .all()
      : db
          .prepare(
            `SELECT cr.*, s.display_name as sender_name, s.role as sender_role,
                    r.display_name as recipient_name
             FROM collaboration_requests cr
             JOIN users s ON s.id = cr.sender_id
             LEFT JOIN users r ON r.id = cr.recipient_id
             WHERE cr.recipient_id IS NULL OR cr.sender_id = ? OR cr.recipient_id = ?
             ORDER BY cr.updated_at DESC LIMIT 60`
          )
          .all(req.user!.id, req.user!.id)) as Array<Record<string, unknown>>;

    const replyStmt = db.prepare(
      `SELECT rp.*, u.display_name as sender_name, u.role as sender_role
       FROM collaboration_replies rp
       JOIN users u ON u.id = rp.sender_id
       WHERE rp.request_id = ?
       ORDER BY rp.created_at ASC`
    );

    const requests = rows.map((cr) => {
      const repRows = replyStmt.all(String(cr.id)) as Array<Record<string, unknown>>;
      return {
        id: String(cr.id),
        senderId: String(cr.sender_id),
        senderName: String(cr.sender_name),
        senderRole: String(cr.sender_role),
        recipientId: cr.recipient_id ? String(cr.recipient_id) : null,
        recipientName: cr.recipient_name ? String(cr.recipient_name) : null,
        category: String(cr.category),
        topic: String(cr.topic),
        message: String(cr.message),
        status: String(cr.status),
        createdAt: String(cr.created_at),
        replies: repRows.map((rp) => ({
          id: String(rp.id),
          requestId: String(rp.request_id),
          senderId: String(rp.sender_id),
          senderName: String(rp.sender_name),
          senderRole: String(rp.sender_role),
          message: String(rp.message),
          createdAt: String(rp.created_at),
        })),
      };
    });

    res.json({ success: true, message: 'Collaboration requests loaded.', data: { requests } });
  });

  app.post('/api/collaboration/requests', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      recipientId: z.string().trim().min(1).nullable().optional(),
      category: z.enum(['help', 'group_work', 'project_partner']),
      topic: z.string().trim().min(2).max(120),
      message: z.string().trim().min(4).max(600),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Enter a topic and message (4+ characters).', code: 'VALIDATION_ERROR' });
    }
    const id = `col-${crypto.randomUUID().slice(0, 10)}`;
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO collaboration_requests (id, sender_id, recipient_id, category, topic, message, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?)
    `).run(id, req.user!.id, parsed.data.recipientId || null, parsed.data.category, parsed.data.topic, parsed.data.message, now, now);

    logAudit(db, req.user!, 'COLLABORATION_POSTED', 'collaboration', id, `${parsed.data.category}: ${parsed.data.topic}`);
    res.status(201).json({ success: true, message: 'Collaboration request sent!', data: { id } });
  });

  app.post('/api/collaboration/requests/:id/replies', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const reqId = paramStr(req.params.id);
    const parent = db.prepare('SELECT id FROM collaboration_requests WHERE id = ?').get(reqId);
    if (!parent) return res.status(404).json({ success: false, message: 'Request not found.', code: 'NOT_FOUND' });

    const schema = z.object({ message: z.string().trim().min(2).max(500) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Enter a reply message.', code: 'VALIDATION_ERROR' });
    }
    const now = new Date().toISOString();
    const replyId = `rep-${crypto.randomUUID().slice(0, 10)}`;
    db.prepare('INSERT INTO collaboration_replies (id, request_id, sender_id, message, created_at) VALUES (?, ?, ?, ?, ?)').run(
      replyId,
      reqId,
      req.user!.id,
      parsed.data.message,
      now
    );
    db.prepare('UPDATE collaboration_requests SET updated_at = ? WHERE id = ?').run(now, reqId);
    res.status(201).json({ success: true, message: 'Reply posted!', data: { id: replyId } });
  });

  app.patch('/api/collaboration/requests/:id/status', requireActiveProfile, (req: AuthedRequest, res: Response) => {
    const reqId = paramStr(req.params.id);
    const parent = db.prepare('SELECT * FROM collaboration_requests WHERE id = ?').get(reqId) as Record<string, unknown> | undefined;
    if (!parent) return res.status(404).json({ success: false, message: 'Request not found.', code: 'NOT_FOUND' });

    const schema = z.object({ status: z.enum(['open', 'accepted', 'resolved']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid status.', code: 'VALIDATION_ERROR' });

    db.prepare('UPDATE collaboration_requests SET status = ?, updated_at = ? WHERE id = ?').run(
      parsed.data.status,
      new Date().toISOString(),
      reqId
    );
    res.json({ success: true, message: `Marked as ${parsed.data.status}.`, data: {} });
  });

  // ================= TEACHER ROUTES =================
  app.get('/api/teacher/classes', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const isAdmin = req.user!.role === 'admin';
    const rows = (isAdmin
      ? db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM class_enrollments ce WHERE ce.class_id = c.id) as learner_count FROM classes c ORDER BY c.created_at DESC`).all()
      : db
          .prepare(`SELECT c.*, (SELECT COUNT(*) FROM class_enrollments ce WHERE ce.class_id = c.id) as learner_count FROM classes c WHERE c.teacher_id = ? ORDER BY c.created_at DESC`)
          .all(req.user!.id)) as Array<Record<string, unknown>>;

    res.json({
      success: true,
      message: 'Classes loaded.',
      data: {
        classes: rows.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          gradeLevel: String(r.grade_level),
          teacherId: String(r.teacher_id),
          schoolId: r.school_id ? String(r.school_id) : null,
          classCode: String(r.class_code),
          codeActive: Boolean(r.code_active),
          learnerCount: Number(r.learner_count || 0),
          createdAt: String(r.created_at),
        })),
      },
    });
  });

  app.post('/api/teacher/classes', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const schema = z.object({ name: z.string().trim().min(2).max(80), gradeLevel: z.string().trim().max(40).default('') });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Provide a valid class name.', code: 'VALIDATION_ERROR' });
    }
    const id = `cls-${crypto.randomUUID()}`;
    const code = generateClassCode();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO classes (id, name, grade_level, teacher_id, school_id, class_code, code_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `).run(id, parsed.data.name, parsed.data.gradeLevel, req.user!.id, req.user!.schoolId, code, now);
    logAudit(db, req.user!, 'CLASS_CREATED', 'class', id, `Created class ${parsed.data.name}`);
    res.status(201).json({ success: true, message: 'Class created.', data: { id, classCode: code } });
  });

  const verifyClassOwnership = (classId: string, user: UserProfile) => {
    const cls = db.prepare('SELECT * FROM classes WHERE id = ?').get(classId) as Record<string, unknown> | undefined;
    if (!cls) return null;
    if (user.role !== 'admin' && String(cls.teacher_id) !== user.id) return 'forbidden';
    return cls;
  };

  app.post('/api/teacher/classes/:id/rotate-code', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const classId = paramStr(req.params.id);
    const cls = verifyClassOwnership(classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    const nextCode = generateClassCode();
    db.prepare('UPDATE classes SET class_code = ?, code_active = 1 WHERE id = ?').run(nextCode, classId);
    logAudit(db, req.user!, 'CLASS_CODE_ROTATED', 'class', classId, 'Rotated join code');
    res.json({ success: true, message: 'Class code rotated.', data: { classCode: nextCode } });
  });

  app.patch('/api/teacher/classes/:id/toggle-code', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const classId = paramStr(req.params.id);
    const cls = verifyClassOwnership(classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    const nextActive = Boolean(cls.code_active) ? 0 : 1;
    db.prepare('UPDATE classes SET code_active = ? WHERE id = ?').run(nextActive, classId);
    res.json({ success: true, message: nextActive ? 'Class code activated.' : 'Class code deactivated.', data: { codeActive: Boolean(nextActive) } });
  });

  app.get('/api/teacher/classes/:id/roster', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const classId = paramStr(req.params.id);
    const cls = verifyClassOwnership(classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    const learners = db
      .prepare(
        `SELECT u.id, u.username, u.display_name, u.learning_path, u.consent_status, ce.joined_at,
          (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.completed = 1) as completed_count,
          (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.mastered = 1) as mastered_count,
          (SELECT COALESCE(ROUND(AVG(lp.best_score)), 0) FROM lesson_progress lp WHERE lp.user_id = u.id) as avg_score,
          (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.flagged_for_help = 1) as help_flags
         FROM class_enrollments ce
         JOIN users u ON u.id = ce.learner_id
         WHERE ce.class_id = ?
         ORDER BY u.display_name ASC`
      )
      .all(classId) as Array<Record<string, unknown>>;

    res.json({ success: true, message: 'Roster loaded.', data: { learners } });
  });

  app.get('/api/teacher/classes/:id/help-flags', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const classId = paramStr(req.params.id);
    const cls = verifyClassOwnership(classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    const rows = db
      .prepare(
        `SELECT lp.id as progress_id, u.id as learner_id, u.display_name as learner_name, u.username as learner_username,
                l.id as lesson_id, l.title as lesson_title, COALESCE(lp.help_note, '') as help_note, lp.updated_at
         FROM class_enrollments ce
         JOIN users u ON u.id = ce.learner_id
         JOIN lesson_progress lp ON lp.user_id = u.id AND lp.flagged_for_help = 1
         JOIN lessons l ON l.id = lp.lesson_id
         WHERE ce.class_id = ?
         ORDER BY lp.updated_at DESC`
      )
      .all(classId) as Array<Record<string, unknown>>;

    res.json({
      success: true,
      message: 'Help flags loaded.',
      data: {
        flags: rows.map((r) => ({
          progressId: String(r.progress_id),
          learnerId: String(r.learner_id),
          learnerName: String(r.learner_name),
          learnerUsername: String(r.learner_username),
          lessonId: String(r.lesson_id),
          lessonTitle: String(r.lesson_title),
          helpNote: String(r.help_note || ''),
          updatedAt: String(r.updated_at),
        })),
      },
    });
  });

  app.patch('/api/teacher/help-flags/:progressId/resolve', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const progressId = paramStr(req.params.progressId);
    db.prepare('UPDATE lesson_progress SET flagged_for_help = 0, updated_at = ? WHERE id = ?').run(new Date().toISOString(), progressId);
    logAudit(db, req.user!, 'HELP_FLAG_RESOLVED', 'lesson_progress', progressId, 'Teacher marked learner help flag resolved');
    res.json({ success: true, message: 'Help request marked as resolved.', data: {} });
  });

  app.delete('/api/teacher/classes/:id/learners/:learnerId', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const classId = paramStr(req.params.id);
    const learnerId = paramStr(req.params.learnerId);
    const cls = verifyClassOwnership(classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    db.prepare('DELETE FROM class_enrollments WHERE class_id = ? AND learner_id = ?').run(classId, learnerId);
    logAudit(db, req.user!, 'LEARNER_REMOVED_FROM_CLASS', 'class', classId, `Removed learner ${learnerId} from roster`);
    res.json({ success: true, message: 'Learner removed from class roster (personal account and progress preserved).', data: {} });
  });

  app.get('/api/teacher/assignments', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const isAdmin = req.user!.role === 'admin';
    const rows = (isAdmin
      ? db
          .prepare(
            `SELECT a.*, c.name as class_name, l.title as lesson_title
             FROM assignments a JOIN classes c ON c.id = a.class_id JOIN lessons l ON l.id = a.lesson_id
             ORDER BY a.created_at DESC`
          )
          .all()
      : db
          .prepare(
            `SELECT a.*, c.name as class_name, l.title as lesson_title
             FROM assignments a JOIN classes c ON c.id = a.class_id JOIN lessons l ON l.id = a.lesson_id
             WHERE c.teacher_id = ?
             ORDER BY a.created_at DESC`
          )
          .all(req.user!.id)) as Array<Record<string, unknown>>;

    res.json({
      success: true,
      message: 'Assignments loaded.',
      data: {
        assignments: rows.map((a) => ({
          id: String(a.id),
          classId: String(a.class_id),
          className: String(a.class_name),
          lessonId: String(a.lesson_id),
          lessonTitle: String(a.lesson_title),
          instructions: String(a.instructions || ''),
          dueDate: a.due_date ? String(a.due_date) : null,
          createdAt: String(a.created_at),
        })),
      },
    });
  });

  app.post('/api/teacher/assignments', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      classId: z.string().min(1),
      lessonId: z.string().min(1),
      instructions: z.string().trim().max(500).default(''),
      dueDate: z.string().nullable().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid assignment details.', code: 'VALIDATION_ERROR' });
    }
    const cls = verifyClassOwnership(parsed.data.classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    const id = `asgn-${crypto.randomUUID()}`;
    db.prepare(`
      INSERT INTO assignments (id, class_id, lesson_id, instructions, due_date, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, parsed.data.classId, parsed.data.lessonId, parsed.data.instructions, parsed.data.dueDate || null, req.user!.id, new Date().toISOString());

    logAudit(db, req.user!, 'ASSIGNMENT_CREATED', 'assignment', id, `Assigned lesson ${parsed.data.lessonId} to class ${parsed.data.classId}`);
    res.status(201).json({ success: true, message: 'Assignment created.', data: { id } });
  });

  app.put('/api/teacher/classes/:id', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const classId = paramStr(req.params.id);
    const cls = verifyClassOwnership(classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    const schema = z.object({ name: z.string().trim().min(2).max(80), gradeLevel: z.string().trim().max(40).default('') });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid class details.', code: 'VALIDATION_ERROR' });

    db.prepare('UPDATE classes SET name = ?, grade_level = ? WHERE id = ?').run(parsed.data.name, parsed.data.gradeLevel, classId);
    logAudit(db, req.user!, 'CLASS_UPDATED', 'class', classId, `Updated class to "${parsed.data.name}"`);
    res.json({ success: true, message: 'Class updated.', data: {} });
  });

  app.put('/api/teacher/assignments/:id', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const asgnId = paramStr(req.params.id);
    const asgn = db.prepare('SELECT * FROM assignments WHERE id = ?').get(asgnId) as Record<string, unknown> | undefined;
    if (!asgn) return res.status(404).json({ success: false, message: 'Assignment not found.', code: 'NOT_FOUND' });
    const cls = verifyClassOwnership(String(asgn.class_id), req.user!);
    if (!cls || cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this assignment.', code: 'FORBIDDEN' });

    const schema = z.object({ instructions: z.string().trim().max(500).default(''), dueDate: z.string().nullable().optional() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid assignment update.', code: 'VALIDATION_ERROR' });

    db.prepare('UPDATE assignments SET instructions = ?, due_date = ? WHERE id = ?').run(parsed.data.instructions, parsed.data.dueDate || null, asgnId);
    logAudit(db, req.user!, 'ASSIGNMENT_UPDATED', 'assignment', asgnId, 'Updated assignment instructions/due date');
    res.json({ success: true, message: 'Assignment updated.', data: {} });
  });

  app.delete('/api/teacher/assignments/:id', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const asgnId = paramStr(req.params.id);
    const asgn = db.prepare('SELECT * FROM assignments WHERE id = ?').get(asgnId) as Record<string, unknown> | undefined;
    if (!asgn) return res.status(404).json({ success: false, message: 'Assignment not found.', code: 'NOT_FOUND' });
    const cls = verifyClassOwnership(String(asgn.class_id), req.user!);
    if (!cls || cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this assignment.', code: 'FORBIDDEN' });

    db.prepare('DELETE FROM assignments WHERE id = ?').run(asgnId);
    logAudit(db, req.user!, 'ASSIGNMENT_DELETED', 'assignment', asgnId, 'Removed class assignment');
    res.json({ success: true, message: 'Assignment removed.', data: {} });
  });

  // ================= PERMISSION-BASED TEACHER & ADMIN LESSON CMS CRUD =================
  app.get('/api/cms/lessons', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const isAdmin = req.user!.role === 'admin';
    const sql = isAdmin
      ? `SELECT l.*, m.title as module_title, u.display_name as created_by_name
         FROM lessons l
         JOIN modules m ON m.id = l.module_id
         LEFT JOIN users u ON u.id = l.created_by
         ORDER BY m.sort_order ASC, l.sort_order ASC`
      : `SELECT l.*, m.title as module_title, u.display_name as created_by_name
         FROM lessons l
         JOIN modules m ON m.id = l.module_id
         LEFT JOIN users u ON u.id = l.created_by
         WHERE l.status = 'published' OR l.created_by = ?
         ORDER BY m.sort_order ASC, l.sort_order ASC`;

    const rows = (isAdmin ? db.prepare(sql).all() : db.prepare(sql).all(req.user!.id)) as Array<Record<string, unknown>>;
    res.json({ success: true, message: 'CMS lessons loaded.', data: { lessons: rows.map(mapLessonRow) } });
  });

  app.post('/api/cms/lessons', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const parsed = lessonPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid lesson payload.',
        code: 'VALIDATION_ERROR',
      });
    }
    const d = parsed.data;
    const isAdmin = req.user!.role === 'admin';
    if (!isAdmin && (d.status === 'published' || d.status === 'archived')) {
      return res.status(403).json({
        success: false,
        message: 'Teachers can save lessons as Draft or submit for Review; an Administrator approves publication.',
        code: 'PUBLISH_PERMISSION_REQUIRED',
      });
    }

    const now = new Date().toISOString();
    const id = `les-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(d.title)}-${crypto.randomBytes(2).toString('hex')}`;
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM lessons WHERE module_id = ?').get(d.moduleId) as { m: number }
    ).m;

    db.prepare(`
      INSERT INTO lessons (
        id, module_id, slug, title, summary, duration_minutes, sort_order,
        status, version, recommended_paths_json, skills_json, content_json,
        created_by, updated_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'v1.0', ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      d.moduleId,
      slug,
      d.title,
      d.summary,
      d.durationMinutes,
      d.sortOrder ?? maxOrder + 1,
      d.status,
      JSON.stringify(d.recommendedPaths),
      JSON.stringify(d.skills),
      JSON.stringify(d.content),
      req.user!.id,
      req.user!.id,
      now,
      now
    );

    const createdRow = db
      .prepare('SELECT l.*, m.title as module_title, u.display_name as created_by_name FROM lessons l JOIN modules m ON m.id = l.module_id LEFT JOIN users u ON u.id = l.created_by WHERE l.id = ?')
      .get(id) as Record<string, unknown>;
    const lessonObj = mapLessonRow(createdRow);

    db.prepare(`
      INSERT INTO lesson_versions (id, lesson_id, version, title, status, change_summary, snapshot_json, created_by, created_at)
      VALUES (?, ?, 'v1.0', ?, ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), id, d.title, d.status, d.changeSummary || `Created by ${req.user!.role}`, JSON.stringify(lessonObj), req.user!.id, now);

    logAudit(db, req.user!, 'LESSON_CREATED', 'lesson', id, `Created "${d.title}" (v1.0, ${d.status})`);
    res.status(201).json({ success: true, message: `Lesson created as ${d.status} (v1.0).`, data: { lesson: lessonObj } });
  });

  app.put('/api/cms/lessons/:id', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const lessonId = paramStr(req.params.id);
    const existing = db.prepare('SELECT * FROM lessons WHERE id = ?').get(lessonId) as Record<string, unknown> | undefined;
    if (!existing) return res.status(404).json({ success: false, message: 'Lesson not found.', code: 'NOT_FOUND' });

    const isAdmin = req.user!.role === 'admin';
    if (!isAdmin && String(existing.created_by || '') !== req.user!.id) {
      return res.status(403).json({
        success: false,
        message: 'Teachers can only edit lessons they authored. Ask an Administrator to edit platform lessons.',
        code: 'FORBIDDEN_NOT_OWNER',
      });
    }

    const parsed = lessonPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid lesson payload.',
        code: 'VALIDATION_ERROR',
      });
    }
    const d = parsed.data;
    if (!isAdmin && d.status === 'published') {
      return res.status(403).json({
        success: false,
        message: 'Teachers can submit lessons for Review; only an Administrator can publish live.',
        code: 'PUBLISH_PERMISSION_REQUIRED',
      });
    }

    const nextVersion = bumpMinorVersion(String(existing.version || 'v1.0'));
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE lessons
      SET module_id = ?, title = ?, summary = ?, duration_minutes = ?, sort_order = ?,
          status = ?, version = ?, recommended_paths_json = ?, skills_json = ?,
          content_json = ?, updated_by = ?, updated_at = ?
      WHERE id = ?
    `).run(
      d.moduleId,
      d.title,
      d.summary,
      d.durationMinutes,
      d.sortOrder ?? Number(existing.sort_order),
      d.status,
      nextVersion,
      JSON.stringify(d.recommendedPaths),
      JSON.stringify(d.skills),
      JSON.stringify(d.content),
      req.user!.id,
      now,
      lessonId
    );

    const updatedRow = db
      .prepare('SELECT l.*, m.title as module_title, u.display_name as created_by_name FROM lessons l JOIN modules m ON m.id = l.module_id LEFT JOIN users u ON u.id = l.created_by WHERE l.id = ?')
      .get(lessonId) as Record<string, unknown>;
    const lessonObj = mapLessonRow(updatedRow);

    db.prepare(`
      INSERT INTO lesson_versions (id, lesson_id, version, title, status, change_summary, snapshot_json, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), lessonId, nextVersion, d.title, d.status, d.changeSummary || `Updated to ${nextVersion}`, JSON.stringify(lessonObj), req.user!.id, now);

    logAudit(db, req.user!, 'LESSON_UPDATED', 'lesson', lessonId, `Updated "${d.title}" to ${nextVersion} (${d.status})`);
    res.json({ success: true, message: `Lesson saved as ${nextVersion}.`, data: { lesson: lessonObj } });
  });

  // Safe Soft-Delete (Archive) — never wipes learner history or version snapshots
  app.delete('/api/cms/lessons/:id', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const lessonId = paramStr(req.params.id);
    const existing = db.prepare('SELECT * FROM lessons WHERE id = ?').get(lessonId) as Record<string, unknown> | undefined;
    if (!existing) return res.status(404).json({ success: false, message: 'Lesson not found.', code: 'NOT_FOUND' });

    const isAdmin = req.user!.role === 'admin';
    if (!isAdmin) {
      if (String(existing.created_by || '') !== req.user!.id) {
        return res.status(403).json({ success: false, message: 'Teachers can only archive their own lessons.', code: 'FORBIDDEN_NOT_OWNER' });
      }
      if (String(existing.status) === 'published') {
        return res.status(403).json({ success: false, message: 'Only an Administrator can archive a live published lesson.', code: 'FORBIDDEN_PUBLISHED' });
      }
    }

    const nextVersion = bumpMinorVersion(String(existing.version || 'v1.0'));
    const now = new Date().toISOString();
    db.prepare("UPDATE lessons SET status = 'archived', version = ?, updated_by = ?, updated_at = ? WHERE id = ?").run(
      nextVersion,
      req.user!.id,
      now,
      lessonId
    );
    const updatedRow = db
      .prepare('SELECT l.*, m.title as module_title, u.display_name as created_by_name FROM lessons l JOIN modules m ON m.id = l.module_id LEFT JOIN users u ON u.id = l.created_by WHERE l.id = ?')
      .get(lessonId) as Record<string, unknown>;
    const lessonObj = mapLessonRow(updatedRow);
    db.prepare(`
      INSERT INTO lesson_versions (id, lesson_id, version, title, status, change_summary, snapshot_json, created_by, created_at)
      VALUES (?, ?, ?, ?, 'archived', 'Archived (soft-deleted) via CMS', ?, ?, ?)
    `).run(crypto.randomUUID(), lessonId, nextVersion, lessonObj.title, JSON.stringify(lessonObj), req.user!.id, now);

    logAudit(db, req.user!, 'LESSON_ARCHIVED', 'lesson', lessonId, `Archived "${lessonObj.title}" as ${nextVersion}`);
    res.json({ success: true, message: `Lesson archived safely as ${nextVersion} (history preserved).`, data: { lesson: lessonObj } });
  });

  app.post('/api/cms/media', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      filename: z.string().trim().min(1).max(120),
      mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
      dataBase64: z.string().min(20).max(4_500_000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Upload a valid PNG, JPG, WEBP, or GIF image (max ~3 MB).', code: 'VALIDATION_ERROR' });
    }
    const extMap: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
    const ext = extMap[parsed.data.mimeType];
    const base = slugify(parsed.data.filename.replace(/\.[^.]+$/, ''));
    const uniqueName = `${base}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
    const uploadsDir = path.join(process.cwd(), 'public', 'media', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    const buf = Buffer.from(parsed.data.dataBase64, 'base64');
    if (buf.length > 3 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Image exceeds 3 MB size limit.', code: 'FILE_TOO_LARGE' });
    }
    fs.writeFileSync(path.join(uploadsDir, uniqueName), buf);
    const url = `/media/uploads/${uniqueName}`;
    logAudit(db, req.user!, 'MEDIA_UPLOADED', 'media', uniqueName, `Uploaded image ${url}`);
    res.status(201).json({ success: true, message: 'Image uploaded safely.', data: { url } });
  });

  app.get('/api/teacher/classes/:id/export.csv', requireRole('teacher', 'admin'), (req: AuthedRequest, res: Response) => {
    const classId = paramStr(req.params.id);
    const cls = verifyClassOwnership(classId, req.user!);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.', code: 'NOT_FOUND' });
    if (cls === 'forbidden') return res.status(403).json({ success: false, message: 'Not authorized for this class.', code: 'FORBIDDEN' });

    const rows = db
      .prepare(
        `SELECT u.display_name, u.username, u.learning_path, u.consent_status,
          (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.completed = 1) as completed_count,
          (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.mastered = 1) as mastered_count,
          (SELECT COALESCE(ROUND(AVG(lp.best_score)), 0) FROM lesson_progress lp WHERE lp.user_id = u.id) as avg_score,
          (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.flagged_for_help = 1) as help_flags
         FROM class_enrollments ce JOIN users u ON u.id = ce.learner_id
         WHERE ce.class_id = ? ORDER BY u.display_name ASC`
      )
      .all(classId) as Array<Record<string, unknown>>;

    const escapeCsv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['Display Name', 'Username', 'Path', 'Consent Status', 'Lessons Completed', 'Lessons Mastered', 'Avg Best Score (%)', 'Help Flags'].join(',');
    const lines = rows.map((r) =>
      [r.display_name, r.username, r.learning_path, r.consent_status, r.completed_count, r.mastered_count, r.avg_score, r.help_flags]
        .map(escapeCsv)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="class-progress-${slugify(String(cls.name))}.csv"`);
    res.send([header, ...lines].join('\n'));
  });

  // ================= ADMINISTRATOR ROUTES (CONTENT CMS + GOVERNANCE) =================
  app.get('/api/admin/overview', requireRole('admin'), (_req: AuthedRequest, res: Response) => {
    const totalLearners = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'learner'").get() as { c: number }).c;
    const totalTeachers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'teacher'").get() as { c: number }).c;
    const totalPublishedLessons = (db.prepare("SELECT COUNT(*) as c FROM lessons WHERE status = 'published'").get() as { c: number }).c;
    const totalDraftLessons = (db.prepare("SELECT COUNT(*) as c FROM lessons WHERE status IN ('draft','review')").get() as { c: number }).c;
    const pendingConsentCount = (db.prepare("SELECT COUNT(*) as c FROM users WHERE consent_status = 'pending_consent'").get() as { c: number }).c;
    const openPrivacyRequests = (db.prepare("SELECT COUNT(*) as c FROM privacy_requests WHERE status != 'completed'").get() as { c: number }).c;
    const openIncidents = (db.prepare("SELECT COUNT(*) as c FROM incident_reports WHERE status = 'open'").get() as { c: number }).c;
    const avgScoreRow = db.prepare('SELECT COALESCE(ROUND(AVG(best_score)), 0) as avg_score FROM lesson_progress').get() as { avg_score: number };
    const totalCompletions = (db.prepare('SELECT COUNT(*) as c FROM lesson_progress WHERE completed = 1').get() as { c: number }).c;
    const totalMasteries = (db.prepare('SELECT COUNT(*) as c FROM lesson_progress WHERE mastered = 1').get() as { c: number }).c;

    res.json({
      success: true,
      message: 'Admin overview loaded.',
      data: {
        totalLearners,
        totalTeachers,
        totalPublishedLessons,
        totalDraftLessons,
        pendingConsentCount,
        openPrivacyRequests,
        openIncidents,
        averageScorePercent: avgScoreRow.avg_score,
        totalCompletions,
        totalMasteries,
      },
    });
  });

  app.get('/api/admin/metrics/:metric', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const metric = paramStr(req.params.metric);

    if (metric === 'published_lessons') {
      const rows = db
        .prepare(
          `SELECT l.id, l.title, m.title as module_title, l.version, l.duration_minutes,
                  COALESCE(u.display_name, 'Platform Administrator') as author_name, l.updated_at
           FROM lessons l
           JOIN modules m ON m.id = l.module_id
           LEFT JOIN users u ON u.id = l.created_by
           WHERE l.status = 'published'
           ORDER BY m.sort_order ASC, l.sort_order ASC`
        )
        .all();
      return res.json({ success: true, message: 'Published lessons loaded.', data: { metric, rows } });
    }

    if (metric === 'learners') {
      const rows = db
        .prepare(
          `SELECT u.id, u.display_name, u.username, u.learning_path, u.consent_status,
                  COALESCE(s.name, 'Individual') as school_name,
                  (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.completed = 1) as completed_count,
                  (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.mastered = 1) as mastered_count,
                  (SELECT COALESCE(ROUND(AVG(lp.best_score)), 0) FROM lesson_progress lp WHERE lp.user_id = u.id) as avg_score,
                  u.created_at
           FROM users u
           LEFT JOIN schools s ON s.id = u.school_id
           WHERE u.role = 'learner'
           ORDER BY u.created_at DESC`
        )
        .all();
      return res.json({ success: true, message: 'Learners loaded.', data: { metric, rows } });
    }

    if (metric === 'completions' || metric === 'masteries' || metric === 'scores') {
      const filterSql =
        metric === 'completions'
          ? 'WHERE lp.completed = 1'
          : metric === 'masteries'
          ? 'WHERE lp.mastered = 1'
          : 'WHERE lp.attempts > 0';
      const orderSql = metric === 'scores' ? 'ORDER BY lp.best_score DESC, lp.updated_at DESC' : 'ORDER BY lp.updated_at DESC';

      const rows = db
        .prepare(
          `SELECT lp.id, u.display_name as learner_name, u.username as learner_username,
                  l.title as lesson_title, m.title as module_title,
                  lp.best_score, lp.last_score, lp.attempts, lp.time_spent_seconds,
                  lp.simulation_completed, lp.completed, lp.mastered, lp.completed_at, lp.updated_at
           FROM lesson_progress lp
           JOIN users u ON u.id = lp.user_id
           JOIN lessons l ON l.id = lp.lesson_id
           JOIN modules m ON m.id = l.module_id
           ${filterSql}
           ${orderSql}`
        )
        .all();
      return res.json({ success: true, message: 'Progress drill-down loaded.', data: { metric, rows } });
    }

    if (metric === 'pending_consent') {
      const rows = db
        .prepare(
          `SELECT u.id, u.display_name, u.username, u.date_of_birth, u.consent_status,
                  u.consent_notice_version, COALESCE(u.guardian_contact_hint, 'Not provided') as guardian_hint, u.created_at
           FROM users u
           WHERE u.consent_status = 'pending_consent'
           ORDER BY u.created_at DESC`
        )
        .all();
      return res.json({ success: true, message: 'Pending consent records loaded.', data: { metric, rows } });
    }

    if (metric === 'privacy_requests') {
      const rows = db
        .prepare(
          `SELECT pr.id, u.display_name as learner_name, u.username, pr.request_type, pr.details, pr.status, pr.created_at
           FROM privacy_requests pr
           JOIN users u ON u.id = pr.user_id
           WHERE pr.status != 'completed'
           ORDER BY pr.created_at DESC`
        )
        .all();
      return res.json({ success: true, message: 'Open privacy requests loaded.', data: { metric, rows } });
    }

    if (metric === 'safety_reports') {
      const rows = db
        .prepare(
          `SELECT ir.id, COALESCE(u.display_name, 'Anonymous / Guest') as reporter_name,
                  ir.category, ir.description, ir.status, ir.created_at
           FROM incident_reports ir
           LEFT JOIN users u ON u.id = ir.user_id
           WHERE ir.status = 'open'
           ORDER BY ir.created_at DESC`
        )
        .all();
      return res.json({ success: true, message: 'Open safety reports loaded.', data: { metric, rows } });
    }

    return res.status(400).json({ success: false, message: 'Unknown metric key.', code: 'INVALID_METRIC' });
  });

  app.post('/api/admin/modules', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      title: z.string().trim().min(3).max(100),
      description: z.string().trim().min(5).max(300),
      icon: z.string().trim().default('BookOpen'),
      color: z.string().trim().default('teal'),
      sortOrder: z.number().int().min(1).max(100).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid module details.', code: 'VALIDATION_ERROR' });
    }
    const now = new Date().toISOString();
    const id = `mod-${slugify(parsed.data.title)}-${crypto.randomBytes(2).toString('hex')}`;
    const slug = `${slugify(parsed.data.title)}-${crypto.randomBytes(2).toString('hex')}`;
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM modules').get() as { m: number }).m;
    db.prepare(`
      INSERT INTO modules (id, slug, title, description, icon, sort_order, color, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, slug, parsed.data.title, parsed.data.description, parsed.data.icon, parsed.data.sortOrder ?? maxOrder + 1, parsed.data.color, now, now);

    logAudit(db, req.user!, 'MODULE_CREATED', 'module', id, `Created module "${parsed.data.title}"`);
    res.status(201).json({ success: true, message: 'Module created.', data: { id } });
  });

  app.put('/api/admin/modules/:id', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const modId = paramStr(req.params.id);
    const schema = z.object({
      title: z.string().trim().min(3).max(100),
      description: z.string().trim().min(5).max(300),
      sortOrder: z.number().int().min(1).max(100).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid module details.', code: 'VALIDATION_ERROR' });
    const existing = db.prepare('SELECT * FROM modules WHERE id = ?').get(modId) as Record<string, unknown> | undefined;
    if (!existing) return res.status(404).json({ success: false, message: 'Module not found.', code: 'NOT_FOUND' });
    db.prepare('UPDATE modules SET title = ?, description = ?, sort_order = ?, updated_at = ? WHERE id = ?').run(
      parsed.data.title,
      parsed.data.description,
      parsed.data.sortOrder ?? Number(existing.sort_order),
      new Date().toISOString(),
      modId
    );
    logAudit(db, req.user!, 'MODULE_UPDATED', 'module', modId, `Updated module "${parsed.data.title}"`);
    res.json({ success: true, message: 'Module updated.', data: {} });
  });

  app.post('/api/admin/media', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      filename: z.string().trim().min(1).max(120),
      mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
      dataBase64: z.string().min(20).max(4_500_000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Upload a valid PNG, JPG, WEBP, or GIF image (max ~3 MB).', code: 'VALIDATION_ERROR' });
    }
    const extMap: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
    const ext = extMap[parsed.data.mimeType];
    const base = slugify(parsed.data.filename.replace(/\.[^.]+$/, ''));
    const uniqueName = `${base}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
    const uploadsDir = path.join(process.cwd(), 'public', 'media', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    const buf = Buffer.from(parsed.data.dataBase64, 'base64');
    if (buf.length > 3 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Image exceeds 3 MB size limit.', code: 'FILE_TOO_LARGE' });
    }
    fs.writeFileSync(path.join(uploadsDir, uniqueName), buf);
    const url = `/media/uploads/${uniqueName}`;
    logAudit(db, req.user!, 'MEDIA_UPLOADED', 'media', uniqueName, `Uploaded image ${url} (${buf.length} bytes)`);
    res.status(201).json({ success: true, message: 'Image uploaded safely.', data: { url } });
  });

  app.post('/api/admin/lessons', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const parsed = lessonPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid lesson payload.',
        code: 'VALIDATION_ERROR',
      });
    }
    const d = parsed.data;
    const now = new Date().toISOString();
    const id = `les-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(d.title)}-${crypto.randomBytes(2).toString('hex')}`;
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM lessons WHERE module_id = ?').get(d.moduleId) as { m: number }
    ).m;

    db.prepare(`
      INSERT INTO lessons (
        id, module_id, slug, title, summary, duration_minutes, sort_order,
        status, version, recommended_paths_json, skills_json, content_json,
        created_by, updated_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'v1.0', ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      d.moduleId,
      slug,
      d.title,
      d.summary,
      d.durationMinutes,
      d.sortOrder ?? maxOrder + 1,
      d.status,
      JSON.stringify(d.recommendedPaths),
      JSON.stringify(d.skills),
      JSON.stringify(d.content),
      req.user!.id,
      req.user!.id,
      now,
      now
    );

    const createdRow = db
      .prepare('SELECT l.*, m.title as module_title FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.id = ?')
      .get(id) as Record<string, unknown>;
    const lessonObj = mapLessonRow(createdRow);

    db.prepare(`
      INSERT INTO lesson_versions (id, lesson_id, version, title, status, change_summary, snapshot_json, created_by, created_at)
      VALUES (?, ?, 'v1.0', ?, ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), id, d.title, d.status, d.changeSummary || 'Created new lesson', JSON.stringify(lessonObj), req.user!.id, now);

    logAudit(db, req.user!, 'LESSON_CREATED', 'lesson', id, `Created "${d.title}" (v1.0, ${d.status})`);
    res.status(201).json({ success: true, message: 'Lesson created (v1.0).', data: { lesson: lessonObj } });
  });

  app.put('/api/admin/lessons/:id', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const lessonId = paramStr(req.params.id);
    const existing = db.prepare('SELECT * FROM lessons WHERE id = ?').get(lessonId) as Record<string, unknown> | undefined;
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Lesson not found.', code: 'NOT_FOUND' });
    }
    const parsed = lessonPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid lesson payload.',
        code: 'VALIDATION_ERROR',
      });
    }

    const d = parsed.data;
    const nextVersion = bumpMinorVersion(String(existing.version || 'v1.0'));
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE lessons
      SET module_id = ?, title = ?, summary = ?, duration_minutes = ?, sort_order = ?,
          status = ?, version = ?, recommended_paths_json = ?, skills_json = ?,
          content_json = ?, updated_by = ?, updated_at = ?
      WHERE id = ?
    `).run(
      d.moduleId,
      d.title,
      d.summary,
      d.durationMinutes,
      d.sortOrder ?? Number(existing.sort_order),
      d.status,
      nextVersion,
      JSON.stringify(d.recommendedPaths),
      JSON.stringify(d.skills),
      JSON.stringify(d.content),
      req.user!.id,
      now,
      lessonId
    );

    const updatedRow = db
      .prepare('SELECT l.*, m.title as module_title FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.id = ?')
      .get(lessonId) as Record<string, unknown>;
    const lessonObj = mapLessonRow(updatedRow);

    db.prepare(`
      INSERT INTO lesson_versions (id, lesson_id, version, title, status, change_summary, snapshot_json, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      lessonId,
      nextVersion,
      d.title,
      d.status,
      d.changeSummary || `Updated to ${nextVersion}`,
      JSON.stringify(lessonObj),
      req.user!.id,
      now
    );

    logAudit(
      db,
      req.user!,
      'LESSON_UPDATED',
      'lesson',
      lessonId,
      `Updated "${d.title}" to ${nextVersion} (${d.status}): ${d.changeSummary || 'Admin update'}`
    );

    res.json({ success: true, message: `Lesson saved as ${nextVersion}.`, data: { lesson: lessonObj } });
  });

  app.get('/api/admin/lessons/:id/versions', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const lessonId = paramStr(req.params.id);
    const rows = db
      .prepare(
        `SELECT lv.*, u.display_name as created_by_name
         FROM lesson_versions lv
         LEFT JOIN users u ON u.id = lv.created_by
         WHERE lv.lesson_id = ?
         ORDER BY lv.created_at DESC`
      )
      .all(lessonId) as Array<Record<string, unknown>>;

    res.json({
      success: true,
      message: 'Version history loaded.',
      data: {
        versions: rows.map((r) => ({
          id: String(r.id),
          lessonId: String(r.lesson_id),
          version: String(r.version),
          title: String(r.title),
          status: String(r.status),
          changeSummary: String(r.change_summary || ''),
          snapshot: JSON.parse(String(r.snapshot_json)),
          createdBy: r.created_by ? String(r.created_by) : null,
          createdByName: r.created_by_name ? String(r.created_by_name) : 'System',
          createdAt: String(r.created_at),
        })),
      },
    });
  });

  app.post('/api/admin/lessons/:id/restore/:versionId', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const lessonId = paramStr(req.params.id);
    const versionId = paramStr(req.params.versionId);
    const existing = db.prepare('SELECT * FROM lessons WHERE id = ?').get(lessonId) as Record<string, unknown> | undefined;
    const versionRow = db
      .prepare('SELECT * FROM lesson_versions WHERE id = ? AND lesson_id = ?')
      .get(versionId, lessonId) as Record<string, unknown> | undefined;

    if (!existing || !versionRow) {
      return res.status(404).json({ success: false, message: 'Lesson or version snapshot not found.', code: 'NOT_FOUND' });
    }

    const snap = JSON.parse(String(versionRow.snapshot_json)) as LessonItem;
    const nextVersion = bumpMinorVersion(String(existing.version || 'v1.0'));
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE lessons
      SET module_id = ?, title = ?, summary = ?, duration_minutes = ?, sort_order = ?,
          status = ?, version = ?, recommended_paths_json = ?, skills_json = ?,
          content_json = ?, updated_by = ?, updated_at = ?
      WHERE id = ?
    `).run(
      snap.moduleId,
      snap.title,
      snap.summary,
      snap.durationMinutes,
      snap.sortOrder,
      snap.status,
      nextVersion,
      JSON.stringify(snap.recommendedPaths),
      JSON.stringify(snap.skills),
      JSON.stringify(snap.content),
      req.user!.id,
      now,
      lessonId
    );

    const updatedRow = db
      .prepare('SELECT l.*, m.title as module_title FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.id = ?')
      .get(lessonId) as Record<string, unknown>;
    const lessonObj = mapLessonRow(updatedRow);

    db.prepare(`
      INSERT INTO lesson_versions (id, lesson_id, version, title, status, change_summary, snapshot_json, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      lessonId,
      nextVersion,
      snap.title,
      snap.status,
      `Restored from ${String(versionRow.version)}`,
      JSON.stringify(lessonObj),
      req.user!.id,
      now
    );

    logAudit(db, req.user!, 'LESSON_VERSION_RESTORED', 'lesson', lessonId, `Restored ${String(versionRow.version)} as ${nextVersion}`);
    res.json({ success: true, message: `Restored ${String(versionRow.version)} as ${nextVersion}.`, data: { lesson: lessonObj } });
  });

  app.get('/api/admin/users', requireRole('admin'), (_req: AuthedRequest, res: Response) => {
    const rows = db
      .prepare(
        `SELECT u.*, sc.name as school_name, sc.logo_text as school_logo_text
         FROM users u LEFT JOIN schools sc ON sc.id = u.school_id
         ORDER BY u.created_at DESC`
      )
      .all() as Array<Record<string, unknown>>;
    res.json({ success: true, message: 'Users loaded.', data: { users: rows.map(mapUserRow) } });
  });

  app.patch('/api/admin/users/:id/role', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const userId = paramStr(req.params.id);
    const schema = z.object({ role: z.enum(['learner', 'teacher', 'admin']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid role.', code: 'VALIDATION_ERROR' });
    }
    db.prepare('UPDATE users SET role = ?, updated_at = ? WHERE id = ?').run(parsed.data.role, new Date().toISOString(), userId);
    logAudit(db, req.user!, 'USER_ROLE_CHANGED', 'user', userId, `Role set to ${parsed.data.role}`);
    res.json({ success: true, message: 'User role updated.', data: {} });
  });

  app.post('/api/admin/users/:id/reset-password', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const userId = paramStr(req.params.id);
    const schema = z.object({ newPassword: z.string().min(8).max(128) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.', code: 'VALIDATION_ERROR' });
    const hash = bcrypt.hashSync(parsed.data.newPassword, 10);
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(hash, new Date().toISOString(), userId);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    logAudit(db, req.user!, 'USER_PASSWORD_RESET', 'user', userId, 'Administrator reset user password and invalidated active sessions');
    res.json({ success: true, message: 'Password reset cleanly and active sessions cleared.', data: {} });
  });

  app.get('/api/admin/incidents', requireRole('admin'), (_req: AuthedRequest, res: Response) => {
    const rows = db
      .prepare(
        `SELECT ir.*, u.username, u.display_name
         FROM incident_reports ir LEFT JOIN users u ON u.id = ir.user_id
         ORDER BY ir.created_at DESC`
      )
      .all() as Array<Record<string, unknown>>;
    res.json({
      success: true,
      message: 'Incident reports loaded.',
      data: {
        incidents: rows.map((r) => ({
          id: String(r.id),
          userId: r.user_id ? String(r.user_id) : null,
          username: r.username ? String(r.username) : null,
          displayName: r.display_name ? String(r.display_name) : 'Anonymous / Guest',
          category: String(r.category),
          description: String(r.description),
          status: String(r.status),
          createdAt: String(r.created_at),
        })),
      },
    });
  });

  app.patch('/api/admin/incidents/:id', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const incId = paramStr(req.params.id);
    const schema = z.object({ status: z.enum(['open', 'in_review', 'resolved']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid status.', code: 'VALIDATION_ERROR' });
    db.prepare('UPDATE incident_reports SET status = ? WHERE id = ?').run(parsed.data.status, incId);
    logAudit(db, req.user!, 'INCIDENT_STATUS_UPDATED', 'incident', incId, `Status -> ${parsed.data.status}`);
    res.json({ success: true, message: 'Incident report updated.', data: {} });
  });

  app.post('/api/admin/users/:id/verify-consent', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const userId = paramStr(req.params.id);
    const schema = z.object({
      status: z.enum(['verified', 'withdrawn', 'pending_consent']),
      method: z.string().trim().min(3).max(120).default('school_signed_form_checked'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid consent verification payload.', code: 'VALIDATION_ERROR' });
    }
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE users
      SET consent_status = ?, consent_method = ?, consent_notice_version = ?,
          consent_verified_at = ?, updated_at = ?
      WHERE id = ?
    `).run(
      parsed.data.status,
      parsed.data.method,
      CONSENT_NOTICE_VERSION,
      parsed.data.status === 'verified' ? now : null,
      now,
      userId
    );
    logAudit(db, req.user!, 'CONSENT_STATUS_UPDATED', 'user', userId, `Set consent=${parsed.data.status} via ${parsed.data.method}`);
    res.json({ success: true, message: `Consent status updated to ${parsed.data.status}.`, data: {} });
  });

  app.get('/api/admin/schools', requireRole('admin'), (_req: AuthedRequest, res: Response) => {
    const rows = db.prepare('SELECT * FROM schools ORDER BY name ASC').all() as Array<Record<string, unknown>>;
    res.json({
      success: true,
      message: 'Schools loaded.',
      data: {
        schools: rows.map((s) => ({
          id: String(s.id),
          name: String(s.name),
          district: String(s.district),
          province: String(s.province),
          logoText: String(s.logo_text),
          certificateBrandingApproved: Boolean(s.certificate_branding_approved),
          createdAt: String(s.created_at),
        })),
      },
    });
  });

  app.post('/api/admin/schools', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      district: z.string().trim().max(80).default(''),
      province: z.string().trim().max(80).default(''),
      logoText: z.string().trim().max(12).default('SCH'),
      certificateBrandingApproved: z.boolean().default(false),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid school details.', code: 'VALIDATION_ERROR' });
    }
    const id = `school-${slugify(parsed.data.name)}-${crypto.randomBytes(2).toString('hex')}`;
    db.prepare(`
      INSERT INTO schools (id, name, district, province, logo_text, certificate_branding_approved, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, parsed.data.name, parsed.data.district, parsed.data.province, parsed.data.logoText, parsed.data.certificateBrandingApproved ? 1 : 0, new Date().toISOString());
    logAudit(db, req.user!, 'SCHOOL_CREATED', 'school', id, `Created school ${parsed.data.name}`);
    res.status(201).json({ success: true, message: 'School added.', data: { id } });
  });

  app.get('/api/admin/privacy-requests', requireRole('admin'), (_req: AuthedRequest, res: Response) => {
    const rows = db
      .prepare(
        `SELECT pr.*, u.username, u.display_name
         FROM privacy_requests pr JOIN users u ON u.id = pr.user_id
         ORDER BY pr.created_at DESC`
      )
      .all() as Array<Record<string, unknown>>;
    res.json({
      success: true,
      message: 'Privacy requests loaded.',
      data: {
        requests: rows.map((r) => ({
          id: String(r.id),
          userId: String(r.user_id),
          username: String(r.username),
          displayName: String(r.display_name),
          requestType: String(r.request_type),
          details: String(r.details),
          status: String(r.status),
          createdAt: String(r.created_at),
          resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
        })),
      },
    });
  });

  app.patch('/api/admin/privacy-requests/:id', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const reqId = paramStr(req.params.id);
    const schema = z.object({ status: z.enum(['open', 'in_review', 'completed']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid status.', code: 'VALIDATION_ERROR' });
    const resolvedAt = parsed.data.status === 'completed' ? new Date().toISOString() : null;
    db.prepare('UPDATE privacy_requests SET status = ?, resolved_at = ? WHERE id = ?').run(parsed.data.status, resolvedAt, reqId);
    logAudit(db, req.user!, 'PRIVACY_REQUEST_UPDATED', 'privacy_request', reqId, `Status -> ${parsed.data.status}`);
    res.json({ success: true, message: 'Privacy request updated.', data: {} });
  });

  app.get('/api/admin/certificates', requireRole('admin'), (_req: AuthedRequest, res: Response) => {
    const rows = db.prepare('SELECT * FROM certificates ORDER BY issued_at DESC').all() as Array<Record<string, unknown>>;
    res.json({ success: true, message: 'Certificates loaded.', data: { certificates: rows } });
  });

  app.post('/api/admin/certificates/:id/revoke', requireRole('admin'), (req: AuthedRequest, res: Response) => {
    const certId = paramStr(req.params.id);
    const schema = z.object({ reason: z.string().trim().min(3).max(200) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Provide a revocation reason.', code: 'VALIDATION_ERROR' });
    db.prepare('UPDATE certificates SET revoked = 1, revoked_reason = ? WHERE id = ?').run(parsed.data.reason, certId);
    logAudit(db, req.user!, 'CERTIFICATE_REVOKED', 'certificate', certId, parsed.data.reason);
    res.json({ success: true, message: 'Certificate revoked.', data: {} });
  });

  app.get('/api/admin/audit-logs', requireRole('admin'), (_req: AuthedRequest, res: Response) => {
    const rows = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100').all() as Array<Record<string, unknown>>;
    res.json({
      success: true,
      message: 'Audit logs loaded.',
      data: {
        logs: rows.map((r) => ({
          id: String(r.id),
          actorId: r.actor_id ? String(r.actor_id) : null,
          actorName: String(r.actor_name),
          action: String(r.action),
          entityType: String(r.entity_type),
          entityId: r.entity_id ? String(r.entity_id) : null,
          details: String(r.details),
          createdAt: String(r.created_at),
        })),
      },
    });
  });

  // Mount modular premium feature routes (Bookmarks, Notes, SSE Notifications, QR Certificates,
  // Daily Quests, Flashcards, Socratic Tutor, Project Sandboxes, Live Classroom, Guardian Portal)
  app.use(
    createPremiumRouter({
      db,
      requireAuth,
      requireActiveProfile,
      requireRole: (roles) => requireRole(...roles),
    })
  );

  // Mount SCORM 1.2 & 2004 package ingestion, safe content server, and CMI progress router
  app.use(
    createScormRouter({
      db,
      requireAuth,
      requireActiveProfile,
      requireRole: (roles) => requireRole(...roles),
    })
  );

  // Mount "How I Was Scammed" Community Scam Awareness Hub router
  app.use(
    createScamRouter({
      db,
      requireAuth,
      requireRole: (roles) => requireRole(...roles),
    })
  );

  // Trigger real-time notifications helper reference (keeps export active)
  void pushNotification;

  const distPath = path.join(process.cwd(), 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API Error]', err instanceof Error ? err.message : 'Unknown error');
    res.status(500).json({
      success: false,
      message: 'Something went wrong on the server. Please try again.',
      code: 'INTERNAL_ERROR',
    });
  });

  return app;
}

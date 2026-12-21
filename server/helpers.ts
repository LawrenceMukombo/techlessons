import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import {
  MASTERY_THRESHOLD_PERCENT,
  type LessonItem,
  type UserProfile,
} from '../shared/types.js';

export function calculateAgeYears(dobIso: string): number {
  const dob = new Date(dobIso);
  if (Number.isNaN(dob.getTime())) return 0;
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const m = now.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) {
    age--;
  }
  return age;
}

export function bumpMinorVersion(current: string): string {
  const match = /^v(\d+)\.(\d+)$/.exec(current.trim());
  if (!match) return 'v1.1';
  const major = Number(match[1]);
  const minor = Number(match[2]) + 1;
  return `v${major}.${minor}`;
}

export function generateClassCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || `item-${Date.now()}`
  );
}

export function isSafeMediaUrl(url: string | undefined, kind: 'image' | 'video'): boolean {
  if (!url || url.trim() === '') return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/media/')) {
    return !trimmed.includes('..') && /^\/media\/[a-zA-Z0-9._/-]+$/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (kind === 'video') {
      const host = parsed.hostname.toLowerCase();
      const allowedVideoHosts = ['www.youtube.com', 'youtube.com', 'youtu.be', 'www.youtube-nocookie.com', 'youtube-nocookie.com', 'player.vimeo.com', 'vimeo.com'];
      const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname);
      return allowedVideoHosts.includes(host) || isDirectVideo;
    }
    return true;
  } catch {
    return false;
  }
}

export function updateUserStreakAndGamification(
  db: DatabaseSync,
  userId: string,
  options: { addArcadeXp?: number; missedQuestions?: Array<{ lessonId: string; lessonTitle: string; question: unknown; missedAt: string }>; resolveQuestionId?: string }
): void {
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const existing = db.prepare('SELECT * FROM user_gamification WHERE user_id = ?').get(userId) as Record<string, unknown> | undefined;

  let arcadeXp = Number(existing?.arcade_xp || 0) + (options.addArcadeXp || 0);
  let currentStreak = Number(existing?.current_streak || 0);
  const lastDate = existing?.last_active_date ? String(existing.last_active_date) : null;

  if (!lastDate) {
    currentStreak = 1;
  } else if (lastDate !== todayIso) {
    const prevMs = new Date(`${lastDate}T00:00:00Z`).getTime();
    const todayMs = new Date(`${todayIso}T00:00:00Z`).getTime();
    const diffDays = Math.round((todayMs - prevMs) / (1000 * 60 * 60 * 24));
    // Gentle 2-day offline/weekend grace window so learners in low-connectivity areas aren't unfairly reset
    if (diffDays >= 1 && diffDays <= 2) {
      currentStreak += 1;
    } else if (diffDays > 2) {
      currentStreak = 1;
    }
  }

  let missed: Array<{ lessonId: string; lessonTitle: string; question: { id: string }; missedAt: string }> = [];
  try {
    missed = JSON.parse(String(existing?.missed_questions_json || '[]'));
  } catch {
    missed = [];
  }

  if (options.missedQuestions && options.missedQuestions.length > 0) {
    for (const mq of options.missedQuestions as Array<{ lessonId: string; lessonTitle: string; question: { id: string }; missedAt: string }>) {
      if (!missed.some((m) => m.question.id === mq.question.id)) {
        missed.unshift(mq);
      }
    }
    missed = missed.slice(0, 30);
  }

  if (options.resolveQuestionId) {
    missed = missed.filter((m) => m.question.id !== options.resolveQuestionId);
  }

  db.prepare(`
    INSERT INTO user_gamification (user_id, arcade_xp, current_streak, last_active_date, missed_questions_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      arcade_xp = excluded.arcade_xp,
      current_streak = excluded.current_streak,
      last_active_date = excluded.last_active_date,
      missed_questions_json = excluded.missed_questions_json,
      updated_at = excluded.updated_at
  `).run(userId, arcadeXp, currentStreak, todayIso, JSON.stringify(missed), now.toISOString());
}

export function mapUserRow(row: Record<string, unknown>): UserProfile {
  const dob = row.date_of_birth ? String(row.date_of_birth) : null;
  // Dynamically evaluate minor status from DOB so learners turning 18 automatically transition to adult status
  const dynamicIsMinor = dob ? calculateAgeYears(dob) < 18 : Boolean(row.is_minor);
  return {
    id: String(row.id),
    username: String(row.username),
    displayName: String(row.display_name),
    role: row.role as UserProfile['role'],
    dateOfBirth: dob,
    isMinor: dynamicIsMinor,
    consentStatus: row.consent_status as UserProfile['consentStatus'],
    consentMethod: row.consent_method ? String(row.consent_method) : null,
    consentNoticeVersion: row.consent_notice_version ? String(row.consent_notice_version) : null,
    consentVerifiedAt: row.consent_verified_at ? String(row.consent_verified_at) : null,
    learningPath: row.learning_path as UserProfile['learningPath'],
    schoolId: row.school_id ? String(row.school_id) : null,
    schoolName: row.school_name ? String(row.school_name) : null,
    schoolLogoText: row.school_logo_text ? String(row.school_logo_text) : null,
    preferredTextSize: (row.preferred_text_size as UserProfile['preferredTextSize']) || 'md',
    highContrast: Boolean(row.high_contrast),
    simpleReadingMode: Boolean(row.simple_reading_mode),
    narrationEnabled: Boolean(row.narration_enabled),
    createdAt: String(row.created_at),
  };
}

export function mapLessonRow(row: Record<string, unknown>): LessonItem {
  return {
    id: String(row.id),
    moduleId: String(row.module_id),
    moduleTitle: row.module_title ? String(row.module_title) : undefined,
    slug: String(row.slug),
    title: String(row.title),
    summary: String(row.summary),
    durationMinutes: Number(row.duration_minutes || 8),
    sortOrder: Number(row.sort_order || 1),
    status: row.status as LessonItem['status'],
    version: String(row.version || 'v1.0'),
    recommendedPaths: JSON.parse(String(row.recommended_paths_json || '["explore","build","apply","beginner"]')),
    skills: JSON.parse(String(row.skills_json || '[]')),
    content: JSON.parse(String(row.content_json)),
    createdBy: row.created_by ? String(row.created_by) : null,
    createdByName: row.created_by_name ? String(row.created_by_name) : null,
    updatedBy: row.updated_by ? String(row.updated_by) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function logAudit(
  db: DatabaseSync,
  actor: { id: string | null; displayName: string },
  action: string,
  entityType: string,
  entityId: string | null,
  details: string
): void {
  db.prepare(`
    INSERT INTO audit_logs (id, actor_id, actor_name, action, entity_type, entity_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), actor.id, actor.displayName, action, entityType, entityId, details, new Date().toISOString());
}

export function evaluateAchievementsAndCertificates(db: DatabaseSync, userId: string): void {
  const now = new Date().toISOString();
  const progressRows = db
    .prepare(
      `SELECT lp.*, l.module_id
       FROM lesson_progress lp
       JOIN lessons l ON l.id = lp.lesson_id
       WHERE lp.user_id = ? AND l.status = 'published'`
    )
    .all(userId) as Array<Record<string, unknown>>;

  const completedCount = progressRows.filter((r) => Boolean(r.completed)).length;
  const masteredCount = progressRows.filter((r) => Boolean(r.mastered)).length;

  const grantBadge = (code: string, title: string, description: string, icon: string) => {
    db.prepare(`
      INSERT OR IGNORE INTO badges (id, user_id, code, title, description, icon, earned_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), userId, code, title, description, icon, now);
  };

  if (completedCount >= 1) {
    grantBadge('first-step', 'First Digital Step', 'Completed your very first ICT Foundations lesson.', 'Sparkles');
  }
  if (masteredCount >= 5) {
    grantBadge('mastery-5', 'Skill Builder', 'Mastered 5 interactive ICT lessons (80%+ score & simulation).', 'Award');
  }
  if (masteredCount >= 15) {
    grantBadge('mastery-15', 'Digital Confidence Star', 'Mastered 15 ICT Foundations lessons.', 'Trophy');
  }

  // Check per-module completion badges
  const modules = db.prepare('SELECT id, slug, title FROM modules').all() as Array<Record<string, unknown>>;
  let completedModules = 0;

  for (const mod of modules) {
    const modId = String(mod.id);
    const totalInMod = (
      db.prepare("SELECT COUNT(*) as c FROM lessons WHERE module_id = ? AND status = 'published'").get(modId) as { c: number }
    ).c;
    if (totalInMod === 0) continue;

    const doneInMod = progressRows.filter((r) => String(r.module_id) === modId && Boolean(r.completed)).length;
    if (doneInMod >= totalInMod) {
      completedModules++;
      grantBadge(
        `module-${String(mod.slug)}`,
        `${String(mod.title)} Finisher`,
        `Completed every published lesson in ${String(mod.title)}.`,
        'CheckCircle2'
      );
    }
  }

  // Issue Certificates when published criteria are met (>= 70% average best score):
  // 1) Core Digital Skills Certificate at 25+ completed lessons
  // 2) Master Digital Skills Certificate upon completing all published lessons
  const totalPublished = (
    db.prepare("SELECT COUNT(*) as c FROM lessons WHERE status = 'published'").get() as { c: number }
  ).c;

  const avgScore = Math.round(
    progressRows.reduce((sum, r) => sum + Number(r.best_score || 0), 0) / Math.max(1, progressRows.length)
  );

  const maybeIssueCert = (courseTitle: string) => {
    const existingCert = db
      .prepare('SELECT id FROM certificates WHERE user_id = ? AND course_title = ? AND revoked = 0')
      .get(userId, courseTitle);
    if (existingCert) return;
    const user = db
      .prepare(
        `SELECT u.display_name, u.school_id, s.name as school_name, s.logo_text as school_logo_text, s.certificate_branding_approved
         FROM users u LEFT JOIN schools s ON s.id = u.school_id WHERE u.id = ?`
      )
      .get(userId) as Record<string, unknown> | undefined;
    if (!user) return;
    const approvedSchool = Boolean(user.certificate_branding_approved);
    const certCode = `DSPK-${new Date().getUTCFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    db.prepare(`
      INSERT INTO certificates (
        id, certificate_code, user_id, display_name, course_title,
        school_id, school_name, school_logo_text, average_mastery, issued_at, revoked
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `).run(
      crypto.randomUUID(),
      certCode,
      userId,
      String(user.display_name),
      courseTitle,
      approvedSchool && user.school_id ? String(user.school_id) : null,
      approvedSchool && user.school_name ? String(user.school_name) : null,
      approvedSchool && user.school_logo_text ? String(user.school_logo_text) : null,
      avgScore,
      now
    );
  };

  if (avgScore >= 70) {
    if (completedCount >= Math.min(25, totalPublished) && totalPublished > 0) {
      maybeIssueCert('DigiSpark — Core Digital Skills');
    }
    if (totalPublished > 25 && completedCount >= totalPublished) {
      maybeIssueCert('DigiSpark — Complete Digital Technology Mastery');
    }
  }
}

export function isMastered(scorePercent: number, simulationCompleted: boolean): boolean {
  return simulationCompleted && scorePercent >= MASTERY_THRESHOLD_PERCENT;
}

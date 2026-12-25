import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import { CONSENT_NOTICE_VERSION } from '../shared/types.js';
import { SEED_MODULES, SEED_LESSONS_PART_1 } from './seedLessons.js';
import { SEED_LESSONS_PART_2 } from './seedLessonsPart2.js';
import { SEED_MODULES_PART_2, SEED_LESSONS_PART_3 } from './seedLessonsPart3.js';
import { SEED_MODULE_GAMIFIED, SEED_LESSONS_GAMIFIED } from './seedLessonsGamified.js';
import { SEED_MODULE_DIGITAL_TECH, SEED_LESSONS_DIGITAL_TECH } from './seedLessonsDigitalTech.js';
import { SEED_MODULE_MOBILE_AZ, SEED_LESSONS_MOBILE_AZ } from './seedLessonsMobileAZ.js';
import { SEED_MODULE_ESERVICES_CAREERS, SEED_LESSONS_ESERVICES_CAREERS } from './seedLessonsEServicesCareers.js';
import { SEED_MODULES_TIER1, SEED_LESSONS_TIER1 } from './seedLessonsTier1.js';
import { SEED_MODULES_TIER2, SEED_LESSONS_TIER2 } from './seedLessonsTier2.js';
import { seedScamStories } from './seedScams.js';

export const ALL_SEED_MODULES = [
  ...SEED_MODULES,
  ...SEED_MODULES_PART_2,
  SEED_MODULE_GAMIFIED,
  SEED_MODULE_DIGITAL_TECH,
  SEED_MODULE_MOBILE_AZ,
  SEED_MODULE_ESERVICES_CAREERS,
  ...SEED_MODULES_TIER1,
  ...SEED_MODULES_TIER2,
];
export const ALL_SEED_LESSONS = [
  ...SEED_LESSONS_PART_1,
  ...SEED_LESSONS_PART_2,
  ...SEED_LESSONS_PART_3,
  ...SEED_LESSONS_GAMIFIED,
  ...SEED_LESSONS_DIGITAL_TECH,
  ...SEED_LESSONS_MOBILE_AZ,
  ...SEED_LESSONS_ESERVICES_CAREERS,
  ...SEED_LESSONS_TIER1,
  ...SEED_LESSONS_TIER2,
];

export function seedDatabase(db: DatabaseSync): void {
  const now = new Date().toISOString();

  // 1. Seed pilot school (idempotent INSERT OR IGNORE)
  db.prepare(`
    INSERT OR IGNORE INTO schools (id, name, district, province, logo_text, certificate_branding_approved, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'school-lusaka-pilot',
    'Lusaka Community Pilot School',
    'Lusaka',
    'Lusaka Province',
    'LCPS',
    1,
    now
  );

  // 2. Seed demo users (admin, teacher, adult learner, verified minor, pending-consent minor)
  const demoUsers = [
    {
      id: 'user-admin-1',
      username: 'admin',
      password: 'AdminPassword123!',
      displayName: 'Platform Administrator',
      role: 'admin',
      dob: '1988-04-12',
      isMinor: 0,
      consentStatus: 'not_required',
      consentMethod: null,
      consentNoticeVersion: null,
      consentVerifiedAt: null,
      learningPath: 'apply',
      schoolId: 'school-lusaka-pilot',
    },
    {
      id: 'user-teacher-1',
      username: 'teacher',
      password: 'TeacherPassword123!',
      displayName: 'Ms. Mutale Banda',
      role: 'teacher',
      dob: '1990-07-18',
      isMinor: 0,
      consentStatus: 'not_required',
      consentMethod: null,
      consentNoticeVersion: null,
      consentVerifiedAt: null,
      learningPath: 'apply',
      schoolId: 'school-lusaka-pilot',
    },
    {
      id: 'user-learner-adult',
      username: 'learner',
      password: 'LearnerPassword123!',
      displayName: 'Chanda Phiri',
      role: 'learner',
      dob: '1998-03-20',
      isMinor: 0,
      consentStatus: 'not_required',
      consentMethod: null,
      consentNoticeVersion: null,
      consentVerifiedAt: null,
      learningPath: 'beginner',
      schoolId: 'school-lusaka-pilot',
    },
    {
      id: 'user-learner-minor-verified',
      username: 'thandiwe',
      password: 'LearnerPassword123!',
      displayName: 'Thandiwe Mulenga',
      role: 'learner',
      dob: '2013-09-10',
      isMinor: 1,
      consentStatus: 'verified',
      consentMethod: 'school_signed_form_checked',
      consentNoticeVersion: CONSENT_NOTICE_VERSION,
      consentVerifiedAt: now,
      learningPath: 'build',
      schoolId: 'school-lusaka-pilot',
    },
    {
      id: 'user-learner-minor-pending',
      username: 'mwila_pending',
      password: 'LearnerPassword123!',
      displayName: 'Mwila Tembo',
      role: 'learner',
      dob: '2015-05-04',
      isMinor: 1,
      consentStatus: 'pending_consent',
      consentMethod: 'awaiting_guardian_verification',
      consentNoticeVersion: CONSENT_NOTICE_VERSION,
      consentVerifiedAt: null,
      learningPath: 'explore',
      schoolId: 'school-lusaka-pilot',
    },
  ];

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (
      id, username, password_hash, display_name, role, date_of_birth, is_minor,
      consent_status, consent_method, consent_notice_version, consent_verified_at,
      learning_path, school_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const u of demoUsers) {
    const existing = db.prepare('SELECT id FROM users WHERE id = ? OR username = ?').get(u.id, u.username);
    if (!existing) {
      const hash = bcrypt.hashSync(u.password, 10);
      insertUser.run(
        u.id,
        u.username,
        hash,
        u.displayName,
        u.role,
        u.dob,
        u.isMinor,
        u.consentStatus,
        u.consentMethod,
        u.consentNoticeVersion,
        u.consentVerifiedAt,
        u.learningPath,
        u.schoolId,
        now,
        now
      );
    }
  }

  // 3. Seed 8 modules (INSERT OR IGNORE to preserve admin edits)
  const insertModule = db.prepare(`
    INSERT OR IGNORE INTO modules (id, slug, title, description, icon, sort_order, color, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const m of ALL_SEED_MODULES) {
    insertModule.run(m.id, m.slug, m.title, m.description, m.icon, m.sortOrder, m.color, now, now);
  }

  // 4. Seed 25 lessons + initial v1.0 version snapshot (INSERT OR IGNORE)
  const insertLesson = db.prepare(`
    INSERT OR IGNORE INTO lessons (
      id, module_id, slug, title, summary, duration_minutes, sort_order,
      status, version, recommended_paths_json, skills_json, content_json,
      created_by, updated_by, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', 'v1.0', ?, ?, ?, 'user-admin-1', 'user-admin-1', ?, ?)
  `);

  const insertVersion = db.prepare(`
    INSERT OR IGNORE INTO lesson_versions (
      id, lesson_id, version, title, status, change_summary, snapshot_json, created_by, created_at
    ) VALUES (?, ?, 'v1.0', ?, 'published', 'Initial published curriculum seed', ?, 'user-admin-1', ?)
  `);

  for (const l of ALL_SEED_LESSONS) {
    const exists = db.prepare('SELECT id FROM lessons WHERE id = ?').get(l.id);
    if (!exists) {
      insertLesson.run(
        l.id,
        l.moduleId,
        l.slug,
        l.title,
        l.summary,
        l.durationMinutes,
        l.sortOrder,
        JSON.stringify(l.recommendedPaths),
        JSON.stringify(l.skills),
        JSON.stringify(l.content),
        now,
        now
      );
      const snapshot = {
        ...l,
        status: 'published',
        version: 'v1.0',
        updatedBy: 'user-admin-1',
        createdAt: now,
        updatedAt: now,
      };
      insertVersion.run(`ver-${l.id}-v1-0`, l.id, l.title, JSON.stringify(snapshot), now);
    }
  }

  // 5. Seed a demo class + enrollment + sample assignment
  db.prepare(`
    INSERT OR IGNORE INTO classes (id, name, grade_level, teacher_id, school_id, class_code, code_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `).run(
    'class-grade7-ict',
    'Grade 7 ICT Foundations',
    'Grade 7',
    'user-teacher-1',
    'school-lusaka-pilot',
    'ZM7ICT',
    now
  );

  db.prepare(`
    INSERT OR IGNORE INTO class_enrollments (id, class_id, learner_id, joined_at)
    VALUES (?, ?, ?, ?)
  `).run('enr-1', 'class-grade7-ict', 'user-learner-minor-verified', now);

  db.prepare(`
    INSERT OR IGNORE INTO assignments (id, class_id, lesson_id, instructions, due_date, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'asgn-1',
    'class-grade7-ict',
    'les-ff-3',
    'Complete the Interactive Folder Organizer simulation and score at least 80% on the quiz.',
    '2026-12-20',
    'user-teacher-1',
    now
  );

  // 6. Initial audit log entry (only if audit_logs is empty)
  const auditCount = db.prepare('SELECT COUNT(*) as c FROM audit_logs').get() as { c: number };
  if (auditCount.c === 0) {
    db.prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_name, action, entity_type, entity_id, details, created_at)
      VALUES (?, 'user-admin-1', 'Platform Administrator', 'SEED_INITIALIZED', 'system', 'ict-foundations', 'Seeded 5 modules and 25 interactive lessons (v1.0)', ?)
    `).run(crypto.randomUUID(), now);
  }

  // 7. Seed categorized "How I Was Scammed" awareness stories (INSERT OR IGNORE)
  seedScamStories(db);
}

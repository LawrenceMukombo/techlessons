import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance: DatabaseSync | null = null;

export function getDb(customPath?: string): DatabaseSync {
  if (dbInstance && !customPath) {
    return dbInstance;
  }
  const dbPath = customPath || process.env.ICT_DB_PATH || path.join(process.cwd(), 'data', 'ict_foundations.db');
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  if (!customPath) {
    dbInstance = db;
  }
  return db;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      district TEXT NOT NULL DEFAULT '',
      province TEXT NOT NULL DEFAULT '',
      logo_text TEXT NOT NULL DEFAULT '',
      certificate_branding_approved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('learner', 'teacher', 'admin')),
      date_of_birth TEXT,
      is_minor INTEGER NOT NULL DEFAULT 0,
      consent_status TEXT NOT NULL DEFAULT 'not_required' CHECK (consent_status IN ('not_required', 'pending_consent', 'verified', 'withdrawn')),
      consent_method TEXT,
      consent_notice_version TEXT,
      consent_verified_at TEXT,
      guardian_contact_hint TEXT,
      learning_path TEXT NOT NULL DEFAULT 'build' CHECK (learning_path IN ('explore', 'build', 'apply', 'beginner')),
      school_id TEXT REFERENCES schools(id),
      preferred_text_size TEXT NOT NULL DEFAULT 'md',
      high_contrast INTEGER NOT NULL DEFAULT 0,
      simple_reading_mode INTEGER NOT NULL DEFAULT 0,
      narration_enabled INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS modules (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'Monitor',
      sort_order INTEGER NOT NULL DEFAULT 1,
      color TEXT NOT NULL DEFAULT 'teal',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      module_id TEXT NOT NULL REFERENCES modules(id),
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 8,
      sort_order INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'review', 'published', 'archived')),
      version TEXT NOT NULL DEFAULT 'v1.0',
      recommended_paths_json TEXT NOT NULL DEFAULT '["explore","build","apply","beginner"]',
      skills_json TEXT NOT NULL DEFAULT '[]',
      content_json TEXT NOT NULL,
      updated_by TEXT REFERENCES users(id),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_versions (
      id TEXT PRIMARY KEY,
      lesson_id TEXT NOT NULL REFERENCES lessons(id),
      version TEXT NOT NULL,
      title TEXT NOT NULL,
      status TEXT NOT NULL,
      change_summary TEXT NOT NULL DEFAULT '',
      snapshot_json TEXT NOT NULL,
      created_by TEXT REFERENCES users(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      lesson_id TEXT NOT NULL REFERENCES lessons(id),
      completed INTEGER NOT NULL DEFAULT 0,
      mastered INTEGER NOT NULL DEFAULT 0,
      simulation_completed INTEGER NOT NULL DEFAULT 0,
      best_score INTEGER NOT NULL DEFAULT 0,
      last_score INTEGER NOT NULL DEFAULT 0,
      attempts INTEGER NOT NULL DEFAULT 0,
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      flagged_for_help INTEGER NOT NULL DEFAULT 0,
      help_note TEXT,
      completed_at TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS sync_events (
      client_event_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      lesson_id TEXT NOT NULL,
      processed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS badges (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      earned_at TEXT NOT NULL,
      UNIQUE(user_id, code)
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      certificate_code TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL REFERENCES users(id),
      display_name TEXT NOT NULL,
      course_title TEXT NOT NULL,
      school_id TEXT REFERENCES schools(id),
      school_name TEXT,
      school_logo_text TEXT,
      average_mastery INTEGER NOT NULL DEFAULT 0,
      issued_at TEXT NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      revoked_reason TEXT
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      grade_level TEXT NOT NULL DEFAULT '',
      teacher_id TEXT NOT NULL REFERENCES users(id),
      school_id TEXT REFERENCES schools(id),
      class_code TEXT NOT NULL UNIQUE,
      code_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS class_enrollments (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL REFERENCES classes(id),
      learner_id TEXT NOT NULL REFERENCES users(id),
      joined_at TEXT NOT NULL,
      UNIQUE(class_id, learner_id)
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL REFERENCES classes(id),
      lesson_id TEXT NOT NULL REFERENCES lessons(id),
      instructions TEXT NOT NULL DEFAULT '',
      due_date TEXT,
      created_by TEXT NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS privacy_requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      request_type TEXT NOT NULL CHECK (request_type IN ('withdrawal', 'access', 'correction', 'deletion')),
      details TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'completed')),
      created_at TEXT NOT NULL,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS incident_reports (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_gamification (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      arcade_xp INTEGER NOT NULL DEFAULT 0,
      current_streak INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      missed_questions_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_presence (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      availability TEXT NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'focus')),
      status_text TEXT NOT NULL DEFAULT 'Learning on DigiSpark',
      last_seen_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS collaboration_requests (
      id TEXT PRIMARY KEY,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recipient_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      category TEXT NOT NULL CHECK (category IN ('help', 'group_work', 'project_partner')),
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'accepted', 'resolved')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS collaboration_replies (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES collaboration_requests(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT,
      actor_name TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_bookmarks (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS user_notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      UNIQUE (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      link_tab TEXT,
      read_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_quest_claims (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      quest_date TEXT NOT NULL,
      quest_id TEXT NOT NULL,
      xp_awarded INTEGER NOT NULL DEFAULT 0,
      claimed_at TEXT NOT NULL,
      PRIMARY KEY (user_id, quest_date, quest_id)
    );

    CREATE TABLE IF NOT EXISTS flashcard_reviews (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      card_id TEXT NOT NULL,
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval_days INTEGER NOT NULL DEFAULT 1,
      repetitions INTEGER NOT NULL DEFAULT 0,
      next_review_at TEXT NOT NULL,
      last_reviewed_at TEXT NOT NULL,
      PRIMARY KEY (user_id, card_id)
    );

    CREATE TABLE IF NOT EXISTS project_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      class_id TEXT REFERENCES classes(id) ON DELETE SET NULL,
      project_type TEXT NOT NULL CHECK (project_type IN ('document', 'spreadsheet', 'code')),
      title TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'graded')),
      rubric_clarity INTEGER,
      rubric_accuracy INTEGER,
      rubric_creativity INTEGER,
      teacher_feedback TEXT NOT NULL DEFAULT '',
      graded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS live_sessions (
      id TEXT PRIMARY KEY,
      class_id TEXT REFERENCES classes(id) ON DELETE SET NULL,
      teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('waiting', 'active', 'ended')),
      current_question_index INTEGER NOT NULL DEFAULT 0,
      join_code TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS live_session_responses (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES live_sessions(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_index INTEGER NOT NULL,
      selected_index INTEGER NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,
      answered_at TEXT NOT NULL,
      UNIQUE (session_id, user_id, question_index)
    );

    CREATE TABLE IF NOT EXISTS guardian_links (
      id TEXT PRIMARY KEY,
      learner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      link_code TEXT NOT NULL UNIQUE,
      guardian_name TEXT NOT NULL DEFAULT '',
      guardian_contact TEXT NOT NULL DEFAULT '',
      weekly_goal_minutes INTEGER NOT NULL DEFAULT 60,
      verified_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scorm_packages (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      scorm_version TEXT NOT NULL DEFAULT '1.2' CHECK (scorm_version IN ('1.2', '2004')),
      launch_href TEXT NOT NULL,
      manifest_identifier TEXT NOT NULL DEFAULT '',
      storage_dir TEXT NOT NULL,
      uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'archived')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scorm_cmi_state (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      package_id TEXT NOT NULL REFERENCES scorm_packages(id) ON DELETE CASCADE,
      completion_status TEXT NOT NULL DEFAULT 'not attempted',
      score_raw REAL,
      score_max REAL,
      lesson_location TEXT NOT NULL DEFAULT '',
      suspend_data TEXT NOT NULL DEFAULT '',
      cmi_json TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, package_id)
    );

    CREATE TABLE IF NOT EXISTS scam_stories (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      is_anonymous INTEGER NOT NULL DEFAULT 1,
      author_display_name TEXT NOT NULL DEFAULT 'Anonymous Survivor',
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      story_text TEXT NOT NULL,
      original_language TEXT NOT NULL DEFAULT 'en',
      original_transcript TEXT NOT NULL DEFAULT '',
      input_mode TEXT NOT NULL DEFAULT 'typed' CHECK (input_mode IN ('typed', 'voice')),
      red_flags_json TEXT NOT NULL DEFAULT '[]',
      lesson_learned TEXT NOT NULL DEFAULT '',
      amount_lost_hint TEXT NOT NULL DEFAULT '',
      channel TEXT NOT NULL DEFAULT 'Phone / SMS',
      likes_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scam_story_comments (
      id TEXT PRIMARY KEY,
      story_id TEXT NOT NULL REFERENCES scam_stories(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      author_display_name TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scam_custom_games (
      id TEXT PRIMARY KEY,
      game_type TEXT NOT NULL CHECK (game_type IN ('rapid_scenario', 'chat_roleplay', 'red_flag_detective')),
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'mobile_money',
      xp_reward INTEGER NOT NULL DEFAULT 30,
      payload_json TEXT NOT NULL,
      created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'archived')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS anti_fraud_helplines (
      id TEXT PRIMARY KEY,
      country TEXT NOT NULL DEFAULT 'Zambia',
      agency TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'National Cybercrime & Police',
      primary_number TEXT NOT NULL,
      alt_number TEXT NOT NULL DEFAULT '',
      ussd_or_web TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'archived')),
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_scam_stories_cat ON scam_stories(category, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_scam_comments_story ON scam_story_comments(story_id, created_at ASC);
    CREATE INDEX IF NOT EXISTS idx_scam_games_status ON scam_custom_games(status, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_lessons_module ON lessons(module_id, sort_order);
    CREATE INDEX IF NOT EXISTS idx_lesson_versions_lesson ON lesson_versions(lesson_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_progress_user ON lesson_progress(user_id);
    CREATE INDEX IF NOT EXISTS idx_enrollments_class ON class_enrollments(class_id);
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_projects_user ON project_submissions(user_id, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_live_sessions_status ON live_sessions(status, updated_at DESC);
  `);

  // Safe additive migration: ensure lessons.created_by exists for Teacher/Admin RBAC ownership
  const lessonCols = db.prepare('PRAGMA table_info(lessons)').all() as Array<{ name: string }>;
  if (!lessonCols.some((c) => c.name === 'created_by')) {
    db.exec('ALTER TABLE lessons ADD COLUMN created_by TEXT REFERENCES users(id);');
    db.exec("UPDATE lessons SET created_by = COALESCE(updated_by, 'user-admin-1') WHERE created_by IS NULL;");
  }

  // Safe additive migration: ensure streak_freezes exists on user_gamification
  const gamCols = db.prepare('PRAGMA table_info(user_gamification)').all() as Array<{ name: string }>;
  if (!gamCols.some((c) => c.name === 'streak_freezes')) {
    db.exec('ALTER TABLE user_gamification ADD COLUMN streak_freezes INTEGER NOT NULL DEFAULT 1;');
  }
}

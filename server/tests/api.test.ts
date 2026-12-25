import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { getDb } from '../db.js';
import { seedDatabase } from '../seedData.js';
import { createApp } from '../app.js';
import { buildSampleScormZip, createZipBuffer } from '../scormZip.js';

const db = getDb(':memory:');
seedDatabase(db);
const app = createApp(db);

let server: http.Server;
let baseUrl = '';

async function req(path: string, options: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${path}`, options);
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, body };
}

test.before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test('Seeds 20 modules and 102 published interactive lessons', async () => {
  const mods = await req('/api/modules');
  assert.equal(mods.status, 200);
  assert.equal(mods.body.data.modules.length, 20);

  const lessons = await req('/api/lessons');
  assert.equal(lessons.status, 200);
  assert.equal(lessons.body.data.lessons.length, 102);
});

test('Zambia minor consent flow blocks unverified minor profiles until verified', async () => {
  // Rejects minor registration without affirmative consent
  const badMinor = await req('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'young_no_consent',
      password: 'Password123!',
      displayName: 'Young Learner',
      dateOfBirth: '2016-05-01',
      affirmativeConsent: false,
    }),
  });
  assert.equal(badMinor.status, 400);
  assert.equal(badMinor.body.code, 'CONSENT_REQUIRED');

  // Accepts minor registration with affirmative consent in pending_consent state
  const okMinor = await req('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'young_pending_test',
      password: 'Password123!',
      displayName: 'Pending Minor',
      dateOfBirth: '2016-05-01',
      affirmativeConsent: true,
    }),
  });
  assert.equal(okMinor.status, 201);
  assert.equal(okMinor.body.data.user.consentStatus, 'pending_consent');

  // Pending minor cannot save personal progress until verified
  const blockedProgress = await req('/api/progress', {
    headers: { Authorization: `Bearer ${okMinor.body.data.token}` },
  });
  assert.equal(blockedProgress.status, 403);
  assert.equal(blockedProgress.body.code, 'CONSENT_PENDING');

  // Admin verifies consent -> minor account activates
  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'AdminPassword123!' }),
  });
  const adminToken = adminLogin.body.data.token;

  const verify = await req(`/api/admin/users/${okMinor.body.data.user.id}/verify-consent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'verified', method: 'school_signed_form_checked' }),
  });
  assert.equal(verify.status, 200);

  const allowedProgress = await req('/api/progress', {
    headers: { Authorization: `Bearer ${okMinor.body.data.token}` },
  });
  assert.equal(allowedProgress.status, 200);
});

test('Admin can update lessons with automatic versioning, history, and safe restore', async () => {
  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'AdminPassword123!' }),
  });
  const token = adminLogin.body.data.token;

  const lessonRes = await req('/api/lessons/les-cb-1');
  const orig = lessonRes.body.data.lesson;
  assert.equal(orig.version, 'v1.0');

  const updateRes = await req('/api/admin/lessons/les-cb-1', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      moduleId: orig.moduleId,
      title: 'Meet Your Device: Hardware & Software Updated',
      summary: orig.summary,
      durationMinutes: orig.durationMinutes,
      sortOrder: orig.sortOrder,
      status: 'published',
      recommendedPaths: orig.recommendedPaths,
      skills: orig.skills,
      changeSummary: 'Clarified smartphone hardware example for Lusaka pilot',
      content: orig.content,
    }),
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.lesson.version, 'v1.1');

  const histRes = await req('/api/admin/lessons/les-cb-1/versions', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(histRes.status, 200);
  assert.ok(histRes.body.data.versions.length >= 2);

  // Restore v1.0 -> creates v1.2 without wiping history
  const v1 = histRes.body.data.versions.find((v: { version: string }) => v.version === 'v1.0');
  assert.ok(v1);
  const restoreRes = await req(`/api/admin/lessons/les-cb-1/restore/${v1.id}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(restoreRes.status, 200);
  assert.equal(restoreRes.body.data.lesson.version, 'v1.2');
  assert.equal(restoreRes.body.data.lesson.title, orig.title);
});

test('Learner progress tracks completion vs mastery and deduplicates offline sync events', async () => {
  const login = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'learner', password: 'LearnerPassword123!' }),
  });
  const token = login.body.data.token;

  // Learner cannot access admin endpoints (RBAC)
  const forbidden = await req('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(forbidden.status, 403);

  // Submit offline sync batch with duplicate event ID
  const sync1 = await req('/api/progress/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      events: [
        {
          clientEventId: 'offline-evt-001',
          lessonId: 'les-cb-1',
          scorePercent: 100,
          simulationCompleted: true,
          timeSpentSeconds: 180,
          completed: true,
        },
      ],
    }),
  });
  assert.equal(sync1.status, 200);
  assert.equal(sync1.body.data.synced, 1);

  const syncDup = await req('/api/progress/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      events: [
        {
          clientEventId: 'offline-evt-001',
          lessonId: 'les-cb-1',
          scorePercent: 100,
          simulationCompleted: true,
          timeSpentSeconds: 180,
          completed: true,
        },
      ],
    }),
  });
  assert.equal(syncDup.status, 200);
  assert.equal(syncDup.body.data.duplicates, 1);

  const prog = await req('/api/progress', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(prog.status, 200);
  const p = prog.body.data.progress.find((x: { lessonId: string }) => x.lessonId === 'les-cb-1');
  assert.equal(p.completed, true);
  assert.equal(p.mastered, true);
  assert.equal(p.attempts, 1);
  assert.ok(prog.body.data.badges.length >= 1);
});

test('Teacher can create class, rotate code, and export CSV progress', async () => {
  const login = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const token = login.body.data.token;

  const created = await req('/api/teacher/classes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name: 'Grade 8 ICT', gradeLevel: 'Grade 8' }),
  });
  assert.equal(created.status, 201);
  const classId = created.body.data.id;

  const rotated = await req(`/api/teacher/classes/${classId}/rotate-code`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(rotated.status, 200);
  assert.notEqual(rotated.body.data.classCode, created.body.data.classCode);

  const csv = await req(`/api/teacher/classes/${classId}/export.csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(csv.status, 200);
  assert.ok(String(csv.body).includes('Display Name'));
});

test('Security & world-class APIs: rejects unsafe media URLs, persists arcade XP & mistakes, and surfaces teacher help notes', async () => {
  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'AdminPassword123!' }),
  });
  const adminToken = adminLogin.body.data.token;

  // Rejects javascript: media URL
  const orig = (await req('/api/lessons/les-cb-1')).body.data.lesson;
  const badMedia = await req('/api/admin/lessons/les-cb-1', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      moduleId: orig.moduleId,
      title: orig.title,
      summary: orig.summary,
      durationMinutes: orig.durationMinutes,
      sortOrder: orig.sortOrder,
      status: 'published',
      recommendedPaths: orig.recommendedPaths,
      skills: orig.skills,
      content: { ...orig.content, media: { videoUrl: 'javascript:alert(1)' } },
    }),
  });
  assert.equal(badMedia.status, 400);

  // Persists arcade XP & server-side quiz grading captures missed questions
  const learnerLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'thandiwe', password: 'LearnerPassword123!' }),
  });
  const learnerToken = learnerLogin.body.data.token;

  const xpRes = await req('/api/gamification/arcade-xp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ xp: 50, reason: 'Typing Rocket Launch' }),
  });
  assert.equal(xpRes.status, 200);
  assert.equal(xpRes.body.data.arcadeXp, 50);

  // Flag help note & verify teacher can read and resolve it
  await req('/api/progress/flag-help', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ lessonId: 'les-sp-1', note: 'Need help with =SUM(B2:B5)' }),
  });

  const teacherLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const teacherToken = teacherLogin.body.data.token;

  const flagsRes = await req('/api/teacher/classes/class-grade7-ict/help-flags', {
    headers: { Authorization: `Bearer ${teacherToken}` },
  });
  assert.equal(flagsRes.status, 200);
  const found = flagsRes.body.data.flags.find((f: { helpNote: string }) => f.helpNote.includes('=SUM(B2:B5)'));
  assert.ok(found);

  const resolveRes = await req(`/api/teacher/help-flags/${found.progressId}/resolve`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${teacherToken}` },
  });
  assert.equal(resolveRes.status, 200);
});

test('Permission-based Teacher & Admin CRUD on gamified lessons', async () => {
  const teacherLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const teacherToken = teacherLogin.body.data.token;

  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'AdminPassword123!' }),
  });
  const adminToken = adminLogin.body.data.token;

  const basePayload = {
    moduleId: 'mod-gamified-missions',
    title: 'Teacher Escape Quest',
    summary: 'Fun teacher-authored ICT escape mission.',
    durationMinutes: 6,
    status: 'draft',
    recommendedPaths: ['explore', 'build'],
    skills: ['Problem Solving'],
    content: {
      objective: 'Solve the teacher escape lock.',
      explanation: ['Work together to solve the lock.'],
      narrationScript: 'Solve the lock.',
      pathExamples: { explore: 'Fun', build: 'School', apply: 'Lab', beginner: 'Everyday' },
      simulation: {
        type: 'escape-room',
        title: 'Teacher Mystery Box',
        instructions: 'Unlock the box.',
        touchAlternativeNote: 'Tap to unlock.',
        data: { locks: [{ id: 'l1', clue: 'CPU?', options: ['Processor', 'Paper'], correctIndex: 0, hint: 'Brain' }] },
      },
      guidedPractice: { steps: ['Step 1'], hints: ['Hint 1'] },
      independentChallenge: { prompt: 'Unlock it.', checklist: ['Done'], sampleSolution: 'CPU' },
      quiz: [{ id: 'tq1', prompt: 'CPU?', options: ['Processor', 'Screen'], correctIndex: 0, hint: 'Brain', explanation: 'Processor' }],
      recap: ['CPU processes data.'],
    },
  };

  // Teacher CANNOT self-publish directly
  const forbiddenPublish = await req('/api/cms/lessons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ ...basePayload, status: 'published' }),
  });
  assert.equal(forbiddenPublish.status, 403);
  assert.equal(forbiddenPublish.body.code, 'PUBLISH_PERMISSION_REQUIRED');

  // Teacher CAN create draft & update to review
  const created = await req('/api/cms/lessons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify(basePayload),
  });
  assert.equal(created.status, 201);
  const teacherLessonId = created.body.data.lesson.id;

  const updated = await req(`/api/cms/lessons/${teacherLessonId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ ...basePayload, title: 'Teacher Escape Quest v1.1', status: 'review' }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.lesson.version, 'v1.1');

  // Teacher CANNOT edit an Admin-authored platform lesson
  const forbiddenEdit = await req('/api/cms/lessons/les-gm-1', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ ...basePayload, status: 'draft' }),
  });
  assert.equal(forbiddenEdit.status, 403);
  assert.equal(forbiddenEdit.body.code, 'FORBIDDEN_NOT_OWNER');

  // Teacher CAN soft-delete (archive) own unpublished lesson
  const archived = await req(`/api/cms/lessons/${teacherLessonId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${teacherToken}` },
  });
  assert.equal(archived.status, 200);
  assert.equal(archived.body.data.lesson.status, 'archived');

  // Admin CAN approve & publish Teacher's lesson
  const adminPub = await req(`/api/cms/lessons/${teacherLessonId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ ...basePayload, title: 'Approved Teacher Escape Quest', status: 'published' }),
  });
  assert.equal(adminPub.status, 200);
  assert.equal(adminPub.body.data.lesson.status, 'published');
});

test('Admin metric drill-down returns real underlying records and enforces RBAC', async () => {
  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'AdminPassword123!' }),
  });
  const adminToken = adminLogin.body.data.token;

  const teacherLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const teacherToken = teacherLogin.body.data.token;

  // Non-admin blocked
  const forbidden = await req('/api/admin/metrics/learners', {
    headers: { Authorization: `Bearer ${teacherToken}` },
  });
  assert.equal(forbidden.status, 403);

  // Admin can drill down across all 8 metrics
  const metrics = [
    'published_lessons',
    'learners',
    'completions',
    'masteries',
    'scores',
    'pending_consent',
    'privacy_requests',
    'safety_reports',
  ];
  for (const m of metrics) {
    const res = await req(`/api/admin/metrics/${m}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data.rows));
  }

  const lessonsDrill = await req('/api/admin/metrics/published_lessons', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.ok(lessonsDrill.body.data.rows.length >= 45);
});

test('Live presence heartbeat, online count, and moderated collaboration hub workflow', async () => {
  const learnerLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'thandiwe', password: 'LearnerPassword123!' }),
  });
  const learnerToken = learnerLogin.body.data.token;

  const teacherLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const teacherToken = teacherLogin.body.data.token;
  const teacherId = teacherLogin.body.data.user.id;

  // Both users send presence heartbeats
  const hb1 = await req('/api/presence/heartbeat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ availability: 'available', statusText: 'Practicing spreadsheets' }),
  });
  assert.equal(hb1.status, 200);

  const hb2 = await req('/api/presence/heartbeat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ availability: 'available', statusText: 'Ready to help learners' }),
  });
  assert.equal(hb2.status, 200);

  // Verify online directory & count
  const onlineRes = await req('/api/presence/online', {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.equal(onlineRes.status, 200);
  assert.ok(onlineRes.body.data.onlineCount >= 2);
  assert.ok(onlineRes.body.data.users.some((u: { username: string }) => u.username === 'teacher'));

  // Learner sends a collaboration request for group work
  const created = await req('/api/collaboration/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({
      recipientId: teacherId,
      category: 'group_work',
      topic: 'Spreadsheet Budget Group Practice',
      message: 'Can we form a group to check our =SUM formulas together?',
    }),
  });
  assert.equal(created.status, 201);
  const reqId = created.body.data.id;

  // Teacher replies & accepts the request
  const replyRes = await req(`/api/collaboration/requests/${reqId}/replies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ message: 'Yes! Let us start in 5 minutes.' }),
  });
  assert.equal(replyRes.status, 201);

  const statusRes = await req(`/api/collaboration/requests/${reqId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ status: 'accepted' }),
  });
  assert.equal(statusRes.status, 200);

  // Fetch thread and verify reply & status persisted
  const listRes = await req('/api/collaboration/requests', {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.equal(listRes.status, 200);
  const thread = listRes.body.data.requests.find((r: { id: string }) => r.id === reqId);
  assert.ok(thread);
  assert.equal(thread.status, 'accepted');
  assert.equal(thread.replies.length, 1);
  assert.ok(thread.replies[0].message.includes('5 minutes'));
});

test('Premium World-Class Features: bookmarks, notes, quests, flashcards, Socratic tutor, projects+rubric, live class, guardian portal & notifications', async () => {
  const learnerLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'thandiwe', password: 'LearnerPassword123!' }),
  });
  const learnerToken = learnerLogin.body.data.token;

  const teacherLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const teacherToken = teacherLogin.body.data.token;

  // 1. Bookmarks & Study Notes
  const bm = await req('/api/bookmarks/les-cb-1', {
    method: 'POST',
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.equal(bm.status, 200);
  assert.equal(bm.body.data.bookmarked, true);

  const note = await req('/api/notes/les-cb-1', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ content: 'CPU is the brain of the computer.' }),
  });
  assert.equal(note.status, 200);

  // 2. Daily Quests & Spaced Repetition Flashcards
  const fcList = await req('/api/flashcards', { headers: { Authorization: `Bearer ${learnerToken}` } });
  assert.equal(fcList.status, 200);
  assert.ok(fcList.body.data.cards.length >= 1);

  const fcReview = await req('/api/flashcards/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ cardId: fcList.body.data.cards[0].cardId, rating: 'good' }),
  });
  assert.equal(fcReview.status, 200);

  const questsRes = await req('/api/quests', { headers: { Authorization: `Bearer ${learnerToken}` } });
  assert.equal(questsRes.status, 200);
  assert.equal(questsRes.body.data.quests.length, 3);

  // Claim Reflect & Connect quest (completed by saving a note above!)
  const claimRes = await req('/api/quests/quest-note-collab/claim', {
    method: 'POST',
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.equal(claimRes.status, 200);
  assert.equal(claimRes.body.data.xpAwarded, 50);

  // 3. Socratic Study Coach guardrail
  const tutorRes = await req('/api/tutor/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ lessonId: 'les-cb-1', question: 'Tell me the answer to the quiz!' }),
  });
  assert.equal(tutorRes.status, 200);
  assert.ok(tutorRes.body.data.reply.toLowerCase().includes('socratic'));

  // 4. Project Sandbox + Teacher Rubric Grading + Notification
  const proj = await req('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({
      projectType: 'spreadsheet',
      title: 'Term 1 Budget',
      payload: { formula: '=SUM(B1:B4)' },
      status: 'submitted',
    }),
  });
  assert.equal(proj.status, 201);

  const graded = await req(`/api/teacher/projects/${proj.body.data.id}/grade`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ rubricClarity: 5, rubricAccuracy: 5, rubricCreativity: 4, teacherFeedback: 'Excellent work!' }),
  });
  assert.equal(graded.status, 200);

  const notifs = await req('/api/notifications', { headers: { Authorization: `Bearer ${learnerToken}` } });
  assert.equal(notifs.status, 200);
  assert.ok(notifs.body.data.notifications.some((n: { type: string }) => n.type === 'project_graded'));

  // 5. Live Classroom Mode
  const liveStart = await req('/api/live-sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ lessonId: 'les-cb-1', title: 'Grade 7 Live Sprint' }),
  });
  assert.equal(liveStart.status, 201);

  const liveAnswer = await req(`/api/live-sessions/${liveStart.body.data.id}/respond`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ questionIndex: 0, selectedIndex: 0 }),
  });
  assert.equal(liveAnswer.status, 200);

  // 6. Guardian Portal
  const linkRes = await req('/api/guardian/link-code', {
    method: 'POST',
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.ok(linkRes.status === 200 || linkRes.status === 201);
  const code = linkRes.body.data.linkCode;

  const verifyRes = await req('/api/guardian/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      linkCode: code,
      guardianName: 'Mrs. Mwansa',
      guardianContact: '+260977000111',
      affirmativeConsent: true,
      weeklyGoalMinutes: 90,
    }),
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.body.data.overview.weeklyGoalMinutes, 90);
});

test('SCORM 1.2 & 2004 package upload, security validation, content serving, and CMI progress tracking', async () => {
  const teacherLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const teacherToken = teacherLogin.body.data.token;

  const learnerLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'thandiwe', password: 'LearnerPassword123!' }),
  });
  const learnerToken = learnerLogin.body.data.token;

  const sampleZipB64 = buildSampleScormZip().toString('base64');

  // Learner cannot upload SCORM packages
  const forbidden = await req('/api/scorm/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({ filename: 'sample.zip', zipBase64: sampleZipB64 }),
  });
  assert.equal(forbidden.status, 403);

  // Rejects ZIP with executable .exe file
  const unsafeZip = createZipBuffer([
    { name: 'imsmanifest.xml', content: '<manifest identifier="bad"><resources><resource href="index.html"/></resources></manifest>' },
    { name: 'malware.exe', content: 'MZ-fake' },
  ]).toString('base64');
  const blockedExe = await req('/api/scorm/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ filename: 'bad.zip', zipBase64: unsafeZip }),
  });
  assert.equal(blockedExe.status, 400);

  // Teacher uploads valid SCORM 1.2 package
  const uploaded = await req('/api/scorm/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherToken}` },
    body: JSON.stringify({ filename: 'cyber-101.zip', zipBase64: sampleZipB64 }),
  });
  assert.equal(uploaded.status, 201);
  assert.equal(uploaded.body.data.scormVersion, '1.2');
  const pkgId = uploaded.body.data.id;

  // Extracted SCORM HTML is served cleanly
  const contentRes = await req(`/api/scorm/content/${pkgId}/index.html`);
  assert.equal(contentRes.status, 200);
  assert.ok(String(contentRes.body).includes('SCORM 1.2 Interactive SCO'));

  // Learner commits SCORM 1.2 CMI completion & score
  const commit = await req(`/api/scorm/packages/${pkgId}/cmi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
    body: JSON.stringify({
      cmi: {
        'cmi.core.lesson_status': 'passed',
        'cmi.core.score.raw': '100',
        'cmi.core.score.max': '100',
        'cmi.core.lesson_location': 'slide-final',
      },
    }),
  });
  assert.equal(commit.status, 200);
  assert.equal(commit.body.data.completionStatus, 'passed');
  assert.equal(commit.body.data.scoreRaw, 100);

  // Verify CMI state persists on reload
  const loadedCmi = await req(`/api/scorm/packages/${pkgId}/cmi`, {
    headers: { Authorization: `Bearer ${learnerToken}` },
  });
  assert.equal(loadedCmi.status, 200);
  assert.equal(loadedCmi.body.data.state.completionStatus, 'passed');
  assert.equal(loadedCmi.body.data.state.lessonLocation, 'slide-final');
});

test('How I Was Scammed hub: 18 seeded categorized scams, anonymous/named posting, voice translation, unlimited likes & strict 10-comment cap', async () => {
  // 1. Seeded scams across 8 categories
  const listRes = await req('/api/scams');
  assert.equal(listRes.status, 200);
  assert.ok(listRes.body.data.stories.length >= 18);
  assert.equal(listRes.body.data.categories.length, 8);

  // 2. Post anonymous voice-transcribed story (guest allowed)
  const postRes = await req('/api/scams', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      category: 'mobile_money',
      title: 'Fake Promo SMS Almost Got Me',
      storyText: 'Someone called saying I won a phone and asked for my PIN.',
      isAnonymous: true,
      inputMode: 'voice',
      originalLanguage: 'en',
      redFlags: ['Asked for PIN'],
      lessonLearned: 'Never share your PIN with anyone.',
    }),
  });
  assert.equal(postRes.status, 201);
  assert.equal(postRes.body.data.authorDisplayName, 'Anonymous Survivor');
  const storyId = postRes.body.data.id;

  // 3. Unlimited likes
  const like1 = await req(`/api/scams/${storyId}/like`, { method: 'POST' });
  const like2 = await req(`/api/scams/${storyId}/like`, { method: 'POST' });
  const like3 = await req(`/api/scams/${storyId}/like`, { method: 'POST' });
  assert.equal(like1.status, 200);
  assert.equal(like3.body.data.likesCount, like2.body.data.likesCount + 1);

  // 4. Strict 10-comment cap
  for (let i = 1; i <= 10; i++) {
    const cRes = await req(`/api/scams/${storyId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: `Helpful safety tip #${i}`, isAnonymous: i % 2 === 0, authorName: `User ${i}` }),
    });
    assert.equal(cRes.status, 201);
    assert.equal(cRes.body.data.commentCount, i);
  }
  const c11 = await req(`/api/scams/${storyId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body: 'Comment 11 should be blocked' }),
  });
  assert.equal(c11.status, 400);
  assert.equal(c11.body.code, 'COMMENT_LIMIT_REACHED');

  // 5. Translation endpoint
  const tr = await req('/api/scams/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Balinyengele indalama pa foni', sourceLanguage: 'bem' }),
  });
  assert.equal(tr.status, 200);
  assert.ok(String(tr.body.data.translatedText).toLowerCase().includes('money'));

  // 6. Admin-only custom scam awareness games CRUD + RBAC
  const teacherLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher', password: 'TeacherPassword123!' }),
  });
  const blockedTeacher = await req('/api/scams/games', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherLogin.body.data.token}` },
    body: JSON.stringify({
      gameType: 'rapid_scenario',
      title: 'Unauthorized Game',
      payload: { message: 'test', isScam: true, explanation: 'test' },
    }),
  });
  assert.equal(blockedTeacher.status, 403);

  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'AdminPassword123!' }),
  });
  const adminToken = adminLogin.body.data.token;

  const createdGame = await req('/api/scams/games', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      gameType: 'rapid_scenario',
      title: 'Fake Loan Approval Fee SMS',
      category: 'mobile_money',
      xpReward: 40,
      payload: {
        channel: 'SMS',
        sender: '+26097XXXX',
        message: 'Your ZMW 20,000 loan is approved! Send ZMW 300 processing fee first.',
        isScam: true,
        tactic: 'Advance-Fee Trap',
        explanation: 'Legitimate lenders never demand upfront mobile money fees to release a loan.',
      },
    }),
  });
  assert.equal(createdGame.status, 201);
  const gameId = createdGame.body.data.id;

  const gamesList = await req('/api/scams/games');
  assert.equal(gamesList.status, 200);
  assert.ok(gamesList.body.data.games.some((g: { id: string }) => g.id === gameId));

  const archived = await req(`/api/scams/games/${gameId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(archived.status, 200);

  // 7. Multi-country Anti-Fraud Helplines (5 seeded Zambia lines + Admin add/archive)
  const hlList = await req('/api/scams/helplines');
  assert.equal(hlList.status, 200);
  assert.ok(hlList.body.data.helplines.length >= 5);

  const hlCreated = await req('/api/scams/helplines', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      country: 'Kenya',
      agency: 'National KE-CIRT/CC Cybercrime',
      category: 'National Cybercrime & Police',
      primaryNumber: '+254 703 042 700',
      description: 'Official Kenya cybercrime reporting line.',
    }),
  });
  assert.equal(hlCreated.status, 201);

  const hlArch = await req(`/api/scams/helplines/${hlCreated.body.data.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(hlArch.status, 200);

  // 8. Admin Safe Platform Backup Export + Self-Service Change Password
  const backupRes = await req('/api/admin/backup-export', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(backupRes.status, 200);
  assert.equal(backupRes.body.platform, 'DigiSpark');
  assert.ok(backupRes.body.counts.lessons >= 51);

  const pwdRes = await req('/api/auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${teacherLogin.body.data.token}` },
    body: JSON.stringify({ currentPassword: 'TeacherPassword123!', newPassword: 'TeacherNewPass456!' }),
  });
  assert.equal(pwdRes.status, 200);
});

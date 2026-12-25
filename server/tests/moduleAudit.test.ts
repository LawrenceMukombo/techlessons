import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { getDb } from '../db.js';
import { seedDatabase } from '../seedData.js';
import { createApp } from '../app.js';
import type { LessonItem, ModuleItem } from '../../shared/types.js';

const db = getDb(':memory:');
seedDatabase(db);
const app = createApp(db);

let server: http.Server;
let baseUrl = '';

async function req(p: string, options: RequestInit = {}) {
  const res = await fetch(`${baseUrl}${p}`, options);
  const body = await res.json();
  return { status: res.status, body };
}

test.before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test('Module-by-Module Functional, Simulation Logic, Quiz Integrity, Media & Compliance Audit (All 20 Modules / 102 Lessons)', async () => {
  const modsRes = await req('/api/modules');
  assert.equal(modsRes.status, 200);
  const modules: ModuleItem[] = modsRes.body.data.modules;
  assert.equal(modules.length, 20, 'Expected 20 seeded modules');

  const swContent = fs.readFileSync(path.join(process.cwd(), 'public', 'sw.js'), 'utf8');
  const seenLessonIds = new Set<string>();
  const seenQuizIds = new Set<string>();

  // Login as verified learner to test real server-side quiz grading on every module
  const login = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'learner', password: 'LearnerPassword123!' }),
  });
  const learnerToken = login.body.data.token;

  for (const mod of modules) {
    // 1. Verify module media asset exists on disk and is precached in Service Worker
    const imgPath = path.join(process.cwd(), 'public', 'media', `${mod.id}.jpg`);
    assert.ok(fs.existsSync(imgPath), `Missing module illustration: ${imgPath}`);
    assert.ok(swContent.includes(`/media/${mod.id}.jpg`), `SW missing offline precache for /media/${mod.id}.jpg`);

    // 2. Fetch lessons for this module via live API
    const lesRes = await req(`/api/lessons?moduleId=${mod.id}`);
    assert.equal(lesRes.status, 200);
    const lessons: LessonItem[] = lesRes.body.data.lessons;
    const expectedLessonCount =
      mod.id === 'mod-digital-technology' || mod.id === 'mod-mobile-devices-az' ? 6 : 5;
    assert.equal(lessons.length, expectedLessonCount, `Module ${mod.title} should have ${expectedLessonCount} lessons, found ${lessons.length}`);

    for (const lesson of lessons) {
      assert.ok(!seenLessonIds.has(lesson.id), `Duplicate lesson ID: ${lesson.id}`);
      seenLessonIds.add(lesson.id);

      // 3. Verify 8-part pedagogy & 4 age-path examples
      const c = lesson.content;
      assert.ok(c.objective.trim().length >= 10, `${lesson.id}: objective too short`);
      assert.ok(c.explanation.length >= 2, `${lesson.id}: needs at least 2 explanation paragraphs`);
      assert.ok(c.narrationScript.trim().length >= 10, `${lesson.id}: missing narration script`);
      for (const p of ['explore', 'build', 'apply', 'beginner'] as const) {
        assert.ok(c.pathExamples[p] && c.pathExamples[p].trim().length >= 10, `${lesson.id}: missing ${p} path example`);
      }
      assert.ok(c.guidedPractice.steps.length >= 1, `${lesson.id}: missing guided practice steps`);
      assert.ok(c.independentChallenge.checklist.length >= 1, `${lesson.id}: missing challenge checklist`);
      assert.ok(c.recap.length >= 1, `${lesson.id}: missing recap`);

      // 4. Verify simulation data logic (guarantees every simulation is 100% solvable!)
      const sim = c.simulation;
      const d = sim.data;
      if (sim.type === 'device-sorter') {
        const cats = d.categories as string[];
        const items = d.items as Array<{ id: string; answer: string }>;
        assert.ok(Array.isArray(cats) && cats.length >= 2, `${lesson.id}: invalid sorter categories`);
        assert.ok(Array.isArray(items) && items.length >= 3, `${lesson.id}: too few sorter items`);
        for (const it of items) {
          assert.ok(cats.includes(it.answer), `${lesson.id}: sorter answer "${it.answer}" not in categories`);
        }
      } else if (sim.type === 'file-organizer') {
        const folders = (d.folders as Array<{ id: string }>).map((f) => f.id);
        const files = d.files as Array<{ correctFolder: string }>;
        for (const f of files) {
          assert.ok(folders.includes(f.correctFolder), `${lesson.id}: file folder "${f.correctFolder}" missing`);
        }
      } else if (sim.type === 'typing-practice') {
        assert.ok(String(d.promptText || '').length >= 10, `${lesson.id}: typing prompt too short`);
      } else if (sim.type === 'browser-inspector') {
        const urls = d.urls as Array<{ verdict: string }>;
        assert.ok(urls.length >= 2);
        for (const u of urls) assert.ok(['safe', 'suspicious'].includes(u.verdict));
      } else if (sim.type === 'phishing-inspector') {
        const msgs = d.messages as Array<{ verdict: string }>;
        assert.ok(msgs.length >= 2);
        for (const m of msgs) assert.ok(['safe', 'phishing'].includes(m.verdict));
      } else if (sim.type === 'spreadsheet-lab') {
        assert.ok(String(d.targetFormula || '').startsWith('='), `${lesson.id}: spreadsheet targetFormula must start with =`);
        assert.ok(Array.isArray(d.rows) && d.rows.length === 4, `${lesson.id}: spreadsheet rows should match B2:B5 (4 rows)`);
      } else if (sim.type === 'email-composer') {
        assert.ok(String(d.defaultTo || '').includes('@'));
        const atts = d.attachments as Array<{ safe: boolean }>;
        assert.ok(atts.some((a) => a.safe) && atts.some((a) => !a.safe), `${lesson.id}: email composer needs safe and unsafe attachments`);
      } else if (sim.type === 'code-debugger') {
        const initIds = (d.initialOrder as Array<{ id: string }>).map((b) => b.id).sort();
        const corrIds = [...(d.correctOrderIds as string[])].sort();
        assert.deepEqual(initIds, corrIds, `${lesson.id}: code-debugger IDs mismatch`);
      } else if (sim.type === 'escape-room') {
        const locks = d.locks as Array<{ options: string[]; correctIndex: number }>;
        assert.ok(locks.length >= 3, `${lesson.id}: escape-room should have >=3 locks`);
        for (const lk of locks) {
          assert.ok(lk.correctIndex >= 0 && lk.correctIndex < lk.options.length, `${lesson.id}: invalid lock correctIndex`);
        }
      } else if (sim.type === 'boss-battle') {
        const rounds = d.rounds as Array<{ options: string[]; correctIndex: number }>;
        assert.ok(rounds.length >= 3, `${lesson.id}: boss-battle should have >=3 rounds`);
        for (const rd of rounds) {
          assert.ok(rd.correctIndex >= 0 && rd.correctIndex < rd.options.length, `${lesson.id}: invalid round correctIndex`);
        }
      }

      // 5. Verify every quiz question's logic
      assert.ok(c.quiz.length >= 2, `${lesson.id}: needs at least 2 quiz questions`);
      for (const q of c.quiz) {
        assert.ok(!seenQuizIds.has(q.id), `Duplicate quiz question ID: ${q.id}`);
        seenQuizIds.add(q.id);
        assert.ok(q.options.length >= 2, `${q.id}: needs >=2 options`);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `${q.id}: correctIndex out of range`);
        assert.ok(q.hint.trim().length > 0 && q.explanation.trim().length > 0, `${q.id}: missing hint or explanation`);
      }
    }

    // 6. Functional server-side quiz submission test on Lesson 1 of each module
    const first = lessons[0];
    const perfectAnswers: Record<string, number> = {};
    for (const q of first.content.quiz) perfectAnswers[q.id] = q.correctIndex;
    const sub = await req('/api/progress/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${learnerToken}` },
      body: JSON.stringify({
        lessonId: first.id,
        scorePercent: 0, // intentionally send 0 to prove server grades from answers!
        answers: perfectAnswers,
        simulationCompleted: true,
        timeSpentSeconds: 90,
      }),
    });
    assert.equal(sub.status, 200);
    assert.equal(sub.body.data.verifiedScore, 100, `Server grading failed for ${first.id}`);
    assert.equal(sub.body.data.mastered, true, `Mastery rule failed for ${first.id}`);
  }

  assert.equal(seenLessonIds.size, 102, 'Expected exactly 102 unique lessons verified');
});

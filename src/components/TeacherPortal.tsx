import React, { useEffect, useState } from 'react';
import {
  Users,
  Plus,
  RefreshCw,
  Download,
  ClipboardList,
  BookOpen,
  Printer,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { apiRequest, getStoredToken } from '../lib/api';
import type { AssignmentRecord, ClassRecord, HelpFlagRecord, LessonItem, ModuleItem, UserProfile } from '../../shared/types';
import { TeacherLessonStudio } from './TeacherLessonStudio';

export type TeacherTab = 'classes' | 'assignments' | 'progress' | 'studio' | 'resources';

interface Props {
  activeTab: TeacherTab;
  user: UserProfile;
  modules: ModuleItem[];
  lessons: LessonItem[];
  onContentMutated: () => Promise<void>;
}

interface RosterLearner {
  id: string;
  username: string;
  display_name: string;
  learning_path: string;
  consent_status: string;
  joined_at: string;
  completed_count: number;
  mastered_count: number;
  avg_score: number;
  help_flags: number;
}

export const TeacherPortal: React.FC<Props> = ({ activeTab, user, modules, lessons, onContentMutated }) => {
  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [roster, setRoster] = useState<RosterLearner[]>([]);
  const [helpFlags, setHelpFlags] = useState<HelpFlagRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [newClassName, setNewClassName] = useState('');
  const [newGrade, setNewGrade] = useState('Grade 7');
  const [assignClassId, setAssignClassId] = useState('');
  const [assignLessonId, setAssignLessonId] = useState(lessons[0]?.id || '');
  const [assignNotes, setAssignNotes] = useState('');
  const [assignDue, setAssignDue] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const loadClasses = async () => {
    const res = await apiRequest<{ classes: ClassRecord[] }>('/api/teacher/classes');
    setClasses(res.data.classes);
    if (!selectedClassId && res.data.classes[0]) {
      setSelectedClassId(res.data.classes[0].id);
      setAssignClassId(res.data.classes[0].id);
    }
  };

  const loadAssignments = async () => {
    const res = await apiRequest<{ assignments: AssignmentRecord[] }>('/api/teacher/assignments');
    setAssignments(res.data.assignments);
  };

  const loadRoster = async (classId: string) => {
    if (!classId) return;
    const [res, flagsRes] = await Promise.all([
      apiRequest<{ learners: RosterLearner[] }>(`/api/teacher/classes/${classId}/roster`),
      apiRequest<{ flags: HelpFlagRecord[] }>(`/api/teacher/classes/${classId}/help-flags`),
    ]);
    setRoster(res.data.learners);
    setHelpFlags(flagsRes.data.flags);
  };

  useEffect(() => {
    loadClasses();
    loadAssignments();
  }, []);

  useEffect(() => {
    if (selectedClassId) loadRoster(selectedClassId);
  }, [selectedClassId]);

  useEffect(() => {
    if (!assignLessonId && lessons[0]) setAssignLessonId(lessons[0].id);
  }, [lessons]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const res = await apiRequest<{ id: string; classCode: string }>('/api/teacher/classes', {
      method: 'POST',
      body: JSON.stringify({ name: newClassName.trim(), gradeLevel: newGrade.trim() }),
    });
    setNewClassName('');
    setStatusMsg(`Created class with join code ${res.data.classCode}`);
    await loadClasses();
  };

  const handleRotateCode = async (classId: string) => {
    const res = await apiRequest<{ classCode: string }>(`/api/teacher/classes/${classId}/rotate-code`, { method: 'POST' });
    setStatusMsg(`Rotated class code to ${res.data.classCode}`);
    await loadClasses();
  };

  const handleToggleCode = async (classId: string) => {
    const res = await apiRequest<{ codeActive: boolean }>(`/api/teacher/classes/${classId}/toggle-code`, { method: 'PATCH' });
    setStatusMsg(res.message);
    await loadClasses();
  };

  const handleRemoveLearner = async (classId: string, learnerId: string) => {
    const res = await apiRequest(`/api/teacher/classes/${classId}/learners/${learnerId}`, { method: 'DELETE' });
    setStatusMsg(res.message);
    await loadRoster(classId);
    await loadClasses();
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignClassId || !assignLessonId) return;
    await apiRequest('/api/teacher/assignments', {
      method: 'POST',
      body: JSON.stringify({
        classId: assignClassId,
        lessonId: assignLessonId,
        instructions: assignNotes,
        dueDate: assignDue || null,
      }),
    });
    setAssignNotes('');
    setAssignDue('');
    setStatusMsg('Assignment published to class!');
    await loadAssignments();
  };

  const handleDownloadCsv = async (classId: string) => {
    const token = getStoredToken();
    const res = await fetch(`/api/teacher/classes/${classId}/export.csv`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `class-progress-${classId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-900">
          <span>{statusMsg}</span>
          <button type="button" onClick={() => setStatusMsg('')} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {activeTab === 'classes' && (
        <div className="space-y-6">
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Create a New Class</h2>
            <p className="text-xs text-slate-600">
              Generate a shareable class code so learners can join without duplicating their progress. Remember: a class code links a learner to a class and is not parental consent.
            </p>
            <form onSubmit={handleCreateClass} className="mt-4 flex flex-wrap gap-3">
              <input
                type="text"
                required
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="e.g. Grade 8B Computer Studies"
                className="min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newGrade}
                onChange={(e) => setNewGrade(e.target.value)}
                placeholder="Grade / Level"
                className="w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" /> Create Class
              </button>
            </form>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {classes.map((cls) => (
              <div key={cls.id} className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{cls.name}</h3>
                    <p className="text-xs text-slate-500">
                      {cls.gradeLevel || 'General'} • {cls.learnerCount ?? 0} learners enrolled
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      cls.codeActive ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {cls.codeActive ? 'Code Active' : 'Code Paused'}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <div className="text-[11px] font-semibold uppercase text-slate-500">Class Join Code</div>
                    <div className="font-mono text-lg font-extrabold tracking-widest text-teal-800">{cls.classCode}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextName = window.prompt('Edit Class Name:', cls.name);
                        if (!nextName || nextName.trim().length < 2) return;
                        const nextGrade = window.prompt('Edit Grade / Level:', cls.gradeLevel || '');
                        if (nextGrade === null) return;
                        await apiRequest(`/api/teacher/classes/${cls.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ name: nextName.trim(), gradeLevel: nextGrade.trim() }),
                        });
                        setStatusMsg(`Updated class to "${nextName.trim()}".`);
                        await loadClasses();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRotateCode(cls.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Rotate
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleCode(cls.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {cls.codeActive ? <ToggleRight className="h-4 w-4 text-emerald-600" /> : <ToggleLeft className="h-4 w-4" />}
                      {cls.codeActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="space-y-6">
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Assign a Lesson</h2>
            <form onSubmit={handleCreateAssignment} className="mt-4 grid gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Class</label>
                <select
                  value={assignClassId}
                  onChange={(e) => setAssignClassId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Lesson</label>
                <select
                  value={assignLessonId}
                  onChange={(e) => setAssignLessonId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.moduleTitle}: {l.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Optional Instructions</label>
                <input
                  type="text"
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                  placeholder="e.g. Complete simulation and aim for 80%+"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Optional Due Date</label>
                <input
                  type="date"
                  value={assignDue}
                  onChange={(e) => setAssignDue(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-5 py-2 text-sm font-bold text-white hover:bg-teal-800"
                >
                  <ClipboardList className="h-4 w-4" /> Assign to Class
                </button>
              </div>
            </form>
          </div>

          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-3 text-base font-bold text-slate-900">Active Assignments</h3>
            {assignments.length === 0 ? (
              <p className="text-sm text-slate-500">No assignments yet.</p>
            ) : (
              <div className="space-y-2.5">
                {assignments.map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{a.lessonTitle}</span>
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-900">
                        {a.className}
                      </span>
                    </div>
                    {a.instructions && <p className="mt-1 text-xs text-slate-700">{a.instructions}</p>}
                    {a.dueDate && <p className="mt-1 text-[11px] font-semibold text-amber-800">Due: {a.dueDate}</p>}
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const nextInst = window.prompt('Update assignment instructions:', a.instructions || '');
                          if (nextInst === null) return;
                          await apiRequest(`/api/teacher/assignments/${a.id}`, {
                            method: 'PUT',
                            body: JSON.stringify({ instructions: nextInst, dueDate: a.dueDate }),
                          });
                          setStatusMsg('Assignment updated.');
                          await loadAssignments();
                        }}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/teacher/assignments/${a.id}`, { method: 'DELETE' });
                          setStatusMsg('Assignment removed.');
                          await loadAssignments();
                        }}
                        className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-800 hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'progress' && (
        <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Class Progress & Learner Support</h2>
              <p className="text-xs text-slate-600">
                View completion vs. mastery, spot flagged help requests, and export CSV reports. Guardian contact details are privacy-protected.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Select class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {selectedClassId && (
                <button
                  type="button"
                  onClick={() => handleDownloadCsv(selectedClassId)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Download className="h-4 w-4" /> Export CSV
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Learner</th>
                  <th className="py-2 pr-3">Path</th>
                  <th className="py-2 pr-3">Consent</th>
                  <th className="py-2 pr-3">Completed</th>
                  <th className="py-2 pr-3">Mastered</th>
                  <th className="py-2 pr-3">Avg Score</th>
                  <th className="py-2 pr-3">Support</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {roster.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-slate-500">
                      No learners enrolled in this class yet. Share the class join code!
                    </td>
                  </tr>
                ) : (
                  roster.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-900">{l.display_name}</div>
                        <div className="text-xs text-slate-500">@{l.username}</div>
                      </td>
                      <td className="py-2.5 pr-3 capitalize">{l.learning_path}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            l.consent_status === 'pending_consent'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {l.consent_status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-semibold">{l.completed_count}</td>
                      <td className="py-2.5 pr-3 font-semibold text-teal-800">{l.mastered_count}</td>
                      <td className="py-2.5 pr-3">{l.avg_score}%</td>
                      <td className="py-2.5 pr-3">
                        {l.help_flags > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-900">
                            <AlertTriangle className="h-3 w-3" /> {l.help_flags} flagged
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> On track
                          </span>
                        )}
                      </td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              const nextPw = window.prompt(`Enter a new temporary password (8+ chars) for ${l.display_name}:`);
                              if (!nextPw || nextPw.length < 8) return;
                              try {
                                const res = await apiRequest(`/api/admin/users/${l.id}/reset-password`, {
                                  method: 'POST',
                                  body: JSON.stringify({ newPassword: nextPw }),
                                });
                                setStatusMsg(res.message);
                              } catch (err) {
                                setStatusMsg(err instanceof Error ? err.message : 'Unable to reset password.');
                              }
                            }}
                            className="rounded border border-teal-300 bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                          >
                            Reset Password
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveLearner(selectedClassId, l.id)}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Actionable Help Flags Inbox */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
              <AlertTriangle className="h-4 w-4 text-amber-700" /> Learners Requesting Help ({helpFlags.length})
            </h3>
            {helpFlags.length === 0 ? (
              <p className="text-xs text-amber-900">No open help requests in this class right now.</p>
            ) : (
              <div className="space-y-2">
                {helpFlags.map((f) => (
                  <div key={f.progressId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white p-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">
                        {f.learnerName} (@{f.learnerUsername}) — <span className="text-teal-800">{f.lessonTitle}</span>
                      </div>
                      <p className="mt-0.5 text-slate-700">
                        {f.helpNote ? `"${f.helpNote}"` : 'Learner flagged this activity for teacher assistance.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/teacher/help-flags/${f.progressId}/resolve`, { method: 'PATCH' });
                        setStatusMsg(`Resolved help request for ${f.learnerName}.`);
                        await loadRoster(selectedClassId);
                      }}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
                    >
                      Mark Resolved
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'studio' && (
        <TeacherLessonStudio user={user} modules={modules} onMutated={onContentMutated} />
      )}

      {activeTab === 'resources' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Printable Classroom Guides & Offline Activities</h2>
              <p className="text-xs text-slate-600">
                Ready-to-print guides for shared devices, low-connectivity classrooms, and offline group exercises.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Printer className="h-4 w-4" /> Print Guides
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                title: 'Shared Device Lab Checklist',
                points: [
                  '1. Start with clean, dry hands; keep drinks away from keyboards.',
                  '2. Use Offline Classroom Guest Mode if a learner’s minor consent is still pending.',
                  '3. Remind learners to click Sign Out or Switch Profile 3 minutes before the bell.',
                  '4. Shut down devices cleanly through the operating system menu.',
                ],
              },
              {
                title: 'Unplugged Folder & File Activity (No Computers Needed)',
                points: [
                  '1. Label three desks or envelopes: "School Work", "Photos", and "Receipts".',
                  '2. Hand out paper slips with filenames (`Essay.docx`, `Picnic.jpg`, `Bill.pdf`).',
                  '3. Ask learners to sort slips into the matching folder and justify why.',
                  '4. Discuss why `Untitled1.docx` is harder to find than `Grade7_Science_v1.docx`.',
                ],
              },
              {
                title: 'Online Safety Discussion Prompts (Zambia Pilot)',
                points: [
                  '1. Show two sample SMS messages—one genuine school notice, one urgent prize scam.',
                  '2. Practice the 4-word cyberbullying rule aloud: Stop, Save, Block, Tell.',
                  '3. Reassure students they will never be punished for reporting a scary message.',
                ],
              },
              {
                title: 'Mastery vs. Completion Guide for Teachers',
                points: [
                  '• Completed = learner finished the lesson and submitted the quiz.',
                  '• Mastered = learner finished the hands-on simulation AND scored 80%+.',
                  '• Encourage learners to retry quizzes freely without shame to reach mastery.',
                ],
              },
            ].map((guide) => (
              <div key={guide.title} className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-2 flex items-center gap-2 font-bold text-teal-900">
                  <BookOpen className="h-4 w-4" /> {guide.title}
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                  {guide.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

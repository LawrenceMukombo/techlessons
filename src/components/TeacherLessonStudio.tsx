import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Archive, Save, CheckCircle2, Gamepad2, Lock, ChevronDown, ChevronRight, Upload } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { LessonItem, ModuleItem, QuizQuestion, SimulationType, UserProfile } from '../../shared/types';

interface Props {
  user: UserProfile;
  modules: ModuleItem[];
  onMutated: () => Promise<void>;
}

const TEACHER_SIM_TYPES: Array<{ value: SimulationType; label: string }> = [
  { value: 'escape-room', label: '🎮 Digital Escape Room (Gamified)' },
  { value: 'boss-battle', label: '🛡️ Cyber Boss Battle (Gamified)' },
  { value: 'device-sorter', label: 'Category Sorter' },
  { value: 'file-organizer', label: 'Interactive Folder Organizer' },
  { value: 'typing-practice', label: 'Typing Trainer' },
  { value: 'spreadsheet-lab', label: 'Spreadsheet Formula Lab' },
  { value: 'email-composer', label: 'Polite Email Composer' },
  { value: 'code-debugger', label: 'Visual Algorithm Debugger' },
];

const DEFAULT_GAMIFIED_DATA: Record<string, Record<string, unknown>> = {
  'escape-room': {
    themeTitle: 'Classroom ICT Mystery Box',
    rewardMessage: '🎉 Box Unlocked! Great teamwork!',
    locks: [
      {
        id: 'lk1',
        clue: 'Lock 1: Which shortcut undoes your last mistake?',
        options: ['Ctrl + Z', 'Ctrl + P', 'Caps Lock'],
        correctIndex: 0,
        hint: 'Bottom-left corner of the keyboard!',
      },
    ],
  },
  'boss-battle': {
    bossName: 'Captain Glitch',
    bossSubtitle: 'Mischief Maker of the Computer Lab',
    victoryMessage: '🛡️ Victory! Captain Glitch retreated!',
    rounds: [
      {
        id: 'r1',
        attack: 'Captain Glitch asks for your password by SMS!',
        options: ['Share it quickly', 'Refuse and tell a trusted adult or teacher'],
        correctIndex: 1,
        tip: 'Never share passwords or PINs with anyone.',
      },
    ],
  },
};

export const TeacherLessonStudio: React.FC<Props> = ({ user, modules, onMutated }) => {
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [moduleId, setModuleId] = useState(modules[modules.length - 1]?.id || 'mod-gamified-missions');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [objective, setObjective] = useState('');
  const [explanation, setExplanation] = useState('');
  const [status, setStatus] = useState<'draft' | 'review'>('draft');
  const [simType, setSimType] = useState<SimulationType>('escape-room');
  const [simTitle, setSimTitle] = useState('Gamified Classroom Mission');
  const [simInstructions, setSimInstructions] = useState('Solve each interactive step to complete the mission!');
  const [simDataJson, setSimDataJson] = useState(JSON.stringify(DEFAULT_GAMIFIED_DATA['escape-room'], null, 2));
  const [quizPrompt, setQuizPrompt] = useState('What is the key takeaway from this mission?');
  const [quizOptA, setQuizOptA] = useState('Practice safe, organized digital habits');
  const [quizOptB, setQuizOptB] = useState('Share passwords publicly');
  const [extraQuiz, setExtraQuiz] = useState<QuizQuestion[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadLessons = async () => {
    const res = await apiRequest<{ lessons: LessonItem[] }>('/api/cms/lessons');
    setLessons(res.data.lessons);
  };

  useEffect(() => {
    loadLessons();
  }, []);

  const openNew = () => {
    setError('');
    setEditingId('new');
    setModuleId(modules.find((m) => m.id === 'mod-gamified-missions')?.id || modules[0]?.id || 'mod-computer-basics');
    setTitle('');
    setSummary('');
    setObjective('');
    setExplanation('');
    setStatus('draft');
    setSimType('escape-room');
    setSimTitle('Classroom Escape Challenge');
    setSimInstructions('Solve the clues to unlock the ICT chest!');
    setSimDataJson(JSON.stringify(DEFAULT_GAMIFIED_DATA['escape-room'], null, 2));
    setExtraQuiz([]);
    setImageUrl('');
  };

  const openEdit = (l: LessonItem) => {
    setError('');
    setEditingId(l.id);
    setModuleId(l.moduleId);
    setTitle(l.title);
    setSummary(l.summary);
    setObjective(l.content.objective);
    setExplanation(l.content.explanation.join('\n'));
    setStatus(l.status === 'review' ? 'review' : 'draft');
    setSimType(l.content.simulation.type);
    setSimTitle(l.content.simulation.title);
    setSimInstructions(l.content.simulation.instructions);
    setSimDataJson(JSON.stringify(l.content.simulation.data, null, 2));
    setImageUrl(l.content.media?.imageUrl || '');
    const q0 = l.content.quiz[0];
    if (q0) {
      setQuizPrompt(q0.prompt);
      setQuizOptA(q0.options[0] || '');
      setQuizOptB(q0.options[1] || '');
    }
    setExtraQuiz(l.content.quiz.slice(1));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let parsedSim: Record<string, unknown>;
    try {
      parsedSim = JSON.parse(simDataJson);
    } catch {
      setError('Simulation JSON is invalid.');
      return;
    }
    const payload = {
      moduleId,
      title,
      summary,
      durationMinutes: 7,
      status,
      recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
      skills: ['Classroom Mission'],
      changeSummary: editingId === 'new' ? 'Teacher created lesson' : 'Teacher updated lesson',
      content: {
        objective,
        explanation: explanation.split('\n').map((s) => s.trim()).filter(Boolean),
        narrationScript: objective,
        media: imageUrl ? { imageUrl, imageAlt: title } : undefined,
        pathExamples: { explore: summary, build: summary, apply: summary, beginner: summary },
        simulation: {
          type: simType,
          title: simTitle,
          instructions: simInstructions,
          touchAlternativeNote: 'Tap buttons to play.',
          data: parsedSim,
        },
        guidedPractice: { steps: ['Play the interactive mission above.'], hints: ['Retry freely without penalty!'] },
        independentChallenge: { prompt: 'Complete the mission and quick check.', checklist: ['Finished mission'], sampleSolution: 'Mission complete!' },
        quiz: [
          {
            id: `tq-${Date.now()}`,
            prompt: quizPrompt,
            options: [quizOptA, quizOptB],
            correctIndex: 0,
            hint: 'Think back to the mission.',
            explanation: 'Great job!',
          },
          ...extraQuiz,
        ],
        recap: [objective],
      },
    };

    try {
      const res =
        editingId === 'new'
          ? await apiRequest('/api/cms/lessons', { method: 'POST', body: JSON.stringify(payload) })
          : await apiRequest(`/api/cms/lessons/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      setToast(res.message);
      setEditingId(null);
      await loadLessons();
      await onMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save lesson.');
    }
  };

  const myLessons = lessons.filter((l) => l.createdBy === user.id);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-900">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </span>
          <button type="button" onClick={() => setToast('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Gamepad2 className="h-5 w-5 text-teal-700" /> Teacher Lesson & Game Studio (Permission-Scoped CRUD)
          </h2>
          <p className="text-xs text-slate-600">
            Create your own interactive or gamified lessons (Escape Rooms, Boss Battles, Quizzes), edit or archive your drafts, and submit them for Administrator publication. Platform lessons authored by Admins remain protected.
          </p>
        </div>
        {!editingId && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" /> Create Gamified Lesson
          </button>
        )}
      </div>

      {editingId ? (
        <form onSubmit={handleSave} className="hc-surface space-y-4 rounded-2xl border border-teal-200 bg-white p-6 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-base font-extrabold text-slate-900">
              {editingId === 'new' ? 'Create New Classroom Lesson' : 'Edit Your Lesson'}
            </h3>
            <button type="button" onClick={() => setEditingId(null)} className="text-xs font-bold text-slate-600 underline">
              Cancel
            </button>
          </div>
          {error && <div className="rounded-lg bg-rose-50 p-3 text-xs font-bold text-rose-800">{error}</div>}

          <div className="grid gap-3 md:grid-cols-3">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-bold">Lesson Title</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Workflow Status (Teacher Permission)</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'review')} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option value="draft">Draft (Private to Me)</option>
                <option value="review">Submit for Admin Review & Publish</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Module</label>
              <select value={moduleId} onChange={(e) => setModuleId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Short Summary</label>
              <input type="text" required value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Learning Objective</label>
            <input type="text" required value={objective} onChange={(e) => setObjective(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Explanation (one paragraph per line — supports **bold** and `code`)</label>
            <textarea rows={3} required value={explanation} onChange={(e) => setExplanation(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-teal-950">Optional Custom Picture</span>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-teal-700 px-3 py-1 text-xs font-bold text-white hover:bg-teal-800">
                <Upload className="h-3.5 w-3.5" /> {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    try {
                      const base64 = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                          const raw = String(reader.result || '');
                          resolve(raw.includes(',') ? raw.split(',')[1] : raw);
                        };
                        reader.onerror = () => reject(reader.error);
                        reader.readAsDataURL(file);
                      });
                      const res = await apiRequest<{ url: string }>('/api/cms/media', {
                        method: 'POST',
                        body: JSON.stringify({ filename: file.name, mimeType: file.type, dataBase64: base64 }),
                      });
                      setImageUrl(res.data.url);
                      setToast(`Uploaded image ${res.data.url}`);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Upload failed.');
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
              </label>
            </div>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Optional /media/... or https://... picture URL"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">Interactive Game / Simulator Type</label>
                <select
                  value={simType}
                  onChange={(e) => {
                    const next = e.target.value as SimulationType;
                    setSimType(next);
                    if (DEFAULT_GAMIFIED_DATA[next]) {
                      setSimDataJson(JSON.stringify(DEFAULT_GAMIFIED_DATA[next], null, 2));
                    }
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {TEACHER_SIM_TYPES.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Game / Simulation Title</label>
                <input type="text" value={simTitle} onChange={(e) => setSimTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Game Data (JSON — pre-filled with template)</label>
              <textarea rows={5} value={simDataJson} onChange={(e) => setSimDataJson(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs" />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="md:col-span-3">
              <label className="mb-1 block text-xs font-bold">Quick Check Quiz Question</label>
              <input type="text" required value={quizPrompt} onChange={(e) => setQuizPrompt(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-emerald-800">Correct Answer</label>
              <input type="text" required value={quizOptA} onChange={(e) => setQuizOptA(e.target.value)} className="w-full rounded-lg border border-emerald-300 px-3 py-1.5 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Distractor Choice</label>
              <input type="text" required value={quizOptB} onChange={(e) => setQuizOptB(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs" />
            </div>
          </div>

          <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-5 py-2 text-sm font-bold text-white hover:bg-teal-800">
            <Save className="h-4 w-4" /> Save Lesson
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate-900">My Authored Lessons — Categorized by Module ({myLessons.length})</h3>
            {myLessons.length === 0 ? (
              <p className="text-xs text-slate-500">
                You haven’t created any custom classroom lessons yet. Click "Create Gamified Lesson" to build an Escape Room or Boss Battle!
              </p>
            ) : (
              <div className="space-y-3">
                {modules
                  .filter((m) => myLessons.some((l) => l.moduleId === m.id))
                  .map((mod) => {
                    const groupLessons = myLessons.filter((l) => l.moduleId === mod.id);
                    const collapsed = Boolean(collapsedGroups[mod.id]);
                    return (
                      <div key={mod.id} className="overflow-hidden rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setCollapsedGroups((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                          aria-expanded={!collapsed}
                          className="flex w-full items-center justify-between bg-slate-50 px-3.5 py-2.5 text-left text-xs font-extrabold text-slate-900"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {collapsed ? <ChevronRight className="h-4 w-4 text-teal-700" /> : <ChevronDown className="h-4 w-4 text-teal-700" />}
                            {mod.title}
                          </span>
                          <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-900">
                            {groupLessons.length}
                          </span>
                        </button>
                        {!collapsed && (
                          <div className="divide-y divide-slate-100 p-2 space-y-2">
                            {groupLessons.map((l) => (
                              <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-2.5">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-slate-900">{l.title}</span>
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold capitalize text-amber-900">
                                      {l.status} ({l.version})
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-600">{l.summary}</p>
                                </div>
                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openEdit(l)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" /> Edit
                                  </button>
                                  {l.status !== 'published' && l.status !== 'archived' && (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const res = await apiRequest(`/api/cms/lessons/${l.id}`, { method: 'DELETE' });
                                        setToast(res.message);
                                        await loadLessons();
                                      }}
                                      className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
                                    >
                                      <Archive className="h-3.5 w-3.5" /> Archive
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 flex items-center gap-2">
            <Lock className="h-4 w-4 text-slate-500 shrink-0" />
            <span>
              <strong>RBAC Permission Rule:</strong> Teachers can create, edit, and archive their own Draft/Review lessons. Platform-wide lessons and final Publication are managed by Administrators.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

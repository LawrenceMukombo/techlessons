import React, { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  History,
  RotateCcw,
  Save,
  Trash2,
  CheckCircle2,
  Users,
  Building2,
  ShieldCheck,
  FileClock,
  Search,
  BarChart3,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { apiRequest, getStoredToken } from '../lib/api';
import { AdminMetricsDrilldown } from './AdminMetricsDrilldown';
import type {
  AuditLogRecord,
  CertificateRecord,
  IncidentReportRecord,
  LearningPathId,
  LessonItem,
  LessonStatus,
  LessonVersionRecord,
  ModuleItem,
  PrivacyRequestRecord,
  QuizQuestion,
  SchoolRecord,
  SimulationType,
  UserProfile,
} from '../../shared/types';

export type AdminTab = 'content' | 'users' | 'reports' | 'settings';

interface Props {
  activeTab: AdminTab;
  modules: ModuleItem[];
  onContentMutated: () => Promise<void>;
}

const SIMULATION_TYPES: Array<{ value: SimulationType; label: string }> = [
  { value: 'device-sorter', label: 'Category Sorter (Hardware/Files/Lists/Safety)' },
  { value: 'file-organizer', label: 'Interactive Folder Organizer' },
  { value: 'typing-practice', label: 'Typing & Accuracy Trainer' },
  { value: 'browser-inspector', label: 'Browser URL Inspector' },
  { value: 'password-lab', label: 'Passphrase Strength Lab' },
  { value: 'phishing-inspector', label: 'Phishing Inbox Inspector' },
  { value: 'document-editor', label: 'Mini Document Formatter' },
  { value: 'slide-builder', label: 'Interactive Slide Builder' },
  { value: 'spreadsheet-lab', label: 'Interactive Spreadsheet Formula Lab' },
  { value: 'email-composer', label: 'Polite Email & Safe Attachment Composer' },
  { value: 'code-debugger', label: 'Visual Algorithm & Code Debugger' },
  { value: 'desktop-sandbox', label: 'Interactive Mini Desktop Sandbox' },
  { value: 'escape-room', label: '🎮 Digital Escape Room (Gamified)' },
  { value: 'boss-battle', label: '🛡️ Cyber Boss Battle (Gamified)' },
];

const EMPTY_LESSON_DRAFT = (moduleId: string): Omit<LessonItem, 'id' | 'slug' | 'version' | 'updatedBy' | 'createdAt' | 'updatedAt'> => ({
  moduleId,
  title: '',
  summary: '',
  durationMinutes: 7,
  sortOrder: 10,
  status: 'draft',
  recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
  skills: ['Digital Literacy'],
  content: {
    objective: '',
    explanation: [''],
    narrationScript: '',
    pathExamples: { explore: '', build: '', apply: '', beginner: '' },
    simulation: {
      type: 'device-sorter',
      title: 'Quick Interactive Practice',
      instructions: 'Sort each item into the best category.',
      touchAlternativeNote: 'Tap each card and select a category.',
      data: {
        categories: ['Category A', 'Category B'],
        items: [
          { id: 'item-1', label: 'Sample Item 1', answer: 'Category A', feedback: 'Good job!' },
        ],
      },
    },
    guidedPractice: { steps: ['Review the concept above.'], hints: ['Take your time and retry freely.'] },
    independentChallenge: {
      prompt: 'Apply what you learned in a practical scenario.',
      checklist: ['Completed the practice step'],
      sampleSolution: 'Sample solution text.',
    },
    quiz: [
      {
        id: `q-${Date.now()}`,
        prompt: 'Sample check question?',
        options: ['Option A', 'Option B', 'Option C'],
        correctIndex: 0,
        hint: 'Think back to the explanation.',
        explanation: 'Option A is correct.',
      },
    ],
    recap: ['Key takeaway from this lesson.'],
  },
});

export const AdminPortal: React.FC<Props> = ({ activeTab, modules, onContentMutated }) => {
  const [allLessons, setAllLessons] = useState<LessonItem[]>([]);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>({});
  const [editingLessonId, setEditingLessonId] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<ReturnType<typeof EMPTY_LESSON_DRAFT> | null>(null);
  const [simDataText, setSimDataText] = useState('{}');
  const [changeSummary, setChangeSummary] = useState('');
  const [versionsFor, setVersionsFor] = useState<LessonItem | null>(null);
  const [versions, setVersions] = useState<LessonVersionRecord[]>([]);
  const [newModTitle, setNewModTitle] = useState('');
  const [newModDesc, setNewModDesc] = useState('');

  // Governance state
  const [overview, setOverview] = useState<Record<string, number> | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [privacyReqs, setPrivacyReqs] = useState<PrivacyRequestRecord[]>([]);
  const [incidents, setIncidents] = useState<IncidentReportRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolDistrict, setNewSchoolDistrict] = useState('Lusaka');
  const [newSchoolLogo, setNewSchoolLogo] = useState('SCH');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadAllLessons = async () => {
    const res = await apiRequest<{ lessons: LessonItem[] }>('/api/cms/lessons');
    setAllLessons(res.data.lessons);
  };

  const loadGovernance = async () => {
    const [ov, us, sc, pr, inc, certs, al] = await Promise.all([
      apiRequest<Record<string, number>>('/api/admin/overview'),
      apiRequest<{ users: UserProfile[] }>('/api/admin/users'),
      apiRequest<{ schools: SchoolRecord[] }>('/api/admin/schools'),
      apiRequest<{ requests: PrivacyRequestRecord[] }>('/api/admin/privacy-requests'),
      apiRequest<{ incidents: IncidentReportRecord[] }>('/api/admin/incidents'),
      apiRequest<{ certificates: Array<Record<string, unknown>> }>('/api/admin/certificates'),
      apiRequest<{ logs: AuditLogRecord[] }>('/api/admin/audit-logs'),
    ]);
    setOverview(ov.data);
    setUsers(us.data.users);
    setSchools(sc.data.schools);
    setPrivacyReqs(pr.data.requests);
    setIncidents(inc.data.incidents);
    setCertificates(
      certs.data.certificates.map((c) => ({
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
      }))
    );
    setAuditLogs(al.data.logs);
  };

  useEffect(() => {
    loadAllLessons();
    loadGovernance();
  }, [activeTab]);

  const openEditor = (lesson?: LessonItem) => {
    setError('');
    setVersionsFor(null);
    if (lesson) {
      setEditingLessonId(lesson.id);
      setDraft({
        moduleId: lesson.moduleId,
        title: lesson.title,
        summary: lesson.summary,
        durationMinutes: lesson.durationMinutes,
        sortOrder: lesson.sortOrder,
        status: lesson.status,
        recommendedPaths: lesson.recommendedPaths,
        skills: lesson.skills,
        content: structuredClone(lesson.content),
      });
      setSimDataText(JSON.stringify(lesson.content.simulation.data, null, 2));
      setChangeSummary('');
    } else {
      const fresh = EMPTY_LESSON_DRAFT(modules[0]?.id || 'mod-computer-basics');
      setEditingLessonId('new');
      setDraft(fresh);
      setSimDataText(JSON.stringify(fresh.content.simulation.data, null, 2));
      setChangeSummary('Initial lesson creation');
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setError('');
    let parsedSimData: Record<string, unknown>;
    try {
      parsedSimData = JSON.parse(simDataText);
    } catch {
      setError('Simulation JSON data is not valid JSON. Please check brackets and quotes.');
      return;
    }

    const payload = {
      ...draft,
      changeSummary: changeSummary.trim() || 'Admin lesson update',
      content: {
        ...draft.content,
        explanation: draft.content.explanation.filter((p) => p.trim() !== ''),
        guidedPractice: {
          steps: draft.content.guidedPractice.steps.filter((s) => s.trim() !== ''),
          hints: draft.content.guidedPractice.hints.filter((h) => h.trim() !== ''),
        },
        recap: draft.content.recap.filter((r) => r.trim() !== ''),
        simulation: {
          ...draft.content.simulation,
          data: parsedSimData,
        },
      },
    };

    try {
      if (editingLessonId === 'new') {
        const res = await apiRequest('/api/cms/lessons', { method: 'POST', body: JSON.stringify(payload) });
        setToast(res.message);
      } else {
        const res = await apiRequest(`/api/cms/lessons/${editingLessonId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setToast(res.message);
      }
      setEditingLessonId(null);
      setDraft(null);
      await loadAllLessons();
      await onContentMutated();
      await loadGovernance();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save lesson.');
    }
  };

  const openVersions = async (lesson: LessonItem) => {
    setEditingLessonId(null);
    setVersionsFor(lesson);
    const res = await apiRequest<{ versions: LessonVersionRecord[] }>(`/api/admin/lessons/${lesson.id}/versions`);
    setVersions(res.data.versions);
  };

  const handleRestoreVersion = async (lessonId: string, versionId: string) => {
    const res = await apiRequest(`/api/admin/lessons/${lessonId}/restore/${versionId}`, { method: 'POST' });
    setToast(res.message);
    await loadAllLessons();
    await onContentMutated();
    if (versionsFor) await openVersions(versionsFor);
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitle.trim() || !newModDesc.trim()) return;
    await apiRequest('/api/admin/modules', {
      method: 'POST',
      body: JSON.stringify({ title: newModTitle.trim(), description: newModDesc.trim() }),
    });
    setNewModTitle('');
    setNewModDesc('');
    setToast('New module added to curriculum.');
    await onContentMutated();
  };

  const filteredLessons = allLessons.filter((l) => {
    const matchMod = moduleFilter === 'all' || l.moduleId === moduleFilter;
    const matchText =
      !search.trim() ||
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.summary.toLowerCase().includes(search.toLowerCase());
    return matchMod && matchText;
  });

  const updateQuizQuestion = (idx: number, patch: Partial<QuizQuestion>) => {
    if (!draft) return;
    const nextQuiz = draft.content.quiz.map((q, i) => (i === idx ? { ...q, ...patch } : q));
    setDraft({ ...draft, content: { ...draft.content, quiz: nextQuiz } });
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </span>
          <button type="button" onClick={() => setToast('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: CONTENT LIBRARY & VERSIONED LESSON CMS */}
      {activeTab === 'content' && (
        <div className="space-y-6">
          {!editingLessonId && !versionsFor && (
            <>
              <div className="hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Admin Lesson Content Library (Versioned CMS)</h2>
                  <p className="text-xs text-slate-600">
                    Update any lesson, add new lessons or modules, publish/archive content, and restore earlier versions anytime. Every edit creates an audited version snapshot.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditor()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
                >
                  <Plus className="h-4 w-4" /> Create New Lesson
                </button>
              </div>

              {/* Filter bar */}
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search lessons by title or topic..."
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
                  />
                </div>
                <select
                  aria-label="Filter by module"
                  value={moduleFilter}
                  onChange={(e) => setModuleFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="all">All Modules ({allLessons.length})</option>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCollapsedModules({})}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Expand All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next: Record<string, boolean> = {};
                      modules.forEach((m) => (next[m.id] = true));
                      setCollapsedModules(next);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Collapse All
                  </button>
                </div>
              </div>

              {/* Categorized Collapsible Module Groups */}
              <div className="space-y-3">
                {modules
                  .filter((m) => moduleFilter === 'all' || m.id === moduleFilter)
                  .map((mod) => {
                    const modLessons = filteredLessons.filter((l) => l.moduleId === mod.id);
                    if (search.trim() && modLessons.length === 0) return null;
                    const isCollapsed = Boolean(collapsedModules[mod.id]);
                    const reviewCount = modLessons.filter((l) => l.status === 'review').length;

                    return (
                      <div key={mod.id} className="hc-surface overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3 border-b border-slate-200">
                          <button
                            type="button"
                            onClick={() => setCollapsedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                            aria-expanded={!isCollapsed}
                            className="flex flex-1 items-center gap-2 text-left"
                          >
                            {isCollapsed ? (
                              <ChevronRight className="h-4 w-4 text-teal-700 shrink-0" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-teal-700 shrink-0" />
                            )}
                            <span className="text-sm font-extrabold text-slate-900">{mod.title}</span>
                            <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-900">
                              {modLessons.length} lessons
                            </span>
                            {reviewCount > 0 && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                                {reviewCount} awaiting review
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextTitle = window.prompt('Edit Module Title:', mod.title);
                              if (!nextTitle || nextTitle.trim().length < 3) return;
                              const nextDesc = window.prompt('Edit Module Description:', mod.description);
                              if (!nextDesc || nextDesc.trim().length < 5) return;
                              await apiRequest(`/api/admin/modules/${mod.id}`, {
                                method: 'PUT',
                                body: JSON.stringify({ title: nextTitle.trim(), description: nextDesc.trim(), sortOrder: mod.sortOrder }),
                              });
                              setToast(`Updated module "${nextTitle.trim()}"`);
                              await onContentMutated();
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                          >
                            Edit Module
                          </button>
                        </div>

                        {!isCollapsed && (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                              <thead className="border-b border-slate-200 bg-white text-[11px] uppercase text-slate-500">
                                <tr>
                                  <th className="px-4 py-2.5">Lesson & Author</th>
                                  <th className="px-4 py-2.5">Version</th>
                                  <th className="px-4 py-2.5">Status</th>
                                  <th className="px-4 py-2.5">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {modLessons.map((l) => (
                                  <tr key={l.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">
                                      <div className="font-bold text-slate-900">{l.title}</div>
                                      <div className="text-xs text-slate-500">
                                        {l.summary} • <span className="font-semibold text-slate-600">By {l.createdByName || 'Platform Administrator'}</span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs font-bold text-teal-800">{l.version}</td>
                                    <td className="px-4 py-3">
                                      <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                                          l.status === 'published'
                                            ? 'bg-emerald-100 text-emerald-900'
                                            : l.status === 'archived'
                                            ? 'bg-slate-200 text-slate-700'
                                            : 'bg-amber-100 text-amber-900'
                                        }`}
                                      >
                                        {l.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="flex flex-wrap gap-1.5">
                                        {l.status !== 'published' && (
                                          <button
                                            type="button"
                                            onClick={async () => {
                                              const res = await apiRequest(`/api/cms/lessons/${l.id}`, {
                                                method: 'PUT',
                                                body: JSON.stringify({
                                                  moduleId: l.moduleId,
                                                  title: l.title,
                                                  summary: l.summary,
                                                  durationMinutes: l.durationMinutes,
                                                  sortOrder: l.sortOrder,
                                                  status: 'published',
                                                  recommendedPaths: l.recommendedPaths,
                                                  skills: l.skills,
                                                  changeSummary: 'Admin approved & published',
                                                  content: l.content,
                                                }),
                                              });
                                              setToast(`Approved & published "${l.title}" (${res.message})`);
                                              await loadAllLessons();
                                              await onContentMutated();
                                            }}
                                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                                          >
                                            Approve & Publish
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => openEditor(l)}
                                          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                                        >
                                          <Edit3 className="h-3.5 w-3.5" /> Edit
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openVersions(l)}
                                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                        >
                                          <History className="h-3.5 w-3.5" /> History
                                        </button>
                                        {l.status !== 'archived' && (
                                          <button
                                            type="button"
                                            onClick={async () => {
                                              const res = await apiRequest(`/api/cms/lessons/${l.id}`, { method: 'DELETE' });
                                              setToast(res.message);
                                              await loadAllLessons();
                                              await onContentMutated();
                                            }}
                                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                                          >
                                            Archive
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>

              {/* Add New Module */}
              <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">Add a New Curriculum Module</h3>
                <form onSubmit={handleCreateModule} className="mt-3 flex flex-wrap gap-3">
                  <input
                    type="text"
                    required
                    value={newModTitle}
                    onChange={(e) => setNewModTitle(e.target.value)}
                    placeholder="Module title (e.g. Spreadsheets & Data Basics)"
                    className="min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newModDesc}
                    onChange={(e) => setNewModDesc(e.target.value)}
                    placeholder="Short module description"
                    className="min-w-[260px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-900"
                  >
                    + Add Module
                  </button>
                </form>
              </div>
            </>
          )}

          {/* VISUAL LESSON EDITOR */}
          {editingLessonId && draft && (
            <form onSubmit={handleSaveLesson} className="hc-surface space-y-5 rounded-2xl border border-teal-200 bg-white p-6 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {editingLessonId === 'new' ? 'Create New Lesson' : 'Update Lesson (Auto-Versioned)'}
                  </h2>
                  <p className="text-xs text-slate-600">
                    Saving automatically increments the lesson version and keeps a restorable snapshot of every edit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingLessonId(null);
                    setDraft(null);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
              </div>

              {error && <div className="rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</div>}

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Lesson Title</label>
                  <input
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Module</label>
                    <select
                      value={draft.moduleId}
                      onChange={(e) => setDraft({ ...draft, moduleId: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      {modules.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Publication Status</label>
                    <select
                      value={draft.status}
                      onChange={(e) => setDraft({ ...draft, status: e.target.value as LessonStatus })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="draft">Draft</option>
                      <option value="review">In Review</option>
                      <option value="published">Published (Live)</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">Short Summary</label>
                  <input
                    type="text"
                    required
                    value={draft.summary}
                    onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Duration (minutes)</label>
                  <input
                    type="number"
                    min={2}
                    max={60}
                    value={draft.durationMinutes}
                    onChange={(e) => setDraft({ ...draft, durationMinutes: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Learning Objective</label>
                <input
                  type="text"
                  required
                  value={draft.content.objective}
                  onChange={(e) =>
                    setDraft({ ...draft, content: { ...draft.content, objective: e.target.value } })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Explanation Paragraphs (one paragraph per line)
                </label>
                <textarea
                  rows={4}
                  required
                  value={draft.content.explanation.join('\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      content: { ...draft.content, explanation: e.target.value.split('\n') },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {(['explore', 'build', 'apply', 'beginner'] as LearningPathId[]).map((p) => (
                  <div key={p}>
                    <label className="mb-1 block text-xs font-bold capitalize text-slate-700">
                      Path Example ({p})
                    </label>
                    <input
                      type="text"
                      value={draft.content.pathExamples[p]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          content: {
                            ...draft.content,
                            pathExamples: { ...draft.content.pathExamples, [p]: e.target.value },
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>

              {/* Pictures & Video Media Settings */}
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-teal-950">Pictures & Video Media (Upload or Paste Safe HTTPS URL)</h3>
                  <label className="cursor-pointer rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800">
                    {uploadingMedia ? 'Uploading...' : 'Upload Image File'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !draft) return;
                        setUploadingMedia(true);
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
                          const res = await apiRequest<{ url: string }>('/api/admin/media', {
                            method: 'POST',
                            body: JSON.stringify({ filename: file.name, mimeType: file.type, dataBase64: base64 }),
                          });
                          setDraft({
                            ...draft,
                            content: { ...draft.content, media: { ...draft.content.media, imageUrl: res.data.url } },
                          });
                          setToast(`Uploaded image to ${res.data.url}`);
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Image upload failed.');
                        } finally {
                          setUploadingMedia(false);
                        }
                      }}
                    />
                  </label>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Custom Picture URL</label>
                    <input
                      type="text"
                      value={draft.content.media?.imageUrl || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          content: {
                            ...draft.content,
                            media: { ...draft.content.media, imageUrl: e.target.value },
                          },
                        })
                      }
                      placeholder="e.g. /media/mod-computer-basics.jpg or https://..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Picture Alt Text (Accessibility)</label>
                    <input
                      type="text"
                      value={draft.content.media?.imageAlt || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          content: {
                            ...draft.content,
                            media: { ...draft.content.media, imageAlt: e.target.value },
                          },
                        })
                      }
                      placeholder="Describe the picture for screen readers"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Video URL (MP4, WebM, or YouTube)</label>
                    <input
                      type="text"
                      value={draft.content.media?.videoUrl || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          content: {
                            ...draft.content,
                            media: { ...draft.content.media, videoUrl: e.target.value },
                          },
                        })
                      }
                      placeholder="e.g. https://www.youtube.com/watch?v=... or /media/intro.mp4"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Video Title</label>
                    <input
                      type="text"
                      value={draft.content.media?.videoTitle || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          content: {
                            ...draft.content,
                            media: { ...draft.content.media, videoTitle: e.target.value },
                          },
                        })
                      }
                      placeholder="Short descriptive video title"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Video Transcript / Captions</label>
                  <textarea
                    rows={2}
                    value={draft.content.media?.captions || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        content: {
                          ...draft.content,
                          media: { ...draft.content.media, captions: e.target.value },
                        },
                      })
                    }
                    placeholder="Provide accessible captions or a text transcript for the video"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Simulation Config */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Interactive Simulation Settings</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Simulation Type</label>
                    <select
                      value={draft.content.simulation.type}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          content: {
                            ...draft.content,
                            simulation: { ...draft.content.simulation, type: e.target.value as SimulationType },
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    >
                      {SIMULATION_TYPES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">Simulation Title</label>
                    <input
                      type="text"
                      value={draft.content.simulation.title}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          content: {
                            ...draft.content,
                            simulation: { ...draft.content.simulation, title: e.target.value },
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Simulation Instructions</label>
                  <input
                    type="text"
                    value={draft.content.simulation.instructions}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        content: {
                          ...draft.content,
                          simulation: { ...draft.content.simulation, instructions: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Simulation Data (JSON)</label>
                  <textarea
                    rows={5}
                    value={simDataText}
                    onChange={(e) => setSimDataText(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs"
                  />
                </div>
              </div>

              {/* Visual Quiz Editor */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Quiz Questions ({draft.content.quiz.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        content: {
                          ...draft.content,
                          quiz: [
                            ...draft.content.quiz,
                            {
                              id: `q-${Date.now()}`,
                              prompt: 'New question?',
                              options: ['Choice 1', 'Choice 2', 'Choice 3'],
                              correctIndex: 0,
                              hint: '',
                              explanation: '',
                            },
                          ],
                        },
                      })
                    }
                    className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-bold text-white hover:bg-teal-800"
                  >
                    + Add Question
                  </button>
                </div>

                {draft.content.quiz.map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-teal-800">Question {idx + 1}</span>
                      {draft.content.quiz.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              content: {
                                ...draft.content,
                                quiz: draft.content.quiz.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={q.prompt}
                      onChange={(e) => updateQuizQuestion(idx, { prompt: e.target.value })}
                      placeholder="Question prompt"
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-1.5">
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correctIndex === oi}
                            onChange={() => updateQuizQuestion(idx, { correctIndex: oi })}
                            title="Mark as correct answer"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const nextOpts = q.options.map((o, k) => (k === oi ? e.target.value : o));
                              updateQuizQuestion(idx, { options: nextOpts });
                            }}
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={q.hint}
                        onChange={(e) => updateQuizQuestion(idx, { hint: e.target.value })}
                        placeholder="Progressive hint"
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <input
                        type="text"
                        value={q.explanation}
                        onChange={(e) => updateQuizQuestion(idx, { explanation: e.target.value })}
                        placeholder="Explanation shown after answer"
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Change Summary (recorded in Version History & Audit Log)
                </label>
                <input
                  type="text"
                  value={changeSummary}
                  onChange={(e) => setChangeSummary(e.target.value)}
                  placeholder="e.g. Updated Zambia mobile money phishing example and added Q4"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingLessonId(null);
                    setDraft(null);
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-6 py-2 text-sm font-bold text-white hover:bg-teal-800"
                >
                  <Save className="h-4 w-4" /> Save New Version
                </button>
              </div>
            </form>
          )}

          {/* VERSION HISTORY PANEL */}
          {versionsFor && (
            <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Version History: {versionsFor.title}</h2>
                  <p className="text-xs text-slate-600">
                    Restoring an older version creates a new bumped version — historical versions are never wiped.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVersionsFor(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
                >
                  Close History
                </button>
              </div>

              <div className="space-y-2.5">
                {versions.map((v) => (
                  <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-teal-100 px-2 py-0.5 font-mono text-xs font-bold text-teal-900">
                          {v.version}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{v.title}</span>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] capitalize">{v.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {v.changeSummary} • by {v.createdByName} on {new Date(v.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreVersion(versionsFor.id, v.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-teal-600 bg-white px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Restore as New Version
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: USERS, CONSENT & SCHOOLS */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Users className="h-5 w-5 text-teal-700" /> Users & Minor Consent Verification
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2 pr-3">Minor / Consent Status</th>
                    <th className="py-2">Consent Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-bold text-slate-900">{u.displayName}</div>
                        <div className="text-xs text-slate-500">@{u.username}</div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          aria-label={`Role for ${u.username}`}
                          value={u.role}
                          onChange={async (e) => {
                            await apiRequest(`/api/admin/users/${u.id}/role`, {
                              method: 'PATCH',
                              body: JSON.stringify({ role: e.target.value }),
                            });
                            setToast(`Updated role for ${u.displayName}`);
                            await loadGovernance();
                          }}
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                        >
                          <option value="learner">Learner</option>
                          <option value="teacher">Teacher</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-2.5 pr-3 text-xs">
                        {u.isMinor ? (
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-bold ${
                              u.consentStatus === 'verified'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            Minor: {u.consentStatus.replace('_', ' ')}
                          </span>
                        ) : (
                          <span className="text-slate-500">Adult (not required)</span>
                        )}
                      </td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {u.isMinor && u.consentStatus !== 'verified' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await apiRequest(`/api/admin/users/${u.id}/verify-consent`, {
                                  method: 'POST',
                                  body: JSON.stringify({ status: 'verified', method: 'school_signed_form_checked' }),
                                });
                                setToast(`Verified parental consent for ${u.displayName}. Account activated!`);
                                await loadGovernance();
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-800"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" /> Verify & Activate
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              const nextPw = window.prompt(`Enter a temporary password (8+ chars) for ${u.displayName}:`);
                              if (!nextPw || nextPw.length < 8) return;
                              await apiRequest(`/api/admin/users/${u.id}/reset-password`, {
                                method: 'POST',
                                body: JSON.stringify({ newPassword: nextPw }),
                              });
                              setToast(`Password reset for ${u.displayName}.`);
                              await loadGovernance();
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Reset Password
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Building2 className="h-5 w-5 text-teal-700" /> Pilot Schools & Certificate Branding
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newSchoolName.trim()) return;
                await apiRequest('/api/admin/schools', {
                  method: 'POST',
                  body: JSON.stringify({
                    name: newSchoolName.trim(),
                    district: newSchoolDistrict.trim(),
                    province: 'Lusaka Province',
                    logoText: newSchoolLogo.trim() || 'SCH',
                    certificateBrandingApproved: true,
                  }),
                });
                setNewSchoolName('');
                setToast('School added with approved certificate branding.');
                await loadGovernance();
              }}
              className="flex flex-wrap gap-3"
            >
              <input
                type="text"
                required
                value={newSchoolName}
                onChange={(e) => setNewSchoolName(e.target.value)}
                placeholder="School name"
                className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newSchoolDistrict}
                onChange={(e) => setNewSchoolDistrict(e.target.value)}
                placeholder="District"
                className="w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={newSchoolLogo}
                onChange={(e) => setNewSchoolLogo(e.target.value)}
                placeholder="Logo badge"
                className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
              <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800">
                + Add School
              </button>
            </form>

            <div className="grid gap-3 md:grid-cols-2">
              {schools.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{s.name}</span>
                    <span className="rounded bg-teal-100 px-2 py-0.5 font-mono text-xs font-bold text-teal-900">
                      {s.logoText}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {s.district}, {s.province} • Certificate Branding:{' '}
                    <strong>{s.certificateBrandingApproved ? 'Approved' : 'Pending'}</strong>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REPORTS & PRIVACY REQUESTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {overview && (
            <AdminMetricsDrilldown
              overview={overview}
              onDataChanged={loadGovernance}
              onToast={(msg) => setToast(msg)}
            />
          )}

          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Guardian & Learner Privacy Requests</h2>
            {privacyReqs.length === 0 ? (
              <p className="text-sm text-slate-500">No privacy requests submitted yet.</p>
            ) : (
              <div className="space-y-2">
                {privacyReqs.map((pr) => (
                  <div key={pr.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {pr.displayName} (@{pr.username}) — <span className="uppercase text-teal-800">{pr.requestType}</span>
                      </div>
                      <p className="text-xs text-slate-600">{pr.details || 'No additional notes'}</p>
                    </div>
                    <select
                      value={pr.status}
                      onChange={async (e) => {
                        await apiRequest(`/api/admin/privacy-requests/${pr.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: e.target.value }),
                        });
                        setToast('Privacy request status updated.');
                        await loadGovernance();
                      }}
                      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="open">Open</option>
                      <option value="in_review">In Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Safety & Incident Reports Manager */}
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Safety & Help Incident Reports ({incidents.length})</h2>
            {incidents.length === 0 ? (
              <p className="text-sm text-slate-500">No incident reports logged.</p>
            ) : (
              <div className="space-y-2">
                {incidents.map((inc) => (
                  <div key={inc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        <span className="uppercase text-rose-800">{inc.category.replace('_', ' ')}</span> — {inc.displayName}
                      </div>
                      <p className="text-xs text-slate-700">{inc.description}</p>
                    </div>
                    <select
                      aria-label={`Status for incident ${inc.id}`}
                      value={inc.status}
                      onChange={async (e) => {
                        await apiRequest(`/api/admin/incidents/${inc.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: e.target.value }),
                        });
                        setToast('Incident report status updated.');
                        await loadGovernance();
                      }}
                      className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="open">Open</option>
                      <option value="in_review">In Review</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Issued Certificates & Revocation */}
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Issued Certificates ({certificates.length})</h2>
            {certificates.length === 0 ? (
              <p className="text-sm text-slate-500">No course certificates issued yet.</p>
            ) : (
              <div className="space-y-2">
                {certificates.map((cert) => (
                  <div key={cert.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">
                        {cert.displayName} — <span className="font-mono text-teal-800">{cert.certificateCode}</span>
                      </div>
                      <p className="text-slate-600">
                        {cert.courseTitle} • Avg {cert.averageMastery}% • {cert.revoked ? `REVOKED: ${cert.revokedReason}` : 'Active'}
                      </p>
                    </div>
                    {!cert.revoked && (
                      <button
                        type="button"
                        onClick={async () => {
                          const reason = window.prompt('Enter reason for revoking this certificate:');
                          if (!reason || reason.trim().length < 3) return;
                          await apiRequest(`/api/admin/certificates/${cert.id}/revoke`, {
                            method: 'POST',
                            body: JSON.stringify({ reason }),
                          });
                          setToast(`Certificate ${cert.certificateCode} revoked.`);
                          await loadGovernance();
                        }}
                        className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1 font-bold text-rose-800 hover:bg-rose-100"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PLATFORM SETTINGS & AUDIT LOG */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="hc-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Safe Platform Data Backup (JSON)</h2>
              <p className="text-xs text-slate-600">
                Download a non-destructive JSON backup of modules, lessons, schools, classes, scam stories, custom scam games, helplines, and certificates (excludes passwords &amp; secrets).
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  const token = getStoredToken();
                  const res = await fetch('/api/admin/backup-export', {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                  });
                  if (!res.ok) throw new Error('Backup export failed.');
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `digispark-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  setToast('Platform JSON backup downloaded!');
                  await loadGovernance();
                } catch {
                  setToast('Could not download backup right now.');
                }
              }}
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
            >
              Download Platform Backup (.json)
            </button>
          </div>

          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <FileClock className="h-5 w-5 text-teal-700" /> Administrative Audit Log
            </h2>
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div key={log.id} className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-teal-900">{log.action}</span>
                    <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-0.5 text-slate-700">
                    <strong>{log.actorName}</strong> — {log.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

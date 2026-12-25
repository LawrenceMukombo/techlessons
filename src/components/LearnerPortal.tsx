import React, { useState } from 'react';
import {
  PlayCircle,
  CheckCircle2,
  Award,
  Download,
  Trash2,
  Compass,
  Sparkles,
  Printer,
  ShieldAlert,
  UserPlus,
  BookOpen,
  Lock,
  Flame,
  Trophy,
  Target,
  ChevronDown,
  ChevronRight,
  FolderKanban,
  Package,
  Radio,
  Smartphone,
} from 'lucide-react';
import {
  MASTERY_THRESHOLD_PERCENT,
  type AssignmentRecord,
  type BadgeRecord,
  type CertificateRecord,
  type LearningPathId,
  type LessonItem,
  type LessonProgressRecord,
  type MissedQuestionRecord,
  type ModuleItem,
  type UserProfile,
} from '../../shared/types';
import { apiRequest } from '../lib/api';
import { computeGamificationStats } from '../lib/gamification';
import { SimulationRunner } from './Simulations';
import { ArcadeGames } from './ArcadeGames';
import { MistakeReviewQueue, SkillDiagnosticPanel } from './SkillDiagnosticAndReview';
import { QuestsAndFlashcards } from './QuestsAndFlashcards';
import { EnhancedSimulators } from './EnhancedSimulators';
import { CertificateModal } from './CertificateModal';
import { getModuleGuide } from '../data/moduleGuides';

export type LearnerTab = 'home' | 'paths' | 'practice' | 'achievements' | 'downloads' | 'profile';

interface Props {
  activeTab: LearnerTab;
  user: UserProfile | null;
  isGuest: boolean;
  learningPath: LearningPathId;
  modules: ModuleItem[];
  lessons: LessonItem[];
  progressMap: Record<string, LessonProgressRecord>;
  badges: BadgeRecord[];
  certificates: CertificateRecord[];
  assignments: AssignmentRecord[];
  downloadedIds: Set<string>;
  arcadeBonusXp: number;
  persistedStreak: number;
  missedQuestions: MissedQuestionRecord[];
  onEarnBonusXp: (xp: number, reason: string) => void;
  onResolveMistake: (questionId: string) => Promise<void>;
  onSelectLesson: (lesson: LessonItem) => void;
  onChangePath: (path: LearningPathId) => void;
  onToggleDownload: (lesson: LessonItem) => void;
  onDownloadModule: (moduleId: string) => void;
  onRefreshProgress: () => Promise<void>;
  onNavigateWorkspace?: (target: 'paths' | 'practice' | 'scams' | 'projects' | 'scorm' | 'live') => void;
}

const PATH_CARDS: Array<{
  id: LearningPathId;
  title: string;
  audience: string;
  desc: string;
  spotlight: string;
  priorityModules: string[];
}> = [
  {
    id: 'explore',
    title: 'Explore',
    audience: 'Suggested: Ages 8–11',
    desc: 'Visual guidance, playful analogies, and fun game missions.',
    spotlight: 'Playful missions, visual pictures, and step-by-step basics first — all 12 modules remain open anytime!',
    priorityModules: ['mod-gamified-missions', 'mod-computer-basics', 'mod-keyboard-typing', 'mod-files-folders', 'mod-internet-safety'],
  },
  {
    id: 'build',
    title: 'Build',
    audience: 'Suggested: Ages 12–14',
    desc: 'Practical school examples, lab skills, and everyday confidence.',
    spotlight: 'School lab organization, online safety, essays & slides, and gamified challenges prioritized first.',
    priorityModules: ['mod-files-folders', 'mod-internet-safety', 'mod-docs-presentations', 'mod-gamified-missions', 'mod-keyboard-typing'],
  },
  {
    id: 'apply',
    title: 'Apply',
    audience: 'Suggested: Ages 15–18',
    desc: 'Independent projects, spreadsheets, coding logic & AI literacy.',
    spotlight: 'Spreadsheets, algorithms, AI fact-checking, professional emails, and project slides prioritized first.',
    priorityModules: ['mod-eservices-careers', 'mod-digital-technology', 'mod-spreadsheets-data', 'mod-computational-mobile', 'mod-email-etiquette', 'mod-docs-presentations'],
  },
  {
    id: 'beginner',
    title: 'Beginner',
    audience: 'Suggested: Adult Beginners',
    desc: 'Respectful, self-paced everyday life and workplace digital skills.',
    spotlight: 'Practical device confidence, scam & mobile-money safety, polite email, and everyday budgeting prioritized first.',
    priorityModules: ['mod-mobile-devices-az', 'mod-computer-basics', 'mod-digital-technology', 'mod-internet-safety', 'mod-email-etiquette', 'mod-spreadsheets-data'],
  },
];

export const LearnerPortal: React.FC<Props> = ({
  activeTab,
  user,
  isGuest,
  learningPath,
  modules,
  lessons,
  progressMap,
  badges,
  certificates,
  assignments,
  downloadedIds,
  arcadeBonusXp,
  persistedStreak,
  missedQuestions,
  onEarnBonusXp,
  onResolveMistake,
  onSelectLesson,
  onChangePath,
  onToggleDownload,
  onDownloadModule,
  onRefreshProgress,
  onNavigateWorkspace,
}) => {
  const [selectedModuleId, setSelectedModuleId] = useState<string>('all');
  const [diagOpen, setDiagOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [privacyType, setPrivacyType] = useState<'access' | 'correction' | 'withdrawal' | 'deletion'>('access');
  const [privacyDetails, setPrivacyDetails] = useState('');
  const [incidentCat, setIncidentCat] = useState<'cyberbullying' | 'safety_concern' | 'technical_issue' | 'content_feedback'>('safety_concern');
  const [incidentDesc, setIncidentDesc] = useState('');
  const [certEditId, setCertEditId] = useState<string | null>(null);
  const [certEditName, setCertEditName] = useState('');
  const [feedback, setFeedback] = useState('');
  const [inspectCert, setInspectCert] = useState<CertificateRecord | null>(null);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [collapsedTopics, setCollapsedTopics] = useState<Record<string, boolean>>({});

  const completedCount = Object.values(progressMap).filter((p) => p.completed).length;
  const masteredCount = Object.values(progressMap).filter((p) => p.mastered).length;
  const nextLesson = lessons.find((l) => !progressMap[l.id]?.completed) || lessons[0];
  const { levelInfo, streakDays: fallbackStreak, quests } = computeGamificationStats(
    progressMap,
    badges,
    downloadedIds.size,
    arcadeBonusXp
  );
  const streakDays = persistedStreak > 0 ? persistedStreak : fallbackStreak;

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-900">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* HOME */}
      {activeTab === 'home' && (
        <div className="space-y-6">
          {/* Quick-Launch Platform Hub */}
          <section aria-label="Quick launch tools" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onNavigateWorkspace?.('paths')}
              className="hc-surface group rounded-2xl border border-teal-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-500 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                  <BookOpen className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-extrabold text-teal-800">
                  {modules.length} Modules
                </span>
              </div>
              <div className="mt-2.5 text-sm font-extrabold text-slate-900 group-hover:text-teal-800">
                Course Library ({lessons.length} Lessons)
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600">
                Moodle-style topics, Mobile Devices A–Z, Digital Tech &amp; Careers.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateWorkspace?.('scams')}
              className="hc-surface group rounded-2xl border border-rose-200 bg-white p-4 text-left shadow-sm transition hover:border-rose-500 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-rose-800">
                  Zero Stigma
                </span>
              </div>
              <div className="mt-2.5 text-sm font-extrabold text-slate-900 group-hover:text-rose-800">
                How I Was Scammed &amp; Games
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600">
                Share warnings, play 3 Scam Buster games &amp; call official helplines.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateWorkspace?.('projects')}
              className="hc-surface group rounded-2xl border border-indigo-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-500 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-800">
                  <FolderKanban className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-800">
                  3 Studios
                </span>
              </div>
              <div className="mt-2.5 text-sm font-extrabold text-slate-900 group-hover:text-indigo-800">
                Project Sandbox &amp; Quests
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600">
                Build real Docs, Spreadsheets with Charts &amp; Code Lab projects.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateWorkspace?.('scorm')}
              className="hc-surface group rounded-2xl border border-amber-200 bg-white p-4 text-left shadow-sm transition hover:border-amber-500 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Package className="h-5 w-5" />
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                  <Radio className="h-3 w-3" /> Interactive
                </span>
              </div>
              <div className="mt-2.5 text-sm font-extrabold text-slate-900 group-hover:text-amber-900">
                SCORM 1.2/2004 Courses
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600">
                Launch imported SCORM courses with automatic CMI score tracking.
              </p>
            </button>
          </section>

          {/* Compact Path & Diagnostic Bar */}
          <div className="hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 px-5 py-3.5">
            <div className="flex items-center gap-2.5 text-xs">
              <Smartphone className="h-5 w-5 shrink-0 text-teal-700" />
              <div>
                <span className="font-extrabold text-teal-950">
                  {isGuest ? 'Offline Classroom Guest Mode' : `Active Path: ${learningPath.toUpperCase()}`}
                </span>
                <span className="ml-2 text-teal-900">
                  All {modules.length} modules ({lessons.length} lessons) are unlocked and ready offline!
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDiagOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Compass className="h-3.5 w-3.5" /> Quick Starting Check
            </button>
          </div>

          {diagOpen && (
            <SkillDiagnosticPanel
              onClose={() => setDiagOpen(false)}
              onApplyRecommendation={(path, recMod, summary) => {
                onChangePath(path);
                setSelectedModuleId(recMod);
                setDiagOpen(false);
                setFeedback(summary);
              }}
            />
          )}

          {/* Spaced-Repetition Mistake Review Queue */}
          <MistakeReviewQueue missed={missedQuestions} onResolveQuestion={onResolveMistake} />

          {/* Gamified Level, XP & Streak Banner (Personal Growth — No Public Leaderboards) */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="hc-surface rounded-2xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-slate-950 shadow-sm">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Level {levelInfo.level} • {levelInfo.title}
                    </div>
                    <div className="text-xl font-extrabold text-slate-900">{levelInfo.xp} XP</div>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-900">
                  <Flame className="h-4 w-4 text-orange-600" /> {streakDays} Day{streakDays === 1 ? '' : 's'} Active
                </div>
              </div>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Progress to Level {levelInfo.level + 1}</span>
                  <span>
                    {levelInfo.xp} / {levelInfo.nextLevelXp} XP ({levelInfo.progressPercent}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-amber-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-600 to-amber-500 transition-all duration-500"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                <Target className="h-4 w-4" /> Personal Daily Quests
              </div>
              <div className="space-y-2">
                {quests.map((q) => (
                  <div
                    key={q.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                      q.done ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold">
                        {q.done ? '✓ ' : '○ '}
                        {q.title}
                      </div>
                      <div className="text-[11px] opacity-80">{q.description}</div>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                      +{q.xpReward} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Progress Summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Lessons Completed</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {completedCount} <span className="text-sm font-normal text-slate-500">/ {lessons.length}</span>
              </div>
            </div>
            <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Lessons Mastered (80%+ & Sim)</div>
              <div className="mt-1 text-2xl font-extrabold text-teal-800">
                {masteredCount} <span className="text-sm font-normal text-slate-500">/ {lessons.length}</span>
              </div>
            </div>
            <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">Saved Offline</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-700">{downloadedIds.size} lessons</div>
            </div>
          </div>

          {/* Recommended Next Lesson */}
          {nextLesson && (
            <div className="hc-surface rounded-2xl border-2 border-teal-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                    <Sparkles className="h-3.5 w-3.5" /> Recommended Next Lesson
                  </span>
                  <h2 className="mt-2 text-xl font-extrabold text-slate-900">{nextLesson.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{nextLesson.summary}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {nextLesson.moduleTitle} • {nextLesson.durationMinutes} min • {nextLesson.version}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectLesson(nextLesson)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
                >
                  <PlayCircle className="h-5 w-5" /> Start Lesson
                </button>
              </div>
            </div>
          )}

          {/* Teacher Assignments */}
          {assignments.length > 0 && (
            <div className="hc-surface rounded-2xl border border-amber-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-base font-bold text-slate-900">Class Assignments</h2>
              <div className="space-y-2">
                {assignments.map((a) => {
                  const targetLesson = lessons.find((l) => l.id === a.lessonId);
                  return (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{a.lessonTitle}</div>
                        <div className="text-xs text-slate-600">
                          {a.className} {a.dueDate ? `• Due ${a.dueDate}` : ''}
                        </div>
                        {a.instructions && <p className="mt-0.5 text-xs text-slate-700">{a.instructions}</p>}
                      </div>
                      {targetLesson && (
                        <button
                          type="button"
                          onClick={() => onSelectLesson(targetLesson)}
                          className="rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                        >
                          Open Lesson
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* LEARNING PATHS & CURRICULUM */}
      {activeTab === 'paths' && (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PATH_CARDS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onChangePath(p.id)}
                aria-pressed={learningPath === p.id}
                className={`hc-surface rounded-2xl border-2 p-4 text-left transition ${
                  learningPath === p.id
                    ? 'border-teal-600 bg-teal-50 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900">{p.title}</span>
                  {learningPath === p.id && (
                    <span className="rounded-full bg-teal-700 px-2 py-0.5 text-[10px] font-bold text-white">Active</span>
                  )}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-teal-800">{p.audience}</div>
                <p className="mt-1.5 text-xs text-slate-600">{p.desc}</p>
              </button>
            ))}
          </div>

          {/* Active Path Spotlight Banner */}
          {(() => {
            const activePathMeta = PATH_CARDS.find((p) => p.id === learningPath) || PATH_CARDS[1];
            const firstPriorityMod = activePathMeta.priorityModules[0];
            const starterLesson = lessons.find((l) => l.moduleId === firstPriorityMod) || lessons[0];
            return (
              <div className="hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-5 py-3.5">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-900">
                    Active Path: {activePathMeta.title} ({activePathMeta.audience})
                  </div>
                  <p className="mt-0.5 text-xs text-indigo-950">{activePathMeta.spotlight}</p>
                </div>
                {starterLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(starterLesson)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-800"
                  >
                    <PlayCircle className="h-4 w-4" /> Start Top {activePathMeta.title} Lesson
                  </button>
                )}
              </div>
            );
          })()}

          {/* Module Tabs */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedModuleId('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                selectedModuleId === 'all' ? 'bg-teal-700 text-white' : 'bg-white border border-slate-300 text-slate-700'
              }`}
            >
              All {modules.length} Modules ({lessons.length})
            </button>
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModuleId(m.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  selectedModuleId === m.id ? 'bg-teal-700 text-white' : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                {m.title} ({m.lessonCount ?? 0})
              </button>
            ))}
          </div>

          {/* Moodle-Style Expand All / Collapse All Topic Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-600">
              Course Topics ({modules.length} modules • {lessons.length} activities)
            </span>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setCollapsedTopics({})}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100"
              >
                Expand All Topics
              </button>
              <button
                type="button"
                onClick={() => {
                  const next: Record<string, boolean> = {};
                  for (const m of modules) next[m.id] = true;
                  setCollapsedTopics(next);
                }}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Modules & Lessons Cards (Moodle 4.x Collapsible Course Topics) */}
          {(() => {
            const activePathMeta = PATH_CARDS.find((p) => p.id === learningPath) || PATH_CARDS[1];
            const priorityRank = (modId: string) => {
              const i = activePathMeta.priorityModules.indexOf(modId);
              return i === -1 ? 99 : i;
            };
            const orderedModules = [...modules]
              .filter((m) => selectedModuleId === 'all' || m.id === selectedModuleId)
              .sort((a, b) => priorityRank(a.id) - priorityRank(b.id) || a.sortOrder - b.sortOrder);

            return orderedModules.map((mod) => {
              const isPriority = activePathMeta.priorityModules.slice(0, 3).includes(mod.id);
              const modLessons = lessons.filter((l) => l.moduleId === mod.id);
              const modDoneCount = modLessons.filter((l) => progressMap[l.id]?.completed).length;
              const modTotalMins = modLessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0);
              const modPct = modLessons.length ? Math.round((modDoneCount / modLessons.length) * 100) : 0;
              const isCollapsed = Boolean(collapsedTopics[mod.id]);
              const guide = getModuleGuide(mod.id);
              return (
                <section key={mod.id} className="hc-surface overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="grid items-center gap-4 border-b border-slate-200 bg-slate-50/70 p-5 md:grid-cols-12">
                    <div className="md:col-span-4">
                      <img
                        src={`/media/${mod.id}.jpg`}
                        alt={`Illustration for ${mod.title}`}
                        className="h-36 w-full rounded-xl border border-slate-200 object-cover shadow-sm"
                      />
                    </div>
                    <div className="flex flex-wrap items-start justify-between gap-3 md:col-span-8">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCollapsedTopics((prev) => ({ ...prev, [mod.id]: !isCollapsed }))}
                            aria-expanded={!isCollapsed}
                            className="inline-flex items-center gap-1.5 text-left text-lg font-extrabold text-slate-900 hover:text-teal-800"
                          >
                            {isCollapsed ? (
                              <ChevronRight className="h-5 w-5 shrink-0 text-teal-700" />
                            ) : (
                              <ChevronDown className="h-5 w-5 shrink-0 text-teal-700" />
                            )}
                            <span>{mod.title}</span>
                          </button>
                          <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-900">
                            {guide.level}
                          </span>
                          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            {modLessons.length} lessons • ~{modTotalMins} min
                          </span>
                          {isPriority && (
                            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900">
                              ★ Top Pick for {activePathMeta.title}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{mod.description}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {guide.keyTools.map((tool) => (
                            <span
                              key={tool}
                              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                        {/* Moodle Topic Progress Bar */}
                        <div className="mt-2.5 flex items-center gap-2.5 text-[11px] font-bold text-slate-600">
                          <div className="h-2 max-w-[200px] flex-1 overflow-hidden rounded-full bg-slate-200">
                            <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${modPct}%` }} />
                          </div>
                          <span>
                            {modDoneCount}/{modLessons.length} activities done ({modPct}%)
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDownloadModule(mod.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-teal-50 hover:text-teal-900"
                      >
                        <Download className="h-3.5 w-3.5" /> Save Module Offline
                      </button>
                    </div>
                  </div>
                  {!isCollapsed && (
                  <div className="p-5 space-y-4">
                    {/* Expanded Module Guide & Syllabus Information */}
                    <details className="group rounded-xl border border-teal-200/80 bg-teal-50/40 px-4 py-3 text-xs">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-extrabold text-teal-950">
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-teal-700" />
                          Module Overview: What You’ll Master &amp; Real-World Uses
                        </span>
                        <span className="text-[11px] font-semibold text-teal-700 group-open:hidden">Show Details ▾</span>
                        <span className="hidden text-[11px] font-semibold text-teal-700 group-open:inline">Hide Details ▴</span>
                      </summary>
                      <div className="mt-3 grid gap-3 border-t border-teal-200/70 pt-3 md:grid-cols-2">
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
                            What You Will Master
                          </div>
                          <ul className="space-y-1 text-slate-700">
                            {guide.outcomes.map((o, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span>{o}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                              Real-World Applications
                            </div>
                            <ul className="mt-1 space-y-1 text-slate-700">
                              {guide.realWorldUses.map((u, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                                  <span>{u}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <p className="rounded-lg bg-white/80 px-2.5 py-1.5 text-[11px] text-slate-600 border border-slate-200">
                            <strong>Best for:</strong> {guide.whoIsItFor}
                          </p>
                        </div>
                      </div>
                    </details>

                  <div className="grid gap-3 md:grid-cols-2">
                    {modLessons.map((lesson, idx) => {
                      const prog = progressMap[lesson.id];
                      const isSaved = downloadedIds.has(lesson.id);
                      const pathSnippet = lesson.content.pathExamples?.[learningPath];
                      return (
                        <div
                          key={lesson.id}
                          className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-teal-400"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-slate-700">Activity {idx + 1}</span>
                                <span className="text-slate-500">{lesson.durationMinutes} min</span>
                                {isSaved && (
                                  <span className="rounded-full bg-teal-100 px-2 py-0.5 text-teal-900">Offline</span>
                                )}
                              </div>
                              {/* Moodle Activity Completion Pill */}
                              {prog?.mastered ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-900">
                                  <Award className="h-3 w-3" /> Done • Mastered ({prog.bestScore}%)
                                </span>
                              ) : prog?.completed ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-100 px-2.5 py-0.5 text-teal-900">
                                  <CheckCircle2 className="h-3 w-3" /> Done ({prog.bestScore}%)
                                </span>
                              ) : (
                                <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-slate-600">
                                  To do: Lab &amp; Quiz
                                </span>
                              )}
                            </div>
                            <h3 className="mt-2 text-sm font-bold text-slate-900">{lesson.title}</h3>
                            <p className="mt-1 text-xs text-slate-600">{lesson.summary}</p>
                            {pathSnippet && (
                              <p className="mt-2 rounded-lg bg-indigo-50/70 px-2.5 py-1.5 text-[11px] text-indigo-950">
                                <strong>{activePathMeta.title} tip:</strong> {pathSnippet}
                              </p>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => onSelectLesson(lesson)}
                              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                            >
                              <BookOpen className="h-3.5 w-3.5" /> {prog?.completed ? 'Review / Retry' : 'Start Activity'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleDownload(lesson)}
                              className="text-xs font-semibold text-slate-600 hover:text-teal-800"
                            >
                              {isSaved ? 'Remove Offline' : 'Save Offline'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  </div>
                  )}
                </section>
              );
            });
          })()}
        </div>
      )}

      {/* PRACTICE ZONE & INTERACTIVE ARCADE */}
      {activeTab === 'practice' && (
        <div className="space-y-6">
          <div className="hc-surface rounded-2xl border border-teal-200 bg-gradient-to-r from-indigo-700 to-teal-700 p-5 text-white shadow-sm">
            <h2 className="text-lg font-extrabold">Interactive ICT Arcade, Daily Quests & Flashcards</h2>
            <p className="text-xs text-indigo-100">
              Complete daily quests, review spaced-repetition memory cards, play mini-games for XP, or practice calmly at your own pace!
            </p>
          </div>
          <QuestsAndFlashcards isGuest={isGuest} onXpEarned={onEarnBonusXp} />
          <EnhancedSimulators onEarnBonusXp={onEarnBonusXp} />
          <ArcadeGames onEarnBonusXp={onEarnBonusXp} />
          <SimulationRunner
            config={{
              type: 'typing-practice',
              title: 'Free Typing Warm-Up',
              instructions: 'Practice calm, accurate typing at your own speed.',
              touchAlternativeNote: 'Works with physical or on-screen keyboards.',
              data: { promptText: 'Practice makes digital skills feel natural and calm.', targetAccuracy: 80, showOnScreenKeys: false },
            }}
            completed={false}
            onComplete={() => setFeedback('Awesome typing warm-up!')}
          />
          <SimulationRunner
            config={{
              type: 'password-lab',
              title: 'Passphrase Strength Sandbox',
              instructions: 'Experiment with making long, memorable passphrases (never enter your real password).',
              touchAlternativeNote: 'Tap the example buttons or type a practice phrase.',
              data: { sampleWeak: 'lusaka2026', sampleStrong: 'Zambezi!Mango74Cloud' },
            }}
            completed={false}
            onComplete={() => setFeedback('Great strong passphrase pattern!')}
          />
        </div>
      )}

      {/* ACHIEVEMENTS & CERTIFICATES */}
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Your Badges &amp; Digital Skills Portfolio</h2>
                <p className="text-xs text-slate-600">
                  Transparent Mastery Rule: Complete the hands-on simulation AND score {MASTERY_THRESHOLD_PERCENT}%+ on a lesson quiz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-900 hover:bg-teal-100"
              >
                <Printer className="h-4 w-4" /> Print Skills Portfolio
              </button>
            </div>
            {badges.length === 0 ? (
              <p className="text-sm text-slate-500">Complete your first lesson to earn your First Digital Step badge!</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {badges.map((b) => (
                  <div key={b.id} className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-center gap-2 font-bold text-amber-950">
                      <Award className="h-5 w-5 text-amber-600" /> {b.title}
                    </div>
                    <p className="mt-1 text-xs text-amber-900">{b.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">Course Certificates</h2>
            <p className="text-xs text-slate-600">
              Published Criteria: Earn your <strong>Core Digital Skills Certificate</strong> after completing 25 lessons with at least 70% average best score, and the <strong>Complete Digital Technology Mastery Certificate</strong> upon completing all {lessons.length} lessons.
            </p>
            {certificates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
                Keep going! You have completed <strong>{completedCount}</strong> of <strong>{lessons.length}</strong> lessons. Your certificate will unlock automatically once criteria are met.
              </div>
            ) : (
              certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="rounded-2xl border-4 border-double border-teal-700 bg-gradient-to-br from-white to-teal-50 p-6 text-center shadow-md"
                >
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-teal-800">
                    <span>DigiSpark</span>
                    {cert.schoolName && (
                      <span className="rounded bg-teal-100 px-2 py-0.5">
                        {cert.schoolLogoText ? `[${cert.schoolLogoText}] ` : ''}
                        {cert.schoolName}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-2xl font-extrabold text-slate-900">Certificate of Achievement</h3>
                  <p className="mt-2 text-sm text-slate-600">Awarded to</p>
                  <p className="mt-1 text-2xl font-black text-teal-900">{cert.displayName}</p>
                  <p className="mt-2 text-sm text-slate-700">
                    for completing <strong>{cert.courseTitle}</strong> with an average score of <strong>{cert.averageMastery}%</strong>
                  </p>
                  <p className="mt-3 font-mono text-xs text-slate-500">
                    Certificate ID: {cert.certificateCode} • Issued {new Date(cert.issuedAt).toLocaleDateString()}
                  </p>
                  {cert.revoked && (
                    <p className="mt-2 rounded bg-rose-100 p-2 text-xs font-bold text-rose-900">
                      REVOKED: {cert.revokedReason}
                    </p>
                  )}

                  <div className="no-print mt-4 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectCert(cert)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
                    >
                      <Award className="h-4 w-4" /> Open QR Certificate & Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                    >
                      <Printer className="h-4 w-4" /> Print / Save PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCertEditId(cert.id);
                        setCertEditName(cert.displayName);
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      Correct Name
                    </button>
                  </div>

                  {certEditId === cert.id && (
                    <div className="no-print mt-3 flex justify-center gap-2">
                      <input
                        type="text"
                        value={certEditName}
                        onChange={(e) => setCertEditName(e.target.value)}
                        className="rounded border border-slate-300 bg-white px-3 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/certificates/${cert.id}/name`, {
                            method: 'PATCH',
                            body: JSON.stringify({ displayName: certEditName }),
                          });
                          setCertEditId(null);
                          setFeedback('Certificate display name updated.');
                          await onRefreshProgress();
                        }}
                        className="rounded bg-teal-700 px-3 py-1 text-xs font-bold text-white"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* DOWNLOADS (OFFLINE LESSON PACKS) */}
      {activeTab === 'downloads' && (
        <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Offline Lesson Packs (Saved on This Device)</h2>
            <p className="text-xs text-slate-600">
              Download lessons before connectivity drops. Completed offline quizzes queue safely and synchronize automatically when you reconnect.
            </p>
          </div>
          {downloadedIds.size === 0 ? (
            <p className="text-sm text-slate-500">
              No lessons saved offline yet. Visit Learning Paths and click "Save Module Offline" or "Save Offline" on any lesson.
            </p>
          ) : (
            <div className="space-y-2">
              {lessons
                .filter((l) => downloadedIds.has(l.id))
                .map((l) => (
                  <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{l.title}</div>
                      <div className="text-xs text-slate-500">
                        {l.moduleTitle} • {l.version}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectLesson(l)}
                        className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Open Offline
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleDownload(l)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* PROFILE, CLASS JOIN, PRIVACY & SAFETY REPORTING */}
      {activeTab === 'profile' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {!isGuest && user && (
            <div className="hc-surface rounded-2xl border border-teal-200 bg-white p-6 shadow-sm space-y-3 lg:col-span-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Lock className="h-5 w-5 text-teal-700" /> Account Security — Change Password
              </h2>
              <p className="text-xs text-slate-600">
                Keep your DigiSpark account secure by updating default or older passwords to a strong passphrase (8+ characters).
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const res = await apiRequest('/api/auth/change-password', {
                      method: 'POST',
                      body: JSON.stringify({ currentPassword: currentPwd, newPassword: newPwd }),
                    });
                    setCurrentPwd('');
                    setNewPwd('');
                    setFeedback(res.message);
                  } catch (err) {
                    setFeedback(err instanceof Error ? err.message : 'Unable to update password.');
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="password"
                  required
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  placeholder="Current password"
                  className="min-w-[180px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="New strong password (8+ chars)"
                  className="min-w-[200px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <UserPlus className="h-5 w-5 text-teal-700" /> Join a Teacher’s Class
            </h2>
            {isGuest ? (
              <p className="text-xs text-slate-600">Sign in to a personal account to join a teacher’s class with a class code.</p>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const res = await apiRequest('/api/classes/join', {
                      method: 'POST',
                      body: JSON.stringify({ classCode: joinCode }),
                    });
                    setJoinCode('');
                    setFeedback(res.message);
                    await onRefreshProgress();
                  } catch (err) {
                    setFeedback(err instanceof Error ? err.message : 'Could not join class.');
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Enter class code (e.g. ZM7ICT)"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
                />
                <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800">
                  Join Class
                </button>
              </form>
            )}
            <p className="text-[11px] text-slate-500">
              Joining a class keeps all your existing lesson progress and never duplicates your account.
            </p>
          </div>

          <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ShieldAlert className="h-5 w-5 text-rose-700" /> Safety & Help Incident Report
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await apiRequest('/api/incidents', {
                  method: 'POST',
                  body: JSON.stringify({ category: incidentCat, description: incidentDesc }),
                });
                setIncidentDesc('');
                setFeedback(res.message);
              }}
              className="space-y-3"
            >
              <select
                value={incidentCat}
                onChange={(e) => setIncidentCat(e.target.value as typeof incidentCat)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="safety_concern">Online Safety Concern</option>
                <option value="cyberbullying">Cyberbullying / Unkind Behavior</option>
                <option value="technical_issue">Technical Issue</option>
                <option value="content_feedback">Lesson Feedback</option>
              </select>
              <textarea
                rows={3}
                required
                value={incidentDesc}
                onChange={(e) => setIncidentDesc(e.target.value)}
                placeholder="Tell us what happened so a trusted administrator or teacher can help..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800">
                Submit Report
              </button>
            </form>
          </div>

          {!isGuest && (
            <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 lg:col-span-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Lock className="h-5 w-5 text-teal-700" /> Privacy & Consent Rights Request
              </h2>
              <p className="text-xs text-slate-600">
                Guardians and adult learners can submit a formal request to withdraw consent, access stored records, correct details, or request account deletion.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await apiRequest('/api/privacy/requests', {
                    method: 'POST',
                    body: JSON.stringify({ requestType: privacyType, details: privacyDetails }),
                  });
                  setPrivacyDetails('');
                  setFeedback(res.message);
                }}
                className="flex flex-wrap gap-3"
              >
                <select
                  value={privacyType}
                  onChange={(e) => setPrivacyType(e.target.value as typeof privacyType)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="access">Access My Data</option>
                  <option value="correction">Correct Personal Details</option>
                  <option value="withdrawal">Withdraw Consent</option>
                  <option value="deletion">Request Account Deletion</option>
                </select>
                <input
                  type="text"
                  value={privacyDetails}
                  onChange={(e) => setPrivacyDetails(e.target.value)}
                  placeholder="Optional details for the administrator..."
                  className="min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-900">
                  Submit Privacy Request
                </button>
              </form>
            </div>
          )}
        </div>
      )}
      <CertificateModal certificate={inspectCert} onClose={() => setInspectCert(null)} />
    </div>
  );
};

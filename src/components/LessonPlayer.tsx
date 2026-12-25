import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  Flag,
  HelpCircle,
  RotateCcw,
  Volume2,
  VolumeX,
  Award,
  Clock,
  ListTree,
  ChevronDown,
  ChevronRight,
  Layers,
  BookOpen,
} from 'lucide-react';
import {
  MASTERY_THRESHOLD_PERCENT,
  type AppLocale,
  type LearningPathId,
  type LessonItem,
  type LessonProgressRecord,
  type ModuleItem,
} from '../../shared/types';
import { SimulationRunner } from './Simulations';
import { MediaShowcase } from './MediaShowcase';
import { RichText } from './RichText';
import { StudyCoachDrawer } from './StudyCoachDrawer';
import { getModuleDeepDive } from '../lib/moduleDeepDives';
import { isSpeechSupported, speakText, stopSpeaking } from '../lib/speech';
import { playCelebrationChime } from '../lib/gamification';

interface Props {
  lesson: LessonItem;
  modules?: ModuleItem[];
  lessons?: LessonItem[];
  progressMap?: Record<string, LessonProgressRecord>;
  learningPath: LearningPathId;
  progress?: LessonProgressRecord;
  isDownloaded: boolean;
  narrationEnabled: boolean;
  isGuest: boolean;
  locale?: AppLocale;
  isBookmarked?: boolean;
  initialNote?: string;
  onToggleBookmark?: () => void;
  onSaveNote?: (content: string) => Promise<void>;
  onSelectLesson?: (lesson: LessonItem) => void;
  onBack: () => void;
  onPrevLesson?: () => void;
  onNextLesson?: () => void;
  onToggleDownload: (lesson: LessonItem) => void;
  onSubmitProgress: (payload: {
    lessonId: string;
    scorePercent: number;
    answers: Record<string, number>;
    simulationCompleted: boolean;
    timeSpentSeconds: number;
  }) => Promise<void>;
  onFlagHelp: (lessonId: string, note: string) => Promise<void>;
}

export const LessonPlayer: React.FC<Props> = ({
  lesson,
  modules = [],
  lessons = [],
  progressMap = {},
  learningPath,
  progress,
  isDownloaded,
  narrationEnabled,
  isGuest,
  locale = 'en',
  isBookmarked = false,
  initialNote = '',
  onToggleBookmark,
  onSaveNote,
  onSelectLesson,
  onBack,
  onPrevLesson,
  onNextLesson,
  onToggleDownload,
  onSubmitProgress,
  onFlagHelp,
}) => {
  const [courseIndexOpen, setCourseIndexOpen] = useState(true);
  const [expandedIndexModules, setExpandedIndexModules] = useState<Record<string, boolean>>({});
  const [presentationMode, setPresentationMode] = useState<'full' | 'focused'>('full');
  const [focusedStep, setFocusedStep] = useState<number>(0);
  const [simCompleted, setSimCompleted] = useState(Boolean(progress?.simulationCompleted));
  const [mediaExplored, setMediaExplored] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [showSample, setShowSample] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizHintsOpen, setQuizHintsOpen] = useState<Record<string, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpNote, setHelpNote] = useState('');
  const [helpSent, setHelpSent] = useState(false);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    setSimCompleted(Boolean(progress?.simulationCompleted));
    setMediaExplored(false);
    setCheckedItems({});
    setShowSample(false);
    setShowHints(false);
    setQuizAnswers({});
    setQuizHintsOpen({});
    setQuizSubmitted(false);
    setLastScore(null);
    setHelpOpen(false);
    setHelpNote('');
    setHelpSent(false);
    setFocusedStep(0);
    setExpandedIndexModules((prev) => ({ ...prev, [lesson.moduleId]: true }));
    startedAtRef.current = Date.now();
    stopSpeaking();
    setSpeaking(false);
    return () => stopSpeaking();
  }, [lesson.id, lesson.moduleId]);

  const moduleLessons = useMemo(
    () => lessons.filter((l) => l.moduleId === lesson.moduleId),
    [lessons, lesson.moduleId]
  );
  const moduleCompletedCount = useMemo(
    () => moduleLessons.filter((l) => progressMap[l.id]?.completed).length,
    [moduleLessons, progressMap]
  );
  const overallCompletedCount = useMemo(
    () => lessons.filter((l) => progressMap[l.id]?.completed).length,
    [lessons, progressMap]
  );

  const handleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      const text = `${lesson.title}. Objective: ${lesson.content.objective}. ${
        lesson.content.narrationScript || lesson.content.explanation.join(' ')
      }`;
      speakText(text, undefined, () => setSpeaking(false));
      setSpeaking(true);
    }
  };

  const handleQuizSubmit = async () => {
    const total = lesson.content.quiz.length;
    let correct = 0;
    for (const q of lesson.content.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    }
    const scorePercent = Math.round((correct / Math.max(1, total)) * 100);
    setLastScore(scorePercent);
    setQuizSubmitted(true);
    const timeSpentSeconds = Math.max(10, Math.round((Date.now() - startedAtRef.current) / 1000));
    setSaving(true);
    try {
      await onSubmitProgress({
        lessonId: lesson.id,
        scorePercent,
        answers: quizAnswers,
        simulationCompleted: simCompleted,
        timeSpentSeconds,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRetryQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setLastScore(null);
  };

  const pathLabelMap: Record<LearningPathId, string> = {
    explore: 'Explore (Ages 8–11)',
    build: 'Build (Ages 12–14)',
    apply: 'Apply (Ages 15–18)',
    beginner: 'Beginner (Adult)',
  };

  const masteredNow =
    (lastScore !== null && lastScore >= MASTERY_THRESHOLD_PERCENT && simCompleted) || Boolean(progress?.mastered);

  const moodleSteps = [
    { id: 0, label: '1. Walkthrough', done: mediaExplored },
    { id: 1, label: '2. Concept', done: true },
    { id: 2, label: '3. Hands-On Lab', done: simCompleted },
    { id: 3, label: '4. Practice', done: Object.values(checkedItems).some(Boolean) },
    { id: 4, label: '5. Quiz & Recap', done: quizSubmitted || Boolean(progress?.completed) },
  ];

  const showBlock = (stepIndex: number) => presentationMode === 'full' || focusedStep === stepIndex;

  return (
    <div className="space-y-4 pb-12">
      {/* Moodle-Style Breadcrumb Trail & Course Progress */}
      <nav aria-label="Course breadcrumb" className="no-print flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={onBack} className="font-semibold text-teal-700 hover:underline">
            DigiSpark Courses
          </button>
          <span>/</span>
          <span className="font-semibold text-slate-700">{lesson.moduleTitle || 'Module'}</span>
          <span>/</span>
          <span className="font-bold text-slate-900">{lesson.title}</span>
        </div>
        {moduleLessons.length > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 font-bold text-teal-900">
            <span>
              Topic Progress: {moduleCompletedCount}/{moduleLessons.length} done (
              {Math.round((moduleCompletedCount / moduleLessons.length) * 100)}%)
            </span>
          </div>
        )}
      </nav>

      {/* Top Action Bar with Moodle Course Index Toggle & Focused/Full View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" /> Course Home
          </button>

          {modules.length > 0 && onSelectLesson && (
            <button
              type="button"
              onClick={() => setCourseIndexOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                courseIndexOpen
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-900'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ListTree className="h-4 w-4" /> Course Index
            </button>
          )}

          <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPresentationMode('full')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-bold ${
                presentationMode === 'full' ? 'bg-teal-700 text-white' : 'text-slate-700'
              }`}
            >
              <Layers className="h-3.5 w-3.5" /> Full Page
            </button>
            <button
              type="button"
              onClick={() => setPresentationMode('focused')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-bold ${
                presentationMode === 'focused' ? 'bg-teal-700 text-white' : 'text-slate-700'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> Step-by-Step
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={handleSpeak}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                speaking || narrationEnabled
                  ? 'border-teal-600 bg-teal-50 text-teal-900'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {speaking ? 'Stop Narration' : 'Listen to Lesson'}
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleDownload(lesson)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
              isDownloaded
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Download className="h-4 w-4" />
            {isDownloaded ? 'Saved Offline' : 'Save Offline'}
          </button>

          {!isGuest && (
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <Flag className="h-3.5 w-3.5" /> Flag for Teacher Help
            </button>
          )}
        </div>
      </div>

      {/* Optional Flag for Teacher Help Drawer */}
      {helpOpen && (
        <div className="hc-surface rounded-xl border border-amber-300 bg-amber-50 p-4">
          <h3 className="text-sm font-bold text-amber-950">Need a hand from your teacher?</h3>
          <p className="text-xs text-amber-900">
            Let your teacher know which part felt tricky. There is zero penalty for asking!
          </p>
          {helpSent ? (
            <p className="mt-2 text-xs font-bold text-emerald-800">✓ Flagged for teacher review.</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                type="text"
                value={helpNote}
                onChange={(e) => setHelpNote(e.target.value)}
                placeholder="Optional note (e.g. Question 2 confused me)"
                className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  await onFlagHelp(lesson.id, helpNote);
                  setHelpSent(true);
                }}
                className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-800"
              >
                Send Flag
              </button>
            </div>
          )}
        </div>
      )}

      {/* Moodle 4.x Two-Column Layout: Collapsible Course Index Drawer + Active Lesson Stage */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {courseIndexOpen && modules.length > 0 && onSelectLesson && (
          <aside
            aria-label="Moodle-style course index"
            className="no-print hc-surface rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-4 xl:col-span-3 lg:sticky lg:top-4 max-h-[82vh] overflow-y-auto space-y-3"
          >
            <div className="border-b border-slate-200 pb-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Course Index</span>
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                  {overallCompletedCount}/{lessons.length}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all"
                  style={{ width: `${lessons.length ? Math.round((overallCompletedCount / lessons.length) * 100) : 0}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              {modules.map((m) => {
                const modItems = lessons.filter((l) => l.moduleId === m.id);
                const isExpanded = expandedIndexModules[m.id] ?? m.id === lesson.moduleId;
                const modDone = modItems.filter((l) => progressMap[l.id]?.completed).length;
                return (
                  <div key={m.id} className="rounded-xl border border-slate-100 bg-slate-50/60">
                    <button
                      type="button"
                      onClick={() => setExpandedIndexModules((prev) => ({ ...prev, [m.id]: !isExpanded }))}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs font-extrabold text-slate-800 hover:text-teal-800"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {isExpanded ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                        <span className="truncate">{m.title}</span>
                      </span>
                      <span className="shrink-0 text-[10px] font-bold text-slate-500">
                        {modDone}/{modItems.length}
                      </span>
                    </button>
                    {isExpanded && (
                      <div className="space-y-0.5 px-2 pb-2">
                        {modItems.map((item) => {
                          const p = progressMap[item.id];
                          const isCurrent = item.id === lesson.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectLesson(item)}
                              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition ${
                                isCurrent
                                  ? 'bg-teal-700 font-bold text-white shadow-xs'
                                  : 'text-slate-700 hover:bg-teal-50 hover:text-teal-900'
                              }`}
                            >
                              {p?.mastered ? (
                                <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${isCurrent ? 'text-amber-300' : 'text-emerald-600'}`} />
                              ) : p?.completed ? (
                                <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${isCurrent ? 'text-teal-200' : 'text-teal-600'}`} />
                              ) : (
                                <Circle className={`h-3.5 w-3.5 shrink-0 ${isCurrent ? 'text-white/60' : 'text-slate-300'}`} />
                              )}
                              <span className="truncate">{item.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        <div className={`space-y-6 min-w-0 ${courseIndexOpen && modules.length > 0 && onSelectLesson ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'}`}>
      {/* 1. Header & Objective */}
      <header className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-teal-800">
          <span className="rounded-full bg-teal-100 px-2.5 py-0.5">{lesson.moduleTitle || 'ICT Module'}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
            <Clock className="h-3.5 w-3.5" /> {lesson.durationMinutes} min
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">{lesson.version}</span>
          {masteredNow && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-900">
              <Award className="h-3.5 w-3.5" /> Mastered
            </span>
          )}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{lesson.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{lesson.summary}</p>
        <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 p-4">
          <div className="text-xs font-bold uppercase tracking-wide text-teal-900">Objective</div>
          <p className="mt-1 text-sm font-medium text-teal-950">{lesson.content.objective}</p>
        </div>

        {/* Moodle Activity Completion Stepper Bar */}
        <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
          {moodleSteps.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setPresentationMode('focused');
                setFocusedStep(st.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-bold transition ${
                presentationMode === 'focused' && focusedStep === st.id
                  ? 'border-indigo-600 bg-indigo-700 text-white'
                  : st.done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{st.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                  presentationMode === 'focused' && focusedStep === st.id
                    ? 'bg-white/20 text-white'
                    : st.done
                      ? 'bg-emerald-200 text-emerald-950'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {st.done ? 'Done' : 'To do'}
              </span>
            </button>
          ))}
        </div>
      </header>

      {/* Interactive Picture & Video Walkthrough */}
      {showBlock(0) && (
      <MediaShowcase
        lesson={lesson}
        learningPath={learningPath}
        onMediaExplored={() => {
          if (!mediaExplored) {
            setMediaExplored(true);
            playCelebrationChime('step');
          }
        }}
      />
      )}

      {/* 2. Rich Explanation + Deep Dive + Path Example */}
      {showBlock(1) && (() => {
        const deepDive = getModuleDeepDive(lesson.moduleId);
        return (
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">In-Depth Explanation</h2>
            <p className="text-xs text-slate-500">Core concepts, how it works under the hood, key terminology &amp; common pitfalls to avoid.</p>
          </div>
          {lesson.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {lesson.skills.map((sk) => (
                <span key={sk} className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">
                  {sk}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Core Lesson Explanation */}
        <div className="space-y-3 text-sm leading-relaxed text-slate-800">
          {lesson.content.explanation.map((para, i) => (
            <p key={i}>
              <RichText text={para} />
            </p>
          ))}
        </div>

        {/* How It Works — Deepening Understanding */}
        <div className="rounded-xl border border-teal-200/80 bg-teal-50/45 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-950">
            <BookOpen className="h-4 w-4 text-teal-700" /> Deep Dive: How It Works &amp; Why It Matters
          </div>
          <div className="space-y-2 text-sm leading-relaxed text-slate-800">
            {deepDive.howItWorks.map((para, idx) => (
              <p key={idx}>
                <RichText text={para} />
              </p>
            ))}
          </div>
        </div>

        {/* Key Terminology Glossary */}
        <div className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Key Concepts &amp; Terminology</h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {deepDive.keyTerms.map((item) => (
              <div key={item.term} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                <div className="text-xs font-extrabold text-teal-900">{item.term}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{item.meaning}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Common Mistakes vs. Smart Practice */}
        <div className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">Common Mistakes &amp; Smart Habits</h3>
          <div className="space-y-2">
            {deepDive.commonMistakes.map((item, idx) => (
              <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs sm:grid-cols-2">
                <div className="rounded-lg bg-rose-50/80 px-3 py-2 text-rose-950">
                  <span className="font-extrabold text-rose-800">Avoid: </span>
                  <RichText text={item.mistake} />
                </div>
                <div className="rounded-lg bg-emerald-50/80 px-3 py-2 text-emerald-950">
                  <span className="font-extrabold text-emerald-800">Do This Instead: </span>
                  <RichText text={item.fix} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Personalized Path Example + Real-World Case Study */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-indigo-900">
              Example for your path: {pathLabelMap[learningPath]}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-indigo-950">
              <RichText text={lesson.content.pathExamples[learningPath] || lesson.content.pathExamples.build} />
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-900">
              Real-World Case Study
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-950">
              <RichText text={deepDive.caseStudy} />
            </p>
          </div>
        </div>
      </section>
        );
      })()}

      {/* Interactive Simulation */}
      {showBlock(2) && (
      <section>
        <SimulationRunner
          config={lesson.content.simulation}
          completed={simCompleted}
          onComplete={() => {
            if (!simCompleted) playCelebrationChime('step');
            setSimCompleted(true);
          }}
        />
      </section>
      )}

      {/* 4. Guided Practice */}
      {showBlock(3) && (
      <div className="space-y-6">
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Guided Practice</h2>
          {lesson.content.guidedPractice.hints.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHints((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <HelpCircle className="h-3.5 w-3.5" /> {showHints ? 'Hide Hints' : 'Show Hints'}
            </button>
          )}
        </div>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {lesson.content.guidedPractice.steps.map((s, idx) => (
            <li key={idx}>
              <RichText text={s} />
            </li>
          ))}
        </ol>
        {showHints && (
          <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-950 space-y-1">
            {lesson.content.guidedPractice.hints.map((h, i) => (
              <p key={i}>
                💡 <RichText text={h} />
              </p>
            ))}
          </div>
        )}
      </section>

      {/* 5. Independent Challenge */}
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Independent Challenge</h2>
        <p className="text-sm text-slate-700">{lesson.content.independentChallenge.prompt}</p>
        <div className="space-y-2">
          {lesson.content.independentChallenge.checklist.map((item, idx) => (
            <label key={idx} className="flex items-start gap-2.5 text-sm text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(checkedItems[idx])}
                onChange={(e) => setCheckedItems({ ...checkedItems, [idx]: e.target.checked })}
                className="mt-1 h-4 w-4 accent-teal-700"
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowSample((v) => !v)}
          className="text-xs font-bold text-teal-700 underline hover:text-teal-900"
        >
          {showSample ? 'Hide Sample Solution' : 'Compare with Sample Solution'}
        </button>
        {showSample && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            <strong>Sample solution:</strong> {lesson.content.independentChallenge.sampleSolution}
          </div>
        )}
      </section>
      </div>
      )}

      {/* 6. Quick Assessment */}
      {showBlock(4) && (
      <div className="space-y-6">
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Quick Assessment</h2>
            <p className="text-xs text-slate-600">
              Complete the interactive lab and score {MASTERY_THRESHOLD_PERCENT}%+ to earn Mastery. Retry anytime.
            </p>
          </div>
          {quizSubmitted && (
            <button
              type="button"
              onClick={handleRetryQuiz}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry Quiz
            </button>
          )}
        </div>

        <div className="space-y-4">
          {lesson.content.quiz.map((q, qIdx) => {
            const selected = quizAnswers[q.id];
            const isRight = selected === q.correctIndex;
            return (
              <fieldset key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <legend className="text-sm font-bold text-slate-900">
                  Q{qIdx + 1}. <RichText text={q.prompt} />
                </legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, optIdx) => (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm cursor-pointer transition ${
                        selected === optIdx
                          ? 'border-teal-600 bg-teal-50 font-semibold text-teal-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        disabled={quizSubmitted}
                        checked={selected === optIdx}
                        onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: optIdx })}
                        className="h-4 w-4 accent-teal-700"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>

                {!quizSubmitted && q.hint && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => setQuizHintsOpen({ ...quizHintsOpen, [q.id]: !quizHintsOpen[q.id] })}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      {quizHintsOpen[q.id] ? 'Hide Hint' : 'Need a Hint?'}
                    </button>
                    {quizHintsOpen[q.id] && <p className="mt-1 text-xs text-amber-900">💡 {q.hint}</p>}
                  </div>
                )}

                {quizSubmitted && (
                  <p className={`mt-2.5 text-xs font-medium ${isRight ? 'text-emerald-800' : 'text-rose-800'}`}>
                    {isRight ? '✓ Correct! ' : '✗ Not quite — '} <RichText text={q.explanation} />
                  </p>
                )}
              </fieldset>
            );
          })}
        </div>

        {!quizSubmitted ? (
          <button
            type="button"
            disabled={saving || Object.keys(quizAnswers).length < lesson.content.quiz.length}
            onClick={handleQuizSubmit}
            className="rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50"
          >
            {saving ? 'Saving progress...' : 'Submit Answers & Save Progress'}
          </button>
        ) : (
          <div
            className={`rounded-xl border p-4 ${
              lastScore !== null && lastScore >= MASTERY_THRESHOLD_PERCENT && simCompleted
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : 'border-amber-300 bg-amber-50 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2 text-base font-extrabold">
              <CheckCircle2 className="h-5 w-5" />
              Quiz Score: {lastScore}% {simCompleted ? '• Simulation Complete' : '• Complete Simulation for Mastery'}
            </div>
            <p className="mt-1 text-xs">
              {lastScore !== null && lastScore >= MASTERY_THRESHOLD_PERCENT && simCompleted
                ? 'Mastery achieved! You met the 80%+ quiz score and finished the hands-on simulation.'
                : 'Lesson marked as Completed! To reach Mastery, complete the simulation above and score 80%+ (you can retry anytime).'}
            </p>
          </div>
        )}
      </section>

      {/* Sparky Socratic Study Coach, Personal Study Notes, Bookmark & Multilingual Glossary */}
      <StudyCoachDrawer
        lesson={lesson}
        learningPath={learningPath}
        locale={locale}
        isGuest={isGuest}
        isBookmarked={isBookmarked}
        initialNote={initialNote}
        onToggleBookmark={() => onToggleBookmark?.()}
        onSaveNote={async (content) => {
          if (onSaveNote) await onSaveNote(content);
        }}
      />

      {/* 7 & 8. Recap and Next Step */}
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Key Takeaways</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          {lesson.content.recap.map((r, i) => (
            <li key={i}>
              <RichText text={r} />
            </li>
          ))}
        </ul>
      </section>
      </div>
      )}

      {/* Moodle Step-by-Step Pagination Controls (when in Step-by-Step mode) */}
      {presentationMode === 'focused' && (
        <div className="hc-surface flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
          <button
            type="button"
            disabled={focusedStep === 0}
            onClick={() => setFocusedStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-300 bg-white px-3.5 py-1.5 text-xs font-bold text-indigo-900 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Previous Step
          </button>
          <span className="text-xs font-extrabold text-indigo-950">
            Step {focusedStep + 1} of {moodleSteps.length}: {moodleSteps[focusedStep]?.label}
          </span>
          <button
            type="button"
            disabled={focusedStep >= moodleSteps.length - 1}
            onClick={() => setFocusedStep((s) => Math.min(moodleSteps.length - 1, s + 1))}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-40"
          >
            Next Step <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Moodle-Style Activity Jump-To Footer */}
      <footer className="no-print hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          {onPrevLesson ? (
            <button
              type="button"
              onClick={onPrevLesson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" /> Previous Activity
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Back to Course Home
            </button>
          )}
        </div>

        {moduleLessons.length > 1 && onSelectLesson && (
          <select
            aria-label="Jump to another lesson in this module"
            value={lesson.id}
            onChange={(e) => {
              const target = moduleLessons.find((l) => l.id === e.target.value);
              if (target) onSelectLesson(target);
            }}
            className="max-w-xs rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
          >
            {moduleLessons.map((ml, idx) => (
              <option key={ml.id} value={ml.id}>
                Jump to: {idx + 1}. {ml.title}
              </option>
            ))}
          </select>
        )}

        <div>
          {onNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              Next Activity <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
        </div>
      </div>
    </div>
  );
};

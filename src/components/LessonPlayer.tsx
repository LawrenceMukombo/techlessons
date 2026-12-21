import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Flag,
  HelpCircle,
  RotateCcw,
  Volume2,
  VolumeX,
  Award,
  Clock,
} from 'lucide-react';
import { MASTERY_THRESHOLD_PERCENT, type AppLocale, type LearningPathId, type LessonItem, type LessonProgressRecord } from '../../shared/types';
import { SimulationRunner } from './Simulations';
import { MediaShowcase } from './MediaShowcase';
import { RichText } from './RichText';
import { StudyCoachDrawer } from './StudyCoachDrawer';
import { isSpeechSupported, speakText, stopSpeaking } from '../lib/speech';
import { playCelebrationChime } from '../lib/gamification';

interface Props {
  lesson: LessonItem;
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
  onBack: () => void;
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
  onBack,
  onNextLesson,
  onToggleDownload,
  onSubmitProgress,
  onFlagHelp,
}) => {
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
    startedAtRef.current = Date.now();
    stopSpeaking();
    setSpeaking(false);
    return () => stopSpeaking();
  }, [lesson.id]);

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

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Lessons
        </button>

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

        {/* Gamified Lesson Quest Progress Bar */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          <div className={`rounded-lg border px-2 py-1.5 font-bold ${mediaExplored ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
            {mediaExplored ? '✓' : '1.'} Watch & Explore
          </div>
          <div className={`rounded-lg border px-2 py-1.5 font-bold ${simCompleted ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
            {simCompleted ? '✓' : '2.'} Simulation (+40 XP)
          </div>
          <div className={`rounded-lg border px-2 py-1.5 font-bold ${quizSubmitted || progress?.completed ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
            {quizSubmitted || progress?.completed ? '✓' : '3.'} Quiz (+80–170 XP)
          </div>
        </div>
      </header>

      {/* Interactive Picture & Video Walkthrough */}
      <MediaShowcase
        lesson={lesson}
        onMediaExplored={() => {
          if (!mediaExplored) {
            setMediaExplored(true);
            playCelebrationChime('step');
          }
        }}
      />

      {/* 2. Short Explanation + Path Example */}
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Explanation</h2>
        <div className="space-y-3 text-sm leading-relaxed text-slate-700">
          {lesson.content.explanation.map((para, i) => (
            <p key={i}>
              <RichText text={para} />
            </p>
          ))}
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
          <div className="text-xs font-bold uppercase tracking-wide text-indigo-900">
            Example for your path: {pathLabelMap[learningPath]}
          </div>
          <p className="mt-1 text-sm text-indigo-950">
            <RichText text={lesson.content.pathExamples[learningPath] || lesson.content.pathExamples.build} />
          </p>
        </div>
      </section>

      {/* Interactive Simulation */}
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

      {/* 4. Guided Practice */}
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

      {/* 6. Quick Assessment */}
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
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Return to Curriculum
          </button>
          {onNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-5 py-2 text-sm font-bold text-white hover:bg-teal-800"
            >
              Continue to Next Lesson <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

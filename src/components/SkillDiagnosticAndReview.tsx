import React, { useState } from 'react';
import { Compass, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import type { LearningPathId, MissedQuestionRecord } from '../../shared/types';
import { playCelebrationChime } from '../lib/gamification';

/* REAL 5-QUESTION SKILL DIAGNOSTIC */
const DIAGNOSTIC_QUESTIONS = [
  {
    id: 'dq1',
    moduleId: 'mod-computer-basics',
    prompt: '1. Which of these is HARDWARE (a physical part you can touch)?',
    options: ['A web browser', 'A computer keyboard', 'An email', 'A PDF file'],
    correct: 1,
  },
  {
    id: 'dq2',
    moduleId: 'mod-files-folders',
    prompt: '2. Which file extension is best for sharing a final CV or school timetable so the layout never shifts?',
    options: ['.exe', '.pdf', '.mp3', '.tmp'],
    correct: 1,
  },
  {
    id: 'dq3',
    moduleId: 'mod-internet-safety',
    prompt: '3. Which password is STRONGEST?',
    options: ['12345678', 'password', 'Baobab!River48Star', 'lusaka1'],
    correct: 2,
  },
  {
    id: 'dq4',
    moduleId: 'mod-spreadsheets-data',
    prompt: '4. What symbol MUST every spreadsheet formula start with?',
    options: ['=', '#', '@', '?'],
    correct: 0,
  },
  {
    id: 'dq5',
    moduleId: 'mod-computational-mobile',
    prompt: '5. What is a clear step-by-step set of instructions for a computer called?',
    options: ['An algorithm', 'A wallpaper', 'A charger', 'A screen'],
    correct: 0,
  },
];

export const SkillDiagnosticPanel: React.FC<{
  onApplyRecommendation: (path: LearningPathId, recommendedModuleId: string, summary: string) => void;
  onClose: () => void;
}> = ({ onApplyRecommendation, onClose }) => {
  const [ageGroup, setAgeGroup] = useState<'8-11' | '12-14' | '15-18' | 'adult'>('12-14');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleFinish = () => {
    setSubmitted(true);
    let path: LearningPathId = 'build';
    if (ageGroup === '8-11') path = 'explore';
    else if (ageGroup === '12-14') path = 'build';
    else if (ageGroup === '15-18') path = 'apply';
    else path = 'beginner';

    const firstMissed = DIAGNOSTIC_QUESTIONS.find((q) => answers[q.id] !== q.correct);
    const correctCount = DIAGNOSTIC_QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
    const recMod = firstMissed ? firstMissed.moduleId : 'mod-spreadsheets-data';
    const summary =
      correctCount === 5
        ? `You scored 5/5! Path set to ${path.toUpperCase()} — jump right into Spreadsheets, Email, or Computational Thinking (all 8 modules stay open!).`
        : `You scored ${correctCount}/5! Path set to ${path.toUpperCase()} — we recommend starting with Module "${recMod.replace('mod-', '').replace(/-/g, ' ')}" (nothing is locked!).`;
    playCelebrationChime('step');
    onApplyRecommendation(path, recMod, summary);
  };

  return (
    <div className="hc-surface rounded-2xl border-2 border-indigo-200 bg-indigo-50/80 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-extrabold text-indigo-950">
          <Compass className="h-5 w-5 text-indigo-700" /> 5-Question Skill Check (Zero Pressure)
        </div>
        <button type="button" onClick={onClose} className="text-xs font-bold text-indigo-800 underline">
          Close
        </button>
      </div>
      <p className="text-xs text-indigo-900">
        Answer 5 quick questions so we can suggest your ideal starting module and age-friendly path. Every lesson remains unlocked!
      </p>

      <div>
        <label className="mb-1 block text-xs font-bold text-indigo-950">Your Age / Learning Group</label>
        <select
          value={ageGroup}
          onChange={(e) => setAgeGroup(e.target.value as typeof ageGroup)}
          className="w-full max-w-sm rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm"
        >
          <option value="8-11">Explore — Ages 8–11 (Visual & Audio)</option>
          <option value="12-14">Build — Ages 12–14 (School Examples)</option>
          <option value="15-18">Apply — Ages 15–18 (Projects & Research)</option>
          <option value="adult">Beginner — Adult Learners (Everyday & Work)</option>
        </select>
      </div>

      <div className="space-y-3">
        {DIAGNOSTIC_QUESTIONS.map((q) => (
          <fieldset key={q.id} className="rounded-xl border border-indigo-200 bg-white p-3.5">
            <legend className="text-xs font-bold text-slate-900">{q.prompt}</legend>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {q.options.map((opt, oi) => (
                <label
                  key={oi}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                    answers[q.id] === oi ? 'border-teal-600 bg-teal-50 font-bold' : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === oi}
                    onChange={() => setAnswers({ ...answers, [q.id]: oi })}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <button
        type="button"
        disabled={submitted || Object.keys(answers).length < DIAGNOSTIC_QUESTIONS.length}
        onClick={handleFinish}
        className="rounded-xl bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
      >
        Get My Personal Recommendation
      </button>
    </div>
  );
};

/* MISTAKE REVIEW QUEUE ("FIX MY TRICKY QUESTIONS") */
export const MistakeReviewQueue: React.FC<{
  missed: MissedQuestionRecord[];
  onResolveQuestion: (questionId: string) => Promise<void>;
}> = ({ missed, onResolveQuestion }) => {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [status, setStatus] = useState<Record<string, string>>({});

  if (missed.length === 0) return null;

  return (
    <div className="hc-surface rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-base font-extrabold text-amber-950">
          <RotateCcw className="h-4 w-4 text-amber-700" /> Fix My Tricky Questions ({missed.length})
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
          <Sparkles className="h-3 w-3" /> +25 XP each
        </span>
      </div>
      <p className="text-xs text-amber-900">
        Retry questions you missed earlier! Getting one right clears it from your queue and awards +25 bonus XP.
      </p>

      <div className="space-y-3">
        {missed.slice(0, 3).map((item) => {
          const q = item.question;
          const pick = selected[q.id];
          return (
            <div key={q.id} className="rounded-xl border border-amber-200 bg-white p-4 space-y-2">
              <div className="text-[11px] font-bold text-teal-800">From: {item.lessonTitle}</div>
              <div className="text-sm font-bold text-slate-900">{q.prompt}</div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={async () => {
                      setSelected({ ...selected, [q.id]: oi });
                      if (oi === q.correctIndex) {
                        playCelebrationChime('step');
                        setStatus({ ...status, [q.id]: `✓ Correct! ${q.explanation}` });
                        await onResolveQuestion(q.id);
                      } else {
                        setStatus({ ...status, [q.id]: `Not quite — Hint: ${q.hint || q.explanation}` });
                      }
                    }}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                      pick === oi
                        ? oi === q.correctIndex
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-amber-600 bg-amber-100 text-amber-950'
                        : 'border-slate-200 bg-slate-50 hover:border-teal-400'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {status[q.id] && (
                <p className="flex items-center gap-1 text-xs font-semibold text-teal-900">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {status[q.id]}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

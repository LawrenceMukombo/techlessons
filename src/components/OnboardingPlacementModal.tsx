import React, { useState } from 'react';
import { Sparkles, Compass, CheckCircle2, ArrowRight, X } from 'lucide-react';
import type { LearningPathId } from '../../shared/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onComplete: (recommendedPath: LearningPathId) => void;
}

export const OnboardingPlacementModal: React.FC<Props> = ({ open, onClose, onComplete }) => {
  const [step, setStep] = useState(0);
  const [ageGroup, setAgeGroup] = useState<'kid' | 'teen' | 'youth' | 'adult'>('adult');
  const [comfort, setComfort] = useState<'new' | 'some' | 'confident'>('new');
  const [goal, setGoal] = useState<'basics' | 'school' | 'career' | 'safety'>('basics');

  if (!open) return null;

  const computeRecommendation = (): { path: LearningPathId; title: string; reason: string } => {
    if (ageGroup === 'kid') {
      return {
        path: 'explore',
        title: 'Explore Path (Visual & Playful Missions)',
        reason: 'Starts with playful interactive games, computer & mobile basics, and friendly step-by-step guidance.',
      };
    }
    if (ageGroup === 'adult' || comfort === 'new') {
      return {
        path: 'beginner',
        title: 'Beginner Path (Calm, Practical Everyday Skills)',
        reason: 'Starts with Mobile Devices A–Z, Computer Basics, Scam Defense, and everyday digital confidence at your own pace.',
      };
    }
    if (goal === 'career' || ageGroup === 'youth' || comfort === 'confident') {
      return {
        path: 'apply',
        title: 'Apply Path (Career, Spreadsheets, Digital Tech & E-Services)',
        reason: 'Prioritizes E-Services & Careers, Digital Technology, Spreadsheets, Coding Logic, and professional documents.',
      };
    }
    return {
      path: 'build',
      title: 'Build Path (School Lab & Everyday Confidence)',
      reason: 'Prioritizes Files & Folders, Online Safety, Essays & Presentations, and hands-on simulations.',
    };
  };

  const rec = computeRecommendation();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="60-second DigiSpark skill placement check"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="hc-surface w-full max-w-lg overflow-hidden rounded-2xl border border-teal-200 bg-white p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-extrabold text-teal-800">
              <Sparkles className="h-3.5 w-3.5" /> 60-Second Skill Placement Check
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900">Find Your Best Starting Path</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Skip placement check"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 0 && (
          <div className="space-y-3">
            <div className="text-sm font-bold text-slate-800">1. Who is learning today?</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'kid', label: 'Young Learner (Ages 8–11)' },
                { id: 'teen', label: 'Middle School (Ages 12–14)' },
                { id: 'youth', label: 'High School / Youth (15–18)' },
                { id: 'adult', label: 'Adult / Workplace Learner' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setAgeGroup(o.id as typeof ageGroup)}
                  className={`rounded-xl border-2 p-3 text-left font-bold transition ${
                    ageGroup === o.id ? 'border-teal-600 bg-teal-50 text-teal-950' : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white"
              >
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <div className="text-sm font-bold text-slate-800">2. How comfortable are you with phones &amp; computers right now?</div>
            <div className="space-y-2 text-xs">
              {[
                { id: 'new', label: 'Brand new — please start calmly from the very basics' },
                { id: 'some', label: 'I use a phone/computer sometimes, but want stronger everyday skills' },
                { id: 'confident', label: 'Fairly confident — ready for spreadsheets, CVs, e-services & digital tech' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setComfort(o.id as typeof comfort)}
                  className={`block w-full rounded-xl border-2 p-3 text-left font-bold transition ${
                    comfort === o.id ? 'border-teal-600 bg-teal-50 text-teal-950' : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(0)} className="text-xs font-bold text-slate-500">
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white"
              >
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="text-sm font-bold text-slate-800">3. What excites you most to learn first?</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'basics', label: 'Mobile Devices A–Z & Computer Basics' },
                { id: 'school', label: 'School Assignments, Typing & Slides' },
                { id: 'career', label: 'CVs, Spreadsheets & Online Careers' },
                { id: 'safety', label: 'Staying Safe & Busting Scams' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setGoal(o.id as typeof goal)}
                  className={`rounded-xl border-2 p-3 text-left font-bold transition ${
                    goal === o.id ? 'border-teal-600 bg-teal-50 text-teal-950' : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="text-xs font-bold text-slate-500">
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white"
              >
                See My Path <Compass className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Recommended: {rec.title}
            </div>
            <p className="text-xs leading-relaxed text-emerald-950">{rec.reason}</p>
            <p className="text-[11px] text-slate-600">
              All 12 modules and 62 interactive lessons remain unlocked anytime—this just puts your best starting topics right at the top!
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
              >
                Keep Current Path
              </button>
              <button
                type="button"
                onClick={() => onComplete(rec.path)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
              >
                Start My Recommended Path <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

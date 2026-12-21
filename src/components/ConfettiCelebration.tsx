import React, { useEffect } from 'react';
import { Sparkles, Trophy, X } from 'lucide-react';

interface Props {
  title: string;
  subtitle: string;
  xpEarned: number;
  onClose: () => void;
}

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.2 + 2) % 98}%`,
  delay: `${(i % 6) * 0.12}s`,
  color: ['#0f766e', '#f59e0b', '#10b981', '#6366f1', '#ec4899', '#14b8a6'][i % 6],
}));

export const ConfettiCelebration: React.FC<Props> = ({ title, subtitle, xpEarned, onClose }) => {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 5500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-14 z-50 mx-auto max-w-lg px-4"
    >
      <div className="relative overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-teal-800 via-emerald-700 to-teal-800 p-5 text-white shadow-2xl">
        {/* Confetti dots */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map((c) => (
            <span
              key={c.id}
              className="absolute top-0 h-2.5 w-2.5 rounded-sm animate-bounce"
              style={{ left: c.left, backgroundColor: c.color, animationDelay: c.delay, opacity: 0.85 }}
            />
          ))}
        </div>

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950 shadow">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-extrabold text-amber-200">
                <Sparkles className="h-3.5 w-3.5" /> +{xpEarned} XP Earned!
              </div>
              <h3 className="mt-1 text-lg font-extrabold">{title}</h3>
              <p className="text-xs text-teal-50">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close celebration"
            onClick={onClose}
            className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

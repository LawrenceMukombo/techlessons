import React, { useState } from 'react';
import { Lock, Unlock, Shield, Sparkles, HelpCircle, RotateCcw, Trophy } from 'lucide-react';
import { playCelebrationChime } from '../lib/gamification';

/* 13. DIGITAL ESCAPE ROOM SIMULATOR */
export const EscapeRoomSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const themeTitle = String(data.themeTitle || 'Digital Mystery Lockbox');
  const rewardMessage = String(data.rewardMessage || '🎉 Unlocked! Mission Accomplished!');
  const locks =
    (data.locks as Array<{
      id: string;
      clue: string;
      options: string[];
      correctIndex: number;
      hint: string;
    }>) || [];

  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  const unlockedCount = locks.filter((l) => unlocked[l.id]).length;
  const allOpen = locks.length > 0 && unlockedCount === locks.length;

  const tryKey = (lock: (typeof locks)[number], optionIdx: number) => {
    if (unlocked[lock.id]) return;
    if (optionIdx === lock.correctIndex) {
      playCelebrationChime('step');
      const next = { ...unlocked, [lock.id]: true };
      setUnlocked(next);
      setFeedback({ ...feedback, [lock.id]: '🔓 Click! Lock opened cleanly!' });
      if (locks.every((l) => next[l.id])) {
        playCelebrationChime('mastery');
        onComplete();
      }
    } else {
      setFeedback({ ...feedback, [lock.id]: 'That key did not turn — check the clue or use a free hint!' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-indigo-900 to-teal-900 p-4 text-white">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Escape Room Challenge</div>
          <h4 className="text-base font-extrabold">{themeTitle}</h4>
        </div>
        <div className="flex items-center gap-2">
          {locks.map((l, idx) => (
            <span
              key={l.id}
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold ${
                unlocked[l.id]
                  ? 'border-emerald-300 bg-emerald-500 text-white'
                  : 'border-amber-300/60 bg-white/10 text-amber-200'
              }`}
              title={`Lock ${idx + 1}`}
            >
              {unlocked[l.id] ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            </span>
          ))}
        </div>
      </div>

      {allOpen && (
        <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center text-sm font-extrabold text-emerald-950">
          <Trophy className="mx-auto mb-1 h-6 w-6 text-amber-500" />
          {rewardMessage}
        </div>
      )}

      <div className="space-y-3">
        {locks.map((lock, idx) => {
          const isOpen = Boolean(unlocked[lock.id]);
          return (
            <div
              key={lock.id}
              className={`rounded-xl border-2 p-4 transition ${
                isOpen ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  {isOpen ? '🔓 ' : `🔒 `}
                  {lock.clue}
                </p>
                {!isOpen && lock.hint && (
                  <button
                    type="button"
                    onClick={() => setHintsOpen({ ...hintsOpen, [lock.id]: !hintsOpen[lock.id] })}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-900"
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> Hint
                  </button>
                )}
              </div>

              {hintsOpen[lock.id] && !isOpen && (
                <p className="mt-1.5 text-xs font-medium text-amber-900">💡 {lock.hint}</p>
              )}

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {lock.options.map((opt, oi) => (
                  <button
                    key={oi}
                    type="button"
                    disabled={isOpen}
                    onClick={() => tryKey(lock, oi)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-bold transition ${
                      isOpen && oi === lock.correctIndex
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-teal-500 hover:bg-teal-50 disabled:opacity-50'
                    }`}
                  >
                    🔑 {opt}
                  </button>
                ))}
              </div>
              {feedback[lock.id] && (
                <p className={`mt-2 text-xs font-bold ${isOpen ? 'text-emerald-800' : 'text-amber-800'}`}>
                  {feedback[lock.id]}
                </p>
              )}
              {idx < locks.length - 1 && null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 14. FRIENDLY CYBER BOSS BATTLE SIMULATOR */
export const BossBattleSim: React.FC<{ data: Record<string, unknown>; onComplete: () => void }> = ({ data, onComplete }) => {
  const bossName = String(data.bossName || 'The Glitch Boss');
  const bossSubtitle = String(data.bossSubtitle || 'Digital Mischief Maker');
  const victoryMessage = String(data.victoryMessage || '🏆 Boss Defeated! Your Digital Shield held strong!');
  const rounds =
    (data.rounds as Array<{
      id: string;
      attack: string;
      options: string[];
      correctIndex: number;
      tip: string;
    }>) || [];

  const [roundIdx, setRoundIdx] = useState(0);
  const [won, setWon] = useState(false);
  const [note, setNote] = useState('');

  const bossChaosPercent = won ? 0 : Math.max(0, Math.round(((rounds.length - roundIdx) / Math.max(1, rounds.length)) * 100));
  const current = rounds[roundIdx];

  const handleMove = (oi: number) => {
    if (!current || won) return;
    if (oi === current.correctIndex) {
      playCelebrationChime('step');
      setNote(`⚡ Direct Shield Counter! ${current.tip}`);
      if (roundIdx + 1 >= rounds.length) {
        setWon(true);
        playCelebrationChime('mastery');
        onComplete();
      } else {
        setRoundIdx((i) => i + 1);
      }
    } else {
      setNote(`🛡️ Shield absorbed that! Tip: ${current.tip} Try another counter-move!`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Boss Banner */}
      <div className="rounded-xl bg-gradient-to-r from-slate-900 via-rose-950 to-indigo-950 p-4 text-white space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
              <Sparkles className="h-3 w-3" /> Boss Battle • Round {Math.min(roundIdx + 1, rounds.length)}/{rounds.length}
            </span>
            <h4 className="mt-1 text-lg font-extrabold">{bossName}</h4>
            <p className="text-xs text-rose-200">{bossSubtitle}</p>
          </div>
          <div className="text-right text-xs">
            <div className="font-bold text-amber-300">Boss Chaos Meter</div>
            <div className="font-mono text-base font-black">{bossChaosPercent}%</div>
          </div>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-500"
            style={{ width: `${bossChaosPercent}%` }}
          />
        </div>
      </div>

      {note && <div className="rounded-lg border border-teal-200 bg-teal-50 p-3 text-xs font-bold text-teal-950">{note}</div>}

      {won ? (
        <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-5 text-center space-y-2">
          <div className="text-base font-extrabold text-emerald-950">{victoryMessage}</div>
          <button
            type="button"
            onClick={() => {
              setRoundIdx(0);
              setWon(false);
              setNote('');
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay Battle
          </button>
        </div>
      ) : (
        current && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="text-sm font-extrabold text-slate-900">{current.attack}</div>
            <div className="space-y-2">
              {current.options.map((opt, oi) => (
                <button
                  key={oi}
                  type="button"
                  onClick={() => handleMove(oi)}
                  className="flex w-full items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-left text-xs font-bold text-slate-800 transition hover:border-teal-600 hover:bg-teal-50"
                >
                  <Shield className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
};

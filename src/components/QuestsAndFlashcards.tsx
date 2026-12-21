import React, { useEffect, useState } from 'react';
import { Flame, Shield, Sparkles, CheckCircle2, RotateCcw, Brain, Award } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { DailyQuestItem, FlashcardItem } from '../../shared/types';

interface Props {
  isGuest: boolean;
  onXpEarned?: (xp: number, reason: string) => void;
}

export const QuestsAndFlashcards: React.FC<Props> = ({ isGuest, onXpEarned }) => {
  const [quests, setQuests] = useState<DailyQuestItem[]>([]);
  const [streakFreezes, setStreakFreezes] = useState(1);
  const [arcadeXp, setArcadeXp] = useState(0);
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [toast, setToast] = useState('');

  const loadAll = async () => {
    if (isGuest) return;
    try {
      const [qRes, fRes] = await Promise.all([
        apiRequest<{ quests: DailyQuestItem[]; streakFreezes: number; arcadeXp: number }>('/api/quests'),
        apiRequest<{ cards: FlashcardItem[]; dueCount: number }>('/api/flashcards'),
      ]);
      setQuests(qRes.data.quests);
      setStreakFreezes(qRes.data.streakFreezes);
      setArcadeXp(qRes.data.arcadeXp);
      setCards(fRes.data.cards);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadAll();
  }, [isGuest]);

  if (isGuest) {
    return (
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        Sign in to unlock <strong>Daily Quests</strong>, <strong>Streak Freezes</strong>, and{' '}
        <strong>Spaced-Repetition Flashcards</strong>.
      </div>
    );
  }

  const claimQuest = async (q: DailyQuestItem) => {
    try {
      const res = await apiRequest<{ xpAwarded: number }>(`/api/quests/${q.id}/claim`, { method: 'POST' });
      setToast(`Claimed +${res.data.xpAwarded} XP for ${q.title}!`);
      onXpEarned?.(res.data.xpAwarded, q.title);
      await loadAll();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to claim quest.');
    }
  };

  const equipFreeze = async () => {
    try {
      const res = await apiRequest<{ streakFreezes: number; arcadeXp: number }>('/api/gamification/streak-freeze', {
        method: 'POST',
      });
      setStreakFreezes(res.data.streakFreezes);
      setArcadeXp(res.data.arcadeXp);
      setToast('Streak Freeze equipped! Your streak stays safe even on offline days.');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Not enough XP yet.');
    }
  };

  const currentCard = cards[cardIdx];

  const rateCard = async (rating: 'again' | 'good' | 'easy') => {
    if (!currentCard) return;
    try {
      const res = await apiRequest<{ intervalDays: number }>('/api/flashcards/review', {
        method: 'POST',
        body: JSON.stringify({ cardId: currentCard.cardId, rating }),
      });
      setToast(`Scheduled next review in ${res.data.intervalDays} day(s) (+10 XP).`);
      setFlipped(false);
      setCardIdx((i) => (i + 1 < cards.length ? i + 1 : 0));
      await loadAll();
    } catch {
      // ignore offline
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Daily Quests + Streak Freeze */}
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Flame className="h-5 w-5 text-amber-500" /> Today's Daily Quests
            </h3>
            <p className="text-xs text-slate-500">Complete daily missions to earn bonus XP and protect your streak.</p>
          </div>
          <button
            type="button"
            onClick={equipFreeze}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
            title="Costs 100 Arcade XP"
          >
            <Shield className="h-4 w-4 text-sky-600" /> Freezes: {streakFreezes} (+1 for 100 XP)
          </button>
        </div>

        {toast && (
          <div className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900">{toast}</div>
        )}

        <div className="space-y-2.5">
          {quests.map((q) => {
            const pct = Math.round((q.progress / q.target) * 100);
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{q.title}</div>
                    <div className="text-xs text-slate-600">{q.description}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                    +{q.xpReward} XP
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600">
                    {q.progress}/{q.target}
                  </span>
                  {q.claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Claimed
                    </span>
                  ) : q.completed ? (
                    <button
                      type="button"
                      onClick={() => claimQuest(q)}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1 text-xs font-bold text-white hover:bg-teal-800"
                    >
                      <Award className="h-3.5 w-3.5" /> Claim XP
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-[11px] text-slate-500">Available Arcade XP balance: <strong>{arcadeXp} XP</strong></div>
      </section>

      {/* Spaced-Repetition Flashcard Deck */}
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Brain className="h-5 w-5 text-indigo-600" /> Smart Memory Flashcards
            </h3>
            <p className="text-xs text-slate-500">Spaced repetition brings back key ICT terms right before you forget them.</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
            {cards.filter((c) => c.due).length} Due
          </span>
        </div>

        {currentCard ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="flex min-h-[160px] w-full flex-col items-center justify-center rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-teal-50 p-6 text-center shadow-sm transition hover:border-indigo-400"
            >
              <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 shadow-xs">
                <Sparkles className="h-3 w-3" /> {flipped ? 'Answer' : currentCard.lessonTitle}
              </span>
              <div className="text-base font-extrabold text-slate-900">
                {flipped ? currentCard.back : currentCard.front}
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <RotateCcw className="h-3 w-3" /> {flipped ? 'Tap to flip back' : 'Tap card to reveal answer'}
              </span>
            </button>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => rateCard('again')}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
              >
                Again (1d)
              </button>
              <button
                type="button"
                onClick={() => rateCard('good')}
                className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-900 hover:bg-teal-100"
              >
                Good (+3d)
              </button>
              <button
                type="button"
                onClick={() => rateCard('easy')}
                className="rounded-xl border border-emerald-200 bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Easy (+5d)
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
            No flashcards loaded yet. Open any lesson to start building your smart memory deck!
          </div>
        )}
      </section>
    </div>
  );
};

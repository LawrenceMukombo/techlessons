import React, { useMemo, useState } from 'react';
import { Rocket, ShieldAlert, Sparkles, RotateCcw, Heart, Star, Zap } from 'lucide-react';
import { playCelebrationChime } from '../lib/gamification';

interface Props {
  onEarnBonusXp: (xp: number, reason: string) => void;
}

const ROCKET_WORDS = [
  'keyboard',
  'folder',
  'backup',
  'password',
  'browser',
  'document',
  'speaker',
  'monitor',
  'offline',
  'privacy',
];

const BLITZ_CARDS = [
  {
    id: 'b1',
    sender: 'notices@lusaka-school.edu.zm',
    text: 'Reminder: Bring your exercise book to Room 3 tomorrow at 09:00.',
    safe: true,
    tip: 'Expected school notice with no secret or PIN requests.',
  },
  {
    id: 'b2',
    sender: 'claim@win-k50000-now.xyz',
    text: 'URGENT!! Send your Mobile Money PIN now to unlock K50,000!',
    safe: false,
    tip: 'Fake prize + extreme urgency + asking for your PIN = Phishing!',
  },
  {
    id: 'b3',
    sender: 'security@g00gle-verify.biz',
    text: 'Account locked! Reply with your password and 6-digit SMS code.',
    safe: false,
    tip: 'Lookalike domain (g00gle) and asking for SMS codes = Scam!',
  },
  {
    id: 'b4',
    sender: 'library@community-hub.org.zm',
    text: 'Your borrowed book "Basic Computing" is due next Friday.',
    safe: true,
    tip: 'Normal informational reminder without suspicious links.',
  },
];

const MATCH_PAIRS = [
  { id: 'p1', left: 'Ctrl + Z', right: 'Undo last mistake' },
  { id: 'p2', left: '.pdf', right: 'Fixed shareable document' },
  { id: 'p3', left: 'CPU', right: 'Computer processor' },
  { id: 'p4', left: 'HTTPS', right: 'Encrypted web connection' },
  { id: 'p5', left: 'Ctrl + S', right: 'Save your file' },
];

export const ArcadeGames: React.FC<Props> = ({ onEarnBonusXp }) => {
  const [game, setGame] = useState<'rocket' | 'phishing' | 'match'>('rocket');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setGame('rocket')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            game === 'rocket' ? 'bg-teal-700 text-white shadow' : 'bg-white border border-slate-300 text-slate-700 hover:bg-teal-50'
          }`}
        >
          <Rocket className="h-4 w-4" /> Typing Rocket Launch
        </button>
        <button
          type="button"
          onClick={() => setGame('phishing')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            game === 'phishing' ? 'bg-teal-700 text-white shadow' : 'bg-white border border-slate-300 text-slate-700 hover:bg-teal-50'
          }`}
        >
          <ShieldAlert className="h-4 w-4" /> Phishing Spotter Blitz
        </button>
        <button
          type="button"
          onClick={() => setGame('match')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            game === 'match' ? 'bg-teal-700 text-white shadow' : 'bg-white border border-slate-300 text-slate-700 hover:bg-teal-50'
          }`}
        >
          <Zap className="h-4 w-4" /> ICT Speed Match
        </button>
      </div>

      {game === 'rocket' && <TypingRocketGame onEarnBonusXp={onEarnBonusXp} />}
      {game === 'phishing' && <PhishingBlitzGame onEarnBonusXp={onEarnBonusXp} />}
      {game === 'match' && <SpeedMatchGame onEarnBonusXp={onEarnBonusXp} />}
    </div>
  );
};

const TypingRocketGame: React.FC<{ onEarnBonusXp: (xp: number, reason: string) => void }> = ({ onEarnBonusXp }) => {
  const [wordIdx, setWordIdx] = useState(0);
  const [input, setInput] = useState('');
  const [altitude, setAltitude] = useState(0);
  const [combo, setCombo] = useState(0);
  const [launched, setLaunched] = useState(false);

  const currentWord = ROCKET_WORDS[wordIdx % ROCKET_WORDS.length];

  const handleInput = (val: string) => {
    setInput(val);
    if (val.trim().toLowerCase() === currentWord) {
      playCelebrationChime('step');
      const nextAlt = Math.min(100, altitude + 20);
      setAltitude(nextAlt);
      setCombo((c) => c + 1);
      setInput('');
      setWordIdx((i) => i + 1);
      if (nextAlt >= 100 && !launched) {
        setLaunched(true);
        playCelebrationChime('mastery');
        onEarnBonusXp(50, 'Typing Rocket reached orbit!');
      }
    }
  };

  return (
    <div className="hc-surface rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-950 p-6 text-white shadow-lg space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" /> +50 XP Mission
          </span>
          <h3 className="mt-1 text-lg font-extrabold">Typing Rocket Launch</h3>
          <p className="text-xs text-indigo-200">Type 5 ICT words accurately to launch the rocket to 100% orbit!</p>
        </div>
        <div className="text-right text-xs">
          <div className="font-bold text-amber-300">Combo: {combo}x</div>
          <div className="text-indigo-200">Altitude: {altitude}%</div>
        </div>
      </div>

      {/* Rocket Altitude Track */}
      <div className="relative h-10 overflow-hidden rounded-full bg-white/10 px-3 flex items-center">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-teal-500 to-amber-400 transition-all duration-500"
          style={{ width: `${altitude}%` }}
        />
        <div
          className="relative z-10 flex items-center gap-1 font-bold text-xs transition-all duration-500"
          style={{ marginLeft: `${Math.min(82, altitude)}%` }}
        >
          <Rocket className="h-5 w-5 text-white drop-shadow" />
        </div>
      </div>

      {launched ? (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400 p-4 text-center space-y-2">
          <p className="text-base font-extrabold text-emerald-200">🚀 Orbit Reached! +50 Bonus XP Earned!</p>
          <button
            type="button"
            onClick={() => {
              setAltitude(0);
              setCombo(0);
              setLaunched(false);
              setInput('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Play Again
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-center font-mono text-3xl font-black tracking-widest text-amber-300">
            {currentWord}
          </div>
          <input
            type="text"
            aria-label="Type the rocket word"
            value={input}
            onChange={(e) => handleInput(e.target.value)}
            placeholder={`Type "${currentWord}"...`}
            className="w-full rounded-xl border-2 border-teal-400 bg-white px-4 py-3 text-center font-mono text-lg font-bold text-slate-900 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
};

const PhishingBlitzGame: React.FC<{ onEarnBonusXp: (xp: number, reason: string) => void }> = ({ onEarnBonusXp }) => {
  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);

  const card = BLITZ_CARDS[idx];

  const answer = (pickSafe: boolean) => {
    if (!card || done) return;
    if (pickSafe === card.safe) {
      playCelebrationChime('step');
      const nextScore = score + 1;
      setScore(nextScore);
      setNote(`✓ Great catch! ${card.tip}`);
      if (idx + 1 >= BLITZ_CARDS.length) {
        setDone(true);
        playCelebrationChime('mastery');
        onEarnBonusXp(50, 'Completed Phishing Spotter Blitz!');
      } else {
        setIdx(idx + 1);
      }
    } else {
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      setNote(`⚠ Watch out! ${card.tip}`);
      if (nextHearts === 0) {
        setDone(true);
      }
    }
  };

  const reset = () => {
    setIdx(0);
    setHearts(3);
    setScore(0);
    setNote('');
    setDone(false);
  };

  return (
    <div className="hc-surface rounded-2xl border-2 border-emerald-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">Phishing Spotter Blitz</h3>
          <p className="text-xs text-slate-600">Inspect each inbox message and protect your 3 safety shields!</p>
        </div>
        <div className="flex items-center gap-1" aria-label={`${hearts} shields remaining`}>
          {[0, 1, 2].map((h) => (
            <Heart key={h} className={`h-5 w-5 ${h < hearts ? 'fill-rose-500 text-rose-500' : 'text-slate-300'}`} />
          ))}
        </div>
      </div>

      {note && <div className="rounded-lg bg-amber-50 p-2.5 text-xs font-semibold text-amber-950">{note}</div>}

      {done ? (
        <div className="rounded-xl bg-emerald-50 p-5 text-center space-y-2">
          <div className="text-lg font-extrabold text-emerald-900">
            {hearts > 0 ? `🛡️ Cyber Guardian! Score: ${score}/${BLITZ_CARDS.length} (+50 XP)` : `Good practice! Score: ${score}/${BLITZ_CARDS.length}`}
          </div>
          <button type="button" onClick={reset} className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white">
            <RotateCcw className="h-3.5 w-3.5" /> Play Again
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="font-mono text-xs font-bold text-slate-600">From: {card.sender}</div>
          <p className="text-sm font-semibold text-slate-900">"{card.text}"</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => answer(true)}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Safe Message
            </button>
            <button
              type="button"
              onClick={() => answer(false)}
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Phishing / Scam!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const SpeedMatchGame: React.FC<{ onEarnBonusXp: (xp: number, reason: string) => void }> = ({ onEarnBonusXp }) => {
  const rightChoices = useMemo(() => [...MATCH_PAIRS].reverse(), []);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(MATCH_PAIRS[0].id);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState('Select a term on the left, then click its meaning on the right!');

  const handlePickRight = (rightId: string) => {
    if (!selectedLeft) return;
    if (selectedLeft === rightId) {
      playCelebrationChime('step');
      const next = new Set(matched);
      next.add(rightId);
      setMatched(next);
      const remaining = MATCH_PAIRS.find((p) => !next.has(p.id));
      setSelectedLeft(remaining?.id || null);
      if (next.size === MATCH_PAIRS.length) {
        playCelebrationChime('mastery');
        setMessage('⭐ All 5 matched! +40 Bonus XP Earned!');
        onEarnBonusXp(40, 'Completed ICT Speed Match!');
      } else {
        setMessage('✓ Nice match! Keep going.');
      }
    } else {
      setMessage('Not a match — try another meaning!');
    }
  };

  return (
    <div className="hc-surface rounded-2xl border-2 border-amber-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">ICT Speed Match</h3>
          <p className="text-xs text-slate-600">{message}</p>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {matched.size} / {MATCH_PAIRS.length}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          {MATCH_PAIRS.map((p) => {
            const isDone = matched.has(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={isDone}
                onClick={() => setSelectedLeft(p.id)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left font-mono text-sm font-bold transition ${
                  isDone
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 line-through'
                    : selectedLeft === p.id
                    ? 'border-teal-600 bg-teal-700 text-white'
                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-teal-400'
                }`}
              >
                {p.left}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          {rightChoices.map((p) => {
            const isDone = matched.has(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={isDone || !selectedLeft}
                onClick={() => handlePickRight(p.id)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  isDone
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-300 bg-amber-50/70 text-slate-800 hover:bg-amber-100'
                }`}
              >
                {isDone ? `✓ ${p.right}` : p.right}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

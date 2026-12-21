import type { BadgeRecord, LessonProgressRecord } from '../../shared/types';

export interface LevelInfo {
  level: number;
  title: string;
  xp: number;
  currentLevelMinXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  done: boolean;
  progressText: string;
}

const LEVELS = [
  { level: 1, title: 'Digital Explorer', minXp: 0 },
  { level: 2, title: 'Device Navigator', minXp: 250 },
  { level: 3, title: 'File Organizer', minXp: 600 },
  { level: 4, title: 'Keyboard Crafter', minXp: 1100 },
  { level: 5, title: 'Cyber Guardian', minXp: 1800 },
  { level: 6, title: 'ICT Foundations Champion', minXp: 2600 },
];

export function computeGamificationStats(
  progressMap: Record<string, LessonProgressRecord>,
  badges: BadgeRecord[],
  downloadedCount: number,
  arcadeBonusXp = 0
): { levelInfo: LevelInfo; streakDays: number; quests: DailyQuest[] } {
  const records = Object.values(progressMap);
  const completedCount = records.filter((r) => r.completed).length;
  const masteredCount = records.filter((r) => r.mastered).length;
  const simCount = records.filter((r) => r.simulationCompleted).length;
  const highScoreCount = records.filter((r) => r.bestScore >= 80).length;

  const xp =
    completedCount * 80 +
    masteredCount * 90 +
    simCount * 40 +
    badges.length * 60 +
    Math.min(downloadedCount, 5) * 15 +
    arcadeBonusXp;

  let current = LEVELS[0];
  let next = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || { level: current.level + 1, title: 'Master Mentor', minXp: current.minXp + 1000 };
    }
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const progressPercent = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));

  // Count distinct active days for personal learning streak
  const activeDates = new Set(
    records
      .map((r) => (r.updatedAt ? r.updatedAt.slice(0, 10) : ''))
      .filter(Boolean)
  );
  const streakDays = Math.max(completedCount > 0 ? 1 : 0, activeDates.size);

  const quests: DailyQuest[] = [
    {
      id: 'q-sim',
      title: 'Hands-On Explorer',
      description: 'Complete at least 1 interactive simulation inside any lesson.',
      xpReward: 50,
      done: simCount >= 1,
      progressText: `${Math.min(simCount, 1)} / 1`,
    },
    {
      id: 'q-quiz',
      title: 'Accuracy Star',
      description: 'Score 80% or higher on any lesson quiz.',
      xpReward: 75,
      done: highScoreCount >= 1,
      progressText: `${Math.min(highScoreCount, 1)} / 1`,
    },
    {
      id: 'q-offline',
      title: 'Offline Ready',
      description: 'Save at least 1 lesson pack for offline learning.',
      xpReward: 30,
      done: downloadedCount >= 1,
      progressText: `${Math.min(downloadedCount, 1)} / 1`,
    },
  ];

  return {
    levelInfo: {
      level: current.level,
      title: current.title,
      xp,
      currentLevelMinXp: current.minXp,
      nextLevelXp: next.minXp,
      progressPercent,
    },
    streakDays,
    quests,
  };
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  return audioCtx;
}

export function playCelebrationChime(kind: 'step' | 'mastery' = 'step'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const notes = kind === 'mastery' ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.08, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.26);
    });
  } catch {
    // ignore audio restrictions
  }
}

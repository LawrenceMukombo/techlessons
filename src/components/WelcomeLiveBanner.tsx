import React, { useEffect, useState } from 'react';
import { Clock, Calendar, Users, MessageSquarePlus, Sparkles } from 'lucide-react';
import type { AppLocale, OnlineUserItem, UserProfile } from '../../shared/types';
import { getLocalePack } from '../i18n/translations';

interface Props {
  user: UserProfile | null;
  isGuest: boolean;
  locale?: AppLocale;
  onlineUsers: OnlineUserItem[];
  availability: 'available' | 'focus';
  onToggleAvailability: () => void;
  onOpenCollaborate: (recipientId?: string) => void;
  onOpenProfile: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase() || 'DS';
}

function getGreeting(hour: number, locale: AppLocale): string {
  const pack = getLocalePack(locale);
  if (hour < 12) return pack.greetingMorning;
  if (hour < 17) return pack.greetingAfternoon;
  return pack.greetingEvening;
}

export const WelcomeLiveBanner: React.FC<Props> = ({
  user,
  isGuest,
  locale = 'en',
  onlineUsers,
  availability,
  onToggleAvailability,
  onOpenCollaborate,
  onOpenProfile,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formattedTime = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const displayName = isGuest ? 'Guest Learner' : user?.displayName || 'Learner';
  const greeting = getGreeting(now.getHours(), locale);
  const onlineCount = Math.max(isGuest ? 1 : 0, onlineUsers.length);

  return (
    <section
      aria-label="Welcome banner and live status"
      className="no-print mb-6 overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-800 via-emerald-700 to-indigo-800 p-5 text-white shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: User Profile & Greeting */}
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onOpenProfile}
            title="Open your profile"
            className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-2 border-white/40 bg-white/15 text-base font-extrabold text-white shadow backdrop-blur hover:bg-white/25"
          >
            {getInitials(displayName)}
            <span
              className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-teal-800 ${
                availability === 'available' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              title={availability === 'available' ? 'Online & Available' : 'Focus Mode'}
            />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                <Sparkles className="h-3 w-3" /> DigiSpark
              </span>
              {user && !isGuest && (
                <span className="rounded-full bg-slate-950/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-100">
                  {user.role}
                </span>
              )}
            </div>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {greeting}, {displayName}!
            </h1>
            {user && !isGuest && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-teal-100">
                <span>@{user.username}</span>
                <span>•</span>
                <button
                  type="button"
                  onClick={onToggleAvailability}
                  className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-white/25"
                >
                  {availability === 'available' ? '🟢 Available for Collaboration' : '🟡 Focus Mode'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Ticking Date/Time + Online Users Pill */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Live Date & Ticking Clock to the second */}
          <div className="rounded-xl border border-white/20 bg-slate-950/30 px-4 py-2.5 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-100">
              <Calendar className="h-3.5 w-3.5 text-amber-300" />
              <span>{formattedDate}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-lg font-extrabold tracking-wider text-white">
              <Clock className="h-4 w-4 text-emerald-300" />
              <span aria-live="off">{formattedTime}</span>
            </div>
          </div>

          {/* Online Users Counter & Quick Collaborate CTA */}
          {!isGuest && (
            <button
              type="button"
              onClick={() => onOpenCollaborate()}
              className="flex items-center gap-3 rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-left backdrop-blur-sm transition hover:bg-white/25"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <Users className="h-3.5 w-3.5" />
                  <span>{onlineCount} Online Now</span>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  {onlineUsers.slice(0, 4).map((ou) => (
                    <span
                      key={ou.id}
                      title={`${ou.displayName} (${ou.role})`}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-white/60 bg-teal-900 text-[10px] font-extrabold text-white"
                    >
                      {getInitials(ou.displayName)}
                    </span>
                  ))}
                  {onlineCount > 4 && (
                    <span className="text-[11px] font-bold text-teal-100">+{onlineCount - 4}</span>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-sm">
                <MessageSquarePlus className="h-3.5 w-3.5" /> Collaborate
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

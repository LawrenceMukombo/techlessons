import React, { useState } from 'react';
import { Contrast, BookOpen, Volume2, Wifi, WifiOff, RefreshCw, Type, Moon, Sun, Search, Globe, Download, CheckCircle2, Smartphone, LogOut } from 'lucide-react';
import { AFRICAN_VOICES, getPreferredAfricanVoice, setPreferredVoice, stopSpeaking } from '../lib/speech';
import { LOCALE_PACKS } from '../i18n/translations';
import type { AppLocale } from '../../shared/types';
import { NotificationBell } from './NotificationBell';

export interface AccessibilityState {
  textSize: 'sm' | 'md' | 'lg' | 'xl';
  highContrast: boolean;
  darkMode?: boolean;
  simpleReadingMode: boolean;
  narrationEnabled: boolean;
}

interface Props {
  a11y: AccessibilityState;
  onChange: (next: Partial<AccessibilityState>) => void;
  isOnline: boolean;
  pendingSyncCount: number;
  onSyncNow: () => void;
  syncing: boolean;
  locale?: AppLocale;
  onChangeLocale?: (locale: AppLocale) => void;
  onOpenSearch?: () => void;
  notificationsEnabled?: boolean;
  onNavigateTab?: (tab: string) => void;
  offlineReady?: boolean;
  preparingOffline?: boolean;
  onPrepareFullOffline?: () => void;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  onSignOut?: () => void;
  signOutLabel?: string;
}

export const AccessibilityBar: React.FC<Props> = ({
  a11y,
  onChange,
  isOnline,
  pendingSyncCount,
  onSyncNow,
  syncing,
  locale = 'en',
  onChangeLocale,
  onOpenSearch,
  notificationsEnabled = false,
  onNavigateTab,
  offlineReady = false,
  preparingOffline = false,
  onPrepareFullOffline,
  canInstallPwa = false,
  onInstallPwa,
  onSignOut,
  signOutLabel = 'Sign Out',
}) => {
  const sizes: Array<AccessibilityState['textSize']> = ['sm', 'md', 'lg', 'xl'];
  const [selectedVoice, setSelectedVoice] = useState(getPreferredAfricanVoice());

  return (
    <div
      role="region"
      aria-label="Accessibility and connection controls"
      className="no-print hc-surface sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-4 py-2 text-xs text-slate-700 backdrop-blur-xs shadow-2xs"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
          <Type className="h-3.5 w-3.5" aria-hidden="true" />
          Text:
        </span>
        <div className="inline-flex rounded-md border border-slate-300 bg-slate-50 p-0.5" role="group" aria-label="Text size">
          {sizes.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onChange({ textSize: sz })}
              aria-pressed={a11y.textSize === sz}
              className={`rounded px-2 py-0.5 font-medium transition ${
                a11y.textSize === sz ? 'bg-teal-700 text-white' : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sz.toUpperCase()}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onChange({ darkMode: !a11y.darkMode, highContrast: false })}
          aria-pressed={Boolean(a11y.darkMode)}
          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition ${
            a11y.darkMode
              ? 'border-indigo-400 bg-slate-800 text-indigo-200'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          {a11y.darkMode ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
          {a11y.darkMode ? 'Light' : 'Dark'}
        </button>

        <button
          type="button"
          onClick={() => onChange({ highContrast: !a11y.highContrast, darkMode: false })}
          aria-pressed={a11y.highContrast}
          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition ${
            a11y.highContrast
              ? 'border-amber-400 bg-slate-900 text-amber-300'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
          High Contrast
        </button>

        <button
          type="button"
          onClick={() => onChange({ simpleReadingMode: !a11y.simpleReadingMode })}
          aria-pressed={a11y.simpleReadingMode}
          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition ${
            a11y.simpleReadingMode
              ? 'border-teal-600 bg-teal-50 text-teal-900'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Simple Reading
        </button>

        <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          Voice:
        </span>
        <select
          aria-label="Choose natural African narration voice"
          value={selectedVoice}
          onChange={(e) => {
            setSelectedVoice(e.target.value);
            setPreferredVoice(e.target.value);
            stopSpeaking();
          }}
          className="max-w-[220px] rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
        >
          {AFRICAN_VOICES.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-900"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
            <kbd className="hidden rounded border border-slate-300 bg-white px-1 text-[10px] sm:inline">Ctrl+K</kbd>
          </button>
        )}

        {onChangeLocale && (
          <label className="inline-flex items-center gap-1">
            <Globe className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <select
              aria-label="Choose display language"
              value={locale}
              onChange={(e) => onChangeLocale(e.target.value as AppLocale)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
            >
              {Object.values(LOCALE_PACKS).map((pack) => (
                <option key={pack.code} value={pack.code}>
                  {pack.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <NotificationBell enabled={notificationsEnabled} onNavigateTab={onNavigateTab} />

        {onPrepareFullOffline && (
          <button
            type="button"
            disabled={preparingOffline}
            onClick={onPrepareFullOffline}
            title="Cache all 102 lessons, 18 scam stories, games, and app screens for 100% offline use"
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-bold transition ${
              offlineReady
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                : 'border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100'
            }`}
          >
            {offlineReady ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Download className="h-3.5 w-3.5" />}
            {preparingOffline ? 'Caching...' : offlineReady ? '100% Offline Ready' : 'Make 100% Offline'}
          </button>
        )}

        {canInstallPwa && onInstallPwa && (
          <button
            type="button"
            onClick={onInstallPwa}
            className="inline-flex items-center gap-1 rounded-md bg-indigo-700 px-2.5 py-1 font-bold text-white hover:bg-indigo-800"
          >
            <Smartphone className="h-3.5 w-3.5" /> Install App
          </button>
        )}

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
            isOnline ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-100 text-amber-900'
          }`}
        >
          {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {isOnline ? 'Online' : 'Offline Mode'}
        </span>

        {pendingSyncCount > 0 && (
          <button
            type="button"
            disabled={!isOnline || syncing}
            onClick={onSyncNow}
            className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Sync {pendingSyncCount} pending
          </button>
        )}

        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            title="Sign Out / Switch Profile"
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 font-bold text-rose-800 transition hover:border-rose-300 hover:bg-rose-600 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{signOutLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};

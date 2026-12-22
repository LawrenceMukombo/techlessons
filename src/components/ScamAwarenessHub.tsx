import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldAlert,
  Heart,
  MessageSquare,
  Mic,
  Square,
  Languages,
  Send,
  Search,
  UserCheck,
  UserX,
  AlertTriangle,
  Lightbulb,
  Plus,
  X,
  EyeOff,
  Gamepad2,
  BookOpen,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { ScamCategoryId, ScamStoryRecord, UserProfile } from '../../shared/types';
import { ScamBusterGames } from './ScamBusterGames';

interface Props {
  user: UserProfile | null;
  isGuest: boolean;
  onEarnBonusXp?: (xp: number, reason: string) => void;
}

interface CategoryMeta {
  id: ScamCategoryId;
  label: string;
  shortDesc: string;
}

const VOICE_LANGUAGES = [
  { code: 'en-ZA', lang: 'en', label: 'English (African / Intl)' },
  { code: 'sw-KE', lang: 'sw', label: 'Kiswahili (auto-translate to English)' },
  { code: 'fr-FR', lang: 'fr', label: 'Français (auto-translate to English)' },
  { code: 'en-ZA', lang: 'bem', label: 'Icibemba (voice/text → English)' },
  { code: 'en-ZA', lang: 'nya', label: 'Chinyanja (voice/text → English)' },
  { code: 'en-ZA', lang: 'toi', label: 'Chitonga (voice/text → English)' },
  { code: 'zu-ZA', lang: 'zu', label: 'isiZulu (auto-translate to English)' },
];

interface SpeechRecLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ScamAwarenessHub: React.FC<Props> = ({ user, isGuest, onEarnBonusXp }) => {
  const [viewMode, setViewMode] = useState<'stories' | 'games'>('stories');
  const [stories, setStories] = useState<ScamStoryRecord[]>([]);
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [totalPublished, setTotalPublished] = useState(0);

  const [activeCat, setActiveCat] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'recent' | 'most_liked'>('recent');
  const [showComposer, setShowComposer] = useState(false);

  // Composer state
  const [category, setCategory] = useState<ScamCategoryId>('mobile_money');
  const [title, setTitle] = useState('');
  const [storyText, setStoryText] = useState('');
  const [originalTranscript, setOriginalTranscript] = useState('');
  const [lessonLearned, setLessonLearned] = useState('');
  const [redFlagsText, setRedFlagsText] = useState('');
  const [channel, setChannel] = useState('WhatsApp');
  const [amountLostHint, setAmountLostHint] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [customName, setCustomName] = useState(user?.displayName || '');
  const [inputMode, setInputMode] = useState<'typed' | 'voice'>('typed');

  // Voice recording & translation state
  const [voiceLangIdx, setVoiceLangIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef<SpeechRecLike | null>(null);

  // Comments & feedback state
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentAnon, setCommentAnon] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState('');

  const isStaff = !isGuest && (user?.role === 'teacher' || user?.role === 'admin');

  const loadStories = async () => {
    try {
      const qs = new URLSearchParams();
      if (activeCat !== 'all') qs.set('category', activeCat);
      if (search.trim()) qs.set('search', search.trim());
      qs.set('sort', sort);
      const res = await apiRequest<{
        stories: ScamStoryRecord[];
        categories: CategoryMeta[];
        categoryCounts: Record<string, number>;
        totalPublished: number;
      }>(`/api/scams?${qs.toString()}`);
      setStories(res.data.stories);
      setCategories(res.data.categories);
      setCategoryCounts(res.data.categoryCounts);
      setTotalPublished(res.data.totalPublished);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadStories();
  }, [activeCat, sort]);

  useEffect(() => {
    const id = window.setTimeout(loadStories, 250);
    return () => window.clearTimeout(id);
  }, [search]);

  useEffect(() => {
    if (user?.displayName && !customName) setCustomName(user.displayName);
  }, [user]);

  const startVoiceRecording = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceStatus(
        'Live voice transcription is supported in Chrome, Edge, and Safari. You can type or paste your story in any language below and click "Translate to English".'
      );
      return;
    }

    const chosen = VOICE_LANGUAGES[voiceLangIdx] || VOICE_LANGUAGES[0];
    const rec = new SpeechRec();
    rec.lang = chosen.code;
    rec.continuous = true;
    rec.interimResults = true;
    recognitionRef.current = rec;

    const baseText = storyText.trim() ? `${storyText.trim()} ` : '';
    rec.onresult = (ev) => {
      let full = '';
      for (let i = 0; i < ev.results.length; i++) {
        full += ev.results[i][0].transcript + ' ';
      }
      const combined = (baseText + full).trim();
      setStoryText(combined);
      setOriginalTranscript(combined);
      setInputMode('voice');
    };
    rec.onerror = (ev) => {
      setRecording(false);
      setVoiceStatus(`Voice capture paused (${ev.error || 'microphone permission needed'}). You can edit the text directly.`);
    };
    rec.onend = () => {
      setRecording(false);
    };

    try {
      rec.start();
      setRecording(true);
      setInputMode('voice');
      setVoiceStatus(`Listening in ${chosen.label}... Speak clearly about what happened, then click Stop.`);
    } catch {
      setRecording(false);
      setVoiceStatus('Could not start microphone. Check browser microphone permissions.');
    }
  };

  const stopVoiceRecording = async () => {
    recognitionRef.current?.stop();
    setRecording(false);
    const chosen = VOICE_LANGUAGES[voiceLangIdx] || VOICE_LANGUAGES[0];
    if (chosen.lang !== 'en' && storyText.trim()) {
      await handleTranslate();
    } else {
      setVoiceStatus('Voice note transcribed! Review or edit your story below before publishing.');
    }
  };

  const handleTranslate = async () => {
    const chosen = VOICE_LANGUAGES[voiceLangIdx] || VOICE_LANGUAGES[0];
    const textToTranslate = (originalTranscript || storyText).trim();
    if (!textToTranslate) return;
    setTranslating(true);
    try {
      const res = await apiRequest<{ translatedText: string; engine: string }>('/api/scams/translate', {
        method: 'POST',
        body: JSON.stringify({ text: textToTranslate, sourceLanguage: chosen.lang }),
      });
      setOriginalTranscript(textToTranslate);
      setStoryText(res.data.translatedText);
      setVoiceStatus(`Translated to English (${res.data.engine}). Feel free to polish before posting.`);
    } catch {
      setVoiceStatus('Translation offline — your original transcript is preserved below.');
    } finally {
      setTranslating(false);
    }
  };

  const handlePublishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || storyText.trim().length < 15) {
      setToast('Please enter a short headline and describe what happened (at least 15 characters).');
      return;
    }
    const chosen = VOICE_LANGUAGES[voiceLangIdx] || VOICE_LANGUAGES[0];
    const redFlags = redFlagsText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2)
      .slice(0, 6);

    try {
      await apiRequest('/api/scams', {
        method: 'POST',
        body: JSON.stringify({
          category,
          title: title.trim(),
          storyText: storyText.trim(),
          isAnonymous,
          authorName: isAnonymous ? undefined : customName.trim() || user?.displayName || 'Community Member',
          originalLanguage: chosen.lang,
          originalTranscript: originalTranscript.trim(),
          inputMode,
          redFlags,
          lessonLearned: lessonLearned.trim(),
          amountLostHint: amountLostHint.trim(),
          channel,
        }),
      });
      setTitle('');
      setStoryText('');
      setOriginalTranscript('');
      setLessonLearned('');
      setRedFlagsText('');
      setAmountLostHint('');
      setInputMode('typed');
      setVoiceStatus('');
      setShowComposer(false);
      setToast('Thank you! Your "How I Was Scammed" story is now live to protect others.');
      await loadStories();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to publish story.');
    }
  };

  const handleLike = async (storyId: string) => {
    setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, likesCount: s.likesCount + 1 } : s)));
    try {
      const res = await apiRequest<{ likesCount: number }>(`/api/scams/${storyId}/like`, { method: 'POST' });
      setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, likesCount: res.data.likesCount } : s)));
    } catch {
      // keep optimistic like
    }
  };

  const handleComment = async (storyId: string) => {
    const body = (commentDrafts[storyId] || '').trim();
    if (!body) return;
    try {
      await apiRequest(`/api/scams/${storyId}/comments`, {
        method: 'POST',
        body: JSON.stringify({
          body,
          isAnonymous: Boolean(commentAnon[storyId]),
          authorName: user?.displayName || 'Community Reader',
        }),
      });
      setCommentDrafts((prev) => ({ ...prev, [storyId]: '' }));
      await loadStories();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to add comment.');
    }
  };

  const handleHideStory = async (storyId: string) => {
    try {
      await apiRequest(`/api/scams/${storyId}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'hidden' }),
      });
      setToast('Story hidden by moderator.');
      await loadStories();
    } catch {
      // ignore
    }
  };

  const catLabelMap = new Map(categories.map((c) => [c.id, c.label]));

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-700 via-amber-700 to-teal-800 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">
              <ShieldAlert className="h-4 w-4 text-amber-300" /> Community Scam Shield • {totalPublished} Real-World Stories
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">How I Was Scammed — Bust Scams, Break the Silence</h1>
            <p className="text-xs leading-relaxed text-white/90">
              Never feel ashamed or embarrassed if a scammer tricked you—they use professional manipulation tactics on people of all ages.
              Every story you share (anonymously or with your name, typed or via voice note) helps someone else dodge the trap. Play our Scam Buster games to train your instincts!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setViewMode('games');
                setShowComposer(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold shadow transition ${
                viewMode === 'games' ? 'bg-amber-300 text-slate-950' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Gamepad2 className="h-4 w-4" /> Play Scam Buster Games
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('stories');
                setShowComposer((s) => !s);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-rose-800 shadow hover:bg-amber-50"
            >
              {showComposer ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showComposer ? 'Close Form' : 'Share Your Experience'}
            </button>
          </div>
        </div>

        {/* Sub-tab bar */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/20 pt-3">
          <button
            type="button"
            onClick={() => setViewMode('stories')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'stories' ? 'bg-white text-teal-900' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" /> Survivor Stories &amp; Warnings ({totalPublished})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('games')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'games' ? 'bg-white text-indigo-900' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" /> Scam Buster Games &amp; Anti-Stigma Pledge
          </button>
        </div>
      </section>

      {toast && <div className="rounded-xl bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-900">{toast}</div>}

      {viewMode === 'games' && (
        <ScamBusterGames
          isAdmin={Boolean(!isGuest && user?.role === 'admin')}
          onEarnBonusXp={onEarnBonusXp}
          onJumpToShare={() => {
            setViewMode('stories');
            setShowComposer(true);
          }}
        />
      )}

      {viewMode === 'stories' && (
        <div className="space-y-6">
          {/* Anti-Stigma Encouragement Strip */}
          <div className="hc-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
            <div>
              <strong>Zero Stigma. Zero Embarrassment.</strong> Getting targeted by a scammer is never something to hide—speaking up turns a painful experience into a shield for your whole community.
            </div>
            <button
              type="button"
              onClick={() => setViewMode('games')}
              className="shrink-0 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
            >
              Train in Scam Buster Games →
            </button>
          </div>

      {/* Share Your Experience Composer (Typed OR Voice Note -> Transcribe & Translate) */}
      {showComposer && (
        <form
          onSubmit={handlePublishStory}
          className="hc-surface rounded-2xl border-2 border-teal-200 bg-white p-6 shadow-md space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Share Your "How I Was Scammed" Story</h2>
              <p className="text-xs text-slate-500">
                Never include real passwords, full bank numbers, or private phone numbers. Focus on how the scam worked!
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setIsAnonymous(true)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-bold ${
                  isAnonymous ? 'bg-slate-900 text-white' : 'text-slate-700'
                }`}
              >
                <UserX className="h-3.5 w-3.5" /> Stay Anonymous
              </button>
              <button
                type="button"
                onClick={() => setIsAnonymous(false)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-bold ${
                  !isAnonymous ? 'bg-teal-700 text-white' : 'text-slate-700'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" /> Share My Name
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-slate-700">Scam Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ScamCategoryId)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-slate-700">Channel Used</span>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                {['WhatsApp', 'SMS & Phone Call', 'Phone Call', 'Facebook Marketplace', 'Instagram', 'Email', 'Website', 'In-Person / Booth'].map(
                  (ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  )
                )}
              </select>
            </label>
            {!isAnonymous ? (
              <label className="space-y-1 text-xs">
                <span className="font-bold text-slate-700">Your Name to Display</span>
                <input
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Chanda M."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </label>
            ) : (
              <label className="space-y-1 text-xs">
                <span className="font-bold text-slate-700">Amount Lost (Optional)</span>
                <input
                  value={amountLostHint}
                  onChange={(e) => setAmountLostHint(e.target.value)}
                  placeholder="e.g. ZMW 500 or Prevented"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </label>
            )}
          </div>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline: e.g. Fake Mobile Money Reversal Call That Nearly Fooled Me"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
          />

          {/* Voice Note Recording, Transcription & Translation Bar */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-950">
                <Mic className="h-4 w-4 text-indigo-700" /> Record a Voice Note (Auto-Transcribe &amp; Translate to English)
              </div>
              <select
                aria-label="Spoken language for voice note"
                value={voiceLangIdx}
                onChange={(e) => setVoiceLangIdx(Number(e.target.value))}
                className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
              >
                {VOICE_LANGUAGES.map((v, idx) => (
                  <option key={v.label} value={idx}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!recording ? (
                <button
                  type="button"
                  onClick={startVoiceRecording}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                >
                  <Mic className="h-3.5 w-3.5" /> Start Voice Note
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopVoiceRecording}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white animate-pulse"
                >
                  <Square className="h-3.5 w-3.5" /> Stop &amp; Transcribe
                </button>
              )}
              <button
                type="button"
                disabled={translating || !storyText.trim()}
                onClick={handleTranslate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
              >
                <Languages className="h-3.5 w-3.5" /> {translating ? 'Translating...' : 'Translate to English'}
              </button>
            </div>
            {voiceStatus && <p className="text-[11px] font-semibold text-indigo-900">{voiceStatus}</p>}
          </div>

          <textarea
            required
            rows={5}
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            placeholder="Describe step by step what happened so others can recognize this trick..."
            className="w-full rounded-xl border border-slate-300 p-3.5 text-xs leading-relaxed"
          />

          <div className="grid gap-3 md:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-slate-700">Red Flags to Watch Out For (comma separated)</span>
              <input
                value={redFlagsText}
                onChange={(e) => setRedFlagsText(e.target.value)}
                placeholder="e.g. Urgent deadline, Asked for OTP, Strange link"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-slate-700">Key Lesson / Advice for Others</span>
              <input
                value={lessonLearned}
                onChange={(e) => setLessonLearned(e.target.value)}
                placeholder="e.g. Always check your real USSD balance before refunding"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
            >
              <Send className="h-3.5 w-3.5" /> Publish Scam Warning
            </button>
          </div>
        </form>
      )}

      {/* Search, Sort & Category Filter Pills */}
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scams (e.g. mobile money, AnyDesk, AI voice, job, WhatsApp)..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => setSort('recent')}
              className={`rounded-lg px-3 py-1 font-bold ${sort === 'recent' ? 'bg-teal-700 text-white' : 'text-slate-700'}`}
            >
              Newest
            </button>
            <button
              type="button"
              onClick={() => setSort('most_liked')}
              className={`rounded-lg px-3 py-1 font-bold ${sort === 'most_liked' ? 'bg-teal-700 text-white' : 'text-slate-700'}`}
            >
              Most Helpful
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCat('all')}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              activeCat === 'all' ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories ({totalPublished})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              title={cat.shortDesc}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                activeCat === cat.id ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label} ({categoryCounts[cat.id] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Categorized Story Feed */}
      <div className="space-y-4">
        {stories.map((story) => {
          const commentsOpen = Boolean(expandedComments[story.id]);
          const limitReached = story.commentCount >= story.commentLimit;
          return (
            <article
              key={story.id}
              className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-extrabold text-rose-800">
                      {catLabelMap.get(story.category) || story.category}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                      {story.channel}
                    </span>
                    {story.inputMode === 'voice' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 font-bold text-indigo-800">
                        <Mic className="h-3 w-3" /> Voice Transcribed
                      </span>
                    )}
                    {story.amountLostHint && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-900">
                        Impact: {story.amountLostHint}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{story.title}</h3>
                  <div className="text-[11px] text-slate-500">
                    Shared by <strong>{story.authorDisplayName}</strong> •{' '}
                    {new Date(story.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {isStaff && (
                  <button
                    type="button"
                    onClick={() => handleHideStory(story.id)}
                    title="Hide post (Moderator)"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-800"
                  >
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </button>
                )}
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{story.storyText}</p>

              {story.originalTranscript && story.originalTranscript !== story.storyText && (
                <details className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <summary className="cursor-pointer font-bold text-indigo-800">
                    View original voice transcript ({story.originalLanguage})
                  </summary>
                  <p className="mt-1 italic">{story.originalTranscript}</p>
                </details>
              )}

              {story.redFlags.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" /> Red Flags to Spot
                  </div>
                  <ul className="list-disc pl-5 text-xs text-amber-950 space-y-0.5">
                    {story.redFlags.map((rf, i) => (
                      <li key={i}>{rf}</li>
                    ))}
                  </ul>
                </div>
              )}

              {story.lessonLearned && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                  <span className="inline-flex items-center gap-1 font-extrabold text-emerald-900">
                    <Lightbulb className="h-3.5 w-3.5 text-emerald-600" /> How to Stay Safe:
                  </span>{' '}
                  {story.lessonLearned}
                </div>
              )}

              {/* Actions: Unlimited Likes + Max 10 Comments */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLike(story.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-extrabold text-rose-800 transition hover:bg-rose-100 active:scale-95"
                    title="Tap as many times as you like to boost this warning!"
                  >
                    <Heart className="h-4 w-4 fill-rose-500 text-rose-600" /> Helpful ({story.likesCount})
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedComments((prev) => ({ ...prev, [story.id]: !prev[story.id] }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <MessageSquare className="h-4 w-4" /> Comments ({story.commentCount}/{story.commentLimit})
                  </button>
                </div>
                {limitReached && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                    10 / 10 comment limit reached
                  </span>
                )}
              </div>

              {/* Comments Drawer */}
              {commentsOpen && (
                <div className="space-y-3 rounded-xl bg-slate-50 p-3.5">
                  {story.comments.length === 0 ? (
                    <div className="text-xs text-slate-500">No comments yet — share a supportive tip or takeaway!</div>
                  ) : (
                    <div className="space-y-2">
                      {story.comments.map((c) => (
                        <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <strong className="text-slate-800">{c.authorDisplayName}</strong>
                            <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="mt-1 text-slate-700">{c.body}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {!limitReached ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          value={commentDrafts[story.id] || ''}
                          onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [story.id]: e.target.value }))}
                          placeholder="Add a helpful comment or safety tip (max 10 comments per story)..."
                          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleComment(story.id)}
                          className="rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                        >
                          Post
                        </button>
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600">
                        <input
                          type="checkbox"
                          checked={Boolean(commentAnon[story.id])}
                          onChange={(e) => setCommentAnon((prev) => ({ ...prev, [story.id]: e.target.checked }))}
                        />
                        Post comment anonymously
                      </label>
                    </div>
                  ) : (
                    <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                      This story has reached the maximum of 10 comments. You can still tap Helpful to boost awareness!
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
        </div>
      )}
    </div>
  );
};

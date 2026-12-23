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
  PhoneCall,
  Copy,
  Check,
  ExternalLink,
  Share2,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { enqueueOfflineMutation } from '../lib/offline';
import type { AntiFraudHelplineRecord, ScamCategoryId, ScamStoryRecord, UserProfile } from '../../shared/types';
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

interface HelplineItem {
  id: string;
  agency: string;
  category: 'National Cybercrime & Police' | 'Mobile Money Fraud Lines';
  primaryNumber: string;
  dialHref: string;
  altNumber?: string;
  altDialHref?: string;
  ussdOrWeb?: string;
  description: string;
}

const ANTI_FRAUD_HELPLINES: HelplineItem[] = [
  {
    id: 'hl-zicta',
    agency: 'ZICTA — Cybercrime & Scam Reporting (Toll-Free)',
    category: 'National Cybercrime & Police',
    primaryNumber: '7070',
    dialHref: 'tel:7070',
    altNumber: '+260 211 378 200',
    altDialHref: 'tel:+260211378200',
    ussdOrWeb: 'Dial *707# to report/block scam numbers • info@zicta.zm',
    description: 'Official Zambia ICT regulator toll-free line for mobile scams, SIM swaps, phishing SMS, and online fraud.',
  },
  {
    id: 'hl-police-emerg',
    agency: 'Zambia Police — Emergency & Anti-Fraud Unit',
    category: 'National Cybercrime & Police',
    primaryNumber: '991',
    dialHref: 'tel:991',
    altNumber: '+260 211 253 161',
    altDialHref: 'tel:+260211253161',
    ussdOrWeb: 'General Emergency: 999 • antifrauds.lusaka@zambiapolice.org.zm',
    description: 'Call 991/999 for urgent emergencies or +260 211 253 161 for the Police Headquarters Anti-Fraud & Cyber Crime Unit.',
  },
  {
    id: 'hl-airtel',
    agency: 'Airtel Money Zambia — Fraud & Account Freeze',
    category: 'Mobile Money Fraud Lines',
    primaryNumber: '111',
    dialHref: 'tel:111',
    altNumber: '+260 977 770 097',
    altDialHref: 'tel:+260977770097',
    ussdOrWeb: 'AirtelCustomerServices@zm.airtel.com',
    description: 'Call immediately to freeze a compromised Airtel Money wallet, report a wrong transfer trick, or block a SIM swap.',
  },
  {
    id: 'hl-mtn',
    agency: 'MTN MoMo Zambia — Fraud & Customer Care',
    category: 'Mobile Money Fraud Lines',
    primaryNumber: '215',
    dialHref: 'tel:215',
    altNumber: '+260 966 750 750',
    altDialHref: 'tel:+260966750750',
    ussdOrWeb: 'Alt short code: 303 • MoMoSupport.ZM@mtn.com',
    description: 'Report suspected MTN MoMo fraud, unauthorized withdrawals, or spoofed deposit SMS messages right away.',
  },
  {
    id: 'hl-zamtel',
    agency: 'Zamtel Money — Fraud & Support Line',
    category: 'Mobile Money Fraud Lines',
    primaryNumber: '111',
    dialHref: 'tel:111',
    altNumber: '+260 211 333 152',
    altDialHref: 'tel:+260211333152',
    ussdOrWeb: 'WhatsApp Support: +260 956 200 000',
    description: 'Contact Zamtel support immediately to secure your Zamtel Money wallet or report scam calls.',
  },
];

export const ScamAwarenessHub: React.FC<Props> = ({ user, isGuest, onEarnBonusXp }) => {
  const [viewMode, setViewMode] = useState<'stories' | 'games' | 'helplines'>('stories');
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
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
  const [sharedStoryId, setSharedStoryId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  // Dynamic Multi-Country Anti-Fraud Helplines + Admin Builder
  const [helplines, setHelplines] = useState<AntiFraudHelplineRecord[]>([]);
  const [showAddHelpline, setShowAddHelpline] = useState(false);
  const [hlCountry, setHlCountry] = useState('Zambia');
  const [hlAgency, setHlAgency] = useState('');
  const [hlCategory, setHlCategory] = useState('National Cybercrime & Police');
  const [hlPrimary, setHlPrimary] = useState('');
  const [hlAlt, setHlAlt] = useState('');
  const [hlExtra, setHlExtra] = useState('');
  const [hlDesc, setHlDesc] = useState('');

  const isStaff = !isGuest && (user?.role === 'teacher' || user?.role === 'admin');
  const isAdmin = !isGuest && user?.role === 'admin';

  const loadHelplines = async () => {
    try {
      const res = await apiRequest<{ helplines: AntiFraudHelplineRecord[] }>('/api/scams/helplines');
      if (res.data.helplines?.length) setHelplines(res.data.helplines);
    } catch {
      // fallback to built-in Zambia helplines offline
    }
  };

  useEffect(() => {
    loadHelplines();
  }, []);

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

      // Client-side filter fallback guarantees category/search filtering works even when offline SW serves cached /api/scams
      let list = res.data.stories;
      if (activeCat !== 'all') {
        list = list.filter((s) => s.category === activeCat);
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        list = list.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.storyText.toLowerCase().includes(q) ||
            s.lessonLearned.toLowerCase().includes(q) ||
            s.channel.toLowerCase().includes(q)
        );
      }
      if (sort === 'most_liked') {
        list = [...list].sort((a, b) => b.likesCount - a.likesCount);
      }
      setStories(list);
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

    const payloadObj = {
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
    };

    let syncedOnline = false;
    try {
      await apiRequest('/api/scams', {
        method: 'POST',
        body: JSON.stringify(payloadObj),
      });
      syncedOnline = true;
      setToast('Thank you! Your "How I Was Scammed" story is now live to protect others.');
    } catch {
      await enqueueOfflineMutation({
        url: '/api/scams',
        method: 'POST',
        body: JSON.stringify(payloadObj),
        label: `Scam story: ${title.trim()}`,
      });
      setStories((prev) => [
        {
          id: `offline-${Date.now()}`,
          isAnonymous,
          authorDisplayName: isAnonymous ? 'Anonymous Survivor' : customName.trim() || user?.displayName || 'Community Member',
          category,
          title: title.trim(),
          storyText: storyText.trim(),
          originalLanguage: chosen.lang,
          originalTranscript: originalTranscript.trim(),
          inputMode,
          redFlags,
          lessonLearned: lessonLearned.trim(),
          amountLostHint: amountLostHint.trim(),
          channel,
          likesCount: 1,
          status: 'published',
          createdAt: new Date().toISOString(),
          comments: [],
          commentCount: 0,
          commentLimit: 10,
        },
        ...prev,
      ]);
      setToast('Saved offline! Your scam warning is visible now and will sync automatically when internet returns.');
    }
    setTitle('');
    setStoryText('');
    setOriginalTranscript('');
    setLessonLearned('');
    setRedFlagsText('');
    setAmountLostHint('');
    setInputMode('typed');
    setVoiceStatus('');
    setShowComposer(false);
    if (syncedOnline) {
      await loadStories();
    }
  };

  const handleLike = async (storyId: string) => {
    setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, likesCount: s.likesCount + 1 } : s)));
    try {
      const res = await apiRequest<{ likesCount: number }>(`/api/scams/${storyId}/like`, { method: 'POST' });
      setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, likesCount: res.data.likesCount } : s)));
    } catch {
      await enqueueOfflineMutation({ url: `/api/scams/${storyId}/like`, method: 'POST', label: 'Scam helpful like' });
    }
  };

  const handleComment = async (storyId: string) => {
    const body = (commentDrafts[storyId] || '').trim();
    if (!body) return;
    const payload = {
      body,
      isAnonymous: Boolean(commentAnon[storyId]),
      authorName: user?.displayName || 'Community Reader',
    };
    try {
      await apiRequest(`/api/scams/${storyId}/comments`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setCommentDrafts((prev) => ({ ...prev, [storyId]: '' }));
      await loadStories();
    } catch (err) {
      if (!navigator.onLine) {
        await enqueueOfflineMutation({
          url: `/api/scams/${storyId}/comments`,
          method: 'POST',
          body: JSON.stringify(payload),
          label: 'Scam comment',
        });
        setStories((prev) =>
          prev.map((s) =>
            s.id === storyId
              ? {
                  ...s,
                  commentCount: s.commentCount + 1,
                  comments: [
                    ...s.comments,
                    {
                      id: `offline-cmt-${Date.now()}`,
                      storyId,
                      isAnonymous: payload.isAnonymous,
                      authorDisplayName: payload.isAnonymous ? 'Anonymous Reader' : payload.authorName,
                      body,
                      createdAt: new Date().toISOString(),
                    },
                  ],
                }
              : s
          )
        );
        setCommentDrafts((prev) => ({ ...prev, [storyId]: '' }));
        setToast('Comment saved offline — will sync automatically when connected.');
      } else {
        setToast(err instanceof Error ? err.message : 'Unable to add comment.');
      }
    }
  };

  const handleAddHelpline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hlAgency.trim() || !hlPrimary.trim()) return;
    try {
      await apiRequest('/api/scams/helplines', {
        method: 'POST',
        body: JSON.stringify({
          country: hlCountry.trim() || 'Zambia',
          agency: hlAgency.trim(),
          category: hlCategory.trim(),
          primaryNumber: hlPrimary.trim(),
          altNumber: hlAlt.trim(),
          ussdOrWeb: hlExtra.trim(),
          description: hlDesc.trim(),
        }),
      });
      setHlAgency('');
      setHlPrimary('');
      setHlAlt('');
      setHlExtra('');
      setHlDesc('');
      setShowAddHelpline(false);
      setToast('New Anti-Fraud Helpline added!');
      await loadHelplines();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to add helpline.');
    }
  };

  const handleShareWarning = (story: ScamStoryRecord) => {
    const alertText =
      `🚨 SCAM WARNING (${story.channel}): ${story.title}\n\n` +
      `${story.storyText.slice(0, 260)}${story.storyText.length > 260 ? '...' : ''}\n\n` +
      (story.lessonLearned ? `🛡️ How to stay safe: ${story.lessonLearned}\n\n` : '') +
      `📞 Zambia Anti-Fraud: ZICTA 7070 | Police 991 | HQ +260 211 253 161\n` +
      `Shared via DigiSpark Scam Shield`;
    void navigator.clipboard?.writeText(alertText);
    setSharedStoryId(story.id);
    setToast('Formatted WhatsApp/SMS scam warning copied to clipboard — paste to warn your family & friends!');
    setTimeout(() => setSharedStoryId(null), 2500);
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
          <button
            type="button"
            onClick={() => setViewMode('helplines')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'helplines' ? 'bg-white text-rose-900' : 'bg-rose-950/40 text-amber-200 hover:bg-rose-950/60'
            }`}
          >
            <PhoneCall className="h-3.5 w-3.5" /> Anti-Fraud Helplines (Call Now)
          </button>
        </div>
      </section>

      {/* Quick Emergency Anti-Fraud Call Strip (Always Visible) */}
      <div className="hc-surface flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 font-bold text-rose-950">
          <PhoneCall className="h-4 w-4 text-rose-600" />
          <span>Scammed right now? Call official help immediately:</span>
          <a href="tel:7070" className="rounded-lg bg-rose-700 px-2.5 py-1 font-extrabold text-white hover:bg-rose-800">
            ZICTA: 7070
          </a>
          <a href="tel:991" className="rounded-lg bg-slate-900 px-2.5 py-1 font-extrabold text-white hover:bg-slate-800">
            Police: 991
          </a>
          <a href="tel:+260211253161" className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 font-extrabold text-rose-900 hover:bg-rose-100">
            Anti-Fraud HQ: +260 211 253 161
          </a>
        </div>
        <button
          type="button"
          onClick={() => setViewMode('helplines')}
          className="font-extrabold text-rose-800 underline hover:text-rose-950"
        >
          View all numbers (Airtel, MTN, Zamtel) →
        </button>
      </div>

      {toast && <div className="rounded-xl bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-900">{toast}</div>}

      {viewMode === 'helplines' && (
        <div className="space-y-5">
          <section className="hc-surface rounded-2xl border-2 border-rose-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <PhoneCall className="h-5 w-5 text-rose-600" /> Official Anti-Fraud &amp; Cybercrime Phone Numbers
                </h2>
                <p className="text-xs text-slate-600">
                  Tap any number on mobile to call directly, or copy it to your phone. Remember: real agents will <strong>NEVER</strong> ask for your PIN, password, or SMS OTP!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowAddHelpline((s) => !s)}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-teal-800"
                  >
                    {showAddHelpline ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    {showAddHelpline ? 'Close' : 'Admin: + Add Helpline'}
                  </button>
                )}
                <a
                  href="https://csa.gov.zm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-teal-300 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-teal-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Zambia Cyber Security Agency (csa.gov.zm)
                </a>
              </div>
            </div>

            {isAdmin && showAddHelpline && (
              <form
                onSubmit={handleAddHelpline}
                className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-2.5"
              >
                <div className="text-xs font-extrabold text-teal-950">Add Official Anti-Fraud Helpline (Any Country)</div>
                <div className="grid gap-2 md:grid-cols-3">
                  <input
                    value={hlCountry}
                    onChange={(e) => setHlCountry(e.target.value)}
                    placeholder="Country (e.g. Zambia, Kenya)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    value={hlAgency}
                    onChange={(e) => setHlAgency(e.target.value)}
                    placeholder="Agency / Bank / Mobile Network Name"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                  />
                  <input
                    value={hlCategory}
                    onChange={(e) => setHlCategory(e.target.value)}
                    placeholder="Category (e.g. Bank Fraud Line)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    required
                    value={hlPrimary}
                    onChange={(e) => setHlPrimary(e.target.value)}
                    placeholder="Primary Short Code or Phone"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                  />
                  <input
                    value={hlAlt}
                    onChange={(e) => setHlAlt(e.target.value)}
                    placeholder="Alt Direct Phone (optional)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                  />
                  <input
                    value={hlExtra}
                    onChange={(e) => setHlExtra(e.target.value)}
                    placeholder="USSD / Email / WhatsApp (optional)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <input
                  value={hlDesc}
                  onChange={(e) => setHlDesc(e.target.value)}
                  placeholder="Short guidance on when to call this number..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-teal-700 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-teal-800"
                >
                  Save Helpline
                </button>
              </form>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {(helplines.length > 0
                ? helplines.map((h) => ({
                    id: h.id,
                    agency: `${h.agency} (${h.country})`,
                    category: h.category,
                    primaryNumber: h.primaryNumber,
                    dialHref: `tel:${h.primaryNumber.replace(/[^+\d*#]/g, '')}`,
                    altNumber: h.altNumber || undefined,
                    altDialHref: h.altNumber ? `tel:${h.altNumber.replace(/[^+\d*#]/g, '')}` : undefined,
                    ussdOrWeb: h.ussdOrWeb || undefined,
                    description: h.description,
                  }))
                : ANTI_FRAUD_HELPLINES
              ).map((hl) => (
                <div
                  key={hl.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-900">
                      {hl.category}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900">{hl.agency}</h3>
                    <p className="text-xs text-slate-600">{hl.description}</p>
                    {hl.ussdOrWeb && <p className="text-[11px] font-semibold text-teal-800">{hl.ussdOrWeb}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={hl.dialHref}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
                    >
                      <PhoneCall className="h-3.5 w-3.5" /> Call {hl.primaryNumber}
                    </a>
                    {hl.altNumber && hl.altDialHref && (
                      <a
                        href={hl.altDialHref}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      >
                        <PhoneCall className="h-3.5 w-3.5 text-teal-700" /> {hl.altNumber}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const num = hl.altNumber || hl.primaryNumber;
                        void navigator.clipboard?.writeText(num);
                        setCopiedPhone(hl.id);
                        setTimeout(() => setCopiedPhone(null), 2000);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                    >
                      {copiedPhone === hl.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="hc-surface rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-2">
            <h3 className="text-sm font-extrabold text-emerald-950">First 5 Minutes Action Checklist If You Were Scammed</h3>
            <ol className="list-decimal space-y-1 pl-5 text-xs text-emerald-950">
              <li><strong>Freeze your account immediately:</strong> Call your mobile money provider (Airtel 111 / MTN 215 / Zamtel 111) or your bank’s official card-blocking line.</li>
              <li><strong>Change compromised passwords &amp; PINs:</strong> Update your mobile money PIN, banking password, and enable 2-Step Verification on WhatsApp.</li>
              <li><strong>Save all evidence:</strong> Screenshot the scammer’s phone number, SMS, WhatsApp chat, and transaction ID—do not delete them.</li>
              <li><strong>Report officially:</strong> Dial <strong>7070</strong> or <strong>*707#</strong> (ZICTA) and report to Zambia Police Anti-Fraud Unit (<strong>+260 211 253 161</strong> or <strong>991</strong>).</li>
              <li><strong>Break the silence without shame:</strong> Share your story anonymously in DigiSpark so nobody else falls for the same scammer!</li>
            </ol>
          </section>
        </div>
      )}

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
                  <button
                    type="button"
                    onClick={() => handleShareWarning(story)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-900 hover:bg-teal-100"
                    title="Copy a formatted scam alert to share on WhatsApp or SMS"
                  >
                    {sharedStoryId === story.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> Alert Copied!
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" /> Share Alert
                      </>
                    )}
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

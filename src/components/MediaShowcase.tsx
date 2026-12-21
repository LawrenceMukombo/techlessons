import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  Film,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type { LessonItem } from '../../shared/types';
import { isSpeechSupported, prefetchAfricanSpeech, speakNaturalAfrican, stopSpeaking, unlockAudio } from '../lib/speech';
import { RichText } from './RichText';

interface Props {
  lesson: LessonItem;
  onMediaExplored?: () => void;
}

interface Hotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  tip: string;
}

const MODULE_HOTSPOTS: Record<string, Hotspot[]> = {
  'mod-computer-basics': [
    { id: 'h1', x: 24, y: 42, label: 'Monitor / Screen', tip: 'Output device that displays text, pictures, and videos.' },
    { id: 'h2', x: 52, y: 66, label: 'Keyboard', tip: 'Input device used to type letters, numbers, and shortcuts.' },
    { id: 'h3', x: 76, y: 72, label: 'Mouse / Pointer', tip: 'Input device for clicking, selecting, and opening menus.' },
    { id: 'h4', x: 82, y: 36, label: 'USB & Audio', tip: 'Ports and headphones connect portable storage and sound.' },
  ],
  'mod-files-folders': [
    { id: 'f1', x: 24, y: 55, label: 'School Folder', tip: 'Keep essays, slides, and notes grouped by subject.' },
    { id: 'f2', x: 50, y: 48, label: 'File Icons (.pdf / .docx)', tip: 'Extensions tell your device which app opens each file.' },
    { id: 'f3', x: 76, y: 55, label: 'Photos & Media', tip: 'Store .jpg and .png pictures separately from documents.' },
  ],
  'mod-keyboard-typing': [
    { id: 'k1', x: 34, y: 52, label: 'Left Home Row (A S D F)', tip: 'Rest your left fingers here; feel the small bump on F!' },
    { id: 'k2', x: 64, y: 52, label: 'Right Home Row (J K L ;)', tip: 'Rest your right fingers here; feel the small bump on J!' },
    { id: 'k3', x: 50, y: 78, label: 'Spacebar', tip: 'Tap lightly with either thumb between words.' },
  ],
  'mod-internet-safety': [
    { id: 's1', x: 30, y: 35, label: 'Address Bar (URL)', tip: 'Always check the exact domain spelling before signing in.' },
    { id: 's2', x: 54, y: 48, label: 'HTTPS Padlock & Shield', tip: 'Encrypts data in transit and signals a secure connection.' },
    { id: 's3', x: 74, y: 62, label: 'Passphrase & MFA Key', tip: 'Use 12+ character passphrases plus a second verification lock.' },
  ],
  'mod-docs-presentations': [
    { id: 'd1', x: 28, y: 45, label: 'Clean Document Layout', tip: 'Use clear headings, bullet lists, and export final copies as PDF.' },
    { id: 'd2', x: 70, y: 42, label: 'Visual Slide', tip: 'Keep 1 idea per slide, 3–5 short bullets, and high contrast.' },
    { id: 'd3', x: 72, y: 70, label: 'Charts & Captions', tip: 'Visuals with captions and alt text help every audience understand.' },
  ],
  'mod-spreadsheets-data': [
    { id: 'sp1', x: 35, y: 42, label: 'Cells & Columns', tip: 'Every cell combines a column letter and row number, like B2.' },
    { id: 'sp2', x: 68, y: 45, label: 'Visual Bar Chart', tip: 'Bar charts compare categories at a glance.' },
    { id: 'sp3', x: 74, y: 74, label: 'Everyday Budgeting', tip: 'Use =SUM() and =AVERAGE() so totals update automatically.' },
  ],
  'mod-email-etiquette': [
    { id: 'em1', x: 32, y: 46, label: 'Clear Envelope & Paperclip', tip: 'Attach safe .pdf files and write a clear Subject line.' },
    { id: 'em2', x: 62, y: 42, label: 'Safe Inbox Check', tip: 'Verify senders and never open unexpected .exe attachments.' },
    { id: 'em3', x: 74, y: 68, label: 'Respectful Tone', tip: 'Remember a real person reads every message.' },
  ],
  'mod-computational-mobile': [
    { id: 'ct1', x: 26, y: 46, label: 'Ordered Code Blocks', tip: 'Algorithms run step by step in exact sequence.' },
    { id: 'ct2', x: 52, y: 55, label: 'Loop & Debug Bot', tip: 'Loops repeat patterns and debugging fixes mistakes calmly.' },
    { id: 'ct3', x: 76, y: 48, label: 'Mobile QR & Cloud', tip: 'Preview QR URLs and save lessons offline to protect mobile data.' },
  ],
  'mod-gamified-missions': [
    { id: 'gm1', x: 28, y: 50, label: 'Digital Lockbox', tip: 'Solve 3–4 clues in Escape Room missions to unlock treasure!' },
    { id: 'gm2', x: 54, y: 45, label: 'Cyber Shield', tip: 'Use safe ICT habits to defeat friendly Boss Battles!' },
    { id: 'gm3', x: 76, y: 55, label: 'Mission Trophy', tip: 'Earn XP, badges, and mastery with zero-shame retries!' },
  ],
  'mod-digital-technology': [
    { id: 'dt1', x: 24, y: 42, label: 'Global Networks & Cloud', tip: 'Binary bits travel via Wi-Fi, 4G/5G, fiber cables, satellites, and cloud data centers.' },
    { id: 'dt2', x: 52, y: 50, label: 'Emerging Tech (IoT, Robotics, AR/VR, AI)', tip: 'Smart sensors, drones, AR/VR, and AI assist health, farming, and education.' },
    { id: 'dt3', x: 78, y: 58, label: 'Digital Economy & Green Tech', tip: 'Safe mobile money, inclusive accessibility, and recycling e-waste build a better digital future.' },
  ],
};

function toEmbedUrl(url: string): { kind: 'iframe' | 'video' | 'invalid'; src: string } {
  const trimmed = url.trim();
  if (trimmed.startsWith('/media/') && !trimmed.includes('..')) {
    return { kind: 'video', src: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return { kind: 'invalid', src: '' };
    const ytMatch = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(trimmed);
    if (ytMatch) {
      return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0` };
    }
    const host = parsed.hostname.toLowerCase();
    if (host === 'www.youtube-nocookie.com' || host === 'youtube-nocookie.com' || host === 'player.vimeo.com') {
      return { kind: 'iframe', src: trimmed };
    }
    if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
      return { kind: 'video', src: trimmed };
    }
    return { kind: 'invalid', src: '' };
  } catch {
    return { kind: 'invalid', src: '' };
  }
}

export const MediaShowcase: React.FC<Props> = ({ lesson, onMediaExplored }) => {
  const customVideo = lesson.content.media?.videoUrl?.trim() || '';
  const [tab, setTab] = useState<'picture' | 'explainer' | 'video'>(customVideo ? 'video' : 'explainer');
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [visitedHotspots, setVisitedHotspots] = useState<Set<string>>(new Set());

  // Animated explainer state
  const scenes = useMemo(() => {
    const exp = lesson.content.explanation.slice(0, 3);
    return [
      { badge: 'Scene 1 • Goal', title: lesson.title, text: lesson.content.objective, accent: 'from-teal-700 to-emerald-700' },
      ...exp.map((line, i) => ({
        badge: `Scene ${i + 2} • Core Concept`,
        title: lesson.skills[i] || `Key Idea ${i + 1}`,
        text: line,
        accent: i % 2 === 0 ? 'from-indigo-700 to-teal-700' : 'from-amber-600 to-rose-600',
      })),
      {
        badge: `Scene ${exp.length + 2} • Takeaway`,
        title: 'Remember This!',
        text: lesson.content.recap[0] || lesson.summary,
        accent: 'from-emerald-700 to-teal-800',
      },
    ];
  }, [lesson]);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [audioNotice, setAudioNotice] = useState('');

  // Store callback in a ref so parent re-renders NEVER cancel active audio!
  const onExploredRef = useRef(onMediaExplored);
  onExploredRef.current = onMediaExplored;

  useEffect(() => {
    setTab(customVideo ? 'video' : 'explainer');
    setSceneIdx(0);
    setPlaying(false);
    setLoadingAudio(false);
    setAudioNotice('');
    setActiveHotspot(null);
    setVisitedHotspots(new Set());
    stopSpeaking();
    return () => stopSpeaking();
  }, [lesson.id, customVideo]);

  useEffect(() => {
    if (!playing) {
      setLoadingAudio(false);
      stopSpeaking();
      return;
    }
    const currentScene = scenes[sceneIdx];
    if (!currentScene) return;

    // Pre-fetch next scene audio so transitions are instant!
    const nextScene = scenes[sceneIdx + 1];
    if (voiceOn && nextScene) {
      prefetchAfricanSpeech(`${nextScene.title}. ${nextScene.text}`);
    }

    let cancelled = false;
    let nextTimer: number | null = null;

    const scheduleAdvance = (delayMs: number) => {
      nextTimer = window.setTimeout(() => {
        if (cancelled) return;
        if (sceneIdx < scenes.length - 1) {
          setSceneIdx((i) => i + 1);
        } else {
          setPlaying(false);
          onExploredRef.current?.();
        }
      }, delayMs);
    };

    if (voiceOn && isSpeechSupported()) {
      setLoadingAudio(true);
      setAudioNotice('');
      void speakNaturalAfrican(`${currentScene.title}. ${currentScene.text}`, {
        onStart: () => {
          if (!cancelled) setLoadingAudio(false);
        },
        onEnd: () => {
          if (cancelled) return;
          setLoadingAudio(false);
          scheduleAdvance(700);
        },
        onError: (reason) => {
          if (cancelled) return;
          setLoadingAudio(false);
          if (reason) setAudioNotice(reason);
          const words = `${currentScene.title} ${currentScene.text}`.split(/\s+/).length;
          scheduleAdvance(Math.max(8500, words * 380));
        },
      });
    } else {
      const words = `${currentScene.title} ${currentScene.text}`.split(/\s+/).length;
      scheduleAdvance(Math.max(8500, words * 380));
    }

    return () => {
      cancelled = true;
      if (nextTimer !== null) window.clearTimeout(nextTimer);
      stopSpeaking();
    };
  }, [playing, sceneIdx, scenes, voiceOn]);

  const defaultImage = `/media/${lesson.moduleId}.jpg`;
  const hasCustomImage = Boolean(lesson.content.media?.imageUrl?.trim());
  const imageSrc = lesson.content.media?.imageUrl?.trim() || defaultImage;
  const imageAlt = lesson.content.media?.imageAlt?.trim() || `Educational illustration for ${lesson.title}`;
  const hotspots = hasCustomImage ? [] : MODULE_HOTSPOTS[lesson.moduleId] || MODULE_HOTSPOTS['mod-computer-basics'];

  const handleHotspotClick = (h: Hotspot) => {
    setActiveHotspot(h.id);
    const next = new Set(visitedHotspots);
    next.add(h.id);
    setVisitedHotspots(next);
    if (next.size >= hotspots.length) {
      onMediaExplored?.();
    }
  };

  const activePin = hotspots.find((h) => h.id === activeHotspot);
  const currentScene = scenes[sceneIdx] || scenes[0];

  return (
    <section className="hc-surface overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Media Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Lesson media views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'explainer'}
            onClick={() => setTab('explainer')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              tab === 'explainer' ? 'bg-teal-700 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-teal-50'
            }`}
          >
            <Film className="h-3.5 w-3.5" /> Interactive Video Walkthrough
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'picture'}
            onClick={() => {
              setPlaying(false);
              setTab('picture');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              tab === 'picture' ? 'bg-teal-700 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-teal-50'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" /> Interactive Picture ({visitedHotspots.size}/{hotspots.length})
          </button>
          {customVideo && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'video'}
              onClick={() => {
                setPlaying(false);
                setTab('video');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                tab === 'video' ? 'bg-teal-700 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-teal-50'
              }`}
            >
              <Play className="h-3.5 w-3.5" /> Lesson Video
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: INTERACTIVE ANIMATED EXPLAINER VIDEO */}
      {tab === 'explainer' && (
        <div className="p-4 space-y-3">
          <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${currentScene.accent} text-white shadow-inner`}>
            <div className="grid items-center gap-4 p-5 md:grid-cols-12">
              <div className="md:col-span-5">
                <img
                  src={imageSrc}
                  alt={imageAlt}
                  className={`w-full rounded-xl border-2 border-white/30 object-cover shadow-lg transition-transform duration-700 ${
                    playing ? 'scale-[1.03]' : 'scale-100'
                  }`}
                />
              </div>
              <div className="space-y-2 md:col-span-7">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                  <Sparkles className="h-3 w-3" /> {currentScene.badge}
                </span>
                <h3 className="text-xl font-extrabold leading-snug">{currentScene.title}</h3>
                {showCaptions && (
                  <p className="rounded-lg bg-slate-950/45 p-3 text-sm leading-relaxed text-white backdrop-blur-sm">
                    <RichText text={currentScene.text} className="[&_strong]:text-amber-200 [&_code]:bg-white/20 [&_code]:text-amber-100" />
                  </p>
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full bg-white/20">
              <div
                className="h-full bg-amber-300 transition-all duration-500"
                style={{ width: `${((sceneIdx + 1) / scenes.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Video Player Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-100 px-3 py-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous scene"
                disabled={sceneIdx === 0}
                onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
                className="rounded-lg bg-white p-2 text-slate-700 shadow-sm hover:bg-teal-50 disabled:opacity-40"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  if (!playing && sceneIdx === scenes.length - 1) setSceneIdx(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-800"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {loadingAudio ? 'Loading Voice...' : playing ? 'Pause' : 'Play Walkthrough'}
              </button>
              <button
                type="button"
                aria-label="Next scene"
                disabled={sceneIdx >= scenes.length - 1}
                onClick={() => setSceneIdx((i) => Math.min(scenes.length - 1, i + 1))}
                className="rounded-lg bg-white p-2 text-slate-700 shadow-sm hover:bg-teal-50 disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-slate-600">
                {sceneIdx + 1} / {scenes.length}
              </span>
              <button
                type="button"
                onClick={() => setShowCaptions((c) => !c)}
                aria-pressed={showCaptions}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold ${
                  showCaptions ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                <Subtitles className="h-3.5 w-3.5" /> CC
              </button>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setVoiceOn((v) => !v);
                    if (voiceOn) stopSpeaking();
                  }}
                  aria-pressed={voiceOn}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold ${
                    voiceOn ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-rose-300 bg-rose-50 text-rose-800'
                  }`}
                >
                  {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {voiceOn ? 'Sound On' : 'Muted'}
                </button>
              )}
            </div>
          </div>
          {audioNotice && <p className="text-xs font-semibold text-amber-800">{audioNotice}</p>}
        </div>
      )}

      {/* TAB 2: INTERACTIVE HOTSPOT PICTURE */}
      {tab === 'picture' && (
        <div className="p-4 space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img src={imageSrc} alt={imageAlt} className="max-h-[380px] w-full object-cover" />
            {hotspots.map((h, i) => {
              const seen = visitedHotspots.has(h.id);
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleHotspotClick(h)}
                  style={{ left: `${h.x}%`, top: `${h.y}%` }}
                  aria-label={`Inspect ${h.label}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold shadow-lg transition hover:scale-110 ${
                    activeHotspot === h.id
                      ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-300'
                      : seen
                      ? 'bg-emerald-600 text-white'
                      : 'bg-teal-700 text-white animate-pulse'
                  }`}
                >
                  {seen ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3.5 text-sm">
            {activePin ? (
              <div>
                <div className="font-bold text-teal-950">{activePin.label}</div>
                <p className="mt-0.5 text-xs text-teal-900">{activePin.tip}</p>
              </div>
            ) : (
              <p className="text-xs font-medium text-teal-900">
                Tap or click the numbered pins on the picture above to explore every visual detail!
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ADMIN-ATTACHED VIDEO URL */}
      {tab === 'video' && customVideo && (
        <div className="p-4 space-y-3">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-black">
            {(() => {
              const media = toEmbedUrl(customVideo);
              if (media.kind === 'invalid') {
                return (
                  <p className="p-4 text-xs text-amber-200">
                    Video URL is not from an approved HTTPS video host. Please switch to the Interactive Video Walkthrough tab.
                  </p>
                );
              }
              if (media.kind === 'iframe') {
                return (
                  <iframe
                    src={media.src}
                    title={lesson.content.media?.videoTitle || lesson.title}
                    className="aspect-video w-full"
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    referrerPolicy="no-referrer"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                );
              }
              return (
                <video controls className="aspect-video w-full" src={media.src}>
                  Your browser does not support embedded video playback.
                </video>
              );
            })()}
          </div>
          {lesson.content.media?.captions && (
            <details className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <summary className="cursor-pointer font-bold text-teal-900">Read Video Transcript / Captions</summary>
              <p className="mt-2 whitespace-pre-line leading-relaxed">{lesson.content.media.captions}</p>
            </details>
          )}
        </div>
      )}
    </section>
  );
};

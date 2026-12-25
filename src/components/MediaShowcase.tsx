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
  FileText,
  Lightbulb,
  Wrench,
  BookOpen,
} from 'lucide-react';
import type { LearningPathId, LessonItem } from '../../shared/types';
import { getSpeechRate, isSpeechSupported, prefetchAfricanSpeech, setSpeechRate, speakNaturalAfrican, stopSpeaking, unlockAudio } from '../lib/speech';
import { getModuleGuide, type ModuleHotspot } from '../lib/moduleGuides';
import { RichText } from './RichText';

interface Props {
  lesson: LessonItem;
  learningPath?: LearningPathId;
  onMediaExplored?: () => void;
}

interface WalkthroughScene {
  id: string;
  shortLabel: string;
  badge: string;
  title: string;
  text: string;
  bullets?: string[];
  callout?: string;
  narration: string;
  accent: string;
}

const PATH_LABELS: Record<LearningPathId, string> = {
  explore: 'Explore (Ages 8–11)',
  build: 'Build (Ages 12–14)',
  apply: 'Apply (Ages 15–18)',
  beginner: 'Adult Beginner',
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

export const MediaShowcase: React.FC<Props> = ({ lesson, learningPath = 'build', onMediaExplored }) => {
  const customVideo = lesson.content.media?.videoUrl?.trim() || '';
  const [tab, setTab] = useState<'picture' | 'explainer' | 'video'>(customVideo ? 'video' : 'explainer');
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [visitedHotspots, setVisitedHotspots] = useState<Set<string>>(new Set());
  const [showTranscript, setShowTranscript] = useState(false);

  const moduleGuide = useMemo(() => getModuleGuide(lesson.moduleId), [lesson.moduleId]);

  // Expanded multi-scene interactive walkthrough covering every dimension of the lesson
  const scenes = useMemo<WalkthroughScene[]>(() => {
    const list: WalkthroughScene[] = [];
    const totalConceptCount = lesson.content.explanation.length;

    // Scene 1: Lesson Goal & Skills Unlocked
    list.push({
      id: 'goal',
      shortLabel: '1. Goal',
      badge: `Scene 1 • Lesson Goal (${lesson.durationMinutes} min)`,
      title: lesson.title,
      text: lesson.content.objective,
      bullets: lesson.skills.length > 0 ? [`Skills you will master: ${lesson.skills.join(' • ')}`, lesson.summary] : [lesson.summary],
      narration: `Welcome to ${lesson.title}. Your goal in this lesson is to ${lesson.content.objective}. ${lesson.summary}`,
      accent: 'from-teal-700 to-emerald-700',
    });

    // Scenes 2..N: Every single explanation paragraph (no truncation!)
    lesson.content.explanation.forEach((para, i) => {
      const n = list.length + 1;
      const conceptTitle = lesson.skills[i] || `Core Concept ${i + 1} of ${totalConceptCount}`;
      list.push({
        id: `concept-${i}`,
        shortLabel: `${n}. ${lesson.skills[i] ? lesson.skills[i].slice(0, 14) : `Concept ${i + 1}`}`,
        badge: `Scene ${n} • Deep Dive (${i + 1}/${totalConceptCount})`,
        title: conceptTitle,
        text: para,
        narration: `${conceptTitle}. ${para}`,
        accent: i % 2 === 0 ? 'from-indigo-700 to-teal-700' : 'from-sky-700 to-indigo-800',
      });
    });

    // Real-World Path Spotlight Scene
    const activeExample = lesson.content.pathExamples?.[learningPath];
    const otherExamples = (['explore', 'build', 'apply', 'beginner'] as LearningPathId[])
      .filter((p) => p !== learningPath && lesson.content.pathExamples?.[p])
      .slice(0, 2)
      .map((p) => `${PATH_LABELS[p]}: ${lesson.content.pathExamples[p]}`);

    if (activeExample) {
      const n = list.length + 1;
      list.push({
        id: 'real-world',
        shortLabel: `${n}. Real Life`,
        badge: `Scene ${n} • Real-World Spotlight (${PATH_LABELS[learningPath]})`,
        title: 'How You Use This in Everyday Life',
        text: activeExample,
        bullets: otherExamples.length > 0 ? otherExamples : moduleGuide.realWorldUses.slice(0, 2),
        narration: `Here is how you apply this in real life. ${activeExample}`,
        accent: 'from-amber-600 to-orange-700',
      });
    }

    // Guided Practice & Pro Tip Scene
    if (lesson.content.guidedPractice?.steps?.length > 0) {
      const n = list.length + 1;
      const hint = lesson.content.guidedPractice.hints?.[0];
      list.push({
        id: 'guided',
        shortLabel: `${n}. Steps`,
        badge: `Scene ${n} • Step-by-Step Guide`,
        title: 'How to Practice Step by Step',
        text: 'Follow these clear steps as you work through this lesson:',
        bullets: lesson.content.guidedPractice.steps,
        callout: hint ? `Pro Tip: ${hint}` : undefined,
        narration: `Step-by-step practice guide. ${lesson.content.guidedPractice.steps.join('. ')}. ${hint ? `Pro tip: ${hint}` : ''}`,
        accent: 'from-violet-700 to-indigo-800',
      });
    }

    // Hands-On Lab & Challenge Briefing Scene
    if (lesson.content.simulation) {
      const n = list.length + 1;
      list.push({
        id: 'lab-briefing',
        shortLabel: `${n}. Lab`,
        badge: `Scene ${n} • Hands-On Lab Briefing`,
        title: lesson.content.simulation.title,
        text: lesson.content.simulation.instructions,
        bullets: lesson.content.independentChallenge?.prompt
          ? [`Real-World Challenge: ${lesson.content.independentChallenge.prompt}`]
          : undefined,
        callout: lesson.content.simulation.touchAlternativeNote || 'Works smoothly with keyboard, mouse, or touch.',
        narration: `Up next is your interactive lab: ${lesson.content.simulation.title}. ${lesson.content.simulation.instructions}`,
        accent: 'from-cyan-700 to-teal-800',
      });
    }

    // Final Key Takeaways & Mastery Checklist Scene
    const finalNum = list.length + 1;
    const recaps = lesson.content.recap.length > 0 ? lesson.content.recap : [lesson.summary];
    list.push({
      id: 'summary',
      shortLabel: `${finalNum}. Recap`,
      badge: `Scene ${finalNum} • Key Takeaways & Quiz Ready`,
      title: 'Remember These Key Takeaways!',
      text: recaps[0],
      bullets: recaps.slice(1),
      callout: `Next step: Complete the Hands-On Lab and score 80%+ on the ${lesson.content.quiz.length}-question quiz to earn Mastery!`,
      narration: `Key takeaways to remember: ${recaps.join('. ')}. You are ready for the interactive lab and quiz!`,
      accent: 'from-emerald-700 to-teal-800',
    });

    return list;
  }, [lesson, learningPath, moduleGuide.realWorldUses]);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [speed, setSpeed] = useState<number>(getSpeechRate());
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
    setShowTranscript(false);
    // Pre-warm Scene 1 audio when opening a lesson so clicking Play starts instantaneously
    if (scenes[0] && isSpeechSupported()) {
      prefetchAfricanSpeech(scenes[0].narration);
    }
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

    // Pre-fetch next 2 scenes so transitions are seamless with zero gaps!
    if (voiceOn) {
      const next1 = scenes[sceneIdx + 1];
      const next2 = scenes[sceneIdx + 2];
      if (next1) prefetchAfricanSpeech(next1.narration);
      if (next2) prefetchAfricanSpeech(next2.narration);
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
      void speakNaturalAfrican(currentScene.narration, {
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
          const words = currentScene.narration.split(/\s+/).length;
          scheduleAdvance(Math.max(8500, words * 380));
        },
      });
    } else {
      const words = currentScene.narration.split(/\s+/).length;
      scheduleAdvance(Math.max(8500, words * 380));
    }

    return () => {
      cancelled = true;
      if (nextTimer !== null) window.clearTimeout(nextTimer);
      stopSpeaking();
    };
  }, [playing, sceneIdx, scenes, voiceOn]);

  const defaultImage = `/media/${lesson.moduleId}.jpg`;
  const rawImg = lesson.content.media?.imageUrl?.trim() || '';
  const isExternalCustomImage = Boolean(rawImg && !rawImg.startsWith('/media/mod-'));
  const imageSrc = rawImg || defaultImage;
  const imageAlt = lesson.content.media?.imageAlt?.trim() || `Educational illustration for ${lesson.title}`;
  const hotspots: ModuleHotspot[] = isExternalCustomImage ? [] : moduleGuide.hotspots;

  const handleHotspotClick = (h: ModuleHotspot) => {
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
            <Film className="h-3.5 w-3.5" /> Interactive Walkthrough ({scenes.length} Scenes)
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
        <span className="hidden text-[11px] font-semibold text-slate-500 sm:inline">
          {moduleGuide.level} • {lesson.durationMinutes} min
        </span>
      </div>

      {/* TAB 1: EXPANDED INTERACTIVE ANIMATED EXPLAINER VIDEO */}
      {tab === 'explainer' && (
        <div className="p-4 space-y-3">
          <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${currentScene.accent} text-white shadow-inner`}>
            <div className="grid items-center gap-4 p-5 md:grid-cols-12">
              <div className="md:col-span-5 space-y-2">
                <img
                  src={imageSrc}
                  alt={imageAlt}
                  className={`w-full rounded-xl border-2 border-white/30 object-cover shadow-lg transition-transform duration-700 ${
                    playing ? 'scale-[1.03]' : 'scale-100'
                  }`}
                />
                <div className="flex flex-wrap gap-1">
                  {lesson.skills.slice(0, 3).map((sk) => (
                    <span
                      key={sk}
                      className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white/95 backdrop-blur-xs"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-2.5 md:col-span-7">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                  <Sparkles className="h-3 w-3" /> {currentScene.badge}
                </span>
                <h3 className="text-xl font-extrabold leading-snug">{currentScene.title}</h3>
                {showCaptions && (
                  <div className="space-y-2 rounded-lg bg-slate-950/45 p-3.5 text-sm leading-relaxed text-white backdrop-blur-sm">
                    <p>
                      <RichText
                        text={currentScene.text}
                        className="[&_strong]:text-amber-200 [&_code]:bg-white/20 [&_code]:text-amber-100"
                      />
                    </p>
                    {currentScene.bullets && currentScene.bullets.length > 0 && (
                      <ul className="space-y-1 border-t border-white/15 pt-2 text-xs text-slate-100">
                        {currentScene.bullets.map((b, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-300/25 text-[10px] font-extrabold text-amber-200">
                              {idx + 1}
                            </span>
                            <span>
                              <RichText
                                text={b}
                                className="[&_strong]:text-amber-200 [&_code]:bg-white/20 [&_code]:text-amber-100"
                              />
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {currentScene.callout && (
                      <div className="flex items-start gap-1.5 rounded-md bg-amber-400/20 px-2.5 py-1.5 text-xs font-semibold text-amber-100">
                        {currentScene.id === 'lab-briefing' ? (
                          <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200" />
                        ) : (
                          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-200" />
                        )}
                        <span>{currentScene.callout}</span>
                      </div>
                    )}
                  </div>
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

          {/* Clickable Scene Chapter Strip */}
          <div className="flex flex-wrap gap-1.5" aria-label="Walkthrough chapters">
            {scenes.map((sc, i) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSceneIdx(i)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  i === sceneIdx
                    ? 'bg-teal-700 text-white shadow-xs'
                    : i < sceneIdx
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sc.shortLabel}
              </button>
            ))}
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

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-slate-600">
                {sceneIdx + 1} / {scenes.length}
              </span>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                aria-expanded={showTranscript}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold ${
                  showTranscript ? 'border-indigo-500 bg-indigo-50 text-indigo-900' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <FileText className="h-3.5 w-3.5" /> Study Script
              </button>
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
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSpeed = speed === 1.0 ? 1.15 : speed === 1.15 ? 0.85 : 1.0;
                      setSpeed(nextSpeed);
                      setSpeechRate(nextSpeed);
                    }}
                    title="Change narration playback speed"
                    className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-[11px] font-bold text-slate-700 hover:bg-teal-50 hover:text-teal-900"
                  >
                    {speed.toFixed(2).replace(/\.00$/, '')}x
                  </button>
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
                    {voiceOn ? 'HD Voice On' : 'Muted'}
                  </button>
                </>
              )}
            </div>
          </div>

          {showTranscript && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-2.5 text-xs text-slate-800">
              <div className="flex items-center gap-1.5 font-extrabold text-indigo-950">
                <BookOpen className="h-4 w-4 text-indigo-700" /> Full Walkthrough Study Script ({scenes.length} Scenes)
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {scenes.map((sc, i) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSceneIdx(i)}
                    className={`rounded-lg border p-2.5 text-left transition ${
                      i === sceneIdx ? 'border-teal-500 bg-white shadow-xs' : 'border-slate-200 bg-white/80 hover:border-teal-300'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wide text-teal-800">{sc.badge}</div>
                    <div className="mt-0.5 font-bold text-slate-900">{sc.title}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      <RichText text={sc.text} />
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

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
                    Video URL is not from an approved HTTPS video host. Please switch to the Interactive Walkthrough tab.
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

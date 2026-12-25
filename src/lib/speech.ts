export interface AfricanVoiceChoice {
  id: string;
  label: string;
}

export const AFRICAN_VOICES: AfricanVoiceChoice[] = [
  { id: 'en-ZA-LeahNeural', label: 'Leah (Southern Africa — Female)' },
  { id: 'en-ZA-LukeNeural', label: 'Luke (Southern Africa — Male)' },
  { id: 'en-KE-AsiliaNeural', label: 'Asilia (East Africa — Female)' },
  { id: 'en-KE-ChilembaNeural', label: 'Chilemba (East Africa — Male)' },
  { id: 'en-TZ-ImaniNeural', label: 'Imani (East Africa — Female)' },
  { id: 'en-NG-EzinneNeural', label: 'Ezinne (West Africa — Female)' },
];

let selectedAfricanVoice = 'en-ZA-LeahNeural';
let selectedSpeechRate = 1.0;
// Single persistent HTMLAudioElement unlocked on user click so Chrome/Edge never block scene transitions
let sharedAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let playSeq = 0;
const memoryBlobCache = new Map<string, string>();

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
    if ('preservesPitch' in sharedAudio) {
      (sharedAudio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;
    }
  }
  return sharedAudio;
}

export function getSpeechRate(): number {
  return selectedSpeechRate;
}

export function setSpeechRate(rate: number): void {
  const clamped = Math.max(0.75, Math.min(1.4, rate));
  selectedSpeechRate = clamped;
  if (sharedAudio) {
    sharedAudio.playbackRate = clamped;
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && typeof Audio !== 'undefined';
}

export function getPreferredAfricanVoice(): string {
  return selectedAfricanVoice;
}

export function setPreferredVoice(voiceId: string | null): void {
  if (voiceId && AFRICAN_VOICES.some((v) => v.id === voiceId)) {
    selectedAfricanVoice = voiceId;
  }
}

/**
 * Call synchronously inside a click handler (e.g. Play button) to unlock browser audio playback.
 */
export function unlockAudio(): void {
  const audio = getSharedAudio();
  if (!audio) return;
  try {
    audio.muted = false;
    audio.volume = 1.0;
  } catch {
    // ignore
  }
}

export function stopSpeaking(): void {
  playSeq++;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

const OFFLINE_TTS_CACHE = 'digispark-tts-offline-v2';

function cleanSpeechText(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)(?:\s[^>]*)?>/g, ' $1 tag ')
    .replace(/&/g, ' and ')
    .replace(/[•·→➜★]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchAudioBlobUrl(text: string, voice: string, signal?: AbortSignal): Promise<string | null> {
  const clean = cleanSpeechText(text);
  if (!clean) return null;
  const cacheKey = `${voice}|${clean}`;
  const cached = memoryBlobCache.get(cacheKey);
  if (cached) return cached;

  const syntheticUrl = `https://digispark.offline/tts?v=${encodeURIComponent(voice)}&t=${encodeURIComponent(clean.slice(0, 260))}`;
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(OFFLINE_TTS_CACHE);
      const hit = await cache.match(syntheticUrl);
      if (hit) {
        const blob = await hit.blob();
        if (blob.size >= 100) {
          const blobUrl = URL.createObjectURL(blob);
          memoryBlobCache.set(cacheKey, blobUrl);
          return blobUrl;
        }
      }
    } catch {
      // ignore cache read failure
    }
  }

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: clean, voice }),
    signal,
  });
  if (!res.ok) return null;
  const blob = await res.blob();
  if (signal?.aborted || blob.size < 100) return null;

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(OFFLINE_TTS_CACHE);
      await cache.put(syntheticUrl, new Response(blob.slice(0), { headers: { 'Content-Type': 'audio/mpeg' } }));
    } catch {
      // ignore quota errors
    }
  }

  const blobUrl = URL.createObjectURL(blob);
  memoryBlobCache.set(cacheKey, blobUrl);
  return blobUrl;
}

export async function cacheLessonNarrationOffline(scriptText: string): Promise<void> {
  const clean = scriptText.replace(/\s+/g, ' ').trim();
  if (!clean) return;
  try {
    await fetchAudioBlobUrl(clean, selectedAfricanVoice);
  } catch {
    // ignore offline errors
  }
}

export function prefetchAfricanSpeech(text: string): void {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return;
  const cacheKey = `${selectedAfricanVoice}|${clean}`;
  if (memoryBlobCache.has(cacheKey)) return;
  void fetchAudioBlobUrl(clean, selectedAfricanVoice).catch(() => undefined);
}

export async function speakNaturalAfrican(
  text: string,
  callbacks: { onStart?: () => void; onEnd?: () => void; onError?: (reason?: string) => void } = {}
): Promise<void> {
  stopSpeaking();
  const mySeq = ++playSeq;
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) {
    callbacks.onEnd?.();
    return;
  }

  const audio = getSharedAudio();
  if (!audio) {
    callbacks.onError?.('Audio unavailable');
    return;
  }

  const controller = new AbortController();
  activeAbort = controller;

  const fallbackSpeakBrowser = (cleanText: string): boolean => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(cleanText);
      utt.rate = selectedSpeechRate;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const preferred =
        voices.find((v) => /en-ZA|en-KE|en-NG|en-GB/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (preferred) utt.voice = preferred;
      utt.onstart = () => {
        if (mySeq === playSeq) callbacks.onStart?.();
      };
      utt.onend = () => {
        if (mySeq === playSeq) callbacks.onEnd?.();
      };
      utt.onerror = () => {
        if (mySeq === playSeq) callbacks.onEnd?.();
      };
      window.speechSynthesis.speak(utt);
      return true;
    } catch {
      return false;
    }
  };

  let blobUrl: string | null = null;
  try {
    blobUrl = await fetchAudioBlobUrl(clean, selectedAfricanVoice, controller.signal);
  } catch {
    if (mySeq === playSeq && !controller.signal.aborted) {
      if (fallbackSpeakBrowser(cleanSpeechText(clean))) return;
      callbacks.onError?.('Offline narration unavailable');
    }
    return;
  } finally {
    if (activeAbort === controller) activeAbort = null;
  }

  if (mySeq !== playSeq) return;
  if (!blobUrl) {
    if (fallbackSpeakBrowser(cleanSpeechText(clean))) return;
    callbacks.onError?.('Could not load voice audio');
    return;
  }

  audio.onended = () => {
    if (mySeq !== playSeq) return;
    callbacks.onEnd?.();
  };
  audio.onerror = () => {
    if (mySeq !== playSeq) return;
    callbacks.onError?.('Audio playback error');
  };
  audio.src = blobUrl;
  audio.currentTime = 0;
  audio.playbackRate = selectedSpeechRate;
  audio.muted = false;
  audio.volume = 1.0;

  try {
    callbacks.onStart?.();
    await audio.play();
  } catch {
    if (mySeq === playSeq) {
      callbacks.onError?.('Browser blocked autoplay — click Play again');
    }
  }
}

export function speakText(text: string, _rate?: number, onEnd?: () => void): void {
  void speakNaturalAfrican(text, { onEnd, onError: () => onEnd?.() });
}

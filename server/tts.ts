import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

export interface AfricanVoiceOption {
  id: string;
  label: string;
  region: string;
  gender: 'Female' | 'Male';
}

export const AFRICAN_NEURAL_VOICES: AfricanVoiceOption[] = [
  { id: 'en-ZA-LeahNeural', label: 'Leah (Southern Africa — Warm Female)', region: 'Southern Africa', gender: 'Female' },
  { id: 'en-ZA-LukeNeural', label: 'Luke (Southern Africa — Clear Male)', region: 'Southern Africa', gender: 'Male' },
  { id: 'en-KE-AsiliaNeural', label: 'Asilia (East Africa — Friendly Female)', region: 'East Africa', gender: 'Female' },
  { id: 'en-KE-ChilembaNeural', label: 'Chilemba (East Africa — Warm Male)', region: 'East Africa', gender: 'Male' },
  { id: 'en-TZ-ImaniNeural', label: 'Imani (East Africa — Calm Female)', region: 'East Africa', gender: 'Female' },
  { id: 'en-NG-EzinneNeural', label: 'Ezinne (West Africa — Expressive Female)', region: 'West Africa', gender: 'Female' },
];

const ALLOWED_VOICE_IDS = new Set(AFRICAN_NEURAL_VOICES.map((v) => v.id));
const inFlightRequests = new Map<string, Promise<Buffer>>();

export function resolveAfricanVoice(voiceId?: string): string {
  if (voiceId && ALLOWED_VOICE_IDS.has(voiceId)) return voiceId;
  return 'en-ZA-LeahNeural';
}

/**
 * Sanitize text for Microsoft Edge Neural TTS SSML payloads:
 * - Converts markdown (**bold**, `code`) and HTML tags (<h1>) into natural spoken phrases
 * - Replaces XML-breaking characters (&, <, >, ", ') so Edge TTS NEVER rejects the SSML
 */
export function sanitizeForNeuralTts(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)(?:\s[^>]*)?>/g, ' $1 tag ')
    .replace(/&amp;/gi, ' and ')
    .replace(/&/g, ' and ')
    .replace(/[<>]/g, ' ')
    .replace(/["“”]/g, '')
    .replace(/[—–]/g, ', ')
    .replace(/[•·→➜★]/g, '. ')
    .replace(/:\s+/g, '. ')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\.\s*\./g, '.')
    .trim()
    .slice(0, 1600);
}

async function runEdgeTtsOnce(cleanText: string, voice: string, timeoutMs = 12000): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(cleanText);

  const chunks: Buffer[] = [];
  const collectPromise = (async () => {
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  })();

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    const t = setTimeout(() => reject(new Error('TTS stream timed out')), timeoutMs);
    t.unref?.();
  });

  try {
    const buffer = await Promise.race([collectPromise, timeoutPromise]);
    if (buffer.length < 100) {
      throw new Error('Empty TTS audio buffer');
    }
    return buffer;
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

export async function synthesizeAfricanSpeech(text: string, voiceId?: string): Promise<Buffer> {
  const voice = resolveAfricanVoice(voiceId);
  const cleanText = sanitizeForNeuralTts(text);
  if (!cleanText) {
    throw new Error('Empty text after sanitization');
  }

  const cacheKey = crypto.createHash('sha256').update(`v2-96k|${voice}|${cleanText}`).digest('hex');
  const cacheDir = path.join(process.cwd(), 'data', 'tts-cache');
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
  const cacheFile = path.join(cacheDir, `${cacheKey}.mp3`);
  if (fs.existsSync(cacheFile)) {
    const existing = fs.readFileSync(cacheFile);
    if (existing.length >= 100) {
      return existing;
    }
    try {
      fs.unlinkSync(cacheFile);
    } catch {
      // ignore
    }
  }

  // Deduplicate simultaneous requests (e.g. prefetch + play) for the exact same scene
  const inflight = inFlightRequests.get(cacheKey);
  if (inflight) return inflight;

  const task = (async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const buffer = await runEdgeTtsOnce(cleanText, voice);
        fs.writeFileSync(cacheFile, buffer);
        return buffer;
      } catch (err) {
        lastError = err;
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 350));
        }
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Neural TTS synthesis failed');
  })();

  inFlightRequests.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

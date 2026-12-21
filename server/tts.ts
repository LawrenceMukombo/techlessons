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

export function resolveAfricanVoice(voiceId?: string): string {
  if (voiceId && ALLOWED_VOICE_IDS.has(voiceId)) return voiceId;
  return 'en-ZA-LeahNeural';
}

export async function synthesizeAfricanSpeech(text: string, voiceId?: string): Promise<Buffer> {
  const voice = resolveAfricanVoice(voiceId);
  // Strip markdown formatting (**bold** and `code`) so neural TTS reads naturally
  const cleanText = text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1800);
  const cacheKey = crypto.createHash('sha256').update(`${voice}|${cleanText}`).digest('hex');
  const cacheDir = path.join(process.cwd(), 'data', 'tts-cache');
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
  const cacheFile = path.join(cacheDir, `${cacheKey}.mp3`);
  if (fs.existsSync(cacheFile)) {
    return fs.readFileSync(cacheFile);
  }

  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(cleanText);
  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  if (buffer.length > 0) {
    fs.writeFileSync(cacheFile, buffer);
  }
  return buffer;
}

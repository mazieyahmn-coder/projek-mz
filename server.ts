import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      // Never retry quota / rate-limit / auth errors — fail fast instead of stalling
      if (
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('403') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('API_KEY')
      ) {
        throw err;
      }
      const isTransient =
        msg.includes('ECONNRESET') ||
        msg.includes('fetch failed');
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 250 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

// Shared Gemini client for text Q&A + smart navigation (no hidden 5x retry stall)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
    retryOptions: { attempts: 1 },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS (no hidden 5x retry stall on Free Tier 429)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
    retryOptions: { attempts: 1 },
  },
});

// Persistent public-traffic-ready TTS file library
// - Every unique (voice, mode, normalized speechText) is generated ONCE and saved as a .wav file
// - In-flight deduplication guarantees simultaneous public clicks only trigger 1 Gemini API call
// - Concurrency semaphore protects the server & API under heavy public load
// - Atomic writes (.tmp -> rename) guarantee no corrupted/partial audio files are ever served
type TtsModel = 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts';
const TTS_MODELS: TtsModel[] = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
const modelCooldownUntil = new Map<TtsModel, number>();
const MODEL_COOLDOWN_MS = 15 * 60 * 1000; // default cooldown if provider omits retry window
const MAX_COOLDOWN_MS = 24 * 60 * 60 * 1000; // cap parsed cooldown at 24h
let lastKeyFingerprint = process.env.GEMINI_API_KEY
  ? crypto.createHash('sha256').update(process.env.GEMINI_API_KEY).digest('hex').slice(0, 12)
  : '';

class QuotaCooldownError extends Error {
  readonly code = 'QUOTA_EXCEEDED';
  readonly retryAfterSeconds: number;
  constructor(retryAfterSeconds: number, message?: string) {
    super(message || 'QUOTA_EXCEEDED');
    this.name = 'QuotaCooldownError';
    this.retryAfterSeconds = Math.max(1, Math.ceil(retryAfterSeconds));
  }
}

const SAMPLE_RATE = 24000;
const CACHE_DIR = path.join(__dirname, '.tts-cache');
const MAX_CONCURRENT_TTS = 3;
const HASH_FILE_RE = /^([a-f0-9]{64})\.wav$/;

const knownSavedHashes = new Set<string>();
const inFlightGenerations = new Map<string, Promise<EnsureAudioResult>>();
let activeTtsJobs = 0;
const ttsWaitQueue: Array<() => void> = [];

interface EnsureAudioResult {
  hash: string;
  filePath: string;
  url: string;
  cached: boolean;
  size: number;
}

try {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
  for (const file of fs.readdirSync(CACHE_DIR)) {
    const match = HASH_FILE_RE.exec(file);
    if (match) {
      const full = path.join(CACHE_DIR, file);
      const stat = fs.statSync(full);
      if (stat.size > 44) {
        knownSavedHashes.add(match[1]);
      }
    }
  }
} catch {
  // ignore if filesystem is read-only
}

function getCacheHash(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

function getAudioFilePath(hash: string): string {
  return path.join(CACHE_DIR, `${hash}.wav`);
}

function pcmToWavBuffer(pcm: Buffer): Buffer {
  const usable = pcm.length - (pcm.length % 2);
  const wav = Buffer.alloc(44 + usable);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + usable, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(usable, 40);
  pcm.copy(wav, 44, 0, usable);
  return wav;
}

function wavToPcmBuffer(wav: Buffer): Buffer {
  if (
    wav.length > 44 &&
    wav.toString('ascii', 0, 4) === 'RIFF' &&
    wav.toString('ascii', 8, 12) === 'WAVE'
  ) {
    let offset = 12;
    while (offset + 8 <= wav.length) {
      const id = wav.toString('ascii', offset, offset + 4);
      const size = wav.readUInt32LE(offset + 4);
      if (id === 'data') {
        const start = offset + 8;
        const end = Math.min(start + size, wav.length);
        return wav.subarray(start, end);
      }
      offset += 8 + size + (size % 2);
    }
    return wav.subarray(44);
  }
  return wav;
}

function writeWavAtomically(hash: string, wavBuffer: Buffer): number {
  const finalPath = getAudioFilePath(hash);
  const tmpPath = `${finalPath}.${process.pid}.${Date.now()}.tmp`;
  try {
    fs.writeFileSync(tmpPath, wavBuffer);
    fs.renameSync(tmpPath, finalPath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup error
    }
    throw err;
  }
  knownSavedHashes.add(hash);
  return wavBuffer.length;
}

function getExistingAudio(hash: string): EnsureAudioResult | null {
  const filePath = getAudioFilePath(hash);
  try {
    if (knownSavedHashes.has(hash) || fs.existsSync(filePath)) {
      const stat = fs.statSync(filePath);
      if (stat.size > 44) {
        knownSavedHashes.add(hash);
        return {
          hash,
          filePath,
          url: `/api/audio/${hash}.wav`,
          cached: true,
          size: stat.size,
        };
      }
      knownSavedHashes.delete(hash);
    }
  } catch {
    knownSavedHashes.delete(hash);
  }
  return null;
}

async function acquireTtsSlot(): Promise<void> {
  if (activeTtsJobs < MAX_CONCURRENT_TTS) {
    activeTtsJobs += 1;
    return;
  }
  await new Promise<void>((resolve) => {
    ttsWaitQueue.push(() => {
      activeTtsJobs += 1;
      resolve();
    });
  });
}

function releaseTtsSlot(): void {
  activeTtsJobs = Math.max(0, activeTtsJobs - 1);
  const next = ttsWaitQueue.shift();
  if (next) next();
}

function syncCooldownForApiKey(): void {
  const currentFingerprint = process.env.GEMINI_API_KEY
    ? crypto.createHash('sha256').update(process.env.GEMINI_API_KEY).digest('hex').slice(0, 12)
    : '';
  if (currentFingerprint !== lastKeyFingerprint) {
    modelCooldownUntil.clear();
    lastKeyFingerprint = currentFingerprint;
  }
}

function getAvailableTtsModels(): TtsModel[] {
  syncCooldownForApiKey();
  const now = Date.now();
  return TTS_MODELS.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
}

function getShortestCooldownSeconds(): number {
  const now = Date.now();
  let earliest = Infinity;
  for (const model of TTS_MODELS) {
    const until = modelCooldownUntil.get(model) ?? 0;
    if (until > now && until < earliest) earliest = until;
  }
  if (!Number.isFinite(earliest)) return Math.ceil(MODEL_COOLDOWN_MS / 1000);
  return Math.max(1, Math.ceil((earliest - now) / 1000));
}

function parseRetryAfterMs(err: unknown): number {
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/retry in\s+(?:(\d+)h)?(?:(\d+)m)?(?:(\d+(?:\.\d+)?)s)?/i);
  if (match && (match[1] || match[2] || match[3])) {
    const hours = match[1] ? Number(match[1]) : 0;
    const mins = match[2] ? Number(match[2]) : 0;
    const secs = match[3] ? Number(match[3]) : 0;
    const totalMs = Math.round((hours * 3600 + mins * 60 + secs) * 1000);
    if (totalMs > 0) {
      return Math.min(Math.max(totalMs, MODEL_COOLDOWN_MS), MAX_COOLDOWN_MS);
    }
  }
  return MODEL_COOLDOWN_MS;
}

function formatRetryWaitMalay(seconds: number): string {
  if (seconds >= 3600) {
    const h = Math.floor(seconds / 3600);
    const m = Math.ceil((seconds % 3600) / 60);
    return m > 0 ? `${h} jam ${m} minit` : `${h} jam`;
  }
  if (seconds >= 60) {
    return `${Math.ceil(seconds / 60)} minit`;
  }
  return `${seconds} saat`;
}

function sendQuotaExceededResponse(res: express.Response, err: unknown): void {
  const retryAfterSeconds =
    err instanceof QuotaCooldownError
      ? err.retryAfterSeconds
      : getShortestCooldownSeconds();
  const waitLabel = formatRetryWaitMalay(retryAfterSeconds);
  res.setHeader('Retry-After', String(retryAfterSeconds));
  res.status(429).json({
    code: 'QUOTA_EXCEEDED',
    retryAfterSeconds,
    error: `Audio ini belum disimpan dan had harian suara pelan percuma telah dicapai (boleh cuba semula dalam ~${waitLabel}). Semua ${knownSavedHashes.size} audio yang telah disimpan masih boleh dimainkan tanpa had. Untuk menjana audio baharu tanpa had, naik taraf kunci API di panel Settings > Secrets.`,
  });
}

// Single-flight generator: checks saved file first, deduplicates concurrent requests, writes atomically
async function ensureAudioFile(
  rawText: string,
  voice: 'Kore' | 'Charon',
  mode: 'read' | 'explain'
): Promise<EnsureAudioResult> {
  const speechText = prepareMalaySpeechText(rawText);
  const cacheKey = `v2:${voice}:${mode}:${speechText}`;
  const hash = getCacheHash(cacheKey);

  // 1. Instant hit from saved audio file (ZERO Gemini API call)
  const existing = getExistingAudio(hash);
  if (existing) return existing;

  // 2. Join in-flight generation if another user just requested the exact same audio
  const pending = inFlightGenerations.get(hash);
  if (pending) {
    const res = await pending;
    return { ...res, cached: true };
  }

  // 3. Generate ONCE, save atomically, and share with every concurrent & future user
  const job = (async (): Promise<EnsureAudioResult> => {
    await acquireTtsSlot();
    try {
      // Re-check disk after acquiring slot in case another queued job completed
      const recheck = getExistingAudio(hash);
      if (recheck) return recheck;

      const stylePrompt = getMalaySpeechStyle(voice, mode);
      const modelsToTry = getAvailableTtsModels();
      if (modelsToTry.length === 0) {
        throw new QuotaCooldownError(getShortestCooldownSeconds());
      }
      let lastError: unknown = null;
      let wavBuffer: Buffer | null = null;

      for (const model of modelsToTry) {
        try {
          const interaction = await withRetry(() =>
            audioAi.interactions.create({
              model,
              input: [
                {
                  type: 'text',
                  text: speechText,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style: stylePrompt,
                    },
                  ],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [
                  {
                    language: 'ms-MY',
                    voice,
                  },
                ],
              },
              store: false,
            }, { retries: { strategy: 'none' }, retry_codes: [] })
          );

          const audio = interaction.output_audio;
          if (audio?.data) {
            const rawBuf = Buffer.from(audio.data, 'base64');
            // Normalize to a clean WAV file (Gemini unary returns WAV; wrap if ever raw PCM)
            wavBuffer =
              rawBuf.length > 44 && rawBuf.toString('ascii', 0, 4) === 'RIFF'
                ? rawBuf
                : pcmToWavBuffer(rawBuf);
            break;
          }
        } catch (err: unknown) {
          lastError = err;
          if (isAuthError(err)) throw err;
          if (isQuotaError(err)) {
            const cooldownMs = parseRetryAfterMs(err);
            modelCooldownUntil.set(model, Date.now() + cooldownMs);
            console.warn(
              `TTS model ${model} hit 429 quota; cooling down for ${Math.ceil(cooldownMs / 60000)}m.`
            );
            continue;
          }
          console.warn(`TTS model ${model} failed:`, err);
        }
      }

      if (!wavBuffer || wavBuffer.length <= 44) {
        if (lastError) throw lastError;
        throw new Error('EMPTY_AUDIO_RESPONSE');
      }

      const size = writeWavAtomically(hash, wavBuffer);
      return {
        hash,
        filePath: getAudioFilePath(hash),
        url: `/api/audio/${hash}.wav`,
        cached: false,
        size,
      };
    } finally {
      releaseTtsSlot();
    }
  })();

  inFlightGenerations.set(hash, job);
  try {
    return await job;
  } finally {
    inFlightGenerations.delete(hash);
  }
}

function isQuotaError(err: unknown): boolean {
  if (err instanceof QuotaCooldownError) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('too_many_requests') ||
    msg.includes('429')
  );
}

function isAuthError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('API_KEY') || msg.includes('PERMISSION_DENIED') || msg.includes('403');
}

const BOOK_CONTEXT = `
Buku rujukan: "Bahasa Diraja" (Edisi Baharu) karya Prof. Emeritus Dato' Dr. Hajah Asmah Haji Omar, terbitan Dewan Bahasa dan Pustaka (Cetakan Pertama 1985, Edisi Baharu 2004, Cetakan Kedua 2016).

RINGKASAN KANDUNGAN & ID NAVIGASI:
- Muka Depan ("home"): Pengenalan buku, Kata Pengantar Dato' Haji A. Aziz Deraman (DBP 2003), Prakata Asmah Haji Omar.
- Bab 1: Pengenalan Bahasa Diraja ("bab-1", hlm. 1-5):
  * 1.1 ("bab-1-1.1"): Takrif Bahasa Diraja — perhubungan kebahasaan apabila sekurang-kurangnya satu pihak terdiri daripada keluarga diraja; juga dikenali sebagai bahasa istana.
  * 1.2 ("bab-1-1.2"): Bahasa Diraja vs Bahasa Bukan Diraja (bahasa biasa / orang kebanyakan) — berkongsi teras bersama (common core) kosa kata & nahu.
  * 1.3 ("bab-1-1.3"): Bahasa Halus & Bahasa Diraja — "Bahasa diraja adalah bahasa yang halus, tetapi tidak semua bahasa halus itu bahasa diraja." Simpulan "tak tahu bahasa", cogan kata "Bahasa Jiwa Bangsa" (asalnya merujuk taraf pendidikan/adab tertib).
  * 1.4 ("bab-1-1.4"): Konteks Penggunaan — upacara rasmi (sehala & dua hala), hubungan sosial, Majlis Raja-raja.
  * 1.5 ("bab-1-1.5"): Variasi dialek istana (Kedah, Kelantan, Terengganu, Perak), bahasa diraja standard, diglosia Bahasa Melayu. Rumusan: Bahasa Diraja (± standard + halus), Bukan Diraja (- standard, halus).
- Bab 2: Ciri-ciri Khusus ("bab-2", hlm. 6-17):
  * 2.1 ("bab-2-2.1"): Gambaran ciri khusus.
  * 2.2.1 ("bab-2-2.2.1"): Rutin Bahasa — ungkapan jumud (Daulat Tuanku!, Ampun Tuanku!, Junjung kasih Tuanku!, Menjunjung Duli Tuanku!, Patik mohon limpah perkenan Duli Tuanku).
  * 2.2.2 ("bab-2-2.2.2"): Perbendaharaan kata leksis — denotasi vs konotasi, polifungsi (bersemayam = duduk/tinggal; bertitah = berkata/perintah), eufemisme (buang = bunuh; sudah hilang = meninggal dunia; perlindungan = tandas/jamban), ungkapan jumud (datanglah peredaran dunia, derma kurnia, limpah perkenan, mencemar duli, berkirim sembah).
  * 2.3.1.1 ("bab-2-2.3.1"): Penambah per- & per-...-kan membawa gema keseriusan/kemegahan/keagungan (memperbesar vs membesarkan, mempertinggi vs meninggikan, mempersembahkan, mempermuliakan). Pengecualian kata dasar sedia agung: kurniakan, anugerahkan, titahkan.
  * 2.3.1.2 ("bab-2-2.3.2"): Akhiran -nda/-anda (anakanda, ayahanda, ibunda/bonda, kakanda/kanda, adinda/dinda, nenenda/nenda). Ciri wajib: +mesra, +hormat, +pangkat umur; tidak wajib: ±hubungan kekeluargaan. Klasik Syair Dandan Setia: sanda, setunda.
  * 2.4 ("bab-2-2.4"): Ciri pengulangan (diterima kerana kod terhad: kod junjung & kod sembah; contoh Hikayat Hang Tuah).
  * 2.5 ("bab-2-2.5"): Pemulukan (menyanjung Raja) & pendinaan (merendahkan diri penutur, daripada "dina"). Duli = debu. Contoh lama terhakis: cerpu, telapakan.
- Bab 3: Sebutan Diri ("bab-3", hlm. 18-24):
  * 3.1 ("bab-3-3.1"): Takrif & pembahagian ganti nama diri / kata kekeluargaan.
  * 3.2 ("bab-3-3.2"): Gerak rujukan — Bahasa Diraja HANYA ada 2 gerak: bawah ke atas & atas ke bawah (TIADA gerak setara walaupun antara dua Sultan!).
  * 3.3 ("bab-3-3.3-jadual"): Jadual I ganti nama diri (beta, patik, tuanku, baginda, Duli Tuanku/DYMM). Mamak/mamanda (Bendahara).
  * 3.3.1 ("bab-3-3.3-ganda"): Penggandaan — patik boleh (patik-patik sekalian), baginda boleh (baginda-baginda semua / baginda berdua), duli boleh (Duli-duli YMM); beta & tuanku TIDAK PERNAH digandakan! Zaman lama: pacal, hamba, yang diperhamba.
- Bab 4: Fungsi Komunikasi Bahasa Diraja ("bab-4", hlm. 25-35):
  * 4.1-4.2 ("bab-4-4.2"): Perisytiharan (Daulat Tuanku!, Dirgahayu Tuanku!).
  * 4.3 ("bab-4-4.3"): Penggerak komunikasi (phatic communion: Ampun Tuanku!).
  * 4.4 ("bab-4-4.4"): Penghargaan (Junjung kasih, Tuanku.).
  * 4.5-4.6 ("bab-4-4.5"): Pemakluman (bertitah / mempersembahkan) & Perintah (titah, menitahkan, perintah).
  * 4.7 ("bab-4-4.7"): Permohonan (kata utama mohon; performatif didahului ampun; naratif tidak wajib; kiranya; perkenan = izin).
  * 4.8-4.9 ("bab-4-4.8"): Pelawaan (Raja sahaja pakai sila/jemput; rakyat memohon cth: Patik mohon Tuanku santap) & Persetujuan (mana titah patik junjung).
  * 4.10 ("bab-4-4.10"): Penyangkalan (rakyat tidak menyangkal terus, tetapi: Harap diampun Tuanku / Mohon diampun Tuanku).
  * 4.11 ("bab-4-4.11"): Persembahan (menjunjung duli, merafak sembah, berkirim sembah vs berkirim salam — sembah = Alam Melayu + tatatingkat; salam = Arab-Islam + sama rata).
  * 4.12 ("bab-4-4.12"): Pemerian — Penamaan (putera, puteri, balairung, nobat, santapan, kurnia), Perbuatan (santap, beradu, perkenan, tabal), Keadaan (murka, gering, mangkat). Kata sifat hampir tiada!
- Bab 5: Kesimpulan ("bab-5", hlm. 36-38):
  * 5.1 ("bab-5-klasik"): Warisan klasik abad ke-17–18; pengikisan unsur lama (perlindungan, ulu, jemala gugur tanpa pengganti; ayapan→santapan, pacal→patik gugur kerana seerti; sabda beralih ke bahasa keagamaan, titah kekal diraja).
  * 5.2 ("bab-5-pertindihan"): Pertindihan fungsi komunikasi (permohonan, pelawaan, penyangkalan).
  * 5.3 ("bab-5-gelaran"): Gelaran Diraja Malaysia (YDPA: KBDYMM Seri Paduka Baginda YDPA; Sultan: DYMM; Tengku Mahkota/Raja Muda umumnya DYTM, Permaisuri TMJ YAM, Raja Puan Muda Perak DYAM).
- Glosari & Lampiran I ("glosari"): Senarai ungkapan Lampiran I (hlm. 39) & kosa kata penting beserta arah gerak A→B / B→A.
- Kuiz ("kuiz"): Latihan kuiz interaktif Bab 1 hingga Bab 5.
`;

// Normalize abbreviations, symbols, and formatting so TTS speaks pure, natural Bahasa Melayu
function prepareMalaySpeechText(rawText: string): string {
  return rawText
    // Strip markdown characters that might appear in Q&A replies
    .replace(/[*_`#>]+/g, '')
    // Royal directional notation
    .replace(/\bA\s*→\s*B\b/g, 'daripada Raja kepada rakyat')
    .replace(/\bB\s*→\s*A\b/g, 'daripada rakyat kepada Raja')
    .replace(/\bA\s*,\s*B\b/g, 'digunakan oleh Raja dan rakyat')
    .replace(/→/g, ' kepada ')
    .replace(/±/g, 'lebih kurang ')
    // Common Malay titles & abbreviations
    .replace(/\bProf\./gi, 'Profesor')
    .replace(/\bDr\./gi, 'Doktor')
    .replace(/\bDato['’]?/gi, 'Datuk')
    .replace(/\bhlm\.\s*/gi, 'halaman ')
    .replace(/\bcth[:.]?\s*/gi, 'contohnya ')
    .replace(/\bKBDYMM\b/g, 'Ke Bawah Duli Yang Maha Mulia')
    .replace(/\bDYMM\b/g, 'Duli Yang Maha Mulia')
    .replace(/\bDYTM\b/g, 'Duli Yang Teramat Mulia')
    .replace(/\bDYAM\b/g, 'Duli Yang Amat Mulia')
    .replace(/\bYAM\b/g, 'Yang Amat Mulia')
    .replace(/\bYDPA\b/g, 'Yang di-Pertuan Agong')
    .replace(/\bTMJ\b/g, 'Tengku Mahkota Johor')
    .replace(/\bDBP\b/g, 'Dewan Bahasa dan Pustaka')
    .replace(/\bISBN\b/g, 'I S B N')
    // Affix notation so the voice pronounces them naturally
    .replace(/(^|[\s(“"'])-nda(?=$|[\s.,;:)!?”"'])/gi, '$1enda')
    .replace(/(^|[\s(“"'])-anda(?=$|[\s.,;:)!?”"'])/gi, '$1anda')
    .replace(/(^|[\s(“"'])per-(?=$|[\s.,;:)!?”"'])/gi, '$1per')
    .replace(/\bper-\.\.\.-kan\b/gi, 'per dan kan')
    // Natural pause punctuation
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\s*\/\s*/g, ' atau ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getMalaySpeechStyle(voice: 'Kore' | 'Charon', mode: 'read' | 'explain'): string {
  if (mode === 'explain') {
    return voice === 'Charon'
      ? 'Seorang guru lelaki Melayu Malaysia sebenar berusia pertengahan 30-an yang sedang menerangkan isi buku Bahasa Diraja secara peribadi dan bersemuka kepada anak murid. Nada suara hangat, tenang, berwibawa, mesra dan semula jadi dengan tempo percakapan yang perlahan serta tidak tergesa-gesa. Ambil nafas ringan yang halus sebelum ayat baharu, gunakan turun naik intonasi perbualan manusia sebenar dan penekanan lembut pada istilah penting. Sebut dalam Bahasa Melayu Malaysia tulen yang jernih dan beradab, seperti rakaman suara manusia asli di dalam bilik senyap, langsung tidak seperti robot atau AI.'
      : 'Seorang guru wanita Melayu Malaysia sebenar berusia pertengahan 30-an yang sedang menerangkan isi buku Bahasa Diraja secara peribadi dan bersemuka kepada anak murid. Nada suara sangat lembut, hangat, keibuan, mesra dan semula jadi dengan tempo percakapan yang perlahan, tenang serta tidak tergesa-gesa. Ambil nafas ringan yang halus sebelum ayat baharu, gunakan turun naik intonasi perbualan manusia sebenar dan penekanan lembut pada istilah penting. Sebut dalam Bahasa Melayu Malaysia tulen yang jernih dan beradab, seperti rakaman suara manusia asli di dalam bilik senyap, langsung tidak seperti robot atau AI.';
  }
  return voice === 'Charon'
    ? 'Seorang pencerita lelaki Melayu Malaysia sebenar berusia pertengahan 30-an bersuara hangat, tenang, berwibawa, halus dan penuh hormat. Membaca petikan buku Bahasa Diraja dengan tempo perlahan, santai dan tidak tergesa-gesa, dengan jeda nafas semula jadi di setiap tanda koma dan noktah serta alunan suara manusia yang hidup dan jelas. Sebut dalam Bahasa Melayu Malaysia baku tulen yang sangat jelas, seperti rakaman suara manusia asli, langsung tidak kedengaran seperti mesin, robot atau AI.'
    : 'Seorang pencerita wanita Melayu Malaysia sebenar berusia pertengahan 30-an bersuara lembut, tenang, jernih, halus dan penuh hormat. Membaca petikan buku Bahasa Diraja dengan tempo perlahan, santai dan tidak tergesa-gesa, dengan jeda nafas semula jadi di setiap tanda koma dan noktah serta alunan suara manusia yang hidup dan menyentuh hati. Sebut dalam Bahasa Melayu Malaysia baku tulen yang sangat jelas, seperti rakaman suara manusia asli, langsung tidak kedengaran seperti mesin, robot atau AI.';
}

// GET /api/audio/manifest — List all saved audio file hashes available for instant playback
app.get('/api/audio/manifest', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=10');
  res.json({
    count: knownSavedHashes.size,
    readyHashes: Array.from(knownSavedHashes),
  });
});

// GET /api/audio/:filename — Immutable static audio file route with HTTP 206 range support
app.get('/api/audio/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  const match = HASH_FILE_RE.exec(filename);
  if (!match) {
    res.status(400).json({ error: 'Nama fail audio tidak sah.' });
    return;
  }
  const filePath = getAudioFilePath(match[1]);
  if (!fs.existsSync(filePath)) {
    knownSavedHashes.delete(match[1]);
    res.status(404).json({ error: 'Fail audio belum tersedia.' });
    return;
  }
  res.setHeader('Content-Type', 'audio/wav');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Accept-Ranges', 'bytes');
  res.sendFile(filePath, (err) => {
    if (err && !res.headersSent) {
      knownSavedHashes.delete(match[1]);
      res.status(404).json({ error: 'Fail audio tidak dapat dimuatkan.' });
    }
  });
});

// POST /api/audio/ensure — Return saved audio URL immediately; generate ONCE only if missing
app.post('/api/audio/ensure', async (req, res) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const mode = req.body?.mode === 'explain' ? 'explain' : 'read';

    if (!rawText) {
      res.status(400).json({ error: 'Teks untuk dibaca tidak boleh kosong.' });
      return;
    }
    if (rawText.length > 10000) {
      res.status(400).json({ error: 'Teks terlalu panjang untuk dibacakan sekaligus.' });
      return;
    }

    const voice: 'Kore' | 'Charon' = requestedVoice === 'Charon' ? 'Charon' : 'Kore';
    const speechText = prepareMalaySpeechText(rawText);
    const hash = getCacheHash(`v2:${voice}:${mode}:${speechText}`);

    // Serve saved file even if API key is unset or exhausted!
    const existing = getExistingAudio(hash);
    if (existing) {
      res.json({ url: existing.url, hash: existing.hash, cached: true, size: existing.size });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Kunci API Gemini belum dikonfigurasi pada pelayan (Settings > Secrets).',
      });
      return;
    }

    const result = await ensureAudioFile(rawText, voice, mode);
    res.json({
      url: result.url,
      hash: result.hash,
      cached: result.cached,
      size: result.size,
    });
  } catch (err: unknown) {
    if (isQuotaError(err)) {
      if (!(err instanceof QuotaCooldownError)) {
        console.warn('Audio ensure quota reached; serving saved clips only until reset.');
      }
      sendQuotaExceededResponse(res, err);
      return;
    }
    console.error('Audio ensure error:', err);
    if (isAuthError(err)) {
      res.status(403).json({
        error: 'Sila semak kunci API Gemini anda di panel Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({
      error: 'Maaf, berlaku gangguan semasa menjana suara Bahasa Melayu.',
    });
  }
});

// POST /api/tts — Backed by the exact same deduplicated persistent file store
app.post('/api/tts', async (req, res) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const mode = req.body?.mode === 'explain' ? 'explain' : 'read';

    if (!rawText) {
      res.status(400).json({ error: 'Teks untuk dibaca tidak boleh kosong.' });
      return;
    }
    if (rawText.length > 10000) {
      res.status(400).json({ error: 'Teks terlalu panjang untuk dibacakan sekaligus.' });
      return;
    }

    const voice: 'Kore' | 'Charon' = requestedVoice === 'Charon' ? 'Charon' : 'Kore';
    const hash = getCacheHash(`v2:${voice}:${mode}:${prepareMalaySpeechText(rawText)}`);
    if (!getExistingAudio(hash) && !process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Kunci API Gemini belum dikonfigurasi pada pelayan (Settings > Secrets).',
      });
      return;
    }

    const result = await ensureAudioFile(rawText, voice, mode);
    const wavBuf = fs.readFileSync(result.filePath);
    res.json({
      url: result.url,
      audioBase64: wavBuf.toString('base64'),
      mimeType: 'audio/wav',
      cached: result.cached,
    });
  } catch (err: unknown) {
    if (isQuotaError(err)) {
      if (!(err instanceof QuotaCooldownError)) {
        console.warn('TTS quota reached; serving saved clips only until reset.');
      }
      sendQuotaExceededResponse(res, err);
      return;
    }
    console.error('TTS error:', err);
    if (isAuthError(err)) {
      res.status(403).json({
        error: 'Sila semak kunci API Gemini anda di panel Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({
      error: 'Maaf, berlaku gangguan semasa menjana suara Bahasa Melayu.',
    });
  }
});

// POST /api/tts/stream — Backed by the exact same deduplicated persistent file store
app.post('/api/tts/stream', async (req, res) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const mode = req.body?.mode === 'explain' ? 'explain' : 'read';

    if (!rawText) {
      res.status(400).json({ error: 'Teks untuk dibaca tidak boleh kosong.' });
      return;
    }
    if (rawText.length > 10000) {
      res.status(400).json({ error: 'Teks terlalu panjang untuk dibacakan sekaligus.' });
      return;
    }

    const voice: 'Kore' | 'Charon' = requestedVoice === 'Charon' ? 'Charon' : 'Kore';
    const hash = getCacheHash(`v2:${voice}:${mode}:${prepareMalaySpeechText(rawText)}`);
    if (!getExistingAudio(hash) && !process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Kunci API Gemini belum dikonfigurasi pada pelayan (Settings > Secrets).',
      });
      return;
    }

    const result = await ensureAudioFile(rawText, voice, mode);
    const pcm = wavToPcmBuffer(fs.readFileSync(result.filePath));
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Audio-Format', 'pcm_l16_24000');
    res.setHeader('X-Audio-Cached', String(result.cached));
    res.setHeader('X-Audio-Url', result.url);
    res.end(pcm);
  } catch (err: unknown) {
    if (isQuotaError(err)) {
      if (!(err instanceof QuotaCooldownError)) {
        console.warn('TTS stream quota reached; serving saved clips only until reset.');
      }
      sendQuotaExceededResponse(res, err);
      return;
    }
    console.error('TTS stream error:', err);
    if (isAuthError(err)) {
      res.status(403).json({
        error: 'Sila semak kunci API Gemini anda di panel Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({
      error: 'Maaf, berlaku gangguan semasa menjana suara Bahasa Melayu.',
    });
  }
});

// POST /api/ask — Smart Q&A Tutor + Automatic Navigation Command Routing (no question/length limit)
app.post('/api/ask', async (req, res) => {
  try {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const currentView = typeof req.body?.currentView === 'string' ? req.body.currentView : 'home';
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      res.status(400).json({ error: 'Sila tulis soalan atau arahan anda.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Kunci API Gemini belum dikonfigurasi pada pelayan (Settings > Secrets).',
      });
      return;
    }

    // Keep prompt lean on very long sessions while allowing unlimited user questions
    const validHistory = history.filter(
      (h: unknown): h is { role: string; text: string } =>
        typeof h === 'object' && h !== null && 'role' in h && 'text' in h
    );
    let conversationText = '';
    const collected: string[] = [];
    let totalChars = 0;
    for (let i = validHistory.length - 1; i >= 0; i--) {
      const h = validHistory[i];
      const line = `${h.role === 'user' ? 'Pelajar' : 'Guru'}: ${String(h.text)}`;
      if (collected.length >= 12 && totalChars + line.length > 6000) break;
      collected.unshift(line);
      totalChars += line.length;
    }
    conversationText = collected.join('\n');

    const userPrompt = conversationText
      ? `Halaman semasa: ${currentView}\n\nPerbualan terkini:\n${conversationText}\n\nMesej baharu pelajar: ${message}`
      : `Halaman semasa: ${currentView}\n\nMesej pelajar: ${message}`;

    const systemInstruction = `Anda ialah guru Bahasa Melayu yang mesra dan pakar buku "Bahasa Diraja" karya Prof. Emeritus Dato' Dr. Hajah Asmah Haji Omar.
Sentiasa jawab dalam BAHASA MELAYU sahaja secara pantas, padat, tepat, dan mudah difahami (2 hingga 4 ayat ringkas kecuali pelajar minta huraian panjang).
Jika pelajar menyuruh membuka mana-mana halaman, bab, seksyen, glosari atau kuiz (cth: "buka bab 2", "nak buat kuiz", "tunjuk jadual ganti nama", "terangkan akhiran -nda dan buka bahagiannya"), wajib tetapkan "navTarget" (dan "navSectionId" jika ada). Jika soalan kefahaman biasa tanpa arahan navigasi, tetapkan "navTarget": "none".

${BOOK_CONTEXT}`;

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              jawapan: {
                type: 'string',
                description: 'Jawapan mesra, tepat dan padat dalam Bahasa Melayu sahaja.',
              },
              navTarget: {
                type: 'string',
                enum: ['none', 'home', 'bab-1', 'bab-2', 'bab-3', 'bab-4', 'bab-5', 'glosari', 'kuiz'],
                description: 'Sasaran halaman yang hendak dibuka secara automatik jika diminta.',
              },
              navSectionId: {
                type: 'string',
                description: 'ID seksyen khusus jika ada (cth: bab-2-2.3.2), atau string kosong.',
              },
              navLabel: {
                type: 'string',
                description: 'Label ringkas Bahasa Melayu bagi destinasi (cth: Bab 2: Ciri-ciri Khusus), atau string kosong.',
              },
            },
            required: ['jawapan', 'navTarget', 'navSectionId', 'navLabel'],
          },
        },
      }, { retries: { strategy: 'none' }, retry_codes: [] })
    );

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: 'Tidak menerima jawapan daripada pelayan guru pintar.' });
      return;
    }

    const cleanedJson = rawJson
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed: {
      jawapan?: string;
      navTarget?: string;
      navSectionId?: string;
      navLabel?: string;
    };
    try {
      const candidate: unknown = JSON.parse(cleanedJson);
      parsed =
        candidate && typeof candidate === 'object' && !Array.isArray(candidate)
          ? (candidate as typeof parsed)
          : { jawapan: cleanedJson, navTarget: 'none' };
    } catch {
      parsed = { jawapan: cleanedJson, navTarget: 'none' };
    }

    const allowedTargets = new Set([
      'none',
      'home',
      'bab-1',
      'bab-2',
      'bab-3',
      'bab-4',
      'bab-5',
      'glosari',
      'kuiz',
    ]);
    const navTarget = parsed.navTarget && allowedTargets.has(parsed.navTarget) ? parsed.navTarget : 'none';

    res.json({
      jawapan: parsed.jawapan || 'Baik, saya sedia membantu anda memahami Bahasa Diraja.',
      navTarget: navTarget === 'none' ? undefined : navTarget,
      navSectionId: parsed.navSectionId?.trim() || undefined,
      navLabel: parsed.navLabel?.trim() || undefined,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('too_many_requests') || message.includes('429')) {
      console.warn('Ask quota reached (429).');
      res.status(429).json({
        error: 'Terlalu banyak soalan dalam masa singkat. Sila cuba sebentar lagi.',
      });
      return;
    }
    console.error('Ask error:', err);
    if (message.includes('API_KEY') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
      res.status(403).json({
        error: 'Sila semak kunci API Gemini anda di panel Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({
      error: 'Maaf, berlaku masalah semasa memproses soalan anda. Sila cuba semula.',
    });
  }
});

// Universal Bahasa Melayu voice transcription (works in Chrome, Safari, Firefox, Edge, mobile & iframes)
const ALLOWED_AUDIO_MIMES: Record<string, string> = {
  'audio/webm': 'audio/webm',
  'audio/mp4': 'audio/mp4',
  'audio/ogg': 'audio/ogg',
  'audio/wav': 'audio/wav',
  'audio/x-wav': 'audio/wav',
  'audio/mpeg': 'audio/mpeg',
  'audio/mp3': 'audio/mpeg',
  'audio/aac': 'audio/aac',
  'audio/x-m4a': 'audio/mp4',
};

app.post('/api/transcribe', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Perkhidmatan penukaran suara belum diaktifkan pada pelayan. Sila taip soalan anda.',
      });
      return;
    }

    const body = req.body as { audioBase64?: unknown; mimeType?: unknown } | undefined;
    const rawBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/i, '').trim();

    if (!cleanBase64) {
      res.status(400).json({ error: 'Tiada data rakaman audio diterima.' });
      return;
    }
    if (cleanBase64.length > 8_000_000) {
      res.status(413).json({
        error: 'Rakaman audio terlalu besar. Sila rakam lebih pendek (maksimum 30 saat).',
      });
      return;
    }

    const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'audio/webm';
    const baseMime = (rawMime.split(';')[0] || 'audio/webm').trim();
    const normalizedMime = ALLOWED_AUDIO_MIMES[baseMime];
    if (!normalizedMime) {
      res.status(400).json({ error: 'Format rakaman audio tidak disokong.' });
      return;
    }

    const interaction = await withRetry(() =>
      audioAi.interactions.create(
        {
          model: 'gemini-3.5-transcribe',
          input: [
            { type: 'audio', data: cleanBase64, mime_type: normalizedMime },
            {
              type: 'text',
              text: 'Transkripsikan rakaman audio Bahasa Melayu ini dengan tepat. Keluarkan hanya perkataan yang disebut sahaja tanpa sebarang ulasan, label, atau tanda petikan. Jika tiada pertuturan yang jelas, keluarkan rentetan kosong.',
            },
          ],
          store: false,
        },
        { retries: { strategy: 'none' }, retry_codes: [] }
      )
    );

    const text = (interaction.output_text || '').trim();
    res.json({ text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('too_many_requests') || message.includes('429')) {
      console.warn('Transcribe quota reached (429).');
      res.status(429).json({
        error: 'Had penggunaan penukaran suara telah dicapai buat sementara. Sila taip soalan anda.',
      });
      return;
    }
    if (message.includes('API_KEY') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
      res.status(403).json({
        error: 'Sila semak kunci API Gemini anda di panel Settings > Secrets.',
      });
      return;
    }
    console.error('Transcribe error:', err);
    res.status(500).json({
      error: 'Maaf, rakaman suara tidak dapat ditukar kepada teks. Sila cuba lagi atau taip soalan anda.',
    });
  }
});

// Mount Vite in dev, static dist in prod
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bahasa Diraja server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

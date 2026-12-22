// Unified Bahasa Melayu Audio Manager:
// 1. Primary: Plays immutable saved Gemini studio WAV files from /api/audio/<hash>.wav
//    (generated once per unique phrase, ZERO Gemini API calls on replay).
// 2. Fallback Generator (when Gemini hits Free Tier 429 daily limit or API key is unset):
//    Automatically uses the browser's Bahasa Melayu SpeechSynthesis engine with natural
//    voice scoring, sentence chunking (prevents Chrome cutoff), gender tuning, and full
//    Play / Pause / Resume / Replay / Stop / Speed controls.

export type VoiceOption = 'Kore' | 'Charon';
export type NarrationMode = 'read' | 'explain';
export type AudioStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';
export type AudioSource = 'none' | 'gemini' | 'device';

export interface AudioState {
  activeId: string | null;
  activeMode: NarrationMode | null;
  status: AudioStatus;
  source: AudioSource;
  voiceLabel: string | null;
  currentTime: number;
  duration: number;
  cached: boolean;
  fallbackNotice: string | null;
  errorMessage: string | null;
}

const STORAGE_URLS = 'bahasa_diraja_audio_urls_v2';
const STORAGE_FALLBACK = 'bahasa_diraja_device_fallback';
const STORAGE_DEVICE_VOICE = 'bahasa_diraja_device_voice';

const savedUrlCache = new Map<string, string>();
let currentAudio: HTMLAudioElement | null = null;
let currentAbort: AbortController | null = null;
let activeText = '';
let playSessionId = 0;

// Device SpeechSynthesis state
let deviceChunks: string[] = [];
let deviceChunkIndex = 0;
let deviceElapsedTimer: number | null = null;
let deviceCurrentUtterance: SpeechSynthesisUtterance | null = null;
let deviceEstimatedDuration = 0;
let deviceStartTimeMs = 0;
let devicePausedElapsedSec = 0;
let deviceSelectedVoiceName = '';
let deviceFallbackEnabled = true;

let currentVoice: VoiceOption = 'Kore';
let currentRate = 0.85;

try {
  const savedVoice = window.localStorage.getItem('bahasa_diraja_voice');
  if (savedVoice === 'Kore' || savedVoice === 'Charon') currentVoice = savedVoice;
  const savedRate = Number(window.localStorage.getItem('bahasa_diraja_rate_v3'));
  if ([0.85, 1, 1.15].includes(savedRate)) currentRate = savedRate;

  const savedFallback = window.localStorage.getItem(STORAGE_FALLBACK);
  if (savedFallback === 'off') deviceFallbackEnabled = false;

  const savedDeviceVoice = window.localStorage.getItem(STORAGE_DEVICE_VOICE);
  if (savedDeviceVoice) deviceSelectedVoiceName = savedDeviceVoice;

  const rawUrls = window.localStorage.getItem(STORAGE_URLS);
  if (rawUrls) {
    const parsed: unknown = JSON.parse(rawUrls);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        if (typeof v === 'string' && v.startsWith('/api/audio/')) {
          savedUrlCache.set(k, v);
        }
      }
    }
  }
} catch {
  // ignore storage errors
}

function persistUrlMap(): void {
  try {
    const entries = Array.from(savedUrlCache.entries()).slice(-400);
    window.localStorage.setItem(STORAGE_URLS, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore quota errors
  }
}

// Prune any stale /api/audio/<hash>.wav URLs from localStorage that no longer exist on the server
if (typeof window !== 'undefined' && savedUrlCache.size > 0) {
  fetch('/api/audio/manifest')
    .then((r) => (r.ok ? r.json() : null))
    .then((data: { readyHashes?: unknown } | null) => {
      if (!data || !Array.isArray(data.readyHashes)) return;
      const valid = new Set(data.readyHashes.filter((h): h is string => typeof h === 'string'));
      let changed = false;
      for (const [key, url] of savedUrlCache.entries()) {
        const match = /^\/api\/audio\/([a-f0-9]{64})\.wav$/.exec(url);
        if (!match || !valid.has(match[1])) {
          savedUrlCache.delete(key);
          changed = true;
        }
      }
      if (changed) persistUrlMap();
    })
    .catch(() => {
      // ignore offline/transient manifest check failure
    });
}

class StudioQuotaError extends Error {
  readonly retryAfterSeconds: number;
  constructor(message: string, retryAfterSeconds = 0) {
    super(message);
    this.name = 'StudioQuotaError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

type Listener = (state: AudioState) => void;
const listeners = new Set<Listener>();
let state: AudioState = {
  activeId: null,
  activeMode: null,
  status: 'idle',
  source: 'none',
  voiceLabel: null,
  currentTime: 0,
  duration: 0,
  cached: false,
  fallbackNotice: null,
  errorMessage: null,
};

function emit(next: Partial<AudioState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn(state));
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function subscribeAudio(fn: Listener): () => void {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

export function getVoiceOption(): VoiceOption {
  return currentVoice;
}

export function setVoiceOption(voice: VoiceOption): void {
  currentVoice = voice;
  try {
    window.localStorage.setItem('bahasa_diraja_voice', voice);
  } catch {
    // ignore
  }
}

export function getPlaybackRate(): number {
  return currentRate;
}

export function setPlaybackRate(rate: number): void {
  const safeRate = [0.85, 1, 1.15].includes(rate) ? rate : 1;
  currentRate = safeRate;
  if (currentAudio) {
    currentAudio.preservesPitch = true;
    (currentAudio as unknown as { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
    currentAudio.playbackRate = safeRate;
  } else if (state.source === 'device' && state.status === 'playing' && state.activeId && activeText) {
    const resumeIdx = Math.max(0, Math.min(deviceChunkIndex, Math.max(0, deviceChunks.length - 1)));
    const notice = state.fallbackNotice;
    const session = ++playSessionId;
    void startDeviceSpeech(
      state.activeId,
      state.activeMode ?? 'read',
      activeText,
      session,
      notice,
      resumeIdx
    );
  }
  try {
    window.localStorage.setItem('bahasa_diraja_rate_v3', String(safeRate));
  } catch {
    // ignore
  }
}

export function isDeviceFallbackEnabled(): boolean {
  return deviceFallbackEnabled;
}

export function setDeviceFallbackEnabled(enabled: boolean): void {
  deviceFallbackEnabled = enabled;
  try {
    window.localStorage.setItem(STORAGE_FALLBACK, enabled ? 'on' : 'off');
  } catch {
    // ignore
  }
}

export function getDeviceVoiceName(): string {
  return deviceSelectedVoiceName;
}

export function setDeviceVoiceName(name: string): void {
  deviceSelectedVoiceName = name;
  try {
    window.localStorage.setItem(STORAGE_DEVICE_VOICE, name);
  } catch {
    // ignore
  }
}

export function hasSpeechSynthesis(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

// Mirror server text normalization so device fallback pronounces Malay titles & symbols naturally
function prepareMalaySpeechText(rawText: string): string {
  return rawText
    .replace(/[*_`#>]+/g, '')
    .replace(/\bA\s*→\s*B\b/g, 'daripada Raja kepada rakyat')
    .replace(/\bB\s*→\s*A\b/g, 'daripada rakyat kepada Raja')
    .replace(/\bA\s*,\s*B\b/g, 'digunakan oleh Raja dan rakyat')
    .replace(/→/g, ' kepada ')
    .replace(/±/g, 'lebih kurang ')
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
    .replace(/(^|[\s(“"'])-nda(?=$|[\s.,;:)!?”"'])/gi, '$1enda')
    .replace(/(^|[\s(“"'])-anda(?=$|[\s.,;:)!?”"'])/gi, '$1anda')
    .replace(/(^|[\s(“"'])per-(?=$|[\s.,;:)!?”"'])/gi, '$1per')
    .replace(/\bper-\.\.\.-kan\b/gi, 'per dan kan')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\s*\/\s*/g, ' atau ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function splitIntoSpeechChunks(text: string, maxLen = 210): string[] {
  const sentences = text
    .split(/(?<=[.!?;\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      chunks.push(sentence);
      continue;
    }
    const parts = sentence.split(/,\s+/);
    let current = '';
    for (const part of parts) {
      const candidate = current ? `${current}, ${part}` : part;
      if (candidate.length <= maxLen) {
        current = candidate;
      } else {
        if (current) chunks.push(current);
        if (part.length <= maxLen) {
          current = part;
        } else {
          // Final hard wrap on whitespace for very long unpunctuated clauses
          const words = part.split(/\s+/);
          let buf = '';
          for (const w of words) {
            const next = buf ? `${buf} ${w}` : w;
            if (next.length > maxLen && buf) {
              chunks.push(buf);
              buf = w;
            } else {
              buf = next;
            }
          }
          current = buf;
        }
      }
    }
    if (current) chunks.push(current);
  }
  return chunks.length > 0 ? chunks : [text];
}

const FEMALE_VOICE_RE =
  /yasmin|amira|siti|puteri|nur|damayanti|female|wanita|perempuan|gadis|ayla|nadia|aisyah|fatimah|suraya|farah|hanna|hana|lisa|maya|sarah|sofia/;
const MALE_VOICE_RE =
  /\b(osman|faiz|hakim|rizal|amir|ardhi|andika|male|lelaki|adam|arjun|ravi|daniel|david|mark|james)\b/;

function scoreMalayVoice(v: SpeechSynthesisVoice, gender: VoiceOption): number {
  const lang = (v.lang || '').toLowerCase();
  const name = (v.name || '').toLowerCase();
  let score = 0;

  // Strongly prefer Malaysian Malay, then generic Malay, then Indonesian as close phonetic fallback
  if (lang === 'ms-my' || lang.startsWith('ms-my')) score += 120;
  else if (lang.startsWith('ms')) score += 95;
  else if (lang.startsWith('id-id')) score += 55;
  else if (lang.startsWith('id')) score += 45;
  else return -1;

  // Prefer natural / neural / cloud-enhanced human-like voices
  if (/natural|neural|online|wavenet|enhanced|premium|siri|google/.test(name)) {
    score += 30;
  }

  // Strongly align with the selected gender (Guru Wanita / Guru Lelaki)
  if (gender === 'Kore') {
    if (FEMALE_VOICE_RE.test(name)) score += 40;
    else if (MALE_VOICE_RE.test(name)) score -= 60;
  } else {
    if (MALE_VOICE_RE.test(name)) score += 40;
    else if (FEMALE_VOICE_RE.test(name)) score -= 60;
  }

  return score;
}

export function getAvailableMalayVoices(): SpeechSynthesisVoice[] {
  if (!hasSpeechSynthesis()) return [];
  const all = window.speechSynthesis.getVoices();
  return all
    .map((v) => ({ v, s: scoreMalayVoice(v, currentVoice) }))
    .filter((item) => item.s >= 0)
    .sort((a, b) => b.s - a.s)
    .map((item) => item.v);
}

function pickBestDeviceVoice(gender: VoiceOption): SpeechSynthesisVoice | null {
  if (!hasSpeechSynthesis()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  if (deviceSelectedVoiceName) {
    const manual = voices.find((v) => v.name === deviceSelectedVoiceName);
    if (manual) {
      const mName = (manual.name || '').toLowerCase();
      const mismatch =
        (gender === 'Kore' && MALE_VOICE_RE.test(mName)) ||
        (gender === 'Charon' && FEMALE_VOICE_RE.test(mName));
      if (!mismatch) return manual;
    }
  }

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreMalayVoice(v, gender);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

async function waitForVoices(timeoutMs = 350): Promise<void> {
  if (!hasSpeechSynthesis()) return;
  if (window.speechSynthesis.getVoices().length > 0) return;
  await new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      resolve();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    window.setTimeout(finish, timeoutMs);
  });
}

function clearDeviceTimer(): void {
  if (deviceElapsedTimer !== null) {
    window.clearInterval(deviceElapsedTimer);
    deviceElapsedTimer = null;
  }
}

function stopDeviceSpeech(): void {
  clearDeviceTimer();
  deviceCurrentUtterance = null;
  deviceChunks = [];
  deviceChunkIndex = 0;
  devicePausedElapsedSec = 0;
  deviceEstimatedDuration = 0;
  if (hasSpeechSynthesis()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function estimateSpeechSeconds(text: string, rate: number): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  const wordsPerSec = 2.45 * Math.max(0.6, rate);
  return Math.max(1.2, words / wordsPerSec);
}

function startDeviceElapsedTimer(session: number): void {
  clearDeviceTimer();
  deviceStartTimeMs = Date.now();
  deviceElapsedTimer = window.setInterval(() => {
    if (session !== playSessionId || state.source !== 'device' || state.status !== 'playing') {
      clearDeviceTimer();
      return;
    }
    const elapsed = devicePausedElapsedSec + (Date.now() - deviceStartTimeMs) / 1000;
    const clamped = Math.min(elapsed, Math.max(deviceEstimatedDuration - 0.1, 0.1));
    emit({ currentTime: clamped, duration: deviceEstimatedDuration });
  }, 200);
}

async function startDeviceSpeech(
  id: string,
  mode: NarrationMode,
  rawText: string,
  session: number,
  fallbackNotice: string | null,
  startChunkIndex = 0
): Promise<void> {
  if (!hasSpeechSynthesis()) {
    throw new Error(
      fallbackNotice ||
        'Pelayar anda tidak menyokong penjana suara sandaran. Sila naik taraf kunci API di Settings > Secrets.'
    );
  }

  await waitForVoices(350);
  if (session !== playSessionId) return;

  stopDeviceSpeech();
  const cleanText = prepareMalaySpeechText(rawText);
  deviceChunks = splitIntoSpeechChunks(cleanText);
  deviceChunkIndex = Math.max(0, Math.min(startChunkIndex, Math.max(0, deviceChunks.length - 1)));
  const tunedRate = Math.max(0.75, Math.min(1.25, currentRate * 0.96));
  deviceEstimatedDuration = estimateSpeechSeconds(cleanText, tunedRate);
  const completedRatio = deviceChunks.length > 0 ? deviceChunkIndex / deviceChunks.length : 0;
  devicePausedElapsedSec = deviceEstimatedDuration * completedRatio;
  activeText = rawText;

  const chosenVoice = pickBestDeviceVoice(currentVoice);
  const voiceNameLabel = chosenVoice
    ? chosenVoice.name
    : currentVoice === 'Charon'
      ? 'Suara Lelaki Peranti'
      : 'Suara Wanita Peranti';

  // Keep pitch natural (1.0) on gender-matched voices; apply only a gentle nudge otherwise
  const nameLower = (chosenVoice?.name || '').toLowerCase();
  const isAlreadyGenderMatched =
    currentVoice === 'Kore'
      ? FEMALE_VOICE_RE.test(nameLower)
      : MALE_VOICE_RE.test(nameLower);
  const tunedPitch = isAlreadyGenderMatched
    ? 1.0
    : currentVoice === 'Charon'
      ? 0.89
      : 1.03;

  emit({
    activeId: id,
    activeMode: mode,
    status: 'playing',
    source: 'device',
    voiceLabel: voiceNameLabel,
    currentTime: devicePausedElapsedSec,
    duration: deviceEstimatedDuration,
    cached: false,
    fallbackNotice,
    errorMessage: null,
  });

  const speakNextChunk = () => {
    if (session !== playSessionId) return;
    if (deviceChunkIndex >= deviceChunks.length) {
      clearDeviceTimer();
      deviceCurrentUtterance = null;
      emit({
        status: 'ended',
        currentTime: deviceEstimatedDuration,
        duration: deviceEstimatedDuration,
      });
      return;
    }

    const utterance = new SpeechSynthesisUtterance(deviceChunks[deviceChunkIndex]);
    utterance.lang = chosenVoice?.lang || 'ms-MY';
    if (chosenVoice) utterance.voice = chosenVoice;
    utterance.rate = tunedRate;
    utterance.pitch = tunedPitch;

    utterance.onend = () => {
      if (session !== playSessionId || deviceCurrentUtterance !== utterance) return;
      deviceChunkIndex += 1;
      speakNextChunk();
    };

    utterance.onerror = (ev) => {
      if (session !== playSessionId || deviceCurrentUtterance !== utterance) return;
      // Ignore benign cancel/interrupt errors caused by user switching cards
      if (ev.error === 'canceled' || ev.error === 'interrupted') return;
      clearDeviceTimer();
      deviceCurrentUtterance = null;
      emit({
        status: 'error',
        errorMessage: 'Penjana suara peranti tidak dapat memainkan audio ini.',
      });
    };

    deviceCurrentUtterance = utterance;
    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      clearDeviceTimer();
      deviceCurrentUtterance = null;
      emit({
        status: 'error',
        errorMessage: 'Penjana suara peranti disekat oleh pelayar. Sila klik Play sekali lagi.',
      });
    }
  };

  startDeviceElapsedTimer(session);
  speakNextChunk();
}

export function stopNarration(): void {
  playSessionId += 1;
  if (currentAbort) {
    currentAbort.abort();
    currentAbort = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.ontimeupdate = null;
    currentAudio.onloadedmetadata = null;
    currentAudio = null;
  }
  stopDeviceSpeech();
  activeText = '';
  emit({
    activeId: null,
    activeMode: null,
    status: 'idle',
    source: 'none',
    voiceLabel: null,
    currentTime: 0,
    duration: 0,
    cached: false,
    fallbackNotice: null,
    errorMessage: null,
  });
}

export function pauseNarration(): void {
  if (state.status !== 'playing') return;

  if (state.source === 'device' && hasSpeechSynthesis()) {
    devicePausedElapsedSec += (Date.now() - deviceStartTimeMs) / 1000;
    clearDeviceTimer();
    try {
      window.speechSynthesis.pause();
    } catch {
      // ignore
    }
    emit({
      status: 'paused',
      currentTime: Math.min(devicePausedElapsedSec, deviceEstimatedDuration),
    });
    return;
  }

  if (!currentAudio) return;
  currentAudio.pause();
  emit({
    status: 'paused',
    currentTime: currentAudio.currentTime,
    duration: Number.isFinite(currentAudio.duration) ? currentAudio.duration : state.duration,
  });
}

export async function resumeNarration(): Promise<void> {
  if (state.source === 'device' && hasSpeechSynthesis()) {
    if (state.status === 'ended' && state.activeId && activeText) {
      await replayNarration(state.activeId, activeText, state.activeMode ?? 'read');
      return;
    }
    try {
      // Recover cleanly if Chrome silently dropped a long-paused SpeechSynthesis utterance
      if (!window.speechSynthesis.speaking && !window.speechSynthesis.paused && state.activeId && activeText) {
        const notice = state.fallbackNotice;
        const resumeIdx = Math.max(0, Math.min(deviceChunkIndex, Math.max(0, deviceChunks.length - 1)));
        const session = ++playSessionId;
        await startDeviceSpeech(
          state.activeId,
          state.activeMode ?? 'read',
          activeText,
          session,
          notice,
          resumeIdx
        );
        return;
      }
      window.speechSynthesis.resume();
      emit({ status: 'playing', errorMessage: null });
      startDeviceElapsedTimer(playSessionId);
    } catch {
      emit({
        status: 'error',
        errorMessage: 'Audio tidak dapat disambung semula pada pelayar ini.',
      });
    }
    return;
  }

  if (!currentAudio) return;
  try {
    if (state.status === 'ended') {
      currentAudio.currentTime = 0;
    }
    currentAudio.preservesPitch = true;
    (currentAudio as unknown as { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
    currentAudio.playbackRate = currentRate;
    await currentAudio.play();
    emit({ status: 'playing', errorMessage: null });
  } catch {
    emit({
      status: 'error',
      errorMessage: 'Audio tidak dapat disambung semula pada pelayar ini.',
    });
  }
}

export function seekNarration(ratio: number): void {
  if (state.source === 'device') return;
  if (!currentAudio || !Number.isFinite(currentAudio.duration) || currentAudio.duration <= 0) return;
  const clamped = Math.max(0, Math.min(1, ratio));
  currentAudio.currentTime = clamped * currentAudio.duration;
  emit({ currentTime: currentAudio.currentTime });
}

async function ensureSavedAudioUrl(
  cacheKey: string,
  text: string,
  mode: NarrationMode,
  signal: AbortSignal,
  skipClientCache = false
): Promise<{ url: string; cached: boolean }> {
  if (!skipClientCache) {
    const known = savedUrlCache.get(cacheKey);
    if (known) {
      return { url: known, cached: true };
    }
  }

  const res = await fetch('/api/audio/ensure', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice: currentVoice, mode }),
    signal,
  });

  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    cached?: boolean;
    code?: string;
    retryAfterSeconds?: number;
    error?: string;
  };

  if (res.status === 429 || data.code === 'QUOTA_EXCEEDED' || res.status === 503) {
    const retrySec = Number(data.retryAfterSeconds) || 0;
    throw new StudioQuotaError(
      data.error ||
        'Had harian audio studio pelan percuma telah dicapai buat masa ini.',
      retrySec
    );
  }

  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Gagal menjana atau memuatkan audio Bahasa Melayu.');
  }

  savedUrlCache.set(cacheKey, data.url);
  persistUrlMap();
  return { url: data.url, cached: Boolean(data.cached) };
}

function attachAndPlay(
  id: string,
  mode: NarrationMode,
  text: string,
  url: string,
  cached: boolean,
  session: number,
  cacheKey: string,
  allowRetryMissing: boolean
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.preservesPitch = true;
    (audio as unknown as { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
    audio.playbackRate = currentRate;
    currentAudio = audio;
    activeText = text;

    audio.onloadedmetadata = () => {
      if (session === playSessionId && currentAudio === audio) {
        audio.preservesPitch = true;
        (audio as unknown as { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
        audio.playbackRate = currentRate;
        emit({ duration: Number.isFinite(audio.duration) ? audio.duration : 0 });
      }
    };

    audio.ontimeupdate = () => {
      if (session === playSessionId && currentAudio === audio) {
        emit({
          currentTime: audio.currentTime,
          duration: Number.isFinite(audio.duration) ? audio.duration : state.duration,
        });
      }
    };

    audio.onended = () => {
      if (session === playSessionId && currentAudio === audio) {
        emit({
          status: 'ended',
          currentTime: Number.isFinite(audio.duration) ? audio.duration : state.duration,
          duration: Number.isFinite(audio.duration) ? audio.duration : state.duration,
        });
      }
    };

    audio.onerror = async () => {
      if (session !== playSessionId || currentAudio !== audio) {
        resolve();
        return;
      }
      audio.onended = null;
      audio.onerror = null;
      audio.ontimeupdate = null;
      audio.onloadedmetadata = null;
      currentAudio = null;

      if (allowRetryMissing) {
        savedUrlCache.delete(cacheKey);
        persistUrlMap();
        try {
          const controller = new AbortController();
          currentAbort = controller;
          const fresh = await ensureSavedAudioUrl(cacheKey, text, mode, controller.signal, true);
          if (session !== playSessionId || controller.signal.aborted) {
            resolve();
            return;
          }
          currentAbort = null;
          await attachAndPlay(id, mode, text, fresh.url, fresh.cached, session, cacheKey, false);
          resolve();
          return;
        } catch (err) {
          currentAbort = null;
          reject(err);
          return;
        }
      }
      reject(new Error('Fail audio yang disimpan tidak dapat dimainkan pada pelayar ini.'));
    };

    audio
      .play()
      .then(() => {
        if (session === playSessionId && currentAudio === audio) {
          emit({
            activeId: id,
            activeMode: mode,
            status: 'playing',
            source: 'gemini',
            voiceLabel: currentVoice === 'Charon' ? 'Guru Lelaki' : 'Guru Wanita',
            currentTime: audio.currentTime,
            duration: Number.isFinite(audio.duration) ? audio.duration : 0,
            cached,
            fallbackNotice: null,
            errorMessage: null,
          });
        }
        resolve();
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          resolve();
          return;
        }
        audio.onended = null;
        audio.onerror = null;
        audio.ontimeupdate = null;
        audio.onloadedmetadata = null;
        if (currentAudio === audio) currentAudio = null;
        reject(new Error('Pelayar menyekat main balik audio automatik. Sila klik Play sekali lagi.'));
      });
  });
}

/**
 * Play / Pause / Resume / Replay smart toggle:
 * - Same card playing -> Pause
 * - Same card paused -> Resume from current position
 * - Same card ended -> Replay from 0:00 (0 API call)
 * - Different card or idle -> Play saved Gemini WAV if available; otherwise generate once.
 *   If Gemini daily limit is reached and Penjana Suara Sandaran is active, seamlessly
 *   generates natural Bahasa Melayu speech using the device voice engine.
 */
export async function playNarration(
  id: string,
  text: string,
  mode: NarrationMode = 'read',
  options?: { forceStudioRetry?: boolean; forceDevice?: boolean }
): Promise<void> {
  if (!options?.forceStudioRetry && !options?.forceDevice) {
    if (state.activeId === id && state.activeMode === mode) {
      if (state.status === 'playing') {
        pauseNarration();
        return;
      }
      if (state.status === 'paused' && (currentAudio || state.source === 'device')) {
        await resumeNarration();
        return;
      }
      if (state.status === 'ended' && (currentAudio || state.source === 'device')) {
        await replayNarration(id, text, mode);
        return;
      }
      if (state.status === 'loading') {
        stopNarration();
        return;
      }
    }
  }

  stopNarration();
  const session = playSessionId;
  const cacheKey = `${currentVoice}:${mode}:${text}`;
  const isKnownCached = savedUrlCache.has(cacheKey);

  if (options?.forceDevice) {
    try {
      await startDeviceSpeech(
        id,
        mode,
        text,
        session,
        'Menggunakan penjana suara Bahasa Melayu peranti.'
      );
    } catch (err: unknown) {
      if (session !== playSessionId) return;
      emit({
        activeId: id,
        activeMode: mode,
        status: 'error',
        errorMessage: err instanceof Error ? err.message : 'Gagal menjana suara peranti.',
      });
    }
    return;
  }

  emit({
    activeId: id,
    activeMode: mode,
    status: 'loading',
    source: 'none',
    voiceLabel: null,
    currentTime: 0,
    duration: 0,
    cached: isKnownCached,
    fallbackNotice: null,
    errorMessage: null,
  });

  const controller = new AbortController();
  currentAbort = controller;

  try {
    // Still call /api/audio/ensure even during studioQuotaUntil because the server
    // serves any ALREADY-SAVED WAV files instantly with zero Gemini API calls.
    const { url, cached } = await ensureSavedAudioUrl(
      cacheKey,
      text,
      mode,
      controller.signal,
      Boolean(options?.forceStudioRetry)
    );
    if (session !== playSessionId || controller.signal.aborted) return;
    currentAbort = null;
    await attachAndPlay(id, mode, text, url, cached, session, cacheKey, isKnownCached);
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') return;
    if (session !== playSessionId) return;

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.ontimeupdate = null;
      currentAudio.onloadedmetadata = null;
      currentAudio = null;
    }

    if (deviceFallbackEnabled && hasSpeechSynthesis()) {
      const notice =
        err instanceof StudioQuotaError
          ? 'Had harian audio studio dicapai — menggunakan penjana suara Bahasa Melayu peranti.'
          : 'Sambungan audio studio terganggu buat sementara — menggunakan penjana suara Bahasa Melayu peranti.';
      try {
        await startDeviceSpeech(id, mode, text, session, notice);
        return;
      } catch (fallbackErr: unknown) {
        if (session !== playSessionId) return;
        const msg =
          fallbackErr instanceof Error
            ? fallbackErr.message
            : err instanceof Error
              ? err.message
              : 'Berlaku ralat semasa memuatkan audio.';
        emit({
          activeId: id,
          activeMode: mode,
          status: 'error',
          errorMessage: msg,
        });
        return;
      }
    }

    const msg = err instanceof Error ? err.message : 'Berlaku ralat semasa memuatkan audio.';
    emit({
      activeId: id,
      activeMode: mode,
      status: 'error',
      errorMessage: msg,
    });
  }
}

/** Retry fetching the primary studio audio (e.g., after upgrading API key or quota reset) */
export async function retryStudioAudio(
  id: string,
  text: string,
  mode: NarrationMode = 'read'
): Promise<void> {
  await playNarration(id, text, mode, { forceStudioRetry: true });
}

/** Manually trigger the device voice generator for any text */
export async function playWithDeviceVoice(
  id: string,
  text: string,
  mode: NarrationMode = 'read'
): Promise<void> {
  await playNarration(id, text, mode, { forceDevice: true });
}

/** Replay from 0:00 strictly using the current saved WAV file or device voice generator */
export async function replayNarration(
  id?: string,
  text?: string,
  mode?: NarrationMode
): Promise<void> {
  const targetId = id ?? state.activeId;
  const targetMode = mode ?? state.activeMode ?? 'read';
  const targetText = text ?? activeText;

  if (state.source === 'device' && targetId && targetText) {
    const notice = state.fallbackNotice;
    const session = ++playSessionId;
    await startDeviceSpeech(targetId, targetMode, targetText, session, notice);
    return;
  }

  if (
    currentAudio &&
    targetId &&
    state.activeId === targetId &&
    state.activeMode === targetMode &&
    state.status !== 'error'
  ) {
    try {
      currentAudio.currentTime = 0;
      currentAudio.preservesPitch = true;
      (currentAudio as unknown as { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
      currentAudio.playbackRate = currentRate;
      await currentAudio.play();
      emit({ status: 'playing', currentTime: 0, errorMessage: null });
      return;
    } catch {
      // fall through to reload saved file
    }
  }

  if (targetId && targetText) {
    stopNarration();
    await playNarration(targetId, targetText, targetMode);
  }
}

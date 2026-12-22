// Organic acoustic Web Audio physical-modeling sound effects inspired by Malay heritage instruments
// (teak woodblock/parchment tap, bronze gamelan saron/bonang chime, muted rebana/gendang tap)
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let sfxEnabled = true;

try {
  const saved = window.localStorage.getItem('bahasa_diraja_sfx');
  if (saved === 'off') sfxEnabled = false;
} catch {
  // ignore storage errors
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Slightly pink-warmed noise for natural wood/felt transients
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
  }
  noiseBuffer = buffer;
  return buffer;
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
  try {
    window.localStorage.setItem('bahasa_diraja_sfx', enabled ? 'on' : 'off');
  } catch {
    // ignore storage errors
  }
}

/** Soft organic felt-on-teak woodblock / parchment tap with slight natural human variation */
export function playClickSound(): void {
  if (!sfxEnabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const jitter = 0.94 + Math.random() * 0.12; // Natural non-repetitive pitch warmth

  // 1. Soft parchment / fingertip transient
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1450 * jitter, now);
  filter.Q.setValueAtTime(2.4, now);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.06, now);
  nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);
  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.03);

  // 2. Hollow teak wood body resonance (dual partial)
  [
    { freq: 340 * jitter, drop: 210 * jitter, amp: 0.055, dur: 0.058 },
    { freq: 720 * jitter, drop: 510 * jitter, amp: 0.022, dur: 0.032 },
  ].forEach(({ freq, drop, amp, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(drop, now + dur * 0.85);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  });
}

/** Synthesizes one authentic bronze gamelan/saron note with felt mallet strike & bronze overtones */
function triggerBronzeStrike(
  ctx: AudioContext,
  start: number,
  baseFreq: number,
  volume: number,
  decaySec: number
): void {
  // Felt mallet strike transient
  const mallet = ctx.createBufferSource();
  mallet.buffer = getNoiseBuffer(ctx);
  const mFilter = ctx.createBiquadFilter();
  mFilter.type = 'lowpass';
  mFilter.frequency.setValueAtTime(baseFreq * 2.1, start);
  const mGain = ctx.createGain();
  mGain.gain.setValueAtTime(volume * 0.35, start);
  mGain.gain.exponentialRampToValueAtTime(0.0005, start + 0.035);
  mallet.connect(mFilter);
  mFilter.connect(mGain);
  mGain.connect(ctx.destination);
  mallet.start(start);
  mallet.stop(start + 0.045);

  // Authentic slightly inharmonic bronze overtone ratios (fundamental + warm shimmer pair)
  const partials = [
    { ratio: 1.0, amp: 0.72, decay: decaySec },
    { ratio: 1.0045, amp: 0.32, decay: decaySec * 0.92 }, // Natural bronze beating warmth
    { ratio: 2.02, amp: 0.2, decay: decaySec * 0.42 },
    { ratio: 2.98, amp: 0.08, decay: decaySec * 0.2 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * p.ratio, start);
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.linearRampToValueAtTime(volume * p.amp, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0004, start + p.decay);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + p.decay + 0.04);
  }
}

/** Warm traditional Malay bronze bonang/saron double chime when opening a chapter */
export function playChimeSound(): void {
  if (!sfxEnabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  triggerBronzeStrike(ctx, now, 392.0, 0.058, 1.05); // G4
  triggerBronzeStrike(ctx, now + 0.115, 523.25, 0.052, 1.2); // C5
}

/** Warm acoustic ascending gamelan triad for a correct quiz answer */
export function playCorrectSound(): void {
  if (!sfxEnabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  triggerBronzeStrike(ctx, now, 440.0, 0.05, 0.72); // A4
  triggerBronzeStrike(ctx, now + 0.085, 554.37, 0.05, 0.78); // C#5
  triggerBronzeStrike(ctx, now + 0.18, 659.25, 0.058, 1.05); // E5
}

/** Gentle muted hollow rebana / wooden palm tap for an incorrect quiz answer */
export function playWrongSound(): void {
  if (!sfxEnabled) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Soft palm slap transient
  const palm = ctx.createBufferSource();
  palm.buffer = getNoiseBuffer(ctx);
  const pFilter = ctx.createBiquadFilter();
  pFilter.type = 'lowpass';
  pFilter.frequency.setValueAtTime(480, now);
  const pGain = ctx.createGain();
  pGain.gain.setValueAtTime(0.055, now);
  pGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
  palm.connect(pFilter);
  pFilter.connect(pGain);
  pGain.connect(ctx.destination);
  palm.start(now);
  palm.stop(now + 0.05);

  // Warm muted frame-drum skin body
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(168, now);
  osc.frequency.exponentialRampToValueAtTime(118, now + 0.17);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.085, now + 0.007);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.23);
}

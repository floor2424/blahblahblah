// Zero-dependency Web Audio Medieval Fantasy SFX Engine for Syntaxia Web Game

let audioCtx: AudioContext | null = null;
let sfxEnabled = true;

try {
  const saved = localStorage.getItem('syntaxia_sfx_enabled');
  if (saved !== null) sfxEnabled = saved === 'true';
} catch {
  // ignore storage errors
}

function getCtx(): AudioContext | null {
  if (!sfxEnabled || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

export function toggleSfxEnabled(): boolean {
  sfxEnabled = !sfxEnabled;
  try {
    localStorage.setItem('syntaxia_sfx_enabled', String(sfxEnabled));
  } catch {
    // ignore
  }
  if (sfxEnabled) playSfx('click');
  return sfxEnabled;
}

export type SfxType = 'click' | 'scroll' | 'spell' | 'error' | 'victory' | 'teleport';

export function playSfx(type: SfxType): void {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'click') {
    playTone(ctx, 587.33, now, 0.06, 'triangle', 0.12);
    playTone(ctx, 880, now + 0.04, 0.07, 'triangle', 0.1);
  } else if (type === 'scroll') {
    playTone(ctx, 523.25, now, 0.08, 'sine', 0.11);
    playTone(ctx, 659.25, now + 0.06, 0.1, 'sine', 0.11);
  } else if (type === 'teleport') {
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      playTone(ctx, freq, now + idx * 0.045, 0.1, 'sine', 0.11);
    });
  } else if (type === 'spell') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(960, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.36);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.39);
  } else if (type === 'error') {
    playTone(ctx, 293.66, now, 0.11, 'triangle', 0.12);
    playTone(ctx, 246.94, now + 0.1, 0.14, 'triangle', 0.12);
  } else if (type === 'victory') {
    // Royal Medieval Fanfare Arpeggio (C5 - E5 - G5 - C6)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone(ctx, freq, now + idx * 0.09, idx === 3 ? 0.35 : 0.14, 'triangle', 0.15);
    });
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  wave: OscillatorType,
  volume: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

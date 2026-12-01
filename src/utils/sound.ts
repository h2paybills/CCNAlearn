let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playSound(
  effect: 'correct' | 'wrong' | 'complete' | 'click',
  enabled: boolean
): void {
  if (!enabled) return;
  try {
    if (effect === 'correct') {
      playTone(587.33, 0.14, 'triangle', 0.09, 0);
      playTone(880, 0.22, 'triangle', 0.09, 0.08);
    } else if (effect === 'wrong') {
      playTone(230, 0.16, 'sawtooth', 0.05, 0);
      playTone(185, 0.22, 'sawtooth', 0.05, 0.1);
    } else if (effect === 'complete') {
      playTone(523.25, 0.14, 'triangle', 0.09, 0);
      playTone(659.25, 0.14, 'triangle', 0.09, 0.1);
      playTone(783.99, 0.16, 'triangle', 0.09, 0.2);
      playTone(1046.5, 0.32, 'triangle', 0.1, 0.3);
    } else if (effect === 'click') {
      playTone(640, 0.05, 'sine', 0.04, 0);
    }
  } catch {
    // Ignore audio context blocks gracefully
  }
}

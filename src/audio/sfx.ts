/** Tiny procedural SFX via Web Audio API — no asset files needed. */

let ctx: AudioContext | null = null;
let enabled = true;

function ac(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.08,
  slideTo?: number,
): void {
  if (!enabled) return;
  const audio = ac();
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime);
  if (slideTo != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), audio.currentTime + duration);
  }
  g.gain.setValueAtTime(gain, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  osc.connect(g);
  g.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + duration);
}

export const Sfx = {
  tap() {
    tone(520, 0.06, 'triangle', 0.05);
  },
  paint() {
    tone(180 + Math.random() * 80, 0.04, 'sine', 0.03);
  },
  fill() {
    tone(220, 0.18, 'sine', 0.07, 440);
  },
  success() {
    tone(523, 0.1, 'triangle', 0.07);
    setTimeout(() => tone(659, 0.1, 'triangle', 0.07), 80);
    setTimeout(() => tone(784, 0.18, 'triangle', 0.08), 160);
  },
  fail() {
    tone(300, 0.15, 'sawtooth', 0.04, 120);
  },
  coin() {
    tone(880, 0.08, 'square', 0.04);
    setTimeout(() => tone(1175, 0.12, 'square', 0.05), 70);
  },
  buy() {
    tone(440, 0.08, 'triangle', 0.06);
    setTimeout(() => tone(660, 0.08, 'triangle', 0.06), 60);
    setTimeout(() => tone(880, 0.14, 'triangle', 0.07), 120);
  },
  tick() {
    tone(900, 0.03, 'square', 0.025);
  },
  ad() {
    tone(400, 0.1, 'sine', 0.05);
    setTimeout(() => tone(600, 0.15, 'sine', 0.05), 100);
  },
};

export function haptic(pattern: number | number[] = 12): void {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch {
    /* unsupported */
  }
}

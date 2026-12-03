// Sonidos sintetizados con Web Audio: no hace falta ningún archivo de audio.
import { settings } from './storage';

// Escala pentatónica (do mayor): suena bien en cualquier orden.
const PENTA = [0, 2, 4, 7, 9];

function noteFreq(step: number, base = 523.25): number {
  const octave = Math.floor(step / PENTA.length);
  const semis = PENTA[((step % PENTA.length) + PENTA.length) % PENTA.length] + 12 * octave;
  return base * Math.pow(2, semis / 12);
}

class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private beat = 0;
  /** Ambiente del mundo actual: tono base y probabilidad de melodía. */
  private mood = { base: 130.81, melody: 0.55, interval: 420 };

  /** Debe llamarse dentro de un toque del usuario (requisito de los navegadores). */
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.35;
      this.musicGain.connect(this.master);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.updateMusic();
  }

  private tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; slide?: number; delay?: number; dest?: AudioNode } = {}) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + (opts.delay ?? 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * opts.slide), t0 + dur);
    const vol = opts.vol ?? 0.3;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(opts.dest ?? this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  private noise(dur: number, vol: number, filterFreq: number, delay = 0) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  private get on() {
    return settings().sound && !!this.ctx;
  }

  click() {
    if (!this.on) return;
    this.tone(900, 0.05, { type: 'square', vol: 0.08 });
    this.tone(1400, 0.04, { type: 'sine', vol: 0.1, delay: 0.02 });
  }

  pop() {
    if (!this.on) return;
    this.tone(420, 0.09, { type: 'sine', vol: 0.18, slide: 1.8 });
  }

  tick() {
    if (!this.on) return;
    this.tone(1200, 0.025, { type: 'triangle', vol: 0.04 });
  }

  /** Lengüetazo: cada acierto seguido suena un poco más agudo. */
  chomp(combo: number) {
    if (!this.on) return;
    this.tone(300, 0.07, { type: 'triangle', vol: 0.2, slide: 2.2 });
    this.tone(noteFreq(combo), 0.22, { type: 'sine', vol: 0.22, delay: 0.05 });
    this.tone(noteFreq(combo) * 2, 0.12, { type: 'sine', vol: 0.06, delay: 0.05 });
  }

  golden() {
    if (!this.on) return;
    [0, 2, 4, 7].forEach((s, i) => this.tone(noteFreq(s + 5), 0.25, { type: 'sine', vol: 0.15, delay: i * 0.06 }));
  }

  basket() {
    if (!this.on) return;
    this.tone(220, 0.12, { type: 'triangle', vol: 0.15, slide: 0.7 });
    this.noise(0.08, 0.08, 1200);
  }

  yuck() {
    if (!this.on) return;
    this.tone(180, 0.35, { type: 'sawtooth', vol: 0.08, slide: 0.6 });
    this.tone(140, 0.4, { type: 'square', vol: 0.05, slide: 0.7, delay: 0.05 });
  }

  fall() {
    if (!this.on) return;
    this.tone(600, 0.4, { type: 'sine', vol: 0.15, slide: 0.25 });
  }

  fail() {
    if (!this.on) return;
    [4, 2, 0].forEach((s, i) => this.tone(noteFreq(s - 5), 0.3, { type: 'triangle', vol: 0.14, delay: i * 0.14 }));
  }

  burp() {
    if (!this.on) return;
    this.tone(110, 0.3, { type: 'sawtooth', vol: 0.06, slide: 0.8 });
    this.noise(0.25, 0.06, 400);
  }

  win() {
    if (!this.on) return;
    [0, 2, 4, 5, 7].forEach((s, i) => this.tone(noteFreq(s), 0.35, { type: 'sine', vol: 0.18, delay: 0.25 + i * 0.09 }));
    this.tone(noteFreq(10), 0.6, { type: 'triangle', vol: 0.12, delay: 0.25 + 5 * 0.09 });
  }

  star(i: number) {
    if (!this.on) return;
    this.tone(noteFreq(5 + i * 2), 0.3, { type: 'sine', vol: 0.18 });
    this.tone(noteFreq(7 + i * 2), 0.3, { type: 'sine', vol: 0.08, delay: 0.04 });
  }

  /** Campanilla: dos notas cristalinas. */
  bell() {
    if (!this.on) return;
    this.tone(noteFreq(12), 0.5, { type: 'sine', vol: 0.12 });
    this.tone(noteFreq(14), 0.6, { type: 'sine', vol: 0.08, delay: 0.07 });
    this.tone(noteFreq(24), 0.25, { type: 'triangle', vol: 0.03 });
  }

  /** Seta mágica: arpegio que sube. */
  magic() {
    if (!this.on) return;
    [0, 2, 4, 6].forEach((s, i) => this.tone(noteFreq(s + 7), 0.16, { type: 'triangle', vol: 0.08, delay: i * 0.035 }));
  }

  /** Barro: chof. */
  squelch() {
    if (!this.on) return;
    this.tone(140, 0.14, { type: 'sine', vol: 0.16, slide: 0.6 });
    this.noise(0.12, 0.05, 500);
  }

  /** Cambia el ambiente musical según el mundo (0 = la charca … 4 = la nieve). */
  setWorld(i: number) {
    const moods = [
      { base: 130.81, melody: 0.55, interval: 420 },
      { base: 146.83, melody: 0.6, interval: 380 },
      { base: 123.47, melody: 0.5, interval: 440 },
      { base: 110.0, melody: 0.35, interval: 560 },
      { base: 164.81, melody: 0.45, interval: 480 },
    ];
    const m = moods[i] ?? moods[0];
    if (m.interval !== this.mood.interval && this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.mood = m;
    this.updateMusic();
  }

  croak() {
    if (!this.on) return;
    this.tone(160, 0.08, { type: 'square', vol: 0.05, slide: 1.3 });
    this.tone(180, 0.1, { type: 'square', vol: 0.05, slide: 1.2, delay: 0.1 });
  }

  /** Música ambiental tranquila, generada al vuelo. */
  updateMusic() {
    const want = settings().music && !!this.ctx;
    if (want && this.musicTimer === null) {
      this.musicTimer = window.setInterval(() => this.musicStep(), this.mood.interval);
    } else if (!want && this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private musicStep() {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const b = this.beat++;
    const chord = [[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]][Math.floor(b / 8) % 4];
    if (b % 8 === 0) {
      chord.forEach((s) => this.tone(noteFreq(s, this.mood.base), 3.2, { type: 'sine', vol: 0.05, dest: this.musicGain! }));
    }
    if (Math.random() < this.mood.melody) {
      const s = chord[Math.floor(Math.random() * 3)] + (Math.random() < 0.5 ? 5 : 0);
      this.tone(noteFreq(s, this.mood.base * 4), 0.9, { type: 'triangle', vol: 0.035, dest: this.musicGain });
    }
  }
}

export const audio = new Audio();

export function vibrate(pattern: number | number[]) {
  const activated = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? true;
  if (settings().vibration && activated && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* algunos navegadores no lo permiten */
    }
  }
}

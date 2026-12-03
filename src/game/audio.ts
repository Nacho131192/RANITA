// Música y sonidos, sintetizados con Web Audio: no hay ningún archivo de audio.
// Elegidos por Nacho en la página «Música y sonidos» (maquetas/sonido.html):
// música «fiesta matsuri» (shamisen, taiko y flauta) con una versión por restaurante,
// y los sonidos del juego en estilo mochi.
import { settings } from './storage';

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// Escalas japonesas: yo (alegre) e in (melancólica, para la izakaya de noche).
const YO = [0, 2, 5, 7, 9];
const IN = [0, 1, 5, 7, 8];
const deg = (scale: number[], root: number, d: number) => root + scale[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5);

/** Cada restaurante: tono, escala, tempo y si lleva campanitas. */
const PLACES = [
  { root: 62, scale: YO, tempo: 1, bells: false }, // el mercado
  { root: 60, scale: YO, tempo: 0.96, bells: false }, // barra del barrio
  { root: 65, scale: YO, tempo: 0.86, bells: false }, // casa de té
  { root: 57, scale: IN, tempo: 0.82, bells: false }, // izakaya de noche
  { root: 64, scale: YO, tempo: 0.78, bells: true }, // onsen nevado
];
const BPM = 104;

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ToneOpts {
  type?: OscillatorType;
  vol?: number;
  /** Frecuencia final (deslizamiento) y cuánto tarda en llegar. */
  to?: number;
  glide?: number;
  a?: number;
  hold?: number;
  vib?: number;
  lp?: number;
  dest?: AudioNode;
}

class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private music: GainNode | null = null;
  private plucks = new Map<string, AudioBuffer>();
  private place = 0;
  private timer: number | null = null;
  private next = 0;
  private bar = 0;

  /** Debe llamarse dentro de un toque del usuario (requisito de los navegadores). */
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0.55;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 3;
      this.master.connect(comp).connect(ctx.destination);
      // Reverberación suave, como un local de madera.
      const verb = ctx.createConvolver();
      const len = ctx.sampleRate * 1.6;
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      verb.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.25;
      verb.connect(wet).connect(this.master);
      this.music = ctx.createGain();
      this.music.gain.value = 0.3;
      this.music.connect(this.master);
      this.music.connect(verb);
      this.sfx = ctx.createGain();
      this.sfx.gain.value = 1.6;
      this.sfx.connect(this.master);
      const sv = ctx.createGain();
      sv.gain.value = 0.22;
      this.sfx.connect(sv).connect(verb);
      // Al volver a la pestaña, la música sigue donde iba.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) void this.ctx?.suspend();
        else void this.ctx?.resume();
      });
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.updateMusic();
  }

  private get on() {
    return settings().sound && !!this.ctx;
  }
  private now() {
    return this.ctx!.currentTime + 0.01;
  }

  // ---------------------------------------------------------------- Piezas de sonido

  private tone(t: number, f: number, dur: number, o: ToneOpts = {}) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.glide ?? dur));
    if (o.vib) {
      const l = ctx.createOscillator();
      const lg = ctx.createGain();
      l.frequency.value = o.vib;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(f * 0.012, t + dur * 0.5);
      l.connect(lg).connect(osc.frequency);
      l.start(t);
      l.stop(t + dur + 0.1);
    }
    const a = o.a ?? 0.008;
    const v = o.vol ?? 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    if (o.hold) g.gain.setValueAtTime(v, t + a + o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = osc;
    if (o.lp) {
      const f2 = ctx.createBiquadFilter();
      f2.type = 'lowpass';
      f2.frequency.value = o.lp;
      osc.connect(f2);
      node = f2;
    }
    node.connect(g).connect(o.dest ?? this.sfx!);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private noise(t: number, dur: number, o: { type?: BiquadFilterType; f?: number; to?: number; q?: number; vol?: number; dest?: AudioNode } = {}) {
    const ctx = this.ctx!;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = o.type ?? 'lowpass';
    f.frequency.setValueAtTime(o.f ?? 1200, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    f.Q.value = o.q ?? 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(o.vol ?? 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(o.dest ?? this.sfx!);
    src.start(t);
  }

  /** Cuerda pulsada (Karplus-Strong): koto y shamisen. Se calcula una vez por nota. */
  private pluckBuffer(midi: number, kind: 'koto' | 'shamisen') {
    const key = kind + midi;
    const cached = this.plucks.get(key);
    if (cached) return cached;
    const ctx = this.ctx!;
    const sr = ctx.sampleRate;
    const N = Math.max(2, Math.round(sr / hz(midi)));
    const len = Math.floor(sr * (kind === 'shamisen' ? 1.1 : 2.4));
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    const ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = (Math.random() * 2 - 1) * (kind === 'shamisen' ? 1 : 0.8);
    const damp = kind === 'shamisen' ? 0.984 : 0.9965;
    const bright = kind === 'shamisen' ? 0.62 : 0.5;
    let p = 0;
    for (let i = 0; i < len; i++) {
      const a = ring[p];
      ring[p] = (a * bright + ring[(p + 1) % N] * (1 - bright)) * damp;
      out[i] = kind === 'shamisen' ? Math.tanh(a * 1.8) * 0.7 : a;
      p = (p + 1) % N;
    }
    this.plucks.set(key, buf);
    return buf;
  }

  private pluck(t: number, midi: number, vel: number, kind: 'koto' | 'shamisen', dest: AudioNode, pan = 0) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.pluckBuffer(midi, kind);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = kind === 'shamisen' ? 3800 : 5200;
    const g = ctx.createGain();
    g.gain.value = vel;
    src.connect(lp).connect(g);
    if (ctx.createStereoPanner) {
      const pn = ctx.createStereoPanner();
      pn.pan.value = pan;
      g.connect(pn).connect(dest);
    } else g.connect(dest);
    src.start(t);
  }

  // ---------------------------------------------------------------- Sonidos del juego

  /** Botón. */
  click() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 620, 0.09, { vol: 0.22, to: 420, glide: 0.06 });
    this.noise(t, 0.02, { type: 'bandpass', f: 2500, vol: 0.05 });
  }

  /** Girar un plato giratorio (al tocarlo). */
  plate() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 1760, 0.25, { vol: 0.07 });
    this.tone(t, 2637, 0.18, { vol: 0.04 });
    this.noise(t, 0.12, { type: 'bandpass', f: 3000, to: 1200, vol: 0.06 });
    this.tone(t + 0.04, 880, 0.12, { vol: 0.06, to: 1100 });
  }

  /** Un plato que gira solo o una pieza que se guarda en la campana: el mismo tintineo, más bajito. */
  tick() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 1760, 0.16, { vol: 0.04 });
    this.noise(t, 0.06, { type: 'bandpass', f: 2600, vol: 0.03 });
  }

  /** Sale una pieza del noren. */
  pop() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 380, 0.12, { vol: 0.2, to: 760, glide: 0.07 });
    this.tone(t + 0.05, 1200, 0.06, { vol: 0.04 });
  }

  /**
   * ¡Ñam! (versión nueva): dos «ñam» con voz de mochi, cada uno con un golpecito de mordisco,
   * y un «mmm» contento. Con cada pieza seguida sube un poco el tono.
   */
  chomp(combo: number) {
    if (!this.on) return;
    const t = this.now();
    const up = Math.pow(2, Math.min(combo, 7) / 12);
    const ctx = this.ctx!;
    [0, 0.17].forEach((d, i) => {
      const f = 300 * up * (i ? 1.12 : 1);
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.85, t + d);
      osc.frequency.exponentialRampToValueAtTime(f * 1.25, t + d + 0.05);
      osc.frequency.exponentialRampToValueAtTime(f, t + d + 0.12);
      // Dos «formantes» que dan la vocal «a» de «ñam».
      const mix = ctx.createGain();
      mix.gain.value = 1;
      [800, 1300].forEach((ff, k) => {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = ff;
        bp.Q.value = 6;
        const bg = ctx.createGain();
        bg.gain.value = k ? 0.6 : 1;
        osc.connect(bp).connect(bg).connect(mix);
      });
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.5, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.13);
      mix.connect(g).connect(this.sfx!);
      osc.start(t + d);
      osc.stop(t + d + 0.16);
      this.noise(t + d + 0.1, 0.03, { type: 'bandpass', f: 1800, q: 2, vol: 0.12 });
    });
    this.tone(t + 0.36, 520 * up, 0.22, { type: 'triangle', vol: 0.07, to: 640 * up, glide: 0.18, lp: 1800 });
  }

  /**
   * Rebote del mochi (versión nueva): un «bloing» de gominola, que tiembla un poco y se apaga.
   */
  boing() {
    if (!this.on) return;
    const t = this.now();
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const n = 48;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = i / (n - 1);
      curve[i] = 170 * (1 + 0.6 * Math.exp(-6 * x)) * (1 + 0.18 * Math.sin(2 * Math.PI * 11 * x * 0.45) * Math.exp(-4 * x));
    }
    osc.frequency.setValueCurveAtTime(curve, t, 0.45);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    osc.connect(lp).connect(g).connect(this.sfx!);
    osc.start(t);
    osc.stop(t + 0.5);
    this.tone(t, 340, 0.12, { type: 'triangle', vol: 0.05, to: 240 });
  }

  /** Brillo dorado: el toro, una pista o algo especial. */
  golden() {
    if (!this.on) return;
    const t = this.now();
    [74, 79, 83, 86].forEach((m, i) => this.pluck(t + i * 0.06, m, 0.5, 'koto', this.sfx!, 0.2));
    this.tone(t + 0.2, hz(98), 0.5, { vol: 0.04 });
  }

  /** Gotas: al ganarlas o recogerlas. */
  coins() {
    if (!this.on) return;
    const t = this.now();
    [0, 0.09, 0.18].forEach((d, i) => this.tone(t + d, 900 + i * 300, 0.14, { vol: 0.14, to: 1800 + i * 300, glide: 0.05 }));
  }

  /** Compra en la tienda. */
  buy() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 1046, 0.1, { vol: 0.12 });
    this.tone(t + 0.08, 1568, 0.5, { vol: 0.1 });
    [1, 2.76].forEach((r, i) => this.tone(t + 0.08, 2093 * r, 0.5, { vol: 0.03 / (i + 1) }));
    [0, 0.05, 0.1].forEach((d) => this.noise(t + 0.1 + d, 0.04, { type: 'highpass', f: 6000, vol: 0.06 }));
  }

  /** Recoger el bote de propinas. */
  tips() {
    if (!this.on) return;
    const t = this.now();
    for (let i = 0; i < 6; i++) this.tone(t + i * 0.055, 1400 + Math.random() * 900, 0.09, { vol: 0.07, to: 2600 });
    this.tone(t + 0.38, hz(84), 0.5, { vol: 0.05 });
  }

  /** Una pieza vuelve a la cocina. */
  basket() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 520, 0.06, { vol: 0.18, to: 380 });
    this.tone(t + 0.08, 2100, 0.3, { vol: 0.06 });
    this.tone(t + 0.08, 3150, 0.22, { vol: 0.03 });
  }

  /** ¡Puaj! */
  yuck() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 330, 0.5, { type: 'triangle', vol: 0.2, to: 140, glide: 0.45, vib: 9, lp: 1400 });
    this.noise(t + 0.05, 0.3, { f: 400, vol: 0.08 });
  }

  /** Un plato que se cae del tablero. */
  fall() {
    if (!this.on) return;
    const t = this.now();
    this.tone(t, 700, 0.5, { type: 'triangle', vol: 0.12, to: 160, lp: 2000 });
    this.noise(t + 0.45, 0.15, { type: 'bandpass', f: 1500, vol: 0.1 });
  }

  /** La mesa sale mal. */
  fail() {
    if (!this.on) return;
    const t = this.now();
    this.pluck(t, 67, 0.5, 'koto', this.sfx!);
    this.pluck(t + 0.18, 63, 0.5, 'koto', this.sfx!);
    this.tone(t + 0.36, hz(60), 0.6, { type: 'triangle', vol: 0.08, lp: 900 });
  }

  /** Los clientes celebran (antes, el eructo de la rana): un rebote alegre. */
  burp() {
    this.boing();
  }

  /** ¡Mesa completada! */
  win() {
    if (!this.on) return;
    const t = this.now();
    [62, 66, 69, 74].forEach((m, i) => this.pluck(t + i * 0.1, m, 0.55, 'koto', this.sfx!, -0.2 + i * 0.13));
    [74, 78, 81].forEach((m) => this.tone(t + 0.45, hz(m), 1.2, { type: 'triangle', vol: 0.05, a: 0.02, lp: 3000 }));
    this.tone(t + 0.45, hz(86), 1, { vol: 0.06, vib: 5 });
    this.noise(t + 0.45, 0.5, { type: 'highpass', f: 7000, vol: 0.04 });
  }

  /** Cada estrella del final: sube un poco con cada una. */
  star(i: number) {
    if (!this.on) return;
    const t = this.now();
    const up = [0, 2, 5][i] ?? 0;
    [74, 79, 83, 86].forEach((m, k) => this.pluck(t + k * 0.05, m + up, 0.45, 'koto', this.sfx!, 0.2));
  }

  /** Campanilla (fūrin). */
  bell() {
    if (!this.on) return;
    const t = this.now();
    [1, 2.76, 5.4, 8.93].forEach((r, i) => this.tone(t, (1318 * r) / 2, 2.2 / (i + 1), { vol: [0.12, 0.05, 0.03, 0.015][i] }));
    this.tone(t + 0.18, 1568, 1.4, { vol: 0.05 });
  }

  /** Tabla del itamae: el salmón se cambia por atún. */
  magic() {
    if (!this.on) return;
    const t = this.now();
    this.noise(t, 0.18, { type: 'highpass', f: 3500, vol: 0.12 });
    this.tone(t, 2400, 0.35, { vol: 0.05, to: 3200 });
    [0, 0.07, 0.14].forEach((d, i) => this.tone(t + 0.15 + d, [1568, 1976, 2637][i], 0.2, { vol: 0.06 }));
  }

  /** Wasabi: la pieza se queda pegada. */
  squelch() {
    if (!this.on) return;
    const t = this.now();
    this.noise(t, 0.22, { type: 'lowpass', f: 900, to: 250, vol: 0.25 });
    this.tone(t, 180, 0.22, { vol: 0.12, to: 110 });
  }

  // ---------------------------------------------------------------- Música: fiesta matsuri

  /** Cambia la versión de la música según el restaurante (0 = el mercado … 4 = el onsen). */
  setWorld(i: number) {
    const p = Math.max(0, Math.min(PLACES.length - 1, i));
    if (p === this.place) return;
    this.place = p;
    this.bar = 0;
  }

  updateMusic() {
    const want = settings().music && !!this.ctx;
    if (want && this.timer === null) {
      this.next = this.ctx!.currentTime + 0.1;
      this.timer = window.setInterval(() => this.schedule(), 60);
    } else if (!want && this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** Programa los compases que tocan en el siguiente cuarto de segundo. */
  private schedule() {
    const ctx = this.ctx;
    if (!ctx || !this.music || ctx.state !== 'running') return;
    if (this.next < ctx.currentTime) this.next = ctx.currentTime + 0.05;
    while (this.next < ctx.currentTime + 0.25) {
      this.playBar(this.next);
      const P = PLACES[this.place];
      this.next += (16 * 60) / (BPM * P.tempo) / 4;
      this.bar++;
    }
  }

  /** Un compás de 16 semicorcheas: taiko, madera, bajo, shamisen y flauta. */
  private playBar(t0: number) {
    const P = PLACES[this.place];
    const b = this.bar;
    const r = seeded(b * 7919 + this.place * 13);
    const step = 60 / (BPM * P.tempo) / 4;
    const at = (s: number) => t0 + s * step;
    const m = this.music!;
    const chord = [0, 2, 3, 4][b % 4];
    const taiko = (s: number, v: number) => {
      this.tone(at(s), 95, 0.45, { vol: v * 0.45, to: 52, glide: 0.3, dest: m });
      this.noise(at(s), 0.08, { f: 600, vol: v * 0.1, dest: m });
    };
    taiko(0, 0.9);
    taiko(6, 0.5);
    taiko(8, 0.8);
    if (b % 2) taiko(14, 0.6);
    for (let s = 2; s < 16; s += 4) this.tone(at(s), 900, 0.06, { vol: 0.07, to: 700, dest: m });
    this.tone(at(0), hz(deg(P.scale, P.root - 24, chord)), step * 2, { type: 'triangle', vol: 0.13, dest: m, lp: 500 });
    this.tone(at(8), hz(deg(P.scale, P.root - 24, chord + 2)), step * 2, { type: 'triangle', vol: 0.11, dest: m, lp: 500 });
    let d = chord + 2;
    for (let s = 0; s < 16; s += 2) {
      if (r() < 0.75) this.pluck(at(s), deg(P.scale, P.root, d), s % 4 ? 0.32 : 0.42, 'shamisen', m, -0.25);
      d += r() < 0.5 ? 1 : -1;
      d = Math.max(0, Math.min(7, d));
    }
    if (b % 2 === 0) {
      let f = chord + 3;
      [0, 4, 6, 8, 12].forEach((s) => {
        const note = hz(deg(P.scale, P.root + 12, f));
        const len = step * (s === 12 ? 4 : 2);
        this.tone(at(s), note, len, { vol: 0.06, a: 0.08, hold: len * 0.4, vib: 5.2, dest: m });
        this.noise(at(s), 0.1, { type: 'bandpass', f: note * 2, q: 3, vol: 0.025, dest: m });
        f += r() < 0.5 ? 1 : -1;
      });
    }
    if (P.bells && r() < 0.6) {
      const note = hz(deg(P.scale, P.root + 24, Math.floor(r() * 5)));
      [1, 2.76, 5.4].forEach((k, i) => this.tone(at(12), note * k, (step * 6) / (i + 1), { vol: [0.05, 0.02, 0.01][i], dest: m }));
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

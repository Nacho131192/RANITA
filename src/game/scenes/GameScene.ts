import Phaser from 'phaser';
import { LEVELS } from '../../levels';
import { introAt, TOTAL_LEVELS, WORLDS, worldOf, type Mechanic } from '../../levels/mundos';
import { dailyLevel, dateKey } from '../../logic/daily';
import { cellAt, exitsOf, step as stepPos } from '../../logic/level';
import { Simulation } from '../../logic/simulation';
import { hint } from '../../logic/solver';
import type { Dir, FailReason, Ingredient, Level, Pos, SimEvent } from '../../logic/types';
import { audio, vibrate } from '../audio';
import { Frog, FROG_PALETTES } from '../Frog';
import { t, type StringKey } from '../i18n';
import { newHats } from '../collection';
import { drawHat, hatMid } from '../hats';
import { HINT_COST } from '../../logic/economy';
import { ads } from '../ads';
import { addDrops, currentHat, dailyCount, freeHintsLeft, isDone, nextLevel, payHint, recordDaily, recordStars } from '../storage';
import { drawStar, ING_SIZE } from '../textures';
import { COLORS, H, TEXT, W, textStyle } from '../theme';
import { Button, goTo, iconButton, panel, secondaryButton } from '../ui';
import { ambient, hex, LINK_COLORS, themeOf, worldBackground, type WorldTheme } from '../worlds';

type Phase = 'plan' | 'run' | 'end';

const ANGLE: Record<Dir, number> = { R: 0, D: 90, L: 180, U: -90 };
const DELTA_XY: Record<Dir, [number, number]> = { R: [1, 0], D: [0, 1], L: [-1, 0], U: [0, -1] };
const BASE_INTERVAL = 420;
const FAST_INTERVAL = 170;

/** Consejo de cada mecánica, que sale en su nivel tutorial (ver src/levels/mundos.ts). */
const TIPS: Record<Mechanic, StringKey> = {
  desvio: 'tip_tap',
  alterno: 'tip_alt',
  dosranas: 'tip_frogs',
  dorada: 'tip_golden',
  caja: 'tip_box',
  filtro: 'tip_filter',
  barro: 'tip_mud',
  seta: 'tip_mushroom',
  campanilla: 'tip_bell',
};

interface FrogView {
  frog: Frog;
  icons: Phaser.GameObjects.Image[];
  checks: Phaser.GameObjects.Text[];
  craving: Ingredient[];
}

interface SwitchView {
  root: Phaser.GameObjects.Container;
  arrow: Phaser.GameObjects.Image;
  outs: [Dir, Dir];
  alt: boolean;
  /** Filtro: iconos de lo que vuela (mosca) y de lo que no (caracol), cada uno hacia el lado por el que sale. */
  filter?: { flyer: Phaser.GameObjects.Image; crawler: Phaser.GameObjects.Image };
}

export class GameScene extends Phaser.Scene {
  private level!: Level;
  private daily = false;
  private unlockedNow: string[] = [];
  private worldJustDone = false;
  private worldIndex = 0;
  private th!: WorldTheme;
  private phase: Phase = 'plan';
  private switchState: number[] = [];
  private attempts = 0;
  private usedHint = false;
  private sim: Simulation | null = null;
  private runTimer: Phaser.Time.TimerEvent | null = null;
  private fast = false;
  private combo = 0;

  private cell = 100;
  private ox = 0;
  private oy = 0;

  private items = new Map<number, Phaser.GameObjects.Image>();
  private frogs = new Map<string, FrogView>();
  private switches: SwitchView[] = [];
  private baskets: { img: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text }[] = [];
  private jars = new Map<string, Phaser.GameObjects.Image>();
  private mushrooms = new Map<string, Phaser.GameObjects.Image>();
  private bells = new Map<string, Phaser.GameObjects.Image>();
  private crates = new Map<string, Phaser.GameObjects.Image>();
  private queueIcons: Phaser.GameObjects.GameObject[] = [];
  private chevrons: Phaser.GameObjects.Image[] = [];
  private chevronTweens: Phaser.Tweens.Tween[] = [];

  private goButton!: Button;
  private speedButton!: Button;
  private hintButton!: Button;
  private hintBadge: Phaser.GameObjects.Container | null = null;
  private reward = 0;
  private overlay: Phaser.GameObjects.Container | null = null;
  private tipBox: Phaser.GameObjects.Container | null = null;
  private hand: Phaser.GameObjects.Text | null = null;
  private sparkles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private hearts!: Phaser.GameObjects.Particles.ParticleEmitter;
  private confetti!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Game');
  }

  init(data: { levelId?: number; daily?: boolean }) {
    this.daily = !!data.daily;
    if (this.daily) {
      // El reto del día usa las mecánicas del mundo al que ha llegado el jugador.
      const reached = nextLevel(TOTAL_LEVELS);
      this.worldIndex = worldOf(reached).index;
      this.level = dailyLevel(dateKey(), reached);
    } else {
      this.level = LEVELS.find((l) => l.id === data.levelId) ?? LEVELS[0];
      this.worldIndex = worldOf(this.level.id).index;
    }
    this.th = themeOf(this.worldIndex);
    this.phase = 'plan';
    this.switchState = [...this.level.start];
    this.attempts = 0;
    this.usedHint = false;
    this.sim = null;
    this.runTimer = null;
    this.fast = false;
    this.items = new Map();
    this.frogs = new Map();
    this.switches = [];
    this.baskets = [];
    this.jars = new Map();
    this.mushrooms = new Map();
    this.bells = new Map();
    this.crates = new Map();
    this.queueIcons = [];
    this.chevrons = [];
    this.chevronTweens = [];
    this.overlay = null;
    this.tipBox = null;
    this.hand = null;
  }

  create() {
    worldBackground(this, this.worldIndex);
    ambient(this, this.worldIndex);
    audio.setWorld(this.worldIndex);
    this.layout();
    this.drawHud();
    this.drawBubbles();
    this.drawBoard();
    this.drawQueues();
    this.drawControls();
    this.createParticles();
    this.showTutorial();
    // Toques generosos: vale con tocar cerca de un desvío (importante en pantallas pequeñas).
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length > 0 || this.phase !== 'plan' || this.overlay) return;
      const id = this.nearestSwitch(p.worldX, p.worldY);
      if (id !== null) this.toggleSwitch(id);
    });
    this.cameras.main.fadeIn(250, 223, 240, 218);
  }

  // ---------------------------------------------------------------- Diseño

  /** Bocadillos de los antojos: en una fila si caben; si no, uno debajo de otro. */
  private bubbleLayout() {
    const frogs = this.level.frogs;
    const widthFor = (len: number, icon: number) => 84 + len * (icon + 6);
    for (const icon of [60, 54, 48, 42]) {
      const widths = frogs.map((f) => widthFor(f.craving.length, icon));
      const total = widths.reduce((a, b) => a + b, 0) + 16 * (frogs.length - 1);
      if (total <= 700) {
        let x = (W - total) / 2;
        const boxes = widths.map((w) => {
          const box = { x: x + w / 2, y: 182, w, icon };
          x += w + 16;
          return box;
        });
        return { boxes, bottom: 182 + 44 };
      }
    }
    const boxes = frogs.map((f, i) => ({ x: W / 2, y: 182 + i * 98, w: widthFor(f.craving.length, 48), icon: 48 }));
    return { boxes, bottom: boxes[boxes.length - 1].y + 44 };
  }

  /** Cuántos iconos de la cola caben por fila sin pisar al dispensador vecino. */
  private queuePerRow(col: number) {
    const others = this.level.dispensers.map((d) => Math.abs(d.pos.c - col)).filter((d) => d > 0);
    const gap = others.length ? Math.min(...others) : 99;
    return Math.max(1, Math.min(4, gap * 2));
  }

  private layout() {
    const lv = this.level;
    const queueRows = Math.max(...lv.dispensers.map((d) => Math.ceil(d.queue.length / this.queuePerRow(d.pos.c))));
    const top = this.bubbleLayout().bottom + 34 + queueRows * 44;
    const bottom = H - 270;
    const maxW = W - 24;
    // El tablero aprovecha todo el ancho (con un pequeño margen para el marco).
    this.cell = Math.floor(Math.min(maxW / (lv.cols + 0.36), (bottom - top) / (lv.rows + 0.2), 130));
    this.ox = Math.round((W - this.cell * lv.cols) / 2);
    this.oy = Math.round(top + (bottom - top - this.cell * lv.rows) / 2);
  }

  private at(p: Pos) {
    return { x: this.ox + (p.c + 0.5) * this.cell, y: this.oy + (p.r + 0.5) * this.cell };
  }

  private drawHud() {
    iconButton(this, 66, 66, '‹', () => this.leave('map'));
    // Título en una cinta del color del mundo.
    const title = this.daily ? t('daily') : t('level', { n: this.level.id });
    const label = this.add.text(W / 2, 62, title, textStyle(40, TEXT.white)).setOrigin(0.5).setDepth(2);
    const rw = Math.max(260, label.width + 80);
    const ribbon = this.add.graphics().setDepth(1);
    ribbon.fillStyle(this.th.accentDark, 1);
    ribbon.fillRoundedRect(W / 2 - rw / 2, 62 - 36 + 6, rw, 72, 36);
    ribbon.fillStyle(this.th.accent, 1);
    ribbon.fillRoundedRect(W / 2 - rw / 2, 62 - 36, rw, 72, 36);
    ribbon.fillStyle(0xffffff, 0.25);
    ribbon.fillRoundedRect(W / 2 - rw / 2 + 16, 62 - 30, rw - 32, 20, 10);
    label.setStroke(hex(this.th.accentDark), 6);
    if (!this.daily) {
      this.add
        .text(W / 2, 114, t(`world_${WORLDS[this.worldIndex].key}`), textStyle(22, this.th.inkSoft))
        .setOrigin(0.5)
        .setShadow(0, 1, this.th.dark ? '#000000' : '#ffffff', 3, false, true);
    }
    iconButton(this, W - 66, 66, '↺', () => {
      if (this.phase !== 'plan') return;
      this.switchState = [...this.level.start];
      this.switches.forEach((_, i) => this.updateSwitchView(i, true));
    });
  }

  private drawBubbles() {
    const { boxes } = this.bubbleLayout();
    this.level.frogs.forEach((f, i) => {
      const { x: bx, y, w, icon: iconSize } = boxes[i];
      panel(this, bx, y, w, 88, COLORS.panel, 44);
      const pal = FROG_PALETTES[i % FROG_PALETTES.length];
      const face = this.add.circle(bx - w / 2 + 44, y + 4, 24, pal.body).setStrokeStyle(4, pal.dark);
      this.add.circle(face.x - 10, face.y - 18, 8, 0xffffff).setStrokeStyle(3, pal.dark);
      this.add.circle(face.x + 10, face.y - 18, 8, 0xffffff).setStrokeStyle(3, pal.dark);
      const icons: Phaser.GameObjects.Image[] = [];
      const checks: Phaser.GameObjects.Text[] = [];
      f.craving.forEach((ing, k) => {
        const x = bx - w / 2 + 78 + k * (iconSize + 6) + iconSize / 2;
        icons.push(this.add.image(x, y, `ing-${ing}`).setScale(iconSize / ING_SIZE));
        checks.push(this.add.text(x + iconSize * 0.25, y + iconSize * 0.2, '✓', textStyle(28, '#3a9a3a')).setOrigin(0.5).setVisible(false));
      });
      this.frogs.set(f.id, { frog: null as unknown as Frog, icons, checks, craving: f.craving });
    });
    this.markNext();
  }

  private drawBoard() {
    const lv = this.level;
    const cs = this.cell;
    const g = this.add.graphics();
    const pad = cs * 0.18;
    const bw = cs * lv.cols + pad * 2;
    const bh = cs * lv.rows + pad * 2;
    // Bandeja: sombra suave, borde del color del mundo y una cuadrícula muy tenue.
    g.fillStyle(0x000000, this.th.dark ? 0.35 : 0.1);
    g.fillRoundedRect(this.ox - pad + 4, this.oy - pad + 18, bw, bh, 40);
    g.fillStyle(this.th.panelEdge, 1);
    g.fillRoundedRect(this.ox - pad - 6, this.oy - pad - 6 + 8, bw + 12, bh + 12, 42);
    g.fillStyle(this.th.panel, 0.97);
    g.fillRoundedRect(this.ox - pad, this.oy - pad, bw, bh, 36);
    g.fillStyle(this.th.panelEdge, 0.18);
    for (let r = 0; r < lv.rows; r++)
      for (let c = 0; c < lv.cols; c++) if ((r + c) % 2 === 0) g.fillRoundedRect(this.ox + c * cs + 4, this.oy + r * cs + 4, cs - 8, cs - 8, 14);

    // Cintas: cada casilla dibuja un tramo hacia cada lado con el que conecta.
    const track = this.add.graphics();
    const tw = cs * 0.46;
    const sides = (p: Pos): Dir[] => {
      const cell = cellAt(lv, p)!;
      const set = new Set<Dir>(exitsOf(cell));
      for (const d of ['U', 'D', 'L', 'R'] as Dir[]) {
        const nc = cellAt(lv, stepPos(p, d));
        if (!nc) continue;
        const back: Dir = ({ U: 'D', D: 'U', L: 'R', R: 'L' } as const)[d];
        if (exitsOf(nc).includes(back)) set.add(d);
      }
      return [...set];
    };
    for (const [color, extra] of [[this.th.beltEdge, 8], [this.th.belt, 0]] as const) {
      for (let r = 0; r < lv.rows; r++) {
        for (let c = 0; c < lv.cols; c++) {
          const cell = lv.grid[r][c];
          if (cell.kind === 'empty') continue;
          const { x, y } = this.at({ r, c });
          const w = tw + extra;
          track.fillStyle(color, 1);
          track.fillRoundedRect(x - w / 2, y - w / 2, w, w, w * 0.3);
          for (const d of sides({ r, c })) {
            if (d === 'U') track.fillRect(x - w / 2, y - cs / 2, w, cs / 2);
            if (d === 'D') track.fillRect(x - w / 2, y, w, cs / 2);
            if (d === 'L') track.fillRect(x - cs / 2, y - w / 2, cs / 2, w);
            if (d === 'R') track.fillRect(x, y - w / 2, cs / 2, w);
          }
        }
      }
    }

    // Objetos de cada casilla.
    for (let r = 0; r < lv.rows; r++) {
      for (let c = 0; c < lv.cols; c++) {
        const cell = lv.grid[r][c];
        const { x, y } = this.at({ r, c });
        if (cell.kind === 'belt') {
          const ch = this.add.image(x, y, 'chevron').setScale((cs * 0.42) / 64).setAngle(ANGLE[cell.dir]).setAlpha(0.8).setTint(this.th.chevron);
          this.chevrons.push(ch);
        } else if (cell.kind === 'switch') {
          this.createSwitch(cell.id, x, y, cell.outs, cell.alt, cell.filter);
        } else if (cell.kind === 'mud') {
          this.add.image(x, y, 'mud').setScale((cs * 0.86) / ING_SIZE).setDepth(4);
        } else if (cell.kind === 'mushroom') {
          const m = this.add.image(x, y, 'mushroom').setScale((cs * 0.8) / ING_SIZE).setDepth(4);
          this.mushrooms.set(`${r},${c}`, m);
          this.tweens.add({ targets: m, scaleY: m.scaleY * 1.06, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        } else if (cell.kind === 'bell') {
          const color = this.linkColor(cell.link);
          this.add.circle(x, y, cs * 0.36, color, 0.35).setStrokeStyle(5, color).setDepth(3);
          const b = this.add.image(x, y, 'bell').setScale((cs * 0.72) / ING_SIZE).setDepth(4);
          this.bells.set(`${r},${c}`, b);
        } else if (cell.kind === 'box') {
          const scale = (cs * 0.9) / ING_SIZE;
          this.add.image(x, y, 'crate-back').setScale(scale).setDepth(5);
          this.crates.set(`${r},${c}`, this.add.image(x, y, 'crate-front').setScale(scale).setDepth(11));
        } else if (cell.kind === 'dispenser') {
          this.jars.set(cell.id, this.add.image(x, y, 'jar').setScale((cs * 0.95) / ING_SIZE));
        } else if (cell.kind === 'basket') {
          const img = this.add.image(x, y, 'basket').setScale((cs * 0.95) / ING_SIZE);
          const label = this.add.text(x, y + cs * 0.18, '', textStyle(Math.round(cs * 0.24), TEXT.white)).setOrigin(0.5).setStroke('#8a5a2c', 6);
          this.baskets.push({ img, label });
        }
      }
    }
    this.updateBaskets(0);

    // Las ranas, encima de todo.
    lv.frogs.forEach((f, i) => {
      const { x, y } = this.at(f.pos);
      const frog = new Frog(this, x, y + cs * 0.05, FROG_PALETTES[i % FROG_PALETTES.length]).setScale((cs * 1.2) / 170);
      if (i === 0) frog.setHat(currentHat()); // Rani lleva su sombrero
      this.frogs.get(f.id)!.frog = frog;
    });
  }

  private createSwitch(id: number, x: number, y: number, outs: [Dir, Dir], alt: boolean, filter = false) {
    const cs = this.cell;
    const root = this.add.container(x, y);
    const color = filter ? COLORS.switchFilter : alt ? COLORS.switchAlt : COLORS.switchFixed;
    const dark = filter ? COLORS.switchFilterDark : alt ? COLORS.switchAltDark : COLORS.switchFixedDark;
    const disc = this.add.circle(0, 4, cs * 0.4, dark);
    const top = this.add.circle(0, 0, cs * 0.4, color);
    // Si una campanilla lo mueve, lleva un aro del mismo color que ella.
    const linked = this.level.grid.flat().find((c) => c.kind === 'bell' && c.link === id);
    if (linked) root.add(this.add.circle(0, 2, cs * 0.47, 0xffffff, 0).setStrokeStyle(7, this.linkColor(id)));
    const ghost = this.add.image(0, 0, 'arrow').setScale((cs * 0.62) / 96).setAlpha(0.28);
    const arrow = this.add.image(0, 0, 'arrow').setScale((cs * 0.62) / 96);
    root.add([disc, top, ghost, arrow]);
    if (filter) {
      // En vez de una flecha, dos iconos: la mosca (vuela) y el caracol (no vuela), cada uno hacia su salida.
      ghost.setVisible(false);
      arrow.setVisible(false);
      root.add(this.add.circle(0, 0, cs * 0.06, 0xffffff, 0.9));
      const icon = (key: string) => this.add.image(0, 0, key).setScale((cs * 0.38) / ING_SIZE);
      const flyer = icon('ing-mosca');
      const crawler = icon('ing-caracol');
      root.add([flyer, crawler]);
      this.switches[id] = { root, arrow, outs, alt, filter: { flyer, crawler } };
      this.updateSwitchView(id, false);
      return;
    }
    if (alt) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        root.add(this.add.circle(Math.cos(a) * cs * 0.31, Math.sin(a) * cs * 0.31, cs * 0.03, 0xffffff, 0.8));
      }
    }
    this.switches[id] = { root, arrow, outs, alt };
    (root as Phaser.GameObjects.Container & { ghost?: Phaser.GameObjects.Image }).ghost = ghost;
    this.updateSwitchView(id, false);
  }

  private updateSwitchView(id: number, animate: boolean, state = this.switchState[id]) {
    const sv = this.switches[id];
    if (sv.filter) {
      // Estado 0: lo que vuela sale por outs[0]; estado 1: por outs[1].
      const off = this.cell * 0.2;
      const place = (img: Phaser.GameObjects.Image, d: Dir) => {
        const x = DELTA_XY[d][0] * off;
        const y = DELTA_XY[d][1] * off;
        if (animate) this.tweens.add({ targets: img, x, y, duration: 200, ease: 'Back.easeOut' });
        else img.setPosition(x, y);
      };
      place(sv.filter.flyer, sv.outs[state]);
      place(sv.filter.crawler, sv.outs[1 - state]);
      if (animate) this.tweens.add({ targets: sv.root, scale: { from: 1.15, to: 1 }, duration: 180, ease: 'Quad.easeOut' });
      return;
    }
    const target = ANGLE[sv.outs[state]];
    const other = ANGLE[sv.outs[1 - state]];
    const ghost = (sv.root as Phaser.GameObjects.Container & { ghost?: Phaser.GameObjects.Image }).ghost!;
    ghost.setAngle(other);
    if (!animate) {
      sv.arrow.setAngle(target);
      return;
    }
    // Gira por el camino más corto.
    let delta = Phaser.Math.Angle.ShortestBetween(sv.arrow.angle, target);
    if (Math.abs(delta) < 1) delta = 0;
    this.tweens.add({ targets: sv.arrow, angle: sv.arrow.angle + delta, duration: 160, ease: 'Back.easeOut' });
    this.tweens.add({ targets: sv.root, scale: { from: 1.15, to: 1 }, duration: 180, ease: 'Quad.easeOut' });
  }

  /** El desvío más cercano al toque, si está a menos de ~0,85 casillas. */
  private nearestSwitch(x: number, y: number): number | null {
    let best: number | null = null;
    let bestD = Math.max(this.cell * 0.85, 52);
    this.switches.forEach((sv, i) => {
      const d = Phaser.Math.Distance.Between(x, y, sv.root.x, sv.root.y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  private toggleSwitch(id: number) {
    if (this.phase !== 'plan' || this.overlay) return;
    this.switchState[id] = 1 - this.switchState[id];
    this.updateSwitchView(id, true);
    audio.click();
    vibrate(8);
    if (this.level.id === 1 && this.hand) this.pointHandAt(this.goButton.x, this.goButton.y - 20, 'tip_go');
  }

  /** Iconos con lo que soltará cada dispensador (el primero, junto al tarro). */
  private drawQueues() {
    this.queueIcons.forEach((o) => o.destroy());
    this.queueIcons = [];
    const qs = Math.min(40, this.cell * 0.38);
    for (const d of this.level.dispensers) {
      const queue = this.sim ? this.sim.queues.get(d.id)! : d.queue;
      const { x } = this.at(d.pos);
      const baseY = this.oy - this.cell * 0.18 - 14 - qs / 2;
      const perRow = this.queuePerRow(d.pos.c);
      queue.forEach((ing, k) => {
        const row = Math.floor(k / perRow);
        const inRow = Math.min(perRow, queue.length - row * perRow);
        const col = k % perRow;
        const ix = x + (col - (inRow - 1) / 2) * (qs + 4);
        const iy = baseY - row * (qs + 4);
        if (k === 0) this.queueIcons.push(this.add.circle(ix, iy, qs * 0.62, 0xffffff, 0.9).setStrokeStyle(3, COLORS.jarDark));
        this.queueIcons.push(this.add.image(ix, iy, `ing-${ing}`).setScale((qs * (k === 0 ? 1 : 0.85)) / ING_SIZE));
      });
    }
  }

  private drawControls() {
    this.goButton = new Button(this, W / 2, H - 100, t('go'), { width: 380, height: 112, size: 48, onClick: () => this.onGo() });
    this.hintButton = iconButton(this, 90, H - 100, '💡', () => this.useHint(), 96);
    this.updateHintBadge();
    this.speedButton = iconButton(this, W - 90, H - 100, '»', () => this.toggleSpeed(), 96);
    this.speedButton.setVisible(false);
  }

  private createParticles() {
    this.sparkles = this.add.particles(0, 0, 'sparkle', {
      speed: { min: 80, max: 260 },
      lifespan: 700,
      scale: { start: 0.7, end: 0 },
      tint: [0xffe066, 0xffffff, 0xffc83d],
      emitting: false,
    }).setDepth(50);
    this.hearts = this.add.particles(0, 0, 'heart', {
      speed: { min: 60, max: 160 },
      angle: { min: 240, max: 300 },
      lifespan: 900,
      scale: { start: 0.45, end: 0.1 },
      alpha: { start: 1, end: 0 },
      gravityY: -60,
      emitting: false,
    }).setDepth(50);
    this.confetti = this.add.particles(0, 0, 'dot', {
      speed: { min: 250, max: 650 },
      angle: { min: 220, max: 320 },
      gravityY: 900,
      lifespan: 1800,
      scale: { start: 0.7, end: 0.3 },
      rotate: { min: 0, max: 360 },
      tint: [0xff8a65, 0xffd36e, 0x7fcf6a, 0x5fc2bd, 0xff9fb0, 0x8fa4ff],
      emitting: false,
    }).setDepth(60);
  }

  // ---------------------------------------------------------------- Tutorial y consejos

  private showTutorial() {
    if (this.daily) return;
    const mech = introAt(this.level.id);
    if (!mech) return;
    const key = TIPS[mech];
    if (this.level.id === 1) {
      const sw = this.switches[0].root;
      this.pointHandAt(sw.x, sw.y, key);
    } else {
      this.showTip(key);
    }
  }

  private pointHandAt(x: number, y: number, tip: StringKey) {
    this.hand?.destroy();
    this.hand = this.add.text(x + 20, y + 40, '👆', { fontSize: '72px' }).setOrigin(0.3, 0).setDepth(40);
    this.tweens.add({ targets: this.hand, y: y + 60, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.showTip(tip);
  }

  private showTip(key: StringKey) {
    this.tipBox?.destroy();
    const y = H - 215;
    const box = this.add.container(W / 2, y).setDepth(30);
    const text = this.add.text(0, 0, t(key), { ...textStyle(28), wordWrap: { width: 580 } }).setOrigin(0.5);
    const h = text.height + 36;
    const bg = this.add.graphics();
    bg.fillStyle(0xffffff, 0.95);
    bg.fillRoundedRect(-310, -h / 2, 620, h, 24);
    bg.lineStyle(4, COLORS.switchAlt, 1);
    bg.strokeRoundedRect(-310, -h / 2, 620, h, 24);
    box.add([bg, text]);
    box.setAlpha(0);
    this.tweens.add({ targets: box, alpha: 1, y: y - 10, duration: 300 });
    this.tipBox = box;
  }

  private hideTips() {
    this.tipBox?.destroy();
    this.tipBox = null;
    this.hand?.destroy();
    this.hand = null;
  }

  private toast(text: string) {
    const c = this.add.container(W / 2, H - 240).setDepth(70);
    const label = this.add.text(0, 0, text, { ...textStyle(28), wordWrap: { width: 560 } }).setOrigin(0.5);
    const h = label.height + 30;
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.text, 0.9);
    bg.fillRoundedRect(-300, -h / 2, 600, h, 22);
    label.setColor(TEXT.white);
    c.add([bg, label]);
    this.tweens.add({ targets: c, alpha: { from: 0, to: 1 }, y: H - 260, duration: 200 });
    this.tweens.add({ targets: c, alpha: 0, delay: 2200, duration: 300, onComplete: () => c.destroy() });
  }

  // ---------------------------------------------------------------- Pistas y velocidad

  /** Pide una pista: gratis (3 al día), con gotas o, si no hay, viendo un anuncio. */
  private useHint() {
    if (this.phase !== 'plan' || this.overlay) return;
    const h = hint(this.level, this.switchState);
    if (!h) {
      this.toast(t('hintOk'));
      return;
    }
    const paid = payHint();
    if (!paid) {
      this.noHintsDialog();
      return;
    }
    if (paid === 'drops') this.toast(`-${HINT_COST} ${t('drops').toLowerCase()}`);
    this.applyHint(h);
  }

  private applyHint(h: { switchId: number; state: number }) {
    this.updateHintBadge();
    this.usedHint = true;
    this.switchState[h.switchId] = h.state;
    this.updateSwitchView(h.switchId, true);
    const sv = this.switches[h.switchId].root;
    const ring = this.add.circle(sv.x, sv.y, this.cell * 0.5).setStrokeStyle(8, COLORS.gold).setDepth(20);
    this.tweens.add({ targets: ring, scale: 1.3, alpha: 0, duration: 500, repeat: 2, onComplete: () => ring.destroy() });
    this.sparkles.explode(14, sv.x, sv.y);
    audio.golden();
  }

  /** Globito del botón de pista: pistas gratis que quedan o su precio en gotas. */
  private updateHintBadge() {
    this.hintBadge?.destroy();
    const free = freeHintsLeft();
    const c = this.add.container(this.hintButton.x + 40, this.hintButton.y - 44).setDepth(5);
    const label = this.add.text(free ? 0 : 10, 0, free ? t('hintsLeft', { n: free }) : String(HINT_COST), textStyle(20, TEXT.white)).setOrigin(0.5);
    const w = label.width + (free ? 22 : 44);
    const bg = this.add.graphics();
    bg.fillStyle(free ? COLORS.frogDark : 0x3f9fd9, 1);
    bg.fillRoundedRect(-w / 2, -18, w, 36, 18);
    c.add([bg, label]);
    if (!free) c.add(this.add.image(-w / 2 + 16, 0, 'drop').setScale(0.28));
    this.hintBadge = c;
    c.setVisible(this.hintButton.visible);
  }

  /** Sin pistas gratis ni gotas: ofrecer un anuncio (si hay) o explicar cómo conseguir gotas. */
  private noHintsDialog() {
    const box = this.openOverlay(ads.available() ? 560 : 470);
    box.add(this.add.text(0, -190, t('hintTitle'), textStyle(44)).setOrigin(0.5));
    box.add(this.add.text(0, -100, t('noHints'), { ...textStyle(26), wordWrap: { width: 520 } }).setOrigin(0.5));
    box.add(this.add.text(0, -10, t('earnDrops'), { ...textStyle(22, TEXT.soft, false), wordWrap: { width: 520 } }).setOrigin(0.5));
    const closeOverlay = () => {
      this.overlay?.destroy();
      this.overlay = null;
    };
    let y = 100;
    if (ads.available()) {
      box.add(
        new Button(this, 0, y, `▶ ${t('watchAd')}`, {
          width: 420,
          height: 100,
          size: 34,
          color: 0x3f9fd9,
          edge: 0x2a76a8,
          onClick: () => this.watchAd(() => {
            closeOverlay();
            const h = hint(this.level, this.switchState);
            if (h) this.applyHint(h);
          }),
        }),
      );
      y += 115;
    }
    box.add(secondaryButton(this, 0, y, t('close'), closeOverlay, 260));
  }

  /** Muestra un anuncio con recompensa y llama a `onReward` si se ve entero. */
  private watchAd(onReward: () => void) {
    const cover = this.add.container(0, 0).setDepth(400);
    cover.add(this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.75).setInteractive());
    if (ads.isTest()) cover.add(this.add.text(W / 2, H / 2, t('adPlaying'), textStyle(36, TEXT.white)).setOrigin(0.5));
    audio.click();
    void ads.rewarded().then((ok) => {
      cover.destroy();
      if (ok) onReward();
      else this.toast(t('adFailed'));
    });
  }

  private toggleSpeed() {
    this.fast = !this.fast;
    this.speedButton.setText(this.fast ? '›' : '»');
    if (this.phase === 'run') this.startTimer();
  }

  private get interval() {
    return this.fast ? FAST_INTERVAL : BASE_INTERVAL;
  }

  // ---------------------------------------------------------------- Simulación

  private onGo() {
    if (this.overlay) return;
    if (this.phase === 'plan') this.startRun();
    else if (this.phase === 'run') {
      this.attempts++;
      this.resetToPlan();
    }
  }

  private startRun() {
    this.hideTips();
    this.phase = 'run';
    this.combo = 0;
    this.sim = new Simulation(this.level, this.switchState);
    this.goButton.setText(t('stop')).setColors(COLORS.secondary, COLORS.panelEdge, TEXT.dark);
    this.hintButton.setVisible(false);
    this.hintBadge?.setVisible(false);
    this.speedButton.setVisible(true);
    this.animateChevrons(true);
    this.startTimer();
    this.runStep();
  }

  private startTimer() {
    this.runTimer?.remove();
    this.runTimer = this.time.addEvent({ delay: this.interval, loop: true, callback: () => this.runStep() });
    this.animateChevrons(true);
  }

  private stopTimer() {
    this.runTimer?.remove();
    this.runTimer = null;
    this.animateChevrons(false);
  }

  private animateChevrons(on: boolean) {
    this.chevronTweens.forEach((tw) => tw.remove());
    this.chevronTweens = [];
    for (const ch of this.chevrons) {
      const rad = Phaser.Math.DegToRad(ch.angle);
      const base = (ch.getData('base') as { x: number; y: number } | undefined) ?? { x: ch.x, y: ch.y };
      ch.setData('base', base);
      ch.setPosition(base.x, base.y);
      if (!on) continue;
      const d = this.cell * 0.22;
      this.chevronTweens.push(
        this.tweens.add({
          targets: ch,
          x: { from: base.x - Math.cos(rad) * d, to: base.x + Math.cos(rad) * d },
          y: { from: base.y - Math.sin(rad) * d, to: base.y + Math.sin(rad) * d },
          alpha: { from: 0.2, to: 0.9 },
          duration: this.interval,
          repeat: -1,
        }),
      );
    }
  }

  private resetToPlan() {
    this.stopTimer();
    this.phase = 'plan';
    this.sim = null;
    this.items.forEach((s) => s.destroy());
    this.items.clear();
    this.frogs.forEach((fv) => {
      fv.frog.reset();
      fv.checks.forEach((c) => c.setVisible(false));
      fv.icons.forEach((i) => i.clearTint().setAlpha(1));
    });
    this.markNext();
    this.switches.forEach((_, i) => this.updateSwitchView(i, true));
    this.updateBaskets(0);
    this.drawQueues();
    this.goButton.setText(t('go')).setColors(COLORS.primary, COLORS.primaryDark, TEXT.white);
    this.hintButton.setVisible(true);
    this.hintBadge?.setVisible(true);
    this.speedButton.setVisible(false);
  }

  private runStep() {
    if (!this.sim || this.phase !== 'run') return;
    const events = this.sim.step();
    for (const e of events) this.handle(e);
  }

  private handle(e: SimEvent) {
    const dur = this.interval * 0.85;
    const cs = this.cell;
    switch (e.type) {
      case 'spawn': {
        const { x, y } = this.at(e.at);
        const target = (cs * 0.56) / ING_SIZE;
        const sprite = this.add.image(x, y, `ing-${e.kind}`).setScale(0).setDepth(10);
        this.tweens.add({ targets: sprite, scale: target, duration: dur * 0.8, ease: 'Back.easeOut' });
        this.items.set(e.item, sprite);
        const jar = [...this.level.dispensers].find((d) => d.pos.r === e.at.r && d.pos.c === e.at.c);
        const jarImg = jar && this.jars.get(jar.id);
        if (jarImg) {
          const s = jarImg.scale;
          this.tweens.add({ targets: jarImg, scaleY: s * 0.85, scaleX: s * 1.08, duration: 80, yoyo: true });
        }
        audio.pop();
        this.drawQueues();
        break;
      }
      case 'move': {
        const sprite = this.items.get(e.item);
        if (!sprite) break;
        const { x, y } = this.at(e.to);
        this.tweens.add({ targets: sprite, x, y, duration: dur, ease: 'Sine.easeInOut' });
        if (cellAt(this.level, e.to)?.kind === 'mud') {
          // Se hunde un poquito en el barro y sale con esfuerzo.
          const base = sprite.scale;
          this.tweens.add({ targets: sprite, scaleY: base * 0.75, scaleX: base * 1.15, delay: dur * 0.8, duration: dur * 0.5, yoyo: true, hold: dur * 0.6 });
          this.time.delayedCall(dur * 0.8, () => audio.squelch());
        }
        this.frogs.forEach((fv) => fv.frog.lookAt(x, y));
        break;
      }
      case 'switch':
        this.updateSwitchView(e.switchId, true, e.state);
        audio.tick();
        break;
      case 'hold': {
        // Al llegar a la caja, se encoge y se queda asomando.
        const sprite = this.items.get(e.item);
        if (!sprite) break;
        const { y } = this.at(e.at);
        const base = (cs * 0.56) / ING_SIZE;
        sprite.setData('baseScale', base);
        this.tweens.add({ targets: sprite, y: y - cs * 0.06, scale: base * 0.8, delay: dur, duration: dur * 0.4, ease: 'Back.easeOut' });
        this.bounceCrate(e.at, dur);
        audio.tick();
        break;
      }
      case 'transform': {
        // La seta lo convierte: chispas y cambio de dibujo al llegar.
        const sprite = this.items.get(e.item);
        if (!sprite) break;
        this.time.delayedCall(dur * 0.85, () => {
          sprite.setTexture(`ing-${e.kind}`);
          const base = (cs * 0.56) / ING_SIZE;
          this.tweens.add({ targets: sprite, scale: { from: base * 1.5, to: base }, duration: 260, ease: 'Back.easeOut' });
          const { x, y } = this.at(e.at);
          this.sparkles.explode(10, x, y);
          const m = this.mushrooms.get(`${e.at.r},${e.at.c}`);
          if (m) this.tweens.add({ targets: m, angle: { from: -12, to: 12 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => m.setAngle(0) });
          audio.magic();
        });
        break;
      }
      case 'ring': {
        const b = this.bells.get(`${e.at.r},${e.at.c}`);
        this.time.delayedCall(dur * 0.7, () => {
          if (b) this.tweens.add({ targets: b, angle: { from: -22, to: 22 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => b.setAngle(0) });
          const sv = this.switches[e.switchId]?.root;
          if (sv) {
            const ring = this.add.circle(sv.x, sv.y, cs * 0.5).setStrokeStyle(6, this.linkColor(e.switchId)).setDepth(20);
            this.tweens.add({ targets: ring, scale: 1.4, alpha: 0, duration: 400, onComplete: () => ring.destroy() });
          }
          audio.bell();
        });
        break;
      }
      case 'release': {
        const sprite = this.items.get(e.item);
        if (!sprite) break;
        const { y } = this.at(e.at);
        const base = (sprite.getData('baseScale') as number | undefined) ?? (cs * 0.56) / ING_SIZE;
        this.tweens.chain({
          targets: sprite,
          tweens: [
            { y: y - cs * 0.22, scale: base * 1.1, duration: dur * 0.3, ease: 'Quad.easeOut' },
            { y, scale: base, duration: dur * 0.25, ease: 'Quad.easeIn' },
          ],
        });
        this.bounceCrate(e.at, dur * 0.3);
        audio.pop();
        break;
      }
      case 'eat':
        this.feed(e.item, e.frog, e.progress, e.golden, dur);
        break;
      case 'yuck': {
        const fv = this.frogs.get(e.frog)!;
        const sprite = this.items.get(e.item);
        this.items.delete(e.item);
        fv.frog.lick(sprite?.x ?? fv.frog.x, sprite?.y ?? fv.frog.y, dur * 1.6, () => {
          fv.frog.yuck();
          audio.yuck();
          vibrate([40, 40, 40]);
          if (sprite) this.tweens.add({ targets: sprite, x: sprite.x + 140, y: sprite.y - 160, angle: 300, alpha: 0, duration: 600, onComplete: () => sprite.destroy() });
        });
        break;
      }
      case 'basket': {
        const sprite = this.items.get(e.item);
        this.items.delete(e.item);
        const { x, y } = this.nearestBasket(e.from);
        if (sprite) this.tweens.add({ targets: sprite, x, y: y - cs * 0.05, scale: sprite.scale * 0.6, duration: dur, ease: 'Quad.easeIn', onComplete: () => sprite.destroy() });
        this.time.delayedCall(dur, () => {
          this.updateBaskets(e.count);
          audio.basket();
        });
        break;
      }
      case 'fall': {
        const sprite = this.items.get(e.item);
        this.items.delete(e.item);
        const { x, y } = this.at(e.to);
        if (sprite) {
          this.tweens.chain({
            targets: sprite,
            tweens: [
              { x, y, duration: dur },
              { y: y + 200, alpha: 0, angle: 180, duration: 500, ease: 'Quad.easeIn' },
            ],
            onComplete: () => sprite.destroy(),
          });
        }
        audio.fall();
        break;
      }
      case 'win':
        this.onWin();
        break;
      case 'fail':
        this.onFail(e.reason);
        break;
    }
  }

  /** Color de la pareja campanilla–desvío (según el desvío enlazado). */
  private linkColor(switchId: number) {
    const linkedIds = [...new Set(this.level.grid.flat().flatMap((c) => (c.kind === 'bell' ? [c.link] : [])))].sort((a, b) => a - b);
    return LINK_COLORS[Math.max(0, linkedIds.indexOf(switchId)) % LINK_COLORS.length];
  }

  private bounceCrate(at: Pos, delay: number) {
    const front = this.crates.get(`${at.r},${at.c}`);
    if (!front) return;
    const s = front.getData('s') ?? front.scale;
    front.setData('s', s);
    this.tweens.add({ targets: front, scaleY: s * 0.88, scaleX: s * 1.06, delay, duration: 90, yoyo: true });
  }

  private feed(itemId: number, frogId: string, progress: number, golden: boolean, dur: number) {
    const fv = this.frogs.get(frogId)!;
    const sprite = this.items.get(itemId);
    this.items.delete(itemId);
    const frog = fv.frog;
    const final = !golden && progress === fv.craving.length;
    frog.lick(sprite?.x ?? frog.x, sprite?.y ?? frog.y, dur * 1.6, () => {
      if (sprite) {
        this.tweens.add({ targets: sprite, x: frog.x, y: frog.y, scale: 0, duration: 110, onComplete: () => sprite.destroy() });
      }
      this.time.delayedCall(110, () => {
        frog.gulp(final);
        if (golden) {
          audio.golden();
          this.sparkles.explode(20, frog.x, frog.y - 20);
        } else {
          audio.chomp(this.combo++);
          this.hearts.explode(final ? 6 : 2, frog.x, frog.y - this.cell * 0.4);
          const icon = fv.icons[progress - 1];
          const check = fv.checks[progress - 1];
          if (icon) {
            icon.setAlpha(0.45);
            this.tweens.add({ targets: icon, scale: { from: icon.scale * 1.4, to: icon.scale }, duration: 200, ease: 'Back.easeOut' });
          }
          check?.setVisible(true);
          this.markNext();
        }
        vibrate(12);
      });
    });
  }

  /** Hace botar el próximo ingrediente que espera cada rana. */
  private markNext() {
    this.level.frogs.forEach((f) => {
      const fv = this.frogs.get(f.id);
      if (!fv) return;
      const p = this.sim ? this.sim.progress.get(f.id)! : 0;
      fv.icons.forEach((icon, k) => {
        this.tweens.killTweensOf(icon);
        const base = (icon.getData('base') as number | undefined) ?? icon.scale;
        icon.setData('base', base).setScale(base);
        if (k === p) this.tweens.add({ targets: icon, scale: base * 1.15, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      });
    });
  }

  private nearestBasket(from: Pos) {
    let best = this.baskets[0]?.img;
    let bestD = Infinity;
    const p = this.at(from);
    for (const b of this.baskets) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, b.img.x, b.img.y);
      if (d < bestD) {
        bestD = d;
        best = b.img;
      }
    }
    if (best) {
      const s = best.getData('s') ?? best.scale;
      best.setData('s', s);
      this.tweens.add({ targets: best, scaleY: s * 0.85, scaleX: s * 1.1, duration: 90, yoyo: true, delay: this.interval * 0.8 });
    }
    return { x: best?.x ?? 0, y: best?.y ?? 0 };
  }

  private updateBaskets(count: number) {
    const over = count > this.level.basket;
    for (const b of this.baskets) {
      b.label.setText(`${count}/${this.level.basket}`);
      b.label.setStroke(over ? '#b8321f' : '#8a5a2c', 6);
    }
  }

  // ---------------------------------------------------------------- Final

  private onWin() {
    this.stopTimer();
    this.phase = 'end';
    const golden = this.sim?.golden ?? false;
    const stars = 1 + (this.level.hasGolden ? (golden ? 1 : 0) : this.usedHint ? 0 : 1) + (this.attempts === 0 ? 1 : 0);
    const before = new Set(newHats());
    const worldWasDone = !this.daily && isDone(WORLDS[this.worldIndex].last);
    this.reward = this.daily ? recordDaily() : recordStars(this.level.id, stars);
    this.unlockedNow = newHats().filter((h) => !before.has(h));
    this.worldJustDone = !this.daily && !worldWasDone && this.level.id === WORLDS[this.worldIndex].last;
    this.time.delayedCall(500, () => {
      this.frogs.forEach((fv) => fv.frog.celebrate());
      audio.burp();
      audio.win();
      this.confetti.explode(70, W / 2, H * 0.55);
      vibrate([20, 40, 20]);
    });
    this.time.delayedCall(1500, () => this.showWin(stars, golden));
  }

  private onFail(reason: FailReason) {
    this.stopTimer();
    this.phase = 'end';
    this.attempts++;
    this.time.delayedCall(reason === 'wrong' || reason === 'full' ? 1100 : 700, () => {
      audio.fail();
      if (reason === 'hungry') this.frogs.forEach((fv) => fv.frog.setMood('full'));
      this.showFail(reason);
    });
  }

  private openOverlay(height: number) {
    const c = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x2c3a2a, 0.45).setInteractive();
    c.add(dim);
    const box = this.add.container(W / 2, H / 2);
    box.add(panel(this, 0, 0, 600, height));
    c.add(box);
    box.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 300, ease: 'Back.easeOut' });
    this.overlay = c;
    return box;
  }

  private showWin(stars: number, golden: boolean) {
    const hasHat = this.unlockedNow.length > 0;
    const box = this.openOverlay(hasHat ? 960 : 720);
    if (hasHat) box.setY(H / 2 + 20);
    const last = !this.daily && this.level.id === LEVELS.length;
    const title = this.daily ? t('dailyWin') : last ? t('winAll') : this.worldJustDone ? t('worldDone') : t('win');
    const top = hasHat ? -340 : -250;
    box.add(this.add.text(0, top, title, { ...textStyle(title.length > 16 ? 44 : 64), wordWrap: { width: 520 } }).setOrigin(0.5));
    if (hasHat) {
      // Sombrero nuevo: se enseña con su dibujo y un botón al armario.
      const y = 200;
      const g = this.add.graphics({ x: -150, y: y - hatMid(this.unlockedNow[0]) * 0.75 }).setScale(0.75);
      drawHat(g, this.unlockedNow[0]);
      box.add(this.add.circle(-150, y, 60, 0xfff3c4).setStrokeStyle(5, COLORS.gold));
      box.add(g);
      box.add(this.add.text(-70, y - 22, t('newHat'), { ...textStyle(28), wordWrap: { width: 300 } }).setOrigin(0, 0.5));
      box.add(this.add.text(-70, y + 22, t(`hat_${this.unlockedNow[0]}` as StringKey), textStyle(24, TEXT.soft)).setOrigin(0, 0.5));
      this.tweens.add({ targets: g, angle: { from: -6, to: 6 }, duration: 700, yoyo: true, repeat: -1 });
    }
    const labels: string[] = [
      t('starCraving'),
      this.level.hasGolden ? t('starGolden') : t('starNoHint'),
      t('starFirst'),
    ];
    const earned = [true, this.level.hasGolden ? golden : !this.usedHint, this.attempts === 0];
    labels.forEach((label, i) => {
      const x = (i - 1) * 180;
      const y = i === 1 ? -110 : -90;
      const g = this.add.graphics();
      drawStar(g, 0, 0, 62, 28, COLORS.starOff);
      const sg = this.add.graphics();
      drawStar(sg, 0, 0, 62, 28, COLORS.star);
      const star = this.add.container(x, y, [g, sg]);
      sg.setVisible(false);
      box.add(star);
      box.add(this.add.text(x, y + 84, label, { ...textStyle(22, earned[i] ? TEXT.dark : TEXT.soft), wordWrap: { width: 170 } }).setOrigin(0.5, 0));
      if (earned[i]) {
        this.time.delayedCall(350 + i * 280, () => {
          sg.setVisible(true);
          star.setScale(1.6);
          this.tweens.add({ targets: star, scale: 1, duration: 300, ease: 'Back.easeOut' });
          this.sparkles.explode(12, W / 2 + x, H / 2 + y);
          audio.star(i);
        });
      }
    });
    void stars;
    const by = hasHat ? 312 : 200;
    if (this.reward > 0) this.showReward(box, 92);
    if (this.daily) {
      if (!hasHat) box.add(this.add.text(0, 135, t('dailyCount', { n: dailyCount() }), textStyle(22, TEXT.soft)).setOrigin(0.5));
      box.add(new Button(this, 0, by + 20, t('menu'), { width: 380, height: 108, size: 46, onClick: () => this.leave('menu') }));
      box.add(secondaryButton(this, 0, by + 130, hasHat ? t('seeWardrobe') : t('replay'), () => (hasHat ? this.leave('wardrobe') : this.leave('daily')), 300));
      return;
    }
    if (last) {
      box.add(new Button(this, 0, by, t('menu'), { width: 380, height: 108, size: 46, onClick: () => this.leave('menu') }));
    } else if (this.worldJustDone) {
      box.add(new Button(this, 0, by, t('nextWorld'), { width: 400, height: 108, size: 42, onClick: () => this.leave('nextWorld') }));
    } else {
      box.add(new Button(this, 0, by, t('next'), { width: 380, height: 108, size: 46, onClick: () => this.leave('level', this.level.id + 1) }));
    }
    box.add(secondaryButton(this, -100, by + 115, t('replay'), () => this.leave('level', this.level.id), 240));
    box.add(
      secondaryButton(this, 140, by + 115, hasHat ? t('wardrobe') : t('levels'), () => this.leave(hasHat ? 'wardrobe' : 'map'), 220),
    );
  }

  /** Gotas ganadas: cuenta hacia arriba y, si hay anuncios, botón para doblarlas. */
  private showReward(box: Phaser.GameObjects.Container, y: number) {
    const withAd = ads.available();
    const x0 = withAd ? -120 : 0;
    const icon = this.add.image(x0 - 40, y, 'drop').setScale(0.5);
    const label = this.add.text(x0 - 10, y, '+0', textStyle(38, '#2a76a8')).setOrigin(0, 0.5);
    box.add([icon, label]);
    const counter = { n: 0 };
    this.tweens.add({
      targets: counter,
      n: this.reward,
      delay: 900,
      duration: 700,
      onUpdate: () => label.setText(t('dropsWon', { n: Math.round(counter.n) })),
      onComplete: () => this.tweens.add({ targets: icon, scale: { from: 0.7, to: 0.5 }, duration: 250 }),
    });
    if (withAd) {
      const btn = new Button(this, 130, y, `▶ x2`, {
        width: 170,
        height: 70,
        size: 30,
        color: 0x3f9fd9,
        edge: 0x2a76a8,
        onClick: () =>
          this.watchAd(() => {
            addDrops(this.reward);
            this.reward *= 2;
            label.setText(t('dropsWon', { n: this.reward }));
            this.sparkles.explode(14, W / 2 + x0, H / 2 + y);
            audio.golden();
            btn.destroy();
          }),
      });
      box.add(btn);
    }
  }

  private showFail(reason: FailReason) {
    const box = this.openOverlay(470);
    const mini = new Frog(this, 0, -130, this.frogs.values().next().value?.frog.palette).setScale(0.8);
    mini.setMood(reason === 'hungry' ? 'full' : 'yuck');
    box.add(mini);
    box.add(this.add.text(0, -10, t(`fail_${reason}` as StringKey), { ...textStyle(38), wordWrap: { width: 520 } }).setOrigin(0.5));
    box.add(new Button(this, 0, 100, t('retry'), {
      width: 380,
      height: 104,
      size: 44,
      onClick: () => {
        this.overlay?.destroy();
        this.overlay = null;
        this.resetToPlan();
      },
    }));
    box.add(secondaryButton(this, 0, 196, `💡 ${t('hint')}`, () => {
      this.overlay?.destroy();
      this.overlay = null;
      this.resetToPlan();
      this.useHint();
    }, 280));
  }

  private leave(to: 'map' | 'level' | 'menu' | 'wardrobe' | 'daily' | 'nextWorld', levelId?: number) {
    this.stopTimer();
    if (to === 'level') goTo(this, 'Game', { levelId });
    else if (to === 'daily') goTo(this, 'Game', { daily: true });
    else if (to === 'menu' || (to === 'map' && this.daily)) goTo(this, 'Menu');
    else if (to === 'wardrobe') goTo(this, 'Wardrobe');
    else if (to === 'nextWorld') goTo(this, 'WorldMap', { world: Math.min(WORLDS.length - 1, this.worldIndex + 1) });
    else goTo(this, 'WorldMap', { world: this.worldIndex });
  }
}

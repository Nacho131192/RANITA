import Phaser from 'phaser';
import { LEVELS } from '../../levels';
import { introAt, TOTAL_LEVELS, WORLDS, worldOf, type Mechanic } from '../../levels/mundos';
import { dailyLevel, dateKey } from '../../logic/daily';
import { HINT_COST } from '../../logic/economy';
import { cellAt, exitsOf, step as stepPos } from '../../logic/level';
import type { GameEvent } from '../../logic/missions';
import { Simulation } from '../../logic/simulation';
import { hint } from '../../logic/solver';
import type { Dir, FailReason, Ingredient, Level, Pos, SimEvent } from '../../logic/types';
import { ads } from '../ads';
import { CUSTOMER_KEYS, type CustomerKey } from '../art';
import { audio, vibrate } from '../audio';
import { newNoren } from '../collection';
import { Customer } from '../Customer';
import { t, type StringKey } from '../i18n';
import { addDrops, adornos, bonusHints, missions, recordEvent, currentNoren, dailyCount, freeHintsLeft, isDone, nextLevel, payHint, recordDaily, recordStars } from '../storage';
import { ING_SIZE } from '../textures';
import { COLORS, H, TEXT, W, displayStyle, textStyle } from '../theme';
import { Button, goTo, iconButton, panel, secondaryButton } from '../ui';
import { ambient, LINK_COLORS, mechanicIcon, playerTheme, worldBackground, type WorldTheme } from '../worlds';

type Phase = 'plan' | 'run' | 'end';

const ANGLE: Record<Dir, number> = { R: 0, D: 90, L: 180, U: -90 };
const DELTA_XY: Record<Dir, [number, number]> = { R: [1, 0], D: [0, 1], L: [-1, 0], U: [0, -1] };
const BASE_INTERVAL = 420;
/** Hueco a la derecha de los consejos para los adornos de la barra. */
const DECOR_ROOM = 200;
const FAST_INTERVAL = 170;

/** Zonas de la pantalla (horizontal, 1280 × 720). */
const BOARD_TOP = 72;
const BOARD_BOTTOM = H - 70;
const LEFT_MARGIN = 172; // colas de los noren
const CONTROLS_Y = H - 38;
/** Columna de comandas, a la derecha. */
const TICKETS_W = 250;
/** Las comandas empiezan más abajo para dejar sitio al farolillo de la esquina. */
const TICKETS_TOP = 118;
const TICKETS_X = W - TICKETS_W - 8;
/** Tamaño de las piezas y grosor de las cintas, en proporción a la casilla. */
const PIECE = 0.8;
const BELT = 0.58;

/** Color de la etiqueta que une cada comanda con su cliente. */
const SEAT_COLORS = [0xff7a6b, 0x7d9be6, 0x8cc58a];

/** Consejo de cada mecánica, que sale en su nivel tutorial (ver src/levels/mundos.ts). */
const TIPS: Record<Mechanic, StringKey> = {
  desvio: 'tip_tap',
  alterno: 'tip_alt',
  clientes: 'tip_clientes',
  toro: 'tip_golden',
  caja: 'tip_box',
  filtro: 'tip_filter',
  barro: 'tip_mud',
  seta: 'tip_mushroom',
  campanilla: 'tip_bell',
};

/** Un cliente con su comanda. */
interface SeatView {
  customer: Customer;
  key: CustomerKey;
  icons: Phaser.GameObjects.Image[];
  checks: Phaser.GameObjects.Text[];
  /** Halo amarillo detrás de la próxima pieza que espera. */
  glows: Phaser.GameObjects.Arc[];
  craving: Ingredient[];
}

interface SwitchView {
  root: Phaser.GameObjects.Container;
  arrow: Phaser.GameObjects.Image;
  outs: [Dir, Dir];
  alt: boolean;
  /** Itamae (filtro): iconos de pescado (salmón) y de lo demás (tamago), cada uno hacia el lado por el que sale. */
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
  /** Altura de los clientes en pantalla. */
  private custH = 200;
  /** Hay clientes en filas tan juntas que hay que escalonarlos. */
  private crowded = false;
  /** Cuánto se separa de la barra cada cliente (por su id). */
  private seatShift = new Map<string, number>();

  private items = new Map<number, Phaser.GameObjects.Image>();
  private seats = new Map<string, SeatView>();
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
  private hand: Phaser.GameObjects.Image | null = null;
  private tutorialRing: Phaser.GameObjects.Arc | null = null;
  private sparkles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private hearts!: Phaser.GameObjects.Particles.ParticleEmitter;
  private confetti!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Game');
  }

  init(data: { levelId?: number; daily?: boolean }) {
    this.daily = !!data.daily;
    if (this.daily) {
      // El plato del día usa las mecánicas que el jugador ya conoce.
      const reached = nextLevel(TOTAL_LEVELS);
      this.worldIndex = worldOf(reached).index;
      this.level = dailyLevel(dateKey(), reached);
    } else {
      this.level = LEVELS.find((l) => l.id === data.levelId) ?? LEVELS[0];
      this.worldIndex = worldOf(this.level.id).index;
    }
    this.th = playerTheme(this.worldIndex);
    this.phase = 'plan';
    this.switchState = [...this.level.start];
    this.attempts = 0;
    this.usedHint = false;
    this.sim = null;
    this.runTimer = null;
    this.fast = false;
    this.items = new Map();
    this.seats = new Map();
    this.seatShift = new Map();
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
    this.tutorialRing = null;
  }

  create() {
    worldBackground(this, this.worldIndex, true);
    this.drawLamp();
    ambient(this, this.worldIndex);
    audio.setWorld(this.worldIndex);
    this.layout();
    this.drawHud();
    this.drawBoard();
    this.drawTickets();
    this.drawQueues();
    this.drawControls();
    this.drawDecor();
    this.createParticles();
    this.showTutorial();
    // Toques generosos: vale con tocar cerca de un plato giratorio (importante en pantallas pequeñas).
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length > 0 || this.phase !== 'plan' || this.overlay) return;
      const id = this.nearestSwitch(p.worldX, p.worldY);
      if (id !== null) this.toggleSwitch(id);
    });
    this.cameras.main.fadeIn(250, 243, 239, 231);
  }

  // ---------------------------------------------------------------- Diseño

  /** Qué cliente se sienta en cada sitio: se turnan según la mesa, sin repetirse en la misma. */
  private customerFor(i: number): CustomerKey {
    const startAt = (this.level.id * 3) % CUSTOMER_KEYS.length;
    return CUSTOMER_KEYS[(startAt + i) % CUSTOMER_KEYS.length];
  }

  /**
   * Colocación en horizontal: arriba el riel de comandas; debajo, la barra con
   * las cintas (los platos salen por la izquierda) y los clientes a la derecha.
   */
  private layout() {
    const lv = this.level;
    // Los clientes miden algo más de dos casillas y asoman a la derecha de la barra.
    // Si dos se sientan en filas muy juntas, se escalonan (uno más atrás) y hace falta más sitio.
    const rows = lv.customers.map((c) => c.pos.r).sort((a, b) => a - b);
    this.crowded = rows.some((r, i) => i > 0 && r - rows[i - 1] < 2);
    const extra = this.crowded ? 3.0 : 1.7;
    const byWidth = (TICKETS_X - LEFT_MARGIN - 16) / (lv.cols + extra);
    // El borde de madera sobresale 0,22 casillas por cada lado.
    const byHeight = (BOARD_BOTTOM - BOARD_TOP) / (lv.rows + 0.44);
    this.cell = Math.floor(Math.min(byWidth, byHeight, 140));
    this.custH = Math.min(this.cell * 1.95, 200);
    const total = this.cell * (lv.cols + extra);
    this.ox = Math.round(LEFT_MARGIN + (TICKETS_X - LEFT_MARGIN - 16 - total) / 2);
    this.oy = Math.round(BOARD_TOP + (BOARD_BOTTOM - BOARD_TOP - this.cell * lv.rows) / 2);
  }

  private at(p: Pos) {
    return { x: this.ox + (p.c + 0.5) * this.cell, y: this.oy + (p.r + 0.5) * this.cell };
  }

  private drawHud() {
    const title = this.daily ? t('daily') : t('level', { n: this.level.id });
    const label = this.add.text(82, 36, title, displayStyle(28, TEXT.dark)).setOrigin(0, 0.5);
    let right = label.x + label.width;
    if (!this.daily) {
      const sub = this.add.text(right + 14, 39, t(`world_${WORLDS[this.worldIndex].key}`), textStyle(15, TEXT.soft)).setOrigin(0, 0.5);
      right = sub.x + sub.width;
    }
    const plate = this.add.graphics().setDepth(-1);
    plate.fillStyle(0xfffaf4, 0.94);
    plate.fillRoundedRect(6, 6, right + 18, 62, 24);
    plate.lineStyle(3, COLORS.ink, 1);
    plate.strokeRoundedRect(6, 6, right + 18, 62, 24);
    iconButton(this, 40, 37, '‹', () => this.leave('map'), 50);
  }

  /** Comandas en una columna a la derecha: una por cliente, en orden, fuera del tablero. */
  private drawTickets() {
    const customers = this.level.customers;
    const w = TICKETS_W;
    const gap = 14;
    const top0 = TICKETS_TOP;
    const bottom = CONTROLS_Y - 44;
    let icon = 70;
    const perRow = (ic: number) => Math.max(1, Math.floor((w - 24) / (ic + 6)));
    const heightFor = (n: number, ic: number) => 46 + Math.ceil(n / perRow(ic)) * (ic + 8) + 6;
    while (icon > 40 && customers.reduce((a, c) => a + heightFor(c.craving.length, icon), 0) + gap * (customers.length - 1) > bottom - top0) icon -= 2;
    // Una tablilla de madera detrás de las comandas.
    const totalH = customers.reduce((a, c) => a + heightFor(c.craving.length, icon), 0) + gap * (customers.length - 1);
    const board = this.add.graphics();
    board.fillStyle(COLORS.ink, 0.16);
    board.fillRoundedRect(TICKETS_X - 10 + 4, top0 - 14 + 8, w + 20, totalH + 26, 24);
    board.fillStyle(0xe8c19a, 1);
    board.fillRoundedRect(TICKETS_X - 10, top0 - 14, w + 20, totalH + 26, 24);
    board.lineStyle(3, COLORS.ink, 1);
    board.strokeRoundedRect(TICKETS_X - 10, top0 - 14, w + 20, totalH + 26, 24);
    let y = top0;
    customers.forEach((c, i) => {
      const seat = this.seats.get(c.id)!;
      const h = heightFor(c.craving.length, icon);
      const box = this.add.container(TICKETS_X + w / 2, y);
      const paper = this.add.graphics();
      paper.fillStyle(COLORS.ink, 0.16);
      paper.fillRoundedRect(-w / 2 + 6, 5, w - 8, h, 16);
      paper.fillStyle(0xfffdf8, 1);
      paper.fillRoundedRect(-w / 2 + 4, 0, w - 8, h, 16);
      paper.lineStyle(3, COLORS.ink, 1);
      paper.strokeRoundedRect(-w / 2 + 4, 0, w - 8, h, 16);
      paper.lineStyle(1.6, COLORS.ink, 0.3);
      for (let lx = -w / 2 + 66; lx < w / 2 - 16; lx += 9) paper.lineBetween(lx, 40, lx + 4, 40);
      // Chincheta del color de su cliente.
      paper.fillStyle(SEAT_COLORS[i % SEAT_COLORS.length], 1);
      paper.fillCircle(0, 1, 8);
      paper.lineStyle(2.4, COLORS.ink, 1);
      paper.strokeCircle(0, 1, 8);
      box.add(paper);
      // Cara del cliente, su número y el título.
      const face = this.add.image(-w / 2 + 30, 22, `cust-${seat.key}-idle`).setScale(52 / 440).setOrigin(0.5, 0.5);
      const tag = this.add.circle(-w / 2 + 48, 32, 10, SEAT_COLORS[i % SEAT_COLORS.length]).setStrokeStyle(2.4, COLORS.ink);
      const tagNum = this.add.text(tag.x, tag.y, String(i + 1), displayStyle(12, TEXT.white)).setOrigin(0.5);
      const label = this.add.text(-w / 2 + 66, 22, t('order'), displayStyle(17)).setOrigin(0, 0.5);
      box.add([face, tag, tagNum, label]);
      const per = perRow(icon);
      c.craving.forEach((ing, k) => {
        const row = Math.floor(k / per);
        const col = k % per;
        const ix = -w / 2 + 16 + col * (icon + 6) + icon / 2;
        const iy = 46 + row * (icon + 8) + icon / 2;
        const glow = this.add.circle(ix, iy, icon * 0.56, 0xfff1a8).setStrokeStyle(3, 0xf2c14e).setVisible(false);
        const img = this.add.image(ix, iy, `ing-${ing}`).setScale(icon / ING_SIZE);
        const check = this.add.text(ix + icon * 0.24, iy + icon * 0.16, '✓', { ...textStyle(Math.round(icon * 0.55), '#3f8f5a'), stroke: '#fffdf8', strokeThickness: 6 }).setOrigin(0.5).setVisible(false);
        box.add([glow, img, check]);
        seat.icons.push(img);
        seat.checks.push(check);
        seat.glows.push(glow);
      });
      box.setAngle(i % 2 ? 0.6 : -0.6);
      y += h + gap;
    });
    this.markNext();
  }

  /** Farolillo colgado en la esquina de arriba a la derecha, encima de las comandas. */
  private drawLamp() {
    const key = WORLDS[this.worldIndex].key;
    const lamp = this.add.image(W - 46, -2, `lamp-${key}`).setOrigin(0.5, 0).setScale(0.48).setDepth(-4);
    this.tweens.add({ targets: lamp, angle: { from: -3, to: 3 }, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /**
   * Tamaño de las piezas de la cola de un noren y cuántas van por fila: lo más grandes posible
   * (dos por fila) sin salirse del hueco de la izquierda ni chocar con la cola de otro noren.
   */
  private queueLayout(d: { pos: Pos; queue: unknown[] }) {
    const room = this.ox - this.cell * 0.22 - 14 - 10;
    const { y } = this.at(d.pos);
    let space = 2 * Math.min(y - 76, 648 - y);
    for (const o of this.level.dispensers) if (o.pos.r !== d.pos.r) space = Math.min(space, Math.abs(o.pos.r - d.pos.r) * this.cell - 12);
    const n = Math.max(1, d.queue.length);
    for (const perRow of [2, 3, 4]) {
      const qs = Math.min(62, this.cell * 0.74, room / perRow - 4);
      if (Math.ceil(n / perRow) * (qs + 4) <= space) return { perRow, qs: Math.max(26, qs) };
    }
    const rows = Math.ceil(n / 4);
    return { perRow: 4, qs: Math.max(24, Math.min(room / 4 - 4, space / rows - 4)) };
  }

  private drawBoard() {
    const lv = this.level;
    const cs = this.cell;
    // Escalonado: si un cliente está a menos de dos filas del anterior, se sienta más atrás.
    const sortedSeats = [...lv.customers].sort((a, b) => a.pos.r - b.pos.r);
    let prevRow = -99;
    let prevBack = true;
    for (const cu of sortedSeats) {
      const back: boolean = cu.pos.r - prevRow < 2 ? !prevBack : false;
      this.seatShift.set(cu.id, back ? this.custH * 0.6 : 0);
      prevRow = cu.pos.r;
      prevBack = back;
    }
    const g = this.add.graphics();
    const pad = cs * 0.22;
    const bw = cs * lv.cols + pad * 2;
    const bh = cs * lv.rows + pad * 2;
    // La barra: madera con sombra y un canto oscuro.
    const rad = Math.min(34, cs * 0.4);
    g.fillStyle(COLORS.ink, this.th.dark ? 0.35 : 0.16);
    g.fillRoundedRect(this.ox - pad + 4, this.oy - pad + 9, bw, bh, rad);
    g.fillStyle(this.th.panel, 1);
    g.fillRoundedRect(this.ox - pad, this.oy - pad, bw, bh, rad);
    g.lineStyle(1.6, this.th.panelEdge, 0.55);
    for (let i = 0; i < lv.rows * 2; i++) {
      const y = this.oy - pad + 16 + i * ((bh - 24) / (lv.rows * 2));
      g.beginPath();
      g.moveTo(this.ox - pad + 14, y);
      for (let k = 1; k <= 8; k++) g.lineTo(this.ox - pad + 14 + ((bw - 28) * k) / 8, y + Math.sin(k * 0.9 + i) * 3);
      g.strokePath();
    }
    g.lineStyle(3, this.th.panelEdge, 1);
    g.strokeRoundedRect(this.ox - pad + 9, this.oy - pad + 9, bw - 18, bh - 18, Math.max(8, rad - 9));
    g.lineStyle(3.5, COLORS.ink, 1);
    g.strokeRoundedRect(this.ox - pad, this.oy - pad, bw, bh, rad);

    // Cintas: cada casilla dibuja un tramo hacia cada lado con el que conecta.
    const track = this.add.graphics();
    const tw = cs * BELT;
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
    // Tres pasadas: contorno cacao, la cinta y su carril central, algo más claro.
    const layers = [[COLORS.ink, 7], [this.th.belt, 0], [this.th.beltTrack, -tw * 0.5]] as const;
    for (const [color, extra] of layers) {
      for (let r = 0; r < lv.rows; r++) {
        for (let c = 0; c < lv.cols; c++) {
          const cell = lv.grid[r][c];
          if (cell.kind === 'empty' || cell.kind === 'customer') continue;
          const { x, y } = this.at({ r, c });
          const w = tw + extra;
          track.fillStyle(color, 1);
          track.fillRoundedRect(x - w / 2, y - w / 2, w, w, w * 0.45);
          for (const d of sides({ r, c })) {
            if (d === 'U') track.fillRect(x - w / 2, y - cs / 2, w, cs / 2);
            if (d === 'D') track.fillRect(x - w / 2, y, w, cs / 2);
            if (d === 'L') track.fillRect(x - cs / 2, y - w / 2, cs / 2, w);
            if (d === 'R') track.fillRect(x, y - w / 2, cs / 2, w);
          }
        }
      }
    }
    // Tramo final de cinta hasta la boca de cada cliente (más largo si se sienta más atrás).
    for (const cu of lv.customers) {
      const { x, y } = this.at(cu.pos);
      const shift = this.seatShift.get(cu.id) ?? 0;
      for (const [color, extra] of layers) {
        track.fillStyle(color, 1);
        track.fillRect(x - cs / 2, y - (tw + extra) / 2, cs * 0.45 + shift, tw + extra);
      }
    }

    // Objetos de cada casilla.
    for (let r = 0; r < lv.rows; r++) {
      for (let c = 0; c < lv.cols; c++) {
        const cell = lv.grid[r][c];
        const { x, y } = this.at({ r, c });
        if (cell.kind === 'belt') {
          const ch = this.add.image(x, y, 'chevron').setScale((cs * 0.4) / 64).setAngle(ANGLE[cell.dir]).setAlpha(0.9).setTint(this.th.chevron);
          this.chevrons.push(ch);
        } else if (cell.kind === 'switch') {
          this.createSwitch(cell.id, x, y, cell.outs, cell.alt, cell.filter);
        } else if (cell.kind === 'mud') {
          this.add.image(x, y, 'mud').setScale((cs * 0.86) / ING_SIZE).setDepth(4);
        } else if (cell.kind === 'mushroom') {
          const m = this.add.image(x, y, 'mushroom').setScale((cs * 0.86) / ING_SIZE).setDepth(4);
          this.mushrooms.set(`${r},${c}`, m);
        } else if (cell.kind === 'bell') {
          const color = this.linkColor(cell.link);
          this.add.circle(x, y, cs * 0.38, color, 0.3).setStrokeStyle(5, color).setDepth(3);
          const b = this.add.image(x, y - cs * 0.04, 'bell').setScale((cs * 0.56) / 96).setDepth(4).setOrigin(0.5, 0.15);
          this.bells.set(`${r},${c}`, b);
        } else if (cell.kind === 'box') {
          const scale = (cs * 0.92) / ING_SIZE;
          this.add.image(x, y, 'crate-back').setScale(scale).setDepth(5);
          this.crates.set(`${r},${c}`, this.add.image(x, y, 'crate-front').setScale(scale).setDepth(11));
        } else if (cell.kind === 'dispenser') {
          this.jars.set(cell.id, this.add.image(x, y - cs * 0.06, `noren-${currentNoren()}`).setScale((cs * 1.05) / ING_SIZE).setDepth(6));
        } else if (cell.kind === 'basket') {
          const img = this.add.image(x, y, 'basket').setScale((cs * 0.95) / ING_SIZE).setDepth(8);
          const label = this.add.text(x, y + cs * 0.44, '', { ...displayStyle(Math.round(cs * 0.19), TEXT.dark), stroke: '#fffdf8', strokeThickness: 5 }).setOrigin(0.5).setDepth(9);
          this.baskets.push({ img, label });
        }
      }
    }
    this.updateBaskets(0);

    // Los clientes, sentados a la derecha: la boca justo al final de su cinta.
    const sorted = [...lv.customers].sort((a, b) => a.pos.r - b.pos.r);
    sorted.forEach((cu) => {
      const { x, y } = this.at(cu.pos);
      const off = Customer.seatOffset(this.custH);
      const shift = this.seatShift.get(cu.id) ?? 0;
      const key = this.customerFor(lv.customers.indexOf(cu));
      // Los que se sientan más atrás van por detrás de los demás.
      const customer = new Customer(this, x - off.x + shift, y - off.y, key, this.custH).setDepth(shift ? 2 : 3);
      // Los clientes van por detrás de todo lo del tablero (cocinas, platos, piezas): si no, al ser
      // grandes, pueden tapar una casilla vecina y parece que se comen lo que entra en la cocina.
      const idx = lv.customers.indexOf(cu);
      const tag = this.add.circle(customer.x + this.custH * 0.3, customer.y - this.custH * 0.2, 14, SEAT_COLORS[idx % SEAT_COLORS.length]).setStrokeStyle(2.6, COLORS.ink).setDepth(30);
      this.add.text(tag.x, tag.y, String(idx + 1), displayStyle(14, TEXT.white)).setOrigin(0.5).setDepth(31);
      this.seats.set(cu.id, { customer, key, icons: [], checks: [], glows: [], craving: cu.craving });
    });
  }

  private createSwitch(id: number, x: number, y: number, outs: [Dir, Dir], alt: boolean, filter = false) {
    const cs = this.cell;
    const root = this.add.container(x, y).setDepth(7);
    const color = filter ? COLORS.switchFilter : alt ? COLORS.switchAlt : COLORS.switchFixed;
    const dark = filter ? COLORS.switchFilterDark : alt ? COLORS.switchAltDark : COLORS.switchFixedDark;
    const disc = this.add.circle(0, 5, cs * 0.4, dark).setStrokeStyle(3, COLORS.ink);
    const top = this.add.circle(0, 0, cs * 0.4, color).setStrokeStyle(3, COLORS.ink);
    const shine = this.add.ellipse(-cs * 0.15, -cs * 0.2, cs * 0.2, cs * 0.09, 0xffffff, 0.45).setAngle(-25);
    // Si una campanilla lo mueve, lleva un aro del mismo color que ella.
    const linked = this.level.grid.flat().find((c) => c.kind === 'bell' && c.link === id);
    if (linked) root.add(this.add.circle(0, 2, cs * 0.47, 0xffffff, 0).setStrokeStyle(7, this.linkColor(id)));
    const ghost = this.add.image(0, 0, 'arrow').setScale((cs * 0.8) / 96).setAlpha(0.25);
    const arrow = this.add.image(0, 0, 'arrow').setScale((cs * 0.8) / 96);
    root.add([disc, top, shine]);
    if (!alt && !filter) root.add(this.add.circle(0, 0, cs * 0.3, 0, 0).setStrokeStyle(3, 0xffffff, 0.85));
    root.add([ghost, arrow]);
    if (filter) {
      // En vez de una flecha, dos iconos: la mosca (vuela) y el caracol (no vuela), cada uno hacia su salida.
      ghost.setVisible(false);
      arrow.setVisible(false);
      root.add(this.add.circle(0, 0, cs * 0.06, 0xffffff, 0.9));
      const icon = (key: string) => this.add.image(0, 0, key).setScale((cs * 0.38) / ING_SIZE);
      const flyer = icon('ing-salmon');
      const crawler = icon('ing-tamago');
      root.add([flyer, crawler]);
      this.switches[id] = { root, arrow, outs, alt, filter: { flyer, crawler } };
      this.updateSwitchView(id, false);
      return;
    }
    if (alt) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        root.add(this.add.circle(Math.cos(a) * cs * 0.31, Math.sin(a) * cs * 0.31, cs * 0.035, 0xffffff, 1));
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
    audio.plate();
    vibrate(8);
    if (this.level.id === 1 && this.hand) {
      this.tutorialRing?.destroy();
      this.tutorialRing = null;
      this.pointHandAt(this.goButton.x, this.goButton.y - 20, 'tip_go');
    }
  }

  /** Lo que saldrá de cada noren, en fila a su izquierda (el primero, el más cercano). */
  private drawQueues() {
    this.queueIcons.forEach((o) => o.destroy());
    this.queueIcons = [];
    for (const d of this.level.dispensers) {
      // El tamaño se calcula con la cola entera, así no cambia mientras se vacía.
      const { perRow, qs } = this.queueLayout(d);
      const queue = this.sim ? this.sim.queues.get(d.id)! : d.queue;
      const { y } = this.at(d.pos);
      const baseX = this.ox - this.cell * 0.22 - 14 - qs / 2;
      const rows = Math.ceil(queue.length / perRow);
      queue.forEach((ing, k) => {
        const row = Math.floor(k / perRow);
        const col = k % perRow;
        const ix = baseX - col * (qs + 4);
        const iy = y + (row - (rows - 1) / 2) * (qs + 4);
        if (k === 0) this.queueIcons.push(this.add.circle(ix, iy, qs * 0.62, 0xfffaf4, 1).setStrokeStyle(3, COLORS.ink));
        this.queueIcons.push(this.add.image(ix, iy, `ing-${ing}`).setScale((qs * (k === 0 ? 1 : 0.85)) / ING_SIZE));
      });
    }
  }

  /** Adornos comprados en la tienda, en la barra, abajo a la derecha. */
  private drawDecor() {
    adornos().forEach((id, i) => {
      const img = this.add.image(W - DECOR_ROOM / 2 - 46 + i * 92, H - 44, `decor-${id}`).setScale(86 / 160).setDepth(6);
      this.tweens.add({ targets: img, scaleY: img.scaleY * 1.03, duration: 1400 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  /** Controles abajo a la izquierda: pista, servir y velocidad. */
  private drawControls() {
    this.hintButton = iconButton(this, 48, CONTROLS_Y, '💡', () => this.useHint(), 64);
    this.goButton = new Button(this, 220, CONTROLS_Y, t('go'), { width: 250, height: 64, size: 30, onClick: () => this.onGo() });
    this.updateHintBadge();
    this.speedButton = iconButton(this, 48, CONTROLS_Y, '»', () => this.toggleSpeed(), 64);
    this.speedButton.setVisible(false);
    iconButton(this, 386, CONTROLS_Y, '↺', () => {
      if (this.phase !== 'plan') return;
      this.switchState = [...this.level.start];
      this.switches.forEach((_, i) => this.updateSwitchView(i, true));
    }, 64);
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

  /**
   * Mesas donde se estrena algo: primero una tarjeta grande que explica la novedad (hay que
   * cerrarla para jugar); después, la mano y un aro que late señalan el elemento en el tablero,
   * y el consejo se queda abajo.
   */
  private showTutorial() {
    if (this.daily) return;
    const mech = introAt(this.level.id);
    if (!mech) return;
    this.time.delayedCall(350, () => this.introCard(mech, () => this.pointAtNew(mech)));
  }

  private introCard(mech: Mechanic, then: () => void) {
    const box = this.openOverlay(820, 470);
    const rib = this.add.graphics();
    const rw = 340;
    rib.fillStyle(COLORS.primary, 1);
    rib.beginPath();
    rib.moveTo(-rw / 2, -272);
    rib.lineTo(rw / 2, -272);
    rib.lineTo(rw / 2 + 22, -236);
    rib.lineTo(rw / 2, -200);
    rib.lineTo(-rw / 2, -200);
    rib.lineTo(-rw / 2 - 22, -236);
    rib.closePath();
    rib.fillPath();
    rib.lineStyle(4, COLORS.ink, 1);
    rib.strokePath();
    box.add(rib);
    box.add(this.add.text(0, -237, t('newThing'), { ...displayStyle(32, TEXT.white), stroke: '#c4503f', strokeThickness: 7 }).setOrigin(0.5));
    // El dibujo de la novedad, grande, sobre un plato que late.
    const art = this.add.container(-230, -20);
    art.add(this.add.circle(0, 0, 118, 0xfff1d6).setStrokeStyle(4, COLORS.ink));
    art.add(this.add.circle(0, 0, 104, 0xffffff, 0).setStrokeStyle(4, 0xffd36a));
    art.add(mechanicIcon(this, mech, 0, 0, 170));
    box.add(art);
    this.tweens.add({ targets: art, scale: { from: 0.96, to: 1.04 }, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const name = this.add.text(-70, -160, t(`mech_${mech}` as StringKey), { ...displayStyle(34), wordWrap: { width: 440 }, align: 'left' }).setOrigin(0, 0);
    const body = this.add.text(-70, name.y + name.height + 12, t(`learn_${mech}` as StringKey), { ...textStyle(23, TEXT.dark), wordWrap: { width: 440 }, align: 'left', lineSpacing: 6 }).setOrigin(0, 0);
    // Si con dos líneas de título no cabe, el texto se hace un poco más pequeño.
    if (body.y + body.height > 116) body.setFontSize(20);
    box.add([name, body]);
    const ok = new Button(this, 0, 168, t('gotIt'), {
      width: 300,
      height: 84,
      size: 34,
      onClick: () => {
        this.overlay?.destroy();
        this.overlay = null;
        then();
      },
    });
    box.add(ok);
    ok.pulse();
    audio.golden();
  }

  /** Dónde está en el tablero lo que se estrena en esta mesa. */
  private newThingAt(mech: Mechanic): { x: number; y: number } | null {
    const lv = this.level;
    const find = (pred: (c: (typeof lv.grid)[number][number]) => boolean) => {
      for (let r = 0; r < lv.rows; r++) for (let c = 0; c < lv.cols; c++) if (pred(lv.grid[r][c])) return this.at({ r, c });
      return null;
    };
    const sw = (pred: (c: { alt: boolean; filter: boolean }) => boolean) =>
      find((c) => c.kind === 'switch' && pred({ alt: !!c.alt, filter: !!c.filter }));
    switch (mech) {
      case 'desvio':
        return sw(() => true);
      case 'alterno':
        return sw((c) => c.alt);
      case 'filtro':
        return sw((c) => c.filter);
      case 'caja':
        return find((c) => c.kind === 'box');
      case 'barro':
        return find((c) => c.kind === 'mud');
      case 'seta':
        return find((c) => c.kind === 'mushroom');
      case 'campanilla':
        return find((c) => c.kind === 'bell');
      case 'clientes':
        return { x: TICKETS_X + TICKETS_W / 2, y: TICKETS_TOP + 40 };
      case 'toro': {
        const d = lv.dispensers.find((dd) => dd.queue.includes('toro'));
        if (!d) return null;
        const { qs } = this.queueLayout(d);
        return { x: this.ox - this.cell * 0.22 - 14 - qs / 2, y: this.at(d.pos).y };
      }
    }
  }

  private pointAtNew(mech: Mechanic) {
    const p = this.newThingAt(mech);
    if (p) {
      const ring = this.add.circle(p.x, p.y, this.cell * 0.55).setStrokeStyle(6, 0xffd36a).setDepth(39);
      this.tweens.add({ targets: ring, scale: { from: 0.9, to: 1.25 }, alpha: { from: 1, to: 0.15 }, duration: 800, repeat: -1 });
      this.tutorialRing = ring;
    }
    if (p) this.pointHandAt(p.x, p.y, TIPS[mech], mech);
    else this.showTip(TIPS[mech], mech);
  }

  private pointHandAt(x: number, y: number, tip: StringKey, mech?: Mechanic) {
    this.hand?.destroy();
    this.hand = this.add.image(x + 24, y + 30, 'icon-mano').setScale(0.8).setOrigin(0.45, 0.05).setDepth(40);
    this.tweens.add({ targets: this.hand, y: y + 60, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.showTip(tip, mech);
  }

  /**
   * Consejo en la franja de abajo, a la derecha de los controles (no tapa el tablero).
   * Con letra grande, el dibujo de la novedad al lado y un saltito al aparecer, para que se lea.
   */
  private showTip(key: StringKey, mech?: Mechanic) {
    this.tipBox?.destroy();
    const w = W - 430 - DECOR_ROOM + 60;
    const x = 424 + w / 2;
    const iconW = mech ? 64 : 0;
    const text = this.add.text(-w / 2 + 22 + iconW, 0, t(key), { ...textStyle(24), wordWrap: { width: w - 44 - iconW }, align: 'left', lineSpacing: 2 }).setOrigin(0, 0.5);
    const h = Math.max(64, text.height + 20);
    // Que nunca se salga por abajo: si tiene varias líneas, sube.
    const y = Math.min(CONTROLS_Y, H - 6 - h / 2);
    const box = this.add.container(x, y).setDepth(30);
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.ink, 0.16);
    bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, Math.min(h / 2, 24));
    bg.fillStyle(0xfffaf4, 0.98);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(h / 2, 24));
    bg.lineStyle(3.5, COLORS.ink, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, Math.min(h / 2, 24));
    box.add(bg);
    if (mech) box.add(mechanicIcon(this, mech, -w / 2 + 14 + iconW / 2, 0, 52));
    box.add(text);
    box.setScale(0.8).setAlpha(0);
    this.tweens.add({ targets: box, alpha: 1, scale: 1, duration: 320, ease: 'Back.easeOut' });
    this.tipBox = box;
  }

  private hideTips() {
    this.tipBox?.destroy();
    this.tipBox = null;
    this.tutorialRing?.destroy();
    this.tutorialRing = null;
    this.hand?.destroy();
    this.hand = null;
  }

  private toast(text: string) {
    const c = this.add.container(430 + (W - 440 - DECOR_ROOM) / 2, CONTROLS_Y + 10).setDepth(150);
    const label = this.add.text(0, 0, text, { ...textStyle(28), wordWrap: { width: 560 } }).setOrigin(0.5);
    const h = label.height + 30;
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.ink, 0.94);
    bg.fillRoundedRect(-300, -h / 2, 600, h, Math.min(h / 2, 28));
    label.setColor(TEXT.white);
    c.add([bg, label]);
    this.tweens.add({ targets: c, alpha: { from: 0, to: 1 }, y: CONTROLS_Y - 4, duration: 200 });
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
    const bonus = bonusHints();
    const c = this.add.container(this.hintButton.x + 40, this.hintButton.y - 36).setDepth(5);
    const text = free ? t('hintsLeft', { n: free }) : bonus ? t('hintsBonus', { n: bonus }) : String(HINT_COST);
    const paid = !free && !bonus;
    const label = this.add.text(paid ? 10 : 0, 0, text, { ...displayStyle(16, TEXT.white), stroke: '#5a3f37', strokeThickness: 4 }).setOrigin(0.5);
    const w = label.width + (paid ? 44 : 22);
    const bg = this.add.graphics();
    bg.fillStyle(free ? COLORS.primary : bonus ? COLORS.green : 0x6fb8e6, 1);
    bg.fillRoundedRect(-w / 2, -18, w, 36, 18);
    bg.lineStyle(2.6, COLORS.ink, 1);
    bg.strokeRoundedRect(-w / 2, -18, w, 36, 18);
    c.add([bg, label]);
    if (paid) c.add(this.add.image(-w / 2 + 16, 0, 'drop').setScale(0.28));
    this.hintBadge = c;
    c.setVisible(this.hintButton.visible);
  }

  /** Sin pistas gratis ni gotas: ofrecer un anuncio (si hay) o explicar cómo conseguir gotas. */
  private noHintsDialog() {
    const box = this.openOverlay(720, ads.available() ? 520 : 430);
    const top = ads.available() ? -200 : -160;
    box.add(this.add.text(0, top, t('hintTitle'), displayStyle(38)).setOrigin(0.5));
    box.add(this.add.text(0, top + 80, t('noHints'), { ...textStyle(24), wordWrap: { width: 620 } }).setOrigin(0.5));
    box.add(this.add.text(0, top + 150, t('earnDrops'), { ...textStyle(20, TEXT.soft, false), wordWrap: { width: 620 } }).setOrigin(0.5));
    const closeOverlay = () => {
      this.overlay?.destroy();
      this.overlay = null;
    };
    let y = top + 240;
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
    this.seats.forEach((sv) => {
      sv.customer.reset();
      sv.checks.forEach((c) => c.setVisible(false));
      sv.icons.forEach((i) => i.clearTint().setAlpha(1));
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
        const target = (cs * PIECE) / ING_SIZE;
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
        // Velocidad constante: cada paso dura justo lo que tarda el siguiente en llegar.
        this.tweens.add({ targets: sprite, x, y, duration: this.interval, ease: 'Linear' });
        // Si la siguiente casilla es un cliente, la ve venir y la mira con ganas.
        const here = cellAt(this.level, e.to);
        if (here?.kind === 'belt') {
          const next = cellAt(this.level, stepPos(e.to, here.dir));
          if (next?.kind === 'customer') this.seats.get(next.id)?.customer.expect();
        }
        if (cellAt(this.level, e.to)?.kind === 'mud') {
          // Se hunde un poquito en el barro y sale con esfuerzo.
          const base = sprite.scale;
          this.tweens.add({ targets: sprite, scaleY: base * 0.75, scaleX: base * 1.15, delay: dur * 0.8, duration: dur * 0.5, yoyo: true, hold: dur * 0.6 });
          this.time.delayedCall(dur * 0.8, () => audio.squelch());
        }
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
        const base = (cs * PIECE) / ING_SIZE;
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
          const base = (cs * PIECE) / ING_SIZE;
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
        const base = (sprite.getData('baseScale') as number | undefined) ?? (cs * PIECE) / ING_SIZE;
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
        this.feed(e.item, e.customer, e.progress, e.golden, dur);
        break;
      case 'yuck': {
        // Se lo come igualmente… y pone cara de asco.
        const sv = this.seats.get(e.customer)!;
        const sprite = this.items.get(e.item);
        this.items.delete(e.item);
        sv.customer.open(dur * 1.4, () => {
          const m = sv.customer.mouth();
          if (sprite) this.tweens.add({ targets: sprite, x: m.x, y: m.y, scale: 0, duration: 140, onComplete: () => sprite.destroy() });
          this.time.delayedCall(160, () => {
            sv.customer.yuck();
            audio.yuck();
            vibrate([40, 40, 40]);
          });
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

  /** Apunta un suceso para las misiones del día y avisa si se cumple alguna (o el premio semanal). */
  private mission(e: GameEvent) {
    const r = recordEvent(e);
    r.completed.forEach((i, k) => {
      const m = missions().list[i];
      this.time.delayedCall(400 + k * 1200, () => {
        this.toast(t('missionDone', { n: m.reward }));
        audio.star(2);
      });
    });
    if (r.prize) this.time.delayedCall(800 + r.completed.length * 1200, () => this.toast(t('prizeWon')));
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

  private feed(itemId: number, customerId: string, progress: number, golden: boolean, dur: number) {
    const sv = this.seats.get(customerId)!;
    const sprite = this.items.get(itemId);
    this.items.delete(itemId);
    const cu = sv.customer;
    const final = !golden && progress === sv.craving.length;
    // Cuenta para las misiones del día.
    const kind = sprite?.texture.key.replace('ing-', '') ?? '';
    this.mission(golden ? { type: 'toro', customer: sv.key } : { type: 'serve', kind, customer: sv.key });
    cu.open(dur * 1.4, () => {
      const m = cu.mouth();
      if (sprite) this.tweens.add({ targets: sprite, x: m.x, y: m.y, scale: 0, duration: 140, onComplete: () => sprite.destroy() });
      this.time.delayedCall(150, () => {
        cu.chew(final);
        if (golden) {
          audio.golden();
          this.sparkles.explode(20, m.x, m.y - 20);
        } else {
          audio.chomp(this.combo++);
          this.hearts.explode(final ? 6 : 2, m.x, m.y - this.cell * 0.6);
          const icon = sv.icons[progress - 1];
          const check = sv.checks[progress - 1];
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

  /** Hace botar la próxima pieza que espera cada cliente en su comanda. */
  private markNext() {
    this.level.customers.forEach((c) => {
      const sv = this.seats.get(c.id);
      if (!sv) return;
      const p = this.sim ? this.sim.progress.get(c.id)! : 0;
      sv.icons.forEach((icon, k) => {
        this.tweens.killTweensOf(icon);
        const base = (icon.getData('base') as number | undefined) ?? icon.scale;
        icon.setData('base', base).setScale(base);
        sv.glows[k]?.setVisible(k === p);
        if (k === p) this.tweens.add({ targets: icon, scale: base * 1.12, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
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
    const before = new Set(newNoren());
    const worldWasDone = !this.daily && isDone(WORLDS[this.worldIndex].last);
    this.reward = this.daily ? recordDaily() : recordStars(this.level.id, stars);
    this.unlockedNow = newNoren().filter((h) => !before.has(h));
    this.mission({ type: 'win', noHint: !this.usedHint, firstTry: this.attempts === 0, stars, daily: this.daily });
    this.worldJustDone = !this.daily && !worldWasDone && this.level.id === WORLDS[this.worldIndex].last;
    this.time.delayedCall(500, () => {
      this.seats.forEach((sv) => sv.customer.celebrate());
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
    this.time.delayedCall(reason === 'wrong' || reason === 'full' ? 1300 : 700, () => {
      audio.fail();
      this.showFail(reason);
    });
  }

  private openOverlay(width: number, height: number) {
    const c = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, COLORS.ink, 0.5).setInteractive();
    c.add(dim);
    const box = this.add.container(W / 2, H / 2);
    box.add(panel(this, 0, 0, width, height));
    c.add(box);
    box.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 300, ease: 'Back.easeOut' });
    this.overlay = c;
    return box;
  }

  private showWin(stars: number, golden: boolean) {
    const hasNew = this.unlockedNow.length > 0;
    const box = this.openOverlay(880, 600);
    const last = !this.daily && this.level.id === LEVELS.length;
    const title = this.daily ? t('dailyWin') : last ? t('winAll') : this.worldJustDone ? t('worldDone') : t('win');
    const ribbon = this.add.graphics();
    const rw = 600;
    ribbon.fillStyle(COLORS.primary, 1);
    ribbon.beginPath();
    ribbon.moveTo(-rw / 2, -326);
    ribbon.lineTo(rw / 2, -326);
    ribbon.lineTo(rw / 2 + 24, -286);
    ribbon.lineTo(rw / 2, -246);
    ribbon.lineTo(-rw / 2, -246);
    ribbon.lineTo(-rw / 2 - 24, -286);
    ribbon.closePath();
    ribbon.fillPath();
    ribbon.lineStyle(4, COLORS.ink, 1);
    ribbon.strokePath();
    box.add(ribbon);
    box.add(this.add.text(0, -288, title, { ...displayStyle(title.length > 18 ? 30 : 38, TEXT.white), stroke: '#c4503f', strokeThickness: 7 }).setOrigin(0.5));
    box.add(this.add.text(0, -212, this.daily ? t('dailyCount', { n: dailyCount() }) : t('winSub'), textStyle(20, TEXT.soft, false)).setOrigin(0.5));
    const labels: string[] = [t('starCraving'), this.level.hasGolden ? t('starGolden') : t('starNoHint'), t('starFirst')];
    const earned = [true, this.level.hasGolden ? golden : !this.usedHint, this.attempts === 0];
    labels.forEach((label, i) => {
      const x = (i - 1) * 170 - (hasNew ? 130 : 0);
      const y = i === 1 ? -110 : -96;
      const g = this.add.image(0, 0, 'star-off').setScale(0.9);
      const sg = this.add.image(0, 0, 'star-on').setScale(0.9);
      const star = this.add.container(x, y, [g, sg]);
      sg.setVisible(false);
      box.add(star);
      box.add(this.add.text(x, y + 66, label, { ...textStyle(18, earned[i] ? TEXT.dark : TEXT.soft), wordWrap: { width: 160 } }).setOrigin(0.5, 0));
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
    if (hasNew) {
      // Noren nuevo: se enseña colgado, con su nombre.
      const nx = 300;
      const id = this.unlockedNow[0];
      box.add(this.add.circle(nx, -90, 78, 0xfff3c4).setStrokeStyle(4, COLORS.gold));
      const img = this.add.image(nx, -96, `noren-${id}`).setScale(1.05);
      box.add(img);
      this.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      box.add(this.add.text(nx, 0, t('newHat'), { ...textStyle(18), wordWrap: { width: 220 } }).setOrigin(0.5, 0));
      box.add(this.add.text(nx, 48, t(`noren_${id}` as StringKey), textStyle(18, TEXT.soft)).setOrigin(0.5, 0));
    }
    void stars;
    if (this.reward > 0) this.showReward(box, 56);
    const by = 150;
    if (this.daily) {
      box.add(new Button(this, 0, by, t('menu'), { width: 340, height: 90, size: 40, onClick: () => this.leave('menu') }));
      box.add(secondaryButton(this, 0, by + 100, hasNew ? t('seeWardrobe') : t('replay'), () => (hasNew ? this.leave('wardrobe') : this.leave('daily')), 300));
      return;
    }
    if (last) box.add(new Button(this, 0, by, t('menu'), { width: 340, height: 90, size: 40, onClick: () => this.leave('menu') }));
    else if (this.worldJustDone) box.add(new Button(this, 0, by, t('nextWorld'), { width: 400, height: 90, size: 34, onClick: () => this.leave('nextWorld') }));
    else box.add(new Button(this, 0, by, t('next'), { width: 340, height: 90, size: 40, onClick: () => this.leave('level', this.level.id + 1) }));
    box.add(secondaryButton(this, -150, by + 100, t('replay'), () => this.leave('level', this.level.id), 240));
    box.add(secondaryButton(this, 150, by + 100, hasNew ? t('wardrobe') : t('levels'), () => this.leave(hasNew ? 'wardrobe' : 'map'), 240));
  }

  /** Gotas ganadas: cuenta hacia arriba y, si hay anuncios, botón para doblarlas. */
  private showReward(box: Phaser.GameObjects.Container, y: number) {
    const withAd = ads.available();
    const x0 = withAd ? -120 : 0;
    const icon = this.add.image(x0 - 40, y, 'drop').setScale(0.5);
    const label = this.add.text(x0 - 10, y, '+0', displayStyle(34, TEXT.dark)).setOrigin(0, 0.5);
    box.add([icon, label]);
    const counter = { n: 0 };
    this.tweens.add({
      targets: counter,
      n: this.reward,
      delay: 900,
      duration: 700,
      onUpdate: () => label.setText(t('dropsWon', { n: Math.round(counter.n) })),
      onComplete: () => {
        audio.coins();
        this.tweens.add({ targets: icon, scale: { from: 0.7, to: 0.5 }, duration: 250 });
      },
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
            audio.coins();
            btn.destroy();
          }),
      });
      box.add(btn);
    }
  }

  private showFail(reason: FailReason) {
    const box = this.openOverlay(720, 470);
    // Uno de los clientes, con la cara que toca.
    const first = this.seats.values().next().value;
    const key = first?.key ?? 'tanaka';
    const face = this.add.image(-220, -40, `cust-${key}-${reason === 'hungry' ? 'idle' : 'yuck'}`).setScale(0.56);
    box.add(face);
    this.tweens.add({ targets: face, angle: { from: -3, to: 3 }, duration: 600, yoyo: true, repeat: -1 });
    box.add(this.add.text(-80, -60, t(`fail_${reason}` as StringKey), { ...displayStyle(30), wordWrap: { width: 400 }, align: 'left' }).setOrigin(0, 0.5));
    box.add(new Button(this, 80, 70, t('retry'), {
      width: 300,
      height: 88,
      size: 38,
      onClick: () => {
        this.overlay?.destroy();
        this.overlay = null;
        this.resetToPlan();
      },
    }));
    box.add(secondaryButton(this, 80, 164, t('hint'), () => {
      this.overlay?.destroy();
      this.overlay = null;
      this.resetToPlan();
      this.useHint();
    }, 240));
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

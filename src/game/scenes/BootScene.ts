import Phaser from 'phaser';
import { WORLDS } from '../../levels/mundos';
import {
  backgroundSvg,
  boardSvg,
  clocheBackSvg,
  clocheFrontSvg,
  CUSTOMER_KEYS,
  customerSvg,
  lampOf,
  lanternSvg,
  ACCESSORIES,
  accessorySvg,
  accessoryThumbSvg,
  DECOR_IDS,
  decorSvg,
  jarSvg,
  customerBodySvg,
  customerFaceSvg,
  customerShadowSvg,
  customerTopSvg,
  EXPRS,
  FACE_BOX,
  TOP_BOX,
  furinSvg,
  iconSvg,
  ICON_KEYS,
  starSvg,
  type IconKey,
  MOODS,
  norenSvg,
  pieceSvg,
  returnSvg,
  svgUrl,
  wasabiSvg,
  type PieceKey,
} from '../art';
import { NOREN } from '../collection';
import { createTextures } from '../textures';
import { t } from '../i18n';
import { COLORS, H, TEXT, W, displayStyle, textStyle } from '../theme';

const PIECE_KEYS: PieceKey[] = ['salmon', 'atun', 'tamago', 'pepino', 'toro'];

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  /** Convierte los dibujos SVG del juego en texturas (a doble resolución para que se vean nítidos). */
  preload() {
    // Pantalla de carga: el título y una barra redondita que se llena (las letras ya están cargadas).
    this.cameras.main.setBackgroundColor(COLORS.bg);
    this.add.text(W / 2, H / 2 - 70, t('title'), { ...displayStyle(96, '#ff7a6b'), stroke: '#5a3f37', strokeThickness: 14 }).setOrigin(0.5);
    this.add.text(W / 2, H / 2 + 80, t('loading'), textStyle(22, TEXT.soft)).setOrigin(0.5);
    const g = this.add.graphics();
    const bw = 420;
    const draw = (v: number) => {
      g.clear();
      g.fillStyle(0xfffaf4, 1);
      g.fillRoundedRect(W / 2 - bw / 2, H / 2 + 20, bw, 30, 15);
      if (v > 0.05) {
        g.fillStyle(COLORS.primary, 1);
        g.fillRoundedRect(W / 2 - bw / 2 + 5, H / 2 + 25, (bw - 10) * v, 20, 10);
        g.fillStyle(0xffffff, 0.4);
        g.fillRoundedRect(W / 2 - bw / 2 + 12, H / 2 + 28, Math.max(0, (bw - 30) * v * 0.6), 5, 2.5);
      }
      g.lineStyle(3.5, COLORS.ink, 1);
      g.strokeRoundedRect(W / 2 - bw / 2, H / 2 + 20, bw, 30, 15);
    };
    draw(0);
    this.load.on('progress', draw);
    const svg = (key: string, text: string, width: number, height: number) => this.load.svg(key, svgUrl(text), { width, height });
    for (const c of CUSTOMER_KEYS) for (const m of MOODS) svg(`cust-${c}-${m}`, customerSvg(c, m), 400, 440);
    // Piezas para animar a cada cliente (cuerpo, parte de arriba y los fotogramas de la cara).
    for (const c of CUSTOMER_KEYS) {
      svg(`cust-${c}-body`, customerBodySvg(c), 400, 440);
      svg(`cust-${c}-top`, customerTopSvg(c), TOP_BOX.w * 2, TOP_BOX.h * 2);
      for (const e of EXPRS) svg(`cust-${c}-face-${e}`, customerFaceSvg(c, e), FACE_BOX.w * 2, FACE_BOX.h * 2);
    }
    svg('cust-shadow', customerShadowSvg(), 320, 40);
    // Tienda: complementos (por delante y por detrás), miniaturas y decoración.
    for (const [id, a] of Object.entries(ACCESSORIES)) {
      const [, , w, h] = a.box;
      svg(`acc-${id}`, accessorySvg(id, 'front'), w * 2, h * 2);
      if (a.back) svg(`acc-${id}-back`, accessorySvg(id, 'back'), w * 2, h * 2);
      svg(`thumb-${id}`, accessoryThumbSvg(id), 200, 220);
    }
    for (const id of DECOR_IDS) svg(`decor-${id}`, decorSvg(id), 160, 160);
    for (let i = 0; i <= 4; i++) svg(`jar-${i}`, jarSvg(i / 4), 180, 225);
    for (const p of PIECE_KEYS) svg(`ing-${p}`, pieceSvg(p), 128, 128);
    for (const k of ICON_KEYS) svg(`icon-${k}`, iconSvg(k), 96, 96);
    // Nombres antiguos que usan las pantallas.
    const alias: [string, IconKey][] = [['drop', 'gota'], ['leaf', 'hoja'], ['flame', 'llama'], ['gear', 'ajustes'], ['lock', 'candado'], ['arrow', 'flecha']];
    for (const [key, k] of alias) svg(key, iconSvg(k), 96, 96);
    svg('star-on', starSvg(true), 128, 128);
    svg('star-off', starSvg(false), 128, 128);
    svg('mud', wasabiSvg(), 128, 102);
    svg('mushroom', boardSvg(), 128, 105);
    svg('bell', furinSvg(), 96, 128);
    svg('crate-back', clocheBackSvg(), 128, 140);
    svg('crate-front', clocheFrontSvg(), 128, 140);
    svg('basket', returnSvg(), 128, 107);
    for (const n of NOREN) svg(`noren-${n.id}`, norenSvg(n.id), 128, 119);
    for (const w of WORLDS) svg(`bg-${w.key}`, backgroundSvg(w.key), W, H);
    // En la partida, el fondo va sin el farolillo del medio: se cuelga uno en la esquina.
    for (const w of WORLDS) {
      svg(`bg-${w.key}-game`, backgroundSvg(w.key, true), W, H);
      const [color, glow] = lampOf(w.key);
      svg(`lamp-${w.key}`, lanternSvg(color, glow), 160, 240);
    }
  }

  create() {
    createTextures(this);
    // Atajos para probar: ?nivel=5 abre ese nivel, ?reto abre el reto del día,
    // ?mundo=2 abre el mapa de ese mundo y ?escena=Wardrobe cualquier pantalla.
    const q = new URLSearchParams(location.search);
    const lvl = Number(q.get('nivel'));
    if (lvl) this.scene.start('Game', { levelId: lvl });
    else if (q.has('reto')) this.scene.start('Game', { daily: true });
    else if (q.has('mundo')) this.scene.start('WorldMap', { world: Number(q.get('mundo')) - 1 });
    else if (q.get('escena')) this.scene.start(q.get('escena')!);
    else this.scene.start('Menu');
  }
}

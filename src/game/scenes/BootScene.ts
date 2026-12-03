import Phaser from 'phaser';
import { WORLDS } from '../../levels/mundos';
import {
  backgroundSvg,
  boardSvg,
  clocheBackSvg,
  clocheFrontSvg,
  CUSTOMER_KEYS,
  customerSvg,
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
import { COLORS, H, W } from '../theme';

const PIECE_KEYS: PieceKey[] = ['salmon', 'atun', 'tamago', 'pepino', 'toro'];

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  /** Convierte los dibujos SVG del juego en texturas (a doble resolución para que se vean nítidos). */
  preload() {
    const bar = this.add.rectangle(W / 2 - 200, H / 2, 0, 12, COLORS.primary).setOrigin(0, 0.5);
    this.add.rectangle(W / 2, H / 2, 404, 16).setStrokeStyle(3, 0x5a3f37);
    this.load.on('progress', (v: number) => (bar.width = 400 * v));
    const svg = (key: string, text: string, width: number, height: number) => this.load.svg(key, svgUrl(text), { width, height });
    for (const c of CUSTOMER_KEYS) for (const m of MOODS) svg(`cust-${c}-${m}`, customerSvg(c, m), 400, 440);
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

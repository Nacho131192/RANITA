// Arte del juego dibujado como SVG desde el código (sin archivos de imagen).
// Al arrancar, BootScene convierte cada dibujo en una textura de Phaser.
// Estilo: trazo grueso y colores planos, con humor de anime cómico (personajes propios).
import type { NorenId } from './collection';

export const INK = '#2b2522';
const OL = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

// ---------------------------------------------------------------- Clientes

export type CustomerKey = 'tanaka' | 'kenta' | 'mika' | 'haru';
export type Mood = 'idle' | 'open' | 'chew' | 'yuck';
export const CUSTOMER_KEYS: CustomerKey[] = ['tanaka', 'kenta', 'mika', 'haru'];
export const MOODS: Mood[] = ['idle', 'open', 'chew', 'yuck'];

interface CustomerArt {
  skin: string;
  cheek: string;
  body: string;
  hair: string;
  brow: string;
  extra?: string;
}

const CUSTOMERS: Record<CustomerKey, CustomerArt> = {
  tanaka: {
    skin: '#f5c9a0',
    cheek: '#f29a8a',
    body: `<path d="M-50 96 Q-62 22 -10 14 Q52 8 64 62 L66 96 Z" fill="#fbf8f2" ${OL}/>
      <path d="M-8 16 L4 16 L1 25 L7 62 L-1 72 L-8 61 L-3 25 Z" fill="#c8452f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-22 16 L-8 28 M18 14 L4 28" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
    hair: `<path d="M-22 -63 Q0 -78 26 -61" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-14 -66 Q6 -80 30 -56" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M24 -52 Q38 -50 38 -34 Q32 -44 22 -44 Z" fill="${INK}"/>`,
    brow: `<path d="M-32 -48 L-14 -51" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`,
  },
  kenta: {
    skin: '#eab48a',
    cheek: '#e58a73',
    body: `<path d="M-58 96 Q-72 20 -10 12 Q60 6 74 60 L76 96 Z" fill="#2f4a7a" ${OL}/>
      <path d="M-20 14 L4 46 L26 12" fill="none" stroke="#f3efe7" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-46 70 Q10 82 70 70" stroke="#c8452f" stroke-width="5" fill="none"/>`,
    hair: `<path d="M-38 -42 Q-34 -72 2 -72 Q36 -70 40 -40 Q22 -60 -38 -42 Z" fill="${INK}"/><ellipse cx="8" cy="-78" rx="13" ry="6" fill="${INK}"/><rect x="2" y="-76" width="10" height="5" fill="#f3efe7"/><path d="M30 -40 Q40 -30 34 -16" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    brow: `<path d="M-34 -47 L-12 -52" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  },
  mika: {
    skin: '#f8d6b8',
    cheek: '#f59aa6',
    body: `<path d="M-48 96 Q-58 24 -8 16 Q48 10 60 62 L62 96 Z" fill="#e98aa0" ${OL}/><path d="M-14 18 Q0 30 14 18" fill="none" stroke="${INK}" stroke-width="2.2"/>`,
    hair: `<path d="M-40 -26 Q-46 -72 0 -72 Q42 -72 42 -24 L36 -6 Q30 -40 6 -50 Q-20 -38 -40 -26 Z" fill="${INK}"/><circle cx="12" cy="-80" r="13" fill="${INK}"/><rect x="4" y="-70" width="16" height="4" rx="2" fill="#c8452f"/>`,
    brow: `<path d="M-31 -49 L-17 -50" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  },
  haru: {
    skin: '#f3d2b6',
    cheek: '#eea0a0',
    body: `<path d="M-50 96 Q-60 22 -8 14 Q50 8 62 62 L64 96 Z" fill="#4f8a7a" ${OL}/>
      <path d="M-18 16 L2 40 L20 14" fill="none" stroke="#f3efe7" stroke-width="5" stroke-linejoin="round"/>
      <rect x="-46" y="58" width="108" height="14" fill="#d9a63a" stroke="${INK}" stroke-width="2.4"/>`,
    hair: `<path d="M-38 -38 Q-36 -70 0 -70 Q36 -70 40 -36 Q24 -56 -6 -56 Q-26 -54 -38 -38 Z" fill="#c9c4bb" stroke="${INK}" stroke-width="2.4"/><circle cx="14" cy="-78" r="12" fill="#c9c4bb" stroke="${INK}" stroke-width="2.4"/><path d="M4 -86 L26 -70" stroke="#c8452f" stroke-width="3" stroke-linecap="round"/>`,
    brow: `<path d="M-31 -48 L-17 -49" stroke="#8a8378" stroke-width="3" stroke-linecap="round"/>`,
    extra: `<circle cx="-22" cy="-36" r="9" fill="none" stroke="${INK}" stroke-width="2.2"/><path d="M-13 -37 L10 -40" stroke="${INK}" stroke-width="2"/>`,
  },
};

function face(ch: CustomerArt, mood: Mood) {
  const eye = {
    idle: `<ellipse cx="-22" cy="-36" rx="3.4" ry="4.6" fill="${INK}"/>`,
    open: `<ellipse cx="-22" cy="-37" rx="4" ry="5.6" fill="${INK}"/><circle cx="-21" cy="-39" r="1.3" fill="#fff"/>`,
    chew: `<path d="M-28 -34 Q-22 -41 -16 -34" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
    yuck: `<path d="M-27 -41 L-17 -31 M-17 -41 L-27 -31" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  }[mood];
  const mouth = {
    idle: `<path d="M-37 -10 Q-30 -5 -23 -9" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    open: `<ellipse cx="-33" cy="-5" rx="13" ry="15" fill="#5a1f1f" ${OL}/><ellipse cx="-31" cy="4" rx="7.5" ry="4.5" fill="#e8707a"/><path d="M-42 -14 H-26" stroke="#fff" stroke-width="2.5" opacity=".9"/>`,
    chew: `<circle cx="-24" cy="-12" r="11" fill="${ch.skin}" stroke="${INK}" stroke-width="2.4"/><path d="M-40 -5 q3 -4 6 0 q3 4 6 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    yuck: `<path d="M-42 -7 l4 -4 l4 4 l4 -4 l4 4" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="-38" cy="2" rx="5" ry="7" fill="#a8c96a" stroke="${INK}" stroke-width="2"/>`,
  }[mood];
  const tint =
    mood === 'yuck'
      ? `<circle cx="0" cy="-28" r="40" fill="#8fbf5a" opacity=".22"/><path d="M34 -64 q5 8 0 12 q-5 -4 0 -12 Z" fill="#6fb3e0" stroke="${INK}" stroke-width="1.5"/>`
      : '';
  const stars =
    mood === 'chew'
      ? `<path d="M-56 -50 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1 Z" fill="#f2c94c" stroke="${INK}" stroke-width="1.2"/>`
      : '';
  return `${eye}${ch.extra ?? ''}${mouth}${tint}${stars}`;
}

/** Cliente mirando a la izquierda. Caja de dibujo: x -80..80, y -100..100 (la boca está en -34, -6). */
export function customerSvg(key: CustomerKey, mood: Mood): string {
  const ch = CUSTOMERS[key];
  const head = `
    <circle cx="34" cy="-26" r="8.5" fill="${ch.skin}" ${OL}/><path d="M32 -30 Q36 -26 32 -22" fill="none" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="0" cy="-28" r="40" fill="${ch.skin}" ${OL}/>
    <path d="M-42 -32 Q-49 -25 -41 -19" fill="${ch.skin}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-18 8 Q2 16 22 6" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-19" rx="8" ry="5" fill="${ch.cheek}" opacity=".75"/>
    ${ch.hair}${ch.brow}`;
  const hand = `<path d="M-34 40 Q-52 42 -50 24" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="-50" cy="24" r="7.5" fill="${ch.skin}" ${OL}/><path d="M-52 18 L-70 -4 M-47 18 L-62 -6" stroke="#8a5a34" stroke-width="2.6" stroke-linecap="round"/>`;
  return svg(-80, -100, 160, 200, `${ch.body}${head}${face(ch, mood)}${hand}`);
}
/** Posición de la boca dentro del dibujo del cliente (unidades del dibujo). */
export const MOUTH = { x: -34, y: -6 };
export const CUSTOMER_BOX = { w: 160, h: 200 };

// ---------------------------------------------------------------- Sushi

export type PieceKey = 'salmon' | 'atun' | 'tamago' | 'pepino' | 'toro';
const PIECES: Record<PieceKey, { rim: string; top: string }> = {
  salmon: {
    rim: '#4f74b8',
    top: '<path d="M-9 0 Q0 -7 9 0 Q0 3 -9 0 Z" fill="#f08a5d" stroke="#2b2522" stroke-width="1"/><path d="M-5 -2 L-3 1 M0 -3 L1 1 M5 -2 L4 1" stroke="#fde3d3" stroke-width="1"/>',
  },
  atun: { rim: '#c8452f', top: '<path d="M-9 0 Q0 -7 9 0 Q0 3 -9 0 Z" fill="#b3263d" stroke="#2b2522" stroke-width="1"/>' },
  tamago: {
    rim: '#d9a63a',
    top: '<rect x="-8" y="-5" width="16" height="8" rx="1.5" fill="#f2c94c" stroke="#2b2522" stroke-width="1"/><rect x="-2" y="-5.5" width="4" height="9" fill="#1d1f1a"/>',
  },
  pepino: {
    rim: '#5f9e5a',
    top: '<circle cx="-4.5" cy="-1" r="4.6" fill="#1d1f1a"/><circle cx="-4.5" cy="-1" r="3.2" fill="#fbf8f2"/><circle cx="-4.5" cy="-1" r="1.6" fill="#7cc36a"/><circle cx="4.5" cy="-1" r="4.6" fill="#1d1f1a"/><circle cx="4.5" cy="-1" r="3.2" fill="#fbf8f2"/><circle cx="4.5" cy="-1" r="1.6" fill="#7cc36a"/>',
  },
  toro: {
    rim: '#d9a838',
    top: '<path d="M-9 0 Q0 -7 9 0 Q0 3 -9 0 Z" fill="#f3a6a0" stroke="#2b2522" stroke-width="1"/><path d="M-6 -2 Q0 -4 6 -2 M-6 0 Q0 -2 6 0" stroke="#fff3f0" stroke-width=".8" fill="none"/><path d="M8 -9 l1.2 3 l3 .5 l-2.3 2 l.6 3 l-2.5 -1.6 l-2.5 1.6 l.6 -3 l-2.3 -2 l3 -.5 Z" fill="#ffd54a" stroke="#2b2522" stroke-width=".6"/>',
  },
};
export function pieceSvg(k: PieceKey): string {
  const p = PIECES[k];
  const gold = k === 'toro' ? '<ellipse cx="0" cy="3" rx="16" ry="11" fill="#ffd54a" opacity=".35"/>' : '';
  return svg(-16, -14, 32, 28, `${gold}<ellipse cx="0" cy="3" rx="14" ry="9" fill="#fbf8f2" stroke="${p.rim}" stroke-width="2.4"/><ellipse cx="0" cy="2" rx="9.5" ry="5.5" fill="#f4efe6"/>${p.top}`);
}

// ---------------------------------------------------------------- Piezas del tablero

/** Wasabi (antes, el barro): tarda un paso más. */
export const wasabiSvg = () =>
  svg(-20, -16, 40, 32, `<ellipse cx="0" cy="6" rx="18" ry="8" fill="#e9dcc6" ${OL}/><path d="M-9 4 Q-10 -6 -2 -10 Q2 -14 6 -8 Q12 -4 9 4 Z" fill="#8fbf4a" stroke="${INK}" stroke-width="2"/><path d="M-3 -4 Q0 -7 3 -4" stroke="#c7e68f" stroke-width="1.6" fill="none"/>`);
/** Tabla del itamae (antes, la seta): cambia salmón por atún y al revés. */
export const boardSvg = () =>
  svg(-22, -18, 44, 36, `<rect x="-19" y="-8" width="38" height="20" rx="3" fill="#e2c592" ${OL}/><path d="M-14 -2 H14 M-14 4 H10" stroke="#c9a46a" stroke-width="1.2"/><path d="M-6 -14 L16 -4 L18 -8 L-2 -16 Z" fill="#dfe6ea" stroke="${INK}" stroke-width="2"/><rect x="-14" y="-18" width="10" height="6" rx="2" transform="rotate(24 -9 -15)" fill="#3a3330" stroke="${INK}" stroke-width="1.6"/><path d="M12 -14 l1 2.5 l2.5 .4 l-1.9 1.7 l.5 2.5 l-2.1 -1.3 l-2.1 1.3 l.5 -2.5 l-1.9 -1.7 l2.5 -.4 Z" fill="#ffd54a" stroke="${INK}" stroke-width=".7"/>`);
/** Fūrin (antes, la campanilla): al sonar mueve un plato giratorio lejano. */
export const furinSvg = () =>
  svg(-18, -24, 36, 48, `<path d="M0 -22 V-12" stroke="${INK}" stroke-width="2"/><path d="M-12 4 Q-12 -14 0 -14 Q12 -14 12 4 Z" fill="#bfe3ef" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8 -4 Q0 -8 8 -4" stroke="#4f74b8" stroke-width="1.6" fill="none"/><circle cx="-3" cy="-8" r="2" fill="#c8452f"/><path d="M0 4 V12" stroke="${INK}" stroke-width="1.4"/><rect x="-5" y="12" width="10" height="10" rx="1" fill="#fbf8f2" stroke="${INK}" stroke-width="1.6"/><path d="M-2 15 H2 M-2 18 H2" stroke="#c8452f" stroke-width="1"/>`);
/** Campana de cristal (antes, la caja): guarda una pieza. La parte de atrás y la de delante van en dos texturas. */
export const clocheBackSvg = () => svg(-22, -24, 44, 48, `<ellipse cx="0" cy="12" rx="19" ry="6" fill="#d8c8a8" ${OL}/>`);
export const clocheFrontSvg = () =>
  svg(-22, -24, 44, 48, `<path d="M-18 12 Q-18 -18 0 -18 Q18 -18 18 12" fill="#d6eef5" fill-opacity=".38" stroke="${INK}" stroke-width="2.4"/><circle cx="0" cy="-20" r="3" fill="#c8452f" stroke="${INK}" stroke-width="1.6"/><path d="M-11 -6 Q-10 -12 -5 -14" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`);
/** Ventanilla de devolución a la cocina (antes, la cesta). */
export const returnSvg = () =>
  svg(-24, -20, 48, 40, `<rect x="-21" y="-16" width="42" height="30" rx="4" fill="#3a3330" ${OL}/><rect x="-16" y="-11" width="32" height="20" rx="2" fill="#1d1917"/><path d="M-16 -11 Q0 -3 16 -11" stroke="#8a7f76" stroke-width="1.2" fill="none"/>`);

// ---------------------------------------------------------------- Noren (cortinas de la cocina)

interface NorenArt {
  cloth: string;
  emblem: string;
}
const NOREN: Record<NorenId, NorenArt> = {
  clasico: { cloth: '#2c3e66', emblem: `<circle cx="0" cy="0" r="6" fill="none" stroke="#f3efe7" stroke-width="1.8"/>` },
  olas: { cloth: '#2f6f8f', emblem: `<path d="M-7 3 Q-4 -4 0 0 Q4 4 7 -3" fill="none" stroke="#f3efe7" stroke-width="1.8"/><path d="M-7 -2 Q-4 -9 0 -5" fill="none" stroke="#f3efe7" stroke-width="1.2"/>` },
  sakura: { cloth: '#d98a9b', emblem: petals('#fff2f5', '#c8452f') },
  bambu: { cloth: '#4f7f4a', emblem: `<path d="M-2 -8 V8 M3 -8 V8" stroke="#e7f2d8" stroke-width="2"/><path d="M-2 -1 H3" stroke="#e7f2d8" stroke-width="1.4"/><path d="M3 -4 Q8 -7 9 -2" fill="none" stroke="#e7f2d8" stroke-width="1.2"/>` },
  koi: { cloth: '#1f3a5a', emblem: `<path d="M-8 2 Q-2 -6 6 0 Q-2 6 -8 2 Z" fill="#f08a5d" stroke="#f3efe7" stroke-width="1"/><path d="M6 0 L9 -3 L9 3 Z" fill="#f08a5d"/>` },
  momiji: { cloth: '#8a3b2c', emblem: `<path d="M0 -8 L2 -3 L7 -5 L4 0 L8 3 L2 2 L0 8 L-2 2 L-8 3 L-4 0 L-7 -5 L-2 -3 Z" fill="#f2b23a"/>` },
  grulla: { cloth: '#f3efe7', emblem: `<path d="M-8 3 L0 -2 L8 3 L2 1 L0 6 L-2 1 Z" fill="#2b2522"/><circle cx="1" cy="-5" r="2" fill="#c8452f"/>` },
  luna: { cloth: '#1e2348', emblem: `<circle cx="0" cy="0" r="6" fill="#f6ecd2"/><circle cx="3" cy="-2" r="5.5" fill="#1e2348"/>` },
  nieve: { cloth: '#8fb4cf', emblem: `<path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>` },
  oro: { cloth: '#2b2522', emblem: `<circle cx="0" cy="0" r="7" fill="#d9a838"/><circle cx="0" cy="0" r="4" fill="none" stroke="#2b2522" stroke-width="1.2"/>` },
  girasol: { cloth: '#e0a23a', emblem: petals('#fff1c4', '#8a5a2c') },
  arcoiris: { cloth: '#f3efe7', emblem: ['#ff6b6b', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc'].map((c, i) => `<path d="M-8 4 A${8 - i * 1.4} ${8 - i * 1.4} 0 0 1 ${8 - i * 2.8} 4" transform="translate(${i * 1.4} 0)" fill="none" stroke="${c}" stroke-width="1.4"/>`).join('') },
  fuji: { cloth: '#3f6e9a', emblem: `<path d="M-9 6 L-2 -6 L2 -6 L9 6 Z" fill="#e8eef4"/><path d="M-2 -6 L2 -6 L4 -2 L1 -3 L0 -1 L-1 -3 L-4 -2 Z" fill="#ffffff"/><circle cx="6" cy="-6" r="2.4" fill="#c8452f"/>` },
};
function petals(fill: string, center: string) {
  let s = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    s += `<circle cx="${(Math.cos(a) * 4).toFixed(2)}" cy="${(Math.sin(a) * 4).toFixed(2)}" r="3.4" fill="${fill}"/>`;
  }
  return s + `<circle r="2" fill="${center}"/>`;
}
export function norenSvg(id: NorenId): string {
  const n = NOREN[id] ?? NOREN.clasico;
  return svg(-28, -26, 56, 52, `<rect x="-26" y="-24" width="52" height="6" rx="2.5" fill="#8a5a34" stroke="${INK}" stroke-width="1.8"/>
    <rect x="-24" y="-18" width="23" height="38" fill="${n.cloth}" stroke="${INK}" stroke-width="1.8"/>
    <rect x="1" y="-18" width="23" height="38" fill="${n.cloth}" stroke="${INK}" stroke-width="1.8"/>
    <g transform="translate(-12.5 -2)">${n.emblem}</g><g transform="translate(12.5 -2)">${n.emblem}</g>`);
}

// ---------------------------------------------------------------- Fondos de los restaurantes (1280 × 720)

export type WorldKey = 'mercado' | 'barrio' | 'jardin' | 'noche' | 'nieve';

function lantern(x: number, y: number, s: number, color: string, glow: boolean) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${glow ? `<circle r="60" fill="${color}" opacity=".18"/>` : ''}<path d="M0 -60 V-40" stroke="${INK}" stroke-width="3"/><rect x="-14" y="-42" width="28" height="7" rx="2" fill="${INK}"/><ellipse cx="0" cy="0" rx="30" ry="38" fill="${color}" ${OL}/><path d="M-26 -14 H26 M-29 0 H29 M-26 14 H26" stroke="${INK}" stroke-width="1.6" opacity=".35"/><rect x="-14" y="35" width="28" height="7" rx="2" fill="${INK}"/></g>`;
}
function shoji(x: number, y: number, w: number, h: number, paper: string, frame: string) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${paper}" stroke="${frame}" stroke-width="8"/>`;
  for (let i = 1; i < 4; i++) g += `<path d="M${x + (w * i) / 4} ${y} V${y + h}" stroke="${frame}" stroke-width="3"/>`;
  for (let i = 1; i < 5; i++) g += `<path d="M${x} ${y + (h * i) / 5} H${x + w}" stroke="${frame}" stroke-width="3"/>`;
  return g;
}
function counterBand(y: number, wood: string, dark: string) {
  let grain = '';
  for (let i = 0; i < 5; i++) grain += `<path d="M0 ${y + 24 + i * 22} Q640 ${y + 14 + i * 22} 1280 ${y + 28 + i * 22}" stroke="${dark}" stroke-width="1.5" fill="none" opacity=".35"/>`;
  return `<rect x="0" y="${y}" width="1280" height="${720 - y}" fill="${wood}"/><rect x="0" y="${y}" width="1280" height="10" fill="${dark}"/>${grain}`;
}

export function backgroundSvg(key: WorldKey): string {
  let body = '';
  switch (key) {
    case 'mercado':
      body = `<rect width="1280" height="720" fill="#f3efe7"/>${shoji(-10, 120, 260, 460, '#fbf7ee', '#b89c70')}${shoji(1030, 120, 260, 460, '#fbf7ee', '#b89c70')}
        <rect x="0" y="0" width="1280" height="26" fill="${INK}"/><rect x="0" y="26" width="1280" height="16" fill="#b89c70"/>
        ${counterBand(640, '#e7d7bc', '#b89c70')}`;
      break;
    case 'barrio':
      body = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c79a"/><stop offset="1" stop-color="#f2a98a"/></linearGradient></defs>
        <rect width="1280" height="720" fill="#efe1cf"/><rect x="1010" y="110" width="250" height="300" fill="url(#s)" stroke="#6f4a33" stroke-width="10"/><circle cx="1150" cy="300" r="46" fill="#ffe2a8" opacity=".9"/><path d="M1010 330 L1060 280 L1110 320 L1160 270 L1260 340 V410 H1010 Z" fill="#c97b5d" opacity=".55"/>
        <path d="M1135 110 V410 M1010 260 H1260" stroke="#6f4a33" stroke-width="6"/>
        ${lantern(600, 120, 1, '#e8703a', true)}${lantern(880, 110, 1.1, '#e8703a', true)}
        <rect x="0" y="0" width="1280" height="30" fill="#6f4a33"/>${counterBand(640, '#d8b48a', '#8a5a34')}`;
      break;
    case 'jardin':
      body = `<rect width="1280" height="720" fill="#eef0e4"/>
        <rect x="-10" y="90" width="300" height="520" fill="#a9c99a"/><circle cx="80" cy="240" r="90" fill="#7fa86a"/><circle cx="200" cy="330" r="80" fill="#6f9a5c"/><circle cx="60" cy="420" r="70" fill="#d98a5b" opacity=".85"/>
        ${shoji(-10, 90, 300, 520, 'transparent', '#5c4a36')}
        <rect x="1000" y="90" width="290" height="520" fill="#a9c99a"/><circle cx="1150" cy="220" r="100" fill="#c9673c" opacity=".85"/><circle cx="1210" cy="400" r="80" fill="#7fa86a"/>
        ${shoji(1000, 90, 290, 520, 'transparent', '#5c4a36')}
        <rect x="0" y="0" width="1280" height="28" fill="#5c4a36"/>${counterBand(640, '#e2cda6', '#a8875a')}`;
      break;
    case 'noche':
      body = `<rect width="1280" height="720" fill="#1f2547"/>
        <rect x="1010" y="110" width="250" height="300" fill="#10142e" stroke="#3a2a22" stroke-width="10"/>
        ${Array.from({ length: 16 }, (_, i) => `<rect x="${1030 + (i % 4) * 55}" y="${250 + Math.floor(i / 4) * 34}" width="${20 + (i % 3) * 6}" height="${14 + (i % 2) * 8}" fill="#ffd27a" opacity="${0.35 + (i % 3) * 0.2}"/>`).join('')}
        <circle cx="1200" cy="160" r="22" fill="#f6ecd2"/>
        ${lantern(560, 120, 1, '#e0452f', true)}${lantern(740, 100, .85, '#e0452f', true)}${lantern(900, 130, 1.1, '#e0452f', true)}
        <rect x="0" y="0" width="1280" height="30" fill="#0e1124"/>${counterBand(640, '#5a3e2c', '#2e1f16')}`;
      break;
    case 'nieve':
      body = `<rect width="1280" height="720" fill="#eef4f8"/>
        <rect x="-10" y="100" width="290" height="330" fill="#cfe2f1" stroke="#6b5a48" stroke-width="10"/><path d="M-10 360 Q80 320 160 350 T280 340 V430 H-10 Z" fill="#ffffff"/><path d="M60 300 L100 230 L140 300 Z" fill="#4f8a86"/><path d="M80 270 L100 236 L120 270 Z" fill="#ffffff"/>
        <path d="M135 100 V430 M-10 260 H280" stroke="#6b5a48" stroke-width="6"/>
        <g fill="#ffffff" opacity=".9">${Array.from({ length: 20 }, (_, i) => `<circle cx="${(i * 47) % 280}" cy="${110 + ((i * 83) % 230)}" r="${2 + (i % 3)}"/>`).join('')}</g>
        <path d="M1060 640 q10 -30 0 -60 q-10 -30 0 -60" stroke="#ffffff" stroke-width="10" fill="none" opacity=".6" stroke-linecap="round"/><path d="M1120 640 q10 -30 0 -60 q-10 -30 0 -60" stroke="#ffffff" stroke-width="8" fill="none" opacity=".45" stroke-linecap="round"/>
        <rect x="0" y="0" width="1280" height="28" fill="#6b5a48"/>${counterBand(640, '#e9ddc8', '#9c8466')}`;
      break;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">${body}</svg>`;
}

// ---------------------------------------------------------------- Utilidades

function svg(x: number, y: number, w: number, h: number, inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
}

/** El cargador de Phaser solo entiende imágenes en línea codificadas en base64. */
export function svgUrl(svgText: string): string {
  const bytes = new TextEncoder().encode(svgText);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return 'data:image/svg+xml;base64,' + btoa(bin);
}

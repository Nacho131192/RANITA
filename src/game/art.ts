// Arte del juego dibujado como SVG desde el código (sin archivos de imagen).
// Al arrancar, BootScene convierte cada dibujo en una textura de Phaser.
// Estilo «mochi»: formas redondas, colores pastel, contorno color cacao y caras amables.
// La maqueta de referencia está en maquetas/mochi.html.
import type { NorenId } from './collection';

export const INK = '#5a3f37';
const OL = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const gloss = (cx: number, cy: number, rx: number, ry: number, rot = -22, o = 0.42) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${cx} ${cy})"/>`;
const shadow = (cx: number, cy: number, rx: number, ry = 6) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".13"/>`;
const sparkle = (x: number, y: number, r: number) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`;

// ---------------------------------------------------------------- Clientes

export type CustomerKey = 'tanaka' | 'kenta' | 'mika' | 'haru';
export type Mood = 'idle' | 'open' | 'chew' | 'yuck';
export const MOODS: Mood[] = ['idle', 'open', 'chew', 'yuck'];
export const CUSTOMER_KEYS: CustomerKey[] = ['tanaka', 'kenta', 'mika', 'haru'];

interface CustomerArt {
  skin: string;
  /** Lo que asoma por arriba (rizo, moño): va en una pieza aparte para que se mueva con retraso. */
  top: string;
  brow?: number;
  lash?: boolean;
  glasses?: boolean;
  back: string;
  front: string;
  clothes: string;
}

const HAIR = '#3b2c2a';
const CUSTOMERS: Record<CustomerKey, CustomerArt> = {
  tanaka: {
    skin: '#fff1e4',
    back: '',
    top: `<path d="M88 62 C84 44 100 34 112 42 C104 42 100 48 104 58" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
    clothes: `<rect x="0" y="186" width="200" height="40" fill="#ffffff"/><path d="M70 186 L100 200 L130 186" fill="none" ${OL(2.4)}/><path d="M93 190 L107 190 L105 199 L95 199Z M95 199 L105 199 L110 216 L90 216Z" fill="#ff6b6b" ${OL(2.2)}/>`,
    front: `<path d="M74 68 C80 56 92 54 97 60" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
  },
  kenta: {
    skin: '#f6d0a8',
    brow: 6.5,
    clothes: `<rect x="0" y="182" width="200" height="44" fill="#5d74c4"/><path d="M68 182 L100 206 L132 182" fill="none" stroke="#fff8ee" stroke-width="7" stroke-linejoin="round"/><rect x="0" y="206" width="200" height="6" fill="#ff7a6b"/>`,
    back: `<path d="M34 168 C28 126 40 100 58 88 C56 116 54 140 58 168Z" fill="${HAIR}" ${OL(2.6)}/><path d="M166 168 C172 126 160 100 142 88 C144 116 146 140 142 168Z" fill="${HAIR}" ${OL(2.6)}/>`,
    top: `<ellipse cx="100" cy="52" rx="20" ry="10" fill="${HAIR}" ${OL(2.6)}/><rect x="93" y="55" width="14" height="7" rx="2" fill="#fff8ee" ${OL(2)}/><path d="M112 46 Q132 36 128 56" fill="${HAIR}" ${OL(2.4)}/>`,
    front: `<path d="M84 66 Q100 58 116 66" stroke="${INK}" stroke-width="2" fill="none" opacity=".5"/>`,
  },
  mika: {
    skin: '#ffe9ea',
    lash: true,
    clothes: `<rect x="0" y="186" width="200" height="40" fill="#ff9fb4"/><path d="M72 186 Q86 200 100 190 Q114 200 128 186" fill="#fffaf4" ${OL(2.4)}/><circle cx="100" cy="206" r="4" fill="#ff6b6b"/>`,
    back: '',
    top: `<circle cx="100" cy="46" r="20" fill="${HAIR}" ${OL(2.6)}/><rect x="86" y="58" width="28" height="7" rx="3.5" fill="#ff6b6b" ${OL(2)}/>`,
    front: `<path d="M36 152 C30 96 60 62 100 60 C140 62 170 96 164 152 C156 124 140 106 122 106 C114 96 102 94 96 104 C82 98 60 106 48 128 C42 136 38 144 36 152Z" fill="${HAIR}" ${OL(2.6)}/>`,
  },
  haru: {
    skin: '#fbe8d8',
    glasses: true,
    clothes: `<rect x="0" y="182" width="200" height="44" fill="#7fb8a4"/><path d="M70 182 L100 204 L130 182" fill="none" stroke="#fff8ee" stroke-width="7" stroke-linejoin="round"/><rect x="0" y="204" width="200" height="10" fill="#f2c14e"/>`,
    back: '',
    top: `<circle cx="100" cy="46" r="19" fill="#dcd6cd" ${OL(2.6)}/><path d="M80 34 L122 58" stroke="#ff6b6b" stroke-width="4" stroke-linecap="round"/>`,
    front: `<path d="M38 140 C36 94 62 62 100 60 C138 62 164 94 162 140 C152 112 132 96 100 96 C68 96 48 112 38 140Z" fill="#dcd6cd" ${OL(2.6)}/><path d="M60 82 Q80 72 100 74 M100 74 Q120 72 140 82" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".35"/>`,
  },
};

const BLOB = (m: Mood) =>
  m === 'chew'
    ? 'M24 206 C14 140 40 62 100 58 C160 62 186 140 176 206 C140 218 60 218 24 206Z'
    : 'M30 206 C20 140 46 64 100 60 C154 64 180 140 170 206 C136 216 64 216 30 206Z';

/** Fotogramas de la cara. Los cuatro primeros son los «estados» del cliente; el resto sirven para animarlo. */
export type Expr = Mood | 'blink' | 'look' | 'chew2' | 'happy';
export const EXPRS: Expr[] = ['idle', 'open', 'chew', 'yuck', 'blink', 'look', 'chew2', 'happy'];

function face(m: Expr, o: CustomerArt) {
  const k = INK;
  const eyesShut = m === 'chew' || m === 'chew2' || m === 'happy';
  const B: Record<Expr, string[]> = {
    idle: ['M66 82 L92 80', 'M108 80 L134 82'],
    blink: ['M66 83 L92 81', 'M108 81 L134 83'],
    look: ['M64 78 L90 75', 'M106 75 L132 78'],
    open: ['M66 76 Q79 66 92 76', 'M108 76 Q121 66 134 76'],
    chew: ['M66 80 Q79 75 92 80', 'M108 80 Q121 75 134 80'],
    chew2: ['M66 79 Q79 73 92 79', 'M108 79 Q121 73 134 79'],
    happy: ['M66 77 Q79 70 92 77', 'M108 77 Q121 70 134 77'],
    yuck: ['M66 76 L92 86', 'M108 86 L134 76'],
  };
  // Mofletes: al masticar se hinchan.
  const cheek = m === 'chew' ? 15 : m === 'chew2' ? 13.5 : 12;
  let s = m === 'yuck' ? '' : [64, 136].map((x) => `<ellipse cx="${x}" cy="121" rx="${cheek}" ry="${cheek * 0.58}" fill="#ffa4b0" opacity=".8"/>`).join('');
  s += B[m].map((d) => `<path d="${d}" stroke="${k}" stroke-width="${o.brow ?? 4}" stroke-linecap="round" fill="none"/>`).join('');
  if (eyesShut) s += `<path d="M70 102 Q80 92 90 102 M110 102 Q120 92 130 102" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round"/>`;
  else if (m === 'blink') s += `<path d="M71 101 Q80 105 89 101 M111 101 Q120 105 129 101" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round"/>`;
  else if (m === 'yuck') s += `<path d="M71 93 L88 101 L71 109 M129 93 L112 101 L129 109" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  else {
    const big = m === 'open' || m === 'look';
    const rx = big ? 10 : 8.5;
    const ry = big ? 12 : 10.5;
    const dx = m === 'look' ? -4 : 0;
    s += [80, 120]
      .map((x) => `<ellipse cx="${x}" cy="100" rx="${rx}" ry="${ry}" fill="${k}"/><ellipse cx="${x + dx * 0.4}" cy="${100 + ry * 0.45}" rx="${rx * 0.62}" ry="${ry * 0.3}" fill="#a0705a"/><circle cx="${x + 3 + dx}" cy="96" r="${big ? 4 : 3.4}" fill="#fff"/><circle cx="${x - 3.5 + dx}" cy="104" r="1.6" fill="#fff"/>`)
      .join('');
  }
  if (o.lash && !eyesShut && m !== 'yuck') s += `<path d="M70 94 L64 89 M130 94 L136 89" stroke="${k}" stroke-width="3" stroke-linecap="round"/>`;
  if (o.glasses) s += `<g fill="#ffffff" fill-opacity=".25" stroke="${k}" stroke-width="2.8"><circle cx="80" cy="100" r="15"/><circle cx="120" cy="100" r="15"/></g><path d="M95 98 Q100 94 105 98" stroke="${k}" stroke-width="2.8" fill="none"/>`;
  if (m === 'open') s += `<ellipse cx="100" cy="132" rx="15" ry="13" fill="#7a3540" stroke="${k}" stroke-width="3"/><path d="M89 139 Q100 131 111 139 Q100 146 89 139Z" fill="#ff9aa6"/>`;
  else if (m === 'look') s += `<ellipse cx="100" cy="131" rx="6" ry="7" fill="#7a3540" stroke="${k}" stroke-width="3"/>`;
  else if (m === 'chew') s += `<path d="M86 131 Q93 125 100 131 Q107 137 114 131" fill="none" stroke="${k}" stroke-width="3" stroke-linecap="round"/><ellipse cx="121" cy="136" rx="3" ry="2" fill="#fff" stroke="${k}" stroke-width="1"/>`;
  else if (m === 'chew2') s += `<ellipse cx="100" cy="131" rx="8" ry="5.5" fill="#7a3540" stroke="${k}" stroke-width="3"/><ellipse cx="80" cy="137" rx="3" ry="2" fill="#fff" stroke="${k}" stroke-width="1"/>`;
  else if (m === 'happy') s += `<path d="M84 125 Q100 148 116 125 Z" fill="#7a3540" stroke="${k}" stroke-width="3" stroke-linejoin="round"/><path d="M92 137 Q100 131 108 137 Q100 143 92 137Z" fill="#ff9aa6"/>`;
  else if (m === 'yuck') s += `<path d="M80 134 Q86 125 92 134 Q98 143 104 134 Q110 125 116 134 Q120 139 122 136" fill="none" stroke="${k}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M98 138 Q101 150 108 140" fill="#ff9aa6" stroke="${k}" stroke-width="2"/>`;
  else s += `<path d="M88 128 Q100 139 112 128" fill="none" stroke="${k}" stroke-width="3" stroke-linecap="round"/>`;
  if (m === 'yuck') s += `<g stroke="#8aa2e6" stroke-width="2.6" stroke-linecap="round" opacity=".8">${[76, 88, 100, 112, 124].map((x, i) => `<path d="M${x} ${48 + (i % 2) * 4} L${x} ${66 + (i % 2) * 4}"/>`).join('')}</g><path d="M158 60 C151 72 151 80 158 80 C165 80 165 72 158 60Z" fill="#bfe6ff" ${OL(2)}/>`;
  return s;
}
const FACE_T = 'translate(100 146) scale(.95) translate(-100 -108)';

/** Cliente mochi de frente. Caja de dibujo: x -100..100, y -110..110 (centro en 0, 0). */
export function customerSvg(key: CustomerKey, mood: Mood): string {
  const o = CUSTOMERS[key];
  const body = BLOB(mood);
  const fx = FACE_T;
  let ex = '';
  if (mood === 'chew') ex = `<g fill="#ffcf6b" stroke="${INK}" stroke-width="1.2">${[[178, 92, 10], [22, 88, 8], [182, 124, 6]].map(([a, b, r]) => `<path d="${sparkle(a, b, r)}"/>`).join('')}</g>`;
  const inner = `${shadow(100, 210, 74, 7)}${o.top}${o.back}
    <clipPath id="b"><path d="${body}"/></clipPath>
    <path d="${body}" fill="${o.skin}"/>
    <g clip-path="url(#b)">${o.clothes}${mood === 'yuck' ? '<rect width="200" height="186" fill="#a6d98a" opacity=".35"/>' : ''}</g>
    <path d="${body}" fill="none" ${OL(3)}/>
    ${gloss(66, 92, 17, 8, -28)}${o.front}
    <g transform="${fx}">${face(mood, o)}</g>${ex}`;
  return svg(-100, -110, 200, 220, `<g transform="translate(-100 -110)">${inner}</g>`);
}

// Piezas sueltas de cada cliente, para animarlo (ver Customer.ts). Todas en unidades del dibujo (0..200, 0..220).
/** Cuerpo sin cara ni la parte de arriba. Caja completa; el pie del mochi está en y = 212. */
export function customerBodySvg(key: CustomerKey): string {
  const o = CUSTOMERS[key];
  const body = BLOB('idle');
  return svg(0, 0, 200, 220, `${o.back}<clipPath id="b"><path d="${body}"/></clipPath><path d="${body}" fill="${o.skin}"/><g clip-path="url(#b)">${o.clothes}</g><path d="${body}" fill="none" ${OL(3)}/>${gloss(66, 92, 17, 8, -28)}${o.front}`);
}
/** Lo de arriba (rizo o moño). Caja: x 56..144, y 16..80; se cuelga por abajo, en y = 76. */
export const TOP_BOX = { x: 56, y: 16, w: 88, h: 64, pivotY: 76 };
export function customerTopSvg(key: CustomerKey): string {
  return svg(TOP_BOX.x, TOP_BOX.y, TOP_BOX.w, TOP_BOX.h, CUSTOMERS[key].top);
}
/** Cara (un fotograma). Caja: x 44..168, y 84..196. */
export const FACE_BOX = { x: 44, y: 84, w: 124, h: 112 };
export function customerFaceSvg(key: CustomerKey, e: Expr): string {
  return svg(FACE_BOX.x, FACE_BOX.y, FACE_BOX.w, FACE_BOX.h, `<g transform="${FACE_T}">${face(e, CUSTOMERS[key])}</g>`);
}
/** Sombra en el suelo (se encoge cuando salta). */
export const customerShadowSvg = () => svg(0, 0, 160, 20, `<ellipse cx="80" cy="10" rx="76" ry="8" fill="${INK}" opacity=".16"/>`);
/** Posición de la boca dentro del dibujo del cliente (unidades del dibujo, desde el centro). */
export const MOUTH = { x: 0, y: 59 };
/** Punto del costado izquierdo donde termina su cinta (para sentarlo al final de ella). */
export const SEAT = { x: -64, y: 48 };
export const CUSTOMER_BOX = { w: 200, h: 220 };

// ---------------------------------------------------------------- Sushi

export type PieceKey = 'salmon' | 'atun' | 'tamago' | 'pepino' | 'toro';
const PIECES: Record<PieceKey, { rim: string; top: string }> = {
  salmon: { rim: '#ff8a7a', top: '#ffa070' },
  atun: { rim: '#7d9be6', top: '#e8505f' },
  tamago: { rim: '#f2c14e', top: '#ffd85a' },
  pepino: { rim: '#86c77f', top: '#86cf72' },
  toro: { rim: '#e0ad45', top: '#ffb6a6' },
};
/** Pieza de sushi con cara, en su plato de color. Caja: 0..100. */
export function pieceSvg(k: PieceKey): string {
  const P = PIECES[k];
  const ol = OL(2.6);
  const rice = 'M18 60 C16 46 30 42 50 42 C70 42 84 46 82 60 C82 72 70 76 50 76 C30 76 18 72 18 60Z';
  let top = '';
  if (k === 'pepino') {
    top = `<circle cx="50" cy="50" r="30" fill="#34503f" ${ol}/><circle cx="50" cy="50" r="23" fill="#fffaf0"/><circle cx="50" cy="47" r="10" fill="${P.top}" ${OL(2)}/><circle cx="50" cy="47" r="5" fill="#d6f2c4"/>`;
  } else if (k === 'tamago') {
    top = `<path d="${rice}" fill="#fffaf0" ${ol}/><rect x="12" y="28" width="76" height="30" rx="9" fill="${P.top}" ${ol}/><rect x="43" y="25" width="14" height="50" rx="3" fill="#34503f" ${OL(2)}/>`;
  } else {
    const slab = 'M12 52 C12 32 38 24 58 26 C80 28 92 36 90 50 C82 58 60 56 40 58 C26 60 12 60 12 52Z';
    top = `<path d="${rice}" fill="#fffaf0" ${ol}/><path d="${slab}" fill="${P.top}" ${ol}/>`;
    if (k !== 'atun') top += `<path d="M30 33 Q36 42 32 52 M46 29 Q52 40 48 54 M62 29 Q68 40 64 53 M77 34 Q81 42 79 50" stroke="#fff" stroke-width="3.2" fill="none" opacity=".85" stroke-linecap="round"/>`;
    if (k === 'toro') top += `<path d="${sparkle(80, 20, 10)}" fill="#ffd36a" ${OL(1.6)}/><path d="${sparkle(20, 28, 7)}" fill="#ffd36a" ${OL(1.2)}/>`;
  }
  const fy = k === 'pepino' ? 64 : 66;
  const fc = `<circle cx="40" cy="${fy}" r="2.8" fill="${INK}"/><circle cx="60" cy="${fy}" r="2.8" fill="${INK}"/><path d="M46 ${fy + 3} Q50 ${fy + 7} 54 ${fy + 3}" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="${fy + 4}" rx="4.5" ry="2.6" fill="#ff9fae" opacity=".8"/><ellipse cx="68" cy="${fy + 4}" rx="4.5" ry="2.6" fill="#ff9fae" opacity=".8"/>`;
  const glow = k === 'toro' ? `<ellipse cx="50" cy="72" rx="49" ry="22" fill="#ffd36a" opacity=".45"/>` : '';
  const plate = `${shadow(50, 86, 40, 5)}${glow}<ellipse cx="50" cy="74" rx="46" ry="17" fill="${P.rim}" ${ol}/><ellipse cx="50" cy="72" rx="36" ry="11" fill="#fffdf8"/>`;
  return svg(0, 0, 100, 100, `${plate}<g transform="translate(0 -6)">${top}${fc}${gloss(36, 34, 10, 4, -15, 0.34)}</g>`);
}

// ---------------------------------------------------------------- Piezas del tablero

/** Wasabi (antes, el barro): tarda un paso más. Un mochi verde enfurruñado. */
export const wasabiSvg = () =>
  svg(-40, -32, 80, 64, `${shadow(0, 26, 28, 5)}<path d="M-26 20 C-30 0 -18 -20 0 -24 C10 -30 14 -18 12 -14 C26 -10 30 8 26 20 C10 26 -10 26 -26 20Z" fill="#9bd36f" ${OL(2.8)}/>
    <path d="M-12 0 L-4 4 M12 0 L4 4" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><circle cx="-8" cy="7" r="2.6" fill="${INK}"/><circle cx="8" cy="7" r="2.6" fill="${INK}"/><path d="M-4 15 Q0 12 4 15" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${gloss(-12, -8, 6, 3)}`);
/** Tabla del itamae (antes, la seta): cambia salmón por atún y al revés. */
export const boardSvg = () =>
  svg(-44, -36, 88, 72, `${shadow(0, 28, 34, 5)}<rect x="-36" y="-6" width="72" height="34" rx="10" fill="#f0cfa0" ${OL(2.8)}/><path d="M-26 6 H24 M-26 16 H16" stroke="#d9a873" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-12 -26 L30 -8 L34 -16 L-4 -32 Z" fill="#e8eef2" ${OL(2.6)}/><rect x="-30" y="-36" width="20" height="11" rx="4" transform="rotate(24 -20 -30)" fill="#8a6a60" ${OL(2.4)}/>
    <path d="${sparkle(28, -26, 8)}" fill="#ffd36a" ${OL(1.6)}/>${gloss(-24, -2, 8, 3)}`);
/** Fūrin (antes, la campanilla): al sonar mueve un plato giratorio lejano. */
export const furinSvg = () =>
  svg(-36, -48, 72, 96, `<path d="M0 -46 V-26" stroke="${INK}" stroke-width="3"/><path d="M-24 8 Q-26 -28 0 -28 Q26 -28 24 8 Z" fill="#d8efff" ${OL(3)}/>
    <path d="M-16 -8 Q0 -16 16 -8" stroke="#7d9be6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-17" r="4" fill="#ff7a6b"/>${gloss(-12, -14, 5, 8, 0, 0.6)}
    <path d="M0 8 V24" stroke="${INK}" stroke-width="2.4"/><rect x="-10" y="24" width="20" height="20" rx="4" fill="#fffaf4" ${OL(2.6)}/><path d="M-4 30 H4 M-4 36 H4" stroke="#ff7a6b" stroke-width="2" stroke-linecap="round"/>`);
/** Campana de cristal (antes, la caja): guarda una pieza. La parte de atrás y la de delante van en dos texturas. */
export const clocheBackSvg = () => svg(-44, -48, 88, 96, `${shadow(0, 30, 36, 5)}<ellipse cx="0" cy="24" rx="36" ry="10" fill="#e6d3c2" ${OL(2.6)}/>`);
export const clocheFrontSvg = () =>
  svg(-44, -48, 88, 96, `<path d="M-32 24 C-34 -18 -14 -36 0 -36 C14 -36 34 -18 32 24" fill="#dff1ff" fill-opacity=".45" ${OL(3)}/><circle cy="-40" r="6" fill="#c9925a" ${OL(2.4)}/>
    <path d="M-20 10 C-22 -6 -15 -18 -5 -24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`);
/** Barreño de madera donde se friegan los platos que nadie ha pedido (antes, la cesta). */
const plateIn = (col: string) => `<ellipse cx="0" cy="0" rx="20" ry="6" fill="${col}" ${OL(2.2)}/><ellipse cx="0" cy="-1" rx="13" ry="3.2" fill="#fffdf8"/>`;
export const returnSvg = () =>
  svg(-48, -40, 96, 80, `${shadow(0, 34, 40)}<path d="M-40 -6 L-32 30 Q0 38 32 30 L40 -6Z" fill="#c9925a" ${OL(3)}/><path d="M-36 8 Q0 14 36 8 M-34 20 Q0 26 34 20" stroke="#a87443" stroke-width="2.4" fill="none"/>
    <ellipse cx="0" cy="-6" rx="40" ry="11" fill="#bfe6ff" ${OL(3)}/>
    <g transform="translate(-6 -12) rotate(-14)">${plateIn('#ff8a7a')}</g><g transform="translate(10 -16) rotate(10)">${plateIn('#7d9be6')}</g>
    ${([[-28, -10, 7], [-18, -16, 6], [24, -12, 8], [32, -18, 5], [16, -24, 5], [-8, -26, 4]] as const).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${OL(1.8)}/>${r > 5 ? `<circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.25}" fill="#dff1ff"/>` : ''}`).join('')}
    ${gloss(-22, 14, 4, 10, 0, 0.4)}`);

// ---------------------------------------------------------------- Noren (cortinas de la cocina)

const FIREWORKS = ([[-4, -4, '#ffd36a', 7], [5, 5, '#ff8fab', 5]] as const)
  .map(([x, y, col, r]) => `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<path d="M0 0 L${(Math.cos((i * Math.PI) / 4) * r).toFixed(1)} ${(Math.sin((i * Math.PI) / 4) * r).toFixed(1)}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`).join('')}<circle r="1.4" fill="#fff"/></g>`)
  .join('');

interface NorenArt {
  cloth: string;
  emblem: string;
}
const NOREN: Record<NorenId, NorenArt> = {
  clasico: { cloth: '#7b86c9', emblem: `<circle cx="0" cy="0" r="6" fill="none" stroke="#f3efe7" stroke-width="1.8"/>` },
  olas: { cloth: '#5fa8c8', emblem: `<path d="M-7 3 Q-4 -4 0 0 Q4 4 7 -3" fill="none" stroke="#f3efe7" stroke-width="1.8"/><path d="M-7 -2 Q-4 -9 0 -5" fill="none" stroke="#f3efe7" stroke-width="1.2"/>` },
  sakura: { cloth: '#ffacbd', emblem: petals('#fff2f5', '#c8452f') },
  bambu: { cloth: '#7dbb7a', emblem: `<path d="M-2 -8 V8 M3 -8 V8" stroke="#e7f2d8" stroke-width="2"/><path d="M-2 -1 H3" stroke="#e7f2d8" stroke-width="1.4"/><path d="M3 -4 Q8 -7 9 -2" fill="none" stroke="#e7f2d8" stroke-width="1.2"/>` },
  koi: { cloth: '#5d74c4', emblem: `<path d="M-8 2 Q-2 -6 6 0 Q-2 6 -8 2 Z" fill="#f08a5d" stroke="#f3efe7" stroke-width="1"/><path d="M6 0 L9 -3 L9 3 Z" fill="#f08a5d"/>` },
  momiji: { cloth: '#e07a5f', emblem: `<path d="M0 -8 L2 -3 L7 -5 L4 0 L8 3 L2 2 L0 8 L-2 2 L-8 3 L-4 0 L-7 -5 L-2 -3 Z" fill="#f2b23a"/>` },
  grulla: { cloth: '#fffaf4', emblem: `<path d="M-8 3 L0 -2 L8 3 L2 1 L0 6 L-2 1 Z" fill="#2b2522"/><circle cx="1" cy="-5" r="2" fill="#c8452f"/>` },
  luna: { cloth: '#4a4f8f', emblem: `<circle cx="0" cy="0" r="6" fill="#f6ecd2"/><circle cx="3" cy="-2" r="5.5" fill="#4a4f8f"/>` },
  nieve: { cloth: '#9ec3e6', emblem: `<path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>` },
  oro: { cloth: '#6e5148', emblem: `<circle cx="0" cy="0" r="7" fill="#d9a838"/><circle cx="0" cy="0" r="4" fill="none" stroke="#2b2522" stroke-width="1.2"/>` },
  girasol: { cloth: '#ffc46b', emblem: petals('#fff1c4', '#8a5a2c') },
  arcoiris: { cloth: '#fffaf4', emblem: ['#ff6b6b', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc'].map((c, i) => `<path d="M-8 4 A${8 - i * 1.4} ${8 - i * 1.4} 0 0 1 ${8 - i * 2.8} 4" transform="translate(${i * 1.4} 0)" fill="none" stroke="${c}" stroke-width="1.4"/>`).join('') },
  fuji: { cloth: '#7da7d6', emblem: `<path d="M-9 6 L-2 -6 L2 -6 L9 6 Z" fill="#e8eef4"/><path d="M-2 -6 L2 -6 L4 -2 L1 -3 L0 -1 L-1 -3 L-4 -2 Z" fill="#ffffff"/><circle cx="6" cy="-6" r="2.4" fill="#c8452f"/>` },
  // Noren de la tienda.
  fresa: { cloth: '#ffb3c6', emblem: `<path d="M0 -8 C8 -8 10 2 0 10 C-10 2 -8 -8 0 -8Z" fill="#ff6b6b" ${OL(1.6)}/><path d="M-5 -9 L0 -5 L5 -9" stroke="#5f9e5c" stroke-width="2.4" fill="none"/>` },
  nubes: { cloth: '#9ec3e6', emblem: `<path d="M-9 4 C-12 -2 -6 -6 -2 -3 C0 -9 8 -8 8 -2 C12 -2 12 4 8 4Z" fill="#fffaf4" ${OL(1.4)}/>` },
  onigiri: { cloth: '#8cc58a', emblem: `<path d="M0 -9 C4 -9 10 4 8 7 C6 9 -6 9 -8 7 C-10 4 -4 -9 0 -9Z" fill="#fffaf4" ${OL(1.4)}/><rect x="-5" y="2" width="10" height="7" fill="#34503f"/>` },
  rayas: { cloth: '#ff9a86', emblem: `<path d="M-9 -6 H9 M-9 0 H9 M-9 6 H9" stroke="#fffaf4" stroke-width="3" stroke-linecap="round"/>` },
  gatito: { cloth: '#d9cfc6', emblem: `<path d="M-8 -2 L-7 -10 L-2 -5 H2 L7 -10 L8 -2 C8 6 -8 6 -8 -2Z" fill="#fffaf4" ${OL(1.4)}/><circle cx="-3" cy="-1" r="1" fill="${INK}"/><circle cx="3" cy="-1" r="1" fill="${INK}"/>` },
  dragon: { cloth: '#5d74c4', emblem: `<path d="M-9 8 C-12 0 -4 -2 -2 2 C0 6 8 4 6 -2 C4 -8 -4 -8 -2 -12" stroke="#8cc58a" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="-2" cy="-12" r="3.4" fill="#8cc58a" ${OL(1.2)}/><path d="M-4 -15 L-6 -18 M0 -15 L1 -19" stroke="#ffd36a" stroke-width="1.4"/><circle cx="7" cy="8" r="2.4" fill="#ffd36a"/>` },
  fuegos: { cloth: '#4a4f8f', emblem: `${FIREWORKS}` },
  estrellas: { cloth: '#2f3463', emblem: `<circle cx="-4" cy="-4" r="5" fill="#fff1c4"/><circle cx="-2" cy="-6" r="4.4" fill="#2f3463"/><path d="${sparkle(5, -6, 2.6)}" fill="#ffd36a"/><path d="${sparkle(6, 4, 3)}" fill="#ffd36a"/><path d="${sparkle(-5, 7, 2.2)}" fill="#ffd36a"/>` },
  carpa: { cloth: '#7fc4ad', emblem: `<g transform="rotate(-20)"><path d="M-9 0 C-5 -7 5 -7 8 0 C5 7 -5 7 -9 0Z" fill="#ffd36a" ${OL(1.3)}/><path d="M8 0 L13 -5 L13 5Z" fill="#ffd36a" ${OL(1.2)}/><circle cx="-5" cy="-1.5" r="1" fill="${INK}"/><path d="M-1 -4 Q1 0 -1 4 M3 -4 Q5 0 3 4" stroke="#f2b23a" stroke-width="1"/></g><path d="M-8 8 Q-4 6 0 8" stroke="#fffaf4" stroke-width="1.4" fill="none"/>` },
};
function petals(fill: string, center: string) {
  let s = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    s += `<circle cx="${(Math.cos(a) * 4).toFixed(2)}" cy="${(Math.sin(a) * 4).toFixed(2)}" r="3.4" fill="${fill}"/>`;
  }
  return s + `<circle r="2" fill="${center}"/>`;
}
export const NOREN_ART_IDS = Object.keys(NOREN);
export function norenSvg(id: NorenId): string {
  const n = NOREN[id] ?? NOREN.clasico;
  return svg(-28, -26, 56, 52, `<ellipse cx="0" cy="23" rx="22" ry="3" fill="${INK}" opacity=".13"/>
    <rect x="-27" y="-24" width="54" height="6" rx="3" fill="#c9925a" ${OL(1.6)}/>
    <path d="M-24 -18 H-1.5 V17 Q-12.5 22 -24 17Z" fill="${n.cloth}" ${OL(1.7)}/><path d="M1.5 -18 H24 V17 Q12.5 22 1.5 17Z" fill="${n.cloth}" ${OL(1.7)}/>
    <g transform="translate(-12.75 -1)">${n.emblem}</g><g transform="translate(12.75 -1)">${n.emblem}</g>
    ${gloss(-18, -12, 3, 1.5, 0, 0.35)}${gloss(7, -12, 3, 1.5, 0, 0.35)}`);
}

// ---------------------------------------------------------------- Iconos de la interfaz (caja de 96 × 96)

export type IconKey = 'pista' | 'reiniciar' | 'velocidad' | 'lento' | 'atras' | 'adelante' | 'ajustes' | 'gota' | 'hoja' | 'llama' | 'candado' | 'mano' | 'flecha';
const ICONS: Record<IconKey, string> = {
  pista: `<path d="M0 -24 C-17 -24 -24 -11 -24 -3 C-24 7 -14 13 -12 22 H12 C14 13 24 7 24 -3 C24 -11 17 -24 0 -24Z" fill="#ffe27a" ${OL(4)}/><rect x="-10" y="22" width="20" height="10" rx="3" fill="#cdbfb6" ${OL(3.4)}/><path d="M-7 -7 Q0 -14 7 -7" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  reiniciar: `<path d="M20 -10 A22 22 0 1 0 20 13" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M24 -28 L24 -7 L3 -10Z" fill="${INK}" ${OL(3)}/>`,
  velocidad: `<path d="M-24 -19 L-4 0 L-24 19 M0 -19 L20 0 L0 19" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  lento: `<path d="M-8 -19 L12 0 L-8 19" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  atras: `<path d="M8 -20 L-12 0 L8 20" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  adelante: `<path d="M-8 -20 L12 0 L-8 20" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  ajustes: `<circle r="13" fill="#fffaf4" stroke="${INK}" stroke-width="6.5"/>${[0, 60, 120, 180, 240, 300].map((a) => `<rect x="-6" y="-29" width="12" height="13" rx="3.5" fill="${INK}" transform="rotate(${a})"/>`).join('')}`,
  gota: `<path d="M0 -36 C-15 -12 -28 2 -28 16 A28 28 0 0 0 28 16 C28 2 15 -12 0 -36Z" fill="#8fd0f0" ${OL(4.5)}/><path d="M-13 13 Q-13 0 -5 -8" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round"/>`,
  hoja: `<path d="M-30 24 C-34 -14 0 -34 34 -30 C34 8 10 34 -30 24Z" fill="#8cc58a" ${OL(4.5)}/><path d="M-26 20 Q4 0 26 -20" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>${gloss(-6, -14, 8, 4, -30, 0.5)}`,
  llama: `<path d="M0 -38 C10 -20 30 -12 26 12 C24 30 10 38 0 38 C-14 38 -28 28 -26 8 C-24 -8 -12 -10 -10 -24 C-4 -18 -2 -12 0 -38Z" fill="#ff8a5c" ${OL(4.5)}/><path d="M0 2 C6 10 12 16 10 24 C8 32 -8 32 -10 24 C-12 14 -4 12 0 2Z" fill="#ffe066"/>`,
  candado: `<path d="M-16 -6 V-16 A16 16 0 0 1 16 -16 V-6" fill="none" stroke="${INK}" stroke-width="7"/><rect x="-26" y="-8" width="52" height="40" rx="11" fill="#d9cfc6" ${OL(4.5)}/><circle cy="9" r="5" fill="${INK}"/><rect x="-2.5" y="10" width="5" height="10" rx="2" fill="${INK}"/>`,
  mano: `<path d="M-6 -36 C-6 -42 6 -42 6 -36 V-6 C10 -10 20 -8 20 -2 C24 -6 32 -2 32 4 V16 C32 30 22 40 8 40 H0 C-12 40 -20 32 -24 22 L-32 6 C-34 0 -26 -4 -22 0 L-6 14Z" fill="#fff1e4" ${OL(4.2)}/><path d="M6 -6 V8 M20 -2 V10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  flecha: `<path d="M-26 -11 H0 V-26 L28 0 L0 26 V11 H-26Z" fill="#fff" ${OL(5)}/>`,
};
export const ICON_KEYS = Object.keys(ICONS) as IconKey[];
export const iconSvg = (k: IconKey) => svg(-48, -48, 96, 96, ICONS[k]);

/** Estrella de la mesa, con cara (encendida) o apagada. Caja de 128 × 128. */
export function starSvg(on: boolean): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 27 : 56;
    d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1);
  }
  const body = `<path d="${d}Z" fill="${on ? '#ffd36a' : '#efe2d6'}" ${OL(5)}/>`;
  const fc = on
    ? `<circle cx="-11" cy="4" r="4.5" fill="${INK}"/><circle cx="11" cy="4" r="4.5" fill="${INK}"/><path d="M-6 13 Q0 18 6 13" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse cx="-21" cy="13" rx="6" ry="3.5" fill="#ff9fae"/><ellipse cx="21" cy="13" rx="6" ry="3.5" fill="#ff9fae"/>${gloss(-14, -18, 8, 4)}`
    : '';
  return svg(-64, -64, 128, 128, body + fc);
}

// ---------------------------------------------------------------- Fondos de los restaurantes (1280 × 720)

export type WorldKey = 'mercado' | 'barrio' | 'jardin' | 'noche' | 'nieve';

interface Scenery {
  wall: string;
  wave: string;
  beam: string;
  counter: string;
  counterEdge: string;
  extra: string;
  /** Farolillo colgado (color y si brilla). En el menú va en medio a la derecha; en la partida, en la esquina. */
  lamp?: [string, boolean];
}
function lantern(x: number, y: number, s: number, color: string, glow = false) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${glow ? `<circle r="50" fill="${color}" opacity=".14"/>` : ''}<path d="M0 -52 V-34" stroke="${INK}" stroke-width="3"/><rect x="-14" y="-36" width="28" height="8" rx="3" fill="${INK}"/>
    <ellipse rx="30" ry="34" fill="${color}" ${OL(3)}/><path d="M-27 -10 H27 M-29 6 H29 M-23 -22 H23 M-23 22 H23" stroke="${INK}" stroke-width="1.6" opacity=".25"/><rect x="-14" y="30" width="28" height="8" rx="3" fill="${INK}"/>${gloss(-12, -14, 7, 11, 0)}</g>`;
}
function flaps(color: string, alt: string, n = 8) {
  const w = 1280 / n;
  return Array.from({ length: n }, (_, i) => `<path d="M${i * w + 4} 0 H${i * w + w - 4} V44 Q${i * w + w / 2} 56 ${i * w + 4} 44Z" fill="${i % 2 ? alt : color}" ${OL(3)}/><circle cx="${i * w + w / 2}" cy="24" r="11" fill="#fffaf4" opacity=".85"/>`).join('');
}
const SCENERY: Record<WorldKey, Scenery> = {
  mercado: {
    wall: '#fff4e8', wave: '#f5dcc8', beam: '#c99a6b', counter: '#f0cfa8', counterEdge: '#d9a873',
    extra: `${flaps('#7b86c9', '#8a94d2')}`,
    lamp: ['#ff9a86', false],
  },
  barrio: {
    wall: '#ffefe2', wave: '#f9d6c2', beam: '#b5835e', counter: '#efc79e', counterEdge: '#cf9a6a',
    extra: `${flaps('#ff9a86', '#ffb09f')}`,
    lamp: ['#ff7a6b', true],
  },
  jardin: {
    wall: '#f1f8ea', wave: '#d9ecd0', beam: '#a7895f', counter: '#e8d4a8', counterEdge: '#c9a874',
    extra: `${flaps('#8cc58a', '#a1d29a')}${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${30 + i * 205} ${74 + (i % 2) * 14}) rotate(${i * 37})"><path d="M0 -12 L3 -4 L11 -6 L6 1 L12 6 L3 5 L0 12 L-3 5 L-12 6 L-6 1 L-11 -6 L-3 -4Z" fill="${['#ff9a6b', '#ffc46b', '#ff8a7a'][i % 3]}" ${OL(1.6)}/></g>`).join('')}`,
  },
  noche: {
    wall: '#2f3463', wave: '#3a4074', beam: '#1f2347', counter: '#8a6a60', counterEdge: '#6e5148',
    extra: `${flaps('#4a4f8f', '#555ba0')}<g fill="#fff6c8">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 197) % 1280}" cy="${90 + ((i * 113) % 470)}" r="${1.5 + (i % 3)}" opacity="${0.4 + (i % 3) * 0.2}"/>`).join('')}</g><circle cx="1180" cy="120" r="26" fill="#fff1c4" ${OL(3)}/>`,
    lamp: ['#ffb36b', true],
  },
  nieve: {
    wall: '#eef6fb', wave: '#d6e7f2', beam: '#8aa0b4', counter: '#e9ddc8', counterEdge: '#c9b79a',
    extra: `${flaps('#9ec3e6', '#b2d0ec')}<g fill="#ffffff" ${OL(1.4)}>${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 151) % 1280}" cy="${80 + ((i * 89) % 500)}" r="${3 + (i % 3) * 1.5}"/>`).join('')}</g>`,
  },
};

/** Colores de las cortinas de arriba de cada restaurante. */
const FLAPS: Record<WorldKey, [string, string]> = {
  mercado: ['#7b86c9', '#8a94d2'],
  barrio: ['#ff9a86', '#ffb09f'],
  jardin: ['#8cc58a', '#a1d29a'],
  noche: ['#4a4f8f', '#555ba0'],
  nieve: ['#9ec3e6', '#b2d0ec'],
};

/**
 * Trozo del fondo que se repite a los lados del juego cuando la pantalla del móvil es más
 * alargada que el juego: pared, cortinas y barra, sin los adornos. 1120 de ancho, que encaja
 * con el dibujo de la pared (cada 56) y con las cortinas (cada 160).
 */
export function backgroundTileSvg(key: WorldKey): string {
  const s = SCENERY[key];
  const [c1, c2] = FLAPS[key];
  const flapsRow = Array.from({ length: 7 }, (_, i) => `<path d="M${i * 160 + 4} 0 H${i * 160 + 156} V44 Q${i * 160 + 80} 56 ${i * 160 + 4} 44Z" fill="${i % 2 ? c2 : c1}" ${OL(3)}/><circle cx="${i * 160 + 80}" cy="24" r="11" fill="#fffaf4" opacity=".85"/>`).join('');
  const body = `<defs><pattern id="w" width="56" height="28" patternUnits="userSpaceOnUse"><path d="M0 28 A28 28 0 0 1 56 28 M10 28 A18 18 0 0 1 46 28 M20 28 A8 8 0 0 1 36 28" fill="none" stroke="${s.wave}" stroke-width="2.4"/></pattern></defs>
    <rect width="1120" height="720" fill="${s.wall}"/><rect width="1120" height="720" fill="url(#w)"/>${flapsRow}
    <rect x="0" y="640" width="1120" height="80" fill="${s.counter}"/><rect x="0" y="634" width="1120" height="12" fill="${s.counterEdge}"/><path d="M0 634 H1120" stroke="${INK}" stroke-width="3"/>
    ${[0, 1, 2].map((i) => `<path d="M0 ${664 + i * 20} Q560 ${656 + i * 20} 1120 ${668 + i * 20}" stroke="${s.counterEdge}" stroke-width="2" fill="none" opacity=".6"/>`).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 720" width="1120" height="720">${body}</svg>`;
}
/** Solo el dibujo de la pared (56 × 28), para rellenar por arriba en pantallas más altas. */
export function wallTileSvg(key: WorldKey): string {
  const s = SCENERY[key];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 28" width="56" height="28"><rect width="56" height="28" fill="${s.wall}"/><path d="M0 28 A28 28 0 0 1 56 28 M10 28 A18 18 0 0 1 46 28 M20 28 A8 8 0 0 1 36 28" fill="none" stroke="${s.wave}" stroke-width="2.4"/></svg>`;
}
/** Color de la pared y de la barra (para rellenar arriba y abajo en pantallas más altas). */
export function backgroundColors(key: WorldKey) {
  return { wall: SCENERY[key].wall, counter: SCENERY[key].counter };
}

/** Color del farolillo de cada restaurante (en los que no tienen, uno rosa). */
export const lampOf = (key: WorldKey): [string, boolean] => SCENERY[key].lamp ?? ['#ffb3c6', false];
/** Farolillo suelto (caja de 80 × 120), para colgarlo en la esquina de la partida. */
export const lanternSvg = (color: string, glow: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -60 80 120" width="80" height="120">${lantern(0, 4, 1, color, glow)}</svg>`;

/** Fondo de un restaurante. `game`: sin el farolillo del medio (en la partida estorba). */
export function backgroundSvg(key: WorldKey, game = false): string {
  const s = SCENERY[key];
  const lamp = !game && s.lamp ? lantern(1235, 300, 0.88, s.lamp[0], s.lamp[1]) : '';
  const body = `<defs><pattern id="w" width="56" height="28" patternUnits="userSpaceOnUse"><path d="M0 28 A28 28 0 0 1 56 28 M10 28 A18 18 0 0 1 46 28 M20 28 A8 8 0 0 1 36 28" fill="none" stroke="${s.wave}" stroke-width="2.4"/></pattern></defs>
    <rect width="1280" height="720" fill="${s.wall}"/><rect width="1280" height="720" fill="url(#w)"/>
    ${s.extra}${lamp}
    <rect x="0" y="640" width="1280" height="80" fill="${s.counter}"/><rect x="0" y="634" width="1280" height="12" fill="${s.counterEdge}"/><path d="M0 634 H1280" stroke="${INK}" stroke-width="3"/>
    ${[0, 1, 2].map((i) => `<path d="M0 ${664 + i * 20} Q640 ${656 + i * 20} 1280 ${668 + i * 20}" stroke="${s.counterEdge}" stroke-width="2" fill="none" opacity=".6"/>`).join('')}`;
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

// ---------------------------------------------------------------- Tienda: complementos de los clientes
// Se dibujan en las mismas unidades que el cliente (0..200, 0..220). `box` es el trozo que ocupan
// (para cargar una textura pequeña) y `back` lo que va detrás del cuerpo (las alas).

const FLOWER = (x: number, y: number, col: string, r = 5) =>
  `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * r).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * r).toFixed(1)}" r="${r}" fill="${col}" ${OL(1.6)}/>`).join('')}<circle r="${r * 0.6}" fill="#ffcf6b"/></g>`;

export interface AccessoryArt {
  box: [number, number, number, number];
  front: string;
  back?: string;
}
export const ACCESSORIES: Record<string, AccessoryArt> = {
  gorro: { box: [40, 14, 120, 80], front: `<path d="M64 78 C48 72 50 46 70 46 C70 26 94 20 104 32 C116 18 142 28 136 46 C154 48 152 72 136 78Z" fill="#fff" ${OL(3)}/><rect x="62" y="66" width="76" height="18" rx="7" fill="#fff" ${OL(3)}/><path d="M88 50 Q92 60 88 66 M112 48 Q116 58 112 66" stroke="${INK}" stroke-width="2" fill="none" opacity=".35"/>` },
  lazo: { box: [98, 48, 74, 54], front: `<g transform="translate(136 74) rotate(18)"><path d="M0 0 C-10 -16 -30 -14 -28 2 C-26 16 -10 12 0 0Z M0 0 C10 -16 30 -14 28 2 C26 16 10 12 0 0Z" fill="#ff8fab" ${OL(2.6)}/><circle r="6" fill="#ff6b8a" ${OL(2.4)}/><path d="M-20 -2 Q-14 -6 -8 -2 M8 -2 Q14 -6 20 -2" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>` },
  gafas: { box: [56, 120, 88, 38], front: `<g transform="${FACE_T}"><rect x="64" y="90" width="32" height="22" rx="10" fill="#3b2c2a" ${OL(2.6)}/><rect x="104" y="90" width="32" height="22" rx="10" fill="#3b2c2a" ${OL(2.6)}/><path d="M96 98 Q100 94 104 98" stroke="${INK}" stroke-width="3" fill="none"/><path d="M70 96 L78 96 M110 96 L118 96" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>` },
  bufanda: { box: [22, 166, 156, 54], front: `<path d="M30 174 Q100 192 170 174 L172 194 Q100 212 28 194Z" fill="#ff7a6b" ${OL(3)}/><path d="M60 184 L60 202 M100 190 L100 208 M140 184 L140 202" stroke="#fff" stroke-width="5" opacity=".75"/><path d="M134 188 L144 218 L160 214 L152 186Z" fill="#ff7a6b" ${OL(2.6)}/>` },
  flores: { box: [48, 50, 104, 46], front: [[62, 84], [76, 70], [92, 63], [108, 63], [124, 70], [138, 84]].map(([x, y], i) => FLOWER(x, y, ['#ffb3c6', '#fff1a8', '#c7e6ff'][i % 3])).join('') },
  hachimaki: { box: [38, 74, 144, 50], front: `<path d="M46 92 Q100 76 154 92 L156 106 Q100 90 44 106Z" fill="#fffaf4" ${OL(2.6)}/><circle cx="100" cy="90" r="6" fill="#ff6b6b"/><path d="M154 96 L176 88 L172 104Z M156 100 L174 112 L164 118Z" fill="#fffaf4" ${OL(2.2)}/>` },
  gato: { box: [46, 42, 108, 56], front: `<path d="M54 92 L62 50 L88 70Z" fill="#fff1e4" ${OL(3)}/><path d="M146 92 L138 50 L112 70Z" fill="#fff1e4" ${OL(3)}/><path d="M62 82 L66 60 L80 72Z M138 82 L134 60 L120 72Z" fill="#ffb3c6"/>` },
  paja: { box: [24, 26, 152, 62], front: `<ellipse cx="100" cy="68" rx="72" ry="15" fill="#f2d08a" ${OL(3)}/><path d="M64 66 C64 30 136 30 136 66Z" fill="#f2d08a" ${OL(3)}/><path d="M66 58 Q100 66 134 58 L134 66 Q100 74 66 66Z" fill="#ff6b6b"/><path d="M50 70 Q100 80 150 70" stroke="#d9b066" stroke-width="2" fill="none"/>` },
  gorra: { box: [54, 36, 122, 56], front: `<path d="M60 78 C58 42 142 42 140 78Z" fill="#7d9be6" ${OL(3)}/><path d="M112 74 Q150 68 172 80 Q142 88 112 80Z" fill="#6a86d4" ${OL(2.8)}/><circle cx="100" cy="46" r="5" fill="#7d9be6" ${OL(2.4)}/><path d="M82 52 Q86 64 84 76 M118 52 Q114 64 116 76" stroke="${INK}" stroke-width="2" fill="none" opacity=".3"/>` },
  conejo: { box: [54, 6, 92, 84], front: `<path d="M78 72 C64 30 70 10 82 12 C94 14 94 40 90 70Z" fill="#fffaf4" ${OL(3)}/><path d="M80 62 C74 36 76 22 82 22 C88 24 88 42 86 60Z" fill="#ffc2d1"/><path d="M122 72 C136 30 130 10 118 12 C106 14 106 40 110 70Z" fill="#fffaf4" ${OL(3)}/><path d="M120 62 C126 36 124 22 118 22 C112 24 112 42 114 60Z" fill="#ffc2d1"/><path d="M60 84 Q100 58 140 84" stroke="#ff8fab" stroke-width="6" fill="none" stroke-linecap="round"/>` },
  pajarita: { box: [70, 166, 60, 38], front: `<path d="M100 184 L76 172 L78 198Z M100 184 L124 172 L122 198Z" fill="#7d9be6" ${OL(2.8)}/><circle cx="100" cy="184" r="6" fill="#5d74c4" ${OL(2.4)}/><circle cx="86" cy="180" r="2" fill="#fff"/><circle cx="114" cy="190" r="2" fill="#fff"/>` },
  boina: { box: [44, 32, 110, 58], front: `<path d="M56 80 C46 58 78 44 106 46 C138 48 156 62 146 78 Q100 90 56 80Z" fill="#ff7a6b" ${OL(3)}/><path d="M102 46 L104 36" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${gloss(78, 60, 12, 4)}` },
  auriculares: { box: [26, 40, 148, 96], front: `<path d="M46 112 C38 44 162 44 154 112" stroke="#8a6a60" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="30" y="96" width="24" height="36" rx="10" fill="#ff7a6b" ${OL(3)}/><rect x="146" y="96" width="24" height="36" rx="10" fill="#ff7a6b" ${OL(3)}/>` },
  pompon: { box: [48, 26, 104, 70], front: `<path d="M56 86 C52 44 148 44 144 86Z" fill="#8cc58a" ${OL(3)}/><rect x="52" y="76" width="96" height="16" rx="8" fill="#7ab378" ${OL(2.8)}/>${[64, 76, 88, 100, 112, 124, 136].map((x) => `<path d="M${x} 78 V90" stroke="${INK}" stroke-width="1.6" opacity=".3"/>`).join('')}<circle cx="100" cy="42" r="12" fill="#fffaf4" ${OL(2.8)}/>` },
  corona: { box: [52, 26, 96, 62], front: `<path d="M62 82 L58 44 L80 62 L100 34 L120 62 L142 44 L138 82Z" fill="#ffd36a" ${OL(3)}/><rect x="60" y="72" width="80" height="12" rx="5" fill="#f2b23a" ${OL(2.6)}/><circle cx="80" cy="78" r="4" fill="#ff5a6e"/><circle cx="100" cy="78" r="4.5" fill="#7d9be6"/><circle cx="120" cy="78" r="4" fill="#8cc58a"/>${[[58, 44], [100, 34], [142, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff1a8" ${OL(2)}/>`).join('')}${gloss(78, 58, 6, 3)}` },
  aureola: { box: [54, 14, 92, 40], front: `<ellipse cx="100" cy="40" rx="38" ry="10" fill="none" stroke="#fff1a8" stroke-width="16" opacity=".6"/><ellipse cx="100" cy="40" rx="36" ry="9" fill="none" stroke="#ffd36a" stroke-width="7"/><ellipse cx="100" cy="40" rx="36" ry="9" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".5"/>${[[62, 26, 5], [140, 28, 5], [100, 20, 4]].map(([x, y, r]) => `<path d="${sparkle(x, y, r)}" fill="#ffd36a"/>`).join('')}` },
  alas: {
    box: [0, 80, 200, 116],
    front: '',
    back: [1, -1].map((sx) => `<g transform="translate(100 0) scale(${sx} 1) translate(-100 0)"><ellipse cx="30" cy="118" rx="30" ry="26" transform="rotate(-25 30 118)" fill="#c7b3ff" ${OL(3)}/><ellipse cx="34" cy="164" rx="22" ry="17" transform="rotate(20 34 164)" fill="#ffc2e0" ${OL(3)}/><circle cx="24" cy="112" r="6" fill="#fffaf4" opacity=".8"/><circle cx="30" cy="164" r="5" fill="#fffaf4" opacity=".8"/></g>`).join(''),
  },
  kimono: { box: [22, 166, 156, 54], front: `<path d="M30 206 C26 192 25 182 27 172 Q100 188 173 172 C175 182 174 192 170 206 C136 216 64 216 30 206Z" fill="#ff8fab" ${OL(3)}/>${[[50, 188], [80, 200], [124, 198], [152, 186]].map(([x, y]) => FLOWER(x, y, '#fffaf4', 3)).join('')}<path d="M76 176 L100 198 L124 176" stroke="#fffaf4" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M28 196 Q100 210 172 196 L171 206 Q100 220 29 206Z" fill="#ffd36a" ${OL(2.6)}/>` },
  mago: { box: [40, 0, 120, 86], front: `<ellipse cx="100" cy="72" rx="58" ry="12" fill="#5d74c4" ${OL(3)}/><path d="M70 70 C80 40 96 18 112 4 C114 30 126 52 132 70Z" fill="#5d74c4" ${OL(3)}/><path d="M72 64 Q102 72 130 64" stroke="#ffd36a" stroke-width="5" fill="none"/>${[[96, 40, 6], [112, 26, 5], [114, 52, 4]].map(([x, y, r]) => `<path d="${sparkle(x, y, r)}" fill="#ffd36a"/>`).join('')}` },
  kabuto: { box: [30, 6, 140, 112], front: `<path d="M84 60 C72 34 66 18 72 10 C84 20 92 40 98 56Z" fill="#ffd36a" ${OL(2.6)}/><path d="M116 60 C128 34 134 18 128 10 C116 20 108 40 102 56Z" fill="#ffd36a" ${OL(2.6)}/><path d="M52 92 C50 50 150 50 148 92Z" fill="#8a6a60" ${OL(3)}/><path d="M50 88 L34 114 L60 102Z M150 88 L166 114 L140 102Z" fill="#6e5148" ${OL(2.6)}/><circle cx="100" cy="64" r="8" fill="#ff5a6e" ${OL(2.4)}/><path d="M60 84 Q100 74 140 84" stroke="#ffd36a" stroke-width="3" fill="none"/>${gloss(76, 66, 10, 4)}` },
  nigiri: { box: [56, 20, 88, 60], front: `<g transform="translate(100 52)"><path d="M-34 6 C-36 -8 -20 -12 0 -12 C20 -12 36 -8 34 6 C34 16 20 20 0 20 C-20 20 -34 16 -34 6Z" fill="#fffaf0" ${OL(3)}/><path d="M-40 -2 C-40 -22 -12 -30 6 -28 C28 -26 42 -18 40 -4 C30 4 10 2 -10 4 C-26 6 -40 6 -40 -2Z" fill="#ffa070" ${OL(3)}/><path d="M-22 -22 Q-16 -14 -20 -4 M-4 -26 Q2 -16 -2 -2 M14 -24 Q20 -14 16 -2" stroke="#fff" stroke-width="3.6" fill="none" opacity=".85" stroke-linecap="round"/><circle cx="-10" cy="10" r="2.6" fill="${INK}"/><circle cx="10" cy="10" r="2.6" fill="${INK}"/><path d="M-4 13 Q0 17 4 13" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>` },
  kitsune: { box: [112, 46, 62, 70], front: `<g transform="translate(142 84) rotate(22)"><path d="M-20 -6 L-17 -32 L-6 -15 L6 -15 L17 -32 L20 -6 C20 12 8 24 0 26 C-8 24 -20 12 -20 -6Z" fill="#fffaf4" ${OL(2.8)}/><path d="M-14 -24 L-10 -16 M14 -24 L10 -16" stroke="#ff5a6e" stroke-width="3" stroke-linecap="round"/><path d="M-13 0 Q-7 -5 -3 0 M3 0 Q7 -5 13 0" stroke="#ff5a6e" stroke-width="3" fill="none" stroke-linecap="round"/><circle cy="14" r="3" fill="${INK}"/><path d="M-4 -10 Q0 -14 4 -10" stroke="#ff5a6e" stroke-width="2.4" fill="none"/></g>` },
};
/** Trozo del complemento (por delante o por detrás del cuerpo), recortado a su caja. */
export function accessorySvg(id: string, part: 'front' | 'back'): string {
  const a = ACCESSORIES[id];
  const [x, y, w, h] = a.box;
  return svg(x, y, w, h, part === 'front' ? a.front : (a.back ?? ''));
}
/** Miniatura para la tienda: Tanaka con el complemento puesto. */
export function accessoryThumbSvg(id: string): string {
  const a = ACCESSORIES[id];
  const base = customerSvg('tanaka', 'idle').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return svg(-100, -110, 200, 220, `<g transform="translate(-100 -110)">${a.back ?? ''}</g>${base}<g transform="translate(-100 -110)">${a.front}</g>`);
}

// ---------------------------------------------------------------- Tienda: decoración (caja de 100 × 100)

const beltSwatch = (main: string, track: string, chev: string) =>
  `<rect x="8" y="34" width="84" height="34" rx="17" fill="${INK}"/><rect x="11" y="37" width="78" height="28" rx="14" fill="${main}"/><rect x="11" y="46" width="78" height="10" fill="${track}"/>${[28, 50, 72].map((x) => `<path d="M${x - 4} 44 L${x + 4} 51 L${x - 4} 58" stroke="${chev}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`;
const sh = (cx: number, cy: number, rx: number) => shadow(cx, cy, rx, 4);
const DECOR: Record<string, string> = {
  neko: `${sh(50, 92, 32)}<path d="M24 90 C18 50 28 30 50 30 C72 30 82 50 76 90Z" fill="#fffaf4" ${OL(3)}/><path d="M28 40 L32 18 L46 32Z M72 40 L68 18 L54 32Z" fill="#fffaf4" ${OL(3)}/><path d="M32 34 L34 24 L40 31Z M68 34 L66 24 L60 31Z" fill="#ffb3c6"/><circle cx="40" cy="50" r="3" fill="${INK}"/><circle cx="60" cy="50" r="3" fill="${INK}"/><path d="M46 58 Q50 62 54 58" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M74 66 C84 56 86 40 80 34 C76 30 70 36 72 44" fill="#fffaf4" ${OL(3)}/><rect x="30" y="64" width="40" height="8" rx="4" fill="#ff6b6b" ${OL(2)}/><circle cx="50" cy="78" r="8" fill="#ffd36a" ${OL(2.4)}/>`,
  bonsai: `${sh(50, 92, 30)}<path d="M26 72 H74 L68 92 H32Z" fill="#c97b5d" ${OL(3)}/><path d="M50 72 C48 60 54 52 46 44" stroke="#8a6a60" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="34" cy="40" r="16" fill="#8cc58a" ${OL(3)}/><circle cx="60" cy="32" r="19" fill="#9bd36f" ${OL(3)}/><circle cx="72" cy="50" r="12" fill="#8cc58a" ${OL(3)}/>${gloss(54, 24, 7, 3)}`,
  farolillos: `<path d="M4 20 Q50 40 96 20" stroke="${INK}" stroke-width="2.4" fill="none"/>${([[20, 30, '#ff9a86'], [50, 36, '#ffd36a'], [80, 30, '#8fd0f0']] as const).map(([x, y, col]) => `<g transform="translate(${x} ${y + 18})"><rect x="-6" y="-20" width="12" height="5" rx="2" fill="${INK}"/><ellipse rx="13" ry="16" fill="${col}" ${OL(2.6)}/><path d="M-12 -4 H12 M-12 5 H12" stroke="${INK}" stroke-width="1.4" opacity=".3"/></g>`).join('')}`,
  suculenta: `${sh(50, 92, 24)}<path d="M30 66 H70 L66 90 H34Z" fill="#f2c14e" ${OL(3)}/>${[[-30, 14], [30, 14], [-60, 10], [60, 10], [0, 18]].map(([a, l]) => { const x = 50 + Math.sin((a * Math.PI) / 180) * l * 0.7; const y = 58 - Math.cos((a * Math.PI) / 180) * l * 0.7; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="${l}" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#9bd3a6" ${OL(2.4)}/>`; }).join('')}`,
  te: `${sh(50, 92, 28)}<path d="M24 52 H76 C76 76 64 88 50 88 C36 88 24 76 24 52Z" fill="#fffaf4" ${OL(3)}/><ellipse cx="50" cy="52" rx="26" ry="6" fill="#9bd36f" ${OL(2.6)}/><path d="M38 64 Q50 70 62 64" stroke="#7d9be6" stroke-width="3" fill="none"/><path d="M40 40 Q34 32 40 24 M52 40 Q46 30 52 20 M64 40 Q58 32 64 24" stroke="${INK}" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/>`,
  abanico: `<rect x="46" y="58" width="8" height="34" rx="4" fill="#c9925a" ${OL(2.4)}/><circle cx="50" cy="42" r="30" fill="#fffaf4" ${OL(3)}/><circle cx="50" cy="42" r="22" fill="#ff9fb4"/><path d="M28 42 H72 M50 20 V64 M34 26 L66 58 M66 26 L34 58" stroke="#fffaf4" stroke-width="1.8" opacity=".7"/><circle cx="50" cy="42" r="7" fill="#fffaf4" ${OL(2)}/>`,
  pecera: `${sh(50, 94, 34)}<path d="M18 36 C6 56 14 88 50 92 C86 88 94 56 82 36Z" fill="#cde9ff" fill-opacity=".85" ${OL(3)}/><path d="M16 52 C30 46 70 58 84 50 C88 70 80 88 50 90 C20 88 12 70 16 52Z" fill="#8fd0f0" opacity=".7"/><ellipse cx="50" cy="34" rx="33" ry="6" fill="#fff" fill-opacity=".6" ${OL(2.6)}/><g transform="translate(46 70) rotate(-12)"><path d="M-14 0 C-8 -9 8 -9 12 0 C8 9 -8 9 -14 0Z" fill="#ff8a5c" ${OL(2)}/><path d="M12 0 L22 -7 L22 7Z" fill="#ff8a5c" ${OL(2)}/><circle cx="-7" cy="-2" r="1.6" fill="${INK}"/><circle cx="2" cy="-3" r="3" fill="#fffaf4"/></g><path d="M64 60 Q70 54 66 48" stroke="#fff" stroke-width="2" fill="none"/>${gloss(28, 54, 4, 12, 0, 0.8)}`,
  cerezo: `${sh(50, 94, 28)}<path d="M32 76 H68 L64 92 H36Z" fill="#7b86c9" ${OL(3)}/><path d="M50 76 C50 62 44 52 36 44 M50 66 C56 56 64 50 70 40" stroke="#8a6a60" stroke-width="6" fill="none" stroke-linecap="round"/>${[[30, 36, 16], [52, 26, 18], [72, 34, 15], [44, 46, 12], [64, 48, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc2d1" ${OL(2.6)}/>`).join('')}${[[26, 30], [50, 20], [70, 30], [58, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#ff8fab"/>`).join('')}<path d="M80 70 C84 66 88 70 84 74Z M18 64 C22 60 26 64 22 68Z" fill="#ffc2d1" ${OL(1.4)}/>`,
  fuente: `${sh(50, 94, 38)}<ellipse cx="56" cy="82" rx="34" ry="10" fill="#b9c4cf" ${OL(3)}/><ellipse cx="56" cy="80" rx="26" ry="6" fill="#8fd0f0"/><rect x="18" y="40" width="8" height="46" rx="3" fill="#9bd36f" ${OL(2.4)}/><path d="M14 46 L60 30" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M14 46 L60 30" stroke="#9bd36f" stroke-width="10" stroke-linecap="round"/><path d="M28 41 L28 34 M44 36 L44 29" stroke="#7ab378" stroke-width="2"/><path d="M62 34 Q66 50 62 66" stroke="#8fd0f0" stroke-width="3" fill="none" stroke-dasharray="3 5" stroke-linecap="round"/><circle cx="62" cy="72" r="2.4" fill="#8fd0f0"/>`,
  luna: `<circle cx="50" cy="42" r="40" fill="#fff1a8" opacity=".35"/>${sh(50, 94, 26)}<rect x="30" y="80" width="40" height="12" rx="5" fill="#c9925a" ${OL(2.6)}/><circle cx="50" cy="48" r="30" fill="#fff6cf" ${OL(3)}/><circle cx="40" cy="40" r="6" fill="#f2dfa0"/><circle cx="60" cy="56" r="8" fill="#f2dfa0"/><circle cx="58" cy="36" r="3.5" fill="#f2dfa0"/>${gloss(36, 30, 8, 4)}`,
  'cintas-menta': beltSwatch('#7fc4ad', '#9ad6c2', '#effaf5'),
  'cintas-rosa': beltSwatch('#f59bb4', '#ffbccd', '#fff3f6'),
  'cintas-lavanda': beltSwatch('#a895d8', '#c2b4e8', '#f5f1ff'),
  'tablero-oscuro': `<rect x="10" y="18" width="80" height="64" rx="14" fill="#b98d6e" ${OL(3)}/><rect x="17" y="25" width="66" height="50" rx="9" fill="none" stroke="#a37958" stroke-width="2.4"/>${[38, 50, 62].map((y) => `<path d="M18 ${y} Q50 ${y - 4} 82 ${y}" stroke="#a37958" stroke-width="1.6" fill="none"/>`).join('')}`,
};
export const DECOR_IDS = Object.keys(DECOR);
export const decorSvg = (id: string) => svg(0, 0, 100, 100, DECOR[id] ?? '');
/** Colores de las cintas que se compran en la tienda (cinta, carril central y flechas). */
export const BELT_SKINS: Record<string, { belt: number; track: number; chevron: number }> = {
  'cintas-menta': { belt: 0x7fc4ad, track: 0x9ad6c2, chevron: 0xeffaf5 },
  'cintas-rosa': { belt: 0xf59bb4, track: 0xffbccd, chevron: 0xfff3f6 },
  'cintas-lavanda': { belt: 0xa895d8, track: 0xc2b4e8, chevron: 0xf5f1ff },
};
/** Madera del tablero comprada en la tienda. */
export const BOARD_SKINS: Record<string, { panel: number; panelEdge: number }> = {
  'tablero-oscuro': { panel: 0xc69a78, panelEdge: 0xa37958 },
};

// ---------------------------------------------------------------- Bote de propinas (caja de 120 × 150)

/** Tarro de cristal con gotas; `fill` de 0 a 1. */
export function jarSvg(fill: number): string {
  const body = 'M14 34 C4 44 2 128 16 138 C30 146 90 146 104 138 C118 128 116 44 106 34Z';
  const h = 104 * fill;
  const drops = Array.from({ length: Math.round(16 * fill) }, (_, i) => {
    const x = 28 + ((i * 23) % 64);
    const y = 132 - ((i * 29) % Math.max(14, h - 8));
    return `<g transform="translate(${x} ${y}) scale(.32)">${ICONS.gota}</g>`;
  }).join('');
  return svg(0, 0, 120, 150, `<ellipse cx="60" cy="144" rx="48" ry="5" fill="${INK}" opacity=".14"/>
    <clipPath id="j"><path d="${body}"/></clipPath>
    <path d="${body}" fill="#e6f5ff" fill-opacity=".7"/>
    <g clip-path="url(#j)"><rect x="0" y="${142 - h}" width="120" height="${h}" fill="#bfe6ff"/>${drops}</g>
    <path d="${body}" fill="none" ${OL(3.5)}/>
    <rect x="8" y="18" width="104" height="22" rx="10" fill="#c9925a" ${OL(3)}/>
    <path d="M28 54 C24 74 24 104 30 124" stroke="#fff" stroke-width="6" fill="none" opacity=".7" stroke-linecap="round"/>
    <rect x="26" y="70" width="68" height="26" rx="8" fill="#fffaf4" ${OL(2.4)}/><path d="M38 83 H82" stroke="${INK}" stroke-width="2" opacity=".25"/>`);
}

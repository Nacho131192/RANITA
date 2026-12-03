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
/** Ventanilla de devolución a la cocina (antes, la cesta): una cajita de madera con un cuenco. */
export const returnSvg = () =>
  svg(-48, -40, 96, 80, `${shadow(0, 34, 36, 5)}<rect x="-38" y="-32" width="76" height="62" rx="14" fill="#d9a873" ${OL(3)}/><rect x="-29" y="-24" width="58" height="34" rx="9" fill="#fff6ec" ${OL(2.4)}/>
    <path d="M-17 -12 Q0 8 17 -12Z" fill="#fff" ${OL(2.2)}/><path d="M-6 -20 Q-4 -16 -6 -13 M3 -21 Q5 -17 3 -14" stroke="${INK}" stroke-width="1.8" fill="none" opacity=".5"/>${gloss(-26, -26, 8, 3)}`);

// ---------------------------------------------------------------- Noren (cortinas de la cocina)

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
    extra: `${flaps('#7b86c9', '#8a94d2')}${lantern(1235, 300, 0.85, '#ff9a86')}`,
  },
  barrio: {
    wall: '#ffefe2', wave: '#f9d6c2', beam: '#b5835e', counter: '#efc79e', counterEdge: '#cf9a6a',
    extra: `${flaps('#ff9a86', '#ffb09f')}${lantern(1235, 300, 0.9, '#ff7a6b', true)}`,
  },
  jardin: {
    wall: '#f1f8ea', wave: '#d9ecd0', beam: '#a7895f', counter: '#e8d4a8', counterEdge: '#c9a874',
    extra: `${flaps('#8cc58a', '#a1d29a')}${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${30 + i * 205} ${74 + (i % 2) * 14}) rotate(${i * 37})"><path d="M0 -12 L3 -4 L11 -6 L6 1 L12 6 L3 5 L0 12 L-3 5 L-12 6 L-6 1 L-11 -6 L-3 -4Z" fill="${['#ff9a6b', '#ffc46b', '#ff8a7a'][i % 3]}" ${OL(1.6)}/></g>`).join('')}`,
  },
  noche: {
    wall: '#2f3463', wave: '#3a4074', beam: '#1f2347', counter: '#8a6a60', counterEdge: '#6e5148',
    extra: `${flaps('#4a4f8f', '#555ba0')}<g fill="#fff6c8">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 197) % 1280}" cy="${90 + ((i * 113) % 470)}" r="${1.5 + (i % 3)}" opacity="${0.4 + (i % 3) * 0.2}"/>`).join('')}</g><circle cx="1180" cy="120" r="26" fill="#fff1c4" ${OL(3)}/>${lantern(1235, 300, 0.9, '#ffb36b', true)}`,
  },
  nieve: {
    wall: '#eef6fb', wave: '#d6e7f2', beam: '#8aa0b4', counter: '#e9ddc8', counterEdge: '#c9b79a',
    extra: `${flaps('#9ec3e6', '#b2d0ec')}<g fill="#ffffff" ${OL(1.4)}>${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 151) % 1280}" cy="${80 + ((i * 89) % 500)}" r="${3 + (i % 3) * 1.5}"/>`).join('')}</g>`,
  },
};

export function backgroundSvg(key: WorldKey): string {
  const s = SCENERY[key];
  const body = `<defs><pattern id="w" width="56" height="28" patternUnits="userSpaceOnUse"><path d="M0 28 A28 28 0 0 1 56 28 M10 28 A18 18 0 0 1 46 28 M20 28 A8 8 0 0 1 36 28" fill="none" stroke="${s.wave}" stroke-width="2.4"/></pattern></defs>
    <rect width="1280" height="720" fill="${s.wall}"/><rect width="1280" height="720" fill="url(#w)"/>
    ${s.extra}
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

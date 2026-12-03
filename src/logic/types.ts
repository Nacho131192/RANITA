// Tipos del modelo del juego. Esta carpeta (src/logic) es TypeScript puro:
// no depende de Phaser ni del navegador, para poder probarla con tests.

export type Dir = 'U' | 'D' | 'L' | 'R';

export type Ingredient = 'salmon' | 'atun' | 'tamago' | 'pepino' | 'toro';

/** Ingredientes "normales" (todos menos la mosca dorada, que es un extra). */
export const NORMAL_INGREDIENTS: Ingredient[] = ['salmon', 'atun', 'tamago', 'pepino'];

/** Bichos que vuelan: el filtro los manda a un lado y todo lo demás (caracol, hoja) al otro. */
export const FLYERS: Ingredient[] = ['salmon', 'atun', 'toro'];

export function flies(i: Ingredient): boolean {
  return FLYERS.includes(i);
}

/** Lo que hace la seta mágica con cada ingrediente. */
export function transformed(i: Ingredient): Ingredient {
  return i === 'salmon' ? 'atun' : i === 'atun' ? 'salmon' : i;
}

export interface Pos {
  r: number;
  c: number;
}

export type Cell =
  | { kind: 'empty' }
  | { kind: 'belt'; dir: Dir }
  /**
   * Desvío. Normal: el jugador elige la salida. Alterno (`alt`): cambia solo tras
   * cada ingrediente. Filtro (`filter`): estado 0 → lo que vuela sale por outs[0]
   * y el resto por outs[1]; estado 1 → al revés.
   */
  | { kind: 'switch'; id: number; outs: [Dir, Dir]; alt: boolean; filter: boolean }
  /** Caja de espera: guarda un ingrediente y lo suelta justo después de que pase el siguiente. Sale hacia abajo. */
  | { kind: 'box'; dir: Dir }
  /** Barro: el ingrediente tarda un paso más en cruzarlo. */
  | { kind: 'mud'; dir: Dir }
  /** Seta mágica: convierte la mosca en mariquita y la mariquita en mosca (lo demás no cambia). */
  | { kind: 'mushroom'; dir: Dir }
  /** Campanilla: cada ingrediente que pasa por ella cambia de lado el desvío enlazado (`link`). */
  | { kind: 'bell'; dir: Dir; link: number }
  | { kind: 'dispenser'; id: string; dir: Dir }
  | { kind: 'customer'; id: string }
  | { kind: 'basket' };

/** Nivel tal y como se escribe en JSON. */
export interface LevelData {
  id: number;
  /** Mapa ASCII, una cadena por fila, un carácter por casilla (ver docs/NIVELES.md). */
  map: string[];
  /** Salidas de cada desvío en orden de lectura (izquierda→derecha, arriba→abajo). */
  switches: { outs: [Dir, Dir]; alt?: boolean; filter?: boolean }[];
  /** Cola de cada dispensador (letras A–E del mapa). */
  dispensers: Record<string, Ingredient[]>;
  /** Dirección de salida de un dispensador (por defecto abajo). */
  dispenserDirs?: Record<string, Dir>;
  /** Antojo de cada rana (letras F–K del mapa). */
  cravings: Record<string, Ingredient[]>;
  /** Capacidad de la cesta de sobras. */
  basket: number;
  /** Cada cuántos pasos puede soltar un dispensador (por defecto 2). */
  every?: number;
  /** Estado inicial de los desvíos (lo que ve el jugador al entrar). Por defecto todos a 0. */
  start?: number[];
  /** Desvío enlazado a cada campanilla (`b` del mapa), en orden de lectura. */
  bells?: number[];
  /** Hacia dónde salen las casillas especiales (caja, barro, seta, campanilla). Por defecto, abajo. */
  flow?: 'down' | 'right';
}

export interface Level {
  id: number;
  rows: number;
  cols: number;
  grid: Cell[][];
  switchCount: number;
  switchPositions: Pos[];
  dispensers: { id: string; pos: Pos; dir: Dir; queue: Ingredient[] }[];
  customers: { id: string; pos: Pos; craving: Ingredient[] }[];
  basket: number;
  every: number;
  start: number[];
  hasGolden: boolean;
}

export type FailReason = 'wrong' | 'full' | 'overflow' | 'fell' | 'hungry' | 'loop';

export type SimEvent =
  | { type: 'spawn'; item: number; kind: Ingredient; at: Pos }
  | { type: 'move'; item: number; from: Pos; to: Pos }
  | { type: 'switch'; switchId: number; state: number }
  | { type: 'hold'; item: number; at: Pos }
  | { type: 'transform'; item: number; kind: Ingredient; at: Pos }
  | { type: 'ring'; at: Pos; switchId: number }
  | { type: 'release'; item: number; at: Pos }
  | { type: 'eat'; item: number; customer: string; from: Pos; progress: number; golden: boolean }
  | { type: 'yuck'; item: number; customer: string; from: Pos }
  | { type: 'basket'; item: number; from: Pos; count: number }
  | { type: 'fall'; item: number; from: Pos; to: Pos }
  | { type: 'win' }
  | { type: 'fail'; reason: FailReason };

export interface Outcome {
  win: boolean;
  reason?: FailReason;
  golden: boolean;
  ticks: number;
  basket: number;
}

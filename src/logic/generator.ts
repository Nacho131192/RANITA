// Generador automático de niveles.
//
// Idea: se construye al azar una red de cintas que solo bajan o van de lado
// (así no puede haber bucles), se eligen al azar los ingredientes y una
// combinación de desvíos, y se "graba" qué recibe cada rana con esa
// combinación: eso es su antojo. Por construcción el nivel tiene solución;
// después el solucionador comprueba que sea la única (o casi), que todos los
// desvíos importen y mide la dificultad.
import { exitsOf, parseLevel } from './level';
import { Simulation, simulate } from './simulation';
import { allConfigs, analyze, movesToWin, unusedCells } from './solver';
import { flies, type Dir, type Ingredient, type LevelData } from './types';

export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = seed >>> 0;
  }
  /** Número entre 0 y 1 (mulberry32: rápido y reproducible). */
  next(): number {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}

export interface GenParams {
  cols: [number, number];
  rows: [number, number];
  dispensers: [number, number];
  switches: [number, number];
  /** Probabilidad de que un desvío sea alterno. */
  altChance: number;
  twoCustomersChance: number;
  /** Probabilidad de que haya 3 clientes (si caben). Por defecto 0. */
  threeCustomersChance?: number;
  /** Número de clientes exigido (mínimo y máximo). Por defecto, cualquiera. */
  customers?: [number, number];
  goldenChance: number;
  kinds: Ingredient[];
  /** Ingredientes por dispensador. */
  items: [number, number];
  /** Máximo de combinaciones ganadoras admitidas. */
  maxSolutions: number;
  /** Cajas de espera (mínimo y máximo). Por defecto ninguna. */
  boxes?: [number, number];
  /** Cuántos desvíos son filtros (mínimo y máximo). Por defecto ninguno. */
  filters?: [number, number];
  /** Charcos de barro, setas mágicas y campanillas (mínimo y máximo). Por defecto ninguno. */
  muds?: [number, number];
  mushrooms?: [number, number];
  bells?: [number, number];
  /** Mínimo de mecánicas especiales distintas (filtro, caja, barro, seta, campanilla) por nivel. */
  minSpecials?: number;
  /** Al elegir los niveles de la fase, evitar repetir las mecánicas del nivel anterior. */
  vary?: boolean;
  /** Platos que hay que cambiar, como mínimo, desde la posición inicial. Por defecto 1. */
  minMoves?: number;
  /** Cruces mínimos (casillas donde se juntan dos cintas). Por defecto 0. */
  minMerges?: number;
}

/** Mecánicas especiales que lleva un nivel (para alternarlas). */
export function mechanicsOf(c: Candidate): string[] {
  const m = c.metrics;
  return (
    [
      ['filtro', m.filters],
      ['caja', m.boxes],
      ['barro', m.muds],
      ['seta', m.mushrooms],
      ['campanilla', m.bells],
    ] as const
  )
    .filter(([, n]) => n > 0)
    .map(([k]) => k);
}

/** Casillas especiales que van en mitad de una bajada (letra del mapa → parámetro). */
const SPECIALS = { c: 'boxes', m: 'muds', h: 'mushrooms', b: 'bells' } as const;
type SpecialCh = keyof typeof SPECIALS;

export interface Candidate {
  data: LevelData;
  score: number;
  metrics: {
    switches: number;
    alts: number;
    filters: number;
    boxes: number;
    muds: number;
    mushrooms: number;
    bells: number;
    solutions: number;
    items: number;
    customers: number;
    merges: number;
    golden: boolean;
  };
}

const SWITCH_OUTS: [Dir, Dir][] = [
  ['L', 'R'],
  ['R', 'L'],
  ['L', 'D'],
  ['D', 'L'],
  ['R', 'D'],
  ['D', 'R'],
];

/** Intenta generar un nivel; devuelve null si el intento no sirve (es normal: se reintenta). */
export function generateLevel(rng: Rng, p: GenParams): Candidate | null {
  const cols = rng.int(...p.cols);
  let rows = rng.int(...p.rows);
  const grid: string[][] = Array.from({ length: rows }, () => Array<string>(cols).fill('.'));
  const outs = new Map<string, [Dir, Dir]>();
  let switchesLeft = rng.int(...p.switches);
  const minSwitches = p.switches[0];
  const [minFilters, maxFilters] = p.filters ?? [0, 0];
  let filtersLeft = Math.min(rng.int(minFilters, maxFilters), switchesLeft);
  const specialsLeft = {} as Record<SpecialCh, number>;
  for (const ch of Object.keys(SPECIALS) as SpecialCh[]) {
    const [lo, hi] = p[SPECIALS[ch]] ?? [0, 0];
    specialsLeft[ch] = rng.int(lo, hi);
  }

  /** `from`: lado por el que entra el ingrediente (para que un desvío nunca lo devuelva por donde vino). */
  const flowDown = (r: number, c: number, from: Dir = 'U'): boolean => {
    if (c < 0 || c >= cols) return false;
    const ch = grid[r][c];
    if (r === rows - 1) {
      if (ch === '.') grid[r][c] = 'E';
      return grid[r][c] === 'E';
    }
    if (ch !== '.') return !'ABCDE'.includes(ch); // se une a una cinta existente
    if (switchesLeft > 0 && r <= rows - 3 && rng.chance(0.5)) {
      switchesLeft--;
      const o = rng.pick(SWITCH_OUTS.filter((x) => !x.includes(from)));
      if (filtersLeft > 0 && rng.chance(0.6)) {
        filtersLeft--;
        grid[r][c] = 'f';
      } else grid[r][c] = rng.chance(p.altChance) ? 'a' : 's';
      outs.set(`${r},${c}`, o);
      return o.every((d) => (d === 'D' ? flowDown(r + 1, c) : flowSide(r, c, d)));
    }
    // Casillas especiales (caja, barro, seta, campanilla): en mitad de una bajada, nunca justo encima de la salida.
    const avail = (Object.keys(specialsLeft) as SpecialCh[]).filter((k) => specialsLeft[k] > 0);
    if (avail.length && r >= 2 && r <= rows - 3 && rng.chance(0.35)) {
      const ch = rng.pick(avail);
      specialsLeft[ch]--;
      grid[r][c] = ch;
      return flowDown(r + 1, c);
    }
    grid[r][c] = 'v';
    return flowDown(r + 1, c);
  };

  const flowSide = (r: number, c: number, d: Dir): boolean => {
    const dx = d === 'L' ? -1 : 1;
    const k = rng.int(1, 3);
    let cc = c;
    for (let i = 1; i <= k; i++) {
      cc += dx;
      if (cc < 0 || cc >= cols) return false;
      const ch = grid[r][cc];
      if (ch !== '.') {
        // No se une por un lado a una cinta en sentido contrario, a un dispensador
        // ni a otro desvío (dos desvíos enfrentados hacen rebotar los ingredientes).
        if (ch === (d === 'L' ? '>' : '<') || 'ABCDEsaf'.includes(ch)) return false;
        return true;
      }
      if (i < k) grid[r][cc] = d === 'L' ? '<' : '>';
      else return flowDown(r, cc, d === 'L' ? 'R' : 'L');
    }
    return true;
  };

  // Dispensadores en la fila de arriba, separados si se puede.
  const nDisp = Math.min(rng.int(...p.dispensers), Math.ceil(cols / 2));
  const colsShuffled = rng.shuffle([...Array(cols).keys()]);
  const chosen: number[] = [];
  for (const c of colsShuffled) if (chosen.length < nDisp && chosen.every((o) => Math.abs(o - c) >= 2)) chosen.push(c);
  if (chosen.length < nDisp) return null;
  chosen.sort((a, b) => a - b);
  const letters = 'ABCDE';
  chosen.forEach((c, i) => (grid[0][c] = letters[i]));
  for (const c of chosen) if (!flowDown(1, c)) return null;
  if (outs.size < minSwitches) return null;
  // Tablero a la medida: fuera las filas que solo tienen cintas rectas (alargan sin aportar nada).
  // Todas las piezas cruzan cada fila una vez, así que quitarla no cambia el puzle.
  for (let r = rows - 2; r >= 1; r--) {
    if (!grid[r].every((ch) => ch === '.' || ch === 'v')) continue;
    grid.splice(r, 1);
    rows--;
    const moved = [...outs].map(([k, o]): [string, [Dir, Dir]] => {
      const [rr, cc] = k.split(',').map(Number);
      return [rr > r ? `${rr - 1},${cc}` : k, o];
    });
    outs.clear();
    for (const [k, o] of moved) outs.set(k, o);
  }
  const countCh = (ch: string) => grid.reduce((a, row) => a + row.filter((x) => x === ch).length, 0);
  const filterCount = countCh('f');
  if (filterCount < minFilters) return null;
  const specialCount = {} as Record<SpecialCh, number>;
  for (const ch of Object.keys(SPECIALS) as SpecialCh[]) {
    specialCount[ch] = countCh(ch);
    if (specialCount[ch] < (p[SPECIALS[ch]] ?? [0])[0]) return null;
  }
  const boxCount = specialCount.c;
  const kindsUsed = (filterCount > 0 ? 1 : 0) + Object.values(specialCount).filter((n) => n > 0).length;
  if (kindsUsed < (p.minSpecials ?? 0)) return null;

  // Salidas: ranas y cestas.
  const ends: number[] = [];
  for (let c = 0; c < cols; c++) if (grid[rows - 1][c] === 'E') ends.push(c);
  if (ends.length < 2) return null;
  const customerCount =
    ends.length >= 4 && rng.chance(p.threeCustomersChance ?? 0) ? 3 : ends.length >= 3 && rng.chance(p.twoCustomersChance) ? 2 : 1;
  if (p.customers && (customerCount < p.customers[0] || customerCount > p.customers[1])) return null;
  const customerCols = rng.shuffle([...ends]).slice(0, customerCount).sort((a, b) => a - b);
  customerCols.forEach((c, i) => (grid[rows - 1][c] = 'FGH'[i]));
  for (const c of ends) if (grid[rows - 1][c] === 'E') grid[rows - 1][c] = 'X';

  // Un noren cuya cinta va a la cocina sin pasar por ningún plato giratorio no aporta nada.
  for (const c0 of chosen) {
    let r = 1;
    let c = c0;
    for (let guard = 0; guard < rows * cols; guard++) {
      const ch = grid[r][c];
      if ('saf'.includes(ch)) break;
      if (ch === 'X') return null;
      if ('FGH'.includes(ch)) break;
      if (ch === '<') c--;
      else if (ch === '>') c++;
      else r++;
    }
  }

  // Desvíos en orden de lectura.
  const switches: LevelData['switches'] = [];
  const alts: boolean[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if ('saf'.includes(grid[r][c])) {
        switches.push(grid[r][c] === 'f' ? { outs: outs.get(`${r},${c}`)!, filter: true } : { outs: outs.get(`${r},${c}`)! });
        alts.push(grid[r][c] === 'a');
      }

  // Campanillas: cada una enlazada a un desvío (mejor uno normal, que se entiende mejor).
  const bells: number[] = [];
  const normal = switches.map((_, i) => i).filter((i) => !alts[i] && !switches[i].filter);
  for (let i = 0; i < specialCount.b; i++) {
    if (!switches.length) return null;
    bells.push(rng.pick(normal.length ? normal : switches.map((_, k) => k)));
  }

  // Ingredientes. Con filtros tiene que haber algo que vuele y algo que no.
  const kinds = rng.shuffle([...p.kinds]).slice(0, rng.int(2, Math.min(3, p.kinds.length)));
  if (filterCount > 0 && (kinds.every(flies) || !kinds.some(flies))) return null;
  const dispensers: Record<string, Ingredient[]> = {};
  chosen.forEach((_, i) => {
    const n = rng.int(...p.items);
    const pure = rng.chance(0.4) ? rng.pick(kinds) : null;
    dispensers[letters[i]] = Array.from({ length: n }, () => pure ?? rng.pick(kinds));
  });
  const golden = rng.chance(p.goldenChance);
  if (golden) {
    const q = dispensers[letters[rng.int(0, chosen.length - 1)]];
    q.splice(rng.int(1, q.length), 0, 'toro');
  }

  const draft: LevelData = {
    id: 0,
    map: grid.map((row) => row.join('')),
    switches,
    dispensers,
    cravings: Object.fromEntries(customerCols.map((_, i) => ['FGH'[i], [] as Ingredient[]])),
    basket: 99,
  };
  if (bells.length) draft.bells = bells;

  // Combinación "pensada" y grabación de lo que recibe cada rana.
  const cfg = switches.map(() => rng.int(0, 1));
  const sim = new Simulation(parseLevel(draft), cfg, { record: true });
  const out = sim.run();
  if (!out.win || !sim.recorded) return null;
  if (golden && !sim.golden) return null;
  const maxCraving = customerCount === 3 ? 4 : customerCount === 2 ? 5 : 8;
  const cravings: Record<string, Ingredient[]> = {};
  for (const [id, list] of sim.recorded) {
    if (list.length < 2 || list.length > maxCraving) return null;
    cravings[id] = list;
  }
  const basket = sim.basketCount;
  if (basket === 0 && customerCount === 1) return null; // sin nada que separar no hay puzle

  // Cada casilla especial tiene que cambiar algo: con una cinta normal en su lugar las ranas recibirían otra cosa.
  {
    const flat = (m: Map<string, Ingredient[]>) => JSON.stringify([...m.entries()]);
    let bellIdx = 0;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const ch = grid[r][c];
        if (!(ch in SPECIALS)) continue;
        const map = grid.map((row, rr) => row.map((x, cc) => (rr === r && cc === c ? 'v' : x)).join(''));
        const variant: LevelData = { ...draft, map };
        if (ch === 'b') {
          const skip = bellIdx++;
          variant.bells = bells.filter((_, i) => i !== skip);
        }
        const plain = new Simulation(parseLevel(variant), cfg, { record: true });
        if (!plain.run().win || !plain.recorded || flat(plain.recorded) === flat(sim.recorded)) return null;
      }
  }

  const data: LevelData = { ...draft, cravings, basket };
  const level = parseLevel(data);

  // Todos los desvíos tienen que importar: cambiar cualquiera hace perder.
  for (let i = 0; i < cfg.length; i++) {
    const alt = [...cfg];
    alt[i] = 1 - alt[i];
    if (simulate(level, alt).win) return null;
  }

  // Posición inicial: la combinación perdedora más alejada de la solución.
  const losing = allConfigs(cfg.length).filter((c) => !simulate(level, c).win);
  losing.sort((a, b) => hamming(b, cfg) - hamming(a, cfg));
  data.start = losing[0];

  const final = parseLevel(data);
  const analysis = analyze(final);
  if (analysis.problems.length) return null;
  if (analysis.solutions.length > p.maxSolutions) return null;
  if (movesToWin(final, analysis.solutions) < (p.minMoves ?? 1)) return null;
  // Ninguna cinta de adorno: por cada casilla tiene que pasar algo con alguna combinación.
  if (unusedCells(final).length) return null;

  const items = Object.values(dispensers).reduce((a, q) => a + q.length, 0);
  const merges = countMerges(final);
  if (merges < (p.minMerges ?? 0)) return null;
  const altCount = alts.filter(Boolean).length;
  const bits = Math.log2(analysis.configs / analysis.solutions.length);
  const score =
    bits +
    altCount * 0.7 +
    filterCount * 0.5 +
    boxCount * 0.8 +
    specialCount.m * 0.7 +
    specialCount.h * 0.6 +
    specialCount.b * 0.9 +
    items * 0.08 + (customerCount - 1) * 0.6 + merges * 0.5 + (golden ? 0.2 : 0);

  return {
    data,
    score,
    metrics: { switches: cfg.length, alts: altCount, filters: filterCount, boxes: boxCount, muds: specialCount.m, mushrooms: specialCount.h, bells: specialCount.b, solutions: analysis.solutions.length, items, customers: customerCount, merges, golden },
  };
}

function hamming(a: number[], b: number[]) {
  return a.reduce((acc, v, i) => acc + (v !== b[i] ? 1 : 0), 0);
}

/** Casillas a las que llegan ingredientes desde más de un lado (cruces que complican el orden). */
function countMerges(level: ReturnType<typeof parseLevel>): number {
  const inputs = new Map<string, number>();
  const DEL: Record<Dir, [number, number]> = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
  for (let r = 0; r < level.rows; r++)
    for (let c = 0; c < level.cols; c++) {
      const cell = level.grid[r][c];
      const dirs = exitsOf(cell);
      for (const d of dirs) {
        const k = `${r + DEL[d][0]},${c + DEL[d][1]}`;
        inputs.set(k, (inputs.get(k) ?? 0) + 1);
      }
    }
  let merges = 0;
  for (const [k, n] of inputs) {
    const [r, c] = k.split(',').map(Number);
    const kind = level.grid[r]?.[c]?.kind;
    if (n > 1 && kind !== 'basket' && kind !== 'customer') merges++;
  }
  return merges;
}

/**
 * Genera una tanda de niveles de una "fase" de dificultad y elige `count`
 * repartidos de más fácil a más difícil, con un pico cada 4 niveles
 * (curva en dientes de sierra: tres asequibles, uno retador).
 */
export function generateTier(
  seed: number,
  p: GenParams,
  count: number,
  poolSize = 160,
  maxAttempts = 200000,
  /** Último nivel de la fase anterior (para no repetir su combinación al empezar esta). */
  previous?: Candidate,
): Candidate[] {
  const rng = new Rng(seed);
  const pool: Candidate[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < maxAttempts && pool.length < poolSize; i++) {
    const cand = generateLevel(rng, p);
    if (!cand) continue;
    const key = cand.data.map.join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    pool.push(cand);
  }
  if (pool.length < count) throw new Error(`Solo se generaron ${pool.length} niveles válidos (se pedían ${count})`);
  pool.sort((a, b) => a.score - b.score);

  const picked: Candidate[] = [];
  const used = new Set<number>();
  const window = Math.max(4, Math.round(pool.length * 0.1));
  const sigCount = new Map<string, number>();
  const mechCount = new Map<string, number>();
  for (let i = 0; i < count; i++) {
    let q = 0.08 + (0.8 * i) / Math.max(1, count - 1);
    if (i % 4 === 3) q += 0.1;
    const target = Math.min(pool.length - 1, Math.round(q * (pool.length - 1)));
    let idx = target;
    const before = previous ? [previous, ...picked] : picked;
    if (p.vary && before.length) {
      // Entre los de dificultad parecida, el que menos se repita con los dos niveles anteriores
      // y con lo que ya ha salido en la fase (así se reparten todas las mecánicas).
      const prev = new Set(mechanicsOf(before[before.length - 1]));
      const prev2 = new Set(before.length > 1 ? mechanicsOf(before[before.length - 2]) : []);
      let best = Infinity;
      for (let k = Math.max(0, target - window); k <= Math.min(pool.length - 1, target + window); k++) {
        if (used.has(k)) continue;
        const mech = mechanicsOf(pool[k]);
        const sig = mech.join('+');
        const overlap = mech.filter((x) => prev.has(x)).length;
        const overlap2 = mech.filter((x) => prev2.has(x)).length;
        const same = sig === [...prev].join('+') ? 1 : 0;
        const same2 = sig === [...prev2].join('+') ? 1 : 0;
        const seen = mech.reduce((a, x) => a + (mechCount.get(x) ?? 0), 0);
        const cost =
          same * 200 + same2 * 60 + overlap * 20 + overlap2 * 8 + (sigCount.get(sig) ?? 0) * 12 + seen * 2 + Math.abs(k - target);
        if (cost < best) {
          best = cost;
          idx = k;
        }
      }
    }
    while (used.has(idx)) idx = (idx + 1) % pool.length;
    used.add(idx);
    picked.push(pool[idx]);
    const mech = mechanicsOf(pool[idx]);
    sigCount.set(mech.join('+'), (sigCount.get(mech.join('+')) ?? 0) + 1);
    for (const x of mech) mechCount.set(x, (mechCount.get(x) ?? 0) + 1);
  }
  return picked;
}

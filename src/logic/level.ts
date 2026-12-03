import type { Cell, Dir, Level, LevelData, Pos } from './types';

export const DELTA: Record<Dir, Pos> = {
  U: { r: -1, c: 0 },
  D: { r: 1, c: 0 },
  L: { r: 0, c: -1 },
  R: { r: 0, c: 1 },
};

const BELT: Record<string, Dir> = { v: 'D', '^': 'U', '<': 'L', '>': 'R' };
const DISPENSER_IDS = 'ABCDE';
const CUSTOMER_IDS = 'FGHIJK';

export function step(p: Pos, d: Dir): Pos {
  return { r: p.r + DELTA[d].r, c: p.c + DELTA[d].c };
}

export function samePos(a: Pos, b: Pos): boolean {
  return a.r === b.r && a.c === b.c;
}

/**
 * Convierte el JSON de un nivel en su modelo.
 *
 * Leyenda del mapa:
 *   .  vacío            v ^ < >  cinta (hacia abajo, arriba, izquierda, derecha)
 *   s  desvío           a        desvío alterno (cambia solo tras cada ingrediente)
 *   f  filtro (lo que vuela a un lado, lo demás al otro)
 *   c  caja de espera   m  barro   h  seta mágica   b  campanilla (todas salen hacia abajo)
 *   A–E dispensador     F–K      rana
 *   X  cesta de sobras
 */
export function parseLevel(data: LevelData): Level {
  const rows = data.map.length;
  const cols = Math.max(...data.map.map((l) => l.length));
  const grid: Cell[][] = [];
  const switchPositions: Pos[] = [];
  const dispensers: Level['dispensers'] = [];
  const customers: Level['customers'] = [];
  let bellCount = 0;
  const flow: Dir = data.flow === 'right' ? 'R' : 'D';

  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) {
      const ch = data.map[r][c] ?? '.';
      const pos = { r, c };
      if (ch === '.' || ch === ' ') row.push({ kind: 'empty' });
      else if (BELT[ch]) row.push({ kind: 'belt', dir: BELT[ch] });
      else if (ch === 'c') row.push({ kind: 'box', dir: flow });
      else if (ch === 'm') row.push({ kind: 'mud', dir: flow });
      else if (ch === 'h') row.push({ kind: 'mushroom', dir: flow });
      else if (ch === 'b') {
        const link = data.bells?.[bellCount++];
        if (link === undefined) throw new Error(`Nivel ${data.id}: falta el desvío enlazado a la campanilla ${bellCount - 1}`);
        row.push({ kind: 'bell', dir: flow, link });
      }
      else if (ch === 's' || ch === 'a' || ch === 'f') {
        const id = switchPositions.length;
        const def = data.switches[id];
        if (!def) throw new Error(`Nivel ${data.id}: falta la definición del desvío ${id}`);
        const filter = ch === 'f' || !!def.filter;
        row.push({ kind: 'switch', id, outs: def.outs, alt: !filter && (ch === 'a' || !!def.alt), filter });
        switchPositions.push(pos);
      } else if (DISPENSER_IDS.includes(ch)) {
        const queue = data.dispensers[ch];
        if (!queue) throw new Error(`Nivel ${data.id}: falta la cola del dispensador ${ch}`);
        const dir = data.dispenserDirs?.[ch] ?? 'D';
        row.push({ kind: 'dispenser', id: ch, dir });
        dispensers.push({ id: ch, pos, dir, queue: [...queue] });
      } else if (CUSTOMER_IDS.includes(ch)) {
        const craving = data.cravings[ch];
        if (!craving) throw new Error(`Nivel ${data.id}: falta el antojo de la rana ${ch}`);
        row.push({ kind: 'customer', id: ch });
        customers.push({ id: ch, pos, craving: [...craving] });
      } else if (ch === 'X') row.push({ kind: 'basket' });
      else throw new Error(`Nivel ${data.id}: carácter desconocido "${ch}" en ${r},${c}`);
    }
    grid.push(row);
  }

  if (switchPositions.length !== data.switches.length) {
    throw new Error(`Nivel ${data.id}: hay ${switchPositions.length} desvíos en el mapa y ${data.switches.length} definidos`);
  }
  for (const row of grid)
    for (const cell of row)
      if (cell.kind === 'bell' && (cell.link < 0 || cell.link >= switchPositions.length))
        throw new Error(`Nivel ${data.id}: una campanilla apunta a un desvío que no existe (${cell.link})`);
  dispensers.sort((a, b) => a.id.localeCompare(b.id));
  customers.sort((a, b) => a.id.localeCompare(b.id));

  const start = data.start ?? switchPositions.map(() => 0);
  const hasGolden = dispensers.some((d) => d.queue.includes('toro'));

  return {
    id: data.id,
    rows,
    cols,
    grid,
    switchCount: switchPositions.length,
    switchPositions,
    dispensers,
    customers,
    basket: data.basket,
    every: data.every ?? 2,
    start,
    hasGolden,
  };
}

export function cellAt(level: Level, p: Pos): Cell | undefined {
  if (p.r < 0 || p.c < 0 || p.r >= level.rows || p.c >= level.cols) return undefined;
  return level.grid[p.r][p.c];
}

/** Hacia dónde puede salir un ingrediente desde una casilla (vacío si no sale). */
export function exitsOf(cell: Cell): Dir[] {
  switch (cell.kind) {
    case 'belt':
    case 'dispenser':
    case 'box':
    case 'mud':
    case 'mushroom':
    case 'bell':
      return [cell.dir];
    case 'switch':
      return cell.outs;
    default:
      return [];
  }
}

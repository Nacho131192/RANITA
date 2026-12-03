// Niveles en horizontal. El generador y los niveles a mano están pensados para
// leerse de arriba abajo; para jugar en horizontal se giran: las filas pasan a
// ser columnas y cada dirección gira con ellas (abajo → derecha, derecha → abajo,
// arriba → izquierda, izquierda → arriba). La simulación no depende de la
// orientación, así que un nivel girado se resuelve exactamente igual.
import type { Dir, LevelData } from './types';

const DIR: Record<Dir, Dir> = { D: 'R', R: 'D', U: 'L', L: 'U' };
const BELT: Record<string, string> = { v: '>', '>': 'v', '^': '<', '<': '^' };
const SWITCH = 'saf';

/** Posiciones de los desvíos en orden de lectura (izquierda→derecha, arriba→abajo). */
function switchOrder(map: string[], chars: string): [number, number][] {
  const out: [number, number][] = [];
  const cols = Math.max(...map.map((l) => l.length));
  for (let r = 0; r < map.length; r++) for (let c = 0; c < cols; c++) if (chars.includes(map[r][c] ?? '.')) out.push([r, c]);
  return out;
}

/** Gira un nivel para que fluya de izquierda a derecha. */
export function toHorizontal(data: LevelData): LevelData {
  if (data.flow === 'right') return data;
  const rows = data.map.length;
  const cols = Math.max(...data.map.map((l) => l.length));
  const map: string[] = [];
  for (let c = 0; c < cols; c++) {
    let line = '';
    for (let r = 0; r < rows; r++) {
      const ch = data.map[r][c] ?? '.';
      line += BELT[ch] ?? ch;
    }
    map.push(line);
  }
  // El orden de lectura cambia al girar: se reordenan los desvíos y todo lo que los nombra.
  const oldSw = switchOrder(data.map, SWITCH);
  const newSw = switchOrder(map, SWITCH);
  const newIndexOf = oldSw.map(([r, c]) => newSw.findIndex(([nr, nc]) => nr === c && nc === r));
  const switches: LevelData['switches'] = new Array(oldSw.length);
  const start = data.start ? new Array<number>(oldSw.length) : undefined;
  oldSw.forEach((_, i) => {
    const s = data.switches[i];
    switches[newIndexOf[i]] = { ...s, outs: [DIR[s.outs[0]], DIR[s.outs[1]]] };
    if (start && data.start) start[newIndexOf[i]] = data.start[i];
  });
  // Las campanillas también se nombran en orden de lectura.
  let bells: number[] | undefined;
  if (data.bells) {
    const oldB = switchOrder(data.map, 'b');
    const newB = switchOrder(map, 'b');
    bells = new Array(oldB.length);
    oldB.forEach(([r, c], i) => {
      const j = newB.findIndex(([nr, nc]) => nr === c && nc === r);
      bells![j] = newIndexOf[data.bells![i]];
    });
  }
  const dispenserDirs = data.dispenserDirs
    ? Object.fromEntries(Object.entries(data.dispenserDirs).map(([k, d]) => [k, DIR[d]]))
    : Object.fromEntries(Object.keys(data.dispensers).map((k) => [k, 'R' as Dir]));
  const out: LevelData = { ...data, map: trimEmptyBorder(map), switches, dispenserDirs, flow: 'right' };
  if (start) out.start = start;
  if (bells) out.bells = bells;
  return out;
}

/**
 * Quita las filas y columnas vacías de los bordes (para que la barra no sea más
 * grande que las cintas). Es seguro: en un nivel válido nada apunta a una casilla
 * vacía, así que el recorrido de las piezas no cambia, y el orden de lectura de
 * desvíos y campanillas tampoco.
 */
function trimEmptyBorder(map: string[]): string[] {
  const cols = Math.max(...map.map((l) => l.length));
  const rows = map.map((l) => l.padEnd(cols, '.'));
  const filled = (s: string) => /[^.\s]/.test(s);
  let top = 0;
  let bottom = rows.length - 1;
  while (top < bottom && !filled(rows[top])) top++;
  while (bottom > top && !filled(rows[bottom])) bottom--;
  const kept = rows.slice(top, bottom + 1);
  const colFilled = (c: number) => kept.some((l) => l[c] !== '.' && l[c] !== ' ');
  let left = 0;
  let right = cols - 1;
  while (left < right && !colFilled(left)) left++;
  while (right > left && !colFilled(right)) right--;
  return kept.map((l) => l.slice(left, right + 1));
}

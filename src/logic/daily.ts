// Reto diario: un nivel nuevo cada día, igual para todo el mundo y sin servidor.
// La fecha es la semilla del generador, así que el mismo día siempre sale el mismo nivel.
import { generateLevel, Rng, type GenParams } from './generator';
import { parseLevel } from './level';
import type { Level, LevelData } from './types';

/** Número de "nivel" del reto (no choca con los niveles normales). */
export const DAILY_ID = 1000;

/** Fecha local en formato AAAA-MM-DD. */
export function dateKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** La fecha de ayer (para saber si los días van seguidos). */
export function previousKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Mecánicas que puede llevar el reto según hasta dónde ha llegado el jugador
 * (`world`: 0 = la charca … 4 = la nieve). Así nunca le sale algo que no conoce.
 */
export function dailyParams(world: number): GenParams {
  const on = (w: number): [number, number] => (world >= w ? [0, 1] : [0, 0]);
  return {
    kinds: world >= 4 ? ['mosca', 'mariquita', 'caracol', 'hoja'] : ['mosca', 'mariquita', 'caracol'],
    items: [3, 5],
    maxSolutions: 1,
    cols: [5, 7],
    rows: [6, 8],
    dispensers: [1, 3],
    switches: [3, 4],
    altChance: 0.3,
    twoFrogsChance: 0.35,
    goldenChance: 0.5,
    boxes: on(0),
    filters: on(1),
    muds: on(1),
    mushrooms: on(2),
    bells: on(3),
  };
}

/** El nivel del día. Busca uno de dificultad media (ni regalado ni durísimo). */
export function dailyLevelData(key: string, world: number): LevelData {
  const rng = new Rng(hash(`antojitos:${key}`));
  const p = dailyParams(world);
  let fallback: LevelData | null = null;
  for (let i = 0; i < 60000; i++) {
    const cand = generateLevel(rng, p);
    if (!cand) continue;
    fallback ??= cand.data;
    if (cand.score >= 5 && cand.score <= 7.5) return { ...cand.data, id: DAILY_ID };
  }
  if (!fallback) throw new Error(`No se pudo generar el reto del ${key}`);
  return { ...fallback, id: DAILY_ID };
}

export function dailyLevel(key: string, world: number): Level {
  return parseLevel(dailyLevelData(key, world));
}

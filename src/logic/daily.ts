// Reto diario: un nivel nuevo cada día, igual para todo el mundo y sin servidor.
// La fecha es la semilla del generador, así que el mismo día siempre sale el mismo nivel.
import { generateLevel, Rng, type GenParams } from './generator';
import { parseLevel } from './level';
import { toHorizontal } from './orientation';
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

/** Nivel tutorial de cada mecánica: el reto solo la usa si el jugador ya ha pasado de ahí. */
const LEARNED_AT = { caja: 20, filtro: 25, barro: 30, seta: 35, campanilla: 40, hoja: 81 };

/**
 * Mecánicas que puede llevar el reto según el nivel por el que va el jugador
 * (`level`: el primer nivel que le falta). Así nunca le sale algo que no conoce.
 */
export function dailyParams(level: number): GenParams {
  const on = (m: keyof typeof LEARNED_AT): [number, number] => (level > LEARNED_AT[m] ? [0, 1] : [0, 0]);
  return {
    kinds: level > LEARNED_AT.hoja ? ['salmon', 'atun', 'tamago', 'pepino'] : ['salmon', 'atun', 'tamago'],
    items: [3, 5],
    maxSolutions: 1,
    cols: [5, 6],
    rows: [6, 9],
    dispensers: [1, 3],
    switches: [3, 4],
    altChance: level > 5 ? 0.3 : 0,
    twoCustomersChance: level > 10 ? 0.35 : 0,
    goldenChance: level > 15 ? 0.5 : 0,
    boxes: on('caja'),
    filters: on('filtro'),
    muds: on('barro'),
    mushrooms: on('seta'),
    bells: on('campanilla'),
  };
}

/** El nivel del día. Busca uno de dificultad media (ni regalado ni durísimo). */
export function dailyLevelData(key: string, level: number): LevelData {
  const rng = new Rng(hash(`antojitos:${key}`));
  const p = dailyParams(level);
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

export function dailyLevel(key: string, level: number): Level {
  return parseLevel(toHorizontal(dailyLevelData(key, level)));
}

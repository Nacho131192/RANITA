// Economía del juego: gotas de rocío, pistas y racha de días seguidos.
// Funciones puras (sin navegador) para poder probarlas con tests.
import { previousKey } from './daily';

/** Lo que cuesta una pista cuando ya no quedan gratis. */
export const HINT_COST = 10;
/** Pistas gratis cada día. */
export const FREE_HINTS_PER_DAY = 3;
/** Lo que cuesta una hoja de descanso. */
export const LEAF_COST = 40;
/** Máximo de hojas de descanso guardadas. */
export const MAX_LEAVES = 2;
/** Gotas por completar el reto del día. */
export const DAILY_REWARD = 10;
/** Gotas por ver un anuncio en la tienda, y cuántas veces al día. */
export const AD_DROPS = 10;
export const AD_DROPS_PER_DAY = 3;

/** Anuncios por gotas que quedan hoy (`state` guarda el día y cuántos se han visto). */
export function adDropsLeft(state: { day: string; used: number }, today: string): number {
  return state.day === today ? Math.max(0, AD_DROPS_PER_DAY - state.used) : AD_DROPS_PER_DAY;
}

/** Regalo de cada día de la semana de racha (el 7.º es el grande). */
export const CALENDAR = [5, 5, 10, 10, 15, 20, 40];

/** Hitos de racha que regalan un noren (cortina de la cocina). */
export const STREAK_NOREN: { days: number; noren: string }[] = [
  { days: 7, noren: 'girasol' },
  { days: 30, noren: 'arcoiris' },
  { days: 100, noren: 'fuji' },
];

/**
 * Gotas por ganar un nivel: 3 la primera vez y 1 por cada estrella nueva (como mucho 6).
 * Rebajado el 4 de diciembre: a la mesa 17 ya se juntaban más de 900 gotas.
 * Repetir un nivel sin mejorar no da nada (así no compensa repetir el mismo).
 */
export function winReward(prevStars: number, newStars: number): number {
  const first = prevStars === 0 ? 3 : 0;
  return first + Math.max(0, newStars - prevStars);
}

export interface Streak {
  /** Días seguidos recogiendo el regalo. */
  count: number;
  /** La mejor racha (los sombreros de racha no se pierden). */
  best: number;
  /** Último día en que se recogió el regalo (AAAA-MM-DD) o '' si nunca. */
  last: string;
  /** Hojas de descanso guardadas. */
  leaves: number;
  /** Último día en que se regaló la hoja semanal. */
  leafGiven: string;
}

export function newStreak(): Streak {
  return { count: 0, best: 0, last: '', leaves: 1, leafGiven: '' };
}

export type StreakCheck =
  | { kind: 'claimed' } // ya recogido hoy
  | { kind: 'continue' } // ayer se recogió: la racha sigue
  | { kind: 'saved'; leavesUsed: number } // faltaste, pero las hojas la salvan
  | { kind: 'lost'; previous: number } // faltaste demasiado: empieza otra
  | { kind: 'first' }; // primera vez

/** Días que han pasado entre dos fechas AAAA-MM-DD. */
export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

/** Qué pasa con la racha al abrir el juego hoy (no cambia nada). */
export function checkStreak(s: Streak, today: string): StreakCheck {
  if (!s.last) return { kind: 'first' };
  if (s.last === today) return { kind: 'claimed' };
  if (s.last === previousKey(today)) return { kind: 'continue' };
  const missed = daysBetween(s.last, today) - 1;
  if (missed > 0 && missed <= s.leaves) return { kind: 'saved', leavesUsed: missed };
  return { kind: 'lost', previous: s.count };
}

/** Día del calendario semanal (0–6) que toca recoger con esta racha. */
export function calendarDay(count: number): number {
  return count % CALENDAR.length;
}

/**
 * Recoge el regalo de hoy: devuelve la racha nueva y las gotas ganadas.
 * Una vez por semana regala una hoja de descanso (hasta un máximo).
 */
export function claimDay(s: Streak, today: string): { streak: Streak; drops: number; check: StreakCheck; leafGift: boolean } {
  const check = checkStreak(s, today);
  if (check.kind === 'claimed') return { streak: s, drops: 0, check, leafGift: false };
  const next: Streak = { ...s };
  if (check.kind === 'saved') next.leaves -= check.leavesUsed;
  next.count = check.kind === 'continue' || check.kind === 'saved' ? s.count : 0;
  const drops = CALENDAR[calendarDay(next.count)];
  next.count += 1;
  next.best = Math.max(next.best, next.count);
  next.last = today;
  let leafGift = false;
  if ((!s.leafGiven || daysBetween(s.leafGiven, today) >= 7) && next.leaves < MAX_LEAVES) {
    next.leaves += 1;
    next.leafGiven = today;
    leafGift = true;
  } else if (!s.leafGiven) next.leafGiven = today;
  return { streak: next, drops, check, leafGift };
}

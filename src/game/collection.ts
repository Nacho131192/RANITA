// El armario de Rani: sombreros que se ganan jugando (sin compras ni prisas).
import { WORLDS } from '../levels/mundos';
import { dailyCount, isDone, load, totalStars } from './storage';
import type { StringKey } from './i18n';

export type HatId =
  | 'ninguno'
  | 'lazo'
  | 'flores'
  | 'paja'
  | 'seta'
  | 'gorro'
  | 'lana'
  | 'hoja'
  | 'chef'
  | 'corona';

export interface Hat {
  id: HatId;
  /** Cómo se consigue (texto con {n} o {w} si hace falta). */
  how: StringKey;
  n?: number;
  /** Mundo que hay que completar (para el texto). */
  world?: number;
  unlocked: () => boolean;
}

const worldDone = (i: number) => () => isDone(WORLDS[i].last);

export const HATS: Hat[] = [
  { id: 'ninguno', how: 'how_free', unlocked: () => true },
  { id: 'lazo', how: 'how_stars', n: 15, unlocked: () => totalStars() >= 15 },
  { id: 'flores', how: 'how_world', world: 0, unlocked: worldDone(0) },
  { id: 'hoja', how: 'how_daily', n: 3, unlocked: () => dailyCount() >= 3 },
  { id: 'paja', how: 'how_world', world: 1, unlocked: worldDone(1) },
  { id: 'seta', how: 'how_world', world: 2, unlocked: worldDone(2) },
  { id: 'chef', how: 'how_daily', n: 10, unlocked: () => dailyCount() >= 10 },
  { id: 'gorro', how: 'how_world', world: 3, unlocked: worldDone(3) },
  { id: 'lana', how: 'how_world', world: 4, unlocked: worldDone(4) },
  { id: 'corona', how: 'how_stars', n: 250, unlocked: () => totalStars() >= 250 },
];

export function unlockedHats(): HatId[] {
  return HATS.filter((h) => h.unlocked()).map((h) => h.id);
}

/** Sombreros desbloqueados que el jugador aún no ha visto. */
export function newHats(): HatId[] {
  const seen = load().seenHats;
  return unlockedHats().filter((id) => !seen.includes(id));
}

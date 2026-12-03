// La colección de noren: las cortinas de la cocina por donde salen los platos.
// Se ganan jugando (sin compras ni prisas) y la elegida se ve en todos los niveles.
import { WORLDS } from '../levels/mundos';
import { STREAK_NOREN } from '../logic/economy';
import type { StringKey } from './i18n';
import { itemsOf } from './catalog';
import { dailyCount, isDone, load, owns, streak, totalStars } from './storage';

export type NorenId =
  | 'fresa'
  | 'nubes'
  | 'onigiri'
  | 'rayas'
  | 'gatito'
  | 'dragon'
  | 'fuegos'
  | 'estrellas'
  | 'carpa'
  | 'clasico'
  | 'olas'
  | 'sakura'
  | 'bambu'
  | 'koi'
  | 'momiji'
  | 'grulla'
  | 'luna'
  | 'nieve'
  | 'oro'
  | 'girasol'
  | 'arcoiris'
  | 'fuji';

export interface Noren {
  id: NorenId;
  /** Cómo se consigue (texto con {n} o {w} si hace falta). */
  how: StringKey;
  n?: number;
  /** Mundo que hay que completar (para el texto). */
  world?: number;
  unlocked: () => boolean;
}

const worldDone = (i: number) => () => isDone(WORLDS[i].last);

export const NOREN: Noren[] = [
  { id: 'clasico', how: 'how_free', unlocked: () => true },
  { id: 'olas', how: 'how_stars', n: 15, unlocked: () => totalStars() >= 15 },
  { id: 'sakura', how: 'how_world', world: 0, unlocked: worldDone(0) },
  { id: 'bambu', how: 'how_daily', n: 3, unlocked: () => dailyCount() >= 3 },
  { id: 'koi', how: 'how_world', world: 1, unlocked: worldDone(1) },
  { id: 'momiji', how: 'how_world', world: 2, unlocked: worldDone(2) },
  { id: 'grulla', how: 'how_daily', n: 10, unlocked: () => dailyCount() >= 10 },
  { id: 'luna', how: 'how_world', world: 3, unlocked: worldDone(3) },
  { id: 'nieve', how: 'how_world', world: 4, unlocked: worldDone(4) },
  { id: 'oro', how: 'how_stars', n: 250, unlocked: () => totalStars() >= 250 },
  // Hitos de racha (cuenta la mejor racha, así no se pierden).
  ...STREAK_NOREN.map((s) => ({ id: s.noren as NorenId, how: 'how_streak' as StringKey, n: s.days, unlocked: () => streak().best >= s.days })),
  // Los de la tienda: se tienen al comprarlos.
  ...itemsOf('noren').map((i) => ({ id: i.id as NorenId, how: 'how_shop' as StringKey, unlocked: () => owns(i.id) })),
];

export function unlockedNoren(): NorenId[] {
  return NOREN.filter((h) => h.unlocked()).map((h) => h.id);
}

/** Noren desbloqueados que el jugador aún no ha visto. */
export function newNoren(): NorenId[] {
  const seen = load().seenNoren;
  return unlockedNoren().filter((id) => !seen.includes(id));
}

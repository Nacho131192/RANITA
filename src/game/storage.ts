// Guardado de la partida y de los ajustes en el navegador (localStorage).
import { dateKey } from '../logic/daily';
import { DAILY_REWARD, FREE_HINTS_PER_DAY, HINT_COST, LEAF_COST, MAX_LEAVES, claimDay, newStreak, winReward, type Streak } from '../logic/economy';

export interface SaveData {
  version: 2;
  stars: Record<number, number>;
  settings: { sound: boolean; music: boolean; vibration: boolean; lang: 'es' | 'en' };
  /** Sombrero que lleva Rani. */
  hat: string;
  /** Sombreros que el jugador ya ha visto desbloqueados (para marcar los nuevos). */
  seenHats: string[];
  /** Días con el reto diario completado (AAAA-MM-DD). */
  dailyDone: string[];
  /** Mundos cuya presentación ya se ha mostrado. */
  seenWorlds: number[];
  /** Gotas de rocío (la moneda del juego). */
  drops: number;
  /** Pistas gratis usadas hoy. */
  hints: { day: string; used: number };
  /** Racha de días seguidos. */
  streak: Streak;
}

const KEY = 'antojitos.save.v2';
const OLD_KEY = 'antojitos.save.v1';

function defaults(): SaveData {
  const lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  return {
    version: 2,
    stars: {},
    settings: { sound: true, music: true, vibration: true, lang },
    hat: 'ninguno',
    seenHats: ['ninguno'],
    dailyDone: [],
    seenWorlds: [],
    drops: 30,
    hints: { day: '', used: 0 },
    streak: newStreak(),
  };
}

let cache: SaveData | null = null;

export function load(): SaveData {
  if (cache) return cache;
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as SaveData) : null;
    if (parsed && parsed.version === 2) {
      cache = { ...d, ...parsed, settings: { ...d.settings, ...parsed.settings } };
    } else {
      // Partida de la versión anterior: los niveles se han renumerado, así que solo se conservan los ajustes.
      const old = localStorage.getItem(OLD_KEY);
      const oldSettings = old ? (JSON.parse(old) as { settings?: Partial<SaveData['settings']> }).settings : undefined;
      cache = { ...d, settings: { ...d.settings, ...oldSettings } };
    }
  } catch {
    cache = d;
  }
  return cache;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(load()));
  } catch {
    /* modo privado o sin espacio: el juego sigue funcionando */
  }
}

export function starsOf(levelId: number): number {
  return load().stars[levelId] ?? 0;
}

/** Guarda las estrellas y devuelve las gotas ganadas. */
export function recordStars(levelId: number, stars: number): number {
  const data = load();
  const prev = data.stars[levelId] ?? 0;
  const reward = winReward(prev, stars);
  if (stars > prev) data.stars[levelId] = stars;
  data.drops += reward;
  save();
  return reward;
}

/** Se desbloquea el nivel siguiente al último completado. */
export function isUnlocked(levelId: number): boolean {
  return levelId === 1 || starsOf(levelId - 1) > 0;
}

export function isDone(levelId: number): boolean {
  return starsOf(levelId) > 0;
}

export function totalStars(): number {
  return Object.values(load().stars).reduce((a, b) => a + b, 0);
}

export function starsBetween(first: number, last: number): number {
  let n = 0;
  for (let i = first; i <= last; i++) n += starsOf(i);
  return n;
}

/** El primer nivel sin completar (o el último si está todo hecho). */
export function nextLevel(total: number): number {
  for (let i = 1; i <= total; i++) if (!isDone(i)) return i;
  return total;
}

export function settings() {
  return load().settings;
}

export function setSetting<K extends keyof SaveData['settings']>(key: K, value: SaveData['settings'][K]) {
  load().settings[key] = value;
  save();
}

export function resetProgress() {
  const data = load();
  data.stars = {};
  data.dailyDone = [];
  data.hat = 'ninguno';
  data.seenHats = ['ninguno'];
  data.seenWorlds = [];
  data.drops = 30;
  data.hints = { day: '', used: 0 };
  data.streak = newStreak();
  save();
}

// ---------------------------------------------------------------- Reto diario

export function dailyDoneToday(): boolean {
  return load().dailyDone.includes(dateKey());
}

/** Marca el reto de hoy como hecho y devuelve las gotas ganadas (solo la primera vez). */
export function recordDaily(): number {
  const data = load();
  const k = dateKey();
  if (data.dailyDone.includes(k)) return 0;
  data.dailyDone.push(k);
  data.drops += DAILY_REWARD;
  save();
  return DAILY_REWARD;
}

export function dailyCount(): number {
  return load().dailyDone.length;
}

// ---------------------------------------------------------------- Armario y mundos

export function currentHat(): string {
  return load().hat;
}

export function setHat(id: string) {
  load().hat = id;
  save();
}

export function markHatsSeen(ids: string[]) {
  const data = load();
  for (const id of ids) if (!data.seenHats.includes(id)) data.seenHats.push(id);
  save();
}

export function worldSeen(i: number): boolean {
  return load().seenWorlds.includes(i);
}

export function markWorldSeen(i: number) {
  const data = load();
  if (!data.seenWorlds.includes(i)) data.seenWorlds.push(i);
  save();
}

// ---------------------------------------------------------------- Gotas y pistas

export function drops(): number {
  return load().drops;
}

export function addDrops(n: number) {
  load().drops += n;
  save();
}

/** Pistas gratis que quedan hoy. */
export function freeHintsLeft(): number {
  const h = load().hints;
  return h.day === dateKey() ? Math.max(0, FREE_HINTS_PER_DAY - h.used) : FREE_HINTS_PER_DAY;
}

/**
 * Intenta pagar una pista: primero las gratis del día, luego con gotas.
 * Devuelve cómo se pagó o null si no hay con qué.
 */
export function payHint(): 'free' | 'drops' | null {
  const data = load();
  const today = dateKey();
  if (data.hints.day !== today) data.hints = { day: today, used: 0 };
  if (data.hints.used < FREE_HINTS_PER_DAY) {
    data.hints.used++;
    save();
    return 'free';
  }
  if (data.drops >= HINT_COST) {
    data.drops -= HINT_COST;
    save();
    return 'drops';
  }
  return null;
}

// ---------------------------------------------------------------- Racha

export function streak(): Streak {
  return load().streak;
}

/** Recoge el regalo de hoy (si toca) y suma sus gotas. */
export function claimToday() {
  const data = load();
  const r = claimDay(data.streak, dateKey());
  data.streak = r.streak;
  data.drops += r.drops;
  save();
  return r;
}

export function buyLeaf(): boolean {
  const data = load();
  if (data.drops < LEAF_COST || data.streak.leaves >= MAX_LEAVES) return false;
  data.drops -= LEAF_COST;
  data.streak.leaves++;
  save();
  return true;
}

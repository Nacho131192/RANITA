// Guardado de la partida y de los ajustes en el navegador (localStorage).
import { dateKey } from '../logic/daily';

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

export function recordStars(levelId: number, stars: number) {
  const data = load();
  if (stars > (data.stars[levelId] ?? 0)) data.stars[levelId] = stars;
  save();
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
  save();
}

// ---------------------------------------------------------------- Reto diario

export function dailyDoneToday(): boolean {
  return load().dailyDone.includes(dateKey());
}

export function recordDaily() {
  const data = load();
  const k = dateKey();
  if (!data.dailyDone.includes(k)) data.dailyDone.push(k);
  save();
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

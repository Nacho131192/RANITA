// Guardado de la partida y de los ajustes en el navegador (localStorage).

export interface SaveData {
  version: 1;
  stars: Record<number, number>;
  settings: { sound: boolean; music: boolean; vibration: boolean; lang: 'es' | 'en' };
}

const KEY = 'antojitos.save.v1';

function defaults(): SaveData {
  const lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  return { version: 1, stars: {}, settings: { sound: true, music: true, vibration: true, lang } };
}

let cache: SaveData | null = null;

export function load(): SaveData {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as SaveData) : null;
    cache = parsed && parsed.version === 1 ? { ...defaults(), ...parsed, settings: { ...defaults().settings, ...parsed.settings } } : defaults();
  } catch {
    cache = defaults();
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

export function totalStars(): number {
  return Object.values(load().stars).reduce((a, b) => a + b, 0);
}

export function settings() {
  return load().settings;
}

export function setSetting<K extends keyof SaveData['settings']>(key: K, value: SaveData['settings'][K]) {
  load().settings[key] = value;
  save();
}

export function resetProgress() {
  load().stars = {};
  save();
}

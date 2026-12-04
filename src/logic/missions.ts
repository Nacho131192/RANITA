// Misiones del día, premio semanal, bote de propinas y oferta del día (sin Phaser, con tests).

/** Lo que pasa en el juego y puede contar para una misión. */
export type GameEvent =
  | { type: 'serve'; kind: string; customer: string }
  | { type: 'toro'; customer: string }
  | { type: 'win'; noHint: boolean; firstTry: boolean; stars: number; daily: boolean };

export type MissionKind = 'serve' | 'serveBy' | 'toro' | 'win' | 'winNoHint' | 'winFirst' | 'stars' | 'daily';

export interface Mission {
  kind: MissionKind;
  /** Cuántas veces hay que hacerlo. */
  of: number;
  /** Gotas de premio. */
  reward: number;
  /** Pieza (salmon, atun…) o cliente (tanaka…) cuando la misión lo pide. */
  what?: string;
}

/** Gotas de las misiones fácil, media y difícil. */
export const MISSION_REWARDS = [8, 12, 20] as const;

/** Misiones necesarias en una semana para el premio. */
export const WEEKLY_GOAL = 15;
/** Complemento que se gana con el premio semanal (no se vende). */
export const WEEKLY_PRIZE = 'nigiri';

/** Generador pseudoaleatorio sencillo con semilla (el mismo día, las mismas misiones). */
function seeded(key: string) {
  let s = 0;
  for (const ch of key) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Las tres misiones de un día: una fácil, una media y una difícil (ver MISSION_REWARDS).
 * `reached` es la mesa a la que ha llegado el jugador: no se piden cosas que aún no ha visto
 * (el toro sale desde la mesa 15 y el pepino desde la 81).
 */
export function missionsFor(day: string, reached: number): Mission[] {
  const rnd = seeded('misiones-' + day);
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const kinds = reached >= 81 ? ['salmon', 'atun', 'tamago', 'pepino'] : ['salmon', 'atun', 'tamago'];
  const people = ['tanaka', 'kenta', 'mika', 'haru'];
  const easy: Mission[] = [
    { kind: 'serve', what: pick(kinds), of: 10, reward: MISSION_REWARDS[0] },
    { kind: 'win', of: 2, reward: MISSION_REWARDS[0] },
    { kind: 'stars', of: 4, reward: MISSION_REWARDS[0] },
  ];
  const mid: Mission[] = [
    { kind: 'winNoHint', of: 3, reward: MISSION_REWARDS[1] },
    { kind: 'serveBy', what: pick(people), of: 8, reward: MISSION_REWARDS[1] },
    { kind: 'daily', of: 1, reward: MISSION_REWARDS[1] },
  ];
  const hard: Mission[] = [{ kind: 'winFirst', of: 3, reward: MISSION_REWARDS[2] }, { kind: 'serve', what: pick(kinds), of: 25, reward: MISSION_REWARDS[2] }, { kind: 'win', of: 5, reward: MISSION_REWARDS[2] }];
  if (reached >= 15) hard.push({ kind: 'toro', what: pick(people), of: 2, reward: MISSION_REWARDS[2] });
  return [pick(easy), pick(mid), pick(hard)];
}

/** Cuánto avanza una misión con un suceso del juego. */
export function advance(m: Mission, e: GameEvent): number {
  switch (m.kind) {
    case 'serve':
      return e.type === 'serve' && e.kind === m.what ? 1 : 0;
    case 'serveBy':
      return (e.type === 'serve' || e.type === 'toro') && e.customer === m.what ? 1 : 0;
    case 'toro':
      return e.type === 'toro' && e.customer === m.what ? 1 : 0;
    case 'win':
      return e.type === 'win' ? 1 : 0;
    case 'winNoHint':
      return e.type === 'win' && e.noHint ? 1 : 0;
    case 'winFirst':
      return e.type === 'win' && e.firstTry ? 1 : 0;
    case 'stars':
      return e.type === 'win' ? e.stars : 0;
    case 'daily':
      return e.type === 'win' && e.daily ? 1 : 0;
  }
}

export interface MissionsState {
  day: string;
  list: Mission[];
  progress: number[];
  /** Semana (lunes, AAAA-MM-DD), misiones hechas en ella y si ya se dio el premio. */
  week: string;
  weekDone: number;
  prized: boolean;
}

/** Lunes de la semana de un día (AAAA-MM-DD). */
export function weekKey(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Al cambiar de día (o de semana) se renuevan las misiones (o el contador semanal). */
export function refreshMissions(st: MissionsState | null, day: string, reached: number): MissionsState {
  const week = weekKey(day);
  const base = st && st.week === week ? st : { day: '', list: [], progress: [], week, weekDone: 0, prized: false };
  if (base.day === day && base.list.length) return base;
  const list = missionsFor(day, reached);
  return { ...base, day, list, progress: list.map(() => 0) };
}

/**
 * Aplica un suceso. Devuelve el estado nuevo, las gotas ganadas y si se ha ganado el premio semanal.
 */
export function applyEvent(st: MissionsState, e: GameEvent): { state: MissionsState; drops: number; completed: number[]; prize: boolean } {
  let drops = 0;
  const completed: number[] = [];
  const progress = st.list.map((m, i) => {
    const before = st.progress[i];
    if (before >= m.of) return before;
    const after = Math.min(m.of, before + advance(m, e));
    if (after >= m.of) {
      drops += m.reward;
      completed.push(i);
    }
    return after;
  });
  const weekDone = st.weekDone + completed.length;
  const prize = !st.prized && weekDone >= WEEKLY_GOAL;
  return { state: { ...st, progress, weekDone, prized: st.prized || prize }, drops, completed, prize };
}

// ---------------------------------------------------------------- Bote de propinas

/** El bote se llena en 8 horas hasta 12 gotas (una cada 40 minutos). */
export const TIPS_MAX = 12;
export const TIPS_HOURS = 8;

export function tipsAvailable(lastCollect: number, now: number): number {
  if (!lastCollect || now <= lastCollect) return 0;
  const per = (TIPS_HOURS * 3600 * 1000) / TIPS_MAX;
  return Math.min(TIPS_MAX, Math.floor((now - lastCollect) / per));
}

// ---------------------------------------------------------------- Oferta del día

export const OFFER_DISCOUNT = 0.3;

/** Precio con descuento, redondeado a 5 gotas. */
export function offerPrice(price: number): number {
  return Math.max(5, Math.round((price * (1 - OFFER_DISCOUNT)) / 5) * 5);
}

/** La oferta de hoy: una cosa que el jugador aún no tiene (o null si ya lo tiene todo). */
export function offerOf<T extends { id: string }>(day: string, items: T[], owned: string[]): T | null {
  const free = items.filter((i) => !owned.includes(i.id));
  if (!free.length) return null;
  const rnd = seeded('oferta-' + day);
  return free[Math.floor(rnd() * free.length)];
}

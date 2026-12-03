// Los cinco mundos del juego. Las reglas son las mismas en todos; cambia la
// ambientación y cada uno presenta alguna mecánica nueva con su tutorial.

export type WorldKey = 'charca' | 'huerto' | 'bosque' | 'noche' | 'nieve';

export interface World {
  index: number;
  key: WorldKey;
  first: number;
  last: number;
  /** Niveles tutoriales que presentan algo nuevo en este mundo. */
  intros: { level: number; mechanic: Mechanic }[];
}

export type Mechanic = 'desvio' | 'alterno' | 'dosranas' | 'dorada' | 'caja' | 'filtro' | 'barro' | 'seta' | 'campanilla';

export const WORLDS: World[] = [
  {
    index: 0,
    key: 'charca',
    first: 1,
    last: 20,
    intros: [
      { level: 1, mechanic: 'desvio' },
      { level: 4, mechanic: 'alterno' },
      { level: 6, mechanic: 'dosranas' },
      { level: 7, mechanic: 'dorada' },
      { level: 16, mechanic: 'caja' },
    ],
  },
  {
    index: 1,
    key: 'huerto',
    first: 21,
    last: 40,
    intros: [
      { level: 21, mechanic: 'filtro' },
      { level: 31, mechanic: 'barro' },
    ],
  },
  { index: 2, key: 'bosque', first: 41, last: 60, intros: [{ level: 41, mechanic: 'seta' }] },
  { index: 3, key: 'noche', first: 61, last: 80, intros: [{ level: 61, mechanic: 'campanilla' }] },
  { index: 4, key: 'nieve', first: 81, last: 100, intros: [] },
];

export const TOTAL_LEVELS = WORLDS[WORLDS.length - 1].last;

export function worldOf(levelId: number): World {
  return WORLDS.find((w) => levelId >= w.first && levelId <= w.last) ?? WORLDS[WORLDS.length - 1];
}

export function introAt(levelId: number): Mechanic | undefined {
  return worldOf(levelId).intros.find((i) => i.level === levelId)?.mechanic;
}

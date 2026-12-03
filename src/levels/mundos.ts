// Los cinco restaurantes (mundos) del juego. Las reglas son las mismas en todos;
// cambia la ambientación y los primeros presentan las mecánicas con su tutorial.

export type WorldKey = 'mercado' | 'barrio' | 'jardin' | 'noche' | 'nieve';

export interface World {
  index: number;
  key: WorldKey;
  first: number;
  last: number;
  /** Niveles tutoriales que presentan algo nuevo en este mundo. */
  intros: { level: number; mechanic: Mechanic }[];
}

export type Mechanic = 'desvio' | 'alterno' | 'clientes' | 'toro' | 'caja' | 'filtro' | 'barro' | 'seta' | 'campanilla';

export const WORLDS: World[] = [
  {
    index: 0,
    key: 'mercado',
    first: 1,
    last: 20,
    intros: [
      { level: 1, mechanic: 'desvio' },
      { level: 5, mechanic: 'alterno' },
      { level: 10, mechanic: 'clientes' },
      { level: 15, mechanic: 'toro' },
      { level: 20, mechanic: 'caja' },
    ],
  },
  {
    index: 1,
    key: 'barrio',
    first: 21,
    last: 40,
    intros: [
      { level: 25, mechanic: 'filtro' },
      { level: 30, mechanic: 'barro' },
      { level: 35, mechanic: 'seta' },
      { level: 40, mechanic: 'campanilla' },
    ],
  },
  { index: 2, key: 'jardin', first: 41, last: 60, intros: [] },
  { index: 3, key: 'noche', first: 61, last: 80, intros: [] },
  { index: 4, key: 'nieve', first: 81, last: 100, intros: [] },
];

export const TOTAL_LEVELS = WORLDS[WORLDS.length - 1].last;

export function worldOf(levelId: number): World {
  return WORLDS.find((w) => levelId >= w.first && levelId <= w.last) ?? WORLDS[WORLDS.length - 1];
}

export function introAt(levelId: number): Mechanic | undefined {
  return worldOf(levelId).intros.find((i) => i.level === levelId)?.mechanic;
}

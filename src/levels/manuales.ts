import type { LevelData } from '../logic/types';
import raw from './niveles.json';

/** Niveles diseñados a mano (tutoriales y presentaciones de cada mecánica). */
export const LEVEL_DATA = raw as unknown as LevelData[];

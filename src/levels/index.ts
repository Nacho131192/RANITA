import { parseLevel } from '../logic/level';
import type { Level, LevelData } from '../logic/types';
import raw from './niveles.json';

export const LEVEL_DATA = raw as unknown as LevelData[];
export const LEVELS: Level[] = LEVEL_DATA.map(parseLevel);

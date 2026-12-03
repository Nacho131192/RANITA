import { parseLevel } from '../logic/level';
import type { Level, LevelData } from '../logic/types';
import generated from './generados.json';
import { LEVEL_DATA as MANUAL } from './manuales';

/** Todos los niveles: primero los manuales y después los generados (npm run generar). */
export const LEVEL_DATA: LevelData[] = [...MANUAL, ...(generated as unknown as LevelData[])];
export const LEVELS: Level[] = LEVEL_DATA.map(parseLevel);

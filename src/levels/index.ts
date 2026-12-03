import { parseLevel } from '../logic/level';
import { toHorizontal } from '../logic/orientation';
import type { Level, LevelData } from '../logic/types';
import generated from './generados.json';
import { LEVEL_DATA as MANUAL } from './manuales';

/**
 * Todos los niveles, ordenados por número. Los manuales (tutoriales) tienen su
 * número fijo; los generados (npm run generar) rellenan los huecos entre ellos.
 */
export const LEVEL_DATA: LevelData[] = [...MANUAL, ...(generated as unknown as LevelData[])].sort((a, b) => a.id - b.id);
/** Los niveles se guardan en vertical y se juegan en horizontal (ver src/logic/orientation.ts). */
export const LEVELS: Level[] = LEVEL_DATA.map((d) => parseLevel(toHorizontal(d)));

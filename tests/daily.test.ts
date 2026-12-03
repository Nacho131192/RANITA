import { describe, expect, it } from 'vitest';
import { dailyLevelData, dateKey, previousKey } from '../src/logic/daily';
import { parseLevel } from '../src/logic/level';
import { analyze } from '../src/logic/solver';

describe('reto diario', () => {
  it('el mismo día da siempre el mismo nivel, y otro día otro distinto', () => {
    expect(dailyLevelData('2026-12-03', 2)).toEqual(dailyLevelData('2026-12-03', 2));
    expect(dailyLevelData('2026-12-04', 2).map).not.toEqual(dailyLevelData('2026-12-03', 2).map);
  });

  it('es un nivel válido para cualquier avance del jugador', () => {
    for (const day of ['2026-01-01', '2026-06-15', '2027-02-28']) {
      for (let w = 0; w < 5; w++) {
        const a = analyze(parseLevel(dailyLevelData(day, w)));
        expect(a.problems).toEqual([]);
      }
    }
  });

  it('no usa mecánicas que el jugador aún no conoce', () => {
    const lv = parseLevel(dailyLevelData('2026-03-03', 0));
    expect(lv.grid.flat().some((c) => c.kind === 'bell' || c.kind === 'mushroom' || c.kind === 'mud' || (c.kind === 'switch' && c.filter))).toBe(false);
  });

  it('fechas', () => {
    expect(dateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(previousKey('2026-03-01')).toBe('2026-02-28');
  });
});

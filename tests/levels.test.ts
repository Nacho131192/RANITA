import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { TOTAL_LEVELS, WORLDS, worldOf } from '../src/levels/mundos';
import { analyze } from '../src/logic/solver';
import type { Level } from '../src/logic/types';

/** Primera aparición permitida de cada mecánica (su nivel tutorial). */
const FIRST: Record<string, number> = { caja: 16, filtro: 21, barro: 31, seta: 41, campanilla: 61 };

function mechanicsOf(level: Level): string[] {
  const out = new Set<string>();
  for (const cell of level.grid.flat()) {
    if (cell.kind === 'box') out.add('caja');
    if (cell.kind === 'mud') out.add('barro');
    if (cell.kind === 'mushroom') out.add('seta');
    if (cell.kind === 'bell') out.add('campanilla');
    if (cell.kind === 'switch' && cell.filter) out.add('filtro');
  }
  return [...out];
}

describe('niveles', () => {
  it(`hay ${TOTAL_LEVELS} niveles con ids consecutivos desde 1`, () => {
    expect(LEVELS.map((l) => l.id)).toEqual(Array.from({ length: TOTAL_LEVELS }, (_, i) => i + 1));
  });

  it('los mundos cubren todos los niveles sin huecos', () => {
    WORLDS.forEach((w, i) => expect(w.first).toBe(i === 0 ? 1 : WORLDS[i - 1].last + 1));
    for (const l of LEVELS) expect(worldOf(l.id).first).toBeLessThanOrEqual(l.id);
  });

  it('ninguna mecánica aparece antes de su tutorial, y cada tutorial la tiene', () => {
    for (const l of LEVELS) for (const m of mechanicsOf(l)) expect(l.id, `${m} en el nivel ${l.id}`).toBeGreaterThanOrEqual(FIRST[m]);
    for (const [m, id] of Object.entries(FIRST)) expect(mechanicsOf(LEVELS[id - 1])).toContain(m);
  });

  for (const level of LEVELS) {
    it(`el nivel ${level.id} es válido, tiene solución y no se gana sin tocar nada`, () => {
      const a = analyze(level);
      expect(a.problems).toEqual([]);
      expect(a.solutions.length).toBeGreaterThan(0);
      expect(level.cols).toBeLessThanOrEqual(7);
    });
  }
});

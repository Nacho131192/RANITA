import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { analyze } from '../src/logic/solver';

describe('niveles', () => {
  it('los ids son consecutivos desde 1', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(LEVELS.map((_, i) => i + 1));
  });

  for (const level of LEVELS) {
    it(`el nivel ${level.id} es válido, tiene solución y no se gana sin tocar nada`, () => {
      const a = analyze(level);
      expect(a.problems).toEqual([]);
      expect(a.solutions.length).toBeGreaterThan(0);
    });
  }
});

import { describe, expect, it } from 'vitest';
import { generateLevel, generateTier, Rng, type GenParams } from '../src/logic/generator';
import { parseLevel } from '../src/logic/level';
import { simulate } from '../src/logic/simulation';
import { analyze, unusedCells } from '../src/logic/solver';

const params: GenParams = {
  cols: [5, 7],
  rows: [5, 8],
  dispensers: [1, 3],
  switches: [2, 4],
  altChance: 0.4,
  twoCustomersChance: 0.3,
  goldenChance: 0.3,
  kinds: ['salmon', 'atun', 'tamago'],
  items: [3, 5],
  maxSolutions: 2,
};

describe('generador', () => {
  it('es reproducible con la misma semilla', () => {
    const a = generateTier(7, params, 4, 20);
    const b = generateTier(7, params, 4, 20);
    expect(a.map((c) => c.data)).toEqual(b.map((c) => c.data));
  });

  it('todo lo que genera es un nivel válido, con solución y donde cada desvío importa', () => {
    const rng = new Rng(42);
    let ok = 0;
    for (let i = 0; i < 4000 && ok < 30; i++) {
      const cand = generateLevel(rng, params);
      if (!cand) continue;
      ok++;
      const level = parseLevel(cand.data);
      const a = analyze(level);
      expect(a.problems).toEqual([]);
      expect(a.solutions.length).toBeGreaterThan(0);
      expect(a.solutions.length).toBeLessThanOrEqual(params.maxSolutions);
      for (const sol of a.solutions) {
        sol.forEach((_, k) => {
          const flipped = [...sol];
          flipped[k] = 1 - flipped[k];
          // Si hay dos soluciones, una puede ser la otra con un desvío cambiado.
          if (!a.solutions.some((s) => s.join('') === flipped.join(''))) expect(simulate(level, flipped).win).toBe(false);
        });
      }
      expect(level.cols).toBeLessThanOrEqual(7);
      expect(unusedCells(level)).toEqual([]);
    }
    expect(ok).toBe(30);
  });

  it('coloca cajas y filtros cuando se le piden, y cada caja cambia lo que reciben las ranas', () => {
    const rng = new Rng(9);
    const p: GenParams = { ...params, boxes: [1, 1], filters: [1, 1], switches: [2, 3] };
    let ok = 0;
    for (let i = 0; i < 20000 && ok < 10; i++) {
      const cand = generateLevel(rng, p);
      if (!cand) continue;
      ok++;
      expect(cand.metrics.boxes).toBe(1);
      expect(cand.metrics.filters).toBe(1);
      const level = parseLevel(cand.data);
      expect(analyze(level).problems).toEqual([]);
      expect(level.grid.flat().some((c) => c.kind === 'switch' && c.filter)).toBe(true);
    }
    expect(ok).toBe(10);
  });

  it('coloca barro, setas y campanillas, y todas cambian lo que reciben las ranas', () => {
    for (const [key, extra] of [
      ['muds', { muds: [1, 1], dispensers: [2, 3] }],
      ['mushrooms', { mushrooms: [1, 1] }],
      ['bells', { bells: [1, 1] }],
    ] as const) {
      const rng = new Rng(3);
      const p = { ...params, ...extra } as GenParams;
      let ok = 0;
      for (let i = 0; i < 40000 && ok < 6; i++) {
        const cand = generateLevel(rng, p);
        if (!cand) continue;
        ok++;
        expect(cand.metrics[key]).toBe(1);
        expect(analyze(parseLevel(cand.data)).problems).toEqual([]);
      }
      expect(ok).toBe(6);
    }
  });

  it('ordena de más fácil a más difícil (con picos)', () => {
    const tier = generateTier(11, params, 8, 60);
    const firstHalf = tier.slice(0, 4).reduce((a, c) => a + c.score, 0);
    const secondHalf = tier.slice(4).reduce((a, c) => a + c.score, 0);
    expect(secondHalf).toBeGreaterThan(firstHalf);
  });
});

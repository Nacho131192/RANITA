import { describe, expect, it } from 'vitest';
import { parseLevel } from '../src/logic/level';
import { simulate, Simulation } from '../src/logic/simulation';
import { analyze, hint } from '../src/logic/solver';
import type { LevelData } from '../src/logic/types';

// Un desvío: a la izquierda va a la cesta, a la derecha a la rana.
const oneSwitch: LevelData = {
  id: 0,
  map: ['..A..', '..v..', '.vsv.', '.v.v.', '.X.F.'],
  switches: [{ outs: ['L', 'R'] }],
  dispensers: { A: ['fresa', 'fresa'] },
  cravings: { F: ['fresa', 'fresa'] },
  basket: 3,
};

describe('simulación', () => {
  it('gana cuando el desvío apunta a la rana', () => {
    const out = simulate(parseLevel(oneSwitch), [1]);
    expect(out.win).toBe(true);
  });

  it('pierde por hambre si todo va a la cesta', () => {
    const out = simulate(parseLevel(oneSwitch), [0]);
    expect(out).toMatchObject({ win: false, reason: 'hungry', basket: 2 });
  });

  it('se desborda la cesta', () => {
    const out = simulate(parseLevel({ ...oneSwitch, basket: 1 }), [0]);
    expect(out).toMatchObject({ win: false, reason: 'overflow' });
  });

  it('la rana rechaza lo que no toca', () => {
    const lvl = parseLevel({ ...oneSwitch, dispensers: { A: ['mosca', 'fresa'] } });
    expect(simulate(lvl, [1])).toMatchObject({ win: false, reason: 'wrong' });
  });

  it('la rana llena no quiere más', () => {
    const lvl = parseLevel({ ...oneSwitch, cravings: { F: ['fresa'] } });
    expect(simulate(lvl, [1])).toMatchObject({ win: false, reason: 'full' });
  });

  it('el desvío alterno reparte un ingrediente a cada lado', () => {
    const lvl = parseLevel({
      ...oneSwitch,
      map: ['..A..', '..v..', '.vav.', '.v.v.', '.X.F.'],
      dispensers: { A: ['mosca', 'fresa', 'mosca', 'fresa'] },
    });
    expect(simulate(lvl, [0]).win).toBe(true);
    expect(simulate(lvl, [1]).win).toBe(false);
  });

  it('la mosca dorada no rompe el antojo y cuenta como extra', () => {
    const lvl = parseLevel({ ...oneSwitch, dispensers: { A: ['fresa', 'dorada', 'fresa'] } });
    expect(simulate(lvl, [1])).toMatchObject({ win: true, golden: true });
  });

  it('detecta que un ingrediente se cae al vacío', () => {
    const lvl = parseLevel({ ...oneSwitch, map: ['..A..', '..v..', '..sv.', '...v.', '...F.'] });
    expect(simulate(lvl, [0])).toMatchObject({ win: false, reason: 'fell' });
  });

  it('es determinista', () => {
    const lvl = parseLevel(oneSwitch);
    const a = new Simulation(lvl, [1]);
    const b = new Simulation(lvl, [1]);
    const ev = (s: Simulation) => {
      const all = [];
      while (!s.done) all.push(...s.step());
      return JSON.stringify(all);
    };
    expect(ev(a)).toBe(ev(b));
  });

  it('dos cintas que se juntan no pisan ingredientes', () => {
    const lvl = parseLevel({
      id: 0,
      map: ['A.B', 'v.v', '>v<', '.F.'],
      switches: [],
      dispensers: { A: ['fresa'], B: ['arandano'] },
      cravings: { F: ['fresa', 'arandano'] },
      basket: 0,
    });
    // A y B llegan a la vez al cruce: pasa primero el más antiguo (A).
    expect(simulate(lvl, []).win).toBe(true);
  });
});

describe('solucionador', () => {
  it('encuentra la única solución y da pistas', () => {
    const lvl = parseLevel(oneSwitch);
    const a = analyze(lvl);
    expect(a.solutions).toEqual([[1]]);
    expect(a.problems).toEqual([]);
    expect(hint(lvl, [0])).toEqual({ switchId: 0, state: 1 });
    expect(hint(lvl, [1])).toBeNull();
  });

  it('avisa de desvíos que apuntan al vacío', () => {
    const lvl = parseLevel({ ...oneSwitch, map: ['..A..', '..v..', '..sv.', '...v.', '...F.'] });
    expect(analyze(lvl).problems.some((p) => p.includes('vacío'))).toBe(true);
  });
});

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
  dispensers: { A: ['mosca', 'mosca'] },
  cravings: { F: ['mosca', 'mosca'] },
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
    const lvl = parseLevel({ ...oneSwitch, dispensers: { A: ['caracol', 'mosca'] } });
    expect(simulate(lvl, [1])).toMatchObject({ win: false, reason: 'wrong' });
  });

  it('la rana llena no quiere más', () => {
    const lvl = parseLevel({ ...oneSwitch, cravings: { F: ['mosca'] } });
    expect(simulate(lvl, [1])).toMatchObject({ win: false, reason: 'full' });
  });

  it('el desvío alterno reparte un ingrediente a cada lado', () => {
    const lvl = parseLevel({
      ...oneSwitch,
      map: ['..A..', '..v..', '.vav.', '.v.v.', '.X.F.'],
      dispensers: { A: ['caracol', 'mosca', 'caracol', 'mosca'] },
    });
    expect(simulate(lvl, [0]).win).toBe(true);
    expect(simulate(lvl, [1]).win).toBe(false);
  });

  it('la mosca dorada no rompe el antojo y cuenta como extra', () => {
    const lvl = parseLevel({ ...oneSwitch, dispensers: { A: ['mosca', 'dorada', 'mosca'] } });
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
      dispensers: { A: ['mosca'], B: ['mariquita'] },
      cravings: { F: ['mosca', 'mariquita'] },
      basket: 0,
    });
    // A y B llegan a la vez al cruce: pasa primero el más antiguo (A).
    expect(simulate(lvl, []).win).toBe(true);
  });
});

// Caja de espera: por la izquierda, los ingredientes pasan por la caja; por la derecha, directos.
const boxLevel: LevelData = {
  id: 0,
  map: ['...A...', '...v...', '..vsv..', '..c.v..', '..>v<..', '...F...'],
  switches: [{ outs: ['L', 'R'] }],
  dispensers: { A: ['mariquita', 'mosca', 'mariquita', 'mosca'] },
  cravings: { F: ['mosca', 'mariquita', 'mosca', 'mariquita'] },
  basket: 0,
};

describe('caja de espera', () => {
  it('cambia el orden de cada pareja de ingredientes', () => {
    const lvl = parseLevel(boxLevel);
    expect(simulate(lvl, [0]).win).toBe(true);
    expect(simulate(lvl, [1])).toMatchObject({ win: false, reason: 'wrong' });
  });

  it('guarda y suelta (eventos para animarla)', () => {
    const sim = new Simulation(parseLevel(boxLevel), [0]);
    const all = [];
    while (!sim.done) all.push(...sim.step());
    expect(all.filter((e) => e.type === 'hold')).toHaveLength(2);
    expect(all.filter((e) => e.type === 'release')).toHaveLength(2);
  });

  it('si no llega nadie más, suelta lo que guarda al final', () => {
    const lvl = parseLevel({ ...boxLevel, dispensers: { A: ['mariquita', 'mosca', 'mariquita'] }, cravings: { F: ['mosca', 'mariquita', 'mariquita'] } });
    expect(simulate(lvl, [0]).win).toBe(true);
  });

  it('el solucionador no ve bucles ni problemas', () => {
    const a = analyze(parseLevel({ ...boxLevel, start: [1] }));
    expect(a.problems).toEqual([]);
    expect(a.solutions).toEqual([[0]]);
  });
});

// Filtro: en estado 0, lo que vuela va a la izquierda (rana) y lo demás a la derecha (cesta).
const filterLevel: LevelData = {
  id: 0,
  map: ['..A..', '..v..', '.vfv.', '.v.v.', '.F.X.'],
  switches: [{ outs: ['L', 'R'] }],
  dispensers: { A: ['mosca', 'caracol', 'mariquita', 'hoja', 'dorada'] },
  cravings: { F: ['mosca', 'mariquita'] },
  basket: 2,
};

describe('filtro', () => {
  it('separa lo que vuela de lo que no', () => {
    const lvl = parseLevel(filterLevel);
    // La mosca dorada también vuela: llega a la rana.
    expect(simulate(lvl, [0])).toMatchObject({ win: true, basket: 2, golden: true });
  });

  it('dado la vuelta, manda los caracoles a la rana', () => {
    expect(simulate(parseLevel(filterLevel), [1])).toMatchObject({ win: false, reason: 'wrong' });
  });

  it('no cambia solo aunque pasen ingredientes', () => {
    const sim = new Simulation(parseLevel(filterLevel), [0]);
    const all = [];
    while (!sim.done) all.push(...sim.step());
    expect(all.some((e) => e.type === 'switch')).toBe(false);
    expect(sim.switchState).toEqual([0]);
  });
});

describe('barro', () => {
  const base: LevelData = {
    id: 0,
    map: ['A.B', 'v.v', '>v<', '.F.'],
    switches: [],
    dispensers: { A: ['mosca'], B: ['mariquita'] },
    cravings: { F: ['mariquita', 'mosca'] },
    basket: 0,
  };
  it('retrasa un paso al que lo cruza y cambia quién llega antes al cruce', () => {
    expect(simulate(parseLevel(base), [])).toMatchObject({ win: false, reason: 'wrong' });
    expect(simulate(parseLevel({ ...base, map: ['A.B', 'm.v', '>v<', '.F.'] }), []).win).toBe(true);
  });
});

describe('seta mágica', () => {
  it('convierte la mosca en mariquita y deja igual el caracol', () => {
    const lvl = parseLevel({
      ...oneSwitch,
      map: ['..A..', '..v..', '.vsv.', '.v.h.', '.X.F.'],
      dispensers: { A: ['mosca', 'caracol', 'mosca'] },
      cravings: { F: ['mariquita', 'caracol', 'mariquita'] },
    });
    expect(simulate(lvl, [1]).win).toBe(true);
    const sim = new Simulation(lvl, [1]);
    const all = [];
    while (!sim.done) all.push(...sim.step());
    expect(all.filter((e) => e.type === 'transform')).toHaveLength(2);
  });
});

describe('campanilla', () => {
  const bell: LevelData = {
    id: 0,
    map: ['..A..', '..b..', '.vsv.', '.v.v.', '.F.G.'],
    switches: [{ outs: ['L', 'R'] }],
    bells: [0],
    dispensers: { A: ['mosca', 'mariquita', 'mosca', 'mariquita'] },
    cravings: { F: ['mariquita', 'mariquita'], G: ['mosca', 'mosca'] },
    basket: 0,
  };
  it('cada ingrediente que pasa cambia de lado el desvío enlazado', () => {
    expect(simulate(parseLevel(bell), [0]).win).toBe(true);
    expect(simulate(parseLevel(bell), [1]).win).toBe(false);
  });
  it('avisa si enlaza con un desvío que no existe', () => {
    expect(() => parseLevel({ ...bell, bells: [3] })).toThrow();
    expect(() => parseLevel({ ...bell, bells: undefined })).toThrow();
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

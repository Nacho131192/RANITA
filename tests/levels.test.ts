import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { TOTAL_LEVELS, WORLDS, worldOf } from '../src/levels/mundos';
import { analyze, movesToWin, unusedCells } from '../src/logic/solver';
import { LEVEL_DATA as MANUAL } from '../src/levels/manuales';
import type { Level } from '../src/logic/types';

/** Primera aparición permitida de cada mecánica (su nivel tutorial). */
const FIRST: Record<string, number> = {
  alterno: 5,
  clientes: 10,
  toro: 15,
  caja: 20,
  filtro: 25,
  barro: 30,
  seta: 35,
  campanilla: 40,
};
const SPECIALS = ['caja', 'filtro', 'barro', 'seta', 'campanilla'];

function mechanicsOf(level: Level): string[] {
  const out = new Set<string>();
  for (const cell of level.grid.flat()) {
    if (cell.kind === 'box') out.add('caja');
    if (cell.kind === 'mud') out.add('barro');
    if (cell.kind === 'mushroom') out.add('seta');
    if (cell.kind === 'bell') out.add('campanilla');
    if (cell.kind === 'switch' && cell.filter) out.add('filtro');
    if (cell.kind === 'switch' && cell.alt) out.add('alterno');
  }
  if (level.customers.length > 1) out.add('clientes');
  if (level.hasGolden) out.add('toro');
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

  it('desde el 41, cada nivel lleva al menos 2 mecánicas y no repite la combinación del anterior', () => {
    let prev = '';
    for (const l of LEVELS.filter((x) => x.id >= 41)) {
      const sig = mechanicsOf(l).filter((m) => SPECIALS.includes(m)).sort();
      expect(sig.length, `nivel ${l.id}`).toBeGreaterThanOrEqual(2);
      expect(sig.join('+'), `nivel ${l.id}`).not.toBe(prev);
      prev = sig.join('+');
    }
  });

  it('ningún nivel pasa de 6 filas en pantalla (así las casillas se ven grandes)', () => {
    for (const l of LEVELS) expect(l.rows, `nivel ${l.id}`).toBeLessThanOrEqual(6);
  });

  it('ninguna cinta sobra: por cada casilla pasa alguna pieza con alguna combinación', () => {
    for (const l of LEVELS) expect(unusedCells(l), `nivel ${l.id}`).toEqual([]);
  });

  it('fuera de los tutoriales hay que cambiar al menos 2 platos para ganar', () => {
    const manual = new Set(MANUAL.map((d) => d.id));
    for (const l of LEVELS) if (!manual.has(l.id)) expect(movesToWin(l, analyze(l).solutions), `nivel ${l.id}`).toBeGreaterThanOrEqual(2);
  });

  for (const level of LEVELS) {
    it(`el nivel ${level.id} es válido, tiene solución y no se gana sin tocar nada`, () => {
      const a = analyze(level);
      expect(a.problems).toEqual([]);
      expect(a.solutions.length).toBeGreaterThan(0);
      // En horizontal: como mucho 9 columnas.
      expect(level.cols).toBeLessThanOrEqual(9);
    });
  }
});

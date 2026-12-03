import { describe, expect, it } from 'vitest';
import { LEVEL_DATA } from '../src/levels';
import { parseLevel } from '../src/logic/level';
import { toHorizontal } from '../src/logic/orientation';
import { allConfigs } from '../src/logic/solver';
import { simulate } from '../src/logic/simulation';

/** Posición de cada desvío (fila, columna) para emparejar los de un nivel y su versión girada. */
function swPos(l: ReturnType<typeof parseLevel>) {
  return l.switchPositions.map((p) => `${p.r},${p.c}`);
}

describe('niveles en horizontal', () => {
  it('todos los niveles girados se comportan igual con cualquier combinación de desvíos', () => {
    for (const data of LEVEL_DATA) {
      const v = parseLevel(data);
      const h = parseLevel(toHorizontal(data));
      expect(h.rows, `nivel ${data.id}`).toBe(v.cols);
      expect(h.cols, `nivel ${data.id}`).toBe(v.rows);
      // Desvío i del vertical está en (r, c); en el horizontal, en (c, r).
      const hPos = swPos(h);
      const map = v.switchPositions.map((p) => hPos.indexOf(`${p.c},${p.r}`));
      expect(map.every((j) => j >= 0)).toBe(true);
      const startH = new Array(map.length);
      map.forEach((j, i) => (startH[j] = v.start[i]));
      expect(h.start, `inicio del nivel ${data.id}`).toEqual(startH);
      for (const cfg of allConfigs(v.switchCount)) {
        const cfgH = new Array(cfg.length);
        map.forEach((j, i) => (cfgH[j] = cfg[i]));
        expect(simulate(h, cfgH), `nivel ${data.id} con ${cfg.join('')}`).toEqual(simulate(v, cfg));
      }
    }
  });
});

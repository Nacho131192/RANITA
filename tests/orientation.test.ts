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
      expect(h.switchCount, `nivel ${data.id}`).toBe(v.switchCount);
      // El desvío i del vertical está en (r, c); en el horizontal, en (c, r) menos lo recortado del borde.
      const offR = Math.min(...v.switchPositions.map((p) => p.c)) - Math.min(...h.switchPositions.map((p) => p.r));
      const offC = Math.min(...v.switchPositions.map((p) => p.r)) - Math.min(...h.switchPositions.map((p) => p.c));
      const hPos = swPos(h);
      const map = v.switchPositions.map((p) => hPos.indexOf(`${p.c - offR},${p.r - offC}`));
      if (v.switchCount) expect(map.every((j) => j >= 0), `nivel ${data.id}`).toBe(true);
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

  it('recorta las filas y columnas vacías de los bordes', () => {
    for (const data of LEVEL_DATA) {
      const h = toHorizontal(data);
      expect(/[^.]/.test(h.map[0]), `nivel ${data.id}`).toBe(true);
      expect(/[^.]/.test(h.map[h.map.length - 1]), `nivel ${data.id}`).toBe(true);
      expect(h.map.some((l) => l[0] !== '.'), `nivel ${data.id}`).toBe(true);
      expect(h.map.some((l) => l[l.length - 1] !== '.'), `nivel ${data.id}`).toBe(true);
    }
  });
});

import { cellAt, exitsOf, step } from './level';
import { Simulation, simulate } from './simulation';
import type { Level, Outcome } from './types';

export interface Analysis {
  configs: number;
  solutions: number[][];
  /** Soluciones que además se comen la mosca dorada. */
  goldenSolutions: number[][];
  /** Porcentaje de combinaciones que ganan (menos = más difícil). */
  winRate: number;
  startWins: boolean;
  problems: string[];
}

/** Todas las combinaciones posibles de desvíos (2^n). */
export function allConfigs(n: number): number[][] {
  const out: number[][] = [];
  for (let m = 0; m < 1 << n; m++) out.push(Array.from({ length: n }, (_, i) => (m >> i) & 1));
  return out;
}

/** Prueba todas las combinaciones y comprueba que el nivel está bien construido. */
export function analyze(level: Level): Analysis {
  const problems = structuralProblems(level);
  const solutions: number[][] = [];
  const goldenSolutions: number[][] = [];
  const configs = allConfigs(level.switchCount);
  for (const cfg of configs) {
    const out: Outcome = simulate(level, cfg);
    if (out.win) {
      solutions.push(cfg);
      if (out.golden) goldenSolutions.push(cfg);
    }
    if (out.reason === 'loop') problems.push(`bucle con ${cfg.join('')}`);
  }
  if (solutions.length === 0) problems.push('no tiene solución');
  if (level.hasGolden && goldenSolutions.length === 0) problems.push('la mosca dorada es imposible');
  const startWins = solutions.some((s) => s.join('') === level.start.join(''));
  if (startWins) problems.push('se gana sin tocar nada');
  return {
    configs: configs.length,
    solutions,
    goldenSolutions,
    winRate: solutions.length / configs.length,
    startWins,
    problems,
  };
}

/** Cintas o desvíos que apuntan al vacío, fuera del tablero o a un dispensador. */
function structuralProblems(level: Level): string[] {
  const problems: string[] = [];
  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const cell = level.grid[r][c];
      const dirs = exitsOf(cell);
      for (const d of dirs) {
        const t = cellAt(level, step({ r, c }, d));
        if (!t || t.kind === 'empty' || t.kind === 'dispenser') problems.push(`la casilla ${r},${c} apunta al vacío (${d})`);
      }
    }
  }
  return problems;
}

/** Una pista: el estado correcto de un desvío que el jugador tiene mal (o null si ya está bien). */
export function hint(level: Level, current: number[]): { switchId: number; state: number } | null {
  const sols = analyze(level).solutions;
  if (sols.length === 0) return null;
  // La solución más parecida a lo que el jugador tiene ahora.
  let best = sols[0];
  let bestDiff = Infinity;
  for (const s of sols) {
    const diff = s.reduce((acc, v, i) => acc + (v !== current[i] ? 1 : 0), 0);
    if (diff < bestDiff) {
      best = s;
      bestDiff = diff;
    }
  }
  const i = best.findIndex((v, idx) => v !== current[idx]);
  return i === -1 ? null : { switchId: i, state: best[i] };
}

/**
 * Casillas de cinta (o salidas) por las que no pasa ninguna pieza con ninguna
 * combinación de platos: sobran, solo son ruido visual.
 */
export function unusedCells(level: Level): string[] {
  const used = new Set<string>();
  for (const cfg of allConfigs(level.switchCount)) {
    const sim = new Simulation(level, cfg, { trace: true });
    while (!sim.done) sim.step();
    for (const k of sim.visited!) used.add(k);
  }
  const out: string[] = [];
  for (let r = 0; r < level.rows; r++)
    for (let c = 0; c < level.cols; c++) {
      const kind = level.grid[r][c].kind;
      if (kind !== 'empty' && kind !== 'dispenser' && !used.has(`${r},${c}`)) out.push(`${r},${c}`);
    }
  return out;
}

/** Cuántos platos hay que cambiar, como mínimo, desde la posición inicial para ganar. */
export function movesToWin(level: Level, solutions: number[][]): number {
  return Math.min(...solutions.map((s) => s.reduce((a, v, i) => a + (v !== level.start[i] ? 1 : 0), 0)));
}

// Analiza todos los niveles: soluciones, dificultad y problemas.
// Uso:  npm run niveles            → resumen de todos
//       npm run niveles -- 3 0110  → traza paso a paso del nivel 3 con esa combinación
import { LEVELS } from '../src/levels';
import { Simulation } from '../src/logic/simulation';
import { analyze } from '../src/logic/solver';

const [idArg, cfgArg] = process.argv.slice(2);

if (idArg) {
  const level = LEVELS.find((l) => l.id === Number(idArg));
  if (!level) throw new Error(`No existe el nivel ${idArg}`);
  const cfg = cfgArg ? cfgArg.split('').map(Number) : level.start;
  const sim = new Simulation(level, cfg);
  while (!sim.done) {
    const t = sim.tick;
    const ev = sim.step().filter((e) => e.type !== 'move');
    if (ev.length) console.log(String(t).padStart(3), ev.map((e) => JSON.stringify(e)).join(' '));
  }
  console.log(sim.result);
} else {
  let bad = 0;
  for (const level of LEVELS) {
    const a = analyze(level);
    const sols = a.solutions.map((s) => s.join('')).join(' ');
    const flag = a.problems.length ? `  ⚠ ${a.problems.join('; ')}` : '';
    if (a.problems.length) bad++;
    console.log(
      `Nivel ${String(level.id).padStart(2)} | desvíos ${level.switchCount} | soluciones ${a.solutions.length}/${a.configs}` +
        ` (${Math.round(a.winRate * 100)}%) [${sols}]${level.hasGolden ? ` | dorada ${a.goldenSolutions.length}` : ''}${flag}`,
    );
  }
  if (bad) process.exitCode = 1;
}

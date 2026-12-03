// Genera los niveles automáticos y los guarda en src/levels/generados.json.
// Uso:  npm run generar
// Es reproducible: con las mismas semillas salen siempre los mismos niveles.
// Para otra tanda distinta, cambia las semillas (seed) de abajo.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LEVEL_DATA } from '../src/levels/manuales';
import { generateTier, type GenParams } from '../src/logic/generator';

const BASE: Omit<GenParams, 'cols' | 'rows' | 'dispensers' | 'switches' | 'altChance' | 'twoFrogsChance' | 'goldenChance'> = {
  kinds: ['fresa', 'arandano', 'mosca'],
  items: [3, 5],
  maxSolutions: 2,
};

/** Fases de dificultad: cada una añade desvíos, alternos, ranas y longitud. */
const TIERS: { name: string; seed: number; count: number; params: GenParams }[] = [
  {
    name: 'Fase 1 (fácil)',
    seed: 101,
    count: 12,
    params: { ...BASE, cols: [5, 6], rows: [5, 7], dispensers: [1, 2], switches: [2, 3], altChance: 0.2, twoFrogsChance: 0.15, goldenChance: 0.15 },
  },
  {
    name: 'Fase 2 (media)',
    seed: 202,
    count: 14,
    params: { ...BASE, items: [3, 6], cols: [5, 7], rows: [6, 8], dispensers: [1, 3], switches: [3, 4], altChance: 0.35, twoFrogsChance: 0.3, goldenChance: 0.25 },
  },
  {
    name: 'Fase 3 (difícil)',
    seed: 303,
    count: 14,
    params: {
      ...BASE,
      kinds: ['fresa', 'arandano', 'mosca', 'hoja'],
      items: [3, 6],
      maxSolutions: 1,
      cols: [6, 7],
      rows: [6, 8],
      dispensers: [2, 3],
      switches: [4, 5],
      altChance: 0.45,
      twoFrogsChance: 0.35,
      goldenChance: 0.3,
    },
  },
];

let nextId = LEVEL_DATA.length + 1;
const out = [];
for (const tier of TIERS) {
  const t0 = Date.now();
  const picked = generateTier(tier.seed, tier.params, tier.count);
  console.log(`${tier.name}: ${picked.length} niveles en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  for (const c of picked) {
    const m = c.metrics;
    console.log(
      `  Nivel ${String(nextId).padStart(2)} | dificultad ${c.score.toFixed(1).padStart(4)} | ${c.data.map[0].length}×${c.data.map.length}` +
        ` | desvíos ${m.switches} (alternos ${m.alts}) | soluciones ${m.solutions} | ranas ${m.frogs}${m.golden ? ' | dorada' : ''}`,
    );
    out.push({ ...c.data, id: nextId++ });
  }
}

const file = fileURLToPath(new URL('../src/levels/generados.json', import.meta.url));
writeFileSync(file, '[\n' + out.map((l) => '  ' + JSON.stringify(l)).join(',\n') + '\n]\n', 'utf-8');
console.log(`\nGuardados ${out.length} niveles en src/levels/generados.json (total con los manuales: ${nextId - 1})`);

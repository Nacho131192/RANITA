// Genera los niveles automáticos y los guarda en src/levels/generados.json.
// Uso:  npm run generar
// Es reproducible: con las mismas semillas salen siempre los mismos niveles.
// Para otra tanda distinta, cambia las semillas (seed) de abajo.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LEVEL_DATA } from '../src/levels/manuales';
import { TOTAL_LEVELS } from '../src/levels/mundos';
import { generateTier, type GenParams } from '../src/logic/generator';

const BASE: Omit<GenParams, 'cols' | 'rows' | 'dispensers' | 'switches' | 'altChance' | 'twoFrogsChance' | 'goldenChance'> = {
  kinds: ['mosca', 'mariquita', 'caracol'],
  items: [3, 5],
  maxSolutions: 2,
};

/**
 * Fases de dificultad, en orden. Los niveles manuales (tutoriales) tienen número
 * fijo y los generados rellenan los huecos entre ellos, así que el número de
 * niveles de cada fase tiene que cuadrar con esos huecos (ver src/levels/mundos.ts).
 * La dificultad sube dentro de cada fase en dientes de sierra.
 */
const EASY: Partial<GenParams> = { cols: [5, 6], rows: [5, 7], dispensers: [1, 2], altChance: 0.2, twoFrogsChance: 0.15, goldenChance: 0.15 };
const MID: Partial<GenParams> = { items: [3, 6], cols: [5, 7], rows: [6, 8], dispensers: [1, 3], altChance: 0.3, twoFrogsChance: 0.3, goldenChance: 0.25 };
const HARD: Partial<GenParams> = {
  kinds: ['mosca', 'mariquita', 'caracol', 'hoja'],
  items: [3, 6],
  cols: [6, 7],
  rows: [6, 8],
  dispensers: [2, 3],
  altChance: 0.4,
  twoFrogsChance: 0.35,
  goldenChance: 0.3,
};

type Tier = { name: string; seed: number; count: number; params: GenParams };
const tier = (name: string, seed: number, count: number, params: Partial<GenParams>): Tier => ({
  name,
  seed,
  count,
  params: { ...BASE, ...EASY, switches: [2, 3], ...params } as GenParams,
});

const ALL: Partial<GenParams> = { filters: [0, 1], boxes: [0, 1], muds: [0, 1], mushrooms: [0, 1], bells: [0, 1] };

const TIERS: Tier[] = [
  // Mundo 1 · La charca (1–20). Tutoriales: desvío 1, alterno 3, dos ranas 5, dorada 7, caja 9, filtro 13, barro 17.
  tier('Charca: cajas (10–12)', 101, 3, { boxes: [1, 1], rows: [6, 8] }),
  tier('Charca: filtros (14–16)', 102, 3, { filters: [1, 1], boxes: [0, 1], rows: [6, 8] }),
  tier('Charca: barro (18–20)', 103, 3, { ...MID, dispensers: [2, 3], muds: [1, 1], switches: [2, 3] }),
  // Mundo 2 · El huerto (21–40). Tutoriales: seta 21, campanilla 25.
  tier('Huerto: setas (22–24)', 201, 3, { ...MID, mushrooms: [1, 1], switches: [2, 3] }),
  tier('Huerto: campanillas (26–30)', 202, 5, { ...MID, bells: [1, 1], switches: [2, 3] }),
  tier('Huerto: mezcla (31–40)', 203, 10, { ...MID, ...ALL, switches: [2, 3], minSpecials: 1 }),
  // Mundo 3 · El bosque de setas (41–60): todo mezclado, un poco más.
  tier('Bosque: mezcla (41–60)', 301, 20, { ...MID, ...ALL, switches: [3, 4], minSpecials: 1 }),
  // Mundo 4 · Noche de luciérnagas (61–80): dos mecánicas a la vez.
  tier('Noche: dobles (61–80)', 401, 20, { ...MID, ...ALL, switches: [3, 4], altChance: 0.35, twoFrogsChance: 0.4, minSpecials: 2 }),
  // Mundo 5 · La charca nevada (81–100). El gran final.
  tier('Nieve: todo junto (81–90)', 501, 10, { ...HARD, ...ALL, switches: [3, 4], minSpecials: 2 }),
  tier('Nieve: maestros (91–100)', 502, 10, { ...HARD, ...ALL, filters: [0, 2], maxSolutions: 1, switches: [4, 5], minSpecials: 2 }),
];

/** Números de nivel libres (los manuales ya tienen el suyo). */
const manualIds = new Set(LEVEL_DATA.map((l) => l.id));
let lastId = 0;
const nextFreeId = () => {
  do lastId++;
  while (manualIds.has(lastId));
  return lastId;
};

const out = [];
for (const tier of TIERS) {
  const t0 = Date.now();
  const picked = generateTier(tier.seed, tier.params, tier.count);
  console.log(`${tier.name}: ${picked.length} niveles en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  for (const c of picked) {
    const m = c.metrics;
    const id = nextFreeId();
    console.log(
      `  Nivel ${String(id).padStart(2)} | dificultad ${c.score.toFixed(1).padStart(4)} | ${c.data.map[0].length}×${c.data.map.length}` +
        ` | desvíos ${m.switches} (alt ${m.alts}, filtros ${m.filters}) | caja ${m.boxes} barro ${m.muds} seta ${m.mushrooms} campanilla ${m.bells} | soluciones ${m.solutions} | ranas ${m.frogs}${m.golden ? ' | dorada' : ''}`,
    );
    out.push({ ...c.data, id });
  }
}

if (out.length + manualIds.size !== TOTAL_LEVELS || lastId !== TOTAL_LEVELS) {
  throw new Error(`Las fases no cuadran con los huecos: salen ${out.length + manualIds.size} niveles y el último es el ${lastId} (deberían ser ${TOTAL_LEVELS})`);
}

const file = fileURLToPath(new URL('../src/levels/generados.json', import.meta.url));
writeFileSync(file, '[\n' + out.map((l) => '  ' + JSON.stringify(l)).join(',\n') + '\n]\n', 'utf-8');
console.log(`\nGuardados ${out.length} niveles en src/levels/generados.json (total con los manuales: ${out.length + manualIds.size})`);

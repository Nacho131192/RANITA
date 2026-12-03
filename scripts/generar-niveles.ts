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

const TIERS: Tier[] = [
  // Mundo 1 · La charca (1–20). Tutoriales 1–12 y 16 (caja).
  tier('Charca: lo básico (13–15)', 101, 3, {}),
  tier('Charca: cajas (17–20)', 102, 4, { boxes: [1, 1], rows: [6, 8] }),
  // Mundo 2 · El huerto (21–40). Tutoriales 21 (filtro) y 31 (barro).
  tier('Huerto: filtros (22–30)', 201, 9, { ...MID, filters: [1, 1], boxes: [0, 1], switches: [2, 3] }),
  tier('Huerto: barro (32–40)', 202, 9, { ...MID, dispensers: [2, 3], muds: [1, 1], filters: [0, 1], switches: [2, 3] }),
  // Mundo 3 · El bosque de setas (41–60). Tutorial 41 (seta).
  tier('Bosque: setas (42–51)', 301, 10, { ...MID, mushrooms: [1, 1], boxes: [0, 1], switches: [2, 3] }),
  tier('Bosque: mezcla (52–60)', 302, 9, { ...MID, mushrooms: [1, 2], filters: [0, 1], muds: [0, 1], switches: [3, 4] }),
  // Mundo 4 · Noche de luciérnagas (61–80). Tutorial 61 (campanilla).
  tier('Noche: campanillas (62–71)', 401, 10, { ...MID, bells: [1, 1], switches: [2, 3] }),
  tier('Noche: mezcla (72–80)', 402, 9, { ...MID, bells: [1, 2], mushrooms: [0, 1], boxes: [0, 1], switches: [3, 4] }),
  // Mundo 5 · La charca nevada (81–100). Todo junto: el gran final.
  tier('Nieve: todo junto (81–90)', 501, 10, {
    ...HARD,
    switches: [3, 4],
    filters: [0, 1],
    boxes: [0, 1],
    muds: [0, 1],
    mushrooms: [0, 1],
    bells: [0, 1],
  }),
  tier('Nieve: maestros (91–100)', 502, 10, {
    ...HARD,
    maxSolutions: 1,
    switches: [4, 5],
    filters: [0, 2],
    boxes: [0, 1],
    muds: [0, 1],
    mushrooms: [0, 1],
    bells: [0, 1],
  }),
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

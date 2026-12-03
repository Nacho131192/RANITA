// Genera los niveles automáticos y los guarda en src/levels/generados.json.
// Uso:  npm run generar
// Es reproducible: con las mismas semillas salen siempre los mismos niveles.
// Para otra tanda distinta, cambia las semillas (seed) de abajo.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LEVEL_DATA } from '../src/levels/manuales';
import { TOTAL_LEVELS } from '../src/levels/mundos';
import { generateTier, type Candidate, type GenParams } from '../src/logic/generator';

const BASE: Omit<GenParams, 'cols' | 'rows' | 'dispensers' | 'switches' | 'altChance' | 'twoCustomersChance' | 'goldenChance'> = {
  kinds: ['salmon', 'atun', 'tamago'],
  items: [3, 5],
  maxSolutions: 2,
};

/**
 * Tamaño: aquí `cols` y `rows` son del nivel en vertical; en el juego se ve girado,
 * así que `cols` son las filas en pantalla (como mucho 6, para que las casillas sean
 * grandes) y `rows` las columnas (hasta 9, aprovechando el ancho).
 *
 * Fases de dificultad, en orden. Los niveles manuales (tutoriales) tienen número
 * fijo y los generados rellenan los huecos entre ellos, así que el número de
 * niveles de cada fase tiene que cuadrar con esos huecos (ver src/levels/mundos.ts).
 * La dificultad sube dentro de cada fase en dientes de sierra.
 */
const EASY: Partial<GenParams> = { cols: [5, 6], rows: [6, 8], dispensers: [1, 2], altChance: 0.2, twoCustomersChance: 0.15, goldenChance: 0.15 };
const MID: Partial<GenParams> = { items: [3, 6], cols: [5, 6], rows: [6, 9], dispensers: [1, 3], altChance: 0.3, twoCustomersChance: 0.3, goldenChance: 0.25 };
const HARD: Partial<GenParams> = {
  kinds: ['salmon', 'atun', 'tamago', 'pepino'],
  items: [3, 6],
  cols: [6, 6],
  rows: [7, 9],
  dispensers: [2, 3],
  altChance: 0.4,
  twoCustomersChance: 0.35,
  goldenChance: 0.3,
};

type Tier = { name: string; seed: number; count: number; params: GenParams };
const tier = (name: string, seed: number, count: number, params: Partial<GenParams>): Tier => ({
  name,
  seed,
  count,
  params: { ...BASE, ...EASY, switches: [2, 3], minMoves: 2, ...params } as GenParams,
});

const ALL: Partial<GenParams> = { filters: [0, 1], boxes: [0, 1], muds: [0, 1], mushrooms: [0, 1], bells: [0, 1] };

// Más platos giratorios, una sola solución y al menos un cruce de cintas (el orden importa).
const W2: Partial<GenParams> = { switches: [3, 4], maxSolutions: 1, minMerges: 1 };
const W4: Partial<GenParams> = { ...W2, switches: [4, 5], minMoves: 3 };

// Antes de su tutorial no puede aparecer: alterno (5), dos ranas (10), mosca dorada (15).
const BASIC: Partial<GenParams> = { altChance: 0, twoCustomersChance: 0, goldenChance: 0 };

const TIERS: Tier[] = [
  // Mundo 1 · La charca (1–20). Tutoriales: desvío 1, alterno 5, dos ranas 10, dorada 15, caja 20.
  tier('Charca: desvíos (3–4)', 101, 2, { ...BASIC }),
  tier('Charca: alternos (7–9)', 102, 3, { ...BASIC, altChance: 0.4 }),
  tier('Charca: dos ranas (12–14)', 103, 3, { ...BASIC, altChance: 0.3, twoCustomersChance: 0.6, dispensers: [1, 3] }),
  tier('Charca: repaso (17–19)', 104, 3, { altChance: 0.3, twoCustomersChance: 0.3, goldenChance: 0.4, switches: [3, 3] }),
  // Mundo 2 · El huerto (21–40). Tutoriales: filtro 25, barro 30, seta 35, campanilla 40.
  tier('Huerto: cajas (21–24)', 201, 4, { ...W2, boxes: [1, 1], rows: [6, 9] }),
  tier('Huerto: filtros (26–29)', 202, 4, { ...W2, filters: [1, 1], rows: [6, 9] }),
  tier('Huerto: barro (31–34)', 203, 4, { ...MID, ...W2, dispensers: [2, 3], muds: [1, 1] }),
  tier('Huerto: setas (36–39)', 204, 4, { ...MID, ...W2, mushrooms: [1, 1] }),
  // Del 41 en adelante: siempre al menos 2 mecánicas, alternándolas.
  tier('Bosque: campanillas y algo más (41–43)', 301, 3, { ...MID, ...ALL, ...W2, bells: [1, 1], minSpecials: 2, vary: true }),
  tier('Bosque: mezcla (44–56)', 302, 13, { ...MID, ...ALL, ...W2, switches: [3, 5], minSpecials: 2, vary: true }),
  tier('Bosque: tres clientes (57–60)', 303, 4, { ...MID, ...ALL, ...W2, cols: [6, 6], switches: [3, 5], threeCustomersChance: 1, customers: [3, 3], minSpecials: 2, vary: true }),
  tier('Noche: mezcla difícil (61–72)', 401, 12, { ...MID, ...ALL, ...W4, altChance: 0.35, twoCustomersChance: 0.5, minSpecials: 2, vary: true }),
  tier('Noche: tres clientes (73–80)', 402, 8, { ...MID, ...ALL, ...W4, cols: [6, 6], altChance: 0.35, threeCustomersChance: 1, customers: [3, 3], minSpecials: 2, vary: true }),
  tier('Nieve: todo junto (81–90)', 501, 10, { ...HARD, ...ALL, ...W4, threeCustomersChance: 0.3, minSpecials: 2, vary: true }),
  tier('Nieve: maestros (91–100)', 502, 10, { ...HARD, ...ALL, ...W4, filters: [0, 2], switches: [5, 6], threeCustomersChance: 0.3, minSpecials: 2, vary: true }),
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
let lastPicked: Candidate | undefined;
for (const tier of TIERS) {
  const t0 = Date.now();
  const picked = generateTier(tier.seed, tier.params, tier.count, 160, 200000, lastPicked);
  lastPicked = picked[picked.length - 1];
  console.log(`${tier.name}: ${picked.length} niveles en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  for (const c of picked) {
    const m = c.metrics;
    const id = nextFreeId();
    console.log(
      `  Nivel ${String(id).padStart(2)} | dificultad ${c.score.toFixed(1).padStart(4)} | ${c.data.map[0].length}×${c.data.map.length}` +
        ` | desvíos ${m.switches} (alt ${m.alts}, filtros ${m.filters}) | caja ${m.boxes} barro ${m.muds} seta ${m.mushrooms} campanilla ${m.bells} | soluciones ${m.solutions} | clientes ${m.customers}${m.golden ? ' | dorada' : ''}`,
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

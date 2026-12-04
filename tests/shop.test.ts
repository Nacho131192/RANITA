import { describe, expect, it } from 'vitest';
import raw from '../src/data/tienda.json';
import { adDropsLeft } from '../src/logic/economy';
import { buy, MAX_ADORNOS, parseCatalog, toggleAdorno } from '../src/logic/shop';

const catalog = parseCatalog(raw as never);
const item = (id: string) => catalog.find((i) => i.id === id)!;

describe('tienda', () => {
  it('el catálogo se lee bien: ids únicos, precios positivos y nombres en los dos idiomas', () => {
    expect(catalog.length).toBeGreaterThan(30);
    for (const i of catalog) {
      if (!i.prize) expect(i.price).toBeGreaterThan(0);
      expect(i.name.es.length).toBeGreaterThan(0);
      expect(i.name.en.length).toBeGreaterThan(0);
    }
  });

  it('los especiales cuestan más que cualquier básico de su categoría', () => {
    for (const cat of ['complementos', 'decoracion', 'noren'] as const) {
      const of = catalog.filter((i) => i.cat === cat && !i.prize);
      const maxBasic = Math.max(...of.filter((i) => !i.special).map((i) => i.price));
      const minSpecial = Math.min(...of.filter((i) => i.special).map((i) => i.price));
      expect(minSpecial, cat).toBeGreaterThan(maxBasic);
    }
  });

  it('comprar resta gotas, se guarda y no se puede comprar dos veces', () => {
    const r = buy({ drops: 300, owned: [], hints: 0 }, item('gorro'));
    expect(r).toEqual({ ok: true, drops: 150, owned: ['gorro'], hints: 0 });
    expect(buy({ drops: 300, owned: ['gorro'], hints: 0 }, item('gorro'))).toEqual({ ok: false, reason: 'owned' });
  });

  it('el premio de las misiones no se puede comprar', () => {
    expect(buy({ drops: 9999, owned: [], hints: 0 }, item('nigiri'))).toEqual({ ok: false, reason: 'prize' });
  });

  it('sin gotas suficientes no se compra y dice cuántas faltan', () => {
    expect(buy({ drops: 100, owned: [], hints: 0 }, item('gorro'))).toEqual({ ok: false, reason: 'poor', missing: 50 });
  });

  it('los packs de pistas suman pistas y se pueden comprar varias veces', () => {
    const r = buy({ drops: 100, owned: [], hints: 2 }, item('pistas-3'));
    expect(r).toEqual({ ok: true, drops: 75, owned: [], hints: 5 });
  });

  it('caben dos adornos; el tercero sustituye al más antiguo y tocar uno puesto lo quita', () => {
    let a: string[] = [];
    a = toggleAdorno(a, 'neko');
    a = toggleAdorno(a, 'bonsai');
    a = toggleAdorno(a, 'te');
    expect(a).toEqual(['bonsai', 'te']);
    expect(a.length).toBe(MAX_ADORNOS);
    expect(toggleAdorno(a, 'bonsai')).toEqual(['te']);
  });

  it('tres anuncios por gotas al día; al día siguiente vuelven', () => {
    expect(adDropsLeft({ day: '2026-12-03', used: 2 }, '2026-12-03')).toBe(1);
    expect(adDropsLeft({ day: '2026-12-03', used: 3 }, '2026-12-03')).toBe(0);
    expect(adDropsLeft({ day: '2026-12-03', used: 3 }, '2026-12-04')).toBe(3);
  });
});

describe('tienda: dibujos', async () => {
  const art = await import('../src/game/art');
  it('todo lo que se vende tiene su dibujo', () => {
    for (const i of catalog) {
      if (i.cat === 'complementos') expect(art.ACCESSORIES[i.id], i.id).toBeDefined();
      if (i.cat === 'decoracion') expect(art.DECOR_IDS, i.id).toContain(i.id);
      if (i.cat === 'noren') expect(art.NOREN_ART_IDS, i.id).toContain(i.id);
      if (i.kind === 'cintas') expect(art.BELT_SKINS[i.id], i.id).toBeDefined();
      if (i.kind === 'tablero') expect(art.BOARD_SKINS[i.id], i.id).toBeDefined();
    }
  });
});

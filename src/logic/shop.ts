// Reglas de la tienda (sin Phaser). El catálogo está en src/data/tienda.json:
// para añadir algo o cambiar un precio basta con tocar ese archivo (y dibujarlo en art.ts si es nuevo).

export type ShopCat = 'complementos' | 'decoracion' | 'noren' | 'pistas';
/** Dónde va cada cosa de decoración: adornos en la barra (hasta dos), color de cintas o madera del tablero. */
export type DecorKind = 'adorno' | 'cintas' | 'tablero';

export interface ShopItem {
  id: string;
  cat: ShopCat;
  price: number;
  special: boolean;
  /** Premio de las misiones semanales: no se vende. */
  prize: boolean;
  kind?: DecorKind;
  /** Pistas que da (solo packs de pistas). */
  amount?: number;
  name: { es: string; en: string };
}

interface RawItem {
  id: string;
  precio?: number;
  premio?: boolean;
  especial?: boolean;
  tipo?: DecorKind;
  cantidad?: number;
  nombre: { es: string; en: string };
}
type RawCatalog = Record<ShopCat, RawItem[]>;

export const SHOP_CATS: ShopCat[] = ['complementos', 'decoracion', 'noren', 'pistas'];

/** Convierte el archivo del catálogo en la lista de cosas, comprobando que esté bien escrito. */
export function parseCatalog(raw: RawCatalog): ShopItem[] {
  const out: ShopItem[] = [];
  const seen = new Set<string>();
  for (const cat of SHOP_CATS) {
    for (const r of raw[cat] ?? []) {
      if (seen.has(r.id)) throw new Error(`La tienda tiene dos cosas con el mismo id: ${r.id}`);
      if (!r.premio && !((r.precio ?? 0) > 0)) throw new Error(`Precio no válido en ${r.id}`);
      if (cat === 'decoracion' && !r.tipo) throw new Error(`Falta el tipo (adorno, cintas o tablero) en ${r.id}`);
      if (cat === 'pistas' && !(r.cantidad && r.cantidad > 0)) throw new Error(`Falta la cantidad de pistas en ${r.id}`);
      seen.add(r.id);
      out.push({ id: r.id, cat, price: r.precio ?? 0, special: !!r.especial, prize: !!r.premio, kind: r.tipo, amount: r.cantidad, name: r.nombre });
    }
  }
  return out;
}

export type BuyResult = { ok: true; drops: number; owned: string[]; hints: number } | { ok: false; reason: 'owned' | 'poor' | 'prize'; missing?: number };

/** Compra con gotas. Las pistas se gastan (no se «tienen»); lo demás se compra una sola vez. */
export function buy(wallet: { drops: number; owned: string[]; hints: number }, item: ShopItem): BuyResult {
  if (item.prize) return { ok: false, reason: 'prize' };
  if (item.cat !== 'pistas' && wallet.owned.includes(item.id)) return { ok: false, reason: 'owned' };
  if (wallet.drops < item.price) return { ok: false, reason: 'poor', missing: item.price - wallet.drops };
  return {
    ok: true,
    drops: wallet.drops - item.price,
    owned: item.cat === 'pistas' ? wallet.owned : [...wallet.owned, item.id],
    hints: wallet.hints + (item.cat === 'pistas' ? (item.amount ?? 0) : 0),
  };
}

/** Adornos que caben a la vez en la barra. */
export const MAX_ADORNOS = 2;

/** Pone o quita un adorno; si ya hay dos, el nuevo sustituye al más antiguo. */
export function toggleAdorno(current: string[], id: string): string[] {
  if (current.includes(id)) return current.filter((x) => x !== id);
  return [...current, id].slice(-MAX_ADORNOS);
}

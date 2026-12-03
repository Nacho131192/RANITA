// El catálogo de la tienda, leído de src/data/tienda.json (ver docs/TIENDA.md).
import raw from '../data/tienda.json';
import { parseCatalog, type ShopCat, type ShopItem } from '../logic/shop';
import { settings } from './storage';

export const CATALOG: ShopItem[] = parseCatalog(raw as unknown as Parameters<typeof parseCatalog>[0]);

export const itemsOf = (cat: ShopCat) => CATALOG.filter((i) => i.cat === cat);
export const itemById = (id: string) => CATALOG.find((i) => i.id === id);
export const itemName = (i: ShopItem) => i.name[settings().lang] ?? i.name.es;

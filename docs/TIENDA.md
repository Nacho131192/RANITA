# La tienda

Se paga con **gotas**, la moneda del juego. No hay dinero real (eso llegará con Google Play y un servidor, ver `ECONOMIA.md`).

## Qué se vende

| Categoría | Qué es | Dónde se ve |
|---|---|---|
| Complementos | Gorros, gafas, coronas, alas… | Los lleva puestos un cliente (uno por cliente; cada complemento, en uno solo a la vez) en la barra, el menú y el mapa |
| Decoración: adornos | Gato de la suerte, bonsái, pecera… | Hasta 2 a la vez, abajo a la derecha de la partida |
| Decoración: cintas | Colores de las cintas | Todas las cintas de las partidas |
| Decoración: tablero | Madera de la barra | El tablero de las partidas |
| Noren | Cortinas solo de tienda | Donde salen los platos; también en la colección de noren |
| Pistas | Packs de 3 o 10 | Se gastan después de las 3 gratis del día y antes de pagar con gotas |

Básicos y **especiales**: los especiales son más trabajados y cuestan más (hay una prueba que lo exige).

Lo comprado se pone solo. Se usa así: tocar una tarjeta la prueba en la barra; tocarla otra vez la compra (pide confirmación) o se la pone o se la quita.

**Gotas gratis:** si la plataforma tiene anuncios, la primera tarjeta da 20 gotas por anuncio, hasta 3 al día (`AD_DROPS` y `AD_DROPS_PER_DAY` en `src/logic/economy.ts`).

## Cómo cambiarla (lo que hay que pedirle a Claude)

Todo el catálogo está en **`src/data/tienda.json`**. Cada cosa tiene:

- `id`: nombre interno, único (sin espacios).
- `precio`: en gotas.
- `especial`: `true` si es de los caros y trabajados.
- `nombre`: en español (`es`) e inglés (`en`).
- En decoración, `tipo`: `adorno`, `cintas` o `tablero`. En pistas, `cantidad`.

| Quieres… | Qué se toca |
|---|---|
| Cambiar un precio o un nombre | Solo `tienda.json` |
| Quitar algo de la venta | Borrar su línea en `tienda.json` (quien ya lo tenga lo pierde de la lista; mejor no quitar lo ya vendido) |
| Añadir algo nuevo | Su línea en `tienda.json` y su dibujo en `src/game/art.ts` (`ACCESSORIES`, `DECOR`, `NOREN` o `BELT_SKINS`) |

`npm test` falla si algo de la tienda no tiene dibujo, si hay dos cosas con el mismo `id` o si un especial cuesta menos que un básico.

Lo comprado se guarda en el navegador (`src/game/storage.ts`: `owned`, `wear`, `adornos`, `cintas`, `tablero`, `bonusHints`, `adDrops`).

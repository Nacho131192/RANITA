# Economía y racha

> **4 de diciembre:** se bajaron mucho las gotas. Nacho llegó a la mesa 17 con más de 900 y podía comprar casi todo. Ahora, a esa altura, se juntan unas 150–200, y un jugador diario gana unas 80–120 al día: un complemento básico cuesta 1–2 días y uno especial, casi una semana.

Todo lo que se gana y se gasta en el juego. Las cifras están en `src/logic/economy.ts` (con tests en `tests/economy.test.ts`): cambiarlas no exige tocar nada más.

## Gotas de rocío (la moneda)

| Cómo se ganan | Gotas |
|---|---|
| Completar un nivel por primera vez | 3 |
| Cada estrella nueva en un nivel | 1 |
| Reto del día (una vez al día) | 10 |
| Regalo diario (calendario de 7 días) | 5, 5, 10, 10, 15, 20 y 40 |
| Ver un anuncio al ganar (si hay anuncios) | el doble de lo ganado |
| Ver un anuncio en la tienda (hasta 3 al día) | 20 |
| Misiones del día (una fácil, una media y una difícil) | 8, 12 y 20 |
| Bote de propinas (se llena en 8 horas) | hasta 12 |
| Premio semanal: 15 misiones en una semana (de lunes a domingo) | gorro de nigiri |
| Partida nueva | 15 de bienvenida |

Repetir un nivel sin mejorar no da gotas, para que no compense repetir siempre el mismo.

| En qué se gastan | Gotas |
|---|---|
| Pista (cuando se acaban las 3 gratis del día) | 10 |
| Hoja de descanso (máximo 2 guardadas) | 40 |
| Tienda: complementos, decoración, noren y packs de pistas | 40–700 (ver `TIENDA.md`) |

Si no quedan pistas gratis ni gotas, y la plataforma tiene anuncios, se puede ver un anuncio a cambio de una pista.

## Racha de días seguidos

- Cada día que abres el juego y recoges el regalo, la racha sube uno. El regalo sale solo una vez al día al entrar en el menú, y también al tocar el contador de la llama o de las gotas.
- Si faltas, las **hojas de descanso** salvan la racha (una por día perdido). Se regala una cada semana; se pueden comprar con gotas.
- Si faltas más días de los que cubren tus hojas, empiezas otra racha. La mejor racha se guarda.
- Noren por racha (cuenta la mejor, así no se pierden): girasol (7 días), arcoíris (30) y monte Fuji (100).

## Anuncios con recompensa

`src/game/ads.ts` detecta el SDK de CrazyGames o de Poki si la página lo carga. Hoy no hay ninguno, así que los botones de anuncio no aparecen. Para probar el flujo, abre el juego con `?anuncios=prueba` (simula un anuncio de 3 segundos).

Cuando se publique en una de esas plataformas, basta con añadir su SDK a `index.html`; el resto ya está preparado.

## Dinero real

Todavía no. Exige una pasarela de pago (por ejemplo, Google Play al publicar en Android) y guardar las compras en un servidor: en el navegador cualquiera puede modificar sus gotas.

## Misiones, bote y oferta del día

Reglas en `src/logic/missions.ts` (con tests en `tests/missions.test.ts`).

- **Misiones:** tres al día, iguales para todos ese día (salen de la fecha). No piden cosas que el jugador no ha visto (toro desde la mesa 15, pepino desde la 81). Cuentan las piezas servidas, los toros, las mesas ganadas (sin pistas, a la primera), las estrellas y el plato del día.
- **Premio semanal:** 15 misiones de lunes a domingo dan el gorro de nigiri, que no se vende.
- **Bote de propinas:** una gota cada 40 minutos, hasta 12 (`TIPS_MAX`, `TIPS_HOURS`). Empieza a llenarse la primera vez que se abre el juego.
- **Oferta del día:** algo que el jugador aún no tiene, con un 30 % menos (`OFFER_DISCOUNT`), redondeado a 5 gotas.

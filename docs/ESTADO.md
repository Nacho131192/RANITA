# Estado del proyecto y siguientes pasos

> Léeme al empezar una sesión nueva. Resume dónde estamos, qué se decidió (y por qué) y qué toca ahora.
> Última actualización: 3 de diciembre de 2026 (versión 0.4).

## Dónde estamos

**Antojitos** es un puzle para móvil **en horizontal**: una barra de sushi giratorio. Los platos salen de la cocina (por un noren) y recorren cintas; el jugador coloca los **platos giratorios** (desvíos) y pulsa «¡A servir!». Cada **cliente** quiere sus piezas en el orden de su **comanda**. Si le llega algo que no ha pedido, se lo come igual y pone cara de asco (se pierde y se reintenta al momento, sin castigos).

- Publicado en https://nacho131192.github.io/RANITA/ (cada subida a `main` se publica sola).
- 100 mesas en 5 restaurantes, 148 pruebas automáticas que pasan.
- El usuario (Nacho) lo prueba en su móvil y con amigos.

### Qué tiene el juego ahora

| Parte | Estado |
|---|---|
| Mecánicas | Plato giratorio, plato giratorio alterno, varios clientes (hasta 3), toro (pieza de oro opcional), campana de cristal, itamae (filtro pescado/no pescado), wasabi (retrasa), tabla del itamae (salmón ↔ atún), campanilla (gira un plato lejano) |
| Ritmo | Una novedad cada 5 mesas hasta la 40, con mesas de práctica entre medias; desde la 41, al menos 2 mecánicas por mesa y sin repetir combinación seguida |
| Restaurantes | El mercado (1–20), Barra del barrio (21–40), Casa de té del jardín (41–60), Izakaya de noche (61–80), El onsen nevado (81–100) |
| Estilo | Mochi kawaii: pastel, contorno color cacao, clientes mochi de frente y sushi con cara en platos de color. Letras Mochiy Pop One y Zen Maru Gothic (gratis, incluidas en el juego) |
| Clientes | Tanaka, Kenta, Mika y la abuela Haru, que se turnan; 4 caras cada uno (esperando, boca abierta, masticando, ¡puaj!) |
| Pantalla de juego | Comandas en una columna a la derecha (tablón de corcho); noren y colas de platos a la izquierda; clientes a la derecha del tablero; botones y consejos abajo. Movimiento de piezas a velocidad constante |
| Pantallas | Menú (con la barra en marcha), restaurantes, mapa de cada restaurante (se desliza hacia la derecha), colección de noren, ajustes, plato del día |
| Retención | Regalo diario con calendario de 7 días, racha con hojas de descanso, plato del día (reto diario por fecha), colección de 13 noren |
| Economía | Gotas de rocío; 3 pistas gratis al día, luego 15 gotas o un anuncio. Ver `docs/ECONOMIA.md` |
| Anuncios | Preparados para CrazyGames y Poki, pero desactivados hasta publicar allí (`?anuncios=prueba` para probar) |

## Decisiones tomadas (y por qué)

1. **Del portrait al horizontal.** El usuario eligió horizontal tras ver las maquetas: una barra de sushi es alargada.
2. **De la rana al sushi.** Los primeros jugadores dijeron que el estilo de la rana era **demasiado infantil**, aunque les gustaba jugar. Se probaron 6 estéticas de rana y 6 temas distintos; el usuario eligió la **barra de sushi**, con clientes gorditos de humor tipo anime cómico (personajes propios, **no copiar a Shin-chan**).
3. **Varios clientes que se turnan**, en vez de uno fijo.
4. **Comandas de papel**, que **nunca pueden tapar las cintas**. Primero iban arriba; ahora en el **lateral derecho**, con su tamaño original.
5. **Mecánicas antes.** Los jugadores dijeron que había demasiados niveles antes de cada novedad: ahora una cada 5 mesas.
6. **Tablero grande.** En horizontal falta altura: las mesas tienen como mucho **6 filas** en pantalla (hasta 9 columnas). Hay una prueba que lo exige.
7. **Nada de patrones manipuladores**: sin vidas, sin esperas, sin cajas sorpresa de pago. La racha se protege con hojas de descanso.
8. **Dinero real, más adelante.** Primero gotas y anuncios con recompensa; compras con dinero solo si se publica en Google Play (25 $ una vez) y con un servidor para guardarlas.

### Votos guardados en las páginas de propuestas

- Maqueta de la barra de sushi (https://claude.ai/artifact/5xF6CVwhbWUmLhnFhNce4L): horizontal, varios clientes, comanda de papel. Clientes: **Tanaka sí, Kenta sí, Mika no** (Haru se añadió después, sin votar). **Pendiente:** Mika se incluyó entre los clientes aunque tenía un «No»; preguntar si se quita, se rediseña o se deja.
- **Estilo de los gráficos nuevos** (https://claude.ai/artifact/56BXt3dcf7EqHFzdSWCH9w): Tanaka dibujado en 10 estilos (manga, ukiyo-e, plano, mochi, línea clara, papel, tinta y acuarela, pixel, plastilina, risografía), con sus 4 caras. **Pendiente:** que Nacho elija; los votos se guardan en la página (`decisiones/estilos`). El código de la maqueta está en `maquetas/estilos-tanaka.src.html` (`index.html` lleva además el Tanaka actual incrustado). Luego se rehace con ese estilo todo el arte del juego (clientes, sushi, noren y fondos).
- **Juego en estilo mochi** (https://claude.ai/artifact/8RNV3YDB2uA4DCk62Z54M5): elegido **pastel con línea y sushi con cara**; Nacho aprobó todo lo demás. **Hecho (3 dic):** todo el juego pasado a ese estilo (clientes, sushi, tablero, cintas, platos giratorios, comandas, botones, ventanas, menú, fondos y letras). Código de la maqueta en `maquetas/mochi.html`.
- **Tienda** (https://claude.ai/artifact/HHHouhZqJ7yBWR91aSNH3F): **hecha (3 dic)** con el diseño B (barra en vivo y carrusel), 20 gotas por anuncio (3 al día) y todo el catálogo menos la pinza de cerezas: 21 complementos, 14 decoraciones, 9 noren y 2 packs de pistas. Se gestiona con `src/data/tienda.json` (ver `docs/TIENDA.md`). Maqueta en `maquetas/tienda.html`.
- **Volver cada día** (https://claude.ai/artifact/ULZADDkjGV9MPmn6z527cT): **hecho (3 dic)** con lo elegido: misiones en baldosa y ventana (opción B), bote de propinas en tarro de cristal (opción A) y oferta del día en la tienda. Reglas en `src/logic/missions.ts` (con pruebas), ventana en `src/game/missionsUI.ts`. Maqueta en `maquetas/retencion.html`.
- **Música y sonidos** (https://claude.ai/artifact/CGhPZ1U5SzkvBtK7RKxYt8): **hecho (3 dic)**. Nacho eligió la música **C · fiesta matsuri** (shamisen, taiko y flauta; una versión por restaurante, la izakaya en escala in y el onsen con campanitas) y aprobó 14 de 16 sonidos; el rebote del mochi y el ñam se rehicieron (versiones nuevas en la página, **pendiente** que diga si le gustan). Todo en `src/game/audio.ts`, sintetizado con Web Audio (koto y shamisen con cuerda pulsada Karplus-Strong). Maqueta en `maquetas/sonido.html`.
- Estética de la rana (https://claude.ai/artifact/GaVyUU1wWo7RVgja3FiabT): ya descartada.
- Seis temas (https://claude.ai/artifact/HCeRxGSh46LVwkufW92FFE): sin votos; se eligió el sushi por conversación.

## Preferencias del usuario

- Español, respuestas cortas y directas, sin emojis, sin anglicismos innecesarios. No es programador: explicar en sencillo.
- Preguntar antes de cambios grandes o de instalar cualquier cosa (ni siquiera herramientas en la nube).
- En lo visual, ofrecer varias opciones (maquetas comparables en una página con votos).
- Avisar si algo es de pago y dar alternativa gratuita.
- Acabado premium; gráficos hechos con código (SVG), no genéricos.
- Puede publicar directamente en `main`.

- **4 dic: gotas rebajadas mucho** (Nacho tenía más de 900 a la mesa 17): mesa nueva 3 + 1 por estrella (antes 10 + 4), misiones 8/12/20 (antes 20/30/40), plato del día 10, regalo diario 5–40, bote hasta 12, anuncio en la tienda 20 (se dejó como estaba), bienvenida 15. Pista suelta 10, packs 25 y 70, hoja de descanso 40. Precios de la tienda sin tocar. Ver `docs/ECONOMIA.md`.

- **4 dic: pantalla del móvil.** El juego sigue midiendo 16:9; en móviles más alargados (o tablets) la página de alrededor continúa el fondo del restaurante (pared, cortinas y barra), alineado con el del juego (`setBackdrop`/`positionBackdrop` en `src/game/worlds.ts`). En Android, el primer toque pone pantalla completa y horizontal (`src/main.ts`); en iPhone no se puede, solo añadiéndolo a la pantalla de inicio.

- **4 dic: barreño de fregar.** Donde van los platos que nadie pide ahora hay un barreño de madera con espuma y platos (Nacho eligió el 1 de seis opciones, `maquetas/barrenos.png`). Al llenarse dice «¡El barreño se ha llenado!».

- **4 dic: pantalla de juego más grande** (lo pidió Nacho tras probarlo con compañeros): tablero hasta un ~5 % mayor (mejor uso del margen de arriba y abajo y algo menos de hueco para los clientes), comandas con piezas más grandes (hasta 70 px, 2–3 por fila), colas de los noren con 2 piezas por fila (más grandes; pasan a 3–4 por fila solo si no caben) y el farolillo del fondo, que estorbaba en medio, colgado en la esquina de arriba a la derecha, encima de las comandas.

- **4 dic: tutoriales más claros.** En las mesas que estrenan algo (1, 5, 10, 15, 20, 25, 30, 35 y 40) sale primero una tarjeta grande «¡Novedad!» con el dibujo del elemento, su nombre y qué hace (`learn_*` en `i18n.ts`); hay que pulsar «¡Entendido!» para jugar. Luego una mano y un aro dorado que late señalan el elemento en el tablero, y el consejo de abajo es más grande (letra 24, con el dibujo al lado), con los mismos colores.

## Siguientes pasos (en este orden)

Lista acordada con Nacho el 3 de diciembre. Lo ya hecho este día: revisión en el móvil, niveles más difíciles sin cintas de sobra, arte mochi con clientes animados, tienda con gotas, misiones del día, bote de propinas, oferta del día y el arreglo de la mesa 7 (los clientes tapaban las cocinas).

1. **Hecho (3 dic): música y sonidos nuevos** (ver arriba). Siguen siendo los de la rana. Música tranquila de estilo japonés distinta para cada restaurante y sonidos con estilo mochi (rebote blandito, ñam, plato giratorio, fanfarria). Hechos con código: gratis y sin licencias.
2. **Analítica (GameAnalytics, gratis):** en qué mesa abandona la gente, cuántos vuelven al día siguiente y qué compran en la tienda. Antes de publicar, para medir desde el primer día.
3. **Publicar en CrazyGames (en curso, 4 dic):** Nacho ya tiene la cuenta. Preparado en `publicar/` (ver `publicar/GUIA-CRAZYGAMES.md`): zip del juego, 3 portadas, 2 vídeos y los textos. Primero va el *Basic Launch* (7–21 días, sin anuncios; miden tiempo de juego, retención del día 1, conversión y clics en la portada); si va bien, *Full Launch*: integrar su SDK v3 (anuncios con recompensa, `gameplayStart`, ajuste de silenciar). Sus normas prohíben botones propios de pantalla completa: dentro de su web se desactiva la nuestra (`src/main.ts`). Antes: Nacho crea la cuenta de desarrollador (gratis) y sube el juego; Claude prepara el paquete, el código de su SDK (activa los anuncios ya preparados) y las imágenes de la ficha. Empezar con su lanzamiento de prueba (unas 2 semanas).
4. **Vídeo de 15 segundos para la ficha**, grabado del propio juego.
5. **Prueba con 3–5 personas** sin explicarles nada (la hace Nacho): si entienden el juego, hasta qué mesa llegan, si las misiones y precios de la tienda están bien.
6. **Más adelante, según los datos:**
   - Cliente visitante del día con álbum de clientes.
   - Mecánicas nuevas para los restaurantes 3 a 5 (ahora no estrenan ninguna).
   - Temporadas que vuelven cada año (Navidad, cerezos en flor).
   - Versión de Google Play con compras de verdad (necesita servidor).

## Cosas que conviene saber al tocar el código

- Las reglas están en `src/logic/` (sin Phaser, con pruebas). Lo visual está en `src/game/`.
- Los niveles se guardan **en vertical** y se juegan **girados** (`src/logic/orientation.ts`). En `scripts/generar-niveles.ts`, `cols` son las filas en pantalla y `rows` las columnas.
- Hay nombres internos heredados de la rana: `dispenser` = noren, `basket` = barreño de fregar (antes, devolución a cocina), `box` = campana de cristal, `mud` = wasabi, `mushroom` = tabla del itamae, `bell` = campanilla, `filter` = itamae, `golden`/`toro` = pieza de oro, `customer` = cliente.
- El guardado va por la versión 4 (`src/game/storage.ts`). Si cambian otra vez los niveles, subir la versión y conservar ajustes, gotas y racha.
- Para revisar pantallas sin móvil: `npm run dev` y abrir `?nivel=N`, `?mundo=N`, `?reto` o `?escena=Wardrobe`. En la nube hay Chromium con Playwright para hacer capturas (probar a 844 × 390, tamaño de móvil en horizontal).

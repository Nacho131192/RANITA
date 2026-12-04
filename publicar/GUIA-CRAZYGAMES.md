# Publicar Antojitos en CrazyGames

Todo lo necesario está en esta carpeta (`publicar/`).

| Archivo | Para qué |
|---|---|
| `antojitos-crazygames.zip` | El juego (1,6 MB, 11 archivos). Se sube tal cual. |
| `portada-1920x1080.png` | Portada horizontal (16:9) |
| `portada-800x1200.png` | Portada vertical (2:3) |
| `portada-800x800.png` | Portada cuadrada (1:1) |
| `video-horizontal-1920x1080.mp4` | Vídeo de vista previa horizontal (19,9 s, sin sonido) |
| `video-vertical-1080x1620.mp4` | Vídeo de vista previa vertical (19,9 s, sin sonido) |

El zip y los vídeos no se guardan en GitHub (pesan); si hacen falta otra vez, se vuelven a generar.

## Cómo funciona el lanzamiento

1. **Lanzamiento de prueba (Basic Launch), de 7 a 21 días.** El juego sale a una parte del público. **No hay anuncios todavía.** Miden cuatro cosas: tiempo medio de juego (los buenos, 10 minutos o más), cuántos vuelven al día siguiente (10–15 %), cuántos juegan más de un minuto (80 % o más) y cuántos hacen clic en la portada.
2. **Lanzamiento completo (Full Launch)**, si los datos son buenos. Entonces hay que meter el código de CrazyGames (su SDK) y se activan los anuncios con recompensa, que ya están preparados en el juego.

Durante la prueba se puede actualizar el juego cuando se quiera: se sube un zip nuevo y se aprueba solo.

## Paso a paso

1. Entra en el **Developer Portal** de CrazyGames y pulsa en enviar un juego nuevo (*Submit game*).
2. **Archivos:** sube `antojitos-crazygames.zip` (o arrastra el contenido de la carpeta descomprimida si te pide carpeta). Tipo: HTML5.
3. **Prueba:** usa su vista previa / herramienta de calidad (*QA tool*) para abrirlo como lo verá la gente. Comprueba que carga, que suena y que se puede jugar.
4. **Portadas y vídeos:** sube las tres imágenes y los dos vídeos.
5. **Orientación:** solo horizontal (*landscape*). **Móvil:** sí. **Controles:** ratón y táctil.
6. **Textos:** copia los de abajo (están en inglés porque es obligatorio; si deja añadir español, usa también esos).
7. Envía. Te avisarán por correo cuando lo revisen.

## Textos para el formulario

**Title:** Antojitos

**Category / tags:** Puzzle · Logic · Casual · Cute · Food

**Description (English):**
Welcome to the cosiest conveyor-belt sushi bar! Your mochi guests are hungry, and each one wants their sushi in a very specific order. Flip the spinning plates to route every piece along the belts so it reaches the right guest at the right time, then press Serve and watch them munch.

100 hand-tuned tables across 5 restaurants, from the morning market to a snowy onsen. Every few tables brings a new twist: alternating plates, the itamae who sorts fish from the rest, sticky wasabi, the glass cloche, the chef's board that swaps salmon for tuna, and wind chimes that flip plates from afar. Earn stars, complete daily missions, collect tips, and dress up your guests with hats, crowns and wings from the shop.

**Controls (English):**
Tap or click a spinning plate to change its direction. Press "Serve!" to send the sushi. Use the light bulb for a hint and the arrows to speed up.

**Descripción (español):**
¡Bienvenido a la barra de sushi giratorio más acogedora! Tus clientes mochi tienen hambre y cada uno quiere sus piezas en un orden muy concreto. Gira los platos para llevar cada pieza por las cintas hasta el cliente correcto en el momento justo, pulsa «¡A servir!» y míralos comer.

100 mesas en 5 restaurantes, del mercado de la mañana a un onsen nevado. Cada pocas mesas llega una novedad: platos que alternan, el itamae que separa el pescado, el wasabi que se pega, la campana de cristal, la tabla del chef que cambia salmón por atún y campanillas que mueven platos a distancia. Gana estrellas, completa las misiones del día, recoge propinas y viste a tus clientes con gorros, coronas y alas de la tienda.

**Controles (español):**
Toca o haz clic en un plato giratorio para cambiar su dirección. Pulsa «¡A servir!» para enviar el sushi. La bombilla da una pista y las flechas aceleran la partida.

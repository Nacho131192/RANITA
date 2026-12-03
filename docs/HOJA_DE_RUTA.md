# Hoja de ruta — Puzle satisfactorio con mascota cozy

> Estado actual y siguientes pasos concretos: ver [`docs/ESTADO.md`](ESTADO.md). Esta hoja de ruta es el plan general original.

> **Versión 1** · 3 de diciembre de 2026 · *Actualizada: prototipo v0.1 hecho (12 niveles; parte de las Fases 2 y 3 adelantada)*
> **Estrategia:** primero un juego web (HTML5) que validamos gratis en portales (CrazyGames, Poki). Si engancha, lo empaquetamos para Android e iOS y lo monetizamos.
> **Equipo:** tú (dirección, pruebas, decisiones, cuentas y trámites) + Claude (diseño técnico, código, niveles, textos, herramientas).

**Leyenda:** 🧑 lo haces tú · 🤖 lo hace Claude · 🤝 juntos · ⛔ bloquea fases posteriores · 💶 cuesta dinero

---

## Resumen de fases

| Fase | Nombre | Duración estimada | Coste | Hito de salida |
|---|---|---|---|---|
| 0 | Preparación y decisiones | 2–3 días | 0 € | Mecánica elegida y documento de diseño de 1 página |
| 1 | Prototipo jugable | 3–5 días | 0 € | 10 niveles jugables en el móvil; "test del uno más" superado |
| 2 | "Jugo" (game feel) | 3–4 días | 0 € | Cada acción da gusto ver y oír |
| 3 | Contenido y progresión | 1–2 semanas | 0–50 € | 60–100 niveles, meta-progresión, arte y audio definitivos |
| 4 | Pulido, QA y preparación web | 1 semana | 0 € | Versión 1.0 web estable y medible |
| 5 | Lanzamiento web y validación | 4–6 semanas | 0 € | Decisión basada en datos: seguir / iterar / cambiar |
| 6 | Versión móvil y monetización | 2–3 semanas | 25 $ + 99 $/año | Apps aprobadas en Google Play y App Store |
| 7 | Lanzamiento móvil y crecimiento | continuo | variable | Retención y ingresos estables |
| 8 | Operación en directo (live ops) | continuo | variable | Actualizaciones periódicas de niveles y eventos |
| ↔ | Distribución y comunidad (en paralelo desde la Fase 1) | continuo | 0 € | Audiencia antes del lanzamiento |

---

## Fase 0 — Preparación y decisiones ⛔

### 0.1 Decisiones de diseño
- [x] 🤝 Elegir la mecánica principal: *Comidita para la mascota*, *Ovillos*, *Jardín de gotas* u otra propia.
- [ ] 🤝 Comprobar que la mecánica **no es un clon** de un juego existente (buscar en tiendas, Poki y CrazyGames). Hace falta un giro propio y visible en 3 segundos.
- [x] 🤝 Definir la mascota: especie o forma, personalidad y 4–6 expresiones (feliz, sorprendida, impaciente, dormida, celebrando).
- [ ] 🤝 Definir la estética: paleta de colores, estilo (plano, pastel, contorno grueso…), tono (tranquilo, tierno) y 3–5 referencias visuales de *estilo* (no de juegos concretos que copiar).
- [x] 🤝 Decidir la meta-progresión, es decir, qué colecciona o desbloquea el jugador: accesorios, casita que se decora, jardín que crece, álbum…
- [x] 🤖 Redactar el **documento de diseño de 1 página**: regla básica, condición de victoria y derrota, controles, bucle de nivel, meta-progresión, sesión objetivo (1–3 min por nivel).

### 0.2 Identidad
- [x] 🤝 Nombre provisional del juego (vale uno de trabajo).
- [ ] 🧑 Comprobar que el nombre está libre: búsqueda en tiendas, Google, dominio y la base de marcas de la EUIPO / OEPM.
- [ ] 🧑 Reservar los nombres de usuario en TikTok, YouTube, Instagram y X (aunque aún no se publique nada).
- [ ] 🧑 💶 (Opcional) Comprar un dominio, unos 10 €/año.

### 0.3 Entorno de trabajo
- [x] 🧑 Elegir una carpeta permanente para el proyecto (no la temporal de esta sesión).
- [x] 🧑 Instalar Node.js LTS y Git. Crear una cuenta de GitHub si no tienes.
- [x] 🤖 Crear el repositorio: Vite + TypeScript + Phaser 3, linting, estructura de carpetas, README.
- [x] 🤖 Configurar un servidor de desarrollo accesible desde tu móvil (misma red Wi-Fi) para probar en el dispositivo real desde el día 1.
- [x] 🤖 Crear `docs/` con el documento de diseño, esta hoja de ruta y un registro de decisiones.

**Hito:** mecánica y mascota decididas, repositorio creado y "Hola mundo" visible en tu móvil.

---

## Fase 1 — Prototipo jugable ⛔

### 1.1 Núcleo
- [x] 🤖 Escena de juego: tablero, piezas y entrada táctil y de ratón.
- [x] 🤖 Lógica de la mecánica principal, separada del dibujo para poder probarla con tests.
- [x] 🤖 Detección de victoria y derrota.
- [x] 🤖 Botones de reinicio y "deshacer" (habitual en puzles y útil más adelante como recompensa).
- [x] 🤖 Formato de nivel en **JSON** y un cargador de niveles.
- [x] 🤖 Tests automáticos de la lógica: los niveles tienen solución y no hay estados imposibles.

### 1.2 Niveles iniciales
- [x] 🤖 Herramienta para crear niveles: editor sencillo en el navegador o generador procedural con un comprobador que verifica que tienen solución.
- [x] 🤝 10 niveles: 3 de tutorial sin texto, 5 normales y 2 retadores.

### 1.3 Arte provisional
- [x] 🤖 Formas geométricas con la paleta elegida y una mascota mínima (círculo con ojos que cambian).

### 1.4 Validación
- [ ] 🧑 Jugar en tu móvil y anotar qué se siente bien y qué no.
- [x] 🧑 **Test del "uno más"** con 3–5 personas sin explicarles nada. *(Primera ronda hecha: gustó el juego, pero el estilo de la rana parecía infantil y las mecánicas llegaban tarde → cambio a barra de sushi y una novedad cada 5 mesas. Falta repetirla con la versión de sushi.)* ¿Entienden el juego en 3 segundos? ¿Piden jugar otro nivel?
- [ ] 🤝 Decidir: **seguir**, **ajustar la mecánica** o **volver a la Fase 0**.

**Hito:** prototipo que engancha con arte feo. Si no engancha así, el arte bonito no lo salvará.

---

## Fase 2 — "Jugo" (game feel)

- [x] 🤖 Animaciones con interpolación y rebote: aplastar y estirar (squash & stretch) al coger y soltar piezas.
- [x] 🤖 Partículas al completar, combinar o limpiar.
- [ ] 🤖 Sacudida de pantalla suave y "congelado" de 50 ms (hit-stop) en los momentos clave.
- [x] 🤖 Vibración en el móvil (Vibration API en la web y nativa más adelante).
- [x] 🤖 Reacciones de la mascota ligadas al juego: anticipación, alegría y nerviosismo cuando quedan pocos movimientos.
- [ ] 🤝 Sonido:
  - [x] Efectos cortos para coger, soltar, encajar, combo, victoria y derrota.
  - [x] **Tono que sube** en combos o cadenas.
  - [x] Música ambiental cozy en bucle, con volumen bajo y opción de silenciarla.
- [ ] 🧑 Grabar 15 segundos de juego y preguntarte: *¿pararía de deslizar en TikTok si viera esto?*

**Hito:** el vídeo de 15 segundos ya resulta satisfactorio de ver.

---

## Fase 3 — Contenido y progresión

### 3.1 Niveles
- [x] 🤝 Curva de dificultad en "dientes de sierra" (3 fáciles → 1 difícil → respiro).
- [x] 🤖 Una **mecánica u obstáculo nuevo cada ~10 niveles**, presentado con un nivel tutorial. *(Tras la primera prueba con jugadores: una novedad cada 5 niveles hasta el 40; desde el 41, mezclas de al menos 2)*
- [x] 🤝 60–100 niveles para el lanzamiento web, con un sistema para añadir más sin tocar código. *(100 en 5 mundos: 13 a mano + 87 del generador)*
- [x] 🤖 Herramienta de análisis de niveles: movimientos mínimos, dificultad estimada y niveles sin solución.

### 3.2 Meta-progresión y retención
- [x] 🤖 Mapa o lista de niveles con estrellas (1–3 según el rendimiento).
- [x] 🤖 Sistema de colección o decoración para la mascota. *(Armario con 10 sombreros)*
- [x] 🤖 **Reto diario** (mismo nivel para todos cada día). *(Más racha de días seguidos con hojas de descanso y regalo diario: ver `docs/ECONOMIA.md`)*
- [x] 🤖 Guardado de la partida (localStorage en la web; más adelante, en el dispositivo con copia en la nube opcional).
- [x] 🤖 Ajustes: sonido, música, vibración, idioma y reiniciar progreso.

### 3.3 Arte definitivo
- [ ] 🤝 Decidir la fuente del arte:
  - **A)** Paquetes gratuitos con licencia CC0 (Kenney.nl y similares).
  - **B)** Arte generado con IA y retocado.
  - **C)** 💶 Contratar a un ilustrador para la mascota y el icono (≈100–500 €). Es lo más recomendable para la mascota, que es la "cara" del juego.
- [ ] 🧑 Guardar la **licencia de cada recurso** en `docs/licencias.md`.
- [ ] 🤖 Integrar los sprites y animaciones de la mascota, fondos y la interfaz (botones, fuentes con licencia libre).
- [ ] 🤝 Icono del juego, la pieza de marketing más importante de las tiendas.

### 3.4 Idiomas
- [x] 🤖 Sistema de textos traducibles (i18n) desde el principio.
- [x] 🤖 Español + inglés como mínimo. Portugués (Brasil) es barato de añadir y es un mercado grande.

**Hito:** juego "completo" en contenido para una primera versión.

---

## Fase 4 — Pulido, QA y preparación web

### 4.1 Rendimiento y compatibilidad
- [ ] 🤖 Presupuesto de tamaño: carga inicial **< 50 MB** (límite de CrazyGames); objetivo real < 10 MB.
- [ ] 🤖 60 FPS estables en un Android de gama baja.
- [ ] 🤖 Comprobar el comportamiento al girar la pantalla, en distintas relaciones de aspecto y al volver de segundo plano.
- [ ] 🧑 Probar en: Android barato, iPhone, tablet, PC con Chrome, Firefox y Safari.

### 4.2 Analítica
- [ ] 🤖 Integrar analítica (GameAnalytics, gratuita): inicio y fin de nivel, abandono, uso de deshacer y retención.
- [ ] 🤖 Embudo por nivel para detectar **dónde abandona la gente**.

### 4.3 Accesibilidad y calidad
- [ ] 🤖 Modo para daltonismo (formas o símbolos además de colores). Importante en puzles de colores.
- [ ] 🤖 Botones grandes y jugable con una sola mano.
- [ ] 🤖 Pantalla de error amable y recuperación si falla la carga.

### 4.4 Legal mínimo para la web
- [ ] 🤖 Borrador de **política de privacidad** y créditos. 🧑 Revisarlo.
- [ ] 🤝 Revisar si la analítica exige consentimiento (RGPD) según la plataforma; los portales suelen gestionar parte de esto.

**Hito:** versión 1.0 web lista para enviar.

---

## Fase 5 — Lanzamiento web y validación ⛔

### 5.1 CrazyGames
- [ ] 🧑 Crear una cuenta de desarrollador.
- [ ] 🤖 Integrar el SDK de CrazyGames: anuncios, eventos de inicio y fin de partida, y estado de carga.
- [ ] 🧑 Enviar el juego. Empieza con el **Basic Launch** (≈2 semanas, sin ingresos, para medir) y, si los datos son buenos, pasa al **Full Launch**.

### 5.2 Poki
- [ ] 🧑 Revisar requisitos y condiciones (exclusividad incluida) antes de enviar.
- [ ] 🤖 Integrar el SDK de Poki. Requisitos: sin peticiones externas y jugable con bloqueador de anuncios.
- [ ] 🧑 Enviar. Poki revisa a mano y es selectivo.

### 5.3 Otras vías (opcional)
- [ ] 🧑 itch.io (libre, sin revisión; útil para recibir comentarios).
- [ ] 🤝 Valorar YouTube Playables (está ampliándose a la UE).

### 5.4 Medir y decidir

| Métrica | Mala | Prometedora | Muy buena |
|---|---|---|---|
| Retención día 1 | < 20 % | 25–30 % | > 34 % |
| Retención día 7 | < 5 % | 8–10 % | > 14 % |
| Tiempo por sesión | < 3 min | 5–8 min | > 10 min |
| Nivel medio alcanzado | < 5 | 10–20 | > 30 |

*(Las cifras son orientativas: proceden de informes de 2025–2026 sobre puzles móviles y no son directamente comparables con los portales web.)*

- [ ] 🤝 Revisión semanal de datos → corregir los niveles con más abandono → nueva versión.
- [ ] 🤝 **Decisión al cabo de 4–6 semanas:**
  - ✅ Buenos → Fase 6.
  - 🔁 Flojos → iterar en los niveles con abandono, la dificultad y el tutorial.
  - ❌ Muy malos → nueva mecánica reutilizando el motor (volver a Fase 0 con la mitad del trabajo hecho).

---

## Fase 6 — Versión móvil y monetización

### 6.1 Cuentas y trámites 💶
- [ ] 🧑 💶 Cuenta de **Google Play Console**: pago único de 25 $. Verificación de identidad.
- [ ] 🧑 💶 **Apple Developer Program**: 99 $/año.
- [ ] 🧑 Acceso a un Mac **o** a un servicio de compilación en la nube para iOS.
- [ ] 🧑 Datos fiscales y bancarios en las consolas (formularios fiscales de EE. UU., como el W-8BEN, y cuenta para cobros).
- [ ] 🧑 **Consultar a un gestor** sobre cómo declarar los ingresos en España (alta de actividad, IVA de ventas digitales…). No es algo que deba decidir Claude.
- [ ] 🧑 Cuenta de **AdMob** o **AppLovin MAX** para anuncios.

### 6.2 Empaquetado
- [ ] 🤖 Integrar **Capacitor**: proyectos de Android (Android Studio) e iOS (Xcode).
- [ ] 🤖 Iconos, pantalla de carga, orientación y área segura (notch).
- [ ] 🤖 Vibración nativa, guardado nativo y comportamiento al pausar o reanudar.
- [ ] 🤖 Ajustar el rendimiento en el WebView.

### 6.3 Monetización
- [ ] 🤖 **Anuncios recompensados** (los mejor pagados): deshacer extra, pista o doble recompensa. Siempre opcionales.
- [ ] 🤖 **Intersticiales** con moderación: nunca antes del nivel ~5 y con frecuencia limitada.
- [ ] 🤖 **Compras integradas**: "quitar anuncios" (2–3 €) y packs de potenciadores o monedas.
- [ ] 🤝 Equilibrar la economía del juego: cuánto cuesta cada ayuda y cuánto se gana.

### 6.4 Privacidad y cumplimiento (obligatorio con anuncios)
- [ ] 🤖 **Consentimiento RGPD** en la UE con una plataforma de gestión de consentimiento certificada (p. ej., el UMP de Google para AdMob).
- [ ] 🤖 **App Tracking Transparency** en iOS (permiso de rastreo).
- [ ] 🤝 Rellenar la **ficha de seguridad de datos** de Google Play y las **etiquetas de privacidad** de Apple.
- [ ] 🤝 Clasificación por edades (IARC / Apple). **Decidir el público:** si se dirige a niños, aplican normas mucho más estrictas para anuncios y datos. Recomendación: orientarlo a público general (13+).
- [ ] 🤖 Política de privacidad publicada en una URL (GitHub Pages o tu dominio).

### 6.5 Fichas de tienda (ASO)
- [ ] 🤝 Título, subtítulo y descripción optimizados con palabras clave (ES + EN).
- [ ] 🤝 Capturas (5–8) y **vídeo de vista previa** con el momento más satisfactorio.
- [ ] 🤝 Gráfico destacado de Google Play (1024×500).

### 6.6 Pruebas obligatorias de Google ⛔
- [ ] 🧑 **Reunir 12 o más testers** con cuentas de Google (amigos, familia, comunidad). **Empezar a buscarlos en la Fase 4.**
- [ ] 🧑 Prueba cerrada de **14 días seguidos** con esos 12 testers activos.
- [ ] 🧑 Solicitar el acceso a producción.

### 6.7 Envío
- [ ] 🧑 TestFlight (iOS) con algunos testers.
- [ ] 🧑 Enviar a revisión a Apple. Los cambios de junio de 2026 en la norma 4.3 se ponen duros con las apps "indistinguibles": nuestra baza es la mecánica propia y la mascota.
- [ ] 🧑 Publicar en Google Play: lanzamiento por fases (10 % → 50 % → 100 %).

**Hito:** juego disponible en ambas tiendas.

---

## Fase 7 — Lanzamiento móvil y crecimiento

- [ ] 🤖 Analítica móvil con los mismos eventos que en la web + ingresos por anuncio y compras.
- [ ] 🤝 Panel semanal: descargas, retención D1/D7/D30, ingresos por usuario y nivel de abandono.
- [ ] 🧑 Responder reseñas en las tiendas.
- [ ] 🤝 ASO: probar variantes de icono y capturas (experimentos de ficha de Google Play).
- [ ] 🤝 (Opcional 💶) Prueba de publicidad pagada con poco presupuesto (50–100 €) **solo si** la retención es buena, para medir el coste por instalación.
- [ ] 🤝 (Opcional) Contactar con publishers de juegos híbrido-casuales si los datos son muy buenos: pueden financiar la publicidad a cambio de un porcentaje.

---

## Fase 8 — Operación en directo (live ops)

- [ ] 🤖 Sistema para añadir niveles por actualización remota sin pasar por la tienda (paquetes JSON).
- [ ] 🤝 Calendario: nuevos niveles cada 2–4 semanas.
- [ ] 🤖 Eventos de temporada: Navidad, Halloween, San Valentín… con accesorios para la mascota.
- [ ] 🤖 Rachas de victorias y eventos de tiempo limitado (mecánicas casuales que funcionan en 2026).
- [ ] 🤝 Revisar las notas de las tiendas y la comunidad para priorizar.

---

## En paralelo desde la Fase 1 — Distribución y comunidad

Es el verdadero cuello de botella. Casi todos los éxitos indie con IA tenían audiencia previa.

- [ ] 🧑 Publicar **vídeos cortos de 15 segundos** (TikTok, Shorts y Reels) 2–3 veces por semana:
  - El momento satisfactorio del juego.
  - "Hago un juego con IA": el proceso como contenido (el *devlog*).
  - Antes y después del arte, las reacciones de la mascota.
- [ ] 🤖 Herramienta para **grabar repeticiones o clips** del juego fácilmente (modo de captura sin interfaz).
- [ ] 🧑 Medir qué vídeos funcionan **sin pagar**: esa escena será la del futuro anuncio.
- [ ] 🧑 Crear un Discord o un canal de comunidad sencillo cuando haya interés.
- [ ] 🤝 Lista de testers para Google (los 12 de la Fase 6) a partir de la comunidad.
- [ ] 🤖 Kit de prensa: descripción, capturas, GIF, logo y datos de contacto.
- [ ] 🧑 Publicar en r/IndieDev, r/WebGames y comunidades hispanas de desarrollo de juegos.

---

## Transversal — Lo que aplica durante todo el proyecto

### Organización
- [ ] 🤖 Git con commits frecuentes y copia en GitHub (repositorio privado).
- [ ] 🤖 Etiquetar versiones (`v0.1-prototipo`, `v1.0-web`…).
- [ ] 🤝 Registro de decisiones en `docs/decisiones.md`.
- [ ] 🤝 Revisión de esta hoja de ruta al terminar cada fase.

### Calidad técnica
- [ ] 🤖 Tests automáticos de la lógica del puzle y del validador de niveles.
- [ ] 🤖 Separar la lógica del dibujo: facilita los tests, el motor de pistas y reutilizarlo en otro juego si hiciera falta.
- [ ] 🤖 Compilación automática para producción con un solo comando.

### Riesgos principales y cómo los mitigamos

| Riesgo | Probabilidad | Mitigación |
|---|---|---|
| La mecánica no engancha | Alta | Test del "uno más" en la Fase 1, con arte feo; cambiar pronto es barato |
| Lo rechazan por parecer un clon | Media | Giro propio visible en 3 s; comprobación en la Fase 0 |
| Nadie lo descubre | **Muy alta** | Distribución desde la Fase 1; portales web; vídeos cortos |
| No conseguir 12 testers para Google | Media | Empezar a reunirlos en la Fase 4 |
| Saturación del género (≈900.000 títulos de ordenar/tornillos en 2026) | Alta | Mascota y meta-progresión como diferenciación; nicho en español |
| Los proyectos crecen y la IA pierde el hilo | Media | Código modular, tests y documentación en `docs/` para que Claude retome el contexto |
| Problemas legales con recursos o nombre | Baja | Licencias registradas; comprobación de marca en la Fase 0 |

---

## Costes totales estimados

| Concepto | Coste | Cuándo |
|---|---|---|
| Herramientas (Node, Phaser, Vite, Git, GameAnalytics) | 0 € | Fase 0 |
| Dominio (opcional) | ~10 €/año | Fase 0 |
| Ilustrador para mascota e icono (opcional, recomendado) | 100–500 € | Fase 3 |
| Google Play Console | 25 $ (pago único) | Fase 6 |
| Apple Developer Program | 99 $/año | Fase 6 |
| Mac o compilación en la nube para iOS | 0 € si tienes Mac; si no, desde ~0–30 €/mes | Fase 6 |
| Prueba de publicidad (opcional) | 50–100 € | Fase 7 |
| **Mínimo hasta validar en la web** | **0 €** | Fases 0–5 |

---

## Próximo paso

**Fase 0.1:** elegir la mecánica y la mascota. Con eso, Claude redacta el documento de diseño de 1 página y monta el repositorio.

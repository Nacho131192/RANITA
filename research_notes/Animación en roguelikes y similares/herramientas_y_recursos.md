# Herramientas, precios, formatos y recursos de aprendizaje para animación 2D de personajes (comprobado el 5-dic-2026)

> **Aviso de método (leer antes de usar los datos).** Fecha de comprobación: 2026-12-05. En esta sesión **no se pudo abrir directamente ninguna web de fabricante** (esotericsoftware.com, aseprite.org, rive.app, live2d.com, codeandweb.com, brashmonkey.com, moho.lostmarble.com: bloqueadas por la red de la sesión). Todos los precios proceden de **resultados de buscador que citan esas páginas oficiales** (extractos), o de rastreadores de precios de Steam. Donde el extracto era de un tercero o había cifras contradictorias, se indica. Las entradas marcadas **[no reverificado]** son conocimiento general del investigador (hasta mediados de 2026) cuya URL oficial se da para comprobar, pero que no se pudo contrastar hoy. Precios en USD salvo que se diga otra cosa.

## 1. Herramientas de animación esquelética / cutout (Spine, DragonBones, Rive, Spriter, Moho, Live2D, Unity, Godot, Blender, Synfig, OpenToonz, Krita, Adobe Animate, Creature)

### Takeaway
Spine sigue siendo el estándar de pago (compra única: Essential ~69 USD, Professional ~369 USD; Enterprise anual) y tiene runtime oficial para Phaser 3 y 4, pero Essential no incluye mallas ni ninguna restricción (IK, transform, path, física). Para un aficionado con Phaser 3 la alternativa gratuita no es otra herramienta esquelética con buen runtime web (DragonBones/LoongBones está en estado incierto y Rive cobra por exportar sin pantalla de marca), sino animar en una herramienta gratuita (Blender, Krita, Synfig, Godot) y **exportar a hoja de sprites**, que Phaser lee de forma nativa.

### Cited Findings

**Spine (Esoteric Software)**
- La página oficial de compra muestra Essential "~~$99~~ $69" y Professional "~~$439~~ $369", ambas de **pago único** con todas las actualizaciones futuras; Enterprise es licencia **anual** con base de 2 499 USD (un tercero habla además de ~379 USD por usuario, no confirmado en la página oficial). — [Purchase Spine](https://esotericsoftware.com/spine-purchase); cifra por usuario solo en [techyorker](https://techyorker.com/products/spine/). Un artículo japonés cita 379 USD para Professional (discrepancia menor) — [issoh.co.jp](https://www.issoh.co.jp/tech/details/4936/)
- Essential y Professional son para personas/empresas con **menos de 500 000 USD** de ingresos o financiación anuales; por encima hace falta Enterprise. — [Purchase Spine](https://en.esotericsoftware.com/spine-purchase)
- Essential: "Meshes and other advanced features are not included"; no puede guardar ni exportar proyectos que contengan funciones de Professional (mallas, IK). Se puede subir a Professional pagando la diferencia. — [Purchase Spine](https://en.esotericsoftware.com/spine-purchase)
- La guía de usuario dice expresamente que **no están en Essential**: restricciones en general ("Constraints are not available in Spine Essential"), IK, transform y física. — [Constraints](https://en.esotericsoftware.com/spine-constraints), [IK](http://en.esotericsoftware.com/spine-ik-constraints), [Transform](http://en.esotericsoftware.com/spine-transform-constraints), [Physics](https://esotericsoftware.com/spine-physics-constraints)
- Versión: existe la entrada de blog "Spine 4.3 released!"; la física llegó en 4.2. — [Blog 4.3](https://en.esotericsoftware.com/blog/Spine-4.3-released), [Blog 4.2](https://us.esotericsoftware.com/blog/Spine-4.2-The-physics-revolution)
- Licencia de runtimes (actualizada el 5-abr-2025): integrar los Spine Runtimes en software se permite bajo la Sección 2 del Spine Editor License Agreement; en la práctica **hace falta una licencia de Spine para distribuir software que contenga los runtimes**, aunque no se use el editor. — [Spine Runtimes License](https://raw.github.com/EsotericSoftware/spine-runtimes/master/LICENSE), [Editor License](https://en.esotericsoftware.com/spine-editor-license), [hilo Phaser](https://phaser.discourse.group/t/can-i-use-the-spine-plugin-in-the-example-commercially/13726)
- Runtime para Phaser: `spine-phaser` es oficial, soporta Phaser 3 y 4, Canvas y WebGL. `spine-phaser-v4` 4.3.11+ exige Phaser 4.2.1+ y trae un backend de render nuevo (el antiguo sigue con `renderer: "spine-webgl"`). — [spine-phaser docs](https://esotericsoftware.com/spine-phaser), [Phaser news 2025-04](https://phaser.io/news/2025/04/spine-phaser-v4-runtime-released), [Phaser 4.2 news 2026-07](https://phaser.io/news/2026/07/phaser-4-2-spine-renderer-mesh2d-stencil), [repo runtimes](https://github.com/EsotericSoftware/spine-runtimes)
- Proyectos de ejemplo oficiales (Spineboy, etc.): los archivos de proyecto se ofrecen en la web y los exportados están en la carpeta `examples` del repo de runtimes; Super Spineboy es un juego de plataformas de ejemplo con código. — [Spine Example Projects](https://en.esotericsoftware.com/spine-examples), [Spineboy](https://en.esotericsoftware.com/spine-examples-spineboy), [spine-superspineboy](https://github.com/EsotericSoftware/spine-superspineboy)

**DragonBones / LoongBones**
- Fuentes comunitarias (foro de Defold) dicen que DragonBones se ha renombrado a **LoongBones**, es una herramienta **web gratuita**, seguirá actualizándose y exporta tres archivos (JSON de esqueleto, JSON de atlas, PNG) y también a formato Spine. — [Foro Defold](https://forum.defold.com/t/hope-defold-can-continue-to-support-the-new-loongbones/81757)
- El README de un runtime Pixi de terceros afirma que la empresa "parece haber abandonado DragonBones y sus librerías hace años". — [dragonbones-pixijs README](https://unpkg.com/dragonbones-pixijs@1.0.5/README.md)
- El editor de escritorio DragonBones Pro 5.6.2 (fecha 12-dic-2018) solo aparece en espejos de terceros (no oficial; usar con cautela). — [MajorGeeks](https://www.majorgeeks.com/files/details/dragonbones_pro.html)
- Existe "DB Reborn", conversor de terceros de DragonBones JSON a Spine JSON. — [DB Reborn](https://rfm-code-dev.itch.io/db-reborn)

**Rive**
- Planes en rive.app/pricing: Free, **Cadet 9 USD/puesto/mes**, **Voyager 32 USD/puesto/mes**, **Enterprise 120 USD/puesto/mes**. La página de documentación da otras cifras (Cadet 17 USD mensual o 108 USD/año; Voyager 49 USD mensual o 384 USD/año), lo que sugiere que 9/32 son precios con facturación anual. — [rive.app/pricing](https://rive.app/pricing); [docs pricing](https://rive.app/docs/account-admin/pricing); [Rive vs Spine](https://rive.app/rive-vs-spine)
- Plan gratuito: editor completo; todo plan puede exportar para runtime, pero **las exportaciones del plan Free muestran una pantalla de marca (splash) de Rive**; los planes de pago exportan sin ella. — [docs exporting](https://rive.app/docs/editor/exporting), [pricing](https://rive.app/pricing). El anuncio original de Cadet decía que "exportar pasa a los planes de pago" (contradicción aparente: probablemente cambió después). — [Blog Cadet](https://rive.app/blog/rive-s-new-9-mo-plan)
- No hay tarifa por runtime; los archivos exportados siguen funcionando siempre; runtimes de código abierto (MIT). — [Blog Cadet](https://rive.app/blog/rive-s-new-9-mo-plan)
- Rive incluye ya un agente de IA dentro del editor con créditos por plan. — [AI Agent docs](https://rive.app/docs/editor/ai-agent/ai-agent)

**Spriter / Spriter 2 (BrashMonkey)**
- Spriter Pro se vende en Steam a 59,99 USD (rastreadores, jun-2026). — [Steambase](https://steambase.io/games/spriter-pro/price), [SteamDB](https://steamdb.info/app/332360)
- De Spriter 2 solo aparece el anuncio de **preventa de 2018**; ningún resultado muestra un lanzamiento final. — [GameDev.net 2018](https://www.gamedev.net/news/spriter-2-the-2d-animation-tool-now-available-for-pre-order-r483/)

**Moho (Lost Marble)**
- Moho Pro 14: 399,99 USD; Moho Debut 14: 59,99 USD; pago único. Actualización Pro 13→14: 119,99 USD. Instalador vigente 14.4 (11-nov-2025). No se encontró Moho 15. — [Moho upgrade](https://moho.lostmarble.com/upgrade), [toolradar](https://toolradar.com/tools/moho-pro/pricing) (tercero)

**Live2D Cubism**
- Hay versión FREE y PRO; la PRO se prueba 42 días y luego pasa a FREE. FREE tiene límites de funciones (los datos PRO se abren en FREE pero para guardar hay que ajustarse a los límites). — [live2d.com](https://www.live2d.com/en/), [comparison](https://www.live2d.com/en/comparison/)
- Plan indie: la página de estudiantes da el precio normal del plan indie de 3 años como **230 USD (36 720 JPY)**; una guía de terceros (quizá antigua) da 15 USD/mes, 100 USD/año, 260 USD/3 años. Rebajas del 20 % periódicas (última vista: hasta 27-jul-2026). — [student.live2d.com](https://student.live2d.com/student-discount/en/), [kudos.tv](https://kudos.tv/blogs/stream-blog/live2d), [nota de prensa](https://koubo.jp/article/99033)

**Adobe Animate**
- Adobe anunció su retirada para el 1-mar-2026 y luego rectificó: queda en **"modo mantenimiento"** (sigue disponible, con correcciones, sin funciones nuevas). Precio citado en la cobertura: 34,49 USD/mes, o 22,99 USD/mes con compromiso anual (263,88 USD/año prepago). — [Adobe EOL FAQ](https://helpx.adobe.com/in_hi/animate/kb/end-of-life.html), [PC Gamer](https://www.pcgamer.com/gaming-industry/adobe-animate-discontinued), [Digital Production](https://digitalproduction.com/2026/02/03/adobe-pulls-the-plug-on-animate-at-last.md)

**Unity 2D Animation**
- Paquete gratuito del editor (`com.unity.2d.animation`) con PSD Importer que convierte .psb por capas en un prefab de sprites; versiones 9.x→Unity 2023.1–6000.0, 10.x→6000.1, 11.x→6000.2; el registro lista ya 12–14.x. Solo sirve dentro de Unity. — [2D Animation docs](https://docs.unity3d.com/Packages/com.unity.2d.animation@9.1/manual/index.html), [PSD Importer](https://docs.unity3d.com/Packages/com.unity.2d.psdimporter@11.0/manual/)

**Godot (gratis, MIT)**
- La documentación oficial tiene tutoriales de "Cutout animation" y "2D skeletons" (Skeleton2D + Bone2D); la página estable en inglés está marcada "Work in progress" y la de 4.5 como no actualizada. — [Godot 2D skeletons](https://docs.godotengine.org/en/stable/tutorials/animation/2d_skeletons.html)

**Krita / OpenToonz / Synfig (gratis)**
- Krita: animación fotograma a fotograma; no tiene exportación integrada a hoja de sprites: se renderiza como secuencia de imágenes con fondo transparente (o se usa un script comunitario "Export As Spritesheet"). — [Krita Render Animation](https://docs.krita.org/Render_Animation), [Krita Artists](https://krita-artists.org/t/sprite-sheets-editing-brush-presets-and-alternating-brushes/17079), [kritaSpritesheetManager](https://gitee.com/themoonbear/kritaSpritesheetManager)
- OpenToonz y Synfig Studio aparecen descritos como gratuitos y de código abierto (Synfig: vectorial con interpolación y huesos), pero solo en listados de baja autoridad. — [zipdo](https://zipdo.co/best/2d-animator-software/)

**Tabla resumen (precio / plataforma / exporta / runtime web)**

| Herramienta | Precio (dic-2026) | Windows | Exporta | ¿Uso con Phaser 3? |
|---|---|---|---|---|
| Spine Essential | ~69 USD único | sí | JSON/binario + atlas, PNG/GIF/vídeo | Sí, runtime oficial `spine-phaser` (con licencia) |
| Spine Professional | ~369 USD único | sí | ídem + mallas, IK, física | Sí |
| LoongBones (ex-DragonBones) | gratis (web) | navegador | JSON+atlas+PNG, formato Spine | Estado del runtime Phaser no verificado |
| Rive | Free con splash; 9 USD/mes sin splash | web/escritorio | `.riv` | Runtimes web MIT; sin integración oficial con Phaser hallada |
| Spriter Pro | 59,99 USD (Steam) | sí | SCML/SCON, PNG/GIF | Sin runtime mantenido hallado |
| Moho Debut / Pro | 59,99 / 399,99 USD único | sí | vídeo, secuencias de imagen | Vía hoja de sprites |
| Live2D Cubism | FREE limitado; indie ~230 USD/3 años | sí | moc3 (SDK propio) | SDK web propio, no Phaser |
| Adobe Animate | ~22,99–34,49 USD/mes, en mantenimiento | sí | hoja de sprites, vídeo, HTML5 | Vía hoja de sprites |
| Godot / Krita / Blender / Synfig / OpenToonz | gratis | sí | secuencias PNG | Vía hoja de sprites |

(Las columnas "Exporta" y "Windows" de Spine, Spriter, Moho, Live2D y Animate son **[no reverificado]** hoy; ver webs oficiales.)

### Inferences
- Para Phaser 3 + TypeScript, el único flujo esquelético con runtime oficial y vivo es Spine. Essential (69 USD) basta para personajes "de piezas rígidas" (como marionetas), pero sin mallas ni IK; quien quiera deformaciones suaves necesita Professional.
- "Alternativa gratuita" realista por herramienta de pago: Spine → Godot (Skeleton2D) o Blender (COA Tools/Grease Pencil) o Synfig, exportando fotogramas PNG y empaquetándolos; Animate/Moho → OpenToonz, Krita, Synfig; Live2D → versión FREE (limitada) o deformación de mallas en Blender.
- Rive Free obliga a mostrar splash; para un juego de aficionado puede ser aceptable, pero no hay integración oficial con Phaser, así que habría que superponer un canvas de Rive: poco práctico para personajes dentro de la escena.
- DragonBones como opción gratuita "de toda la vida" es hoy arriesgada: editor de escritorio sin descarga oficial verificable y runtimes mantenidos por terceros.

### Gaps
- No se pudo abrir ninguna página oficial de precios (bloqueo de red): confirmar en vivo Spine, Rive, Live2D, Moho antes de comprar.
- Precio exacto de Enterprise de Spine por usuario; precio actual de Adobe Animate tras la rectificación.
- LoongBones: no se encontró la web oficial ni licencia; un sitio de descargas (FileCR, no fiable) lo describe como "basado en IA". Sin verificar si su runtime funciona con Phaser 3.x actual.
- Spriter 2: no se pudo confirmar si se lanzó, sigue en acceso anticipado o se abandonó (brashmonkey.com inaccesible).
- Creature (Kestrel Moon): sin resultados de precio/estado. **[no reverificado]** web: https://creature.kestrelmoon.com/
- COA Tools / COA Tools 2 para Blender: sin resultados sobre compatibilidad con Blender actual. **[no reverificado]** repos: https://github.com/ndee85/coa_tools y https://github.com/Aodaruma/coa_tools2
- Blender Grease Pencil (gratis, GPL): no reverificado hoy; https://www.blender.org/features/story-artist/
- Juegos notables por herramienta (p. ej. Spine: Darkest Dungeon, Slay the Spire; Live2D: VTubers y gachas) **[no reverificado]**: ver https://esotericsoftware.com/spine-showcase
- Synfig (https://www.synfig.org/) y OpenToonz (https://opentoonz.github.io/e/) solo confirmados por listados secundarios.

## 2. Herramientas de pixel art y empaquetadores de texturas

### Takeaway
Aseprite cuesta 19,99 USD (Steam/itch.io) y su código puede compilarse legalmente para uso propio sin pagar, aunque no redistribuirse; Pixelorama (MIT) es la alternativa gratuita más completa. TexturePacker cuesta 49,99 USD de pago único y tiene un modo gratuito solo para proyectos no comerciales; Free Texture Packer (MIT) y el exportador de hojas del propio Aseprite cubren el caso gratis.

### Cited Findings
- **Aseprite**: 19,99 USD en Steam (estable todo 2026; una oferta a 13,99 USD en marzo-2026) y 19,99 USD mínimo en itch.io (incluye clave de Steam). Versiones recientes v1.3.17–1.3.18. — [Steambase](https://steambase.io/games/aseprite/price), [itch.io](https://dacap.itch.io/aseprite), [blog Aseprite jun-2026](https://blog.aseprite.org/2026/06/30/new-website-account/)
- Aseprite, licencia: desde v1.1.8 (agosto 2016) es EULA propietario con código disponible; **se puede descargar el código, compilarlo y usarlo para fines propios, incluso crear arte para juegos comerciales; no se pueden redistribuir binarios compilados**. — [New source code license (2016)](https://dev.aseprite.org/2016/09/01/new-source-code-license/), [FAQ comunidad](https://community.aseprite.org/faq), [Wikipedia](https://en.wikipedia.org/wiki/Aseprite), [explicación paid vs source](https://en.bioerrorlog.work/entry/aseprite-open-vs-paid-version)
- Hay guías para compilarlo, incluso automáticamente con GitHub Actions. — [DEV Community](https://dev.to/bsymbolic/building-aseprite-from-source-a-paid-pixel-art-editor-free-if-you-compile-it-44h3), [GitHub Actions](https://the0cp.github.io/posts/aseprite)
- **Pixelorama**: código abierto con licencia MIT, "actualizaciones gratis para siempre" (ficha de Steam). — [Steam Pixelorama](https://store.steampowered.com/app/2779170)
- **Pro Motion NG**: 24,99 USD en Steam (mínimo histórico 19,99); PC Gamer citaba antes 40 USD y una versión gratuita limitada. — [Steam](https://store.steampowered.com/app/671190), [DekuDeals](https://www.dekudeals.com/items/pro-motion-ng), [PC Gamer](https://www.pcgamer.com/best-pixel-art-maker-tools/)
- **Pyxel Edit**: precios contradictorios: 9 USD (PC Gamer, con beta gratuita antigua) frente a 39 USD pago único (SourceForge). — [PC Gamer](https://www.pcgamer.com/best-pixel-art-maker-tools/), [SourceForge](https://www.sourceforge.net/software/product/Pro-Motion-NG)
- **GraphicsGale**: gratis, solo Windows. — [PC Gamer](https://www.pcgamer.com/best-pixel-art-maker-tools/)
- **Pixel Composer** (editor por nodos para efectos y pixel art procedural): 9,99 USD en Steam; 10 USD mínimo en itch.io con clave de Steam. — [Steambase](https://steambase.io/games/pixel-composer/price), [itch.io](https://makham.itch.io/pixel-composer)
- **TexturePacker**: licencia de un usuario **49,99 USD, pago único, sin suscripción**, con 12 meses de versiones nuevas (la licencia no caduca); Windows/macOS/Linux. Lotes: +PhysicsEditor 59,99; 2D GameDev Bundle 79,99. Un tercero cita 55 USD y versión 8.2.0. — [Tienda CodeAndWeb](https://www.codeandweb.com/store/texturepacker-single), [FileHorse](https://www.filehorse.com/download-texturepacker)
- TexturePacker modo gratuito ("Essential"): solo funciones básicas y **solo para proyectos no comerciales**; prueba completa de 7 días. — [Is TexturePacker free?](https://www.codeandweb.com/texturepacker/knowledgebase/is-texturepacker-free), [uso comercial del modo essential](https://www.codeandweb.com/texturepacker/knowledgebase/use-essential-mode-for-commercial-product)
- **Free Texture Packer**: herramienta de escritorio de código abierto (MIT) para crear hojas de sprites, orientada a Phaser/Unity. — [SourceForge mirror](https://sourceforge.net/mirror/free-texture-packer/)

### Inferences
- Para este lector: Aseprite (19,99 USD o compilado) o Pixelorama (gratis) cubren dibujo + animación + exportación de hoja; no hace falta TexturePacker en un proyecto pequeño.
- Un juego con anuncios o monetizado cuenta como comercial: el modo gratuito de TexturePacker no serviría; Free Texture Packer sí.

### Gaps
- **LibreSprite** (bifurcación GPL del último Aseprite libre; https://libresprite.github.io/) y **Piskel** (editor web gratuito; https://www.piskelapp.com/): sin resultados hoy sobre estado/última versión. **[no reverificado]**
- Carga nativa de Aseprite en Phaser 3 (`this.load.aseprite` + `anims.createFromAseprite`, exportando JSON "Array" con etiquetas): **[no reverificado]** hoy; comprobar en https://docs.phaser.io/
- Precio vigente real de Pyxel Edit (https://pyxeledit.com/) y si sigue en desarrollo.
- Versión exacta actual de Pixelorama (se buscó "1.1" sin confirmación).

## 3. De 3D a sprites (Blender, Mixamo, shaders de pixel art)

### Takeaway
Blender (gratis) más animaciones de Mixamo (gratis con Adobe ID, uso comercial sin regalías) permite sacar hojas de sprites con muchas animaciones sin dibujar cada fotograma; es el método que hizo famoso Dead Cells. El resultado necesita retoque y un estilo que disimule el origen 3D.

### Cited Findings
- **Mixamo**: gratis con Adobe ID, sin suscripción a Creative Cloud; personajes y animaciones se pueden usar **sin regalías en proyectos personales, comerciales y sin ánimo de lucro, incluidos videojuegos**. — [Mixamo FAQ (Adobe)](https://helpx.adobe.com/be_en/creative-cloud/faq/mixamo-faq.html)
- Restricciones según personal de Adobe en su foro: no redistribuir los archivos en bruto (p. ej. en paquetes de assets) ni usarlos para entrenar modelos de aprendizaje automático; no hay obligación de atribución. — [Mixamo FAQ licensing (Adobe Community)](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775)
- **Dead Cells**: Thomas Vasseur (único artista durante ~1 año) explica que usaron un flujo 3D para producir pixel art sin redibujar cada cambio: animación por poses clave como en 2D y luego fotogramas interpolados; modelos y animación en 3ds Max y una herramienta propia que renderiza a sprites 2D. — [Art Design Deep Dive (copia)](https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells), [80.lv entrevista](https://80.lv/articles/interview-with-the-developers-of-dead-cells), [80.lv caso de estudio](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)
- Complemento **Sprite Sheet Generator** (extensions.blender.org): renderiza animaciones de armadura a una hoja con una fila por animación y ángulo, salida PNG + JSON; Blender 3.6+, probado hasta 5.1.1. — [Blender Extensions](https://extensions.blender.org/add-ons/sprite-sheet-generator/)
- Otros: `blender-spritesheets` (hoja + metadatos, pensado para Unity), `blender-sprite-render`, y **Lospec Blender Toolkit** (gratis; render pixelado). — [blender-spritesheets](https://github.com/smallcoderofme/blender-spritesheets), [blender-sprite-render](https://github.com/coreway-labs/blender-sprite-render), [Lospec toolkit](https://lospec.com/blender-toolkit)
- Receta habitual del "look" pixel: sombreado toon, contornos, render a baja resolución sin suavizado y corrección/reducción de paleta en el compositor. — [Blender Studio: 3D pixel art](https://studio.blender.org/blog/3d-pixel-art-in-blender), [80.lv](https://80.lv/articles/learn-how-to-turn-your-blender-models-into-pixel-art), [hilo OpenGameArt](https://opengameart.org/node/44067)
- Tutorial paso a paso de sprites isométricos pixel desde modelo 3D en Blender (cámara, render PNG RGBA, montaje de hoja) y curso de pago de GameDev.tv. — [ArtStation J. S. Abbott](https://jsabbott.artstation.com/blog/YQaAw/tutorial-creating-2d-pixel-art-style-isometric-sprites-from-a-3d-model-in-blender), [GameDev.tv](https://gamedev.tv/courses/blender-sprites)

### Inferences
- Flujo gratuito completo: modelo sencillo (o personaje de Mixamo) → animación Mixamo → Blender con cámara ortográfica y shader toon → secuencia PNG → Free Texture Packer/Aseprite → Phaser.
- Compensa cuando hay muchas animaciones o direcciones; para un personaje con 4–6 animaciones cortas, dibujar a mano suele ser más rápido y con más carácter.

### Gaps
- No se abrió el artículo original en gamedeveloper.com (solo copia y extractos).
- No se verificó hoy la licencia/condiciones actuales de Mixamo en los Términos de uso de Adobe, solo la FAQ y respuestas del foro.

## 4. Herramientas con IA (2026)

### Takeaway
En 2026 hay generadores de sprites pixel art con cierta capacidad de animación (PixelLab, Retro Diffusion) y agentes de IA dentro de editores (Rive), pero las fuentes halladas son sobre todo guías de proveedores y foros: sirven para bocetos y variaciones, no hay evidencia independiente de animaciones consistentes listas para usar sin retoque.

### Cited Findings
- **PixelLab**: una comparativa (actualizada sept-2026) lo sitúa como la mejor opción para personajes animados porque permite posar/rotar un esqueleto, rotación a 4 y 8 direcciones y plugin para Aseprite. — [Cinevva guide](https://app.cinevva.com/guides/ai-pixel-art-generators) (guía de un tercero con interés comercial)
- **Retro Diffusion**: extensión para Aseprite que se ejecuta en local (requiere GPU razonable y Aseprite); pago único ~20 USD (Lite) / ~65 USD (completa). Un comentario antiguo dice que no generaba animaciones; la ayuda de Scenario (nov-2026) describe un modelo "RD Animation" que genera sprites animados a partir de un sprite base. — [itch.io Retro Diffusion](https://astropulse.itch.io/retrodiffusion), [Scenario help](https://help.scenario.com/en/articles/retro-diffusion-models-the-essentials/), [Cinevva](https://app.cinevva.com/guides/ai-pixel-art-generators)
- Advertencia de licencias: si se da como entrada arte con licencia abierta (p. ej. LPC, CC-BY-SA), el resultado hereda esas obligaciones; hay que revisar la licencia del plan y de cada referencia antes de publicar. — [comentario OpenGameArt](https://lpc.opengameart.org/user/131989/comments), [Cinevva](https://app.cinevva.com/guides/ai-pixel-art-generators)
- Mixamo no puede usarse para entrenar modelos de IA. — [Adobe Community](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775)
- Rive tiene un agente de IA en el editor (créditos según plan). — [Rive AI Agent](https://rive.app/docs/editor/ai-agent/ai-agent)

### Inferences
- Uso prudente: IA para ideas, poses clave o direcciones extra; limpieza y coherencia fotograma a fotograma a mano en Aseprite/Pixelorama.
- Riesgos no resueltos: consistencia del personaje entre fotogramas, tamaños/paletas estables, y situación legal (derechos de autor de obra generada, políticas de tiendas).

### Gaps
- No se encontraron evaluaciones independientes de calidad de animación generada, ni los textos de licencia de PixelLab o Retro Diffusion.
- No se verificaron precios/planes de PixelLab (https://www.pixellab.ai/) ni otras herramientas (God Mode AI, interpolación tipo ToonCrafter): sin resultados fiables hoy.

## 5. Recursos de aprendizaje (libros, canales, cursos; español)

### Takeaway
Lo verificado hoy: *Game Anim* 2.ª ed. (incluye capítulo nuevo de 2D y pixel art), *Pixel Logic*, los tutoriales en GIF de saint11 (gratis), New Frame Plus, el blog de Slynyrd, y la documentación/ejemplos oficiales de Spine (disponible también en español). El resto de la lista clásica existe con casi total seguridad, pero no se pudo contrastar hoy URL por URL.

### Cited Findings
- **Game Anim: Video Game Animation Explained**, Jonathan Cooper, 2.ª ed. (abril 2021, CRC Press/Routledge, ISBN 9780367707651): añade un capítulo nuevo de **animación 2D y pixel art**, reinterpreta los 12 principios y propone 5 fundamentos de la animación de juegos. De pago. — [Routledge](https://www.routledge.com/Game-Anim-Video-Game-Animation-Explained/Cooper/p/book/9780367707651). Web del autor con enlaces a vídeos: [gameanim.com](https://www.gameanim.com/tag/youtube/)
- **Pixel Logic – A Guide to Pixel Art**, Michael Azzi (Michafrar): libro digital de ~240 páginas (edición actualizada 2022), con vista previa gratuita; de pago en Gumroad (precio no visible en los resultados; Payhip lo lista "paga lo que quieras" desde 10 USD). — [Gumroad](https://michafrar.gumroad.com/l/pixel-logic), [Payhip](https://payhip.com/b/oURjI), [80.lv](https://80.lv/articles/pixel-logic-a-pixel-art-tutorial-book/)
- **saint11 (Pedro Medeiros, Studio Miniboss; artista de Celeste/TowerFall)**: más de 40 tutoriales de pixel art en GIF animado (fundamentos, animación, efectos), **gratis** en su web; paquete de pago opcional en itch.io y Patreon. En 2022 se dijo que no planeaba hacer más. — [saint11.org](https://saint11.org/blog/pixel-art-tutorials/), [itch.io Studio Miniboss](https://studiominiboss.itch.io/pixel-art-tutorials/community), [Creative Bloq](https://www.creativebloq.com/news/artist-makes-animated-gif-tutorials-to-teach-you-pixel-art), [Patreon](https://www.patreon.com/saint11)
- **Slynyrd (Raymond Schlitter)**: "Pixelblog" con tutoriales escritos gratuitos; usa Aseprite; tiene canal de YouTube. — [slynyrd.com](https://slynyrd.com/about)
- **New Frame Plus (Daniel Floyd)**: canal de YouTube dedicado a explicar la animación de videojuegos (gratis); usuario @DanFloydPlus. — [entrevista Agora](https://agora.community/content/a-conversation-with-daniel-floyd), [ejemplo de episodio](https://amara.org/videos/0hbtI1ckjQff/info/how-do-inkling-transformations-work)
- **Spine oficial (gratis)**: guía de usuario, colección de tutoriales y vídeos, proyectos de ejemplo, foro con sección de tutoriales; talleres oficiales de pago. Hay versión en **español** del sitio (es.esotericsoftware.com). — [Documentación](https://esotericsoftware.com/spine-editor-documentation), [Ejemplos](https://en.esotericsoftware.com/spine-examples), [Tutoriales del foro (es)](https://es.esotericsoftware.com/forum/t/Tutorials), [Talleres (es)](https://es.esotericsoftware.com/spine-workshops)
- Tutorial escrito gratuito de Spine en Kodeco. — [Kodeco](https://www.kodeco.com/54511/2d-skeletal-animation-with-spine-tutorial)
- **Español / cursos**: KSchool ofreció "Iniciación a la animación 2D con Spine" (30 h, 495 EUR, folleto de 2021: puede estar desfasado). Coloso tiene cursos de Spine con página en español (p. ej. Lucas Gallo; exigen Spine Pro 4.1+), de pago. — [KSchool PDF](https://kschool.com/wp-content/uploads/2021/04/KSchool_Curso_Iniciacion_a_la_animacion_2D_con_Spine_STREAMING.pdf), [Coloso Lucas Gallo](https://coloso.global/es/products/2danimator-lucasgallo-us)
- Curso en Udemy "Spine PRO: A Complete 2D Character Animation Guide" (de pago, inglés). — [comidoc](https://comidoc.com/udemy/spine-pro-a-complete-2d-character-animation-guide)

### Inferences
- Ruta gratuita razonable para un principiante: GIFs de saint11 → Pixelblog de Slynyrd → New Frame Plus (para entender "por qué se siente bien") → un libro (Pixel Logic para pixel; Game Anim si quiere teoría de juego).
- No apareció ningún canal de YouTube en español claramente destacado sobre Spine o animación pixel; lo más sólido en español es la documentación oficial traducida de Spine.

### Gaps (existencia muy probable, **no reverificada hoy**; URL para comprobar)
- *The Animator's Survival Kit* (Richard Williams, Faber; de pago): https://www.faber.co.uk/ — *The Illusion of Life* (Thomas & Johnston, Disney Editions; de pago) — *Timing for Animation* (Whitaker & Halas, Routledge; de pago): https://www.routledge.com/
- Canales de YouTube (gratis): AdamCYounis https://www.youtube.com/@AdamCYounis · MortMort https://www.youtube.com/@MortMort · Brandon James Greer https://www.youtube.com/@BJGpixel · GDC (charlas de Animation Bootcamp) https://www.youtube.com/@Gdconf y https://gdcvault.com/ · Masahiro Sakurai on Creating Games (categoría de animación; serie terminada en 2024) https://www.youtube.com/@sora_sakurai_en
- Armanimation y Think Citric (tutoriales de Spine en YouTube): ningún resultado hoy; no se pudo confirmar actividad ni URL.
- Precio actual de Pixel Logic en Gumroad.
- Recursos en español de calidad (canales de pixel art/animación de juegos): búsqueda sin resultados concluyentes; hace falta una búsqueda dedicada en YouTube.
- Los cursos de Coloso pueden estar en inglés/coreano con subtítulos pese a la página en español: no verificado.

## 6. Dónde estudiar animaciones reales y dónde conseguir assets legales

### Takeaway
Para estudiar: proyectos de ejemplo oficiales de Spine (abribles y diseccionables), artículos de estudios (Dead Cells) y archivos como The Spriters Resource, que alojan material con copyright extraído de juegos: válido para mirar y aprender, no para reutilizar. Para usar en juegos propios: Kenney (CC0), Ninja Adventure y 0x72 (CC0), LPC (CC-BY-SA/GPL con créditos obligatorios), Mixamo (libre de regalías, sin redistribuir archivos).

### Cited Findings
- **The Spriters Resource** se define como web de archivo y preservación de material de videojuegos; su FAQ reconoce que los sprites se extraen de juegos y que **no reclama derechos** sobre ellos; a la pregunta de si se pueden usar en proyectos propios responde solo "depende". — [FAQ](https://spriters-resource.com/page/faq), [About](https://www.spriters-resource.com/page/about)
- Opinión habitual en foros (no es autoridad legal): usar sprites extraídos deja expuesto a infracción de copyright; como mucho, arte provisional que no se publica. — [Construct](https://www.construct.net/en/forum/general/open-topic-33/using-game039s-sprites-42509), [Defold](https://forum.defold.com/t/guidence-about-legal-issue-with-sprite-games/34089)
- **Proyectos de ejemplo de Spine**: archivos de proyecto descargables y exportaciones en el repo. — [Spine examples](https://en.esotericsoftware.com/spine-examples), [repo](https://github.com/EsotericSoftware/spine-runtimes)
- **Kenney.nl**: todos los assets de sus páginas son **dominio público (CC0)**, uso comercial permitido, atribución no obligatoria. — [Kenney support](https://kenney.nl/support), [Platformer Pack Redux](https://kenney.nl/assets/platformer-pack-redux)
- **Ninja Adventure** (pixel-boy, itch.io): CC0; incluye arte, animaciones, fuentes, sonidos y música. — [itch.io](https://pixel-boy.itch.io/ninja-adventure-asset-pack)
- **0x72 µFantasy**: CC0. — [itch.io](https://0x72.itch.io/microfantasy). Colección de assets CC0 en itch.io: [colección](https://itch.io/c/3305113/cc0)
- **Tiny Swords** (Pixel Frog): gratis, uso personal y comercial y modificación permitidos, crédito opcional; **prohibido redistribuir o revender los archivos**; el pack de enemigos es para quien paga 15 USD o más. No es CC0. — [itch.io](https://pixelfrog-assets.itch.io/tiny-swords)
- **LPC / Universal LPC Spritesheet Character Generator**: cada pieza tiene una o varias licencias abiertas (CC0, CC-BY-SA 3.0, OGA-BY 3.0, GPL 3.0 según la pieza); hay que **acreditar a los autores**; el generador descarga un archivo de créditos (CSV/texto) de las piezas elegidas y el repo incluye CREDITS.csv; uso comercial permitido cumpliendo atribución y compartir-igual. — [repo LiberatedPixelCup](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator), [OpenGameArt](https://lpc.opengameart.org/comment/27086)
- **Mixamo**: ver sección 3. — [FAQ](https://helpx.adobe.com/be_en/creative-cloud/faq/mixamo-faq.html)

### Inferences
- "Compartir-igual" (CC-BY-SA) y GPL en LPC pueden obligar a publicar bajo la misma licencia las modificaciones del arte; para un juego web sencillo, CC0 (Kenney, Ninja Adventure) evita toda complicación.
- Estudiar hojas extraídas (contar fotogramas, ver poses clave) es práctica común de aprendizaje; el riesgo legal aparece al copiar o publicar ese material.

### Gaps
- No se halló análisis jurídico formal sobre The Spriters Resource (solo su FAQ y foros).
- **OpenGameArt** (licencias por asset: CC0, CC-BY, CC-BY-SA, OGA-BY, GPL; FAQ en https://opengameart.org/content/faq), **CraftPix freebies** (licencia propia, https://craftpix.net/freebies/ y https://craftpix.net/file-licenses/) y **Ansimuz** (https://ansimuz.itch.io/): **[no reverificado]** hoy; leer la licencia de cada pack.
- Sprout Lands y otros packs populares de itch.io: licencia sin verificar.
- Blogs de arte de estudios y artbooks concretos (más allá de Dead Cells): no investigado en esta sesión.

## 7. Cómo analizar la animación de un vídeo de juego

### Takeaway
Basta con avanzar fotograma a fotograma (teclas `.` y `,` en YouTube y en mpv) o extraer los fotogramas con ffmpeg, y apuntar cuántos fotogramas dura cada fase del movimiento.

### Cited Findings
- **mpv**: `.` avanza un fotograma y pausa; `,` retrocede un fotograma; se pueden reasignar en `input.conf`. — [manual mpv (Debian)](https://manpages.debian.org/unstable/mpv/mpv.1.en.html)
- **YouTube**: con el vídeo en pausa, `.` avanza un fotograma y `,` retrocede uno; solo en navegador de escritorio. — [vidIQ](https://vidiq.com/es/blog/post/youtube-frame-by-frame/) (fuente secundaria)
- Dead Cells como modelo de qué mirar: primero poses clave legibles con los mínimos fotogramas, luego intermedios. — [Deep Dive Dead Cells](https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells)

### Inferences
- Qué medir (práctica estándar de animación de juegos, coherente con *Game Anim* y New Frame Plus): fotogramas de **anticipación**, de **golpe/activo** y de **recuperación**; fotogramas totales y si el ciclo es en bucle; cuántos dibujos distintos hay frente a fotogramas repetidos (animar "a doses/treses"); cuánto tarda en responder al botón; pausas de impacto (hitstop), temblor de pantalla, estiramiento y aplastamiento, estelas y efectos que no son parte del sprite.
- Un vídeo a 60 fps muestra cada fotograma del juego; a 30 fps se pierde la mitad: preferir capturas a 60 fps y contar en fotogramas de vídeo, luego convertir a milisegundos (1 fotograma a 60 fps ≈ 16,7 ms).

### Gaps
- **ffmpeg** y **VLC**: sin fuente verificada hoy. Uso estándar **[no reverificado]**: `ffmpeg -ss 00:01:10 -t 3 -i video.mp4 fotogramas/%04d.png` (extrae 3 s como PNG); `ffmpeg -i video.mp4 -vf "fps=60,scale=iw/2:-1,tile=10x6" hoja.png` (hoja de contacto); en VLC la tecla `E` avanza un fotograma (no retrocede). Documentación: https://ffmpeg.org/ffmpeg.html y https://wiki.videolan.org/
- No se buscaron herramientas específicas de análisis (p. ej. visores de hitboxes o datos de fotogramas de juegos de lucha).

# Pocas poses, mucho código: así animan los roguelikes

Los roguelikes y sus parientes no comparten una técnica de animación, comparten una economía: pocas poses clave muy legibles, y casi todo lo demás (peso, impacto, vida) añadido por código. Las notas distinguen cinco familias: pixel art fotograma a fotograma (Celeste, Nuclear Throne, Enter the Gungeon, Children of Morta, Skul), dibujo a mano (Hollow Knight, Cuphead), esqueleto 2D con Spine (Slay the Spire, Darkest Dungeon, Cult of the Lamb, Monster Train), 3D convertido a 2D (Dead Cells, Hades) y arte casi estático movido por interpolaciones y sombreadores (Balatro, y buena parte de los combates de Slay the Spire y Darkest Dungeon). En todas, el jugador ataca sin anticipación y con recuperación larga, y el enemigo al revés: anticipación larga que sirve de aviso y pausa posterior de 0,25 a 1 segundo para castigarlo. El dato mejor verificado de toda la investigación es el código publicado de Celeste: Madeline no tiene dibujos de aplastar y estirar, se escala a 0,6 × 1,4 al saltar y vuelve a 1 a razón de 1,75 por segundo. Para un proyecto en Phaser 3.90 con personajes dibujados en SVG por código, la vía que mejor encaja es la que ya usan esos juegos baratos de producir: piezas montadas en contenedores, interpolaciones, muelles y pausa de impacto, sin Spine (de pago, pensado para un animador con editor). La principal limitación del informe es de acceso: la red de la sesión bloqueó casi todas las webs, así que muchas cifras proceden de fragmentos del buscador y van marcadas como tales; no hay datos fiables de Archero, Survivor.io, AFK Arena, Brotato ni de los fotogramas exactos de Hades, Hollow Knight o Gungeon.

## Cómo leer las etiquetas de evidencia

Cada dato lleva una de cuatro etiquetas, heredadas de las notas de investigación. **[leído]** significa que el investigador abrió el documento original completo (código de Celeste y de Phaser en GitHub y npm, archivos de ejemplo de Spine, documentación de Aseprite y Godot en GitHub, tutoriales en GIF de Pedro Medeiros, transcripciones de los vídeos de Masahiro Sakurai). **[medido]** significa que la cifra la calculó el investigador con un programa sobre archivos oficiales (los proyectos de ejemplo de Spine 4.2, la duración de los GIF). **[fragmento de búsqueda]** significa que el dato viene del extracto que devolvió el buscador sobre esa dirección, sin poder abrir la página: probablemente correcto, pero conviene comprobar el literal antes de citarlo; cuando además es una medición o afirmación de aficionados y no del estudio, se añade "comunidad". **[no verificado]** cubre tres cosas: recuerdos del investigador sin contrastar, reglas prácticas del oficio sin fuente, y síntesis propias. Las tablas orientativas de fotogramas son casi todas de este último tipo y deben usarse como punto de partida para probar, no como estándar.

## Cinco familias técnicas, cada una con sus juegos y su precio oculto

La elección de técnica no la decide el gusto sino qué se vuelve caro. En pixel y en dibujo a mano se paga por fotograma y por dirección; en esqueleto se paga el montaje inicial y luego casi nada; en 3D convertido a 2D se paga saber modelar y, si hay muchos ángulos, memoria; en arte estático se paga programación. La tabla resume las notas; la columna de coste es inferencia de los casos, no medición publicada **[no verificado]**.

| Familia | Juegos confirmados en las notas | Cómo se construye el personaje | Qué sale caro | Qué sale barato |
|---|---|---|---|---|
| Pixel fotograma a fotograma | Celeste, Shovel Knight, Nuclear Throne, Enter the Gungeon, Isaac Rebirth, Noita, Children of Morta, Skul, Eastward, Moonlighter | Sprite pequeño; cada pose se dibuja entera; arma, pelo o trajes a veces como piezas aparte | Cada animación nueva, cada dirección, cada cambio de diseño | Cada fotograma suelto; memoria |
| Dibujo a mano en alta resolución | Hollow Knight, Cuphead, Nine Sols, Have a Nice Death | Fotogramas completos dibujados (papel o Photoshop) y exportados como PNG | Todo: es la familia más cara por fotograma | Nada, salvo que el diseño sea muy simple |
| Esqueleto 2D (Spine y similares) | Slay the Spire 1 y 2, Darkest Dungeon 1, Cult of the Lamb, Monster Train 1 y 2; variante propia de Klei (Don't Starve, Griftlands) | Una ilustración troceada en piezas, unidas a huesos; se animan los huesos | Giros en profundidad; rehacer el esqueleto cuando ya hay muchas animaciones | Animaciones nuevas, aspectos, armas, memoria |
| 3D convertido a sprites | Dead Cells, Hades (1), Donkey Kong Country | Modelo 3D con esqueleto, animado y fotografiado a baja resolución | Saber 3D; memoria si hay muchos ángulos | Retocar tiempos, añadir armaduras, reutilizar animaciones |
| 3D en tiempo real con aspecto 2D | Darkest Dungeon II, Rogue Legacy 2, Curse of the Dead Gods, Ravenswatch | Modelo 3D con sombreado estilizado | Motor 3D y sombreadores | No guarda fotogramas |
| Arte estático más movimiento por código | Balatro; combates de Slay the Spire y Darkest Dungeon; Vampire Survivors en origen | Una imagen o pocas poses; el motor desliza, escala, sacude y destella | Programar la sensación | Cada personaje nuevo cuesta casi cero |

### Pixel art: el coste está en el número de fotogramas, no en el dibujo

El patrón que repiten las notas es un personaje pequeño, pocas animaciones cortas y mucho añadido por código. **Nuclear Throne** es el mínimo viable de un juego de disparos cenital: cada personaje jugable tiene solo cuatro animaciones de cuerpo (reposo, andar, daño, muerte) y un ejemplo de modificación usa 4, 6 y 3 fotogramas para las tres primeras; no hay animación de disparo porque el ataque lo interpreta el arma, que es un sprite aparte **[fragmento de búsqueda, comunidad]** ([guía de mods](https://steamcommunity.com/sharedfiles/filedetails/?id=501748313), [preguntas frecuentes de NTT](https://itch.io/t/33311/custom-graphics-faq)). **Shovel Knight** trató casi todos los sprites "como Mega Man", con 4 o 5 colores cada uno, descartó un diseño de King Knight porque "un sprite demasiado detallado también es muy difícil de animar" y sus personajes en reposo usan en general 2 fotogramas **[fragmento de búsqueda]** ([Breaking the NES](https://www.yachtclubgames.com/blog/breaking-the-nes/), [creación de un sprite](https://old.yachtclubgames.com/2020/03/creating-a-shovel-knight-character-sprite)). **Enter the Gungeon** pide a quien hace modificaciones mantener los sprites por debajo de 30 × 30 píxeles y añade el contorno negro automáticamente **[fragmento de búsqueda, comunidad]** ([guía de mods](https://mtgmodders.gitbook.io/etg-modding-guide/all-things-spriting/important-sprite-creation-information.)).

Hay dos formatos alternativos a "una hoja con fotogramas completos". **The Binding of Isaac: Rebirth** anima por capas en archivos `.anm2`, y los trajes son capas extra sobre Isaac **[fragmento de búsqueda, comunidad]** ([Isaac Blueprints](https://isaacblueprints.com/tutorials/basics/animation_editor/)); **Noita** usa una imagen más un XML con el tamaño, número de fotogramas y velocidad de cada animación **[fragmento de búsqueda, comunidad]** ([wiki de Noita](https://noita.wiki.gg/wiki/Modding:_Making_a_custom_spritesheet)). **Celeste** separa el pelo del cuerpo: es una cadena de nodos simulada, no un dibujo **[leído]** ([Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)).

La lección de coste es unánime. Dead Mage hizo **Children of Morta** con dos artistas dibujando todo fotograma a fotograma, creyó que el pixel art sería más fácil para un equipo pequeño y "resultó necesitar muchísimo trabajo"; Digital Sun dijo lo mismo de **Moonlighter**; **Eastward** cita unos 70.000 fotogramas dibujados a mano **[fragmento de búsqueda]** ([postmortem de Children of Morta](https://gamedeveloper.com/design/postmortem-children-of-morta), [80.lv sobre Moonlighter](https://80.lv/articles/moonlighter-building-pixel-art-preparing-for-switch/), [Game Developer sobre Eastward](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures)). **Skul** se hizo con Aseprite y la cámara de píxel perfecto de Unity, y un importador de animaciones les ahorró 200 horas en un mes **[fragmento de búsqueda]** ([caso de Unity](https://unity.com/resources/skul-the-hero-slayer-case-study)). **Vampire Survivors** partió de un paquete de sprites comprado; Luca Galante gastó unas 1.100 libras en arte y música durante un año, y el aspecto tosco fue en parte un accidente de escalado que le gustó **[fragmento de búsqueda]** ([PC Gamer](https://www.pcgamer.com/uk/vampire-survivors-didnt-rip-off-castlevania-sprites-after-all/), [Game Developer](https://www.gamedeveloper.com/design/vampire-survivors-development-sounds-like-an-open-source-fueled-fever-dream)).

### Dibujo a mano: de la silueta simple de Hollow Knight a los 1.200 fotogramas de Cuphead

**Hollow Knight** se dibujó y animó de forma tradicional en Photoshop y se exportó como PNG simples; los bocetos de Ari Gibson se fotografiaban con el móvil y se limpiaban en el ordenador **[fragmento de búsqueda]** ([caso de Unity](https://unity.com/case-study/hollow-knight), [Game Informer](https://www.gameinformer.com/2018/10/16/the-making-of-hollow-knight)). **Cuphead** anima a 24 fotogramas por segundo sobre un juego a 60, con cada fotograma a lápiz y tinta sobre papel; cada protagonista ronda los 1.200 fotogramas y cada jefe entre 800 y 1.400. El total publicado no cuadra entre fuentes: unos 50.000 según Intel y más de 120.000 según Inverse **[fragmento de búsqueda]** ([Unity](https://unity.com/made-with-unity/cuphead), [Intel](https://game.info.intel.com/gaming-access/you-wont-believe-how-many-hand-drawn-frames-of-animation-went-into-cuphead), [Inverse](https://www.inverse.com/article/36647-xbox-one-cuphead-animation)). Nicolas Léger, director de **Have a Nice Death** y procedente del cine, resume la restricción de cualquier animador de juegos: renunció a controlar el ritmo y la puesta en escena a cambio de un conjunto de bucles combinables **[fragmento de búsqueda]** ([Twinfinite](https://twinfinite.net/features/have-a-nice-death-interview-director-talks-early-access-fast-food-update-more/)). La animación de juego se corta en trozos cortos e interrumpibles; el control del tiempo se cambia por respuesta.

### Esqueleto 2D: una ilustración, tres animaciones cortas

Los usuarios confirmados de Spine en esta familia de juegos son Slay the Spire (la wiki de modificaciones dice que "Spine es la herramienta que Mega Crit usó para crear sus animaciones" y que el juego las reproduce a 30 fotogramas por segundo) **[leído, comunidad]** ([wiki de BaseMod](https://github.com/daviscook477/BaseMod/wiki/Custom-Character-Animations)); Monster Train 1 y 2, donde cada personaje lleva solo tres animaciones (`idle`, `hit_react`, `attack`) **[leído, comunidad]** ([wiki de Trainworks](https://github.com/Monster-Train-2-Modding-Group/Trainworks-Reloaded/wiki/Custom-Animated-Characters)); Darkest Dungeon, cuyo director creativo dijo que el arte se dibuja en Photoshop y se anima en Spine, "una de las mejores decisiones que hemos tomado" **[fragmento de búsqueda]** ([Game Developer](https://www.gamedeveloper.com/audio/road-to-the-igf-red-hook-studios-i-darkest-dungeon-i-)); y Cult of the Lamb, cuyo director de arte acumuló unas 300 animaciones sobre el esqueleto del Cordero y ya no pudo rehacerlo aunque quería **[fragmento de búsqueda]** ([Inverse](https://www.inverse.com/gaming/cult-of-the-lamb-concept-art-interview-massive-monster)). Slay the Spire 2, en acceso anticipado desde el 5 de marzo de 2026 y hecho en Godot, sigue en Spine según las herramientas de modificación **[fragmento de búsqueda]** ([80.lv](https://80.lv/articles/slay-the-spire-2-is-sticking-with-godot-leaving-unity-behind/), [Nexus Mods](https://www.nexusmods.com/slaythespire2/mods/505)).

Klei llegó a la misma idea con otra herramienta: sus animadores trabajan en Flash y el motor usa una "construcción" de símbolos por parte del cuerpo con varias vistas, lo que da cambio de vestuario y reutilización de animaciones entre personajes **[fragmento de búsqueda]** ([Game Developer](https://gamedeveloper.com/art/video-doing-2d-game-animation-the-klei-way), [GDC Vault](https://gdcvault.com/play/1020165/2D-Animation-at-Klei)).

Conviene saber qué juegos parecen de esqueleto 2D y no lo son: Darkest Dungeon II pasó a modelos 3D, Rogue Legacy 2 usa modelos 3D con animación a saltos para parecer dibujada, Dead Cells es 3D convertido a píxel y Hollow Knight es dibujo fotograma a fotograma **[fragmento de búsqueda]** ([Epic](https://store.epicgames.com/news/darkest-dungeon-2-early-access-interview?lang=en-US), [Shacknews](https://shacknews.com/article/117448/how-rogue-legacy-2-aims-to-go-from-a-castle-to-a-full-kingdom)). Ronimo explicó el techo de la técnica al hacer Blightbound: con un esqueleto 2D estándar, limitado al plano, "hay mucha animación que no se puede hacer", y lo combinaron con fotogramas dibujados **[fragmento de búsqueda]** ([Game Developer](https://www.gamedeveloper.com/programming/finding-a-suitable-toolchain-for-animating-blightbound-s-2d-characters)).

### 3D convertido a 2D: Dead Cells lo hizo para no redibujar, Hades lo pagó en fotogramas

Thomas Vasseur fue el único artista de **Dead Cells** durante el primer año y tenía poca experiencia en pixel art. Su solución: un modelo básico con esqueleto en 3ds Max, exportado y renderizado por un programa propio "a un tamaño muy pequeño y sin suavizado", con un mapa de normales por fotograma para iluminarlo con un sombreado sencillo. El objetivo declarado era producir buen pixel art "sin tener que redibujar a mano cada retoque"; cambiar el tiempo de un martillazo es mover claves, y una animación sirve para otro personaje **[fragmento de búsqueda]** ([hilo de Steam con Vasseur](https://steamcommunity.com/app/588650/discussions/0/1291817208492158139/), [copia del artículo original](https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells), [80.lv](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)). Lo importante es que anima "como en 2D": primero poses clave con el menor número posible de fotogramas, y solo cuando el ritmo convence añade intermedios; los ataques son pose a pose y son los efectos los que dan la sensación de movimiento e impacto **[fragmento de búsqueda]** ([Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)). El inconveniente admitido es que los píxeles parpadean entre fotogramas **[fragmento de búsqueda]** ([cursogame.dev](https://cursogame.dev/blog/sprites-a-partir-de-modelo-3d)).

**Hades** modela y anima sus personajes en 3D durante el desarrollo y genera fotogramas renderizados "desde muchos ángulos distintos" que un motor 2D muestra sobre escenarios pintados a mano **[fragmento de búsqueda]** ([Steam](https://steamcommunity.com/app/1145360/discussions/0/1738883810796606862)). La directora de arte dio el recuento de lo enviado: **942.489 fotogramas de personajes y enemigos, 32.494 de efectos y 68 modelos**, con captura de movimiento como base de buena parte de la animación **[fragmento de búsqueda]** ([MCV/Develop](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/)). Las notas discrepan sobre la solidez de esa cifra: dos investigadores la atribuyen a MCV y un tercero solo la encontró en una fuente secundaria; debe comprobarse en el artículo. Tampoco está confirmado por Supergiant que Hades II haya pasado a 3D en tiempo real, aunque dos fuentes secundarias lo afirman **[fragmento de búsqueda]** ([Wikipedia](https://en.wikipedia.org/wiki/Hades_II)). El número de ángulos y la velocidad de fotogramas de Hades no aparecen en ninguna fuente alcanzada.

### Arte estático movido por el motor: lo más barato y suficiente para vender

En los combatientes de frente la animación de personaje es mínima. Darkest Dungeon guarda, por cada monstruo, la animación de batalla y **sprites estáticos para sus ataques**, con los efectos en una carpeta aparte **[fragmento de búsqueda]** ([guía oficial de modificaciones](https://steamcommunity.com/sharedfiles/filedetails/?id=819597757)). Del primer Slay the Spire se dice que comunicaba la acción con sacudidas de pantalla y personajes que se deslizaban hacia el enemigo **[fragmento de búsqueda; la frase no se localizó en el artículo]** ([PC Gamer](https://pcgamer.com/games/card-games/slay-the-spire-2-announced)). Balatro funciona sobre LÖVE y su aspecto descansa en sombreadores y movimiento de cartas **[fragmento de búsqueda]** ([80.lv](https://80.lv/articles/balatro-s-card-movements-shaders-recreated-in-unity)). El reparto habitual, que es convención del género y no dato con fuente **[no verificado]**, es este: el personaje aporta una respiración en bucle y una pose de ataque y otra de daño; el motor aporta la embestida de ida y vuelta, el retroceso, el destello blanco, la pausa, la sacudida, los números de daño y las cartas.

### Juegos de héroes para móvil: el hueco de la investigación

No se encontró ninguna fuente de desarrollador ni de modificación sobre la herramienta de animación de Archero, Survivor.io, Top Heroes o AFK Arena. El investigador recuerda, sin poder contrastarlo, que AFK Arena usa Spine según quienes extraen sus datos y que los personajes de Archero y Survivor.io son modelos 3D sencillos; y que Brotato usa sprites estáticos movidos y aplastados por código **[no verificado]**. La lista habitual de animaciones de un juego de este tipo (reposo, ataque básico, habilidad, definitiva, daño, muerte y victoria, en una sola dirección con volteo) es convención sin respaldo **[no verificado]**.

## Un esqueleto 2D completo cabe en 18 huesos y 26 imágenes

Para quien quiera entender o imitar la técnica de esqueleto, las mejores cifras son las medidas sobre los proyectos de ejemplo oficiales de Spine, porque los juegos comerciales no publican las suyas.

El dibujo se prepara en un archivo por capas, con una capa por parte móvil. El guion oficial de Photoshop genera una imagen recortada por capa y un JSON que reconstruye la pose; el origen de la regla corresponde al punto 0,0 de Spine, y en las modificaciones de Slay the Spire ese punto debe ser "el suelo" de la animación. Las etiquetas en el nombre de la capa (`[bone]`, `[slot]`, `[skin]`, `[mesh]`, `[merge]`, `[ignore]`) estructuran el montaje al exportar **[leído]** ([guion de Photoshop](https://github.com/EsotericSoftware/spine-scripts/blob/master/photoshop/README.md), [wiki de BaseMod](https://github.com/daviscook477/BaseMod/wiki/Custom-Character-Animations)). El orden de las capas se convierte en orden de dibujado: en el ejemplo de los duendes, las extremidades lejanas van detrás del torso, las cercanas delante, y la mano está partida (pulgar aparte) para que el objeto sujeto quede entre los dedos y el pulgar **[medido]** ([goblins-pro.json](https://github.com/EsotericSoftware/spine-runtimes/blob/4.2/examples/goblins/export/goblins-pro.json)). Cada capa debe incluir ya la parte que queda tapada por la de encima; la herramienta no la pinta **[no verificado, inferencia]**. No se pudo abrir ninguna fuente con reglas explícitas sobre cuánto solapar en las articulaciones.

| Ejemplo oficial | Huesos | Ranuras de dibujado | Imágenes y mallas | Notas |
|---|---|---|---|---|
| spineboy básico | 18 | 20 | 26 imágenes, sin mallas | El bípedo completo más simple |
| goblins | 21 | 23 | 21 imágenes y 21 mallas | Dos aspectos intercambiables |
| alien | 28 | 23 | 18 imágenes y 10 mallas | Enemigo con golpe y muerte |
| owl | 20 | 27 | 12 imágenes y 15 mallas | Giro de cabeza con falso 3D |
| hero | 44 | 31 | 23 imágenes y 6 mallas | Capa y cadena; dos armas |
| spineboy completo | 67 | 52 | 66 imágenes y 12 mallas | Incluye huesos de efectos |
| mix-and-match | 143 | 80 | 144 imágenes y 219 mallas | 33 aspectos combinables |

Todas las cifras son **[medido]** sobre la [carpeta de ejemplos de Spine 4.2](https://github.com/EsotericSoftware/spine-runtimes/tree/4.2/examples). La conclusión práctica es que un primer personaje debería tener el tamaño del spineboy básico, unos 18 a 25 huesos y 20 a 26 piezas sin mallas; los huesos extra de las versiones avanzadas no son partes del cuerpo sino objetivos de cinemática inversa, controles, cadenas de pelo o capa y huesos de efectos **[no verificado, inferencia]**.

Cada herramienta del esqueleto resuelve un problema concreto. Las **ranuras** son las capas de dibujado y admiten imágenes alternativas: así se cambian ojos, bocas y manos (el búho parpadea con ranuras de ojo cerrado) **[medido]** ([owl-pro.json](https://github.com/EsotericSoftware/spine-runtimes/blob/4.2/examples/owl/export/owl-pro.json)). Los **aspectos** son conjuntos de imágenes con nombre sobre el mismo esqueleto y las mismas animaciones: duende y duende chica, espada y lucero del alba. Las **mallas** permiten que una imagen se doble; los **pesos** atan sus vértices a varios huesos y son preferibles a mover vértices a mano, que es caro en memoria **[fragmento de búsqueda]** ([blog de Spine sobre pesos](https://esotericsoftware.com/blog/Mesh-weight-workflows)). En los ejemplos, las mallas tienen de media entre 12 y 56 vértices **[medido]**. La **cinemática inversa** planta los pies y apunta: spineboy usa una de dos huesos por pierna y otra para que brazo y torso sigan un hueso "mira" que mueve el código **[medido]** ([spineboy-pro.json](https://github.com/EsotericSoftware/spine-runtimes/blob/4.2/examples/spineboy/export/spineboy-pro.json)). Las **restricciones de trayectoria** tienden una cadena de huesos sobre una curva (la cadena del lucero del alba, extremidades de goma), y desde Spine 4.2 las **restricciones de física** hacen que pelo y tela sigan solos (el ejemplo del circo usa 30) **[medido]**.

El falso 3D tiene una receta medible. En el búho, el hueso de la cabeza tiene dos hijos, `control` y `control-back`; una restricción hace que el segundo copie el movimiento horizontal del primero con mezcla **-1**, es decir, al revés; la malla de la cabeza se reparte entre los tres huesos, de modo que el centro de la cara se desliza mientras el borde de la silueta se retrasa. Cuatro animaciones de duración cero (izquierda, derecha, arriba, abajo) se mezclan por código para que mire a un punto. Todo el montaje tiene 20 huesos **[medido]** ([owl-pro.json](https://github.com/EsotericSoftware/spine-runtimes/blob/4.2/examples/owl/export/owl-pro.json)). Los giros grandes y las extremidades en escorzo no se deforman: se dibuja una segunda versión de la pieza y se cambia en el instante más rápido del movimiento **[no verificado, inferencia apoyada en las claves a saltos de los ejemplos]**.

Los tiempos de los ejemplos dan una referencia sólida de duraciones a 30 fotogramas por segundo **[medido]**:

| Tipo | Duraciones medidas |
|---|---|
| Reposo | 1,00 s (hero), 1,17 s (mix-and-match), 1,67 s (spineboy) |
| Caminar | 0,67 a 1,27 s por ciclo; lo habitual 1,00 s |
| Correr | 0,40 s (alien), 0,53 s (hero), 0,67 s (spineboy) |
| Ataque o disparo | 0,40 s (hero), 0,63 s (spineboy) |
| Recibir golpe | 0,33 s (alien y spineboy básico) |
| Salto | 0,67 a 1,53 s |
| Muerte | 2,17 s (alien), 4,93 s (spineboy) |
| Transiciones | 0,27 s (giro en reposo, de correr a reposo) |
| Parpadeo | 0,33 s |

Un primer personaje puede salir con unos 6 segundos de animación en total. Como el motor interpola entre claves, una animación preparada a 30 se ve fluida a 60; solo los cambios de imagen quedan atados al fotograma original **[no verificado, inferencia]**. Los límites prácticos son dos: en móvil, "más de un par de miles de huesos" sumando todos los esqueletos en pantalla puede ser un problema, y el coste mayor son las transformaciones de vértices de las mallas con pesos **[fragmento de búsqueda]** ([métricas de Spine](https://esotericsoftware.com/spine-metrics)); y los datos exportados están atados a la versión del motor (lo de Monster Train 1, en Spine 3.6, no carga en el 4.2 de la secuela) **[leído, comunidad]** ([wiki de Trainworks](https://github.com/Monster-Train-2-Modding-Group/Trainworks-Reloaded/wiki/Custom-Animated-Characters)).

## El jugador golpea en el primer tercio; el enemigo avisa antes y duda después

La forma de cada animación sale de una sola diferencia con el cine: hay alguien pulsando un botón. Los doce principios clásicos se conservan, pero se reordenan alrededor de la respuesta.

### Los principios, reordenados para el juego

Jonathan Cooper resume la animación de juego en cinco fundamentos: sensación (tiempo entre pulsar y ver la reacción), fluidez (el juego son muchos trozos cortos encadenados, así que las transiciones importan tanto como los trozos), legibilidad, contexto (la animación se verá miles de veces en situaciones imprevistas) y elegancia (debe encajar con la lógica: cajas de golpe, colisiones) **[fragmento de búsqueda]** ([resumen del capítulo](https://yufeizheng.myblog.arts.ac.uk/2021/10/24/thesis-research-week-3-the-five-fundamentals-of-game-animation/), [ficha del libro](https://www.routledge.com/Game-Anim-Video-Game-Animation-Explained/Cooper/p/book/9780367707651)).

La explicación más precisa de por qué funciona cada cosa está en los vídeos de Masahiro Sakurai, cuyas transcripciones sí se leyeron enteras. Sobre la **anticipación**: en Smash Bros., "en el momento en que se pulsa el botón, la pose del personaje cambia drásticamente"; en lugar de interpolar desde el reposo se salta a una pose grande, para que el jugador sepa al instante que su orden se recibió. Pero cero preparación no siempre es lo mejor: sin ella los ataques pierden impacto visual **[leído]** ([episodio 49](https://www.youtube.com/watch?v=E8DKndKkHw8), [transcripción](https://github.com/flossbud/sakurai-game-design/blob/main/episodes/transcripts/049-making-lead-ins-instant-and-impactful.md)). Sobre la **recuperación**: es "la parte que más tiempo ocupa en pantalla"; los ataques normales terminan en menos de un segundo y el golpe se registra "a un cuarto o un tercio" del recorrido (un quinto en los rápidos), así que "la recuperación tras un ataque determina el impacto del propio ataque" **[leído]** ([episodio 77](https://www.youtube.com/watch?v=cIB0BUe6Ihk)). Sobre la **interpolación**: una patada de 8 fotogramas "se siente lenta" si los intermedios se reparten por igual; la versión buena llega rápido a las poses clave, sostiene la preparación y deja las poses de golpe en pantalla un fotograma cada una, porque la pausa de impacto las fijará en la retina **[leído]** ([episodio 150](https://www.youtube.com/watch?v=oFwamE6Hy04)). Sobre la **exageración**: "demasiado es lo justo", porque es "una cosa pequeña en una pantalla pequeña" **[leído]** ([episodio 28](https://www.youtube.com/watch?v=zNBKzLzDKtM)). Sobre **aplastar y estirar**: mantener siempre la masa aproximada; si se aplasta en vertical, ensanchar en horizontal **[leído]** ([episodio 121](https://www.youtube.com/watch?v=Sm0LAm4sJKc)). Sobre la **silueta**: no hacer poses simétricas, girar el torso en vez de doblarlo y comprobar que se ven las cuatro extremidades **[leído]** ([episodio 62](https://www.youtube.com/watch?v=99gdMDF7V2E)).

Pedro Medeiros, artista de Celeste, dice lo mismo desde el pixel art: en un ataque del jugador "es importante que NO haya fotograma de anticipación o los jugadores sentirán retraso"; "el primer fotograma del tajo debe hacer el movimiento completo"; y en sprites diminutos "sobre todo mueve la luz, evita mover formas" **[leído]** ([ataque lateral](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/AttackSheet.gif), [ataque cenital](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownAttack.gif), [sub-píxel](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Subpixel.gif)).

### Anatomía de un ataque

Todo ataque tiene tres fases, preparación, golpe activo y recuperación, más la pose de reposo de la que parte y a la que vuelve. Sakurai especifica cada animación nueva con cuatro valores: pose de reposo, pose de ataque, fotograma en que empieza el golpe y fotogramas totales hasta que se puede cancelar **[leído]** ([notas del episodio 36](https://github.com/flossbud/sakurai-game-design/blob/main/episodes/notes/036-breaking-down-attack-animations.md)). Sus referencias a 60 fotogramas por segundo: el ataque más rápido sale un fotograma después de pulsar; una patada media tarda 8; 15 fotogramas es la preparación de una patada normal de Tekken; 30 es medio segundo **[leído]** ([episodio 49](https://www.youtube.com/watch?v=E8DKndKkHw8), [episodio 150](https://www.youtube.com/watch?v=oFwamE6Hy04), [episodio 76](https://www.youtube.com/watch?v=JZ1Jd0u3b6U)). Los ataques fuertes deben dejar al personaje "proporcionalmente vulnerable después", y los fotogramas de cancelación devuelven el control antes de volver al reposo; Smash no los usó hasta después de Melee, y por eso los primeros "se sentían un poco pesados" **[leído]** ([episodio 77](https://www.youtube.com/watch?v=cIB0BUe6Ihk)).

El enemigo invierte el reparto. Mike Stout lo formula así: antes del ataque hace falta un pequeño retraso que avise, porque el jugador "debe saber que el daño viene"; después, el enemigo duda en la pose de ataque "normalmente entre 0,25 y 1 segundo", que es el mejor momento para devolver el golpe. Cambiar esos tiempos a mitad de nivel causó más muertes: los jugadores aprenden el ritmo **[fragmento de búsqueda]** ([Game Developer](https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing), [segunda parte](http://www.chaoticstupid.com/telegraphs-2-post-attack-vulnerability/)). Un análisis de Dark Souls 3 observa que la caja de golpe enemiga solo está activa de 2 a 4 fotogramas tras una pose larga y legible **[fragmento de búsqueda, comunidad]** ([Game Developer](https://www.gamedeveloper.com/blogs/anatomy-of-an-enemy-attack-in-dark-souls-3)). En Dead Cells el "fotograma de golpe" del enemigo está separado de la animación: dañarlo mientras ataca lo retrasa pero no cancela el ataque **[fragmento de búsqueda, comunidad]** ([wiki de Dead Cells](https://deadcells.wiki.gg/wiki/Mechanics)). De ahí sale una regla de arquitectura: el instante del daño lo decide la lógica, no el dibujo.

La justicia percibida depende tanto de la indulgencia con el jugador como de la longitud del aviso. Maddy Thorson enumeró los trucos de Celeste, todos destinados a "ensanchar las ventanas de tiempo y posición": se puede saltar un instante después de dejar una cornisa, la pulsación de salto se recuerda un momento antes de aterrizar, y la gravedad se reduce a la mitad en lo alto del salto si se mantiene el botón **[fragmento de búsqueda]** ([hilo de Thorson](https://threadreaderapp.com/thread/1238338574220546049.html), [artículo](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html)). El primer margen se cita como 5 fotogramas o como 0,1 segundos según la fuente **[fragmento de búsqueda, comunidad]** ([wiki de WPI](https://dgmiwiki.wpi.edu/mechanic/coyote_time)). El diseñador de Dead Cells habla de "unos 30 o 40" trucos ocultos de ese tipo **[fragmento de búsqueda]** ([80.lv](https://80.lv/articles/dead-cells-hidden-tricks-that-make-the-game-feel-fair)).

### Catálogo por tipo de animación

La tabla siguiente combina lo que sí tiene fuente (columna de datos) con una horquilla orientativa que es regla práctica del oficio **[no verificado]**. Los nombres en inglés son los que usan motores y paquetes.

| Animación | Bucle | Datos con fuente | Horquilla orientativa [no verificado] | Por qué tiene esa forma |
|---|---|---|---|---|
| Reposo (idle) | Sí | 2 fotogramas en Shovel Knight; 4 en Nuclear Throne; 1,0 a 1,7 s en Spine | Pixel 2 a 6; esqueleto 1 a 2 s | Es el centro del que salen y al que vuelven todas; Sakurai: fijarla primero y no cambiarla |
| Variante de reposo (fidget) | No | Sin fuente | 1,5 a 3 s tras unos segundos sin tocar nada | Da vida; no afecta al juego |
| Caminar (walk) | Sí | 4, 6 u 8 fotogramas en pixel; 12 en versión fluida; 1 s en Spine | Pixel 4 a 8 | Cuatro poses por paso; la velocidad debe casar con la zancada |
| Correr (run) | Sí | 8 fotogramas (4 por pierna); 0,4 a 0,67 s en Spine | Pixel 6 a 8 | Fase de vuelo; cuerpo más inclinado |
| Salto (jump) | Por tramos | 5 fases según Medeiros | Subida y caída como pose o bucle | Sin anticipación en el jugador; aplastar al caer |
| Impulso o voltereta (dash, roll) | No | Inmunidad en unos tres cuartos de la voltereta de Gungeon (comunidad) | 0,25 a 0,6 s | Arranque, estirado, frenada; la inmunidad es un número aparte |
| Ataque ligero | No | 3 de ataque más 4 de vuelta (Medeiros); 0,4 s (Spine) | 0,2 a 0,5 s | Golpe en el primer cuarto o tercio; recuperación cancelable |
| Ataque pesado o cargado | Solo la carga | Carga: pausa en la pose y temblor (Sakurai) | 0,6 a 1,2 s | Más recuperación, más pausa de impacto |
| Aviso de enemigo (telegraph) | A veces | 0,25 a 1 s de duda posterior (Stout) | 0,3 a 1 s; jefes 1 a 2 s | Es la anticipación trabajando como regla de juego |
| Recibir golpe (hurt) | No | 3 fotogramas (Nuclear Throne), 6 en un paquete; 0,33 s (Spine) | 1 a 4 fotogramas | Pose extrema, asimétrica, nada parecida al reposo |
| Muerte (death) | No | 5 y 8 fotogramas en paquetes; 2,2 a 4,9 s en Spine | 0,6 a 1,5 s | Queda en la pose final; en hordas se sustituye por un efecto |
| Aparición (spawn) | No | Sin fuente | 0,5 a 1,5 s | Da tiempo a leer al enemigo antes de que actúe |

Fuentes de los datos: [Yacht Club](https://old.yachtclubgames.com/2020/03/creating-a-shovel-knight-character-sprite), [NTT](https://itch.io/t/33311/custom-graphics-faq), [paquete de pixelatedabyss](https://pixelatedabyss.itch.io/main-character-animation-kit), [paquete de forsakenvoid](https://forsakenvoid.itch.io/2d-hand-drawn-player) **[fragmento de búsqueda]**; tutoriales de Medeiros **[leído]**; ejemplos de Spine **[medido]**.

**Reposo.** Sakurai insiste en que casi todas las animaciones se construyen desde la pose de reposo en suelo o en aire, y que las poses de recuperación deben verse claramente distintas para que el jugador lea "todavía no puedo actuar" **[leído]** ([notas del episodio 36](https://github.com/flossbud/sakurai-game-design/blob/main/episodes/notes/036-breaking-down-attack-animations.md)). En pixel pequeño, Medeiros recomienda que un reposo de 2 fotogramas conserve la masa **[fragmento de búsqueda]** ([consejos en itch.io](https://itch.io/jam/heartjam/topic/208072/pixel-art-tips-by-celestes-designer)). En esqueleto, la respiración no es una función especial: son huesos del torso escalando un poco en bucle **[no verificado, inferencia]**.

**Caminar.** El ciclo clásico tiene cuatro poses por paso: contacto (zancada más abierta), abajo (punto más bajo, la pierna delantera recibe el peso), paso (la pierna trasera cruza) y arriba (punto más alto). En cine son 12 fotogramas por paso como base, 8 si es brioso y 16 si es pesado **[fragmento de búsqueda]** ([Rusty Animator](https://rustyanimator.com/walk-cycle-animation/)). Medeiros da dos versiones en pixel: 12 fotogramas para un andar fluido (6 por pierna: contacto, abajo, más abajo, preparar el paso, paso, arriba) y 6 para baja resolución; los brazos van con la pierna contraria y la pierna apoyada siempre se mueve hacia atrás **[leído]** ([Walk.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Walk.gif)). Slynyrd construye primero el ciclo de 8 y quita fotogramas: 80 milisegundos por pose en el de 8 y 160 en el de 4, con la misma duración total de 640 **[fragmento de búsqueda]** ([Pixelblog 8](https://www.slynyrd.com/blog/2018/8/19/pixelblog-8-intro-to-animation)). En Celeste los sonidos de pisada se disparan en los fotogramas 0 y 6 de las carreras, lo que apunta a un ciclo de 12 **[leído el código; la cifra de 12 es deducción]** ([Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)).

**Correr.** Medeiros: "un ciclo simple se entiende en 4 fotogramas y luego repites todo con la otra pierna". Las cuatro poses son salto (ambas piernas en el aire, la más alta y abierta), caída, contacto (pierna delantera recta, la más baja) y recuperación (la más estrecha); 8 fotogramas, 16 con intermedios **[leído]** ([RunCycleSimple.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/RunCycleSimple.gif)).

**Pies que patinan.** Aparecen cuando la velocidad en el suelo no coincide con la zancada multiplicada por la cadencia. Muchos motores solo aceleran o frenan el ciclo; mezclar ciclos de zancadas distintas es más realista, y a velocidades bajas hay que acortar la zancada o parecerá andar bajo el agua **[fragmento de búsqueda]** ([Steve Theodore](https://theodox.github.io/pages/pub/one_foot_in_front), [documentación de Softimage](https://download.autodesk.com/global/docs/softimage2013/en_us/userguide/files/GUID-533150CD-B20F-4E36-9351-9FEC0F91C740.htm)). En 2D de acción casi siempre mueve el código y la animación solo acompaña, así que basta ajustar la velocidad de reproducción a la de movimiento **[no verificado, regla práctica]**.

**Salto.** Cinco fases según Medeiros: anticipación ("evítala en personajes controlados por el jugador"), subida, inversión, caída (brazos arriba, pelo y ropa ondeando) y contacto ("aplasta todo lo que puedas") **[leído]** ([Jump.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Jump.gif)). Sakurai añade el peso por asimetría: Mario cae mucho más rápido de lo que sube, y Smash conserva una preparación mínima en el salto solo para que el jugador pueda introducir otro ataque antes de despegar **[leído]** ([episodio 37](https://www.youtube.com/watch?v=noKsDZ-UPq8)).

**Ataque.** El modelo de Medeiros para vista cenital son tres bloques de tres fotogramas: anticipación (normalmente omitida en el jugador), tajo (el primer fotograma hace el movimiento completo y luego se estabiliza reduciendo el emborronado) y recuperación (vuelve por un arco distinto y se pasa un poco en el último) **[leído]** ([TopDownAttack.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownAttack.gif)). El emborronado de movimiento "conecta la imagen con el fotograma anterior" y es "una forma barata de transmitir movimiento complicado" **[leído]** ([MotionBlur.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/MotionBlur.gif)).

**Recibir golpe.** Smash usa nueve reacciones en suelo (alto, medio y bajo por pequeño, mediano y grande) y entra en la pose de daño interpolando unos cuatro fotogramas, en lugar de saltar a ella; el primer fotograma del daño es el que la pausa de impacto sostiene, así que debe expresar el dolor **[leído]** ([episodio 142](https://www.youtube.com/watch?v=0xHE3ypX96U), [episodio 47](https://www.youtube.com/watch?v=tycbMSjDDLg)). En enemigos comunes de juegos baratos de producir, el daño se sustituye por un destello blanco y un empujón por código **[no verificado, regla práctica]**.

**Esquiva.** La duración de la animación, la de la inmunidad y la distancia son tres números independientes. En Gungeon la inmunidad cubre aproximadamente tres cuartos de la voltereta y hay objetos que la modifican por separado; en Hades hay "unos pocos fotogramas de invencibilidad en mitad del impulso", y atacar a mitad los anula **[fragmento de búsqueda, comunidad en parte]** ([Steam](https://steamcommunity.com/app/311690/discussions/0/368542585858479737), [wiki de Gungeon](https://enterthegungeon.wiki.gg/wiki/Dodge_Roll_(Move)), [PC Gamer](https://www.pcgamer.com/hades-guide-tips-and-tricks), [Fextralife](https://hades.wiki.fextralife.com/Combat)). No se encontraron cifras exactas de inmunidad de ninguno de los dos, ni de Hollow Knight, donde las fuentes se contradicen.

### Conjuntos por tipo de personaje

Los paquetes comerciales coinciden en un núcleo de reposo, caminar o correr, ataque, daño y muerte, y amplían con salto, impulso y segundo ataque **[fragmento de búsqueda]** ([paquete Villager](https://kolkh.itch.io/villager)). A partir de ahí, lo que sigue es convención **[no verificado]**. Un personaje de un juego tipo Vampire Survivors puede vivir con reposo, movimiento, daño (o solo destello) y muerte, porque atacan los proyectiles. Un enemigo común necesita movimiento, ataque y muerte como mínimo, y aparición, aviso, recuperación y daño en la versión estándar. Un jefe añade entrada, de tres a seis ataques con aviso propio, un estado "roto" como ventana de daño, transición de fase y una muerte larga en varios tiempos. Un tendero funciona con un reposo y una reacción. Las prioridades de interrupción típicas son muerte, aturdimiento, daño, impulso, especial, ataque, movimiento y reposo, en ese orden.

### Direcciones: el mayor multiplicador de trabajo

Una vista lateral o un combatiente de frente se dibujan una vez y se voltean. Una vista cenital de cuatro direcciones exige tres vistas dibujadas (frente, espalda y lado); ocho direcciones exigen al menos cinco, volteando el lado y las diagonales **[fragmento de búsqueda]** ([cxong](https://cxong.github.io/2022/03/how-many-sprites-do-different-perspectives-need), [Pixelblog 55](https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation)). Con diez animaciones de seis fotogramas son 60 dibujos en lateral, 180 en cuatro direcciones y 300 en ocho **[no verificado, aritmética]**. Voltear asume personajes simétricos: los detalles asimétricos y la iluminación lateral cambian de lado **[fragmento de búsqueda]** ([gamedev.net](https://gamedev.net/forums/topic/653517-need-algorith-to-rotate-isometric-image-sprite-33/5135854/)). Medeiros dibuja tres fotogramas del andar cenital y voltea esos tres para la otra pierna **[leído]** ([TopDownWalkCycle.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownWalkCycle.gif)).

El truco que más ahorra es separar el arma: un sprite aparte anclado al hombro o la empuñadura, girado hacia el objetivo, con lo que el cuerpo solo necesita reposo y andar. Es la técnica que las guías de modificación atribuyen a Nuclear Throne y Enter the Gungeon; no hay declaración de los estudios **[fragmento de búsqueda, comunidad]** ([itch.io](https://itch.io/post/4162868), [guía de Gungeon](https://mtgmodders.gitbook.io/etg-modding-guide/sprites)). El esqueleto abarata los aspectos y las armas, pero no las direcciones: cada ángulo nuevo suele necesitar su propio montaje **[no verificado]**.

### Efectos: anticipación, clímax y disipación rápida

En estos juegos los efectos cargan con buena parte del golpe: Dead Cells lo dice expresamente y Hades envió más de 32.000 fotogramas solo de efectos. La guía de estilo de League of Legends ordena el efecto por claridad de juego en cinco áreas (jugabilidad, claro y oscuro, color, forma y tiempo) **[fragmento de búsqueda; no se pudo abrir el PDF]** ([Riot](https://nexus.leagueoflegends.com/en-us/2017/10/dev-leagues-vfx-style-guide/)), y los resúmenes coinciden en tres etapas muy comprimidas: una aparición que avisa, un clímax breve y una disipación que no se queda en pantalla **[fragmento de búsqueda]** ([VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips), [80.lv](https://80.lv/articles/vfx-staples-shape-color-and-motion/)).

Sakurai da siete criterios para la chispa de impacto: vistosidad proporcional al golpe, equilibrio visual, colocada en el punto real de colisión, compuesta de varios elementos, que no tape a los personajes, duración ajustada al ataque (corta en golpes repetidos) y contraste de brillo para leerse sobre fondos claros y oscuros **[leído]** ([episodio 131](https://www.youtube.com/watch?v=B-P4ysHSjCg)). Sobre los destellos: un blanco aditivo uniforme pierde contraste sobre fondo claro; hay que combinar luz y sombra dentro del destello. El color sirve de lenguaje de estado (blanco para invulnerable, amarillo para no agarrable) solo si es exclusivo y constante **[leído]** ([episodio 223](https://www.youtube.com/watch?v=Mmw39T_dBLI)).

Duraciones orientativas de efectos, todas regla práctica **[no verificado]**: estela de tajo de 3 a 6 fotogramas; fogonazo de 1 a 3; chispa de impacto de 0,1 a 0,3 segundos; destello blanco del personaje de 1 a 3 fotogramas; número de daño de 0,5 a 1 segundo con salto de escala, subida y desvanecimiento; botín con arco y rebote de 0,3 a 0,6 segundos.

## El peso se fabrica con pausas, sacudidas y muelles, no con más dibujos

Jan Willem Nijman, de Vlambeer, lo demostró en su charla "The Art of Screenshake": toma un juego de disparos soso y le aplica unos 30 ajustes pequeños, uno detrás de otro. Una recreación paso a paso confirma el orden: animación básica, enemigos con menos vida, más cadencia, balas más grandes y rápidas, fogonazo, dispersión, efectos de impacto, reacción al golpe, empuje al enemigo, permanencia (casquillos y cadáveres), cámara con retardo, sacudida, empuje al jugador, pausa de impacto, retroceso del arma y explosiones aleatorias **[fragmento de búsqueda]** ([recreación de DK Liao](https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects), [vídeo](https://www.youtube.com/watch?v=AJdEqssNZ-U), [Game Developer](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)). Conviene separar lo que es diseño (menos vida, más balas) de lo que es respuesta al golpe, cámara y peso; solo lo segundo es adorno. La definición de fondo es de Steve Swink: control en tiempo real de objetos virtuales en un espacio simulado, con las interacciones enfatizadas por el pulido **[fragmento de búsqueda]** ([Wikipedia](https://en.wikipedia.org/wiki/Game_feel)). Otras charlas de referencia son "Juice it or lose it", de Jonasson y Purho ([GDC Vault](https://www.gdcvault.com/play/1016487/Juice-It-or-Lose)), y "Why Your Death Animation Sucks", de Nicolae Berbece ([GDC Vault](https://gdcvault.com/play/1022759/Game-Feel-Why-Your-Death)) **[fragmento de búsqueda; contenido no verificado]**.

### Pausa de impacto

Es una congelación breve de atacante y víctima en el momento del contacto. Sakurai enumera ocho técnicas en Smash: la víctima tiembla más que el atacante; solo tiembla el modelo, nunca la caja de golpe; en suelo el temblor es horizontal; empieza grande y se reduce; su duración crece con la fuerza del ataque más un multiplicador por movimiento; se entra en la pose de daño en unos cuatro fotogramas; el atacante sigue moviéndose muy despacio durante la pausa para que la espada "corte"; y se reduce cuando hay muchos jugadores **[leído]** ([episodio 47](https://www.youtube.com/watch?v=tycbMSjDDLg), [transcripción](https://github.com/flossbud/sakurai-game-design/blob/main/episodes/transcripts/047-eight-hit-stop-techniques.md)). Su tesis general: "en los grandes momentos de tu juego, ¡para!"; el orden de capas es pausa, sacudida y cámara lenta **[leído]** ([episodio 3](https://www.youtube.com/watch?v=OdVkEOzdCPw)).

En cifras hay menos certeza. La fórmula extraída por aficionados de Smash 4 da unos 5 fotogramas para un golpe de 3 puntos, 7 para uno de 10 y 11 para uno de 20, con un tope de 30 (medio segundo) **[fragmento de búsqueda, comunidad; los ejemplos son cálculo del investigador]** ([Kurogane Hammer](https://kuroganehammer.com/Smash4/Formulas)). Los tutoriales recomiendan entre 60 y 120 milisegundos **[fragmento de búsqueda]** ([dev.to](https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh)). Los resúmenes de la charla de Nijman discrepan entre unos 20 milisegundos por golpe corriente y de 100 a 200 en una muerte **[fragmento de búsqueda]** ([notas de victorweidar](https://victorweidar.wordpress.com/2016/10/06/the-art-of-screenshake/)). Dead Cells declara usar "fotogramas de parada y ralentizaciones" tomados de los juegos de lucha, sin dar duraciones **[fragmento de búsqueda]** ([Game Developer](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive)). De aquí se deduce que un juego con cientos de golpes por segundo debe usar pausas muy cortas o ninguna, y reservarlas para muertes y momentos grandes **[no verificado, inferencia]**.

### Sacudida de pantalla

El modelo de referencia es el de Squirrel Eiserloh: un valor de "trauma" entre 0 y 1 que sube con cada golpe y decae solo; la sacudida real es el trauma al cuadrado o al cubo, y los desplazamientos salen de una función de ruido suave en lugar de valores aleatorios, para que funcione con pausa y cámara lenta. En 2D se combina traslación y rotación **[fragmento de búsqueda]** ([diapositivas](http://www.mathforgameprogrammers.com/gdc2016/GDC2016_Eiserloh_Squirrel_JuicingYourCameras.pdf), [vídeo](https://www.youtube.com/watch?v=tu-Qe66AvtY)). El ejemplo oficial del motor Bevy, que sí se leyó, usa exponente 2, máximos de 10 grados y 20 píxeles, y decaimiento de 0,5 por segundo, y aplica la sacudida solo al dibujado, no a la lógica **[leído]** ([ejemplo de Bevy](https://raw.githubusercontent.com/bevyengine/bevy/main/examples/camera/2d_screen_shake.rs)). Sakurai matiza que Smash tiene cuatro sacudidas que no son la misma a distinta escala: la pequeña solo mueve arriba y abajo, la mediana añade horizontal; y advierte que "no conviene sacudir demasiado" porque dificulta la lectura **[leído]** ([episodio 103](https://www.youtube.com/watch?v=2JXR7IASSog)). Es buena práctica ofrecer una opción para reducirla o desactivarla **[fragmento de búsqueda]** ([valdemird](https://valdemird.com/blog/game-feel-on-the-web/)).

### Aplastar y estirar por código: los números de Celeste

Estos son los valores exactos del código publicado de Celeste **[leído]** ([Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)):

| Evento | Escala horizontal × vertical |
|---|---|
| Salto | 0,6 × 1,4 |
| Salto de pared o superimpulso | 0,5 × 1,5 |
| Aterrizaje | Hasta 1,6 × 0,4, proporcional a la velocidad de caída |
| Agacharse o impulso contra el suelo | 1,4 × 0,6 y 1,5 × 0,5 |
| Cambio de lado agachada | 0,8 × 1,2 |
| Vuelta a la normalidad | Aproximación lineal a 1 a 1,75 por segundo |

El estirón del salto dura por tanto menos de un cuarto de segundo (deducción aritmética). La estela del impulso son copias teñidas del sprite y del pelo que se desvanecen. El patrón reutilizable es fijar la escala en el instante del evento, volver a 1 con una aproximación lineal o con un muelle si se quiere rebote, y escalar desde los pies para que el personaje no flote **[no verificado, deducción del código]**. Medeiros lo recomienda literalmente: "añade interpolaciones de aplastar y estirar en el código del juego para más dinamismo" **[leído]** ([Squash.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Squash.gif)).

## En Phaser 3.90, el camino natural para personajes SVG son piezas, interpolaciones y muelles

Las firmas de esta sección se comprobaron contra el paquete `phaser@3.90.0` y los paquetes de Spine 4.3.13 publicados en npm; lo que el investigador recordaba sin releer va marcado. Phaser ofrece cuatro caminos para animar un personaje, y solo dos encajan con arte generado por código.

| Camino | Qué es | Encaje con personajes SVG por código |
|---|---|---|
| Fotogramas | Varias texturas o un atlas con poses distintas, reproducidas en secuencia | Bueno para caras y efectos; es lo que ya hacen las cuatro caras del mochi |
| Marioneta con contenedores | Piezas anidadas que se rotan, escalan y mueven con interpolaciones y muelles | El mejor: sin dependencias ni licencias, y el arte sigue en código |
| Spine | Esqueleto hecho en un editor de pago, con motor oficial para Phaser | Malo: exige editor, atlas PNG y flujo de arte externo |
| Rive o DragonBones | Otros editores de esqueleto | Sin integración mantenida con Phaser 3.90 |

### Fotogramas: duración por fotograma y golpes ligados a un fotograma

La interfaz es la misma desde la versión 3.50: `this.anims.create`, `sprite.play`, `chain`, `playAfterRepeat` y los eventos `animation*`. Cada fotograma admite su propia textura (`key`) y su propia duración en milisegundos, que sustituye a la general; la versión 3.90 corrigió precisamente que esa duración se respete **[leído]** ([tipos de Phaser 3.90](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts), [registro de cambios de 3.90](https://raw.githubusercontent.com/phaserjs/phaser/v3.90.0/changelog/3.90/CHANGELOG-v3.90.md)). No hay funciones por fotograma: los golpes y sonidos se enganchan escuchando `animationupdate` y mirando qué fotograma llega. Dos trampas: `addMix` es un retardo entre animaciones, no una mezcla **[firma leída; el comportamiento es recuerdo no verificado]**; y pueden llegar varios eventos de actualización en un mismo fotograma de juego, así que el daño no debe depender de "ver" un fotograma concreto **[leído]**.

```ts
this.anims.create({
  key: 'ataque',
  frames: [
    { key: 'heroe', frame: 8 },
    { key: 'heroe', frame: 9, duration: 40 },    // preparación mínima
    { key: 'heroe', frame: 10, duration: 180 },  // pose de impacto sostenida
    { key: 'heroe', frame: 11 },
  ],
  frameRate: 12,
  repeat: 0,
});

sprite.play('ataque').chain('reposo');
sprite.on(Phaser.Animations.Events.ANIMATION_UPDATE,
  (anim: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
    if (anim.key === 'ataque' && frame.textureFrame === 10) this.sound.play('golpe');
  });
```

Quien dibuje en Aseprite puede marcar cada animación con una etiqueta y exportar una hoja más un JSON con las etiquetas y la duración de cada fotograma; `this.load.aseprite` y `this.anims.createFromAseprite(clave)` crean una animación por etiqueta **[leído]** ([documentación de Aseprite](https://github.com/aseprite/docs/blob/main/cli.md), [tipos de Phaser](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts)). La orden sugerida, compuesta de opciones documentadas pero no probada, es `aseprite -b heroe.aseprite --sheet heroe.png --data heroe.json --format json-array --sheet-type rows --shape-padding 1 --list-tags` **[no verificado]**.

### Marioneta: contenedores como huesos

El punto de giro de un contenedor es siempre su 0,0 y no se puede cambiar; los hijos se pintan en el orden en que están dentro; se pueden anidar, con un sobrecoste que crece con la profundidad **[leído]**. De ahí el patrón: un contenedor en cada articulación y, dentro, la imagen desplazada o con su origen ajustado. Las interpolaciones se encadenan con `this.tweens.chain`, se coreografían con `this.add.timeline` (que hay que arrancar con `play()` y cuya escala de tiempo no afecta a las interpolaciones que lanza) y admiten curvas con nombre como `Back.easeOut`, `Elastic` o `Sine.easeInOut` **[leído]** ([mapa de curvas](https://github.com/phaserjs/phaser/blob/v3.90.0/src/math/easing/EaseMap.js), [Timeline.js](https://github.com/phaserjs/phaser/blob/v3.90.0/src/time/Timeline.js)).

```ts
// cuerpo (raíz en los pies) -> brazo (contenedor en el hombro) -> imagen del brazo
const cuerpo = this.add.container(400, 500);
const torso = this.add.image(0, 0, 'torso').setOrigin(0.5, 1);
const brazo = this.add.container(30, -90);
brazo.add(this.add.image(0, 0, 'brazo').setOrigin(0.1, 0.5));
cuerpo.add([torso, brazo]);            // el orden de la lista es el orden de pintado

// preparación corta -> golpe rápido -> recuperación larga con rebote
this.tweens.chain({
  targets: brazo,
  tweens: [
    { rotation: -0.6, duration: 120, ease: 'Sine.easeOut' },
    { rotation: 1.2,  duration: 70,  ease: 'Cubic.easeIn' },
    { rotation: 0,    duration: 260, ease: 'Back.easeOut', easeParams: [2.5] },
  ],
});
```

Lo que no existe en Phaser 3.90 es el sesgado ni la deformación de malla en sprites normales; solo los objetos `Mesh`, `Plane` y `Rope`, exclusivos de WebGL, y los dos primeros desaparecen en Phaser 4 **[leído]** ([registro de cambios de Phaser 4](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md)). Frente a un esqueleto real se pierde la mezcla automática entre poses, la cinemática inversa y el editor visual. La mezcla barata consiste en matar las interpolaciones de la pieza (`killTweensOf`) y lanzar la nueva desde el valor actual **[no verificado, inferencia]**.

### Siete relojes distintos: por qué la pausa de impacto exige cuidado

El tiempo en Phaser está repartido: animaciones (`this.anims.globalTimeScale`, global a todo el juego), interpolaciones (`this.tweens.timeScale`, por escena), reloj de escena (`this.time.timeScale`), física (`this.physics.world.timeScale`, que va **al revés**: 2 es la mitad de velocidad), cada línea de tiempo, cada emisor de partículas y cada objeto de Spine **[leído]** ([tipos de Phaser](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts)). Una pausa de impacto global debe tocarlos todos, y no puede terminarse con `this.time.delayedCall` si se ha congelado ese mismo reloj.

```ts
function pausaDeImpacto(scene: Phaser.Scene, ms = 80) {
  scene.anims.globalTimeScale = 0;       // ojo: afecta a todas las escenas
  scene.tweens.timeScale = 0;
  scene.time.timeScale = 0;
  window.setTimeout(() => {              // temporizador del navegador, no this.time
    scene.anims.globalTimeScale = 1;
    scene.tweens.timeScale = 1;
    scene.time.timeScale = 1;
  }, ms);
}

function impacto(scene: Phaser.Scene, objetivo: Phaser.GameObjects.Sprite) {
  objetivo.setTintFill(0xffffff);                              // destello blanco
  scene.time.delayedCall(60, () => objetivo.clearTint());
  scene.cameras.main.shake(90, 0.006);
  scene.tweens.add({ targets: objetivo, scaleX: 1.2, scaleY: 0.8,
                     duration: 70, yoyo: true, ease: 'Quad.easeOut' });
}
```

Los contenedores no tienen tinte: hay que aplicarlo a cada hijo **[no verificado, recuerdo]**. La sacudida de cámara mueve toda la vista, interfaz incluida; en un juego con botones en la misma cámara conviene una segunda cámara para la interfaz o sacudir solo el contenedor del tablero **[no verificado, inferencia]**. Las partículas se crean con `this.add.particles(x, y, textura, config)`, que desde la versión 3.60 devuelve el emisor, y se disparan con `explode` **[leído]**. Los efectos `preFX` y `postFX` (brillo, resplandor, desenfoque) solo funcionan en WebGL, cortan el lote de dibujado y cambian por completo en Phaser 4; en móvil hay que reservarlos para pocos objetos **[leído lo primero; el coste es inferencia]**. La alternativa barata para arte SVG es generar al hornear una segunda textura de halo y mostrarla detrás **[no verificado, inferencia]**.

### Hornear el SVG una vez, al tamaño máximo

Un SVG se rasteriza a un tamaño fijo al convertirse en textura; si luego se escala hacia arriba para aplastar y estirar, se ve borroso. Hay que hornearlo al arrancar, al mayor tamaño que tendrá en pantalla multiplicado por la densidad de píxeles del dispositivo (con tope de 2), y escalar hacia abajo. `this.textures.addCanvas` registra un lienzo como textura **[leído la firma; la receta es inferencia]**.

```ts
function hornearSvg(scene: Phaser.Scene, clave: string, svg: string, w: number, h: number): Promise<void> {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr);
      cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
      scene.textures.addCanvas(clave, cv);
      res();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
```

En WebGL el coste lo dominan los cortes de lote (cambio de textura, de modo de mezcla, efectos, Spine, máscaras) y las subidas de textura, no el número de sprites. Conviene dibujar todas las piezas de un personaje en un solo lienzo y reciclar objetos con `this.add.group({ classType, maxSize })` y `group.get()` **[leído las firmas; el resto es inferencia]**. No se encontraron cifras fiables de cuántos sprites aguanta Phaser 3.90; hay que medir con el propio juego.

### Máquina de estados y tiempo independiente de la pantalla

No hace falta una biblioteca: una tabla de estados con funciones de entrada, actualización y salida y una prioridad numérica por estado cubre un personaje. Dos reglas salen del código de Phaser. Si una animación se corta, se emite `ANIMATION_STOP` y no `ANIMATION_COMPLETE`, así que todo oyente de "al terminar" debe retirarse en la salida del estado o quedará colgado **[leído]**. Y la lógica de juego nunca debe esperar a que una animación termine: la presentación consume los eventos que produce la simulación, lo que además permite saltar o acelerar animaciones **[no verificado, inferencia]**. Cara y cuerpo como dos máquinas pequeñas independientes equivalen a las pistas de Spine.

```ts
type Estado = 'reposo' | 'andar' | 'ataque' | 'daño' | 'muerte';
interface Def { prioridad: number; entrar(): void; salir?(): void; }

class MaquinaAnim {
  private actual: Estado = 'reposo';
  private bloqueado = false;
  constructor(private defs: Record<Estado, Def>) { defs.reposo.entrar(); }
  pedir(sig: Estado): boolean {
    if (sig === this.actual) return false;
    if (this.bloqueado && this.defs[sig].prioridad <= this.defs[this.actual].prioridad) return false;
    this.defs[this.actual].salir?.();        // limpiar oyentes e interpolaciones SIEMPRE aquí
    this.actual = sig; this.bloqueado = false;
    this.defs[sig].entrar();
    return true;
  }
  bloquear() { this.bloqueado = true; }
  liberar(vuelta: Estado = 'reposo') { this.bloqueado = false; this.pedir(vuelta); }
}
```

Phaser 3.90 usa paso variable con el intervalo suavizado (media de los últimos 10 fotogramas) y no tiene paso fijo general **[leído]** ([TimeStep.js](https://github.com/phaserjs/phaser/blob/v3.90.0/src/core/TimeStep.js)). Un muelle integrado directamente sobre ese intervalo se comporta distinto a 60 y a 120 hercios. La solución es un acumulador con subpasos fijos, o un muelle de solución exacta como el de la sección para expertos.

```ts
class Muelle {
  x = 0; v = 0; objetivo = 0; private acum = 0;
  constructor(private k = 220, private c = 18) {}   // rigidez y amortiguación
  actualizar(deltaMs: number) {
    const h = 1 / 120;
    this.acum += Math.min(deltaMs, 100) / 1000;
    while (this.acum >= h) {
      const a = -this.k * (this.x - this.objetivo) - this.c * this.v;
      this.v += a * h; this.x += this.v * h; this.acum -= h;
    }
  }
}
// en update: muelle.actualizar(delta); pieza.scaleY = 1 + muelle.x; pieza.scaleX = 1 - muelle.x * 0.5;
```

Para pruebas se puede avanzar el juego a mano con `game.step(tiempo, delta)`, pasando un tiempo creciente y sin saltos mayores de 500 milisegundos, que es el tope interno del gestor de interpolaciones **[leído]** ([TweenManager.js](https://github.com/phaserjs/phaser/blob/v3.90.0/src/tweens/TweenManager.js)).

### Spine, Rive y DragonBones en Phaser

El paquete correcto para Phaser 3.60 a 3.90 es `@esotericsoftware/spine-phaser-v3` (4.3.13 para datos del editor 4.3; la etiqueta `v4.2-latest` para datos 4.2). El nombre antiguo sin sufijo instala hoy un motor 4.1. La versión mayor y menor del motor debe coincidir con la del editor, y la licencia exige que quien distribuya un juego con el motor tenga su propia licencia de Spine **[leído]** ([npm](https://www.npmjs.com/package/@esotericsoftware/spine-phaser-v3), [licencia](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/LICENSE)). El objeto expone `animationState.setAnimation(pista, nombre, bucle)`, `addAnimation` para encolar, `animationStateData.setMix` para las mezclas en segundos y oyentes de eventos definidos por el animador; su tiempo no obedece a los relojes de Phaser sino a `animationState.timeScale`, y cada grupo de objetos Spine corta el lote de sprites **[leído]** ([tipos de spine-core](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/AnimationState.d.ts), [SpineGameObject.js](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpineGameObject.js)).

No hay evidencia de un complemento de DragonBones mantenido para Phaser 3.90: los paquetes de npm son de 2022 o anteriores **[leído]** ([npm](https://www.npmjs.com/package/dragonbones-phaser)). Rive tiene motor web con licencia MIT, pero sin integración con Phaser: habría que pintarlo en un lienzo y subirlo como textura cada fotograma, aceptable para uno a cinco personajes y mala idea para decenas **[leído el paquete; la valoración es inferencia]** ([npm](https://www.npmjs.com/package/@rive-app/canvas)).

### Phaser 4 ya es la versión por defecto

Phaser 4.0.0 salió el 10 de abril de 2026 y la 4.2.1 es la etiqueta `latest` de npm: instalar `phaser` sin versión trae la 4. Phaser 3.90 es de mayo de 2025 y no hay versiones 3 posteriores **[leído]** ([npm](https://www.npmjs.com/package/phaser)). La versión 4 mantiene animaciones, interpolaciones, líneas de tiempo, partículas y contenedores, pero elimina `Mesh`, `Plane` y `setTintFill` (pasa a `setTint(color).setTintMode(Phaser.TintModes.FILL)`), unifica efectos y máscaras en "filtros" y obliga a llamar a `render()` en las texturas dinámicas **[leído]** ([registro de cambios](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md)). Un proyecto en 3.90 debería encapsular el destello blanco en una sola función y no apoyarse en las piezas que desaparecen.

## Tutorial para quien empieza: un personaje vivo en siete pasos

Este recorrido está pensado para alguien que nunca ha animado y trabaja con personajes SVG por piezas en Phaser. Es una síntesis de las notas; los valores de partida que no tienen fuente están marcados y deben ajustarse probando.

**Paso 1: mirar antes de dibujar.** Elige un juego que te guste, busca un vídeo a 60 fotogramas por segundo y avanza de uno en uno en YouTube con la tecla del punto (un fotograma adelante) y la de la coma (uno atrás), con el vídeo en pausa y solo en ordenador **[fragmento de búsqueda]** ([vidIQ](https://vidiq.com/es/blog/post/youtube-frame-by-frame/)). Apunta, para un ataque, cuántos fotogramas hay antes del golpe, cuántos dura el golpe y cuántos tarda en volver. Un fotograma a 60 son 16,7 milisegundos. Verás lo que dice este informe: casi nada antes, mucho después.

**Paso 2: la silueta y la pose de reposo.** Medeiros lo llama "el prólogo": boceta el personaje como mancha negra, y si la acción se entiende así, se entenderá con detalles **[leído]** ([Silhouette.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Silhouette.gif)). Decide la pose de reposo y no la cambies más: todo saldrá de ella y volverá a ella.

**Paso 3: respiración con un bucle.** Una interpolación de escala vertical muy suave, de ida y vuelta, con curva `Sine.easeInOut`. Como referencia, los reposos de los ejemplos de Spine duran entre 1 y 1,7 segundos por ciclo **[medido]**. Una amplitud del 2 o 3 por ciento es un punto de partida razonable **[no verificado]**. Añade un parpadeo de un tercio de segundo cada pocos segundos cambiando la textura de la cara.

**Paso 4: aplastar y estirar en cada evento.** Copia a Celeste: al saltar o impulsarse, escala 0,6 × 1,4; al caer o recibir un golpe, hasta 1,6 × 0,4 según la fuerza; y deja que vuelva a 1. Dos reglas: si un eje crece, el otro encoge; y el punto de giro en los pies **[leído, valores de Celeste]**. Hornea las texturas grandes para que estirar no las emborrone.

**Paso 5: un ataque en tres tiempos.** Para el jugador: sin preparación o con una mínima (unos 40 a 120 milisegundos), golpe muy rápido (unos 70) y recuperación larga con un pequeño rebote (unos 260). Para un enemigo, al revés: preparación larga y legible, golpe instantáneo y una duda de 0,25 a 1 segundo en la pose final **[los 0,25 a 1 s son de Stout; el resto de valores son los del ejemplo de las notas, no verificados]**. El ejemplo de código del brazo de la sección anterior es exactamente esto.

**Paso 6: la respuesta al golpe, en capas.** Añade de una en una y prueba cada vez: destello blanco de 1 a 3 fotogramas en la víctima; un empujón corto; una chispa en el punto de contacto; pausa de impacto de 60 a 120 milisegundos solo en golpes importantes; sacudida pequeña; un sonido. Sakurai y Nijman coinciden en que cada capa se puede encender y apagar para comparar **[leído y fragmento de búsqueda; las duraciones son las de los tutoriales citados]**.

**Paso 7: ordenar con una máquina de estados.** Reposo, andar, ataque, daño y muerte, con prioridades crecientes, y limpieza de oyentes e interpolaciones al salir de cada estado. La lógica del juego decide qué pasa; la animación solo lo cuenta.

Para seguir aprendiendo, la ruta gratuita que proponen las notas es: los GIF de Medeiros en este orden (`Fundamentals`, `Silhouette`, `RunCycleSimple`, `Walk`, `Squash`, `Subpixel`, `AttackSheet`), después el Pixelblog 8 y 55 de Slynyrd, después los vídeos de Sakurai sobre ataques, pausas y sacudidas, y el canal New Frame Plus para entender por qué algo se siente bien **[no verificado como ruta; los recursos están en la sección de material]**.

## Tutorial para quien lleva 15 años: animar el comportamiento del valor

Para quien ya domina poses, tiempos y curvas, el rendimiento por hora está en sustituir fotogramas por modelos matemáticos pequeños. Las cinco fuentes que las notas recomiendan en orden (Holden, t3ssel8r, Rain World, Rosen, Bollo) comparten esa idea.

### Muelles de solución exacta en lugar de integrar a mano

Daniel Holden parametriza el muelle por su "vida media", el tiempo en recorrer la mitad de la distancia, y usa la solución exacta, estable e independiente de la frecuencia de pantalla. La versión ingenua de "velocidad primero, posición después" es inestable con pasos grandes o rigidez alta **[leído]** ([código de Spring-It-On](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h), [artículo](https://theorangeduck.com/page/spring-roll-call)). Esta es la traducción a TypeScript del muelle críticamente amortiguado de ese archivo (la traducción es de este informe; las fórmulas son literales del original):

```ts
const LN2 = 0.69314718056;
const negExp = (x: number) => 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

/** Muelle crítico exacto: sin rebote, un solo parámetro. Devuelve [x, v] nuevos. */
function muelleCritico(x: number, v: number, objetivo: number, vidaMedia: number, dt: number): [number, number] {
  const y = (4 * LN2) / (vidaMedia + 1e-5) / 2;
  const j0 = x - objetivo;
  const j1 = v + j0 * y;
  const e = negExp(y * dt);
  return [e * (j0 + j1 * dt) + objetivo, e * (v - j1 * y * dt)];
}
```

Sirve para escala, rotación de arrastre, cámara y seguimiento de interfaz. El retraso al seguir un objetivo a velocidad constante es la vida media dividida por el logaritmo de 2 **[fragmento de búsqueda]** ([Holden](https://x.com/anorangeduck/status/1304207460278898688)). Existe una biblioteca de TypeScript que implementa estos muelles, [ressort](https://github.com/dmnsgn/ressort). No hay un rango publicado de vidas medias; décimas de segundo es criterio del investigador **[no verificado]**.

Cuando se quiere carácter, la dinámica de segundo orden de t3ssel8r usa tres parámetros: **f**, la frecuencia en hercios (rapidez); **ζ**, la amortiguación (por debajo de 1 rebota); y **r**, la respuesta inicial (mayor que 1 se pasa de largo, negativa anticipa). Las constantes son `k1 = ζ/(π·f)`, `k2 = 1/(2π·f)²` y `k3 = r·ζ/(2π·f)`, con valores por defecto 3, 0,5 y 1 en una adaptación a Godot **[fragmento de búsqueda]** ([adaptación](https://gist.github.com/Andicraft/ab605dda924a0321e755abf8f573ebd7), [vídeo](https://www.youtube.com/watch?v=KPoeNZZ6H4s)). El bucle de actualización que el investigador recuerda no pudo contrastarse y no se reproduce aquí. Allen Chou ofrece la misma familia en términos de frecuencia angular y razón de amortiguación ([parte 1](https://allenchou.net/2015/04/game-math-precise-control-over-numeric-springing/), [parte 2](https://allenchou.net/2015/04/game-math-more-on-numeric-springing/)) **[fragmento de búsqueda]**.

### Movimiento secundario: física en el esqueleto, cadenas, hornear o simular

Las restricciones de física de Spine 4.2 son, por dentro, ese mismo muelle integrado a paso fijo: el movimiento del hueso se convierte en desplazamiento según la inercia, una fuerza lo devuelve a la pose, y la velocidad se multiplica cada paso por `amortiguación^(60·paso)`; viento y gravedad son fuerzas constantes **[leído]** ([PhysicsConstraint.ts](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/PhysicsConstraint.ts)). Spine 4.3 añade un modo que conserva el volumen (aplastar y estirar automático) y unas restricciones "deslizador" que recorren una animación según un valor, el equivalente a los parámetros de Live2D **[leído]** ([registro de cambios 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md)). Godot trae un modificador equivalente para pelo y bordes de ropa **[leído]** ([referencia](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DJiggle.xml)). El pelo de Celeste es una cadena de nodos cuyos parámetros cambian según el estado y el viento **[leído]**. Sin motor de esqueleto, la cadena de Verlet (cada punto guarda posición actual y anterior, y se repiten restricciones de distancia) es el método habitual, aunque las notas no abrieron ninguna fuente sobre ella **[no verificado]**. El criterio para hornear la física en claves o simularla en vivo: hornear con muchas instancias o cuando se necesita un resultado idéntico siempre; simular cuando el movimiento depende de la velocidad real del personaje y hay pocas instancias **[no verificado, criterio propio]**.

### Cinemática inversa y animación procedural

Para brazos y piernas basta el cálculo analítico de dos huesos con el teorema del coseno, de coste fijo; para colas y tentáculos se usan métodos iterativos (FABRIK, que converge en 2 a 4 pasadas, o CCD, que "puede parecer más robótico") **[leído, documentación de Godot y Unity]** ([dos huesos](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DTwoBoneIK.xml), [Unity 2D IK](https://raw.githubusercontent.com/Unity-Technologies/2d-animation-samples/master/Documentation/2DIK.md)). Con longitudes `a` y `b` y distancia al objetivo `d`, el ángulo en la raíz es `acos((a² + d² − b²)/(2·a·d))` y el del codo `acos((a² + b² − d²)/(2·a·b))`; es derivación del investigador, no cita **[no verificado]**. La filosofía la dan dos charlas: en Rain World las criaturas son "unas pocas piezas que se mueven libremente, interconectadas y dibujadas como un cuerpo blando", física primero y dibujo después; David Rosen muestra animación fluida con muy pocas poses clave **[fragmento de búsqueda]** ([Rain World](https://www.youtube.com/watch?v=sVntwsrjNe4), [Rosen](https://gdcvault.com/play/1020583)).

### Mezcla, capas e inercialización

En Spine las capas son pistas aplicadas de menor a mayor, con modo de sustituir o sumar; por defecto, los eventos de una animación que se está desvaneciendo no se disparan, dato clave al depurar sonidos y golpes. Spine 4.3 rompe esa interfaz (`MixBlend` y `holdPrevious` dan paso a `setAdditive`) **[leído]** ([AnimationState.ts 4.2](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/AnimationState.ts), [registro 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md)). Las capas típicas de un personaje son locomoción, tren superior, reacción aditiva y cara **[no verificado, convención]**.

La inercialización, presentada por David Bollo para Gears of War 4, sustituye el fundido entre dos animaciones por una sola animación más un desfase que decae: al cambiar se guarda la diferencia entre la pose vieja y la nueva (y su velocidad) y se deja caer a cero con un muelle **[fragmento de búsqueda]** ([GDC Vault](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions)). El archivo de Holden incluye la función exacta para ello, `decay_spring_damper_exact` **[leído]**. Aplicada a una marioneta de Phaser resuelve justo lo que les falta a las interpolaciones: al interrumpir, cada pieza conserva su desfase respecto a la nueva pose y lo disipa, sin evaluar dos animaciones. No se encontró ningún motor 2D que lo traiga de serie; es aplicación propia de fuentes 3D **[no verificado]**.

### Hordas: lo que no escala y lo que sí

Un motor de esqueleto calcula huesos, vértices y recortes en el procesador por cada instancia; Godot lo dice sin rodeos: con miles de objetos "se vuelve imposible", y propone animar vértices en el sombreador **[leído]** ([documentación de Godot](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/performance/vertex_animation/animating_thousands_of_fish.rst)). Dentro de Spine, las palancas son una sola página de atlas, nada de recortes (que "pueden ser muy caros"), pocas transformaciones de vértice y actualizar solo una parte de los esqueletos cada fotograma por turnos **[fragmento de búsqueda]** ([métricas](http://en.esotericsoftware.com/spine-metrics), [recortes](http://en.esotericsoftware.com/spine-clipping)). La escalera de coste por entidad, de menos a más, es síntesis propia **[no verificado]**: sprite de 2 a 4 fotogramas con bamboleo por escala; hoja horneada desde el esqueleto; esqueleto en vivo sin mallas, actualizado a un tercio de frecuencia; esqueleto completo. Un juego de hordas usa los dos primeros peldaños. En memoria, el techo seguro es un atlas de 4096 × 4096, soportado por el cien por cien de los dispositivos de una encuesta de WebGL, que sin comprimir ocupa unos 67 megas **[fragmento de búsqueda]** ([web3dsurvey](https://web3dsurvey.com/webgl/parameters/MAX_TEXTURE_SIZE)). Vampire Survivors se hizo en Phaser hasta la versión 1.6 y pasó a Unity por rendimiento **[fragmento de búsqueda]** ([Wikipedia](https://en.wikipedia.org/wiki/Vampire_Survivors)).

### Legibilidad a escala

Con cientos de entidades los avisos por enemigo dejan de funcionar y la legibilidad pasa a señales de clase: silueta y color por tipo, proyectiles lentos y previsibles (en Gungeon las balas lentas son el aviso), límites estrictos a la duración y opacidad de los efectos **[fragmento de búsqueda en los ejemplos; la generalización es inferencia]** ([reseña de Gungeon](https://playcritically.com/2021/05/09/enter-the-gungeon-review/)). El contraejemplo reciente es Hades II, criticado por un "problema de legibilidad": no se ve en la animación el radio de los ataques **[fragmento de búsqueda]** ([nex-3](https://nex-3.com/blog/hades-ii-has-a-legibility-problem/)).

## Material: herramientas, precios, tutoriales y charlas

Los precios se comprobaron el 5 de diciembre de 2026 solo a través de fragmentos del buscador que citan las páginas oficiales, porque ninguna web de fabricante pudo abrirse; hay que confirmarlos antes de comprar. Están en dólares.

### Herramientas de animación

| Herramienta | Precio | Para qué sirve | Uso con Phaser 3 | Evidencia |
|---|---|---|---|---|
| [Spine Essential](https://esotericsoftware.com/spine-purchase) | Unos 69, pago único | Esqueleto de piezas rígidas; sin mallas ni restricciones | Motor oficial, con licencia | Fragmento de búsqueda |
| [Spine Professional](https://esotericsoftware.com/spine-purchase) | Unos 369, pago único (otras fuentes dicen 379) | Añade mallas, cinemática inversa y física | Motor oficial | Fragmento de búsqueda |
| LoongBones (antes DragonBones) | Gratis, en la web | Esqueleto; exporta también a formato Spine 3 | Motor sin mantener | Fragmento de búsqueda; estado incierto |
| [Rive](https://rive.app/pricing) | Gratis con pantalla de marca; 9 al mes sin ella | Animación interactiva con máquinas de estado | Sin integración | Fragmento de búsqueda |
| Spriter Pro | 59,99 en Steam | Esqueleto sencillo; lo usan quienes modifican juegos de Klei | Sin motor mantenido | Fragmento de búsqueda |
| [Moho](https://moho.lostmarble.com/upgrade) Debut y Pro | 59,99 y 399,99, pago único | Animación con huesos para vídeo | Vía hoja de sprites | Fragmento de búsqueda |
| [Live2D Cubism](https://www.live2d.com/en/comparison/) | Versión gratuita limitada; unos 230 por tres años | Falso 3D por deformación con parámetros | Motor propio, no Phaser | Fragmento de búsqueda |
| Adobe Animate | De 22,99 a 34,49 al mes; en modo mantenimiento | Animación vectorial clásica | Vía hoja de sprites | Fragmento de búsqueda |
| Godot, Krita, Blender, Synfig, OpenToonz | Gratis | Esqueleto 2D (Godot), fotograma a fotograma (Krita), 3D (Blender) | Vía secuencia de imágenes | Parte no verificada |
| [Aseprite](https://dacap.itch.io/aseprite) | 19,99; el código se puede compilar para uso propio | Pixel art y animación con etiquetas | Carga directa | Fragmento de búsqueda y leído |
| [Pixelorama](https://store.steampowered.com/app/2779170) | Gratis, licencia MIT | Alternativa libre a Aseprite | Vía hoja de sprites | Fragmento de búsqueda |
| [TexturePacker](https://www.codeandweb.com/store/texturepacker-single) | 49,99, pago único; modo gratuito solo no comercial | Empaquetar atlas | Sí | Fragmento de búsqueda |
| [Free Texture Packer](https://sourceforge.net/mirror/free-texture-packer/) | Gratis, licencia MIT | Empaquetar atlas | Sí | Fragmento de búsqueda |

Tres advertencias. La versión Essential de Spine no puede guardar proyectos con mallas ni cinemática inversa, y ambas ediciones son para quien ingrese menos de 500.000 dólares al año **[fragmento de búsqueda]** ([compra de Spine](https://en.esotericsoftware.com/spine-purchase)). Un juego con anuncios cuenta como comercial, así que el modo gratuito de TexturePacker no serviría **[no verificado, inferencia]**. Y la licencia de Aseprite permite compilarlo y usarlo, incluso para arte de juegos comerciales, pero no redistribuir el programa compilado **[fragmento de búsqueda]** ([licencia de 2016](https://dev.aseprite.org/2016/09/01/new-source-code-license/)).

Para la vía de 3D a sprites, Blender es gratuito y Mixamo ofrece personajes y animaciones sin regalías con una cuenta de Adobe, con la condición de no redistribuir los archivos en bruto **[fragmento de búsqueda]** ([preguntas frecuentes de Mixamo](https://helpx.adobe.com/be_en/creative-cloud/faq/mixamo-faq.html)). El complemento [Sprite Sheet Generator](https://extensions.blender.org/add-ons/sprite-sheet-generator/) renderiza una fila por animación y ángulo, y Blender Studio explica la receta del aspecto pixelado: sombreado plano, contornos, baja resolución sin suavizado y reducción de paleta **[fragmento de búsqueda]** ([Blender Studio](https://studio.blender.org/blog/3d-pixel-art-in-blender)). Compensa con muchas animaciones o direcciones; para un personaje con cuatro a seis animaciones cortas, dibujar suele ser más rápido **[no verificado]**.

Sobre herramientas con inteligencia artificial, las notas solo hallaron guías de proveedores: PixelLab (posar un esqueleto, rotar a 4 y 8 direcciones) y Retro Diffusion (extensión local para Aseprite, de unos 20 a 65 dólares). No hay evaluación independiente de que produzcan animaciones coherentes sin retoque, y el arte de entrada con licencia abierta transmite sus obligaciones al resultado **[fragmento de búsqueda]** ([guía de Cinevva](https://app.cinevva.com/guides/ai-pixel-art-generators), [Retro Diffusion](https://astropulse.itch.io/retrodiffusion)).

### Tutoriales y lecturas, de principiante a experto

| Recurso | Nivel | Coste | Qué enseña | Evidencia |
|---|---|---|---|---|
| [Tutoriales en GIF de Pedro Medeiros](https://github.com/saint11/Saint11Tutorials) (licencia CC BY 4.0; también en [saint11.art](https://saint11.art/)) | Principiante | Gratis | Correr, andar, salto, aplastar, sub-píxel, ataques, muerte, impacto, vista cenital | Leído |
| [Pixelblog de Slynyrd](https://www.slynyrd.com/pixelblog-catalogue): [8](https://www.slynyrd.com/blog/2018/8/19/pixelblog-8-intro-to-animation), [22](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites), [55](https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation), [56](https://www.slynyrd.com/blog/2025/5/23/pixelblog-56-top-down-character-attack-animation), [60](https://www.slynyrd.com/blog/2026/1/26/side-view-run-n-gun) | Principiante a medio | Gratis | Ciclos, direcciones, ataques cenitales | Fragmento de búsqueda |
| [Tutorial de pixel art de Derek Yu](https://www.derekyu.com/makegames/pixelart.html) y [carrera de 4 fotogramas de lessmilk](http://www.lessmilk.com/tutorial/pixel-art-run-cycle) | Principiante | Gratis | Dibujo paso a paso; primera carrera | Fragmento de búsqueda |
| Masahiro Sakurai on Creating Games: [anatomía del ataque](https://www.youtube.com/watch?v=LewXWM7HDd8), [pausa de impacto](https://www.youtube.com/watch?v=tycbMSjDDLg), [sacudida](https://www.youtube.com/watch?v=2JXR7IASSog), [recuperación](https://www.youtube.com/watch?v=cIB0BUe6Ihk), [interpolación](https://www.youtube.com/watch?v=oFwamE6Hy04), [poses](https://www.youtube.com/watch?v=99gdMDF7V2E); [transcripciones](https://github.com/flossbud/sakurai-game-design) | Todos | Gratis | El porqué de cada decisión, con cifras | Leído |
| New Frame Plus (Daniel Floyd), canal de YouTube | Todos | Gratis | Análisis de animación de juegos | Fragmento de búsqueda |
| [Game Anim, de Jonathan Cooper](https://www.routledge.com/Game-Anim-Video-Game-Animation-Explained/Cooper/p/book/9780367707651), 2.ª edición | Medio | De pago | Los cinco fundamentos; capítulo nuevo de 2D y pixel | Fragmento de búsqueda |
| [Pixel Logic, de Michael Azzi](https://michafrar.gumroad.com/l/pixel-logic) | Principiante a medio | De pago | Guía de pixel art de unas 240 páginas | Fragmento de búsqueda |
| [Código de Celeste](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) | Medio | Gratis | Aplastar y estirar, pisadas, pelo, estela, en un juego real | Leído |
| [Proyectos de ejemplo de Spine](https://github.com/EsotericSoftware/spine-runtimes/tree/4.2/examples) y [documentación en español](https://es.esotericsoftware.com/forum/t/Tutorials) | Medio | Gratis | Montajes completos para diseccionar | Medido y fragmento de búsqueda |
| ["The Art of Screenshake", Nijman](https://www.youtube.com/watch?v=AJdEqssNZ-U) y [recreación con código](https://github.com/colinbellino/screenshake) | Todos | Gratis | Treinta ajustes de sensación de juego | Fragmento de búsqueda |
| [Celeste y la indulgencia, Thorson](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) | Medio | Gratis | Márgenes a favor del jugador | Fragmento de búsqueda |
| [Telegrafiar ataques, Mike Stout](https://www.gamedeveloper.com/design/enemy-attacks-and-telegraphing) y [anatomía de un ataque, GDKeys](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/) | Medio | Gratis | Avisos y ventanas de castigo | Fragmento de búsqueda |
| [Flujo 3D de Dead Cells, Vasseur](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-) | Medio a experto | Gratis | De 3D a pixel, con imágenes de cada paso | Fragmento de búsqueda |
| [Muelles, Daniel Holden](https://theorangeduck.com/page/spring-roll-call) con [código](https://github.com/orangeduck/Spring-It-On) | Experto | Gratis | Todos los muelles útiles, con solución exacta | Leído el código |
| [Dinámica de segundo orden, t3ssel8r](https://www.youtube.com/watch?v=KPoeNZZ6H4s) | Experto | Gratis | Dar carácter a un valor con tres parámetros | Fragmento de búsqueda |
| [Cámaras con matemáticas, Eiserloh](https://www.youtube.com/watch?v=tu-Qe66AvtY) | Experto | Gratis | Modelo de trauma para la sacudida | Fragmento de búsqueda |
| [Proceso de animación de Rain World](https://www.youtube.com/watch?v=sVntwsrjNe4) y [animación procedural, Rosen](https://gdcvault.com/play/1020583) | Experto | Gratis | Física primero, pocas poses clave | Fragmento de búsqueda |
| [Animación 2D en Klei](https://gdcvault.com/play/1020165/2D-Animation-at-Klei) y [Skullgirls, Cartwright](https://gdcvault.com/play/1020575/Animation-Bootcamp-Fluid-and-Powerful) | Experto | Gratis | Reutilización a escala de estudio; claves fuertes con pocos fotogramas | Fragmento de búsqueda |
| [Inercialización, Bollo](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions) | Experto | Gratis | Transiciones sin evaluar dos animaciones | Fragmento de búsqueda |
| [Guía de estilo de efectos de League of Legends](https://nexus.leagueoflegends.com/en-us/2017/10/dev-leagues-vfx-style-guide/) | Medio | Gratis | Claridad, valor, color, forma y tiempo en efectos | Fragmento de búsqueda |

En español, lo más sólido que apareció es la documentación oficial traducida de Spine; los cursos localizados son de pago (KSchool, 30 horas por 495 euros según un folleto de 2021; Coloso) y no se halló ningún canal de YouTube en español claramente destacado **[fragmento de búsqueda]** ([folleto de KSchool](https://kschool.com/wp-content/uploads/2021/04/KSchool_Curso_Iniciacion_a_la_animacion_2D_con_Spine_STREAMING.pdf)). Los clásicos del oficio (*The Animator's Survival Kit*, *The Illusion of Life*, *Timing for Animation*) y los canales AdamCYounis, MortMort y Brandon James Greer se dan por existentes pero no se contrastaron en esta sesión **[no verificado]**.

### Dónde mirar animaciones reales y dónde conseguir arte legal

Para estudiar sirven los proyectos de ejemplo de Spine, los artículos de estudios y archivos como [The Spriters Resource](https://www.spriters-resource.com/pc_computer/vampiresurvivors/), que aloja material extraído de juegos y no reclama derechos sobre él: vale para contar fotogramas y aprender, no para reutilizar **[fragmento de búsqueda]** ([sus preguntas frecuentes](https://spriters-resource.com/page/faq)). Para usar en un juego propio sin complicaciones, lo más limpio es el dominio público: [Kenney](https://kenney.nl/support), [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) y [0x72](https://0x72.itch.io/microfantasy) **[fragmento de búsqueda]**. El [generador de personajes LPC](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) permite uso comercial pero obliga a acreditar a los autores y, según la pieza, a compartir las modificaciones bajo la misma licencia **[fragmento de búsqueda]**.

Para analizar un vídeo, además de YouTube, el reproductor mpv avanza y retrocede un fotograma con las mismas teclas del punto y la coma **[fragmento de búsqueda]** ([manual de mpv](https://manpages.debian.org/unstable/mpv/mpv.1.en.html)). La orden habitual para extraer fotogramas con ffmpeg, `ffmpeg -ss 00:01:10 -t 3 -i video.mp4 fotogramas/%04d.png`, no se contrastó con una fuente **[no verificado]**.

## Lo que la investigación no pudo comprobar

Conviene tener presentes los huecos antes de tomar decisiones sobre este informe. No hay cifras de desarrollador sobre fotogramas de preparación, golpe y recuperación, ni sobre duración de la pausa de impacto o de la inmunidad, en Hades, Hollow Knight, Enter the Gungeon, Hyper Light Drifter o Dead Cells; una web que ofrecía números de Hollow Knight citaba una herramienta imposible de rastrear y se descartó. No hay fuentes técnicas sobre Archero, Survivor.io, AFK Arena, Top Heroes, Brotato, Soul Knight ni Wizard of Legend. No se encontró ninguna charla de Supergiant, Red Hook o Team Cherry sobre su animación. La lista exacta y los valores numéricos de los treinta ajustes de Nijman, el contenido de "Juice it or lose it" y la redacción de Cooper sobre los doce principios proceden de resúmenes de terceros. Las definiciones de animar "a unos, a doses o a treses" aplicadas al pixel art no aparecieron en ninguna fuente; la equivalencia de 80 a 120 milisegundos por dibujo con "doses o treses" es cálculo del investigador. Todas las tablas de horquillas de fotogramas y duraciones por tipo de animación y por efecto son convención del oficio sin fuente. Y no existe, en lo encontrado, ninguna comparación medida de coste en horas o memoria entre las familias técnicas.

## Conclusión

La imagen que queda al cruzar las ocho líneas de investigación es que las técnicas de animación convergen por debajo de sus diferencias de herramienta. Vasseur anima un modelo 3D "como en 2D" con las mínimas poses; Sakurai deja las poses clave un solo fotograma y confía en la pausa de impacto; Medeiros pone el movimiento completo en el primer fotograma del tajo; Celeste no dibuja el estirón, lo calcula. En todos los casos el dibujo aporta poses y el código aporta tiempo, peso y respuesta. Eso desplaza la pregunta útil para un proyecto pequeño: no es qué técnica de dibujo adoptar, sino cuánta de la animación puede expresarse como comportamiento de unos pocos valores (una escala, un ángulo, un desfase) gobernados por muelles e interpolaciones.

Para un juego en Phaser 3.90 con personajes SVG montados por piezas, la consecuencia es favorable y concreta. Lo que ya existe (cuerpo sobre un muelle, caras por fotogramas, piezas en contenedores) es la misma arquitectura que usan los juegos baratos de producir de esta familia, y las mejoras con más retorno son de código: una pausa de impacto que respete los siete relojes de Phaser, destellos con contraste interno, un muelle de solución exacta en lugar de uno integrado a mano, y la inercialización para que las interrupciones no den saltos. Spine solo se justifica si entra un animador con el editor. Y dos decisiones de calendario merecen atención: Phaser 4 ya es la versión que se instala por defecto y elimina `setTintFill`, `Mesh` y `Plane`, de modo que lo prudente es aislar esas llamadas desde ahora; y antes de fiarse de cualquier cifra marcada como fragmento de búsqueda o no verificada, lo más barato es medirla uno mismo, fotograma a fotograma, sobre un vídeo del juego que se quiere imitar.

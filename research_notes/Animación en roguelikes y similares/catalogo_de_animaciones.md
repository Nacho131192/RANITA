# Catálogo de animaciones para roguelike / roguelite / survivor-like / ARPG, y cómo se organizan y disparan

> **Nota de método (leer antes de usar estas notas).** Fecha: diciembre de 2026. En esta sesión solo funcionó el buscador web: la apertura directa de páginas estuvo bloqueada por la red (fallaron, entre otros, gamedeveloper.com, esotericsoftware.com, nexus.leagueoflegends.com, mcvuk.com, wiki.gg, docs.unity3d.com, docs.godotengine.org). Por tanto, **todo lo que aparece en "Cited Findings" procede de extractos devueltos por el buscador, no de la lectura completa de la página**. Cada dato lleva su URL para que se pueda comprobar. Lo que no pude respaldar con una fuente está en "Inferences" marcado como **[REGLA PRÁCTICA]** (convención extendida del oficio, sin fuente verificada aquí) o en "Gaps". No hay cifras inventadas de juegos concretos: donde no encontré la cifra, lo digo.
>
> Vocabulario: los nombres de animación se dejan en inglés (idle, walk, hurt...) porque es como aparecen en motores, packs y tutoriales. "f" = fotograma. "Loop" = se repite en bucle; "one-shot" = se reproduce una vez.

---

## 1. Conjuntos estándar de animaciones (jugador, enemigos, jefes, NPC, mascotas): mínimo viable y qué añaden los juegos pulidos

### Takeaway
Los packs comerciales de personajes coinciden en un núcleo muy pequeño (idle, walk/run, attack, hurt, death) y amplían con jump/fall, dash/roll, segundo ataque y bloqueo; no encontré ningún documento "oficial" de la industria con la lista canónica, así que el catálogo completo de abajo es una síntesis de convenciones, marcada como tal. Lo que distingue a un juego pulido no es tener más animaciones sino dividir cada ataque en anticipación / golpe / recuperación y añadir transiciones, variantes y reacciones.

### Cited Findings
- Pack "Villager" (kolkh, itch.io): cada variante trae **idle, walk, run, hurt, attack1, death**, y attack2 solo en las variantes con espada y lanza. Sirve como ejemplo del "núcleo" real que venden los packs. — [kolkh.itch.io/villager](https://kolkh.itch.io/villager)
- Pack "2D hand-drawn player" (forsakenvoid): idle (1 f), run (3 f), jump (4 f), fall (2 f), attack (3 f), death (5 f). Ejemplo de mínimo absoluto dibujado a mano. — [forsakenvoid.itch.io](https://forsakenvoid.itch.io/2d-hand-drawn-player)
- "Main character animation kit" (pixelatedabyss): incluye dodge, hurt (6 f) y death (8 f). — [pixelatedabyss.itch.io](https://pixelatedabyss.itch.io/main-character-animation-kit)
- Pack de Osadam (64×64): idle, run, punch, kick, slide, roll, jump. — [osadam.itch.io](https://osadam.itch.io/pixelart-character-assets-from-osadam)
- "Fighter Pixel Art v2" (pixel-moon-studio): conjunto de combate amplio con hurt, death, jump, dash, crouch y muchos ataques. — [pixel-moon-studio.itch.io](https://pixel-moon-studio.itch.io/fighter-pixel-art)
- Un ataque se describe en tres fases: **anticipación, ataque y recuperación** (análisis de un ataque enemigo de Dark Souls 3 en Game Developer). El mismo análisis indica que la caja de golpe solo está activa 2–4 fotogramas, por lo que una caja del tamaño exacto del miembro corre el riesgo de no tocar al jugador. — [Game Developer: Anatomy of an Enemy Attack in Dark Souls 3](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3)
- GDKeys publicó en 2020 "Keys to Combat Design: Anatomy of an Attack", referencia habitual sobre este desglose (no pude leer el texto). — [80.lv, reseña](https://80.lv/articles/learn-the-anatomy-of-attacks-in-combat-games-with-this-article); [artículo original](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/)
- La anticipación de un ataque enemigo debe insinuar qué golpe viene, para que el jugador no dependa de memorizar; ejemplo numérico de un blog de diseño: si el bloqueo debe poder entrar 10 f después de pulsar, la anticipación necesita al menos 18 f. (Blog personal, autoridad baja.) — [silvasessood.blogspot.com](https://silvasessood.blogspot.com/2021/11/combat-design-in-video-games.html)
- En juegos de lucha, "recovery" es el tramo tras los fotogramas activos en el que el personaje no puede actuar, y algunos movimientos se pueden cancelar para saltárselo. — [Dustloop, glosario de frame data](https://www.dustloop.com/w/Template:FrameDataGlossary-BBTag)
- Dead Cells: los enemigos tienen un "Hit Frame" (fotograma de golpe) separado de la animación de ataque; dañar a un enemigo durante su ataque añade "Stagger", que retrasa ese fotograma pero nunca cancela el ataque del todo. — [Dead Cells Wiki: Mechanics](https://deadcells.wiki.gg/wiki/Mechanics)
- Darkest Dungeon: cada monstruo tiene una carpeta "anim" con la animación de batalla **y los sprites estáticos de sus ataques**, y una carpeta "fx" aparte para los efectos de las habilidades. — [Guía oficial de modding en Steam](https://steamcommunity.com/sharedfiles/filedetails/?id=819597757)
- Darkest Dungeon (héroes): los modders hablan de tres grupos, **idle, walk y combat**, más los ataques, que "se hacen desde cero" mientras que idle y combat se pueden adaptar de héroes existentes. — [Steam, DD Workshop](https://steamcommunity.com/groups/dd-workshop/discussions/0/135514800409348324/)
- Slay the Spire: un fragmento de código de modding establece una animación llamada "idle" para el personaje; el juego reproduce las animaciones a 30 fps. — [BaseMod wiki: Custom Character Animations](https://github-wiki-see.page/m/daviscook477/BaseMod/wiki/Custom-Character-Animations)

### Inferences
Todo lo que sigue es **[REGLA PRÁCTICA]**: catálogo de convenciones del género, no datos con fuente. Úsese como lista de planificación.

**A. Personaje jugador — por niveles**

| Nivel | Animaciones | Bucle | Para qué sirve / poses clave |
|---|---|---|---|
| Mínimo viable (prototipo, estilo survivor) | idle, move (walk o run), hurt (o solo un destello blanco), death | idle y move sí; el resto no | En un survivor-like con ataque automático el personaje no necesita animación de ataque: atacan los proyectiles y efectos. |
| Básico de acción | + attack (1 golpe), dash o roll, spawn/intro | no | Attack: anticipación → contacto → recuperación. Dash: arranque → estirado → frenada. |
| Estándar | + combo de 3 golpes (attack1/2/3), ataque pesado o cargado (charge_start, charge_loop, charge_release), ataque a distancia o cast (cast_start, cast_loop, cast_release), special, knockback, stun (loop), interact, pickup, victory | charge_loop, cast_loop y stun sí | El último golpe del combo es más largo y con más recuperación. |
| Pulido | + variantes de idle (fidgets, se disparan al cabo de unos segundos sin tocar nada), transiciones (idle→run, run→stop, giro), block/parry (block_start, block_loop, block_hit, parry), revive, level-up, emotes, idle herido, animaciones por arma | block_loop sí | Las transiciones y los fidgets son lo que hace que un personaje "parezca vivo". |
| Solo vista lateral | jump_start, jump_rise (loop o pose), apex, fall (loop), land, wall_slide, ledge_grab | rise/fall | En vista cenital se omiten todas. |

**B. Enemigo común**
- Mínimo: move (loop), attack, death. El "hurt" suele sustituirse por destello blanco + pequeño empujón hecho con código.
- Estándar: spawn (aparecer, salir del suelo, caer), idle, move, **telegraph/wind-up** (la anticipación, que es la que da juego limpio), attack (fotogramas activos), recover (ventana para castigarlo), hurt, death.
- Opcional: stagger/aturdido (loop), alerta ("!"), variante élite (mismo conjunto con otro color y un aura).
- La regla de diseño es que el telegraph se lea de un vistazo y dure lo bastante para reaccionar; es más importante que la calidad del ataque en sí (coherente con las fuentes de anatomía del ataque citadas arriba).

**C. Jefe**
- intro (entrada con cámara), idle, move, 3–6 ataques cada uno con telegraph grande propio, hurt ligero (los jefes casi nunca se interrumpen), stagger/"roto" (ventana de daño), **transición de fase** (one-shot largo, normalmente invulnerable), enrage (cambio de pose/color + aura en bucle), invocar esbirros, defeat (muerte larga, a menudo en varios tiempos: tambalearse → explosiones → caída).

**D. NPC / tienda**
- idle (loop), talk (loop, o solo cambio de expresión), saludo al acercarse, reacción a compra (alegre) y a "no te alcanza". Con 1 idle + 1 reacción ya funciona.

**E. Mascotas / invocaciones**
- spawn, idle, follow/move, attack, despawn/death. Suelen reutilizar el esqueleto del enemigo o ser un sprite con movimiento por código (flotar con una onda seno).

### Gaps
- No encontré un documento de estudio (GDC, wiki interna publicada, etc.) que liste el "move set" completo de un personaje de Hades, Dead Cells, Hollow Knight o similares. Las listas de arriba son convención.
- No pude abrir el artículo de GDKeys ni el de Dark Souls 3 para extraer sus cifras completas de fotogramas por fase.
- Sin fuentes sobre el conjunto de animaciones de jefes en juegos concretos (intro, fases, enrage).

---

## 2. Estructura, duración y número de fotogramas según el estilo; ejemplos de juegos reales

### Takeaway
En pixel art lo habitual según tutoriales es 2–8 fotogramas por ciclo de caminar y pocos fotogramas por acción; en esqueletal (Spine) lo normal es 30 fps; y los juegos grandes generan cantidades enormes de fotogramas mediante 3D renderizado a 2D (Hades envió ~942.000 fotogramas de personajes). Las cifras exactas de i-frames, duración de ataques y muertes por juego casi nunca están publicadas por los estudios: lo que hay son wikis y pruebas de la comunidad, a veces contradictorias.

### Cited Findings
**Ciclos de caminar/correr e idle (pixel art)**
- Caminar en 4 fotogramas es una opción común con pocos recursos; se puede reproducir como 1,2,3,4,3,2 (dos fotogramas se repiten). — [itch.io blog: Pixel art walk cycle animation](https://itch.io/blog/526535/pixel-art-walk-cycle-animation)
- Raymond Schlitter (Slynyrd), vista cenital: walk de 4 f y run de 8 f; el walk toma sus fotogramas del run omitiendo los de zancada completa y se reproduce más lento. — [Pixelblog 55: Top Down Character Animation](https://slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation)
- Otra variante cenital usa un ciclo de 6 f con un balanceo vertical de 1 px, 1 px y 2 px entre fotogramas. — [Pixelblog 22: Top Down Character Sprites](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites)
- En estilo 8-bit, idle y walk/run pueden usar **los mismos 2 fotogramas** cambiando solo el ritmo. — [Pixelblog 36: 8-bit Adventure](https://www.slynyrd.com/blog/2022/1/25/pixelblog-36-8-bit-adventure)
- Ejemplos de packs: hurt 6 f, death 8 f (pixelatedabyss); idle 1 f, run 3 f, attack 3 f, death 5 f (forsakenvoid). — [pixelatedabyss](https://pixelatedabyss.itch.io/main-character-animation-kit); [forsakenvoid](https://forsakenvoid.itch.io/2d-hand-drawn-player)

**Dead Cells**
- Pipeline 3D → 2D: las animaciones se diseñan como en 2D, sobre fotogramas clave; cuando la animación convence y tiene el ritmo correcto **con el menor número de fotogramas posible**, se añaden fotogramas de interpolación antes o después de las claves. — [Game Developer: Art Design Deep Dive, Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- Los ataques son esencialmente animaciones "pose a pose", y son los **VFX los que dan la sensación de movimiento, impacto y fuerza**. — [misma fuente](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- Los fotogramas se exportan como .png con su mapa de normales, para dar volumen con un sombreado toon sencillo. — [traducción/resumen del artículo](https://sudonull.com/post/14066-Dead-Cells-Using-3D-Pipeline-for-2D-Animation/)
- Motivo del pipeline, en palabras del artista Thomas Vasseur: conseguir buen pixel art "sin tener que redibujar a mano cada retoque". — [repost del artículo](https://www.jikguard.com/news/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells)
- Un blog de terceros afirma que los ataques de Dead Cells tienen 8–12 fotogramas. **Sin fuente primaria; no verificado.** — [sprite-ai.art](https://www.sprite-ai.art/blog/sprite-animation-frames)
- Jugadores informan de que algunos ataques de armas tienen fotogramas no cancelables (ni rodar, ni saltar, ni parar con escudo). Dato de usuarios, no del estudio. — [Steam](https://steamcommunity.com/app/588650/discussions/0/1700542332315457762/)

**Hades**
- Se enviaron **942.489 fotogramas de animación de personajes y enemigos** y **32.494 fotogramas de animación de efectos**. — [MCV/Develop: Behind the art of Hades](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/)
- El juego no usa 3D en tiempo real: los personajes (incluido Zagreus) se modelan y animan en 3D durante el desarrollo y se generan "miles y miles" de fotogramas renderizados desde muchos ángulos; los entornos son 2D pintados a mano. (Respuesta en un hilo de Steam atribuida a un desarrollador; atribución probable pero no confirmada.) — [Steam](https://steamcommunity.com/app/1145360/discussions/0/1738883810796606862)
- El animador usó captura de movimiento como base para buena parte de la animación. — [blog de Supergiant](https://www.supergiantgames.com/blog/2)
- Dash: "normalmente tienes unos pocos fotogramas de invencibilidad en mitad del dash"; con la bendición de Atenea se alarga por ambos lados. — [PC Gamer](https://www.pcgamer.com/hades-guide-tips-and-tricks)
- Wikis de fans: usar ataque, cast o especial en mitad del dash anula la inmunidad del resto del dash. (Fuente secundaria.) — [Fextralife: Combat](https://hades.wiki.fextralife.com/Combat)

**Enter the Gungeon**
- La voltereta (dodge roll) hace al jugador invulnerable temporalmente. — [Wikipedia](https://en.wikipedia.org/wiki/Enter_the_Gungeon)
- La invulnerabilidad cubre aproximadamente **tres cuartos** de la voltereta, no toda (comentario de un jugador); los últimos fotogramas dejan al personaje vulnerable. — [Steam](https://steamcommunity.com/app/311690/discussions/0/368542585858479737); [Fiction Horizon](https://fictionhorizon.com/best-dodge-rolls-in-gaming-yes-really/)
- Hay objetos que modifican el tiempo de inmunidad o la velocidad de la voltereta (Springheel Boots, Cloranthy Ring), lo que indica que animación e inmunidad son parámetros separados. — [Wiki de Enter the Gungeon](https://enterthegungeon.wiki.gg/wiki/Dodge_Roll_(Move))

**Hollow Knight**
- Shade Cloak: da invulnerabilidad frente a ataques enemigos pero no frente a peligros del entorno, y tiene un enfriamiento propio de 1,5 s según la wiki. — [Hollow Knight Wiki: Shade Cloak](https://hollowknight.wiki/w/Shade_Cloak); una guía de terceros da 0,6 s y ~0,4 s de invencibilidad durante el dash, cifras que **contradicen** a la wiki y no son fiables — [rogueranker](https://rogueranker.com/shade-cloak-hollow-knight/)
- Desolate Dive: revisiones de la wiki dan invencibilidad de 0,4 s durante y tras el lanzamiento, y otra revisión habla de 0,75 s tras tocar suelo; las dos cifras conviven en el historial. — [revisión A](https://hollowknight.wiki/w/Special:MobileDiff/195426); [revisión B](https://hollowknight.wiki/w/Special:MobileDiff/195415)

**Slay the Spire / Darkest Dungeon / Cult of the Lamb**
- Slay the Spire: animaciones hechas en Spine, reproducidas a 30 fps (DragonBones, alternativa gratuita, usa 24 fps por defecto). — [BaseMod wiki](https://github-wiki-see.page/m/daviscook477/BaseMod/wiki/Custom-Character-Animations)
- Darkest Dungeon: animaciones en Spine (versión antigua, exportación 2.1.27 según modders); ataques como sprites estáticos. — [foro de Spine](https://ar.esotericsoftware.com/forum/d/8939-darkest-dungeon-modding); [guía oficial de modding](https://steamcommunity.com/sharedfiles/filedetails/?id=819597757)
- Cult of the Lamb: aspecto 2.5D (sprites 2D en un mundo 3D en Unity); el responsable de arte dice que cambiaría el "rig" de animación del Cordero porque aprendió mucho del software de animación después de montar ese esqueleto. — [Unity blog](https://unity.com/blog/games/recipe-behind-smash-hit-cult-of-the-lamb); [Inverse](https://inverse.com/gaming/cult-of-the-lamb-concept-art-interview-massive-monster/amp)

**Hit stop (congelación al golpear)**
- Recomendaciones de tutoriales (autoridad baja, cifras distintas entre sí): congelar 60–120 ms; o 4–8 f para un espadazo, congelando **tanto al atacante como al objetivo**; usarlo solo en golpes importantes. — [dev.to](https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh); [freegamesprites](https://freegamesprites.com/es/news/game-feel-2d-combat-juice-tricks); [foro de Godot](https://forum.godotengine.org/t/game-feel-effects-that-stack-without-fighting-your-code-trauma-shake-real-time-hit-stop-and-apply-the-difference/146379)

### Inferences
Tabla orientativa. **[REGLA PRÁCTICA]** en todas las celdas salvo donde se indica la fuente arriba. Son puntos de partida para ajustar probando, no estándares.

| Animación | Pixel art (pocos f, ~8–12 fps) | Dibujado a mano (~12–24 fps) | Esqueletal 30 fps | Bucle |
|---|---|---|---|---|
| Idle (respiración) | 2–6 f | 8–24 f | 1–2 s (30–60 f) | Sí |
| Fidget (variante de idle) | 4–12 f | 12–36 f | 1,5–3 s | No, vuelve a idle |
| Walk | 4–8 f (fuentes: 2, 4 y 6) | 8–12 f | 0,6–1 s por ciclo | Sí |
| Run | 6–8 f (fuente: 8) | 8–12 f | 0,4–0,7 s por ciclo | Sí |
| Dash / roll | 3–8 f | 6–12 f | 0,25–0,6 s | No |
| Ataque ligero | 3–6 f (fuente: 3) | 6–12 f | 0,2–0,5 s en total | No |
| Ataque pesado / cargado | 6–12 f + loop de carga | 12–24 f | 0,6–1,2 s | Solo el tramo de carga |
| Cast | 4–10 f | 10–20 f | 0,4–1 s | Solo el tramo de canalizar |
| Hurt / flinch | 1–4 f (fuente: 6 en un pack) | 3–6 f | 0,15–0,4 s | No |
| Death | 5–12 f (fuentes: 5 y 8) | 12–30 f | 0,6–1,5 s | No (queda en la pose final) |
| Spawn / intro | 4–10 f | 10–24 f | 0,5–1,5 s | No |
| Telegraph enemigo | 2–6 f sostenidos | 6–12 f | 0,3–1 s (jefes: 1–2 s) | A veces loop corto |

- **Reparto dentro de un ataque** [REGLA PRÁCTICA]: en el jugador, anticipación muy corta (la respuesta al botón manda), contacto de 1–3 f y recuperación que se puede cancelar; en el enemigo es al revés: anticipación larga y legible, recuperación larga como ventana de castigo. Es coherente con las tres fases y la caja activa de 2–4 f citadas.
- **Voltereta/dash** [REGLA PRÁCTICA, apoyada por los datos de Gungeon y Hades]: la invulnerabilidad no cubre toda la animación; suele empezar casi al principio y terminar antes del final, dejando un tramo de recuperación vulnerable. Conviene tratar "duración de la animación", "duración de la inmunidad" y "distancia" como tres números independientes.
- La lección de Dead Cells sirve para cualquier estilo: primero las poses clave con el ritmo correcto y muy pocos fotogramas; los intermedios y los efectos se añaden después.
- La escala de Hades (casi un millón de fotogramas) solo es viable porque se renderiza desde 3D; a mano no es un objetivo realista para una persona.

### Gaps
- **Sin fuentes fiables** sobre fotogramas o duración de animaciones en Archero, Vampire Survivors, Brotato y Soul Knight: las búsquedas no devolvieron nada técnico. No se dan cifras de estos juegos.
- No encontré la frecuencia de fotogramas de las animaciones de Hades ni el número exacto de ángulos renderizados por personaje.
- No encontré cifras exactas de i-frames (en fotogramas o segundos) de la voltereta de Enter the Gungeon, del dash de Hades ni del dash básico de Hollow Knight, ni la invulnerabilidad tras recibir daño en Hollow Knight, ni la duración de un golpe de aguijón.
- No hay datos oficiales de fotogramas por fase (anticipación/golpe/recuperación) de armas de Dead Cells.
- No encontré duración de animaciones de muerte en ninguno de los juegos pedidos.
- No se pudo confirmar con una fuente que Cult of the Lamb use Spine (se menciona "software de animación" y "esqueleto", sin nombrar la herramienta).

---

## 3. Direcciones y puntos de vista: cómo multiplican el trabajo y trucos para reducirlo

### Takeaway
El punto de vista es el mayor multiplicador de trabajo: vista lateral = 1 dirección volteada; cenital de 4 direcciones = 3 dibujadas; 8 direcciones = al menos 5 dibujadas; y la isométrica rica en ángulos (Hades) solo es practicable renderizando desde 3D. Los combatientes de frente (Slay the Spire, Darkest Dungeon) necesitan una sola dirección.

### Cited Findings
- Un personaje en 8 direcciones requiere **al menos 5 juegos de sprites**: 3 para las direcciones cardinales (la lateral se voltea) más 2 para las diagonales. — [cxong: How many sprites do different perspectives need](https://cxong.github.io/2022/03/how-many-sprites-do-different-perspectives-need)
- Si el movimiento se limita a las cuatro diagonales (isométrico), bastan los juegos de frente y de espaldas, y los otros dos se obtienen por espejo. — [misma fuente](https://cxong.github.io/2022/03/how-many-sprites-do-different-perspectives-need)
- Los sprites renderizados desde 3D permiten añadir un número arbitrario de ángulos. — [misma fuente](https://cxong.github.io/2022/03/how-many-sprites-do-different-perspectives-need)
- Dibujar 5 y voltear el resto "funciona, técnicamente", pero asume personajes simétricos: los detalles asimétricos (espada y escudo que cambian de mano, como en Zelda) y la iluminación pre-renderizada quedan mal al voltear; ahorra bastante memoria de texturas y es aceptable en unidades pequeñas. — [gamedev.net](https://gamedev.net/forums/topic/653517-need-algorith-to-rotate-isometric-image-sprite-33/5135854/)
- Para un personaje cenital hacen falta como mínimo 4 direcciones; en proyección cenital pura, una sola orientación (mirando abajo) puede servir para todas rotándola. — [Slynyrd, Pixelblog 22](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites)
- Hades: fotogramas renderizados desde 3D "desde muchos ángulos distintos". — [Steam](https://steamcommunity.com/app/1145360/discussions/0/1738883810796606862)
- Dead Cells: vista lateral con modelos 3D renderizados a pixel art, lo que permite retocar animaciones sin redibujar. — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- Enter the Gungeon: los sprites se guardan en colecciones (tk2dSpriteCollectionData) y un objeto puede tomar el sprite del arma actual del jugador, lo que apunta a que el arma es un sprite independiente del cuerpo. — [guía de modding de ETG](https://mtgmodders.gitbook.io/etg-modding-guide/sprites)
- Desarrolladores independientes describen la técnica general: el arma es un objeto aparte, anclado al personaje y rotado hacia el cursor, reutilizando el mismo ciclo de caminar. — [itch.io, comentario de desarrollador](https://itch.io/post/9484238)
- Spine: se pueden aplicar varias animaciones a la vez en pistas distintas, y las pistas altas sobrescriben a las bajas (base técnica para separar piernas y torso). — [Spine: Applying Animations](https://eu.esotericsoftware.com/spine-applying-animations)
- Unity: cada capa del Animator tiene una máscara que limita a qué partes del cuerpo afecta. — [Unity Manual: Animation Layers](https://docs.unity3d.com/Manual/AnimationLayers.html)

### Inferences
**Coste relativo** [REGLA PRÁCTICA; el recuento de direcciones dibujadas sí tiene fuente]:

| Punto de vista | Direcciones dibujadas | Multiplicador de trabajo | Ejemplos del encargo |
|---|---|---|---|
| Frontal fijo (combatiente) | 1 | ×1 | Slay the Spire, Darkest Dungeon, juegos idle tipo AFK |
| Lateral con volteo | 1 | ×1 | Dead Cells, Hollow Knight |
| Cenital / survivor con volteo izquierda-derecha | 1 | ×1 | convención muy usada en survivor-likes |
| Cenital 4 direcciones | 3 (abajo, arriba, lado) | ×3 | — |
| Cenital 8 direcciones | 5 | ×5 | — |
| Isométrica con muchos ángulos | muchos | solo viable con 3D → 2D | Hades |

- Total aproximado de fotogramas = nº de animaciones × fotogramas por animación × direcciones dibujadas. Con 10 animaciones de 6 f: 60 fotogramas en lateral, 180 en 4 direcciones, 300 en 8.
- **Trucos para reducir** [REGLA PRÁCTICA, apoyados parcialmente por las fuentes]: (1) voltear en vez de dibujar; (2) diseñar personajes simétricos para que el volteo no se note; (3) separar arma/brazo como sprite que rota hacia el objetivo, de modo que el cuerpo solo necesite idle y walk; (4) capas tronco/piernas (pistas de Spine, máscaras de Unity) para combinar "caminar" con "disparar" sin dibujar la combinación; (5) animar solo de frente y que la muerte, el spawn y la victoria tengan una única dirección; (6) esqueletal o 3D → 2D cuando hay muchas direcciones o muchas skins; (7) aplastar/estirar y balancear por código en lugar de dibujar un idle.
- El esqueletal (Spine) abarata las variantes (skins, armas) pero no las direcciones: cada ángulo nuevo suele necesitar su propio esqueleto y dibujos.

### Gaps
- No encontré una fuente del estudio (Dodge Roll) que confirme cómo están separados cuerpo, manos y arma en Enter the Gungeon; lo citado es una guía de modding y la conclusión es una inferencia.
- No hay cifra del número de direcciones/ángulos de Hades.
- Sin fuentes sobre cuántas direcciones usan Archero, Soul Knight, Vampire Survivors o Brotato.

---

## 4. Máquinas de estados, capas, eventos, mezclas, movimiento por animación y ventanas de cancelación

### Takeaway
Todos los motores resuelven lo mismo con piezas equivalentes: estados y transiciones con condiciones (Unity Animator, Godot AnimationTree), capas o pistas que se superponen (capas con máscara en Unity, pistas en Spine), mezclas cronometradas entre animaciones, y eventos colocados en la línea de tiempo que avisan al código (eventos de Spine, notifies de Unreal). La regla de oro que se desprende de Dead Cells es que el instante del daño lo decide el juego ("hit frame"), no el dibujo.

### Cited Findings
**Spine (esqueletal 2D)**
- AnimationState se encarga de aplicar animaciones en el tiempo, **encolar** animaciones para después, **mezclar (crossfade)** entre animaciones y **aplicar varias a la vez (capas)**. — [Spine: Applying Animations](https://eu.esotericsoftware.com/spine-applying-animations)
- Las pistas empiezan en el índice 0 y se aplican de menor a mayor; las pistas altas sobrescriben a las bajas. — [misma fuente](https://eu.esotericsoftware.com/spine-applying-animations)
- Las duraciones de mezcla se definen en AnimationStateData por pareja de animaciones, con una duración por defecto si no hay valor para la pareja. — [misma fuente](https://eu.esotericsoftware.com/spine-applying-animations)
- Para desvanecer una pista se usa una "animación vacía" con duración de mezcla (setEmptyAnimation / addEmptyAnimation). — [misma fuente](https://eu.esotericsoftware.com/spine-applying-animations)
- Se registran oyentes en el AnimationState (todos los eventos) o en un TrackEntry concreto; los eventos se encolan durante update/apply y se entregan justo antes de que el método termine. — [misma fuente](https://eu.esotericsoftware.com/spine-applying-animations)
- Llamada típica: `state.setAnimation(0, 'nombre', true)` pone una animación en bucle en la pista 0. — [documentación de Galacean sobre Spine](https://galacean.antgroup.com/engine/en/docs/graphics/2D/spine/add-and-use/)

**Unity (Animator / Mecanim)**
- Con "Has Exit Time" activado, las condiciones de la transición solo se comprueban tras el tiempo de salida del estado; el tiempo de salida está normalizado (0,75 = 75 % del clip). — [Unity Manual: Transitions](https://docs.unity3d.com/Manual/class-Transition.html)
- Una transición puede ser interrumpida por transiciones del estado actual o del siguiente, con prioridad según "Interruption Source". — [Unity Manual (versión antigua)](https://docs.unity3d.com/520/Documentation/Manual/class-Transition.html)
- Cada capa tiene máscara y modo de mezcla: **Override** sustituye a las capas anteriores; **Additive** suma su animación encima. — [Unity Manual: Animation Layers](https://docs.unity3d.com/Manual/AnimationLayers.html)
- Una animación aditiva se guarda como diferencia (delta) respecto a una pose de referencia. — [Unity Learn](https://learn.unity.com/tutorial/3-7-creating-and-configuring-animator-layers.md?language=en)

**Godot (AnimationTree)**
- El nodo **OneShot** reproduce una animación hija una vez y vuelve; permite tiempos de fundido de entrada y salida y filtros; se dispara con `parameters/OneShot/request` (fire/abort). — [Godot Docs: Using AnimationTree](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html)
- **Blend2/Blend3** mezclan entradas con un valor y admiten filtros para elegir qué pistas se mezclan. — [misma fuente](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html)
- **StateMachine**: grafo de nodos donde cada nodo es un estado y se alterna entre ellos con transiciones. — [misma fuente](https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html)

**Unreal**
- Los **Notifies** son eventos ligados a un instante de la animación; los **Notify States** cubren un intervalo y dan tres eventos: inicio, actualización y fin. — [Unreal Docs: Animation Notifies](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine)
- Existe un Notify State para definir una ventana de "motion warping" y otro para desactivar el root motion. — [API: MotionWarping](https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/MotionWarping/UAnimNotifyState_MotionWarping?lang=en-US); [API: DisableRootMotion](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UAnimNotifyState_DisableRootMoti-)
- En foros se reportan notifies de final de montaje que no saltan con root motion; se recomienda usar "Branching Points" o disparar el evento unos fotogramas antes. (Foro, no documentación oficial.) — [Unreal forums](https://forums.unrealengine.com/t/animmontage-notification-event-with-root-motion-bug/282228)

**Cajas de golpe, cancelación y prioridad**
- La caja de golpe de un ataque enemigo está activa solo 2–4 fotogramas (Dark Souls 3). — [Game Developer](https://www.gamedeveloper.com/game-platforms/anatomy-of-an-enemy-attack-in-dark-souls-3)
- Dead Cells separa el "Hit Frame" de la animación; el "Stagger" lo retrasa y puede desincronizarlo del dibujo. — [Dead Cells Wiki](https://deadcells.wiki.gg/wiki/Mechanics)
- Dead Cells: hay fotogramas de ataque no cancelables por voltereta, salto o parada (informe de jugadores). — [Steam](https://steamcommunity.com/app/588650/discussions/0/1700542332315457762/)
- En juegos de lucha, algunos movimientos se cancelan para saltarse la recuperación. — [Dustloop](https://www.dustloop.com/w/Template:FrameDataGlossary-BBTag)
- Hades: atacar en mitad del dash anula la inmunidad restante (wiki de fans), ejemplo de regla de cancelación con coste. — [Fextralife](https://hades.wiki.fextralife.com/Combat)
- Hit stop: si se cronometra con "delta" mientras el tiempo está a escala 0, nunca termina; hay que medir con tiempo real. — [dev.to](https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh)

### Inferences
Todo **[REGLA PRÁCTICA]**, construido sobre los conceptos citados.

- **Estados típicos del jugador**: Spawn → Idle ⇄ Move → Dash → Attack(1,2,3) → Cast/Special → Hurt → Stun → Dead (→ Revive). Del enemigo: Spawn → Idle/Chase → Telegraph → Attack → Recover → (Hurt/Stagger) → Dead.
- **Prioridades de interrupción (de mayor a menor)**: Death > Stun/Knockback > Hurt > Dash > Special/Cast > Attack > Move > Idle. Un estado solo puede ser interrumpido por otro de prioridad mayor, salvo dentro de una "ventana de cancelación".
- **Ventanas dentro de un ataque** (marcadas como eventos o intervalos en la línea de tiempo): `inicio` → `hitbox_on` → `hitbox_off` → `combo_window_open` (si se pulsa atacar, se encadena el siguiente golpe) → `cancel_window_open` (se permite dash o moverse) → `fin`. Guardar la pulsación un momento ("input buffer") evita que el combo falle por pulsar un poco antes.
- **Eventos habituales**: `hitbox_on/off`, `spawn_projectile`, `footstep`, `play_sfx`, `spawn_vfx`, `camera_shake`, `iframes_on/off`, `can_cancel`, `anim_end`. Con spritesheets sin sistema de eventos, lo equivalente es "al llegar al fotograma N, hacer X" (en Phaser, por ejemplo, reaccionando al cambio de fotograma de la animación).
- **Tiempos de mezcla en esqueletal**: 0,05–0,2 s entre locomociones; 0 o casi 0 al entrar en un ataque o en hurt (para que responda al instante); algo más largos al volver a idle. En sprites dibujados no hay mezcla: se corta, y por eso importan las poses de transición.
- **Capas**: base = locomoción (pista 0); encima = tronco superior (disparar, lanzar) con máscara u override; encima = reacción de golpe aditiva o de corta duración; arriba = cara/parpadeo. Es exactamente lo que permiten las pistas de Spine y las capas Override/Additive de Unity.
- **Root motion vs. movimiento por código**: en 2D de acción, survivor y roguelites casi siempre mueve el código (velocidad constante o curvas) y la animación es solo visual; así dash, empuje y retroceso se ajustan con números. El root motion (la animación mueve al personaje) es más propio de 3D realista. Si los pies "patinan", se ajusta la velocidad de reproducción del ciclo a la velocidad de movimiento.
- **Hitbox ligada a fotogramas pero decidida por la lógica**: como en Dead Cells, conviene que la simulación decida cuándo hay daño y la animación se sincronice con ese instante, no al revés. Encaja con arquitecturas donde la lógica es determinista y la presentación solo anima los eventos que recibe.

### Gaps
- No obtuve en esta sesión la documentación de eventos de animación de Unity ni la de pistas "Call Method" de Godot (existen, pero sin extracto verificado no las cito como hecho).
- No pude extraer de la guía de Spine los detalles de la lista de eventos de TrackEntry (start, interrupt, end, complete, dispose, event), del parámetro alpha de pista ni de la mezcla aditiva; conviene leer la página directamente.
- No encontré fuentes de estudios sobre la máquina de estados concreta de ninguno de los juegos pedidos, ni cifras de ventanas de cancelación o de "input buffer".

---

## 5. VFX y animación que no es de personaje (estelas, impactos, proyectiles, números de daño, estados, botín, interfaz, entorno)

### Takeaway
En estos juegos los efectos cargan con buena parte de la sensación de golpe: Dead Cells lo dice expresamente y Hades envió más de 32.000 fotogramas solo de efectos. La guía de Riot ordena el efecto por claridad de juego y por tiempo; el esquema de tres etapas (anticipación → clímax → disipación rápida) aparece en resúmenes de terceros y en un artículo sobre otro juego, no pude comprobar la redacción exacta del PDF de Riot.

### Cited Findings
- Dead Cells: los ataques son pose a pose y **los VFX aportan la sensación de movimiento, impacto y fuerza**. — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- Hades: 32.494 fotogramas de animación de efectos enviados; hay efectos animados en 3D que en el motor son, técnicamente, animaciones 2D. — [MCV/Develop](https://mcvuk.com/business-news/behind-the-art-of-hades-we-value-artistic-integrity-and-excellence-in-artistic-craft-at-supergiant-however-were-first-and-foremost-a-game-design-lead-team/); [Steam](https://steamcommunity.com/app/1145360/discussions/0/1738883810796606862)
- Existe un artículo de 80.lv sobre los efectos de Hades (solo vi el título; no pude leerlo). — [80.lv: A behind-the-scenes look at the effects in Hades](https://80.lv/articles/a-behind-the-scenes-look-at-the-effects-in-hades)
- Guía de estilo de VFX de League of Legends (Riot, octubre de 2017): cuatro objetivos (claridad, menos ruido visual, tema del campeón, deleite) y cinco áreas: **jugabilidad, valor (claro/oscuro), color, forma y tiempo**. — [Riot/Nexus: Dev: League's VFX Style Guide](https://nexus.leagueoflegends.com/en-us/2017/10/dev-leagues-vfx-style-guide/); [PDF](https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf)
- Resumen de VFX Apprentice de esa guía: evitar curvas de tiempo lineales; vida del efecto en tres etapas muy comprimidas, con una ventana de anticipación/lanzamiento que avisa al rival y una disipación en la que las partículas se apagan limpiamente. (Fuente secundaria.) — [VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)
- Artículo sobre Spellsouls: etapa de anticipación o aparición, **clímax** y **disipación**, que no debe seguir visible mucho tiempo porque el efecto ya terminó y no se quiere distraer al jugador. — [80.lv: VFX staples: shape, color and motion](https://80.lv/articles/vfx-staples-shape-color-and-motion/)
- Serie "Anatomy of a League of Legends missile" en RealtimeVFX, sobre qué comunica un proyectil. (Solo título visto.) — [RealtimeVFX](https://realtimevfx.com/t/anatomy-of-a-league-of-legends-missile-part-2-what-are-we-communicating-with-our-vfx/13062)
- Darkest Dungeon guarda los efectos de las habilidades en una carpeta "fx" separada de la animación del personaje. — [guía oficial de modding](https://steamcommunity.com/sharedfiles/filedetails/?id=819597757)
- Sacudida de pantalla: cifras de un artículo de baja autoridad, sin fuente primaria: ligera = 1–2 px durante ~100 ms; fuerte = 4–8 px durante ~250 ms. — [freegamesprites](https://freegamesprites.com/es/news/game-feel-2d-combat-juice-tricks)
- Elevar al cuadrado el valor de "trauma" hace que los golpes leves apenas muevan la cámara y los grandes la sacudan. — [dev.to](https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh)
- Charla de referencia sobre "juice": "The Art of Screenshake", de Jan Willem Nijman (Vlambeer); no encontré su lista completa de trucos. — [infovore.org](https://infovore.org/tag/feel/)

### Inferences
Catálogo **[REGLA PRÁCTICA]** de efectos, con estructura y duraciones orientativas (no hay fuente para las cifras):

| Efecto | Estructura | Bucle | Orientativo |
|---|---|---|---|
| Estela de tajo (slash) | aparece casi completa → se adelgaza y desaparece | No | 3–6 f; 0,1–0,25 s |
| Fogonazo de disparo | 1–3 f muy brillantes | No | 0,03–0,1 s |
| Proyectil | nace (1–3 f) → vuelo en bucle (2–6 f o un sprite que gira) → impacto | Solo el vuelo | — |
| Chispa/impacto | destello → fragmentos que se abren → se apagan | No | 3–8 f; 0,1–0,3 s |
| Destello de golpe en el personaje | sprite en blanco | No | 1–3 f |
| Número de daño | salta con escala grande → sube → se desvanece (tween, no fotogramas) | No | 0,5–1 s |
| Estado (quemado, veneno, hielo) | aura o partículas sobre el personaje + tinte + icono | Sí | bucle de 4–8 f o 0,5–1 s |
| Aviso de ataque en el suelo (telegraph) | zona que se rellena o parpadea | Hasta el golpe | lo que dure la anticipación |
| Botín que salta | arco con rebote → reposo con brillo en bucle → atracción hacia el jugador → destello al recoger | Solo el brillo | salto 0,3–0,6 s |
| Subir de nivel | columna de luz o anillo + texto | No | 0,5–1,2 s |
| Aparición/muerte de enemigo | humo, círculo o disolución | No | 0,2–0,6 s |
| Rompibles (vasijas, cajas) | 1 f intacto → 3–6 f rompiéndose + trozos por código | No | 0,2–0,4 s |
| Antorchas, agua, banderas | bucle ambiental | Sí | 3–8 f |
| Interfaz: robar carta, cofre de recompensa | tweens de posición/escala/rotación con rebote; el cofre suele ser sacudida → apertura → brillo | No | carta 0,15–0,3 s; cofre 0,6–1,5 s |

- **Tiempo de un efecto** [REGLA PRÁCTICA apoyada por las fuentes de 80.lv y VFX Apprentice]: anticipación corta que avisa, clímax brillante y muy breve que coincide con el instante del daño, disipación rápida. Nada de aparecer y desaparecer a ritmo uniforme.
- **Jerarquía visual** (derivada de los objetivos de claridad y menos ruido de Riot): lo que hace daño al jugador debe ser lo más contrastado de la pantalla; lo decorativo, más apagado. En un survivor con cientos de proyectiles esto es crítico.
- En estilos de pocos fotogramas, un ataque de 3 poses con una buena estela y un destello se percibe mejor que uno de 10 fotogramas sin efectos (lección directa de Dead Cells).

### Gaps
- No pude abrir el PDF de Riot: no confirmo su redacción exacta sobre tiempos ni si da porcentajes o duraciones.
- No pude leer el artículo de 80.lv sobre los efectos de Hades ni localizar una charla específica de VFX de Hades.
- No hay fuentes con fotogramas/duraciones de efectos concretos (estelas, impactos, números de daño, cofres) en ninguno de los juegos pedidos; la tabla es convención.
- No encontré el contenido detallado de "The Art of Screenshake".

---

## 6. Convenciones de card-battlers e idle/auto-battlers: qué es animación de personaje y qué es movimiento hecho por el motor

### Takeaway
En combatientes de frente, la animación de personaje es mínima (un idle en bucle con Spine, o poses estáticas por habilidad) y casi todo el "ataque" lo hace el motor: deslizar el personaje hacia el enemigo y volver, sacudir la pantalla, acercar la cámara y superponer efectos. Es el enfoque más barato con diferencia y está confirmado, al menos en lo esencial, para Slay the Spire y Darkest Dungeon.

### Cited Findings
- Slay the Spire: MegaCrit creó las animaciones en Spine; el juego las reproduce a 30 fps; el código de modding establece una animación "idle" para el personaje. — [BaseMod wiki](https://github-wiki-see.page/m/daviscook477/BaseMod/wiki/Custom-Character-Animations)
- Slay the Spire (original): usaba **sacudida de pantalla** para comunicar buena parte de la acción, y los personajes atacaban **deslizándose hacia sus enemigos**, algo que formaba parte de su encanto. (Atribuido por el buscador a PC Gamer; no pude confirmar en cuál de sus artículos aparece la frase.) — [PC Gamer](https://pcgamer.com/games/card-games/slay-the-spire-2-announced)
- Darkest Dungeon: la carpeta de cada monstruo contiene la animación de batalla **y sprites estáticos para sus ataques**; los efectos de habilidad van en una carpeta "fx" aparte. — [guía oficial de modding](https://steamcommunity.com/sharedfiles/filedetails/?id=819597757)
- Darkest Dungeon: hay archivos .atlas, .png y .skel **por cada movimiento**, según un modder. — [Steam](https://steamcommunity.com/app/262060/discussions/4/1727575977545379683)
- Darkest Dungeon: los héroes tienen sprites de idle, walk y combat hechos en Spine; las animaciones de ataque se hacen desde cero. — [Steam, DD Workshop](https://steamcommunity.com/groups/dd-workshop/discussions/0/135514800409348324/); [Steam](https://steamcommunity.com/app/262060/discussions/4/2906376154326528050/)
- Spine permite encolar animaciones y mezclarlas, que es lo que se usa para "reproducir golpe y volver a idle". — [Spine: Applying Animations](https://eu.esotericsoftware.com/spine-applying-animations)

### Inferences
Reparto **[REGLA PRÁCTICA]** (lo de Slay the Spire y Darkest Dungeon está respaldado arriba en lo básico; el resto es convención del género):

| Elemento | ¿Animación de personaje o motor? |
|---|---|
| Respiración en reposo | Personaje (idle en bucle, Spine) o, en lo más barato, tween de escala vertical |
| Embestida y vuelta al atacar | Motor: tween de posición (ir rápido, volver más lento) |
| Pose de ataque / pose de recibir | Personaje: una imagen o pose fija por habilidad (estilo Darkest Dungeon) |
| Recibir golpe | Motor: retroceso corto + destello blanco + sacudida; opcionalmente una animación "hit" corta |
| Congelación en el impacto | Motor: pausa breve de todo |
| Acercamiento y encuadre de cámara | Motor |
| Efecto del golpe (tajo, fuego, veneno) | Capa de VFX aparte, encima del personaje |
| Números de daño, iconos de estado, intención del enemigo | Interfaz con tweens |
| Muerte | Motor (desvanecer, hundirse, disolver) o animación corta |
| Cartas (robar, jugar, descartar) | Motor: tweens de posición, rotación y escala |

- **Mínimo viable para un combatiente de frente**: 1 idle (o un simple balanceo por código) + 1 pose de ataque + 1 pose de daño; todo lo demás con tweens. Es el camino más rápido para tener muchos personajes distintos.
- En juegos idle/auto-battler tipo AFK lo habitual es: idle, ataque básico, habilidad, definitiva (a veces con un corte de cámara o ilustración), daño, muerte y victoria, en una sola dirección con volteo para el bando contrario.
- Este enfoque encaja bien con un juego hecho con tweens y sprites por piezas (cuerpo, cara y complementos montados por código, con aplastar/estirar por muelle): el personaje parece vivo sin dibujar fotogramas.

### Gaps
- No encontré fuentes sobre el comportamiento de cámara (zoom) de Darkest Dungeon ni una entrevista de arte que explique la decisión de usar poses estáticas.
- No encontré fuentes técnicas sobre juegos idle/AFK (AFK Arena y similares): su lista de animaciones es convención sin respaldo aquí.
- No pude verificar qué nombres de animación exactos usa Slay the Spire aparte de "idle" (se suele citar también una animación de "hit", pero no la vi en un extracto verificado).
- La cita de PC Gamer sobre los personajes que "se deslizan" debe comprobarse en el artículo original antes de usarla textualmente.

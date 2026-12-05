# Animación pixel art fotograma a fotograma en roguelikes, roguelites y juegos de acción afines

> Nota de método (leer antes de usar las cifras). En esta sesión la red solo dejaba abrir GitHub (raw) y el buscador; las webs de estudios, Game Developer, Slynyrd, aseprite.org, wikis, etc. NO se pudieron abrir directamente. Por eso cada dato lleva una etiqueta de fiabilidad:
> - **[PRIMARIA-LEÍDA]** = leí el documento original (código de Celeste en GitHub, documentación de Aseprite en GitHub, los GIF-tutorial de saint11 en GitHub, código de Phaser).
> - **[BUSCADOR]** = el dato viene del resumen/fragmento que devolvió el buscador sobre esa URL; la URL es la fuente, pero no pude abrir la página para comprobar la cita literal. Conviene reverificar antes de publicar cifras.
> - **[FAN]** = medida o afirmación de comunidad (foros, guías de mods), no del desarrollador.
> No se ha inventado ningún número de fotogramas. Donde no hay cifra verificada, está en "Gaps".

## 1. Casos de estudio (tamaños, fotogramas, quién animó, desgloses publicados)

### Takeaway
Los datos duros y verificables por desarrollador son escasos: lo mejor documentado es Celeste (código publicado con los valores exactos de squash/stretch), Shovel Knight (reglas de 4-5 colores por sprite), Dead Cells (pipeline 3D→píxel) y Nuclear Throne/Gungeon vía guías de mods. El patrón común es: personaje pequeño (del orden de 16-32 px de alto), pocas animaciones cortas (idle 2-4, andar/correr 4-8), y mucho "jugo" añadido por código (escala, destellos, sacudidas) en lugar de más dibujos.

### Cited Findings

**Celeste (Maddy Thorson / Noel Berry; pixel art de Pedro Medeiros "saint11")**
- [PRIMARIA-LEÍDA] El equipo publicó parte del código "as a learning resource"; la licencia MIT cubre solo ese código, no los assets. — [README repo NoelFB/Celeste](https://github.com/NoelFB/Celeste)
- [PRIMARIA-LEÍDA] El squash & stretch de Madeline NO se dibuja: se hace escalando el sprite por código. Valores exactos en `Player.cs`: al saltar `Sprite.Scale = new Vector2(.6f, 1.4f)` (60 % de ancho, 140 % de alto); salto de pared/superimpulso `(.5f, 1.5f)`; al aterrizar se interpola hasta `(1.6, 0.4)` según la velocidad de caída (`squish = Min(Speed.Y / FastMaxFall, 1)`); al agacharse/dash contra suelo `(1.4f, .6f)` y `(1.5f, .5f)`; al cambiar de lado agachada `(0.8f, 1.2f)`. — [Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)
- [PRIMARIA-LEÍDA] La escala vuelve sola a 1 cada fotograma: `Sprite.Scale.X = Calc.Approach(Sprite.Scale.X, 1f, 1.75f * Engine.DeltaTime)` (y lo mismo en Y), es decir, a 1,75 unidades de escala por segundo. — [Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)
- [PRIMARIA-LEÍDA] Los sonidos de pisada se disparan en los fotogramas 0 y 6 de las animaciones `RunFast`, `RunSlow`, `RunCarry` y `Walk` (y solo en el 6 de `RunStumble`). — [Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)
- [PRIMARIA-LEÍDA] El pelo es un objeto aparte del sprite del cuerpo (`Sprite.HairCount`, clase `PlayerHair`), no está dibujado en cada fotograma. — [Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)
- [BUSCADOR] Principio de Medeiros para sprites diminutos: cambian más los colores de píxeles existentes que la silueta; un idle de 2 fotogramas debe mantener la masa. — [itch.io: Pixel art tips by Celeste's designer](https://itch.io/jam/heartjam/topic/208072/pixel-art-tips-by-celestes-designer)

**Shovel Knight (Yacht Club Games; pixel art dirigido por Nick Wozniak) — disciplina de pocos colores/pocos fotogramas**
- [BUSCADOR] Trataron casi todos los sprites "como Mega Man": 4-5 colores por sprite además de la transparencia; en NES real un sprite tenía 4 (3 + transparencia). — [Yacht Club: Breaking the NES](https://www.yachtclubgames.com/blog/breaking-the-nes/); [copia en Game Developer](https://www.gamedeveloper.com/design/breaking-the-nes-for-shovel-knight)
- [BUSCADOR] Un diseño de King Knight con solo 5 colores se descartó por tener demasiado detalle ("casi parecía un sprite de 16 bits") y porque "un sprite demasiado detallado también es muy difícil de animar". — [Breaking the NES](https://www.gamedeveloper.com/design/breaking-the-nes-for-shovel-knight)
- [BUSCADOR] Paleta: la de NES más unos pocos colores extra. Las fuentes discrepan: "4 más" según el blog/Lospec (59 colores en la lista de Lospec) y "5" según una cita de Wozniak. — [Lospec: Shovel Knight NES palette](https://lospec.com/palette-list/shovel-knight-nes); [Breaking the NES](https://www.yachtclubgames.com/blog/breaking-the-nes/)
- [BUSCADOR] Los idles "generalmente son todos de 2 fotogramas, sin animaciones extra" (post sobre cómo se crea un sprite de personaje/NPC). — [Yacht Club: Creating a Shovel Knight character sprite](https://old.yachtclubgames.com/2020/03/creating-a-shovel-knight-character-sprite)
- [BUSCADOR] Rompieron a propósito límites de NES: sin parpadeo de sprites, sprites mucho más grandes, más colores simultáneos; los cambios de paleta se hacen con un shader (textura indexada + textura de paleta). — [Breaking the NES](https://www.yachtclubgames.com/blog/breaking-the-nes/); [Engadget](https://www.engadget.com/2014/06/27/why-shovel-knight-couldnt-run-on-a-real-nes/)

**Nuclear Throne (Vlambeer; arte de Paul Veer, que ya animó Super Crate Box)**
- [BUSCADOR] Paul Veer, animador de Super Crate Box, volvió para hacer arte en Nuclear Throne. — [Wikipedia: Nuclear Throne](https://en.wikipedia.org/wiki/Nuclear_Throne)
- [FAN] Cada personaje jugable usa solo cuatro animaciones de cuerpo con nombre fijo: `sprMutantIDIdle`, `sprMutantIDWalk`, `sprMutantIDHurt`, `sprMutantIDDead`. — [Guía de mods en Steam (Update 19)](https://steamcommunity.com/sharedfiles/filedetails/?id=501748313)
- [FAN] En Nuclear Throne Together el número de fotogramas va en el nombre del archivo; el ejemplo de personaje a medida usa `Idle[4]`, `Walk[6]`, `Hurt[3]` (4 de reposo, 6 de andar, 3 de daño). Es un ejemplo de mod, pero la FAQ dice que los gráficos modificados deben tener "el tamaño y número de fotogramas exactos de los originales". — [NTT Custom graphics FAQ](https://itch.io/t/33311/custom-graphics-faq)
- [FAN] Todos los sprites del juego caben en 6 hojas en la carpeta `tex`. — [In-Depth Nuclear Throne Guide: Spriting](https://idntg.com/editing/sprites)

**Enter the Gungeon (Dodge Roll; arte de Joe Harty)**
- [BUSCADOR] Joe Harty es el artista del juego; la entrevista de Gameranx habla de "más de 200.000 sprites" dibujados a mano (cifra dicha por el entrevistador, no auditada). — [Gameranx: entrevista a Dave Crooks](https://gameranx.com/features/id/48447/article/enter-the-gungeon-interview-with-dodge-rolls-dave-crooks-the-past-present-and-future/)
- [FAN] Regla de la guía de mods: mantener los sprites por debajo de un cuadrado de 30 × 30 px; el juego añade él solo el contorno negro a los sprites con un script de detección automática. — [MTG modding guide: Important sprite creation information](https://mtgmodders.gitbook.io/etg-modding-guide/all-things-spriting/important-sprite-creation-information.)
- [FAN, sin fuente] Un mensaje de foro da 22 × 28 px para el personaje. No confirmado. — [Steam discussion](https://steamcommunity.com/app/311690/discussions/0/357287935557437970)
- [FAN] Los sprites se pueden extraer por carpetas u hojas completas (colecciones tk2d, una hoja por personaje, p. ej. `Robot.png`). — [Mod the Gungeon: Reskinning](https://modthegungeon.eu/tutorials/reskins)

**The Binding of Isaac → Rebirth (Edmund McMillen; Rebirth desarrollado por Nicalis)**
- [BUSCADOR] El paso de vectorial Flash a píxel fue decisión de diseño y de comunidad: McMillen decía en 2012 que el arte original estaba "cansado" y quería un lavado de cara de 16 bits; se votó y se eligió un estilo tipo 16 bits/Game Boy Advance. — [Wiki: Rebirth (Pre-Release)](https://bindingofisaac.fandom.com/wiki/Rebirth_(Pre-Release)); [Wiki: Rebirth](https://bindingofisaac.fandom.com/wiki/The_Binding_of_Isaac:_Rebirth)
- [FAN] Rebirth no usa hojas de fotogramas completos sino animación por capas en archivos `.anm2`: capas de tipo Spritesheet, Null, Root y Triggers; cada capa usa una sola hoja a la vez. Los "trajes" (costumes) son capas extra de sprites sobre Isaac, y cada animación del traje corresponde a una del `.anm2` del jugador. — [Isaac Blueprints: Animation editor](https://isaacblueprints.com/tutorials/basics/animation_editor/); [Isaac Blueprints: Costumes](https://isaacblueprints.com/tutorials/crash_course/costumes/)
- [FAN] Los sprites de objetos son "casi todos" de 32 × 32 px. — [Steam discussion](https://steamcommunity.com/app/250900/discussions/0/133258593407685957/)

**Hyper Light Drifter (Heart Machine; Alx Preston)**
- [BUSCADOR] Resolución interna 480 × 270 (270p a 16:9). — [Game Developer: Pixel Art Tutorial, Part 1](https://www.gamedeveloper.com/art/pixel-art-tutorial-part-1-basics-tools)
- [FAN] Preston lo describió como "480p, muy a propósito", lo que causó confusión; en el hilo se aclara que la resolución interna es 270p. — [NeoGAF](https://www.neogaf.com/threads/hyper-light-drifter-dev-alex-preston-our-game-is-480p-and-very-intentionally-so.933838/page-3)
- [FAN, poco fiable] Una web de contenido dice que el sprite del Drifter es de 32 × 32. No verificado. — [sprixen](https://sprixen.com/blog/pixel-art-sizes-guide)

**Vampire Survivors (poncle / Luca Galante)**
- [BUSCADOR] El arte partió de un pack de sprites comprado, claramente inspirado en Castlevania, que Galante usaba en todos sus proyectos. — [NME](https://www.nme.com/features/gaming-features/vampire-survivors-creator-luca-galante-talks-quitting-his-job-to-fulfil-his-promise-3153107); [GamesRadar](https://www.gamesradar.com/games/action/vampire-survivors-kicked-off-a-game-development-gold-rush-but-has-a-legitimately-new-genre-emerged-between-the-cash-ins/)
- [BUSCADOR] El aspecto "tosco" fue en parte accidente: los sprites "no se estaban renderizando al tamaño correcto" y a Galante le gustó. — [Game Developer](https://www.gamedeveloper.com/design/vampire-survivors-development-sounds-like-an-open-source-fueled-fever-dream)
- [BUSCADOR] El equipo cambió bastante animaciones y efectos respecto al pack; parte del arte polémico se sustituyó después. — [GamesRadar](https://www.gamesradar.com/games/action/vampire-survivors-kicked-off-a-game-development-gold-rush-but-has-a-legitimately-new-genre-emerged-between-the-cash-ins/); [Inverse](https://www.inverse.com/gaming/vampire-survivors-castlevania-nintendo-switch-stealing-claims-dlc)

**Crypt of the NecroDancer (Brace Yourself Games; pixel art y animación de Ted Martens)**
- [BUSCADOR] Ted Martens dibuja y anima los sprites de baja resolución (personaje, enemigos, entorno, objetos); todas las criaturas, incluida Cadence, "bailan" al compás de la música. — [Engadget: The sight of music](https://www.engadget.com/2014-02-12-the-sight-of-music-the-art-behind-crypt-of-the-necrodancer.html)
- Ejemplo visual del propio artista (animación del mono). — [DeviantArt de Ted Martens](https://www.deviantart.com/tedmartens/art/Monkey-animation-Crypt-of-the-NecroDancer-433071785)

**Children of Morta (Dead Mage)**
- [BUSCADOR] Proceso: dibujan fotogramas clave, corrigen la anatomía contra un fotograma de referencia y luego rellenan intermedios según la suavidad deseada; los movimientos de combate se prueban primero con unos pocos claves. — [TechRaptor](https://techraptor.net/content/how-dead-mage-created-the-art-for-children-of-morta)
- [BUSCADOR] Lección de coste: creyeron que el pixel art sería más fácil para un equipo pequeño y "resultó necesitar muchísimo trabajo"; tantos fotogramas significan muchos sprites y mucha memoria. — [Game Developer: Postmortem](https://gamedeveloper.com/design/postmortem-children-of-morta)

**Blasphemous / Blasphemous II (The Game Kitchen; director de arte Enrique Cabeza)**
- [BUSCADOR] Existe un diario de desarrollo oficial centrado en animación: EP07 "Bringing the pixel to life", donde los artistas explican entornos y animaciones. — [YouTube EP07](https://www.youtube.com/watch?v=v2nMNzCX8o8); EP03 "The Art and the Miracle" — [GoNintendo](https://gonintendo.com/contents/25774-blasphemous-ii-dev-diary-3-the-art-and-the-miracle)

**Noita (Nolla Games)**
- [FAN/wiki] Cada sprite animado es un PNG + un XML: un `<Sprite>` con un `<RectAnimation>` por animación, y cada una define su tamaño, número de fotogramas, velocidad (`frame_wait`), posición en la hoja y nombre; el del jugador está en `data/enemies_gfx/player.xml`. — [Noita Wiki: Making a custom spritesheet](https://noita.wiki.gg/wiki/Modding:_Making_a_custom_spritesheet); [Modding: Basics](https://noita.fandom.com/wiki/Modding:_Basics)
- [FAN] `frame_width`/`frame_height` también determinan la caja de colisión con líquidos. — [Steam Workshop: Hi Rez Player](https://steamcommunity.com/sharedfiles/filedetails/?id=2186433754)

**Eastward (Pixpil; artista principal Hong Moran)**
- [BUSCADOR] Moran dibuja en Aseprite; el estudio creó un pipeline que importa los archivos por capas de Aseprite directamente a su motor. Se citan unos 70.000 fotogramas de animación dibujados a mano (cifra dada durante el desarrollo). — [Game Developer: Eastward's creators share insights](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures); [Game Developer: Road to the IGF](https://www.gamedeveloper.com/disciplines/road-to-the-igf-pixpil-s-i-eastward-i-)
- [BUSCADOR] Pixel art 2D combinado con un sistema de iluminación 3D y posprocesado. — [Red Bull](https://www.redbull.com/my-en/eastward-interview); [80.lv](https://80.lv/articles/eastward-charming-chinese-pixel-art-adventure)

**Moonlighter (Digital Sun)**
- [BUSCADOR] Eligieron pixel art porque les gustaba y parecía más fácil de producir; después reconocieron que eso "resultó no ser cierto". Referencias: 16 bits, The Minish Cap, Hyper Light Drifter. — [80.lv](https://80.lv/articles/moonlighter-building-pixel-art-preparing-for-switch/); [MCV: When We Made Moonlighter](https://mcvuk.com/development-news/when-we-made-moonlighter/)

**Risk of Rain / Risk of Rain Returns (Hopoo Games; Duncan Drummond y Paul Morse)**
- [BUSCADOR] Returns mantiene 2D con pixel art nuevo "HD" en vez del 3D de la secuela. — [Game Informer](https://gameinformer.com/2022/12/20/risk-of-rain-is-getting-a-remake); entrevista general — [Game Rant](https://gamerant.com/risk-rain-returns-remake-interview/)

**Spelunky (Derek Yu)**
- [BUSCADOR] El tutorial de pixel art de Derek Yu dice que incluso los sprites grandes no suelen pasar de 200 × 200 px, y que su ejemplo es grande a propósito para que se vea cada paso. — [reseña del tutorial](https://gamemakerstuff.wordpress.com/2014/06/14/art-pixel-art-tutorial-by-derek-yu-creator-of-spelunky/); original: [derekyu.com/makegames/pixelart.html](https://www.derekyu.com/makegames/pixelart.html)

**Dead Cells (Motion Twin; Thomas Vasseur) — solo mención breve, lo cubre otro investigador**
- [BUSCADOR] No es pixel art dibujado fotograma a fotograma: modelos 3D renderizados a píxel para no redibujar cada corrección. Aun así, Vasseur anima "como en 2D": primero claves con el mínimo de fotogramas, y solo cuando el tiempo funciona añade intermedios. — [Game Developer: Art Design Deep Dive](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-); [80.lv case study](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)

### Inferences
- Celeste: si las pisadas suenan en los fotogramas 0 y 6, las carreras tienen como mínimo 7 fotogramas y lo coherente es un ciclo de 12 (6 por pierna), que coincide con el esquema "12 frames, 6 por pierna" del tutorial de andar del propio Medeiros (ver sección 2). Es deducción, no cifra oficial.
- Celeste: volver de escala 0,6 a 1 a 1,75/s tarda ≈ 0,23 s; el estirón del salto dura por tanto menos de un cuarto de segundo. Deducción aritmética a partir del código.
- Nuclear Throne demuestra el mínimo viable para un twin-stick: 4 animaciones de cuerpo (reposo, andar, daño, muerte), sin animación de ataque, porque el ataque lo "actúa" el arma separada + efectos.
- Tres estudios (Dead Mage, Digital Sun, y Motion Twin por la vía contraria) coinciden: el coste del pixel art está en el número de fotogramas, no en dibujar un sprite. Para un aficionado, recortar fotogramas y direcciones es la decisión más importante.
- Isaac Rebirth y Noita muestran dos formatos alternativos a "una hoja de fotogramas completos": animación por piezas/capas (Isaac) y hoja + XML por animación con duración propia (Noita).

### Gaps
- Sin cifra verificada de tamaño de sprite ni de fotogramas por animación para: Enter the Gungeon (oficial), Hyper Light Drifter, Crypt of the NecroDancer, Blasphemous, Moonlighter, Children of Morta, Eastward, Risk of Rain 1/Returns, Noita (valores concretos de `player.xml`), Vampire Survivors, Isaac (fps de los `.anm2`). Existen las fuentes (vídeo EP07 de Blasphemous, `player.xml` de Noita, hojas en The Spriters Resource) pero no se pudieron abrir en esta sesión.
- Wizard of Legend (Contingent99) y Brotato: no se investigaron por límite de tiempo; no hay nada verificado. (Recuerdo sin fuente: Brotato no es pixel art sino dibujo de línea limpia; confirmar antes de usarlo.)
- Spelunky: el buscador mostró una frase del libro *Spelunky* (Derek Yu, Boss Fight Books) sobre que en un sprite de 16 × 16 los cambios pequeños resultan bruscos, y que cada nivel es una rejilla de 4 × 4 salas de 10 × 8 casillas; solo vista en una copia no oficial, sin URL citable. Spelunky HD y Spelunky 2 no son pixel art (recuerdo sin fuente).
- Resolución interna de Celeste (se suele citar 320 × 180) y tamaño de Madeline: no confirmados con fuente abierta en esta sesión.
- Hyper Light Drifter: no se encontró declaración del estudio sobre qué animaciones van a 30 o 60 fps.
- Las citas de Yacht Club y Game Developer provienen de fragmentos del buscador; reverificar el literal.

## 2. Técnica base de animación en pixel art

### Takeaway
Se trabaja de claves a intermedios: primero las poses extremas con el mínimo de fotogramas, se ajusta el tiempo, y solo después se añaden intermedios. En sprites pequeños se mueve más el color y la luz que la silueta, se conserva la masa, y los ataques del jugador se hacen sin anticipación para que no parezcan retraso.

### Cited Findings

**Ciclos de andar y correr (qué es cada fotograma)** — todo [PRIMARIA-LEÍDA] de los GIF-tutorial de Pedro Medeiros (licencia CC BY 4.0)
- Correr: "un ciclo simple se entiende en 4 fotogramas y luego repites todo con la otra pierna" → 8 fotogramas; con intermedios, 16. Las 4 poses: **Jump** (ambas piernas en el aire, brazos alternos a las piernas; posición más alta y más ancha), **Fall down** (cae un poco, abre algo brazos y piernas), **Contact** (toca suelo, pierna delantera recta; posición más baja), **Recover** (pierna delantera va atrás y la trasera adelante; posición más estrecha). — [RunCycleSimple.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/RunCycleSimple.gif)
- Andar: 12 fotogramas = animación fluida (6 por pierna); 6 fotogramas = "útil en baja resolución" (3 por pierna). Los 6 de una pierna: 1 **Contact** (primer fotograma en que la pierna delantera toca el suelo), 2 **Down** (el impacto baja torso y cabeza), 3 **Down+** (el más bajo; brazos en su posición más abierta), 4 **Prepare passing** (se prepara para subir; aquí añade retraso de cabeza), 5 **Passing** (subiendo; el que más admite variación), 6 **Up** (punto más alto). Marca 1, 3 y 5 como "fotogramas importantes". Reglas: los brazos van con la pierna contraria; la pierna apoyada siempre se mueve hacia atrás. — [Walk.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Walk.gif)
- [BUSCADOR] Slynyrd construye primero el ciclo de 8 y quita fotogramas para los cortos: en su ejemplo cada pose dura 80 ms en el de 8 y 160 ms en el de 4 (misma duración total, 640 ms). Al reducir a 4, el único no-clave prescindible es el punto alto. También enseña una carrera de 3 fotogramas. — [Pixelblog 8: Intro to Animation](https://www.slynyrd.com/blog/2018/8/19/pixelblog-8-intro-to-animation)
- [BUSCADOR] Slynyrd, vista cenital: cada zancada es un ciclo de 6 fotogramas con desplazamientos verticales de 1 px abajo, 1 px abajo, 2 px arriba; el andar reutiliza los fotogramas de la carrera quitando los de zancada completa y reproduciéndolos más lento. — [Pixelblog 55: Top Down Character Animation](https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation)
- [BUSCADOR] lessmilk: una carrera de solo 4 fotogramas, basada únicamente en buenos claves, es de los mejores ejemplos para empezar. — [lessmilk: run cycle](http://www.lessmilk.com/tutorial/pixel-art-run-cycle)

**Animación sub-píxel ("< 1 pixel movement")** — [PRIMARIA-LEÍDA]
- "¿Mover algo menos de 1 píxel? No se puede, pero se puede fingir". Trucos: mover primero solo una parte del objeto (demasiados pasos lo hacen parecer doblado); crear un píxel extra y deslizarlo por la línea; mover el interior antes o después que la silueta; usar color oscuro cerca de los bordes; deslizar los puntos de quiebre de una línea; fundir colores para la ilusión de < 1 px ("cuidado: demasiados colores lo dejan borroso"); "sobre todo mueve la luz, evita mover formas"; "fíjate en que la silueta apenas cambia". — [Subpixel.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Subpixel.gif)

**Squash & stretch y anticipación** — [PRIMARIA-LEÍDA]
- "La masa nunca cambia": al cambiar el ancho, cambia siempre el alto; "es la regla más importante". Estirar es "una forma buena y barata de suavizar animaciones rápidas". La preparación aplasta el objeto en dirección contraria a la acción. El material importa (lo rígido se deforma menos). Secuencia de salto: Prepare → Jump → Brake → Prepare → Recover. Consejo final: "añade tweens de squash y stretch en el código del juego para más dinamismo". — [Squash.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Squash.gif)
- Salto en 5 fases: 1 Anticipation ("evítala en personajes controlados por el jugador"), 2 Going up (simple, no hace bucle), 3 Invert (puente entre subir y caer, al cambiar la velocidad vertical), 4 Fall (brazos arriba, cabeza mira abajo, pelo y ropa ondean), 5 Contact ("aplasta todo lo que puedas"; puede ser larga si se puede interrumpir). Dos animaciones de salto: "Up" si arranca con velocidad horizontal 0 y "Forward" si es mayor que 0. Manos con mucho contraste para seguir el movimiento. — [Jump.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Jump.gif)

**Ataques, smear / motion blur** — [PRIMARIA-LEÍDA]
- Ataque lateral simple: 3 fotogramas de ataque + 4 de vuelta al idle (8 poses numeradas contando el idle). "Todo es cuestión de tiempo". "Es importante que NO haya fotograma de anticipación o los jugadores sentirán retraso de entrada (input lag)". El último fotograma es un rebote que se pasa un poco de la pose inicial. — [AttackSheet.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/AttackSheet.gif)
- Ataque cenital en 3 bloques de 3 fotogramas: **Anticipation** (arma en dirección contraria; "normalmente se evita en personajes jugables"), **Slash** ("el primer fotograma debe hacer el movimiento completo"; luego se estabiliza reduciendo el desenfoque), **Recovery** (recupera por un arco distinto y sobrepasa un poco en el último). Además: pensar en capas apiladas que se lanzan hacia delante, mover brazo/pierna opuestos, mantener un pie en el suelo. — [TopDownAttack.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownAttack.gif)
- Motion blur/smear: "emborrona la imagen como intentando conectarla con el fotograma anterior"; es "una forma barata de transmitir movimiento complicado"; los colores claros "sangran" sobre los oscuros y los oscuros sirven para desvanecer; si la animación es muy rápida se pueden alternar colores complementarios (flash). — [MotionBlur.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/MotionBlur.gif)

**Silueta y legibilidad** — [PRIMARIA-LEÍDA]
- "La silueta es el prólogo, lo primero que el espectador nota"; proceso: boceto de silueta → añadir detalles → animar; "puedes bocetar la animación solo con siluetas: es más fácil y te aseguras de que la acción se lee". Añadir elementos fuertes y reconocibles a la silueta. — [Silhouette.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Silhouette.gif)

**Claves → intermedios, y duración variable**
- [BUSCADOR] Vasseur (Dead Cells): solo cuando la animación convence y está bien de tiempo "con el menor número de fotogramas posible" añade intermedios. — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-)
- [BUSCADOR] Dead Mage: claves → corrección de anatomía → intermedios según suavidad. — [TechRaptor](https://techraptor.net/content/how-dead-mage-created-the-art-for-children-of-morta)
- [PRIMARIA-LEÍDA] Aseprite permite duración distinta por fotograma (*Frame > Frame Properties*, tecla P; o un rango de fotogramas a la vez). — [Aseprite docs: Frame Duration](https://www.aseprite.org/docs/frame-duration/) ([fuente](https://github.com/aseprite/docs/blob/main/frame-duration.md))
- [PRIMARIA-LEÍDA, medida mía] Los GIF-tutorial de Medeiros se reproducen a 80 ms/fotograma (carrera, salto, squash, motion blur) y 100 ms (andar, sub-píxel, cenital); el de ataque cenital mezcla 80 y 120 ms. Es la duración del archivo GIF medida con una herramienta, no una recomendación escrita por el autor. — [repositorio](https://github.com/saint11/Saint11Tutorials)
- [BUSCADOR] Slynyrd: la velocidad de reproducción cambia mucho la expresión y "es cuestión de gusto". — [Pixelblog 55](https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation)

**Idle, daño, muerte**
- [BUSCADOR] Idle de 2 fotogramas como norma en Shovel Knight; idle de 2 fotogramas que no cambia de masa según Medeiros. — [Yacht Club](https://old.yachtclubgames.com/2020/03/creating-a-shovel-knight-character-sprite); [itch.io tips](https://itch.io/jam/heartjam/topic/208072/pixel-art-tips-by-celestes-designer)
- [FAN] Nuclear Throne: reposo 4, daño 3 (ejemplo de mod con los nombres del juego). — [NTT FAQ](https://itch.io/t/33311/custom-graphics-faq)
- Tutoriales visuales de Medeiros sobre muerte, defensa e impacto. — [Death.GIF](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Death.GIF), [Defend.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Defend.gif), [Impact.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Impact.gif)

### Inferences
- Equivalencias útiles (aritmética): a 60 fps, 80 ms ≈ 5 ticks, 100 ms = 6 ticks, 160 ms ≈ 10 ticks. "A unos / a doses / a treses" en animación tradicional (24 fps) son 42 / 83 / 125 ms por dibujo; los 80-120 ms habituales en estos tutoriales equivalen a animar "a doses o treses". El término on ones/twos/threes no apareció definido en las fuentes consultadas; la equivalencia es cálculo propio.
- Receta mínima coherente con las fuentes para un personaje de acción pequeño: idle 2-4, andar/correr 4-6 (8 si es protagonista), daño 1-3, ataque 3 + recuperación 3-4 sin anticipación, salto en 4-5 poses. Los enemigos SÍ llevan anticipación (sirve de aviso al jugador); el jugador no.
- El "hit flash" (sprite en blanco un instante) y la pausa de golpe son efectos de código, no dibujos; ver sección 4.

### Gaps
- No se encontró fuente abierta que defina "on ones/twos/threes" aplicada a pixel art, ni cifras de duración del destello de daño.
- No se pudieron leer Pixelblog 8/55/56 completos (solo fragmentos): faltan sus tamaños de sprite y tablas de tiempos.
- Los tutoriales de Medeiros sobre muerte/impacto/defensa se enlazan como ejemplo visual pero no se transcribieron.

## 3. Vista cenital frente a lateral: direcciones, espejado y armas separadas

### Takeaway
En cenital lo habitual es dibujar 3 vistas (frente, espalda, lado) y voltear el lado, o 5 vistas para 8 direcciones volteando lado y diagonales. En juegos de disparo el arma es un sprite aparte que el motor gira hacia el puntero, lo que evita dibujar ataques por dirección y reduce el cuerpo a reposo/andar/daño/muerte.

### Cited Findings
- [BUSCADOR] 8 direcciones con solo 5 animaciones: se voltean la vista lateral y las diagonales. Tras el boceto, coloca todas las direcciones en círculo y sincroniza el movimiento. — [Slynyrd Pixelblog 55](https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation)
- [BUSCADOR] La vista lateral "puede simplemente reflejarse" para izquierda/derecha salvo que importen la iluminación o un diseño asimétrico. — [Slynyrd Pixelblog 22: Top Down Character Sprites](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites)
- [BUSCADOR] Coste real: una carrera completa de un personaje en todas las direcciones puede suponer 36 fotogramas únicos. — [Slynyrd, catálogo Pixelblog (n.º 58)](https://www.slynyrd.com/pixelblog-catalogue)
- [PRIMARIA-LEÍDA] Andar cenital de 6 fotogramas: se dibujan 3 (una pierna adelante con el brazo del mismo lado atrás) y "se voltean horizontalmente esos 3" para la otra pierna. Para suavizar, duplicar cada fotograma con una acción intermedia. Hacia arriba: menos movimiento vertical de torso y cabeza. De lado: puntos de contraste fuerte en mano y pies; se parece al ciclo de plataformas. Perspectiva: pies detrás de piernas, piernas detrás de torso, torso detrás de cabeza. — [TopDownWalkCycle.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownWalkCycle.gif)
- [PRIMARIA-LEÍDA] Correr cenital: pensar cabeza, cuerpo y pies como 3 formas apiladas; una carrera hacia abajo mínima se hace con 4 fotogramas, y la segunda mitad es la primera volteada "excepto el pelo y otras asimetrías"; versión más completa: 3 fotogramas de salto + 2 de recuperación por pierna; la vista lateral puede reutilizar la carrera de plataformas, con la pierna trasera casi oculta. — [TopDownRun.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownRun.gif)
- [PRIMARIA-LEÍDA] Orden de dibujado en cenital: `order_in_layer = pos.Y + offset`, con el offset en la base de la caja de colisión; objetos altos se parten en varias piezas con su propio orden. — [TopDownTricks.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownTricks.gif)
- [FAN] Nuclear Throne: el cuerpo solo tiene Idle/Walk/Hurt/Dead; no hay animación de disparo en el cuerpo. — [Guía de mods Steam](https://steamcommunity.com/sharedfiles/filedetails/?id=501748313)
- [FAN, otros desarrolladores, no los estudios] Técnica general descrita en foros: dos sprites (arma/brazo y resto), girar el arma hacia el cursor, voltearla según el lado y poner el punto de anclaje en el hombro/empuñadura para que el giro no se vea raro; se cita como "igual que Nuclear Throne y Enter the Gungeon". — [itch.io](https://itch.io/post/4162868); [itch.io](https://itch.io/post/5939066)
- [PRIMARIA-LEÍDA] Vista lateral: se voltea por código; Celeste guarda `Facing` y refleja el sprite (la escala X del sudor se multiplica por el signo de orientación). — [Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)

### Inferences
- Tabla de coste (aritmética): 4 direcciones con espejo = 3 vistas dibujadas; 8 direcciones con espejo = 5 vistas. Con andar de 6 fotogramas y mitad volteada (3 dibujados): 3 vistas → 9 dibujos; frente y espalda admiten el truco del volteo interno, la lateral no siempre.
- Separar el arma tiene tres ventajas que se deducen de lo anterior: (1) apuntado continuo de 360° sin dibujar direcciones; (2) cientos de armas sin multiplicar animaciones del cuerpo; (3) el retroceso, el fogonazo y el giro son código, baratos e inmediatos.
- Riesgo del espejo: iluminación lateral y detalles asimétricos (pelo, arma en una mano, parche) cambian de lado; o se acepta, o se diseña el personaje simétrico.

### Gaps
- No se encontró declaración de Dodge Roll o Vlambeer explicando cómo separan y giran las armas ni cuántas direcciones dibuja Gungeon para el cuerpo; lo anterior es técnica general + guías de mods. Recuerdo sin fuente: en ambos el arma se voltea verticalmente al cruzar la vertical y se dibuja detrás del cuerpo cuando apunta hacia arriba.
- No se pudo leer Pixelblog 56 (ataques cenitales) ni 60 (run 'n gun lateral, que usa una base media de 8 × 16 px según el fragmento del buscador). — [Pixelblog 60](https://www.slynyrd.com/blog/2026/1/26/side-view-run-n-gun)

## 4. Por qué sprites pequeños y pocos fotogramas suelen sentirse mejor

### Takeaway
La razón más citada y mejor documentada es de respuesta: cualquier fotograma previo a la acción del jugador se percibe como retraso, así que la acción arranca en el primer fotograma y el "peso" se pone después (recuperación, rebote, aplastamiento por código). La segunda es de coste y legibilidad: más detalle es más difícil de animar y de leer.

### Cited Findings
- [PRIMARIA-LEÍDA] Medeiros: "Es importante que no haya fotograma de anticipación o los jugadores sentirán input lag"; anticipación "normalmente evitada" en personajes jugables; "evita [la anticipación del salto] en personajes controlados por el jugador". — [AttackSheet.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/AttackSheet.gif); [TopDownAttack.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownAttack.gif); [Jump.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Jump.gif)
- [PRIMARIA-LEÍDA] Medeiros: "el primer fotograma [del tajo] debe hacer el movimiento completo" y luego se estabiliza. — [TopDownAttack.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/TopDownAttack.gif)
- [PRIMARIA-LEÍDA] Celeste pone la deformación en código y la aplica en el mismo instante del salto, sin esperar a ninguna animación. — [Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)
- [BUSCADOR] Yacht Club: un sprite demasiado detallado "también es muy difícil de animar"; por eso limitaron colores y detalle. — [Breaking the NES](https://www.gamedeveloper.com/design/breaking-the-nes-for-shovel-knight)
- [BUSCADOR] Vlambeer (Jan Willem Nijman), charla "The art of screenshake" (INDIGO Classes 2013): la sensación de juego se construye con efectos baratos de código; uno de ellos es congelar la acción uno o pocos fotogramas en golpes y explosiones, por debajo del umbral en que el jugador lo nota. — [vídeo](https://www.youtube.com/watch?v=AJdEqssNZ-U); [resumen](https://www.thememorycard.org/p/vlambeer-art-of-screenshake); [experimentos](https://www.bluetengu.com/2014/12/12/art-of-screenshake-experiments/)
- [BUSCADOR] Dead Mage: tantos fotogramas suponen muchos sprites y mucha memoria; el pixel art "necesitó muchísimo trabajo". — [Postmortem](https://gamedeveloper.com/design/postmortem-children-of-morta)
- [PRIMARIA-LEÍDA] Medeiros: en sprites pequeños se mueve la luz, no la forma; la silueta apenas cambia. — [Subpixel.gif](https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/Subpixel.gif)

### Inferences
- Con pocos fotogramas cada pose dura más en pantalla y es una pose clave fuerte, por eso se lee mejor en medio del caos (muchos enemigos y balas). Es deducción a partir de "claves fuertes" (Slynyrd, lessmilk) y de la regla de silueta.
- Regla práctica derivada: los fotogramas se gastan DESPUÉS del momento de impacto (recuperación) y en los enemigos ANTES (aviso), nunca antes de la acción del jugador.

### Gaps
- No se encontraron citas verificables de Derek Yu, Dodge Roll, Paul Robertson ni Dan Fessler sobre "pocos fotogramas = mejor respuesta". Dan Fessler es conocido por la técnica "HD Index Painting" y Paul Robertson por animación pixel muy fluida y con muchos fotogramas (un contraejemplo estilístico), pero no se abrió ninguna fuente suya en esta sesión.
- No se localizó entrevista de Paul Veer sobre su forma de animar para Vlambeer.

## 5. Hojas de sprites y atlas: rejilla o empaquetado, márgenes, nombres, exportar desde Aseprite

### Takeaway
En Aseprite cada animación se marca con una etiqueta (tag) y se exporta una hoja PNG + un JSON que lleva las etiquetas, los rectángulos y la duración de cada fotograma. Todo se puede automatizar por línea de comandos; Phaser 3 (desde 3.50) crea las animaciones directamente a partir de ese JSON.

### Cited Findings — todo [PRIMARIA-LEÍDA] salvo indicación
- Una hoja de sprites es una imagen grande con varios fotogramas del mismo sprite (horizontal, vertical o matriz); un atlas de texturas es una imagen enorme con todos los gráficos del juego, cargable en memoria de vídeo. Exportar: *File > Export Sprite Sheet*, eligiendo capas y fotogramas por etiqueta. — [Aseprite docs: Sprite sheets](https://www.aseprite.org/docs/sprite-sheet/) ([fuente](https://github.com/aseprite/docs/blob/main/sprite-sheet.md))
- Etiquetas: se selecciona un rango de fotogramas y *Frame > Tags > New Tag* (o F2 dos veces). Cada etiqueta tiene dirección de reproducción: Forward, Reverse o Ping-pong. — [Aseprite docs: Tags](https://www.aseprite.org/docs/tags/) ([fuente](https://github.com/aseprite/docs/blob/main/tags.md))
- Línea de comandos: `--sheet archivo.png` (imagen), `--data archivo.json` (metadatos), `--format json-hash` (por defecto) o `json-array`. Tipos de hoja `--sheet-type`: `horizontal`, `vertical`, `rows`, `columns`, `packed` (= `--sheet-pack`, algoritmo de empaquetado para no desperdiciar espacio). También `--sheet-width/--sheet-height/--sheet-columns/--sheet-rows`. — [Aseprite docs: CLI](https://www.aseprite.org/docs/cli/) ([fuente](https://github.com/aseprite/docs/blob/main/cli.md))
- Márgenes: `--border-padding N` (en los bordes de la textura), `--shape-padding N` (separación entre fotogramas), `--inner-padding N` (borde dentro de cada fotograma), `--extrude` (duplica 1 px los bordes de cada imagen), `--trim` (recorta el borde vacío de cada fotograma), `--merge-duplicates` (une fotogramas idénticos), `--ignore-empty`. — [CLI](https://github.com/aseprite/docs/blob/main/cli.md)
- `--list-tags` junto con `--data` escribe las etiquetas en el JSON, en `meta.frameTags`, p. ej. `{ "name": "Walk", "from": 0, "to": 3 }, { "name": "Run", "from": 4, "to": 6 }`. `--list-slices` y `--list-layers` hacen lo propio. — [CLI](https://github.com/aseprite/docs/blob/main/cli.md)
- Nombres: `--filename-format` con comodines `{title}`, `{layer}`, `{tag}`, `{innertag}`, `{outertag}`, `{frame}` (empieza en 0; `{frame1}`, `{frame001}`…), `{tagframe}` (índice dentro de la etiqueta), `{duration}`, `{path}`, `{name}`, `{extension}`. `--tagname-format` para los nombres de etiqueta en el JSON. — [CLI](https://github.com/aseprite/docs/blob/main/cli.md)
- `--split-tags` guarda cada etiqueta en un archivo distinto (equivale a `--save-as animations-{tag}.gif`); `--split-layers` separa capas (debe ir ANTES del nombre del archivo); `--layer "nombre"` exporta una sola capa; `--scale N` reescala (p. ej. `aseprite -b original.png --scale 2 --save-as image-x2.png`); `-b` es modo por lotes sin interfaz. — [CLI](https://github.com/aseprite/docs/blob/main/cli.md)
- [FAN] Orden usado por la comunidad para un atlas: `aseprite -b *.ase --sheet-pack --trim --ignore-empty --split-layers --sheet texture-atlas.png --data texture-atlas.json`; y `--trim --sheet-pack --shape-padding 1 --border-padding 1` para dejar 1 px entre fotogramas. — [Aseprite Community: How to export a texture atlas](https://community.aseprite.org/t/how-to-export-a-texture-atlas/9536); [Best way to create a sprite atlas?](https://community.aseprite.org/t/best-way-to-create-a-sprite-atlas/14542)
- Phaser 3: `this.anims.createFromAseprite(key, tags?, target?)` (desde 3.50.0) crea una animación por cada etiqueta del JSON de Aseprite; los nombres de etiqueta distinguen mayúsculas. — [Phaser: AnimationManager.js](https://github.com/phaserjs/phaser/blob/master/src/animations/AnimationManager.js)
- Otros formatos reales: Noita (PNG + XML con un `RectAnimation` por animación) — [Noita Wiki](https://noita.wiki.gg/wiki/Modding:_Making_a_custom_spritesheet); Nuclear Throne Together (tira horizontal con el n.º de fotogramas en el nombre, `Idle[4]`) — [NTT FAQ](https://itch.io/t/33311/custom-graphics-faq); Isaac Rebirth (`.anm2` por capas) — [Isaac Blueprints](https://isaacblueprints.com/tutorials/basics/animation_editor/); Gungeon (hoja por personaje o sprites sueltos) — [Mod the Gungeon](https://modthegungeon.eu/tutorials/reskins)

### Inferences
- Rejilla fija (celdas iguales, sin recorte) es lo más simple de leer por código y de editar a mano; empaquetado con `--trim` ahorra textura pero obliga a usar el JSON (que guarda el desplazamiento original de cada fotograma). Para un juego pequeño, rejilla o tira por animación basta.
- Con filtrado "nearest" y sin escalados fraccionarios el sangrado entre fotogramas es raro; aun así 1 px de `--shape-padding` o `--extrude` es el seguro habitual cuando hay zoom o cámara con subpíxeles.
- Convención de nombres recomendable por lo visto en los ejemplos reales: `personaje_accion_direccion` como nombre de etiqueta (p. ej. `mago_walk_down`), porque es lo que acaba siendo la clave de animación en el motor.
- Orden de comando sugerido (compuesto a partir de opciones documentadas, no probado aquí): `aseprite -b heroe.aseprite --sheet heroe.png --data heroe.json --format json-array --sheet-type rows --shape-padding 1 --list-tags`.

### Gaps
- No se abrió el ejemplo de JSON enlazado por Aseprite (gist), así que no se transcriben aquí los campos por fotograma (`frame`, `duration`, `spriteSourceSize`…); son los habituales pero no se verificaron en esta sesión.
- La documentación oficial de Aseprite marca "Automate from Command Line" de la página de hojas como "work in progress".

## 6. Material de aprendizaje (con URL) y dónde ver ejemplos visuales

### Takeaway
El mejor punto de partida gratuito y verificable son los GIF-tutorial de Pedro Medeiros (CC BY 4.0, enlazables directamente) y el Pixelblog de Slynyrd, que tiene entradas específicas para animación lateral y cenital.

### Cited Findings
- [PRIMARIA-LEÍDA] **Pedro Medeiros (saint11)**: más de 60 tutoriales en GIF, con licencia Creative Commons Attribution 4.0; el autor ya no hace nuevos. Repositorio: [github.com/saint11/Saint11Tutorials](https://github.com/saint11/Saint11Tutorials); pack de pago voluntario: [studiominiboss.itch.io/pixel-art-tutorials](https://studiominiboss.itch.io/pixel-art-tutorials); Patreon: [patreon.com/saint11](https://www.patreon.com/saint11); web: [saint11.art](https://saint11.art/). Cada tutorial existe a tamaño normal y `…1x.gif`. Enlaces directos de animación (patrón `https://raw.githubusercontent.com/saint11/Saint11Tutorials/master/NOMBRE.gif`): `RunCycleSimple`, `Walk`, `4LegsWalk`, `Jump`, `Squash`, `Subpixel`, `MotionBlur`, `AttackSheet`, `Easings`, `Death` (extensión `.GIF`), `Defend`, `Impact`, `Slide-Roll`, `WallSlide`, `Silhouette`, `Planning`, `Fundamentals`, `TopDownWalkCycle`, `TopDownRun`, `TopDownAttack`, `TopDownTricks`, `Bullets`, `Explosion`, `Smoke1x`.
- [BUSCADOR] **Slynyrd (Raymond Schlitter), Pixelblog**: catálogo completo en [slynyrd.com/pixelblog-catalogue](https://www.slynyrd.com/pixelblog-catalogue). Para animación: [n.º 8 Intro to Animation](https://www.slynyrd.com/blog/2018/8/19/pixelblog-8-intro-to-animation), [n.º 22 Top Down Character Sprites](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites), [n.º 55 Top Down Character Animation](https://www.slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation), [n.º 56 Top Down Character Attack Animation](https://www.slynyrd.com/blog/2025/5/23/pixelblog-56-top-down-character-attack-animation), [n.º 60 Side View Run 'N Gun](https://www.slynyrd.com/blog/2026/1/26/side-view-run-n-gun).
- [BUSCADOR] **Derek Yu**: tutorial de pixel art paso a paso en [derekyu.com/makegames/pixelart.html](https://www.derekyu.com/makegames/pixelart.html) (reseñado [aquí](https://gamemakerstuff.wordpress.com/2014/06/14/art-pixel-art-tutorial-by-derek-yu-creator-of-spelunky/)).
- [BUSCADOR] **lessmilk**: carrera de 4 fotogramas para principiantes — [lessmilk.com/tutorial/pixel-art-run-cycle](http://www.lessmilk.com/tutorial/pixel-art-run-cycle).
- [BUSCADOR] **Game Developer**: "Pixel Art Tutorial, Part 1: Basics & Tools" (incluye tabla de resoluciones de juegos) — [enlace](https://www.gamedeveloper.com/art/pixel-art-tutorial-part-1-basics-tools); **80.lv**: colección de guías de pixel art — [enlace](https://80.lv/articles/an-ultimate-collection-of-pixel-art-guides).
- [BUSCADOR] **Vlambeer, "The art of screenshake"** (sensación de juego por código) — [YouTube](https://www.youtube.com/watch?v=AJdEqssNZ-U); recreación con código — [GitHub](https://github.com/colinbellino/screenshake).
- [PRIMARIA-LEÍDA] **Aseprite**: documentación de animación, etiquetas, papel cebolla (onion skinning), duración de fotograma y CLI — [aseprite.org/docs/animation](https://www.aseprite.org/docs/animation/), [tags](https://www.aseprite.org/docs/tags/), [onion-skinning](https://www.aseprite.org/docs/onion-skinning/), [cli](https://www.aseprite.org/docs/cli/).
- **Código real para estudiar**: [Player.cs de Celeste](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) (squash/stretch, pisadas ligadas a fotogramas).
- **Desgloses oficiales en vídeo/imagen**: Blasphemous II EP07 — [YouTube](https://www.youtube.com/watch?v=v2nMNzCX8o8); animación del mono de NecroDancer por su autor — [DeviantArt](https://www.deviantart.com/tedmartens/art/Monkey-animation-Crypt-of-the-NecroDancer-433071785); pipeline de Dead Cells — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-).
- **Hojas de sprites extraídas por fans** (para contar fotogramas uno mismo): [The Spriters Resource – Vampire Survivors](https://www.spriters-resource.com/pc_computer/vampiresurvivors/).

### Inferences
- Ruta de estudio razonable para un principiante: `Fundamentals` → `Silhouette` → `RunCycleSimple`/`Walk` → `Squash` → `Subpixel` → `AttackSheet`/`TopDownAttack` (Medeiros), y después Pixelblog 8 y 55 para tiempos y direcciones.

### Gaps
- AdamCYounis (YouTube), MortMort (YouTube) y el libro *Pixel Logic* de Michael Azzi se pidieron expresamente pero no se verificaron en esta sesión: no hay URL comprobada ni descripción de contenido. Son recursos conocidos; añadir sus enlaces tras comprobarlos.
- No se localizó la lista antigua `blog.studiominiboss.com/pixelart`; el repositorio de GitHub y saint11.art son las ubicaciones vigentes confirmadas.

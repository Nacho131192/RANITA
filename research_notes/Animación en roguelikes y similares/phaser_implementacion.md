# Implementación de animación 2D de personajes en Phaser 3.90 + TypeScript (estado a diciembre de 2026)

> **Cómo leer estas notas (método y fiabilidad)**
> - **[V]** = verificado en esta sesión contra el paquete npm `phaser@3.90.0` (archivo `types/phaser.d.ts` y código en `src/`), o contra los paquetes npm de Spine `4.3.13`, o contra el registro npm.
> - **[M]** = de memoria / conocimiento previo, NO verificado en esta sesión. Tratar con cautela.
> - No se pudo acceder a `phaser.io`, `docs.phaser.io` ni `esotericsoftware.com` (dominios bloqueados en la red de la sesión), y el cupo de búsquedas web se agotó tras una sola búsqueda. Por eso las firmas se comprobaron directamente en los tipos y el código fuente publicados en npm/GitHub, que son la fuente primaria de la documentación oficial (los docs se generan de esos mismos comentarios JSDoc).
> - Abreviaturas de fuente: **T** = [phaser@3.90.0 types/phaser.d.ts](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts); **SP** = [@esotericsoftware/spine-phaser-v3@4.3.13 dist/index.d.ts](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/index.d.ts); **SC** = [@esotericsoftware/spine-core@4.3.13 dist/AnimationState.d.ts](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/AnimationState.d.ts).

## 1. Animación por fotogramas (spritesheet / atlas / Aseprite)

### Takeaway
La API de animación por fotogramas de 3.90 es la misma desde 3.50 (`this.anims.create`, `sprite.play`, `chain`, `playAfterRepeat`, eventos `animation*`); no hay "callbacks por fotograma": los golpes y sonidos se enganchan con el evento `animationupdate` mirando qué fotograma llega. Cuidado con dos trampas: `addMix` es un **retardo** entre animaciones (no una mezcla), y la duración por fotograma se arregló justo en 3.90.

### Cited Findings
- **Carga Aseprite** [V]: `this.load.aseprite(key, textureURL?, atlasURL?, textureXhrSettings?, atlasXhrSettings?)` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~66083).
- **Crear animaciones desde Aseprite** [V]: `this.anims.createFromAseprite(key: string, tags?: string[], target?: AnimationManager | GameObject): Animation[]`; ejemplos del JSDoc: `this.anims.createFromAseprite('paladin')` y `this.anims.createFromAseprite('paladin', ['step', 'War Cry', 'Magnum Break'])`. Pasar un `target` crea las animaciones locales a ese sprite en vez de globales — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~1258).
- **Exportación Aseprite** [M]: en Aseprite, "Export Sprite Sheet" con JSON en formato *Array*, con "Tags" (frame tags) activado y recorte opcional; cada tag se convierte en una animación con las duraciones por fotograma de Aseprite. No verificado en esta sesión — puntero: [Phaser repo, AnimationManager.js](https://github.com/phaserjs/phaser/blob/v3.90.0/src/animations/AnimationManager.js).
- **Config de `this.anims.create`** [V] (tipo `Phaser.Types.Animations.Animation`): `key, frames, sortFrames, defaultTextureKey, frameRate, duration, skipMissedFrames, delay, repeat, repeatDelay, yoyo, showBeforeDelay, showOnStart, hideOnComplete, randomFrame` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~71686).
- **Fotograma** [V] (tipo `AnimationFrame` de config): `{ key?, frame?: string | number, duration?: number, visible?: boolean }` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~71749).
- **Duración por fotograma en 3.90** [V]: el código es `state.nextTick = state.frameRate === state.currentAnim.frameRate ? state.currentFrame.duration || state.msPerFrame : state.msPerFrame;` → si el fotograma tiene `duration` (ms), **sustituye** a `msPerFrame` para ese fotograma; si se reproduce con un `frameRate` distinto al de la animación (override en `play`), las duraciones por fotograma se ignoran — [Animation.js v3.90.0, `getNextTick`](https://github.com/phaserjs/phaser/blob/v3.90.0/src/animations/Animation.js).
- **Cambio en 3.90** [V]: el changelog de 3.90 dice que `Phaser.Animations.AnimationFrame` "now respects a frame duration when one is set" (issue #7070). Es decir, en versiones anteriores la duración por fotograma no se comportaba bien — [CHANGELOG v3.90](https://raw.githubusercontent.com/phaserjs/phaser/v3.90.0/changelog/3.90/CHANGELOG-v3.90.md).
- **Config al reproducir** [V] (`PlayAnimationConfig`): `key, frameRate, duration, delay, repeat, repeatDelay, yoyo, showBeforeDelay, showOnStart, hideOnComplete, skipMissedFrames, startFrame, timeScale, randomFrame` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~71907).
- **Generadores de fotogramas** [V]: `this.anims.generateFrameNumbers('explosion', { start: 0, end: 11 })` (spritesheet) y `this.anims.generateFrameNames('gems', { prefix: 'ruby_', start: 1, end: 6, zeroPad: 4 })` (atlas) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~1295-1340).
- **Encadenar** [V]: `sprite.chain(key?: string | Animation | PlayAnimationConfig | (…)[])`, `sprite.playAfterRepeat(key, repeatCount?)`, `sprite.playAfterDelay(key, delay)`, `sprite.playReverse(key, ignoreIfPlaying?)`, `sprite.stopAfterRepeat(repeatCount?)`, `sprite.stopAfterDelay(delay)`, `sprite.stopOnFrame(frame)` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~1733-2032). (En el `.d.ts` están en `sprite.anims.*`, y `Sprite` expone atajos con el mismo nombre.)
- **"Mezcla"** [V]: `this.anims.addMix(animA, animB, delay: number)`, `removeMix(animA, animB?)`, `getMix(animA, animB): number` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~1142-1170). [M] El `delay` es un tiempo de espera en ms antes de arrancar B cuando se viene de A; **no** hay interpolación entre fotogramas (imposible con bitmaps).
- **Velocidad** [V]: `sprite.anims.timeScale` (por sprite; "setting it to 2 will make the animation play twice as fast"; antes de 3.50 era privado `_timeScale`) y `this.anims.globalTimeScale` (global). El acumulador avanza con `delta * this.timeScale * this.animationManager.globalTimeScale` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~1089, ~1551); [AnimationState.js v3.90.0 línea ~1507](https://github.com/phaserjs/phaser/blob/v3.90.0/src/animations/AnimationState.js).
- **Eventos** [V]: constantes `Phaser.Animations.Events.ANIMATION_START | ANIMATION_UPDATE | ANIMATION_REPEAT | ANIMATION_COMPLETE | ANIMATION_COMPLETE_KEY | ANIMATION_RESTART | ANIMATION_STOP`. Flujo documentado: START → UPDATE (por cada fotograma) → REPEAT (si repite) → COMPLETE → COMPLETE_KEY (solo con repetición finita o cero). Si se para a mano se emite `ANIMATION_STOP` en vez de COMPLETE; si se relanza mientras suena, `ANIMATION_RESTART` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~2319-2469).
- **Aviso oficial sobre `animationupdate`** [V]: "If an animation is playing faster than the game frame-rate can handle, it's entirely possible for it to emit several update events in a single game frame… The final event received that frame is the one that is rendered" — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~2451).
- **Datos del fotograma en el evento** [V]: `AnimationFrame` tiene `textureFrame: string | number`, `index`, `isFirst`, `isLast`, `isKeyFrame` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~986-1044).
- **Control manual** [V]: `sprite.anims.pause(atFrame?)`, `resume(fromFrame?)`, `restart(includeDelay?, resetRepeats?)`, `reverse()`, `setProgress(value?)`, `setCurrentFrame(frame)`, `nextFrame()`, `previousFrame()`; a nivel global `this.anims.pauseAll()`, `resumeAll()`, `staggerPlay(key, children, stagger?)`, `exists(key)`, `fromJSON(data, clear?)` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~1185-2072).

```ts
// preload
this.load.spritesheet('hero', 'hero.png', { frameWidth: 64, frameHeight: 64 }); // rejilla fija
this.load.atlas('heroAtlas', 'hero.png', 'hero.json');                          // JSON hash o array
this.load.aseprite('paladin', 'paladin.png', 'paladin.json');

// create
this.anims.create({
  key: 'attack',
  frames: [
    { key: 'hero', frame: 8 },
    { key: 'hero', frame: 9, duration: 40 },   // anticipación corta (ms, sustituye a msPerFrame en 3.90)
    { key: 'hero', frame: 10, duration: 180 }, // fotograma de impacto sostenido
    { key: 'hero', frame: 11 },
  ],
  frameRate: 12,   // o duration (ms totales); si das los dos manda frameRate [M]
  repeat: 0,       // -1 = bucle infinito
});
this.anims.createFromAseprite('paladin');

const s = this.add.sprite(200, 300, 'hero');
s.play('attack').chain('idle');             // al terminar attack pasa a idle
s.anims.timeScale = 1.5;                    // solo este sprite

// "callback por fotograma": golpe y sonido en el fotograma 10
s.on(Phaser.Animations.Events.ANIMATION_UPDATE,
  (anim: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
    if (anim.key === 'attack' && frame.textureFrame === 10) {
      this.sound.play('whoosh');
      hitbox.setActive(true);
    }
  });
s.on(Phaser.Animations.Events.ANIMATION_COMPLETE_KEY + 'attack', () => hitbox.setActive(false)); // 'animationcomplete-attack' [M: forma del nombre]
```

### Inferences
- Para ligar golpes/sonidos a fotogramas, comparar `frame.textureFrame` (nombre o número del fotograma en la textura) es más robusto que `frame.index`, porque no depende de si el índice empieza en 0 o 1.
- Como pueden llegar varios `animationupdate` en un mismo frame de juego (o saltarse fotogramas si `skipMissedFrames` está activo, que es el valor por defecto [M]), la lógica de juego crítica (daño) no debería depender solo de "ver" un fotograma concreto: mejor un temporizador lógico o marcar "golpe ya aplicado" al entrar en cualquier fotograma ≥ el de impacto.
- Para personajes dibujados como SVG por código, la animación por fotogramas equivale a generar N texturas (o un atlas) con poses distintas: es justo lo que ya hace el proyecto con las "4 caras" del mochi; se pueden registrar como animación con `frames: [{ key: 'cara_parpadeo' }, { key: 'cara_normal' }]` usando texturas distintas por fotograma (el tipo `AnimationFrame` admite `key` por fotograma [V]).

### Gaps
- Firma exacta de los argumentos de los listeners (`(animation, frame, gameObject, frameKey)`) y nombre literal `'animationcomplete-' + key`: recordados, no releídos en esta sesión (están en el JSDoc de `Phaser.Animations.Events` en [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts)).
- Comportamiento exacto de `duration` por fotograma en 3.60–3.88 (creo que se *sumaba* a `msPerFrame`): no verificado; solo consta que 3.90 lo corrigió (#7070).
- Detalles del export de Aseprite (opciones exactas del diálogo) no verificados en esta sesión.

## 2. Animación "marioneta" con tweens y Containers (cutout), Timeline, easings, Mesh/Rope/Plane

### Takeaway
Con Containers anidados como "huesos", `setOrigin` como pivote y `this.tweens` / `this.add.timeline` se consigue animación cutout sin dependencias ni licencias; lo que **no** hay en Phaser 3.90 es skew ni deformación de malla en sprites normales (solo `Mesh`/`Plane`/`Rope`, WebGL-only, y `Mesh`/`Plane` desaparecen en Phaser 4). Es la vía natural para personajes simples tipo mochi; se queda corta frente a Spine en mezcla automática entre animaciones, IK, mallas y herramientas de autor.

### Cited Findings
- **Container** [V] (JSDoc oficial): el punto de transformación de un Container es 0×0 y "cannot be changed"; los hijos se pintan "in the order in which they exist within the Container" y se reordenan con `MoveUp`, `MoveDown`, `SendToBack`…; "Containers can include other Containers for deeply nested transforms"; los hijos de un Container no pueden tener máscara; coste: "They add additional processing overhead into every one of their children. The deeper you nest them, the more the cost escalates… You also lose the ability to set the display depth of Container children… don't use them for the sake of it" — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~16816).
- **Orden dentro de un Container** [V]: `container.sort(property: string, handler?)` existe — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~17015). [M] También `bringToTop`, `sendToBack`, `moveUp`, `moveDown`, `moveAbove`, `moveBelow`, `addAt`. `setDepth` en un hijo no cambia su orden dentro del Container.
- **Tweens** [V]: `this.tweens.add(config)`; `this.tweens.chain(config: TweenChainBuilderConfig): TweenChain`; `this.tweens.addCounter(config: NumberTweenBuilderConfig): Tween`; `this.tweens.stagger(value: number | number[], config: StaggerConfig)`; `killTweensOf(target)`, `getTweensOf(target)`, `isTweening(target)`, `pauseAll()`, `resumeAll()`, `setGlobalTimeScale(value)`; por tween `tween.setTimeScale(value)` ("This value is multiplied by the TweenManager.timeScale") — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~115139, ~116535-116835).
- **Claves de `TweenBuilderConfig`** [V]: `targets, delay, duration, ease, easeParams, hold, repeat, repeatDelay, yoyo, flipX, flipY, completeDelay, loop, loopDelay, paused, props, callbackScope, onComplete, onLoop, onRepeat, onStart, onStop, onUpdate, onYoyo, onActive` (+ sus `…Params`) y `persist?: boolean` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~80112-80444).
- **Claves de `TweenChainBuilderConfig`** [V]: `targets, delay, completeDelay, loop, loopDelay, paused, tweens: TweenBuilderConfig[], callbackScope, onComplete, onLoop, onStart, onStop, onActive…` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~80496).
- **Funciones por objetivo** [V]: un valor de propiedad puede ser función `(target, key, value, targetIndex, totalTargets, tween) => number` (tipos `GetEndCallback` / `GetActiveCallback`) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~80126).
- **Stagger** [V] `StaggerConfig`: `{ start?: number, ease?: string | Function, from?: 'first' | 'last' | 'center' | number, grid?: [w, h] }` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~80273).
- **Counter** [V] `NumberTweenBuilderConfig`: `from, to, delay, duration, ease, easeParams, hold, repeat, repeatDelay, yoyo, completeDelay, loop, loopDelay, paused, onUpdate…` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~80130). [M] El valor se lee con `tween.getValue()`.
- **Nombres de easing válidos como string** [V] (mapa completo en el código): `Power0…Power4, Linear, Quad, Cubic, Quart, Quint, Sine, Expo, Circ, Elastic, Back, Bounce, Stepped` y las variantes `X.easeIn`, `X.easeOut`, `X.easeInOut` para `Quad, Cubic, Quart, Quint, Sine, Expo, Circ, Elastic, Back, Bounce` — [EaseMap.js v3.90.0](https://github.com/phaserjs/phaser/blob/v3.90.0/src/math/easing/EaseMap.js). El JSDoc de `StaggerConfig` usa además la forma `'sine.inout'` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts).
- **Funciones de easing** [V] (namespace `Phaser.Math.Easing`): `Back.In/Out/InOut(v, overshoot?)`, `Elastic.In/Out/InOut(v, amplitude?, period?)`, `Stepped(v, steps?)`, `Bounce, Circular, Cubic, Expo, Quadratic, Quartic, Quintic, Sine`, `Linear(v)`. `ease` admite `string | Function`, y `easeParams: any[]` pasa los parámetros extra — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~69351).
- **Timeline** [V]: `this.add.timeline(config: TimelineEventConfig | TimelineEventConfig[]): Phaser.Time.Timeline`. Claves exactas de cada evento: `at` (ms desde 0), `in` (ms desde el tiempo actual; anula `at`), `from` (ms tras el evento anterior; anula `at` e `in`), `run` (función), `loop` (función al repetir), `event` (nombre de evento que emite el Timeline), `target` (ámbito de `run` y destino de `set`), `once`, `stop`, `tween` (config o instancia de Tween/TweenChain), `set` (propiedades a fijar en `target`), `sound` (clave o `{ key, config }`) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~21741, ~79971).
- **Métodos de Timeline** [V]: `play(fromStart?)`, `pause()`, `resume()`, `stop()`, `reset(loop?)`, `repeat(amount?: number | boolean)`, `add(config)`, `clear()`, `isPlaying()`, `getProgress()`. Hay que llamar a `timeline.play()` (no arranca solo); bucle: `timeline.repeat().play()` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~114324-114432).
- **Trampa de Timeline** [V]: `timeline.timeScale` "doesn't affect the delta time scale of any Tweens created by the Timeline. You will have to set the timeScale of each Tween or the Tween Manager" — [Timeline.js v3.90.0](https://github.com/phaserjs/phaser/blob/v3.90.0/src/time/Timeline.js).
- **Arreglo en 3.90** [V]: "Chained tweens persist correctly after calling `Phaser.Tweens.BaseTween#stop`" (#7048) — [CHANGELOG v3.90](https://raw.githubusercontent.com/phaserjs/phaser/v3.90.0/changelog/3.90/CHANGELOG-v3.90.md).
- **Skew** [V]: en todo `phaser.d.ts` de 3.90 la palabra "skew" solo aparece en `DOMElement` (`skewX`, `skewY`, `setSkew`). Sprites, Images y Containers **no** tienen skew — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~18086).
- **Mesh** [V]: "its primary use is for displaying more complex Sprites, or Sprites where you need fine-grained control over the vertex positions… special effects involving vertex warping"; sin depth buffer; entra en el batch de WebGL — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~26017).
- **Plane** [V]: rejilla de celdas con textura, vértices ajustables uno a uno, admite el componente de animación, "WebGL only", "origin is always 0.5 x 0.5 and cannot be changed" — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~33036).
- **Rope** [V]: textura estirada a lo largo de una tira de vértices (horizontal o vertical) con color/alpha por vértice; "WebGL only"; origen fijo 0.5 — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~36683).
- **Phaser 4** [V]: el changelog de v4.0.0 lista como eliminados "The `Mesh` Game Object" y "The `Plane` Game Object" (Rope no se menciona) — [CHANGELOG v4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).

```ts
// Marioneta: cuerpo (container raíz) -> brazo (container con pivote en el hombro) -> mano
const body = this.add.container(400, 500);
const torso = this.add.image(0, 0, 'torso').setOrigin(0.5, 1);       // pivote en los pies
const arm = this.add.container(30, -90);                              // posición del hombro
arm.add(this.add.image(0, 0, 'brazo').setOrigin(0.1, 0.5));           // la imagen pivota por su extremo
body.add([torso, arm]);                                               // orden del array = orden de pintado

// Cadena: anticipación -> golpe -> recuperación
this.tweens.chain({
  targets: arm,
  tweens: [
    { rotation: -0.6, duration: 120, ease: 'Sine.easeOut' },
    { rotation: 1.2,  duration: 70,  ease: 'Cubic.easeIn' },
    { rotation: 0,    duration: 260, ease: 'Back.easeOut', easeParams: [2.5] },
  ],
});

// Squash & stretch con ease propio
this.tweens.add({ targets: body, scaleX: 1.25, scaleY: 0.75, duration: 90, yoyo: true,
                  ease: (t: number) => 1 - (1 - t) * (1 - t) });

// Timeline: coreografía con tiempos absolutos y relativos
const tl = this.add.timeline([
  { at: 0,     tween: { targets: body, y: 470, duration: 150, ease: 'Quad.easeOut' } },
  { at: 150,   run: () => this.cameras.main.shake(80, 0.004), sound: 'pum' },
  { from: 200, target: torso, set: { alpha: 0.6 } },
  { from: 100, event: 'GOLPE_TERMINADO' },
]);
tl.on('GOLPE_TERMINADO', () => { /* lógica */ });
tl.play();

// Counter para valores que no son propiedades (p. ej. parámetro de un arco dibujado)
this.tweens.addCounter({ from: 0, to: 1, duration: 400, ease: 'Sine.easeInOut',
  onUpdate: tw => drawSmile(tw.getValue()) });

// Stagger: ola sobre varios objetos
this.tweens.add({ targets: mochis, y: '-=20', yoyo: true, duration: 200,
                  delay: this.tweens.stagger(60, { from: 'center' }) });
```

### Inferences
- **Pivote**: como el Container siempre pivota en (0,0), el patrón es "container en la articulación + imagen hija desplazada/con `setOrigin`". Para una pieza suelta basta `setOrigin` en la propia Image.
- **Orden de pintado**: dentro de un container no hay depth; si un brazo debe pasar de delante a detrás del cuerpo a mitad de animación, hay que reordenar la lista (`moveAbove`/`sendToBack`) en un `run` del Timeline, o usar dos imágenes (brazo-delante/brazo-detrás) y alternar `visible`.
- **Sin skew ni malla**: el cizallado se simula combinando rotación + escala no uniforme en dos containers anidados (rotar el padre, escalar el hijo, contrarrotar), o con `Plane`/`Rope` (p. ej. cola, pelo, bandera, "gelatina"). Como `Mesh`/`Plane` se eliminan en Phaser 4, apoyarse en ellos crea deuda de migración; `Rope` parece sobrevivir (no figura en la lista de eliminados).
- **Tweens vs. esqueleto real**: Pros de tweens: cero dependencias, cero licencia, arte generado por código, control total, fácil de mezclar con muelles/física propia (como ya hace `Customer.ts`). Contras: no hay *crossfade* automático entre poses (hay que matar tweens y tweenear desde el valor actual), no hay IK, ni mallas, ni editor visual; las animaciones viven en código; muchos tweens simultáneos sobre muchas piezas multiplican objetos y callbacks.
- Para interrupciones limpias: `this.tweens.killTweensOf(pieza)` y lanzar el tween nuevo desde el estado actual (los tweens leen el valor inicial al arrancar), lo que da una "mezcla" natural barata.

### Gaps
- No se verificó en esta sesión qué pasa exactamente con un tween al completarse (en 3.60+ se destruye salvo `persist: true` [M]); solo se confirmó que la clave `persist` existe.
- No hay fuente oficial que cuantifique el coste de anidar Containers más allá del aviso cualitativo del JSDoc.
- Aceptación de nombres de ease en minúsculas (`'sine.inout'`, `'back.out'`) vista solo en un ejemplo del JSDoc; no se revisó `GetEaseFunction`.

## 3. Spine en Phaser (runtime oficial de Esoteric Software)

### Takeaway
A diciembre de 2026 el paquete correcto para Phaser 3.60–3.90 es **`@esotericsoftware/spine-phaser-v3`** (última: **4.3.13**, para datos del editor Spine 4.3; etiqueta `v4.2-latest` = 4.2.120 para datos 4.2); existe **`@esotericsoftware/spine-phaser-v4`** para Phaser 4. La versión mayor.menor del runtime debe coincidir con la del editor que exportó los datos, y hace falta licencia de Spine para distribuir un juego que lo use.

### Cited Findings
- **Paquetes y versiones en npm** [V] (consultado el 2026-12-05):
  - `@esotericsoftware/spine-phaser-v3`: `latest` = 4.3.13 (publicada 2026-07-24), `v4.2-latest` = 4.2.120 (2026-08-30), creado 2025-04-16; `peerDependencies: phaser ^3.60.0`; depende de `spine-core`, `spine-webgl`, `spine-canvas` de la misma versión — [npm spine-phaser-v3](https://www.npmjs.com/package/@esotericsoftware/spine-phaser-v3).
  - `@esotericsoftware/spine-phaser-v4`: 4.3.13; `peerDependencies: phaser ^4.2.1` — [npm spine-phaser-v4](https://www.npmjs.com/package/@esotericsoftware/spine-phaser-v4).
  - `@esotericsoftware/spine-phaser` (nombre antiguo, sin sufijo): su etiqueta `latest` apunta a **4.1.56** (peer `phaser ^3.60.0`) — [npm spine-phaser](https://www.npmjs.com/package/@esotericsoftware/spine-phaser). **Trampa**: `npm i @esotericsoftware/spine-phaser` instala hoy un runtime 4.1.
- **Compatibilidad editor↔runtime** [V]: "spine-ts works with data exported from Spine 4.3.xx" (rama 4.3) — [spine-ts README, rama 4.3](https://github.com/EsotericSoftware/spine-runtimes/blob/4.3/spine-ts/README.md). Por tanto: datos 4.3 → runtime 4.3.x; datos 4.2 → `@esotericsoftware/spine-phaser-v3@4.2.120`; datos 4.1 → `@esotericsoftware/spine-phaser@4.1.x`.
- **Licencia** [V]: "it is permitted to integrate the Spine Runtimes into software… provided that each user of the Products must obtain their own Spine Editor license and redistribution of the Products in any form must include this license and copyright notice" (Spine Runtimes License Agreement, actualizado el 5-abr-2025) — archivo `LICENSE` del paquete [spine-phaser-v3@4.3.13](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/LICENSE). El README añade que se puede evaluar gratis y que distribuir software con los runtimes requiere licencia de Spine propia — [spine-ts README](https://github.com/EsotericSoftware/spine-runtimes/blob/4.3/spine-ts/README.md).
- **Registro del plugin** [V] (ejemplo oficial): plugin de escena `{ key: "spine.SpinePlugin", plugin: spine.SpinePlugin, mapping: "spine" }` en `config.plugins.scene` — [ejemplo oficial typescript/index.ts](https://github.com/EsotericSoftware/spine-runtimes/blob/4.3/spine-ts/spine-phaser-v3/example/typescript/index.ts).
- **Cargadores** [V]: `this.load.spineSkeleton(key, url, { format?: "json" | "binary", xhrSettings? })`, `this.load.spineJson(key, url, xhrSettings?)`, `this.load.spineBinary(key, url, xhrSettings?)`, `this.load.spineAtlas(key, url, options? | xhrSettings?)` — [SP](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/index.d.ts).
- **Creación** [V]: `this.add.spine(x, y, dataKey, atlasKey, options? | boundsProvider?): SpineGameObject` y `this.make.spine({ x?, y?, dataKey, atlasKey, boundsProvider? }, addToScene?)`; además `this.spine` (el plugin) expone `getSkeletonData(dataKey, atlasKey)`, `createSkeleton(...)`, `isAtlasPremultiplied(atlasKey)` — [SP](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/index.d.ts); [SpinePlugin.d.ts](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpinePlugin.d.ts).
- **SpineGameObject** [V]: campos `skeleton: Skeleton`, `animationState: AnimationState`, `animationStateData: AnimationStateData`, `boundsProvider`, `skeletonPhysics`, callbacks `beforeUpdateWorldTransforms` / `afterUpdateWorldTransforms`, métodos `updatePose(delta ms)`, `updateSize()`, `skeletonToGame(point)`, `gameToSkeleton(point)`, `gameToBone(point, bone)` (los antiguos `skeletonToPhaserWorldCoordinates` etc. están *deprecated*) — [SpineGameObject.d.ts](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpineGameObject.d.ts).
- **Bounds** [V]: `AABBRectangleBoundsProvider(x, y, width, height)`, `SetupPoseBoundsProvider(clipping?)`, `SkinsAndAnimationBoundsProvider(animation: string | null, skins?: string[], timeStep?, clipping?)` — [SpineGameObjectBounds.d.ts](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpineGameObjectBounds.d.ts).
- **Reproducir y mezclar** [V] (spine-core 4.3.13): `animationState.setAnimation(trackIndex, name | Animation, loop?) : TrackEntry`; `addAnimation(trackIndex, name, loop?, delay?)` (cola); `setEmptyAnimation(track, mixDuration?)`, `addEmptyAnimation(track, mixDuration?, delay?)`, `setEmptyAnimations(mixDuration?)`, `clearTrack(i)`, `clearTracks()`; `animationState.timeScale`; mezclas: `animationStateData.defaultMix` (segundos) y `animationStateData.setMix(fromName, toName, duration)`; por entrada: `entry.mixDuration`, `entry.setMixDuration(mixDuration, delay?)`, `entry.timeScale`, `entry.alpha`, `entry.listener` — [SC](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/AnimationState.d.ts); [AnimationStateData.d.ts](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/AnimationStateData.d.ts).
- **Eventos** [V]: `animationState.addListener({ start?, interrupt?, end?, dispose?, complete?, event? })`, `removeListener(l)`; `event(entry: TrackEntry, event: Event)` recibe los eventos definidos por el animador en el editor — [SC](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/AnimationState.d.ts).
- **Skins y pose (API 4.3)** [V]: `skeleton.setSkin(skinName: string)` / `setSkin(skin: Skin | null)` (en 4.3 `setSkinByName` es **privado**), `skeleton.setupPose()`, `setupPoseBones()`, `setupPoseSlots()`, `findBone(name)`, `findSlot(name)`, `setAttachment(slotName, placeholder)`, `getBoundsRect()`, `updateWorldTransform(physics: Physics)`; skins compuestos: `new Skin(name)` + `skin.addSkin(otra)` — [Skeleton.d.ts](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/Skeleton.d.ts); [Skin.d.ts](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/Skin.d.ts).
- **Novedades 4.3 en spine-ts** [V]: restricciones "slider" (`Slider`, `SliderData`, `SliderTimeline`) y nuevo "pose system" (`BoneLocal`, `BonePose`, `Pose`, `Posed`…) — [CHANGELOG spine-runtimes 4.3](https://github.com/EsotericSoftware/spine-runtimes/blob/4.3/CHANGELOG.md).
- **Tiempo** [V]: el objeto se actualiza en `preUpdate(time, delta)` con `delta / 1000` → no le afectan `this.tweens.timeScale`, `this.anims.globalTimeScale` ni `this.time.timeScale`; su velocidad se controla con `animationState.timeScale` — [SpineGameObject.js 4.3.13](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpineGameObject.js).
- **Render y batching** [V]: al pintar un Spine en WebGL el plugin hace `renderer.pipelines.clear()` → `sceneRenderer.begin()` → `drawSkeleton` → `sceneRenderer.end()` → `renderer.pipelines.rebind()`; usa `renderer.newType` para no reabrir el batch entre objetos Spine consecutivos — [SpineGameObject.js 4.3.13](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpineGameObject.js).
- **Canvas** [V]: `spine-canvas` "doesn't support mesh attachments, clipping attachments, or two-color tinting"; `spine-webgl` soporta todo — [spine-ts README](https://github.com/EsotericSoftware/spine-runtimes/blob/4.3/spine-ts/README.md).
- **Plugin antiguo de Phaser** [V]: `phaser@3.90.0` todavía incluye en npm las carpetas `plugins/spine` y `plugins/spine4.1` (`SpinePlugin.js`, `SpineCanvasPlugin.js`…) — [contenido del paquete phaser@3.90.0](https://unpkg.com/browse/phaser@3.90.0/plugins/). El changelog de Phaser 4 dice: "The Spine 3 and Spine 4 plugins will no longer be updated" y recomienda "the official Phaser Spine plugin created by Esoteric Software" — [CHANGELOG v4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).
- **Diferencias con el plugin antiguo** [M]: el antiguo cargaba con `this.load.spine(key, json, atlas, preMultipliedAlpha)` y creaba con `this.add.spine(x, y, key, animationName, loop)`, con métodos envoltorio (`play`, `setAnimation`, `setSkinByName`) y `SpineContainer`; el oficial separa datos y atlas (`dataKey`, `atlasKey`) y expone directamente la API de spine-core (`animationState`, `skeleton`). No verificado en esta sesión.
- **Phaser 4 (estado 2026)** [V]: v4.0.0 "Caladan" salió el 2026-04-10; 4.1.0 el 2026-04-30; 4.2.0 el 2026-06-19; 4.2.1 el 2026-07-09 y es la etiqueta `latest` de npm (¡`npm i phaser` instala ya 4.x!). Phaser 3.90.0 es del 2025-05-23 y no hay versiones 3.x posteriores en npm — [npm phaser](https://www.npmjs.com/package/phaser); [gamedev.net: Phaser v4.2.1](https://gamedev.net/news/4825-phaser-v421-released/).

```ts
import * as Phaser from 'phaser';
import { SpinePlugin, SkinsAndAnimationBoundsProvider, Skin } from '@esotericsoftware/spine-phaser-v3';

class Demo extends Phaser.Scene {
  preload() {
    this.load.spineBinary('hero-data', 'assets/hero.skel');   // o spineJson('hero-data', 'assets/hero.json')
    this.load.spineAtlas('hero-atlas', 'assets/hero-pma.atlas'); // el .png se carga solo desde el atlas
  }
  create() {
    const hero = this.add.spine(400, 500, 'hero-data', 'hero-atlas',
      new SkinsAndAnimationBoundsProvider('idle', ['default']));
    hero.animationStateData.defaultMix = 0.15;                 // segundos de crossfade por defecto
    hero.animationStateData.setMix('run', 'jump', 0.08);
    hero.animationState.setAnimation(0, 'idle', true);         // pista 0: cuerpo
    hero.animationState.setAnimation(1, 'blink', true);        // pista 1: capa encima
    const atk = hero.animationState.setAnimation(0, 'attack', false);
    hero.animationState.addAnimation(0, 'idle', true, 0);      // en cola al acabar
    hero.animationState.addListener({
      event: (entry, ev) => { if (ev.data.name === 'hit') this.onHit(); },
      complete: entry => { /* fin de un ciclo */ },
    });
    hero.skeleton.setSkin('ninja'); hero.skeleton.setupPoseSlots();   // API 4.3
    hero.animationState.timeScale = 0.2;                       // cámara lenta solo de este personaje
  }
  onHit() {}
}
new Phaser.Game({ type: Phaser.WEBGL, width: 1280, height: 720, scene: [Demo],
  plugins: { scene: [{ key: 'spine.SpinePlugin', plugin: SpinePlugin, mapping: 'spine' }] } });
```

### Inferences
- Para un proyecto en Phaser 3.90 que quiera Spine: `npm i @esotericsoftware/spine-phaser-v3` (fijando versión exacta) y exportar desde el editor con la misma mayor.menor. Si más adelante se migra a Phaser 4, se cambia al paquete `-v4` con la misma API de `animationState`/`skeleton`.
- Cada bloque de objetos Spine rompe el batch de sprites de Phaser (flush + rebind de pipelines): conviene agrupar los Spine contiguos en profundidad en vez de intercalarlos con sprites normales.
- Spine no encaja con "personajes dibujados como SVG por código": exige editor de pago, atlas PNG y flujo de arte externo. Su ventaja real (mezcla, IK, mallas, eventos de autor) compensa solo si hay un animador usando el editor.
- Código escrito para 4.2 (`setToSetupPose`, `setSkinByName`) necesita cambios al pasar a 4.3 (`setupPose`, `setSkin`): 4.3 reorganizó la API de pose.

### Gaps
- La guía oficial `esotericsoftware.com/spine-phaser` y la página de licencias/precios no fueron accesibles (dominio bloqueado): no se confirmó el texto de la guía (p. ej. recomendaciones sobre alpha premultiplicado, uso dentro de Containers, o si soporta `preFX`/`postFX`) ni los precios actuales de Spine Essential/Professional.
- No se verificó la sección TypeScript completa del changelog 4.2/4.3 (archivo truncado), así que la lista de renombrados 4.2→4.3 es parcial (lo confirmado sale de los `.d.ts` de 4.3.13).
- Coste por frame de un esqueleto Spine: no se encontró medición oficial (ver sección 7).

## 4. DragonBones, Rive y alternativas gratuitas de principio a fin

### Takeaway
No hay evidencia de un plugin de DragonBones para Phaser 3.90 mantenido en 2026: los paquetes de npm son antiguos o vacíos. Las vías gratuitas realistas son (a) hojas de sprites exportadas desde cualquier herramienta, (b) rig propio en JSON + tweens/containers, y (c) Rive (runtime MIT) pintado en un canvas que se registra como textura de Phaser — viable pero es integración artesanal sin plugin oficial.

### Cited Findings
- **`dragonbones-phaser`** [V]: versión 0.1.0, última modificación 2022-04-29, depende de `phaser ^3.19.0` y `libdragonbones ^0.1.4`, licencia Apache-2.0 — [npm dragonbones-phaser](https://www.npmjs.com/package/dragonbones-phaser).
- **`phaser-dragonbones`** [V]: una única versión (0.0.3), descripción "Phaser plugin for DragonBones animator"; su README solo remite al repositorio oficial DragonBonesJS — [npm phaser-dragonbones](https://www.npmjs.com/package/phaser-dragonbones); [README](https://github.com/raksa/phaser-dragonbones).
- **Repositorio oficial DragonBonesJS** [V]: licencia MIT; motores listados: Egret, PixiJS, Phaser, Hilo, Cocos Creator; 416 commits, sin "releases" publicadas, 68 issues y 14 PR abiertos; copyright "2012-2025"; el README dice "Highly suggest use LoongBones to create animation" — [github.com/DragonBones/DragonBonesJS](https://github.com/DragonBones/DragonBonesJS).
- **Rive runtime web** [V]: `@rive-app/canvas` 2.57.1 (publicado 2026-12-02), licencia MIT, sin dependencias; "High-level Rive API using CanvasRenderingContext2D"; pensado para muchos canvas a la vez porque no consume contextos WebGL; soporta vectores, imágenes raster y deformación de malla; descarga el WASM por su cuenta — [npm @rive-app/canvas](https://www.npmjs.com/package/@rive-app/canvas); [README del paquete](https://github.com/rive-app/rive-wasm/blob/master/js/npm/canvas/README.md). También existen `@rive-app/webgl2` (2.57.1), `@rive-app/canvas-lite`, `@rive-app/webgl2-threads` y `@rive-app/webgpu` — [npm @rive-app/webgl2](https://www.npmjs.com/package/@rive-app/webgl2); [rive-wasm README](https://github.com/rive-app/rive-wasm/blob/master/README.md).
- **API de bajo nivel de Rive** [V]: el README menciona "a low-level API that allows you to drive your own render loop" para manejar varios artboards/animaciones/máquinas de estado en un canvas; docs en `rive.app/docs/runtimes/web/web-js` — [rive-wasm README](https://github.com/rive-app/rive-wasm/blob/master/README.md).
- **Canvas como textura en Phaser** [V]: `this.textures.addCanvas(key, source: HTMLCanvasElement, skipCache?): CanvasTexture | null` y `canvasTexture.refresh()` (resube el canvas a la GPU) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~106933, ~108464).

```ts
// Esquema (no probado) de Rive -> textura Phaser
import { Rive } from '@rive-app/canvas';
const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
const r = new Rive({ src: 'mochi.riv', canvas: cv, autoplay: true, stateMachines: 'Main' }); // [M] parámetros de la API de alto nivel
const tex = this.textures.addCanvas('mochi-rive', cv)!;
const img = this.add.image(400, 300, 'mochi-rive');
this.events.on('postupdate', () => tex.refresh());   // subir el canvas a GPU cada frame (coste: una subida de textura por personaje y frame)
```

### Inferences
- Un `refresh()` por frame y por personaje implica subir una textura entera a la GPU cada vez: aceptable para 1–5 personajes de ~256 px, mala idea para decenas, sobre todo en móvil.
- Rive con su bucle propio (`autoplay`) no respeta el hit stop ni el `timeScale` de Phaser; para sincronizarlo haría falta la API de bajo nivel (avanzar la máquina de estados con el `delta` de Phaser).
- "Rig JSON propio + tweens" es la opción que mejor encaja con arte SVG generado por código: un JSON por animación con pistas `{ pieza, propiedad, t, valor, ease }` que se traduce a `this.add.timeline([...])`; es gratis, determinista y testeable. Es esencialmente lo que ya hace el proyecto con el mochi por piezas.
- Hojas de sprites exportadas (DragonBones/LoongBones, Blender, Godot, o renders propios de los SVG a un atlas) funcionan en cualquier versión de Phaser con la API de la sección 1, a costa de memoria de textura y sin mezcla.

### Gaps
- No se pudo comprobar la carpeta `Phaser/3.x` del repo DragonBonesJS ni contra qué versión de Phaser 3 se compiló por última vez ([M]: se hizo para Phaser ~3.12–3.2x y no se ha actualizado para el pipeline de 3.50/3.60+). Tampoco la fecha del último commit.
- No se pudo leer la documentación de Rive (`rive.app`) para confirmar parámetros exactos (`src`, `canvas`, `autoplay`, `stateMachines`, `onLoad`) ni el modelo de precios del editor de Rive en 2026 (el runtime es MIT; el editor tiene planes de pago para ciertas funciones [M]).
- No se encontró ningún plugin Rive↔Phaser oficial o mantenido (búsqueda web no disponible; ausencia no confirmada).

## 5. Máquinas de estados para animación en TypeScript

### Takeaway
No hace falta librería: un `enum`/unión de strings + tabla de estados con `enter/update/exit` y una prioridad numérica por estado cubre personajes de juego; los eventos de animación (Phaser o Spine) deben traducirse a eventos de juego en un único punto, y la lógica (daño, turnos) no debe depender de que la animación llegue a pintarse.

### Cited Findings
- Puntos de enganche disponibles en Phaser 3.90 [V]: `ANIMATION_START/UPDATE/REPEAT/COMPLETE/COMPLETE_KEY/STOP/RESTART` en sprites; callbacks `onStart/onUpdate/onComplete/onStop/onYoyo/onRepeat/onLoop` en tweens; `event` y `run` en Timeline (el Timeline es un `EventEmitter`) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts).
- En Spine [V]: `start`, `interrupt`, `end`, `dispose`, `complete`, `event` por `AnimationState` o por `TrackEntry.listener` — [SC](https://unpkg.com/@esotericsoftware/spine-core@4.3.13/dist/AnimationState.d.ts).
- Si una animación de Phaser se corta, se emite `ANIMATION_STOP` y **no** `ANIMATION_COMPLETE` [V] — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~2442).

```ts
type St = 'idle' | 'walk' | 'attack' | 'hurt' | 'dead';
interface StateDef { priority: number; enter(): void; update?(dt: number): void; exit?(): void; }

class AnimFSM {
  private cur: St = 'idle';
  private locked = false;                       // true mientras dure una animación no interrumpible
  constructor(private defs: Record<St, StateDef>) { defs.idle.enter(); }
  /** Cambia si no está bloqueado o si el nuevo estado tiene MÁS prioridad. */
  request(next: St): boolean {
    if (next === this.cur) return false;
    if (this.locked && this.defs[next].priority <= this.defs[this.cur].priority) return false;
    this.defs[this.cur].exit?.();
    this.cur = next; this.locked = false;
    this.defs[next].enter();
    return true;
  }
  lock() { this.locked = true; }
  unlock(fallback: St = 'idle') { this.locked = false; this.request(fallback); }
  update(dt: number) { this.defs[this.cur].update?.(dt); }
}
// prioridades típicas: idle 0 < walk 1 < attack 2 < hurt 3 < dead 4
// attack.enter: fsm.lock(); sprite.play('attack'); sprite.once('animationcomplete-attack', () => fsm.unlock());
// attack.exit:  sprite.off('animationcomplete-attack'); tweens.killTweensOf(piezas);  // limpiar SIEMPRE en exit
```

### Inferences
- **Prioridades de interrupción**: `hurt` y `dead` deben poder cortar `attack`; `walk` no. Con una prioridad numérica por estado + bandera `locked` se resuelve sin tabla de transiciones completa.
- **Limpieza en `exit`**: como un corte emite `STOP` y no `COMPLETE`, cualquier listener `once('animationcomplete…')` de un estado interrumpido queda colgado; hay que quitarlo en `exit` (y `killTweensOf` las piezas) para evitar "desbloqueos fantasma".
- **Separar lógica y presentación**: en un juego con simulación determinista (como `src/logic/` del proyecto, que devuelve eventos desde `Simulation.step()`), la FSM de animación es solo consumidora de eventos; el resultado del juego nunca espera a un `animationcomplete`. Esto además permite saltarse o acelerar animaciones.
- **Capas**: cara (parpadeo, mirar) y cuerpo (muelle, salto) como dos FSM pequeñas independientes es más simple que una FSM con el producto de estados; equivale a las "pistas" de Spine.
- XState aporta estados jerárquicos/paralelos y visualización, pero para 5–10 estados por personaje es sobredimensionado en peso y ceremonia; una clase de ~40 líneas como la anterior es suficiente (opinión, sin fuente).

### Gaps
- No se consultaron fuentes externas sobre librerías de FSM (XState, etc.) ni su tamaño/versión en 2026; la valoración "sobredimensionado" es criterio propio.

## 6. "Juice": hit stop, cámara, flashes, partículas, FX

### Takeaway
En Phaser 3.90 el tiempo está repartido en **varios relojes independientes** (animaciones, tweens, reloj de escena, física, timelines, partículas, Spine), así que un hit stop global exige tocarlos todos; ojo a que `physics.world.timeScale` va **al revés** (2 = mitad de velocidad). Cámara (`shake`, `flash`, `zoomTo`), `setTintFill`, partículas (`this.add.particles(x, y, textura, config)` devuelve directamente el emisor desde 3.60) y FX (`preFX`/`postFX`, solo WebGL) cubren el resto; en Phaser 4 `setTintFill` y el sistema FX cambian.

### Cited Findings
- **Relojes y sus escalas** [V]:
  - `this.anims.globalTimeScale` (el AnimationManager es global al juego) y `sprite.anims.timeScale` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~1089, ~1551).
  - `this.tweens.timeScale` / `this.tweens.setGlobalTimeScale(v)` (por escena), `tween.setTimeScale(v)`, `this.tweens.pauseAll()/resumeAll()`. El TweenManager tiene `maxLag = 500` ms (protección contra saltos) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~116425); [TweenManager.js v3.90.0](https://github.com/phaserjs/phaser/blob/v3.90.0/src/tweens/TweenManager.js).
  - `this.time.timeScale` (Clock de la escena): "Values higher than 1 increase the speed of time… A value of 0 freezes time and is effectively equivalent to pausing the Clock"; también `this.time.paused` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~114035).
  - `this.physics.world.timeScale` (Arcade): "1.0 = normal speed, 2.0 = half speed, 0.5 = double speed" (**inverso**) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~87206).
  - `timeline.timeScale` es propio y no afecta a los tweens que lanza — [Timeline.js v3.90.0](https://github.com/phaserjs/phaser/blob/v3.90.0/src/time/Timeline.js).
  - `emitter.timeScale` en cada ParticleEmitter — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~29758).
  - Spine: `animationState.timeScale` (usa el delta crudo de `preUpdate`) — [SpineGameObject.js](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpineGameObject.js).
- **Cámara** [V]: `cameras.main.shake(duration?, intensity?: number | Vector2, force?, callback?, context?)`; `flash(duration?, red?, green?, blue?, force?, callback?, context?)`; `fade(duration?, red?, green?, blue?, force?, callback?, context?)`; `zoomTo(zoom, duration?, ease?, force?, callback?, context?)`; `rotateTo(radians, shortestPath?, duration?, ease?, force?, callback?, context?)`; `startFollow(target, roundPixels?, lerpX?, lerpY?, offsetX?, offsetY?)` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~3555-3671). [M] Valores por defecto: shake 100 ms e intensidad 0.05; flash 250 ms en blanco; zoomTo 1000 ms 'Linear'. `force = true` reinicia el efecto aunque ya esté en marcha.
- **Tinte** [V]: `sprite.setTintFill(topLeft?, topRight?, bottomLeft?, bottomRight?)` (relleno plano, ideal para el "flash blanco" de impacto) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~11907). [M] `setTint` multiplica; `clearTint()` lo quita; los Containers no tienen tinte (hay que aplicarlo a cada hijo).
- **Phaser 4** [V]: "`tintFill` and `setTintFill()` are removed"; conversión: `foo.setTintFill(color)` → `foo.setTint(color).setTintMode(Phaser.TintModes.FILL)` — [CHANGELOG v4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).
- **Partículas** [V]: `this.add.particles(x?, y?, texture?, config?: ParticleEmitterConfig): ParticleEmitter` (devuelve el emisor, que es un GameObject); `emitter.explode(count?, x?, y?)`; `emitter.emitParticleAt(x?, y?, count?)`. Claves de config (lista completa del tipo): `active, blendMode, follow, frequency, gravityX, gravityY, maxParticles, maxAliveParticles, emitting, particleBringToTop, particleClass, radial, timeScale, accelerationX/Y, alpha, angle, bounce, delay, hold, lifespan, maxVelocityX/Y, moveToX/Y, quantity, rotate, scale, scaleX, scaleY, speed, speedX, speedY, tint, color, colorEase, x, y, emitZone, deathZone, bounds, followOffset, anim, frame, texture, reserve, advance, duration, stopAfter, sortCallback, sortProperty, sortOrderAsc, tintFill, emitCallback, deathCallback…` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~21054, ~30362). [M] El cambio a "emisor directo" (sin `ParticleEmitterManager`/`createEmitter`) es de 3.60; código anterior a 3.60 no compila.
- **Arreglos de partículas en 3.90** [V]: arrays RGB de `color` se limpian antes de repoblarse (#7069); funciones `moveTo` personalizadas vuelven a funcionar (#7063) — [CHANGELOG v3.90](https://raw.githubusercontent.com/phaserjs/phaser/v3.90.0/changelog/3.90/CHANGELOG-v3.90.md).
- **FX** [V]: `gameObject.preFX` y `gameObject.postFX` con `addGlow(color?, outerStrength?, innerStrength?, knockout?, quality?, distance?)` (`quality` y `distance` "Only available for PostFX… Cannot be changed post-creation"), `addBloom`, `addShine`, `addDisplacement`, `addBlur`, `addPixelate`, `addShadow`, `addVignette`, `addColorMatrix`, `addBarrel`, `addBokeh`, `addCircle`, `addGradient`…; "Only the following Game Objects support Pre FX: Image, Sprite, TileSprite, Text, RenderTexture, Video"; "All FX are WebGL only and do not have Canvas counterparts"; `preFX.setPadding(n)` añade margen para que glow/sombra no se corten — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~3759-3786, ~15132-15215). `Container` implementa `PostPipeline` (admite `postFX`, no `preFX`) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~16816).
- **FX en Phaser 4** [V]: "FX and Masks from Phaser v3 have been unified under a single system called **Filters**", aplicables a "any game object or scene camera"; los FX derivados `Bloom`, `Shine`, `Circle`, `Gradient` se sustituyen por Actions (`AddEffectBloom`, `AddEffectShine`) u objetos; el sistema de `Pipeline` de v3 se elimina en favor de *render nodes* — [CHANGELOG v4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).

```ts
/** Hit stop global: congela ~80 ms todo lo que anima en la escena (usa un timer del navegador, no this.time, que estará parado). */
function hitStop(scene: Phaser.Scene, ms = 80, spines: { animationState: { timeScale: number } }[] = []) {
  scene.anims.globalTimeScale = 0;          // OJO: global a todas las escenas
  scene.tweens.timeScale = 0;
  scene.time.timeScale = 0;
  if (scene.physics?.world) scene.physics.world.pause();   // [M] pause()/resume() de Arcade World; alternativa: timeScale grande
  spines.forEach(s => (s.animationState.timeScale = 0));
  window.setTimeout(() => {
    scene.anims.globalTimeScale = 1; scene.tweens.timeScale = 1; scene.time.timeScale = 1;
    scene.physics?.world?.resume();
    spines.forEach(s => (s.animationState.timeScale = 1));
  }, ms);
}
// Hit stop por objeto: sprite.anims.pause() / resume(); tween.pause() / resume(); o sprite.anims.timeScale = 0.

// Impacto completo
function impact(scene: Phaser.Scene, target: Phaser.GameObjects.Sprite, dmg: number) {
  target.setTintFill(0xffffff);
  scene.time.delayedCall(60, () => target.clearTint());
  scene.cameras.main.shake(90, 0.006);
  scene.cameras.main.flash(60, 255, 255, 255);
  scene.tweens.add({ targets: target, scaleX: 1.2, scaleY: 0.8, duration: 70, yoyo: true, ease: 'Quad.easeOut' });
  sparks.explode(12, target.x, target.y);                       // emisor creado una vez
  const t = scene.add.text(target.x, target.y - 40, String(dmg), { fontSize: '28px' }).setOrigin(0.5);
  scene.tweens.add({ targets: t, y: t.y - 50, alpha: 0, duration: 600, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
}
const sparks = this.add.particles(0, 0, 'chispa', {
  speed: { min: 120, max: 320 }, angle: { min: 0, max: 360 }, lifespan: 350,
  scale: { start: 1, end: 0 }, gravityY: 600, emitting: false,   // emitting:false => solo con explode()
});

// Estela / afterimage con pool
const ghosts = this.add.group({ classType: Phaser.GameObjects.Image, maxSize: 12 });
function ghost(src: Phaser.GameObjects.Sprite) {
  const g = ghosts.get(src.x, src.y, src.texture.key, src.frame.name) as Phaser.GameObjects.Image | null;
  if (!g) return;
  g.setActive(true).setVisible(true).setAlpha(0.5).setScale(src.scaleX, src.scaleY).setTint(0x88ccff);
  src.scene.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => ghosts.killAndHide(g) });
}
```

### Inferences
- `this.time.delayedCall` no sirve para *terminar* un hit stop si se ha puesto `this.time.timeScale = 0` (el reloj está congelado): usar `setTimeout`, o un reloj de otra escena, o no congelar `this.time` y congelar solo anims/tweens.
- El "shake" de cámara desplaza toda la vista; en un puzle con UI en la misma cámara conviene una segunda cámara para la UI, o sacudir solo el Container del tablero con un tween corto.
- Coste de FX: cada objeto con `preFX` se pinta primero a un render target propio y luego pasa por uno o varios shaders; `postFX` hace lo mismo tras el render normal y además corta el batch. En móvil hay que reservarlos para pocos objetos y momentos puntuales (un glow en el objeto seleccionado, un bloom en la pantalla de victoria), no para todos los sprites. (Derivado de cómo funciona el pipeline; sin cifra oficial.)
- Alternativa barata al glow/outline por shader para arte SVG generado por código: generar una segunda textura "silueta/halo" al hornear el SVG y mostrarla detrás con alpha — cuesta un sprite más, cero shaders, y sobrevive a la migración a Phaser 4.
- Squash-and-stretch frame-independiente con muelle propio (sección 8) suele sentirse mejor que tweens encadenados cuando hay interrupciones frecuentes.

### Gaps
- Valores por defecto de `shake`/`flash`/`zoomTo` y la existencia de `physics.world.pause()/resume()` son de memoria; las firmas sí están verificadas.
- No hay cifras oficiales del coste en ms de cada FX; no se pudo consultar la documentación de FX en `docs.phaser.io`.
- No se verificó si los objetos Spine del runtime oficial admiten `preFX`/`postFX` ni `setTintFill`.

## 7. Rendimiento

### Takeaway
En WebGL el coste lo dominan los cortes de batch (cambios de textura/pipeline/blend, FX, Spine, máscaras) y las subidas de textura, no el número bruto de sprites; por eso conviene meter las texturas SVG horneadas en pocos atlas, limitar FX y Containers anidados, y reciclar objetos con `Group`. No se encontraron cifras oficiales de "cuántos sprites" para 3.90; Phaser 4 añade `SpriteGPULayer` para cantidades muy grandes.

### Cited Findings
- **Config de render** [V]: `render: { antialias, roundPixels, pixelArt, powerPreference, batchSize, maxTextures, maxLights, mipmapFilter, autoMobilePipeline }`; el pipeline por defecto es 'MultiPipeline' ("See also 'autoMobilePipeline'") — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~5885-5960). [M] `batchSize` por defecto 4096 quads; el MultiPipeline mezcla varias texturas por batch (hasta las unidades que dé la GPU) y `autoMobilePipeline` cambia a un pipeline de una sola textura en móvil, donde los atlas importan más.
- **Tamaño máximo de textura** [V]: `this.renderer.getMaxTextureSize(): number` (WebGLRenderer) permite consultarlo en tiempo de ejecución — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~100436). [M] Regla práctica: no pasar de 4096×4096 por atlas para móviles (2048 para gama muy baja).
- **Containers** [V]: sobrecoste por hijo que crece con el anidamiento, "especially true for input events" — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~16816).
- **Pooling** [V]: `this.add.group({ classType, maxSize, runChildUpdate })`; `group.get(x?, y?, key?, frame?, visible?)` devuelve un miembro inactivo o crea uno (o `null` si se alcanzó `maxSize`); `group.getFirstAlive(...)`, `group.kill(obj)`, `group.killAndHide(obj)`, `createMultiple(config)` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~23041-23274).
- **SVG → textura** [V]: `this.load.svg(key, url, { width?, height?, scale? })`: "The SVG will be resized to this size before being rendered to a texture" (se rasteriza una vez al cargar) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~68042). Para SVG generado en código: `this.textures.addBase64(key, data)` (asíncrono; evento `'addtexture'` y constante `Phaser.Textures.Events.ADD_KEY`), `this.textures.addImage(key, HTMLImageElement)`, `this.textures.addCanvas(key, canvas)`, `this.textures.addSpriteSheet(key, source, config)` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~107639-108587).
- **Hornear en tiempo de ejecución** [V]: `RenderTexture` (`rt.drawFrame(key, frame?, x?, y?, alpha?, tint?)`, `rt.saveTexture(key): DynamicTexture`), `DynamicTexture`, `graphics.generateTexture(key, width?, height?)` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~22311, ~35053-35231). En Phaser 4: "`DynamicTexture` and `RenderTexture` must call `render()` to actually draw" — [CHANGELOG v4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).
- **Phaser 4** [V]: nuevo `SpriteGPULayer`, "a new high-performance game object optimized for rendering very large numbers of quads"; `roundPixels` pasa a `false` por defecto — [CHANGELOG v4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).
- **Spine** [V]: cada grupo de objetos Spine fuerza `pipelines.clear()` + `rebind()` (corte de batch) — [SpineGameObject.js 4.3.13](https://unpkg.com/@esotericsoftware/spine-phaser-v3@4.3.13/dist/SpineGameObject.js).

```ts
// Hornear un SVG generado por código a la resolución real del dispositivo (una sola vez, en BootScene)
function bakeSvg(scene: Phaser.Scene, key: string, svg: string, w: number, h: number): Promise<void> {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);          // tope para no disparar memoria
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr);
      cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
      scene.textures.addCanvas(key, cv);
      res();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
// al usarla: this.add.image(x, y, key).setScale(1 / dpr)  (o setDisplaySize(w, h))
```

### Inferences
- **Cuándo hornear**: siempre al arrancar (o al entrar en un mundo), nunca por frame. El SVG se rasteriza a un tamaño fijo: si luego se escala hacia arriba (squash/stretch, zoom) se ve borroso, así que hay que hornear al tamaño máximo en pantalla × DPR (con tope ~2) y escalar hacia abajo.
- **Atlas de texturas horneadas**: muchas texturas sueltas de canvas = muchos binds; con el MultiPipeline en escritorio apenas se nota, pero en móvil (pipeline de una textura [M]) cada cambio de textura corta el batch. Dibujar todas las piezas de un personaje (cuerpo, caras, moño) en **un** canvas y registrar frames (`texture.add(name, 0, x, y, w, h)` [M]) reduce draw calls.
- **Caras por fotogramas**: 4 caras × N personajes como frames de un mismo atlas es más barato que 4 texturas por personaje.
- **Marionetas**: un mochi de 4–6 piezas son 4–6 quads; con decenas de personajes siguen siendo cientos de quads, irrelevante para WebGL si comparten atlas. El coste real está en tweens/callbacks JS y en el recorrido de Containers, no en la GPU.
- **Spine**: el coste por esqueleto es sobre todo CPU (aplicar timelines, restricciones IK/physics, transformar vértices de mallas) + un corte de batch por grupo; para juegos móviles conviene pocos esqueletos simultáneos, exportar binario (`.skel`), y evitar mallas densas y clipping.
- **DPR**: Phaser 3 no tiene opción `resolution` operativa [M: se retiró en 3.50]; para nitidez en pantallas retina se sube el tamaño lógico del juego o se hornean texturas ×DPR como arriba, con `Scale.FIT`.

### Gaps
- **Sin cifras fiables** de "número de sprites alcanzable" en WebGL para Phaser 3.90 ni de coste por esqueleto Spine: no se pudo buscar ni acceder a benchmarks (phaser.io y búsquedas no disponibles). Cualquier número (p. ej. "miles de sprites a 60 fps en móvil medio") sería de memoria y dependiente del dispositivo; habría que medir con el propio juego.
- Valores por defecto de `batchSize`/`maxTextures`, comportamiento exacto de `autoMobilePipeline` y límites típicos de textura en móvil: de memoria, no verificados.
- No se verificó la API para añadir frames a una CanvasTexture (`texture.add(...)`).

## 8. Tiempo determinista / paso fijo y pruebas

### Takeaway
Phaser 3.90 usa paso **variable** con delta suavizado (media de los últimos 10 frames, activado por defecto) y recortado; no tiene paso fijo general (solo Arcade Physics lo tiene), así que los muelles y cualquier integración propia deben hacerse frame-independientes con sub-pasos fijos. Para pruebas se puede avanzar el juego a mano con `game.step(time, delta)` o `game.headlessStep(time, delta)` y `Phaser.HEADLESS`.

### Cited Findings
- **Config `fps`** [V] (`FPSConfig`): `min` (por defecto 5), `target` (60; "This does not enforce the fps rate, it merely tells Phaser what rate is considered optimal"), `limit` (0 = sin límite; "Enforces an fps rate limit that the game step will run at, regardless of browser frequency… Never set this higher than RAF can handle"), `forceSetTimeOut`, `deltaHistory` (10), `panicMax` (120), `smoothStep` (true) — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~72288); valores por defecto en [TimeStep.js v3.90.0](https://github.com/phaserjs/phaser/blob/v3.90.0/src/core/TimeStep.js) (líneas ~99-435).
- **Suavizado del delta** [V] (`TimeStep.smoothDelta`): durante el "cool down" tras recuperar el foco (o sin foco) el delta se limita a `1000/target`; si `delta > 1000/min` (200 ms con `min: 5`) se sustituye por el valor previo del historial limitado a ese máximo; después se devuelve la **media** de los últimos `deltaHistory` valores. `game.loop.smoothStep` se puede cambiar en ejecución — [TimeStep.js v3.90.0, líneas ~563-600](https://github.com/phaserjs/phaser/blob/v3.90.0/src/core/TimeStep.js); [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (línea ~6464).
- **Paso manual** [V]: `game.step(time: number, delta: number): void` y `game.headlessStep(time: number, delta: number): void`; constante `Phaser.HEADLESS` como `type` de renderer — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~5273, ~5502-5516).
- **Paso fijo solo en Arcade** [V]: config de Arcade con `fps?: number`, `fixedStep?: boolean`, `timeScale?: number` — [T](https://unpkg.com/phaser@3.90.0/types/phaser.d.ts) (líneas ~77196-77204).
- **Tweens** [V]: el TweenManager calcula su propio delta a partir del tiempo y aplica `maxLag` (500 ms) — [TweenManager.js v3.90.0, `getDelta`](https://github.com/phaserjs/phaser/blob/v3.90.0/src/tweens/TweenManager.js).

```ts
// Muelle amortiguado independiente del frame rate: sub-pasos fijos de 1/120 s con acumulador
class Spring {
  x = 0; v = 0; target = 0; private acc = 0;
  constructor(private k = 220, private c = 18) {}       // rigidez, amortiguación
  update(deltaMs: number) {
    const h = 1 / 120;
    this.acc += Math.min(deltaMs, 100) / 1000;          // tope anti "espiral de la muerte"
    while (this.acc >= h) {
      const a = -this.k * (this.x - this.target) - this.c * this.v;
      this.v += a * h;                                   // Euler semi-implícito: estable para estos valores
      this.x += this.v * h;
      this.acc -= h;
    }
  }
}
// En la escena: update(_t, delta) { spring.update(delta); sprite.scaleY = 1 + spring.x; sprite.scaleX = 1 - spring.x * 0.5; }

// Avance manual para pruebas / pestaña oculta (window.game expuesto):
let t = performance.now();
function advance(game: Phaser.Game, frames: number, dt = 16.666) {
  for (let i = 0; i < frames; i++) { t += dt; game.step(t, dt); }
}
```

### Inferences
- Con `smoothStep: true` el `delta` que llega a `update` es una media móvil: bueno para suavidad, malo para determinismo exacto. Para pruebas reproducibles de animación conviene `fps: { smoothStep: false }` en el entorno de test y avanzar con `game.step(t, 16.666)`.
- Al llamar a `game.step(time, delta)` a mano, los sistemas que usan el `delta` recibido (animaciones, reloj, escena) avanzan lo indicado, pero el TweenManager calcula su delta a partir de tiempos propios y con tope `maxLag`: en pruebas hay que pasar un `time` coherente y creciente (como en el ejemplo) y no dar saltos mayores de 500 ms si se quiere que los tweens avancen lo esperado.
- Los muelles con `x += v * dt` directo sobre el delta variable cambian de comportamiento entre 60 Hz y 120 Hz (y pueden explotar con deltas grandes); el acumulador de sub-pasos fijos lo evita y hace que la animación sea idéntica en pantallas de 60/90/120 Hz.
- Para pantallas de 120 Hz en móviles, `fps.limit: 60` reduce consumo, pero no convierte el bucle en paso fijo: el delta sigue siendo variable.
- La lógica determinista del juego (simulación en TypeScript puro) debe seguir separada del reloj de Phaser; la presentación interpola/anima los eventos, y los tests de lógica no necesitan Phaser.

### Gaps
- No se probó en ejecución cómo responde el TweenManager a `game.step` manual con la pestaña oculta (inferido del código de `getDelta`); la nota del proyecto ya indica que `game.step(t, 16)` funciona para avanzar.
- No se verificó si `Phaser.HEADLESS` en Node requiere jsdom/canvas en 3.90 (sí lo requiere según recuerdo [M]).
- Diferencias de TimeStep entre 3.60, 3.80 y 3.90: no revisadas (en 3.60 se reescribió el TimeStep y se añadió `fps.limit` [M]).

## 9. Resumen de diferencias por versión (3.60 / 3.80 / 3.90 / Phaser 4)

### Takeaway
Casi toda la API de animación de 3.90 viene de 3.60 (que fue la gran ruptura: partículas, tweens, Timeline, FX); 3.80–3.90 son sobre todo correcciones. Phaser 4 (estable desde abril de 2026, 4.2.1 en julio) mantiene animaciones, tweens, Timeline, partículas y Containers, pero rompe render: FX→Filters, sin `Mesh`/`Plane`, sin `setTintFill`, `RenderTexture` con `render()`.

### Cited Findings
- **Fechas** [V]: 3.60.0 (2023-04-12), 3.70.0 (2023-11-10), 3.80.0 (2024-02-21), 3.80.1 (2024-02-27), 3.85.0 (2024-09-05), 3.86.0 (2024-10-11), 3.87.0 (2024-11-14), 3.88.0 (2025-02-11), 3.88.2 (2025-02-13), **3.90.0 "Tsugumi" (2025-05-23)**, 4.0.0 (2026-04-10), 4.1.0 (2026-04-30), 4.2.0 (2026-06-19), 4.2.1 (2026-07-09) — [npm phaser](https://www.npmjs.com/package/phaser); nombre y fecha de 3.90 en [CHANGELOG v3.90](https://raw.githubusercontent.com/phaserjs/phaser/v3.90.0/changelog/3.90/CHANGELOG-v3.90.md).
- **Etiquetas npm** [V]: `latest` = 4.2.1, `beta` = 4.0.0-rc.7. Un `npm i phaser` sin versión instala Phaser 4; el proyecto tiene `"phaser": "^3.90.0"`, que se queda en 3.x — [npm phaser](https://www.npmjs.com/package/phaser).
- **3.90 relevante para animación** [V]: duración por fotograma respetada (#7070); tweens encadenados persisten bien tras `stop` (#7048); arreglos de partículas (#7069, #7063); `Rectangle.setRounded`; nuevas funciones `Phaser.Math.Angle.GetClockwiseDistance / GetCounterClockwiseDistance / GetShortestDistance` (útiles para girar "huesos" por el camino corto) — [CHANGELOG v3.90](https://raw.githubusercontent.com/phaserjs/phaser/v3.90.0/changelog/3.90/CHANGELOG-v3.90.md).
- **Phaser 4, cambios que afectan a animación/juice** [V]: FX y máscaras unificados en *Filters* (para cualquier objeto o cámara); `Bloom`, `Shine`, `Circle`, `Gradient` pasan a Actions/objetos; `BitmapMask` eliminado (filtro `Mask`); `GeometryMask` solo en Canvas; pipelines sustituidos por *render nodes*; `Mesh`, `Plane`, loader `OBJ`, Camera3D y Layer3D eliminados; `setTintFill` eliminado (→ `setTintMode`); `DynamicTexture`/`RenderTexture` requieren `render()`; `roundPixels` `false` por defecto; `Geom.Point` → `Vector2`; `Math.PI2` → `Math.TAU`; orientación GL en texturas/shaders; plugins Spine 3/4 incluidos ya no se actualizan. Sobre Tweens/Timeline solo constan correcciones; sobre Animations y Particles el changelog no describe cambios — [CHANGELOG v4.0.0](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).

### Inferences
- Código de personajes basado en Sprites + Containers + tweens + Timeline + partículas + cámara debería migrar a Phaser 4 casi sin cambios; lo que habrá que tocar es `setTintFill`, cualquier `preFX`/`postFX`, máscaras, `RenderTexture` (añadir `render()`) y `Mesh`/`Plane`.
- Para un proyecto en 3.90 que hornea SVG a texturas y anima con tweens/muelles, lo prudente es evitar dependencias nuevas de las piezas que v4 elimina (`Mesh`, `Plane`, FX derivados) y encapsular el "flash blanco" en una función propia (un solo sitio que cambiar).
- Phaser 3.90 parece ser la última 3.x (no hay versiones 3.x posteriores en npm en 18 meses), aunque el changelog de 3.90 no lo declara explícitamente.

### Gaps
- [M] Lista de rupturas de 3.60 (ParticleEmitterManager eliminado, `this.tweens.timeline` sustituido por `this.tweens.chain` y `this.add.timeline`, tweens que se autodestruyen salvo `persist`, llegada de `preFX`/`postFX`, `Plane`, `NineSlice`) y de 3.80 (WebGL context restore, `Scale.EXPAND`, mejoras de tiles): de memoria, no releídas — puntero: [carpeta de changelogs del repo](https://github.com/phaserjs/phaser/tree/v3.90.0/changelog).
- No se pudo leer el artículo oficial "Phaser 3 vs Phaser 4" (`phaser.io/news/2026/05/phaser-3-vs-phaser-4`) ni confirmar la política de soporte de Phaser 3 tras la salida de v4.
- Novedades de 4.1 y 4.2 no revisadas.

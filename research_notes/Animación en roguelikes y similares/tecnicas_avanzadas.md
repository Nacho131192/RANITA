# Técnicas avanzadas de animación 2D: procedural, animación técnica y rendimiento a escala (roguelikes, roguelites, survivor-likes)

> **Nota de método (leer antes de usar estas notas).** Fecha de trabajo: 5-dic-2026. En esta sesión la red solo dejó abrir directamente GitHub (`raw.githubusercontent.com`). Los sitios `esotericsoftware.com`, `theorangeduck.com`, `allenchou.net`, `ryanjuckett.com`, `gdcvault.com`, `gamedeveloper.com`, `docs.unity3d.com`, `docs.godotengine.org`, `docs.live2d.com`, YouTube y similares **no se pudieron abrir**; lo que se cita de ellos procede de resúmenes del buscador y va marcado como **[vía buscador]** (fiabilidad media: la redacción puede no ser literal). Lo marcado **[leído directamente]** se leyó en el código o documento original. Además, el cupo de búsquedas se agotó antes de cubrir varios temas (smear shaders, skins de Spine, Darkest Dungeon, Team Cherry, postmortems de survivor-likes): están en "Gaps". Las fórmulas en bloques de código son copia literal de la fuente indicada; todo lo que es conocimiento general no verificado está en "Inferences" y dicho expresamente.

## 1. Movimiento secundario procedural / por física en 2D (muelles amortiguados, dinámica de segundo orden, verlet, jiggle bones, physics constraints de Spine; cuándo hornear y cuándo simular)

### Takeaway
El estándar actual es usar muelles con **solución exacta parametrizada por "halflife"** (Holden) o la **dinámica de segundo orden f/ζ/r** (t3ssel8r) para cualquier valor que "persigue" a otro, y para huesos colgantes las **physics constraints de Spine 4.2+**, que por dentro son un muelle con integración semi-implícita a paso fijo. Todo es estable e independiente del framerate solo si se usa solución exacta o paso fijo.

### Cited Findings

**Amortiguador y muelles exactos (Daniel Holden, "Spring-It-On", código oficial)** [leído directamente]
- Amortiguador (lerp) exacto e independiente del framerate, parametrizado por *halflife* (tiempo en recorrer la mitad de la distancia), con aproximación rápida de `exp(-x)` — [orangeduck/Spring-It-On common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h):
```cpp
float fast_negexp(float x)
{
    return 1.0f / (1.0f + x + 0.48f*x*x + 0.235f*x*x*x);
}

float damper_exact(float x, float g, float halflife, float dt, float eps=1e-5f)
{
    return lerp(x, g, 1.0f - fast_negexp((0.69314718056f * dt) / (halflife + eps)));
}
```
- La versión "ingenua" que Holden llama `spring_damper_bad` (Euler semi-implícito, inestable con dt grande o rigidez alta) — [common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h):
```cpp
    v += dt * stiffness * (g - x) + dt * damping * (q - v);
    x += dt * v;
```
- Conversiones entre parámetros (halflife ↔ damping, frecuencia ↔ rigidez, y el halflife/frecuencia críticos) — [common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h):
```cpp
float halflife_to_damping(float halflife, float eps = 1e-5f)
{
    return (4.0f * 0.69314718056f) / (halflife + eps);
}
float frequency_to_stiffness(float frequency)
{
   return squaref(2.0f * M_PI * frequency);
}
float critical_halflife(float frequency)
{
    return damping_to_halflife(sqrtf(frequency_to_stiffness(frequency) * 4.0f));
}
```
- **Muelle críticamente amortiguado exacto** (el caballo de batalla: sin rebote, un solo parámetro `halflife`, objetivo fijo) — [common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h):
```cpp
void simple_spring_damper_exact(
    float& x, float& v, float x_goal, float halflife, float dt)
{
    float y = halflife_to_damping(halflife) / 2.0f;
    float j0 = x - x_goal;
    float j1 = v + j0*y;
    float eydt = fast_negexp(y*dt);

    x = eydt*(j0 + j1*dt) + x_goal;
    v = eydt*(v - j1*y*dt);
}
```
- Variante con velocidad objetivo (`critical_spring_damper_exact`: `c = g + (d*q) / ((d*d) / 4.0f)`) y variante de **decaimiento a cero** `decay_spring_damper_exact` (la que se usa para inercialización, ver §5) — [common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h):
```cpp
void decay_spring_damper_exact(float& x, float& v, float halflife, float dt)
{
    float y = halflife_to_damping(halflife) / 2.0f;
    float j1 = v + x*y;
    float eydt = fast_negexp(y*dt);

    x = eydt*(x + j1*dt);
    v = eydt*(v - j1*y*dt);
}
```
- El mismo archivo contiene el caso general con tres ramas (sub-amortiguado con `cosf/sinf`, crítico, sobre-amortiguado con dos exponenciales `x = j0*ey0dt + j1*ey1dt + c`) en `spring_damper_exact_stiffness_damping` y una versión por *damping ratio* `spring_damper_exact_ratio` — [common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h). Artículo que lo explica: [Spring-It-On: The Game Developer's Spring-Roll-Call](https://theorangeduck.com/page/spring-roll-call) (también en [daniel-holden.com](https://daniel-holden.com/page/spring-roll-call)).
- Holden: con un muelle crítico siguiendo un objetivo a velocidad constante, el retraso es `halflife / ln(2)` [vía buscador] — [post de Holden en X](https://x.com/anorangeduck/status/1304207460278898688) (el código tiene `halflife_to_lag` en [common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h)).
- Existe una librería JS/TS que implementa estos muelles exactos para números, vectores y cuaterniones citando el artículo de Holden — [dmnsgn/ressort](https://github.com/dmnsgn/ressort).

**Allen Chou, "numeric springing"** [vía buscador; no se pudo abrir el original]
- La versión semi-implícita en parámetros ζ (damping ratio) y ω (frecuencia angular), con paso h: la velocidad nueva es la anterior multiplicada por `(1 − 2hζω)` más `hω²(x_t − x_i)`, y luego `x_{i+1} = x_i + h·v_{i+1}` — [Game Math: More on Numeric Springing](https://allenchou.net/2015/04/game-math-more-on-numeric-springing/) (espejo: [gamedev.net](https://gamedev.net/forums/topic/667921-game-math-more-on-numeric-springing/)).
- Chou advierte que la semi-implícita usa muchas menos operaciones pero "puede ser inestable con ciertas configuraciones" (ζ y ω grandes), mientras que las ecuaciones por Euler implícito "son siempre estables" — [More on Numeric Springing](https://allenchou.net/2015/04/game-math-more-on-numeric-springing/).
- El primer artículo permite calcular ω y ζ exactos a partir de "frecuencia de oscilación deseada + porcentaje de reducción de la oscilación en un tiempo dado" — [Precise Control over Numeric Springing](https://allenchou.net/2015/04/game-math-precise-control-over-numeric-springing/).

**Dinámica de segundo orden (t3ssel8r, "Giving Personality to Procedural Animations using Math")** [vía buscador y port de terceros]
- Parámetros: **f** = frecuencia natural en Hz (rapidez de respuesta); **ζ (zeta)** = amortiguación (0 = vibra sin parar, 0–1 = rebota y se asienta, 1 = crítico); **r** = respuesta inicial (<1 arranca despacio, 1 sigue al objetivo al instante, >1 se pasa de largo; negativo "anticipa") — [port Godot C# del vídeo (gist de Andicraft)](https://gist.github.com/Andicraft/ab605dda924a0321e755abf8f573ebd7); vídeo: [youtube.com/watch?v=KPoeNZZ6H4s](https://www.youtube.com/watch?v=KPoeNZZ6H4s).
- Constantes derivadas según ese port: `k1 = ζ / (π·f)`, `k2 = 1 / (2π·f)²`, `k3 = r·ζ / (2π·f)`; valores por defecto del port: f = 3, ζ = 0.5, r = 1 — [gist de Andicraft](https://gist.github.com/Andicraft/ab605dda924a0321e755abf8f573ebd7).
- El port (siguiendo el vídeo) **limita k2 a un mínimo estable según el dt** para que no explote con pasos grandes, y estima la velocidad de la entrada por diferencia con el frame anterior si no se le da — [gist de Andicraft](https://gist.github.com/Andicraft/ab605dda924a0321e755abf8f573ebd7).
- Notas del autor en Patreon: el original usaba Euler semi-implícito; un espectador señaló que Euler totalmente implícito daba resultados incondicionalmente estables; y aplicarlo a cuaterniones "no es físicamente correcto" — [Patreon de t3ssel8r](https://www.patreon.com/posts/procedural-video-82487305).

**Physics constraints de Spine (añadidas en 4.2; código del runtime oficial 4.2)** [leído directamente]
- Campos de datos: `x, y, rotate, scaleX, shearX` (cuánto afecta la física a cada canal), `limit`, `step`, `inertia`, `strength`, `damping`, `massInverse` (la masa se guarda invertida), `wind`, `gravity`, `mix` ("A percentage (0-1) that controls the mix between the constrained and unconstrained poses"), y un flag `...Global` por cada parámetro — [PhysicsConstraintData.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/PhysicsConstraintData.ts).
- Bucle de integración real (traslación; **paso fijo `t = step`**, acumulando tiempo sobrante en `remaining`) — [PhysicsConstraint.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/PhysicsConstraint.ts):
```ts
d = Math.pow(this.damping, 60 * t);
const m = this.massInverse * t, e = this.strength, w = this.wind * f * skeleton.scaleX, g = this.gravity * f * skeleton.scaleY;
do {
    if (x) {
        this.xVelocity += (w - this.xOffset * e) * m;
        this.xOffset += this.xVelocity * t;
        this.xVelocity *= d;
    }
    if (y) {
        this.yVelocity -= (g + this.yOffset * e) * m;
        this.yOffset += this.yVelocity * t;
        this.yVelocity *= d;
    }
    a -= t;
} while (a >= t);
```
- **Inercia**: el movimiento del hueso desde el último frame se convierte en desplazamiento físico, `u = (this.ux - bx) * i` (i = inertia), recortado a `limit * delta` (escalado por la escala del esqueleto) — [PhysicsConstraint.ts](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/PhysicsConstraint.ts).
- Rotación/escala: mismo esquema; el viento y la gravedad se proyectan con el ángulo del hueso: `rotateVelocity -= ((w * s + g * c) * h + this.rotateOffset * e) * m;` y `scaleVelocity += (w * c - g * s - this.scaleOffset * e) * m;` con `h = l / f` (longitud del hueso / referenceScale). El resultado se aplica como `offset * mix * data.<canal>` — [PhysicsConstraint.ts](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/PhysicsConstraint.ts).
- Modos de actualización (`Physics.none`, `reset`, `update`, `pose`): `none` no aplica nada; `reset` reinicia y simula; `update` simula y posa; `pose` solo aplica el desplazamiento ya calculado sin avanzar la simulación — [PhysicsConstraint.ts](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/PhysicsConstraint.ts).
- Cambios de API 4.2: hay que llamar `skeleton.update(delta)` antes de `updateWorldTransform()` y este recibe un parámetro `Physics`; se añadieron `physicsTranslate()` / `physicsRotate()` (para mover/teletransportar el esqueleto sin que la física reaccione o para que sí lo haga), `PhysicsConstraintTimeline` y `PhysicsConstraintResetTimeline` — [spine-runtimes CHANGELOG 4.2](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/CHANGELOG.md).
- Definiciones de la guía de usuario [vía buscador]: *inertia* = cuánto del movimiento del hueso pasa a la física; *strength* = fuerza que devuelve al hueso a la pose sin restricción; *damping* = reduce la velocidad (más cuanto más rápido); *mass* = resistencia a acelerar (a más masa, subir strength para compensar); *wind* = fuerza constante en X del mundo; *gravity* = fuerza constante en Y del mundo — [Physics constraints – Spine User Guide](http://en.esotericsoftware.com/spine-physics-constraints).
- Spine 4.3: se añade a physics e IK un modo **scaleY que conserva volumen** (scaleY crece/encoge al contrario que scaleX → squash & stretch automático) (`PhysicsConstraintData::getScaleYMode()`, `ScaleYMode_Volume`), nuevas *slider constraints*, y un sistema de poses nuevo (`BoneLocal`, `BonePose`) — [spine-runtimes CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md); [Blog: Spine 4.3 released](https://en.esotericsoftware.com/blog/Spine-4.3-released) [vía buscador].

**Godot 4 (equivalentes)** [leído directamente]
- `SkeletonModification2DJiggle`: "calculates the velocity and acceleration for each bone in the bone chain, and runs a very light physics-like calculation"; pensado para pelo y bordes de ropa. Valores por defecto: `stiffness = 3.0`, `mass = 0.75`, `damping = 0.75`, `gravity = Vector2(0, 6)`, `use_gravity = false`; admite colisiones por máscara — [Godot class ref (XML)](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DJiggle.xml).
- `SkeletonModification2DPhysicalBones` aplica las transformaciones de nodos `PhysicalBone2D` (física real del motor) a los `Bone2D` — [Godot class ref](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DPhysicalBones.xml).

**Ejemplos de juego reales (Celeste, código publicado por los autores)** [leído directamente]
- El pelo de Madeline es una cadena de nodos gobernada por parámetros por segmento que cambian según el estado; p. ej. en reposo `Hair.StepPerSegment = new Vector2(0, 2f); Hair.StepInFacingPerSegment = 0.5f; Hair.StepApproach = 64f;` y con viento fuerte `Hair.StepPerSegment = new Vector2(windDir.X * 5f, (float)Math.Sin(windHairTimer)); Hair.StepApproach = 128f;` — [NoelFB/Celeste Player.cs](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs).

### Inferences
- **Lectura del `damping` de Spine**: como el código hace `d = damping^(60·step)` y multiplica la velocidad por `d` en cada paso, `damping` equivale a "fracción de velocidad que se conserva cada 1/60 s" independientemente del paso; 1 = sin amortiguar, valores menores frenan antes. Es deducción del código, no cita de la guía.
- El integrador de Spine es exactamente el esquema "semi-implícito" (velocidad primero, posición después) que Holden y Chou señalan como potencialmente inestable; Spine lo hace seguro con **paso fijo** (`step`) y recorte por `limit`. Consecuencia práctica: bajar los FPS de la física (step mayor) ahorra CPU pero cambia el límite de estabilidad con `strength` altos.
- Para un programador intermedio, la receta mínima es `simple_spring_damper_exact` (arriba) aplicada a: escala (squash), rotación de arrastre, posición de cámara, seguimiento de UI. Rango orientativo de halflife para respuesta "viva": décimas de segundo; **no hay rango publicado en las fuentes leídas**, es criterio propio.
- **Bucle de actualización de t3ssel8r (de memoria del investigador, NO verificado contra el vídeo en esta sesión)**: `y += T*yd; yd += T*(x + k3*xd − y − k1*yd)/k2_estable`, con `k2_estable = max(k2, T²/2 + T·k1/2, T·k1)`. Verificar contra el vídeo o el gist antes de publicarlo como cita.
- **Cadenas verlet (conocimiento general, sin fuente abierta en esta sesión)**: cada punto guarda posición actual y anterior; `nuevo = pos + (pos − pos_anterior)·amortiguación + aceleración·dt²`; después se repite N veces una pasada de restricciones de distancia entre vecinos y se fija el primer punto al hueso. Es el método típico para capas, colas, cadenas y pelo cuando no se usa un runtime esquelético.
- **Hornear vs simular**: hornear (pasar la física a claves) cuando hay muchas instancias, cuando el resultado debe ser idéntico siempre (determinismo, repeticiones, juego en red) o cuando el runtime destino no tiene física; simular cuando el movimiento depende de la velocidad real del personaje (dash, retroceso, giros) y hay pocas instancias en pantalla (jugador, jefes). Para enemigos de horda: hornear o directamente no usar física.

### Gaps
- No se pudo abrir la guía de Spine sobre physics constraints: faltan rangos oficiales de valores, el ajuste "FPS", la herramienta de horneado del editor y sus recomendaciones de rendimiento.
- No se pudo abrir Ryan Juckett ("Damped Springs"): sus fórmulas cerradas y los coeficientes `posPosCoef/posVelCoef/velPosCoef/velVelCoef` no están verificados; URL para consultarlo: https://www.ryanjuckett.com/damped-springs/
- Las expresiones `detX/detV` de Chou y su parametrización por half-life no se pudieron leer.
- El gist de t3ssel8r no se pudo leer literal (el lector devolvió un resumen); el bucle exacto queda sin cita.
- Equivalentes de Unity (no hay "jiggle" 2D oficial; se suele usar código propio o paquetes de terceros) no investigados por falta de cupo.

## 2. Cinemática inversa en rigs 2D, pies plantados, look-at, ciclos procedurales (Rain World, Overgrowth)

### Takeaway
Para brazos y piernas se usa el solver analítico de dos huesos (ley de los cosenos, coste fijo); para cadenas largas (colas, tentáculos) FABRIK o CCD iterativos. Las charlas de referencia (Rain World 2016, Rosen 2014) coinciden en la filosofía: primero física/movimiento jugable, después la animación encima, con muy pocas poses clave.

### Cited Findings
- Godot `SkeletonModification2DTwoBoneIK`: usa la ley de los cosenos y las longitudes de los huesos para formar un triángulo (hueso 1, hueso 2, objetivo); solo dos huesos; "more lightweight than FABRIK, but gives similar, natural looking results" [leído directamente] — [Godot class ref](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DTwoBoneIK.xml).
- Godot FABRIK: pasada hacia delante (pone la punta en el objetivo y arrastra el resto manteniendo longitudes) y pasada hacia atrás (devuelve la raíz a su origen y recoloca) [leído directamente] — [Godot class ref](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DFABRIK.xml).
- Godot CCDIK: rota cada hueso para encarar el objetivo empezando por la punta; "can look more robotic than other IK solvers"; soporta por completo límites de ángulo [leído directamente] — [Godot class ref](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DCCDIK.xml).
- Godot `SkeletonModification2DLookAt`: rota un hueso para mirar a un objetivo (cabeza que mira al jugador, torretas) [leído directamente] — [Godot class ref](https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SkeletonModification2DLookAt.xml).
- Unity 2D IK: tres solvers — **Limb** ("standard two bone Solver… chain length is fixed to three bones"), **Chain (CCD)** y **Chain (FABRIK)**; los iterativos paran por *Tolerance* o *Iterations*; "FABRIK generally takes less iterations… compared to Chain (CCD), but is slower per iteration if rotation limits are applied"; CCD tiene además *Velocity* [leído directamente] — [Unity 2d-animation-samples 2DIK.md](https://raw.githubusercontent.com/Unity-Technologies/2d-animation-samples/master/Documentation/2DIK.md). Versiones recientes añaden "Always Update": desmarcado, solo resuelve si algún Sprite Skin de la cadena es visible [vía buscador] — [Unity 2D Animation 2D IK manual](https://docs.unity3d.com/Packages/com.unity.2d.animation@14.0/manual/2DIK.html).
- FABRIK original: Aristidou y Lasenby (2011); trabaja con posiciones en vez de ángulos/matrices; convergencia típica de 2–4 iteraciones completas en cadenas humanoides según un tutorial de Khronos [vía buscador] — [Vulkan tutorial: FABRIK](https://docs.vulkan.org/tutorial/latest/Advanced_glTF/Procedural_Animation_IK/03_fabrik.html).
- Spine 4.3 corrige/añade en IK: `IkConstraintData` pasa de `uniform` a `ScaleY` (`none`, `uniform`, `volume`) [leído directamente] — [CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md).
- **Rain World**: charla "The Rain World Animation Process", Joar Jakobsson y James Therrien, GDC 2016 Animation Bootcamp; gratis en YouTube (id `sVntwsrjNe4`) [vía buscador] — [Game Developer](https://www.gamedeveloper.com/art/video-animating-i-rain-world-i-and-its-many-squishy-stretchy-creatures); [Game Anim](https://www.gameanim.com/2017/07/24/rain-world-animation-process/); [vídeo](https://www.youtube.com/watch?v=sVntwsrjNe4).
- Rain World, técnica: las criaturas "consist of a few freely moving pieces that are interconnected and rendered as a soft body"; el slugcat son dos trozos esféricos unidos a distancia fija; en la charla se explica una pata con IK y tentáculos que consultan la rejilla del nivel para no atravesar el terreno [vía buscador] — [Rain World Devlog Archive](https://candlesign.github.io/Rain-World-Devlog/Full%20devlog); [transcripción](https://youtubetotranscript.com/transcript?v=sVntwsrjNe4&current_language_code=en). Sobre The Watcher (2025): [Unity blog](https://unity.com/blog/exploring-procedural-design-rain-world).
- **David Rosen**, "Animation Bootcamp: An Indie Approach to Procedural Animation", GDC 2014 (~30 min): técnicas procedurales simples para animación fluida e interactiva con muy pocos keyframes; ejemplos de Overgrowth, Receiver y Black Shades [vía buscador] — [GDC Vault](https://gdcvault.com/play/1020583); [Game Developer](https://www.gamedeveloper.com/design/video-an-indie-approach-to-procedural-animation); [Game Anim](https://www.gameanim.com/2018/03/04/indie-approach-procedural-animation/).
- La cifra "solo 13 keyframes en total" procede de un post de foro, no de material primario [vía buscador] — [Unity Discussions](https://discussions.unity.com/t/an-indie-approach-to-procedural-animation-gdc-video-talk/538228). Antecedente escrito de Rosen: [Wolfire blog 2008, "Procedural animation redux"](https://www.wolfire.com/blog/2008/11/procedural-animation-redux/).

### Inferences
- **IK de dos huesos (matemática estándar; Godot confirma que usa la ley de los cosenos)**: con longitudes `a`, `b` y distancia raíz→objetivo `d` recortada a `[|a−b|, a+b]`: ángulo interior en la raíz `α = acos((a² + d² − b²)/(2·a·d))`, ángulo del codo `β = acos((a² + b² − d²)/(2·a·b))`; rotación del hueso 1 = `atan2(dy, dx) ± α`; rotación local del hueso 2 = `±(π − β)`; el signo elige hacia dónde dobla. Es derivación propia, no copia de una fuente.
- **Criaturas de muchas patas (patrón general, no citado)**: cada pata tiene un punto de apoyo fijo en el suelo y un "punto ideal" que viaja con el cuerpo; cuando la distancia entre ambos supera un umbral, la pata da un paso (interpolación con arco) hacia el punto ideal adelantado por la velocidad; se alternan grupos de patas para que nunca se levanten vecinas a la vez; el cuerpo se coloca según la media de los apoyos y se suaviza con un muelle (§1). Encaja con lo descrito de Rain World (física primero, sprites después).
- Para un roguelike 2D: Limb/TwoBone para el arma que apunta al cursor y para piernas en pendientes; look-at con muelle para cabezas/ojos; FABRIK/CCD solo en jefes (tentáculos), no en hordas.

### Gaps
- No se pudo ver ni leer la transcripción de las charlas de Jakobsson/Therrien y Rosen: faltan detalles concretos (curvas, número de poses, estructura del código). El código de Overgrowth es abierto (se menciona `Source/Objects/riggedobject` en una fuente secundaria no verificada).
- Sin fuente consultada sobre "foot planting" específico en 2D ni sobre arañas/ciempiés concretos.

## 3. Deformación de malla (FFD, pesos/skinning 2D, densidad de malla, 2.5D estilo Live2D, tela y respiración)

### Takeaway
El coste de una malla en Spine es "vértices × huesos que influyen en cada vértice", todo en CPU; hay que podar pesos y vértices. El 2.5D estilo Live2D es una rejilla de formas clave mezcladas por parámetros (Ángulo X/Y), no un esqueleto.

### Cited Findings
- Spine: cada hueso que afecta a un vértice añade una transformación; una malla de 100 vértices necesita 100 transformaciones, y con 2 huesos por vértice, 200; consejo: usar *prune* y limitar huesos por vértice [vía buscador] — [Mesh attachments – Spine User Guide](http://esotericsoftware.com/spine-meshes); [Weights view](http://en.esotericsoftware.com/spine-weights).
- Spine 4.3: las mallas enlazadas (*linked meshes*) pueden heredar líneas de tiempo de deformación y de secuencia de mallas origen en otros slots [leído directamente] — [CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md).
- Godot: skinning 2D integrado con `Skeleton2D` + `Polygon2D` y pintado de pesos; hay que añadir vértices internos (y darles peso) para que el polígono se deforme bien al doblar; se animan los huesos, no los polígonos. La doc afirma: "The built-in skeletal system in Godot is very efficient and designed for performance" [leído directamente] — [Godot docs: 2D skeletons](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/animation/2d_skeletons.rst).
- Live2D Cubism: dos tipos de deformador — *warp* (rejilla que curva) y *rotation* (rota y escala); "Angle X" y "Angle Y" son el paso más importante del modelo; un parámetro X con 3 claves × un Y con 3 claves = 9 formas clave por objeto; inclinación de cabeza = deformador de rotación en "Angle Z"; la interpolación entre formas puede ser lineal o curva (Extended Interpolation) [vía buscador] — [About Deformers](https://docs.live2d.com/en/cubism-editor-manual/deformer/); [Keyforms X,Y](https://docs.live2d.com/en/cubism-editor-manual/keyform-xydirection/); [Tutorial 5: XY Facial Movement](https://docs.live2d.com/en/cubism-editor-tutorials/xy/).
- Spine 4.3: restricciones de transformación rehechas (mapeo de una propiedad a otra, límites, espacio local/mundo por separado) y *sliders* (una restricción que recorre una animación según un valor o un hueso) [vía buscador + leído en changelog] — [Blog Spine 4.3](https://en.esotericsoftware.com/blog/Spine-4.3-released); [CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md).

### Inferences
- Los *sliders* de 4.3 son el equivalente de Spine a los parámetros de Live2D: una animación "giro de cabeza" de −1 a +1 controlada por un hueso o un valor, que se puede mezclar con otra de "arriba/abajo". Antes se hacía con pistas (tracks) con animaciones pausadas en un tiempo concreto.
- Respiración y tela baratas: bucle de escala/traslación en huesos del torso (sin malla) o una malla de pocas filas con pesos en degradado hacia 2–3 huesos movidos por physics constraints. El coste sube con vértices × pesos, así que la densidad se decide por silueta, no por interior.

### Gaps
- No se pudo abrir la guía de Spine para citar literalmente recomendaciones de densidad de malla, ni tutoriales oficiales de giro de cabeza 2.5D.
- Deformación de Unity (Sprite Skin, batching y coste de deformación) sin fuente consultada.

## 4. Squash & stretch, smears, estelas y feedback hechos en motor/shader

### Takeaway
En juegos de acción 2D de referencia el squash & stretch se hace por código: se fija una escala al ocurrir el evento y se deja volver a 1 con una aproximación lineal o un muelle. Las estelas del dash son copias congeladas del sprite que se desvanecen.

### Cited Findings
- **Celeste, valores reales** [leído directamente] — [NoelFB/Celeste Player.cs](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs):
  - Salto: `Sprite.Scale = new Vector2(.6f, 1.4f);` (estira en vertical).
  - Rebote lateral: `Sprite.Scale = new Vector2(1.5f, .5f);`; otros eventos: `(.8f, 1.2f)`, `(1.4f, .6f)`, `(.5f, 1.5f)`.
  - Aterrizaje, proporcional a la velocidad de caída:
```csharp
float squish = Math.Min(Speed.Y / FastMaxFall, 1);
Sprite.Scale.X = MathHelper.Lerp(1, 1.6f, squish);
Sprite.Scale.Y = MathHelper.Lerp(1, .4f, squish);
```
  - Recuperación cada frame (lineal, 1.75 unidades de escala por segundo):
```csharp
Sprite.Scale.X = Calc.Approach(Sprite.Scale.X, 1f, 1.75f * Engine.DeltaTime);
Sprite.Scale.Y = Calc.Approach(Sprite.Scale.Y, 1f, 1.75f * Engine.DeltaTime);
```
  - Estela del dash: un temporizador (`dashTrailTimer`) llama a `CreateTrail()`, que hace `TrailManager.Add(this, wasDashB ? NormalHairColor : UsedHairColor);` (copia teñida del sprite + pelo).
- Celeste64 (remake 3D de los mismos autores): clase `Trail` con modelo propio y copia del pelo; se reutilizan estelas terminadas y cada una lleva un `Percent` de desvanecimiento [vía buscador] — [EXOK/Celeste64 Player.cs](https://github.com/ExOK/Celeste64/blob/main/Source/Actors/Player.cs).
- **Temblor de cámara (Squirrel Eiserloh, GDC 2016, "Math for Game Programmers: Juicing Your Cameras With Math")**: modelo de "trauma" 0–1 que decae solo; el temblor usa trauma elevado a un exponente (2.0 en el ejemplo de Bevy: "Camera shakes don't feel punchy when they go up linearly"); desplazamientos sacados de una función de ruido para que sea continuo; máximos del ejemplo: 10° de rotación y 20 px de traslación; decaimiento 0.5/s; el temblor solo afecta al render, no a la lógica [leído directamente el ejemplo] — [Bevy 2d_screen_shake.rs](https://raw.githubusercontent.com/bevyengine/bevy/main/examples/camera/2d_screen_shake.rs); charla: [GDC Vault](https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing), [YouTube](https://www.youtube.com/watch?v=tu-Qe66AvtY).
- Dead Cells: la mayoría de animaciones son modelos 3D pre-renderizados con un shader de pixel art (algunas simples a mano); modelo base y esqueleto en 3ds Max exportado a FBX; se exportan también mapas de normales para iluminación [vía buscador] — [Game Developer: Art Design Deep Dive, Thomas Vasseur (2018)](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells); [80.lv](https://80.lv/articles/case-study-dead-cells-character-art-pipeline).
- Hades (1): personajes animados en 3D y pre-renderizados a muchos fotogramas desde varios ángulos; no hay 3D en tiempo real; Hades II pasa a modelos 3D en tiempo real [vía buscador; fuentes secundarias] — [Steam, respuesta de Supergiant](https://steamcommunity.com/app/1145360/discussions/0/1864993755183591660); [Wikipedia: Hades II](https://en.wikipedia.org/wiki/Hades_II).
- Spine 4.3: modo de scaleY "volume" en physics/IK = squash & stretch con conservación de volumen dentro del rig [leído directamente] — [CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md).

### Inferences
- Patrón reutilizable (deducido del código de Celeste): (1) al evento, fijar escala con área aproximadamente constante (0.6×1.4 ≈ 0.84; 1.5×0.5 = 0.75; no es conservación estricta, es gusto); (2) volver a 1 con `Approach` lineal o con el muelle de §1 si se quiere rebote; (3) escalar desde los pies (origen abajo-centro) para que no flote.
- "Escala por velocidad": estirar a lo largo del vector velocidad con factor `1 + k·|v|` y comprimir el eje perpendicular con el inverso; es generalización propia del `squish` de aterrizaje de Celeste, no una cita.
- Estela fantasma barata: guardar (textura/fotograma, posición, escala, volteo) cada N ms durante el dash, dibujar con tinte plano y alfa decreciente, reciclar objetos (pool). En un runtime esquelético hay que "congelar" la pose: o se renderiza el esqueleto a una textura en ese instante, o se clona el esqueleto con la pose aplicada (más caro).
- Destello de golpe: shader que mezcla el color del sprite hacia blanco con un parámetro 0–1 durante 1–3 frames; contorno: muestrear el alfa de los 4–8 vecinos; disolución: comparar una textura de ruido con un umbral que sube. Son técnicas estándar sin fuente consultada aquí; en Spine el "tint black" (color oscuro por slot, desde 3.6 según [blog de Spine 3.6](http://esotericsoftware.com/blog/Spine-3.6-tint-black-clipping-weight-painting-and-more)) permite el destello sin shader propio.

### Gaps
- Cupo de búsquedas agotado: sin fuentes sobre smear shaders (desplazamiento de vértices por velocidad + ruido), trail renderers, ni implementaciones documentadas de afterimages en Dead Cells/Hades; sin fuente para hitstop/"The Art of Screenshake" (Vlambeer, Jan Willem Nijman) — citar tras verificar.
- No se encontró charla primaria de Supergiant sobre su pipeline; la cifra "942.489 fotogramas" aparece solo en una fuente secundaria ([hyperlific](https://www.hyperlific.com/articles/jen-zees-2d-defiance-and-the-hand-that-paints-hades-ii/)) y no debe darse por confirmada.

## 5. Mezcla y capas de animación (crossfades, aditivas, pistas de Spine, inercialización, motion matching, retargeting, skins)

### Takeaway
En Spine, las capas son "tracks" aplicadas de menor a mayor, con alfa y modo reemplazar/sumar; **en 4.3 la API aditiva cambió** (`MixBlend`/`holdPrevious` → `setAdditive`). La inercialización sustituye el crossfade (dos animaciones evaluadas) por una sola animación más un desfase que decae con un muelle: más barato y aplicable a 2D.

### Cited Findings
- Spine 4.2, `TrackEntry.mixBlend`: "Controls how properties keyed in the animation are mixed with lower tracks. Defaults to MixBlend#replace, which replaces the values from the lower tracks with the animation values. MixBlend#add adds the animation values to the values from the lower tracks." Solo puede fijarse antes del primer `apply()` [leído directamente] — [AnimationState.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/AnimationState.ts).
- `holdPrevious` (4.2): al mezclar entre dos animaciones que animan la misma propiedad, si una pista inferior también la anima, el valor "briefly dip toward the lower track value during the mix" porque una va de 100 % a 0 % y la otra de 0 % a 100 %; `holdPrevious = true` mantiene la primera al 100 % durante la mezcla [leído directamente] — [AnimationState.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/AnimationState.ts).
- Umbrales durante la mezcla de salida: `mixAttachmentThreshold`, `eventThreshold`, `mixDrawOrderThreshold` (por defecto 0: adjuntos, eventos y orden de dibujo de la animación saliente **no** se aplican mientras se desvanece); `alphaAttachmentThreshold` [leído directamente] — [AnimationState.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/AnimationState.ts).
- Animación vacía: "An empty animation has no timelines and serves as a placeholder for mixing in or out"; mezclar hacia vacío hace que la anterior se aplique cada vez menos [leído directamente] — [AnimationState.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/AnimationState.ts). Guía: las pistas se aplican en orden desde la más baja; el alfa de una pista superior la mezcla con las inferiores [vía buscador] — [Applying Animations – Spine Runtimes Guide](https://esotericsoftware.com/spine-applying-animations).
- El `AnimationState` no tiene efectos secundarios salvo los listeners, "so the animation state can be applied to multiple skeletons to pose them identically" [leído directamente] — [AnimationState.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/AnimationState.ts).
- **Cambio en 4.3**: "`MixBlend` and `MixDirection` are no longer used by timelines. The new system uses `bool fromSetup, bool add, bool out` parameters and a bitmask-based hold system that replaces `holdPrevious` and `interruptAlpha`"; se añaden `TrackEntry::getAdditive()/setAdditive()` y `Timeline::getAdditive()/getInstant()`; se eliminan `get/setHoldPrevious` y `get/set_mix_blend` [leído directamente] — [CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md).
- Aviso práctico de aditivas en Spine: una animación aditiva necesita claves en pistas inferiores sobre las que sumar [vía buscador] — [foro Esoteric](https://ja.esotericsoftware.com/forum/d/17207-trouble-animating-with-tracks-and-mixblend_add).
- **Inercialización**: David Bollo, GDC 2018, "Inertialization: High-Performance Animation Transitions in 'Gears of War'": Gears of War 4 abandonó las transiciones mezcladas y trató la transición como post-proceso; ganancia de rendimiento por no evaluar varias animaciones a la vez; matemática para vectores y cuaterniones [vía buscador] — [GDC Vault](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions); [Game Developer](https://gamedeveloper.com/art/video-high-performance-animation-transitions-in-i-gears-of-war-i-).
- Implementación con muelle: se guarda el desfase (y su velocidad) entre la pose vieja y la nueva en el instante del cambio y se deja decaer con `decay_spring_damper_exact` (código en §1) [leído directamente el código] — [orangeduck/Spring-It-On common.h](https://raw.githubusercontent.com/orangeduck/Spring-It-On/main/common.h); descripción [vía buscador]: [AnimForge: Inertialization and Dead Blending](https://animforgesystems.com/blog/inertialization-and-dead-blending.html).
- **Motion matching** (sobre todo 3D): Simon Clavet (Ubisoft Montréal), GDC 2016, "Motion Matching and The Road to Next-Gen Animation"; elige continuamente el mejor fotograma de una base de datos grande según el estado actual y la trayectoria prevista [vía buscador] — [GDC Vault](https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road).
- Klei (GDC 2014, Jeff Agala, "2D Animation at Klei Entertainment"): pipeline en Flash con exportador propio, atlas de texturas y *stategraph*; permite cambio de vestuario/color y **reutilización de animaciones** entre personajes [vía buscador] — [GDC Vault](https://gdcvault.com/play/1020165/2D-Animation-at-Klei); [Internet Archive](https://archive.org/details/GDC2014Agala); [Game Developer](https://www.gamedeveloper.com/art/video-doing-2d-game-animation-the-klei-way).

### Inferences
- Inercialización en 2D esquelético (receta): al cambiar de animación, para cada hueso guardar `offset = pose_vieja − pose_nueva` (rotación con diferencia de ángulo más corta, traslación, escala) y su velocidad; cada frame aplicar `pose = animación_nueva + offset` y decaer `offset` con el muelle. Coste: una sola animación evaluada por personaje, útil con muchos personajes. No he encontrado un runtime 2D que lo traiga de serie; es aplicación propia de las fuentes 3D.
- Capas típicas de un personaje de roguelike en Spine: pista 0 locomoción; pista 1 tren superior (ataque/apuntado) con alfa; pista 2 aditiva (respiración, retroceso por golpe); pista 3 cara/parpadeo. Al migrar a 4.3 hay que reescribir el código que usaba `MixBlend.add`/`holdPrevious`.
- "Blend trees" 1D/2D (mezclar caminar/correr por velocidad) en Spine se montan a mano con dos pistas y alfa, o en 4.3 con sliders.

### Gaps
- Skins de Spine (un esqueleto, muchos personajes; combinar skins en runtime; reempaquetar atlas) y retargeting entre esqueletos: sin fuente consultada (cupo agotado). Solo consta, vía foro, que el reempaquetado en runtime puede meter los adjuntos usados en una sola página de atlas ([foro Esoteric](https://es.esotericsoftware.com/forum/d/28180-reducing-batches--draw-calls-multiple-textures-materials)).
- Detalles matemáticos de la charla de Bollo no leídos.

## 6. Rendimiento a escala (cientos o miles de entidades animadas)

### Takeaway
Un runtime esquelético calcula huesos, vértices y recortes en CPU por cada instancia, así que no escala a miles: para hordas hay que hornear a hojas de sprites o a texturas de animación con instancing, y reservar el esqueleto en vivo para jugador y jefes. Las palancas dentro de Spine son: una sola página de atlas, sin clipping, pocas transformaciones de vértice y actualizar solo una parte de los esqueletos por frame.

### Cited Findings
**Guía de Esoteric** [vía buscador]
- Métricas de CPU más importantes: huesos, líneas de tiempo, transformaciones de vértice, restricciones y clipping; "only after a performance problem occurs should additional effort be made to simplify the skeletons" — [Metrics view – Spine User Guide](http://en.esotericsoftware.com/spine-metrics).
- Con muchos esqueletos "it may be acceptable to only update a subset of them each frame, in a round-robin fashion" — [Metrics view](http://en.esotericsoftware.com/spine-metrics).
- **Clipping**: se hace en CPU y "can be very expensive", sobre todo con mallas de muchos vértices; recomendación: polígono de recorte de solo 3 vértices si se puede, convexo, y que recorte los menos triángulos posibles; el tamaño del polígono no afecta; los polígonos cóncavos se descomponen primero en convexos y cada uno se comprueba contra todo lo recortado — [Clipping attachments – Spine User Guide](http://en.esotericsoftware.com/spine-clipping).
- Pesos: los pesos multiplican las transformaciones de vértice (100 vértices × 2 huesos = 200) — [Mesh attachments](http://esotericsoftware.com/spine-meshes).
- Batching: las llamadas de dibujo solo se unen si comparten la misma textura de página de atlas y el mismo shader; varios atlas por esqueleto multiplican las llamadas; agrupar en el orden de dibujo los adjuntos del mismo material las fusiona — foros de Esoteric: [reducing batches](https://es.esotericsoftware.com/forum/d/28180-reducing-batches--draw-calls-multiple-textures-materials), [how to optimize draw calls in Unity](https://esotericsoftware.com/forum/d/24925-how-to-optimized-lots-of-drawcalls-in-unity), [optimizing many spines](https://de.esotericsoftware.com/forum/d/16520-optimizing-many-spines).
- spine-unity 4.3, "Update When Invisible": modo de actualización que se usa cuando el MeshRenderer no es visible y vuelve a `FullUpdate` al hacerse visible; hay incidencias conocidas (eventos que saltan de golpe al volver a ser visible en modo "Only Animation Status") — [spine-unity Main Components](http://esotericsoftware.com/spine-unity-main-components); [issue #1954](https://github.com/EsotericSoftware/spine-runtimes/issues/1954).

**Hornear y GPU**
- Godot: "bones are animated on the CPU and so you end having to calculate thousands of operations every frame and it becomes impossible to have thousands of objects. Using vertex animation in a vertex shader, you avoid using bones"; se dibujan con MultiMesh y se desfasa cada instancia con `INSTANCE_CUSTOM` (`float time = (TIME * time_scale) + (6.28318 * INSTANCE_CUSTOM.x);`) [leído directamente] — [Godot docs: Animating thousands of fish](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/performance/vertex_animation/animating_thousands_of_fish.rst).
- Godot MultiMesh: "a single draw primitive that can draw up to millions of objects in one go"; inconveniente: no hay culling por instancia (todo o nada; se puede trocear en varios MultiMesh por zonas); se puede pasar información al shader mediante texturas en coma flotante; la doc está marcada como desactualizada [leído directamente] — [Godot docs: Optimization using MultiMeshes](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/performance/using_multimesh.rst).
- Hornear Spine a GPU: existe un paquete comercial de Unity, "Spine GPU Animation", que hornea clips a recursos GPU compartidos (una malla, un material y una textura de huesos para muchas instancias); limitaciones declaradas: sin cambio de skin en runtime, sin eventos, sin mezcla ni transiciones [vía buscador; página de tienda, no evaluado] — [Unity Asset Store](https://assetstore.unity.com/packages/tools/animation/spine-gpu-animation-422530). Explicación del método (shader de Spine que lee una textura de animación + fusión de mallas): [Zhihu](https://zhuanlan.zhihu.com/p/1913682261825556571).
- Patrón general (3D, adaptable): hornear matrices de huesos a una textura, pasar datos por instancia y hacer el skinning en el vertex shader — [UnityGpuInstancedAnimation](https://github.com/piti6/UnityGpuInstancedAnimation); [GPUSkinningDemo](https://github.com/Tricolour1/GPUSkinningDemo); [NVIDIA Skinned Instancing white paper](https://developer.download.nvidia.com/SDK/10/direct3d/Source/SkinnedInstancing/doc/SkinnedInstancingWhitePaper.pdf). Limitación: lo horneado solo reproduce lo horneado; la mezcla exige trabajo extra.

**Texturas y memoria** [vía buscador salvo Godot]
- WebGL `MAX_TEXTURE_SIZE`: ≥ 4096 en el 100 % de dispositivos de la encuesta; ≥ 8191 solo ~81 % en Android — [web3dsurvey](https://web3dsurvey.com/webgl/parameters/MAX_TEXTURE_SIZE).
- Un atlas 4096² RGBA8 sin comprimir ocupa ~67 MB de memoria gráfica (4096 × 4096 × 4 bytes) — [labelle-bgfx issue #134](https://github.com/labelle-toolkit/labelle-bgfx/issues/134).
- KTX2/Basis Universal: un solo archivo que se transcodifica al cargar al formato que soporte el dispositivo (BC7 en escritorio, ASTC en móvil moderno, ETC2 como alternativa); el transcodificador pesa ~200 KB — [polyforge](https://polyforge.xyz/learn/texture-compression-jpeg-png-ktx2-webp). ASTC: 4×4 = 8 bits/píxel, 8×8 = 2 bits/píxel (cita secundaria de la especificación Khronos) — [gteki PR #274](https://github.com/nurockplayer/gteki/pull/274).
- Godot: la compresión VRAM da una relación 4:1 (6:1 en texturas opacas con S3TC); los modos Lossless/Lossy reducen el archivo pero **no** la memoria de vídeo; para pixel art se recomienda desactivar la compresión VRAM; Basis Universal da archivos muy pequeños a costa de calidad y tiempo de compresión [leído directamente] — [Godot docs: Importing images](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/assets_pipeline/importing_images.rst).
- Alfa premultiplicado (PMA): bordes oscuros = textura empaquetada con PMA leída como alfa normal (o al revés); con PMA la mezcla correcta es `GL_ONE, GL_ONE_MINUS_SRC_ALPHA`; los shaders de spine-unity esperan PMA por defecto; hay runtimes que no leen el flag del atlas y hay que fijarlo a mano — [Premultiplied alpha guide (foro Esoteric)](https://de.esotericsoftware.com/forum/d/3132-premultiplied-alpha-guide); [spine-sdl dark borders](https://it.esotericsoftware.com/forum/d/28185-spine-sdl-dark-borders-around-transparent-areas).

**Postmortems**
- Vampire Survivors: versiones anteriores a la 1.6 en Phaser; desde la 1.6 en Unity; el motivo anunciado fue mejorar el rendimiento general — [Wikipedia](https://en.wikipedia.org/wiki/Vampire_Survivors). Un análisis externo ve indicios de *object pooling* y el paquete Burst en la versión Unity (inferencia del autor del análisis, no confirmación de Poncle) — [Medium: Unity Case Study](https://medium.com/@simon.nordon/unity-case-study-vampire-survivors-806eed11bebb).

### Inferences
- Escalera de coste por entidad (de más barato a más caro), síntesis propia: sprite de 2–4 fotogramas + bamboleo por shader/escala → hoja de sprites horneada desde el rig → rig en vivo sin mallas ni clipping, actualizado a media/tercio de frecuencia → rig completo con mallas, físicas y pistas. Un survivor-like usa los dos primeros escalones para hordas.
- LOD de animación: (a) no actualizar lo que está fuera de cámara (solo avanzar el tiempo); (b) round-robin (cada esqueleto 1 de cada N frames con delta acumulado); (c) compartir un `AnimationState` entre muchos enemigos idénticos y sincronizados —lo permite que `apply()` no tenga efectos secundarios (§5)—; (d) desactivar física (`Physics.none`) y pistas secundarias a distancia.
- Hornear a hoja de sprites cuesta memoria: fotogramas × tamaño × 4 bytes sin comprimir. Con el techo seguro de 4096² (~67 MB) por atlas en web/móvil, conviene 8–12 fps horneados y enemigos pequeños; el pixel art no admite bien la compresión VRAM (Godot lo desaconseja), así que ahí la memoria es la sin comprimir.
- En Phaser/WebGL (2D por lotes), lo que rompe el lote es cambiar de textura o de modo de mezcla: mismo atlas para todos los enemigos y evitar mezclas aditivas intercaladas. Es principio general coherente con lo que dicen los foros de Esoteric, no una cita de Phaser.

### Gaps
- No se encontró postmortem técnico primario de Poncle ni de otros survivor-likes (Brotato, Halls of Torment, Deep Rock Survivor, Megabonk) sobre animación a escala; cupo de búsquedas agotado.
- No se pudieron leer las páginas de rendimiento de spine-unity/Metrics en original: sin cifras oficiales (y no se inventan). **No hay benchmarks en estas notas a propósito.**
- VAT específicamente para sprites 2D deformables y límites de memoria por pestaña en iOS Safari: sin fuente.

## 7. Herramientas y pipeline para equipos; pipelines híbridos

### Takeaway
Las fuentes primarias accesibles apuntan a tres modelos de pipeline: Flash/vectorial con exportador propio y reutilización (Klei), 3D pre-renderizado a sprites (Dead Cells, Hades 1) y esquelético 2D con runtime (Spine). Sobre convenciones de nombres, QA y versionado apenas hay material público verificable en esta sesión.

### Cited Findings
- Klei: proceso de construcción en Flash, exportador propietario, atlas de texturas, *stategraph* (máquina de estados que dispara animaciones), intercambio de vestuario y color, reutilización de animaciones [vía buscador] — [GDC Vault: 2D Animation at Klei](https://gdcvault.com/play/1020165/2D-Animation-at-Klei). Hubo una charla posterior (GDC 2017) de los mismos ponentes [vía buscador] — [Game Developer](https://www.gamedeveloper.com/art/video-doing-2d-game-animation-the-klei-way).
- Dead Cells: un solo artista durante ~1 año; eligió 3D→pixel art para poder rehacer animaciones sin redibujar; animación basada en poses clave como en 2D [vía buscador] — [Game Developer: Art Design Deep Dive](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells); [Habr](https://habr.com/post/416589).
- Spine: los eventos de animación tienen umbral de mezcla (`eventThreshold`) — por defecto los eventos de una animación que se está desvaneciendo no se disparan, dato clave para QA de sonidos/golpes [leído directamente] — [AnimationState.ts (4.2)](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/spine-ts/spine-core/src/AnimationState.ts).
- Versionado: editor y runtime de Spine deben coincidir en versión mayor.menor; 4.3 rompe API (spine-c reescrito y autogenerado desde spine-cpp; funciones renombradas, p. ej. `spSkeleton_setToSetupPose()` → `spine_skeleton_setup_pose()`) [leído directamente] — [CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md).
- Spine 4.3: linked meshes heredan líneas de tiempo de **secuencia** (fotograma a fotograma dentro de un slot), base de los pipelines híbridos esqueleto + frame-by-frame [leído directamente] — [CHANGELOG 4.3](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.3/CHANGELOG.md).
- Godot: animar el esqueleto dentro del motor permite controlar desde la misma animación partículas, shaders, sonidos, llamadas a scripts, colores [leído directamente] — [Godot docs: 2D skeletons](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/animation/2d_skeletons.rst).

### Inferences
- Híbrido recomendado (síntesis): cuerpo esquelético + manos/caras/VFX como adjuntos intercambiables o secuencias fotograma a fotograma dentro de slots; los VFX grandes fuera del rig, como hojas de sprites, para no romper el lote ni inflar el atlas del personaje.
- Lista mínima de pipeline para equipo (criterio propio, sin fuente): nombres `personaje/accion_variante` estables porque el código los referencia; eventos con nombres cerrados (`hit`, `step`, `spawn_fx`) documentados; exportación por línea de comandos en CI con la versión del editor fijada; un visor de animaciones en el juego (el proyecto ya tiene `?escena=`) para QA; presupuesto por personaje (huesos, vértices, páginas de atlas) revisado con la vista Metrics.

### Gaps
- Sin fuentes consultadas sobre convenciones de nombres, guías de estilo, cartas de tiempos (timing charts), QA de animación ni exportación automatizada de Spine por CLI (cupo agotado; la doc de Esoteric no fue accesible).
- Red Hook (Darkest Dungeon) y Team Cherry (Hollow Knight): no se obtuvo ninguna fuente sobre sus pipelines de animación; lo único hallado sobre Team Cherry es que usaron herramientas de Unity y Playmaker para enemigos ([Unity: Made with Unity – Hollow Knight](https://unity.com/made-with-unity/hollow-knight)), sin detalles de animación.

## 8. Charlas y lecturas de expertos (con URL)

### Takeaway
El núcleo citable y verificado es: Rain World (GDC 2016), Rosen (GDC 2014), Eiserloh (GDC 2016), Klei (GDC 2014/2017), Skullgirls (GDC 2014), Bollo (GDC 2018), Clavet (GDC 2016), más los artículos de muelles de Holden y Chou. No se localizaron charlas nuevas de tecnología de animación 2D de 2024–2026.

### Cited Findings
- Joar Jakobsson y James Therrien, "The Rain World Animation Process", GDC 2016 Animation Bootcamp — [YouTube](https://www.youtube.com/watch?v=sVntwsrjNe4); [Game Anim](https://www.gameanim.com/2017/07/24/rain-world-animation-process/).
- David Rosen, "Animation Bootcamp: An Indie Approach to Procedural Animation", GDC 2014 — [GDC Vault](https://gdcvault.com/play/1020583); [Game Anim](https://www.gameanim.com/2018/03/04/indie-approach-procedural-animation/).
- Squirrel Eiserloh, "Math for Game Programmers: Juicing Your Cameras With Math", GDC 2016 — [GDC Vault](https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing); [YouTube](https://www.youtube.com/watch?v=tu-Qe66AvtY).
- Jeff Agala (Klei), "2D Animation at Klei Entertainment", GDC 2014 — [GDC Vault](https://gdcvault.com/play/1020165/2D-Animation-at-Klei); [Internet Archive](https://archive.org/details/GDC2014Agala).
- Mariel Cartwright (Lab Zero), "Animation Bootcamp: Fluid and Powerful Animation within Frame Restrictions" (Skullgirls: claves fuertes, anticipación, timing) — [GDC Vault](https://gdcvault.com/play/1020575/Animation-Bootcamp-Fluid-and-Powerful).
- David Bollo, "Inertialization: High-Performance Animation Transitions in 'Gears of War'", GDC 2018 — [GDC Vault](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions).
- Simon Clavet, "Motion Matching and The Road to Next-Gen Animation", GDC 2016 — [GDC Vault](https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road).
- Thomas Vasseur (Motion Twin), "Art Design Deep Dive: Using a 3D pipeline for 2D animation in Dead Cells" (artículo, ene-2018) — [Game Developer](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-dead-cells).
- t3ssel8r, "Giving Personality to Procedural Animations using Math" (vídeo, 2022) — [YouTube](https://www.youtube.com/watch?v=KPoeNZZ6H4s); reseña: [Hackaday](https://hackaday.com/2022/06/30/a-math-based-personality-for-games).
- Daniel Holden, "Spring-It-On: The Game Developer's Spring-Roll-Call" + código — [artículo](https://theorangeduck.com/page/spring-roll-call); [código](https://github.com/orangeduck/Spring-It-On).
- Allen Chou, "Game Math: Precise Control over Numeric Springing" y "More on Numeric Springing" (2015) — [parte 1](https://allenchou.net/2015/04/game-math-precise-control-over-numeric-springing/); [parte 2](https://allenchou.net/2015/04/game-math-more-on-numeric-springing/).
- Ryan Juckett, "Damped Springs" — [ryanjuckett.com](https://www.ryanjuckett.com/damped-springs/) (URL conocida; contenido no verificado en esta sesión).
- Rain World: The Watcher, diseño procedural (blog de Unity, 2025) — [Unity blog](https://unity.com/blog/exploring-procedural-design-rain-world).
- Estado de versiones: Spine 4.3 publicado (un resumen del buscador da la fecha 7-jul-2026, **sin confirmar**); 4.2 introdujo la física — [Blog: Spine 4.3 released](https://en.esotericsoftware.com/blog/Spine-4.3-released); [CHANGELOG 4.2](https://raw.githubusercontent.com/EsotericSoftware/spine-runtimes/4.2/CHANGELOG.md). GDC pasó a llamarse "GDC Festival of Gaming" desde la edición de 2026 [vía buscador] — [Wikipedia: Game Developers Conference](https://en.wikipedia.org/wiki/Game_Developers_Conference).

### Inferences
- Para el lector con 15 años de oficio, el orden de mayor rendimiento por hora es: Holden (muelles) → t3ssel8r (f/ζ/r) → Rain World → Rosen → Bollo (inercialización); las cinco comparten una idea: animar el *comportamiento del valor* en vez de dibujar cada fotograma.

### Gaps
- Sin fuente hallada para charlas de Supergiant, Red Hook y Team Cherry sobre animación; ni para charlas 2024–2026 específicas de tecnología de animación 2D (la búsqueda solo devolvió sesiones 3D de la Animation Summit 2025). Conviene una segunda pasada con más cupo de búsquedas y con los dominios `gdcvault.com`, `esotericsoftware.com`, `theorangeduck.com`, `allenchou.net`, `ryanjuckett.com` permitidos en la red de la sesión.

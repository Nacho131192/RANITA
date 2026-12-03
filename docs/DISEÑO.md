# Documento de diseño — «Antojitos» (nombre provisional)

> **Tema actual (versión 0.3): barra de sushi en horizontal.** Tras las pruebas con jugadores, la rana y los insectos se cambiaron por una barra de sushi giratorio: los platos salen de la cocina por un noren, el jugador mueve los platos giratorios y cada cliente (Tanaka, Kenta, Mika y la abuela Haru, que se turnan) quiere sus piezas en el orden de su comanda. Si le llega algo que no ha pedido, se lo come igual y pone cara de asco. Las reglas son las mismas; este documento conserva el diseño original como referencia.


> **Versión 1** · 3 de diciembre de 2026 · Fase 0.1 de [HOJA_DE_RUTA.md](HOJA_DE_RUTA.md)
> Decisiones tomadas por Claude a petición del usuario. Todo es revisable tras el prototipo.

## En una frase
Una rana glotona tiene un **antojo**: quiere comer unos ingredientes **en un orden concreto**. Tú colocas los **desvíos** de las cintas, pulsas **«¡A comer!»** y miras cómo todo fluye hasta su boca, ¡lengüetazo a lengüetazo!

## Por qué este diseño (lo que dicen los datos)
- Los puzles de **flujo y orden** son lo que más crece en 2026 (Pixel Flow!, Rotate Rings, sort ×3 en ingresos) y el puzle tiene la mejor retención por género.
- **Planificar y soltar** (en vez de reflejos o "toca para enviar") lo hace tranquilo y cozy, se diferencia de los clones de "bandeja con huecos" y produce el mejor vídeo de 15 s: *colocas → sueltas → todo encaja*.
- Una **mascota con reacciones** es la diferenciación y el motor de la meta-progresión.

## Bucle de un nivel (1–3 minutos)
1. **Mirar.** Arriba, el **bocadillo del antojo** de la rana (p. ej. 🍓 🪰 🍓 🫐). Arriba del tablero, los **dispensadores** muestran en qué orden soltarán sus ingredientes.
2. **Planificar.** La cinta está parada. Tocas cada **desvío** para elegir su dirección inicial (izquierda/derecha).
3. **Soltar.** Pulsas **«¡A comer!»**. La simulación avanza en pasos fijos: cada ingrediente baja por la cinta y sigue los desvíos.
4. **Resultado.**
   - Ingrediente correcto en la boca → **lengüetazo**, sonido con tono ascendente, la rana se infla un poco.
   - Ingrediente que sobra → cae en la **cesta de sobras** (capacidad limitada, p. ej. 3).
   - Ingrediente equivocado en la boca, o cesta llena → la rana pone cara de «puaj», la cinta se para y **reintentas al instante** (sin castigo, sin vidas).
5. **Victoria.** Antojo completo → eructo tierno, corazón, confeti y estrellas.

## Reglas exactas (versión inicial)
- **Tablero** en cuadrícula vertical (≈ 6 × 8 casillas), formato móvil 9:16.
- **Casillas:** cinta recta, curva, desvío, dispensador (entrada), boca de la rana (salida), cesta de sobras (salida), vacío.
- **Desvío:** tiene 2 salidas; el jugador elige la inicial tocándolo antes de soltar. Durante la simulación no se toca nada.
- **Simulación determinista** por pasos: mismo planteamiento → mismo resultado siempre. Dos ingredientes nunca ocupan la misma casilla (los dispensadores sueltan con un ritmo fijo).
- **Estrellas:** ★ completar · ★★ con como mucho 1 sobra · ★★★ además comerse la **golosina dorada** opcional (una mosca dorada que a veces aparece).
- **Botón ×2** para acelerar la simulación. **Botón de reinicio** siempre visible.

## Progresión de mecánicas (una nueva cada ~10 niveles)
| Niveles | Novedad | Qué añade |
|---|---|---|
| 1–10 | Desvíos simples | Lo básico; 3 primeros niveles = tutorial sin texto (una mano animada señala) |
| 11–20 | **Desvío alterno** | Cambia de dirección solo después de cada ingrediente: obliga a pensar en secuencias |
| 21–30 | **Golosina dorada** | Objetivo opcional para la 3.ª estrella |
| 31–40 | **Caja de espera** | Guarda un ingrediente y lo suelta cuando pasa el siguiente: permite reordenar |
| 41–50 | **Filtro** | Separa lo que vuela de lo que no |
| 51–60 | **Dos ranas** | Cada una con su antojo; repartir bien |
| 61+ | Combinaciones | Mezcla de todo con dificultad en dientes de sierra |

> **Actualización (prototipo v0.1):** las cuatro primeras mecánicas se presentan ya en los niveles 1–12, hechos a mano. Por decisión del usuario, las nuevas no esperarán al final: la **caja de espera** aparecerá hacia el nivel 18–20 y el **filtro** hacia el 28–30, y el generador las mezclará a partir de ahí.

## La mascota: la rana
- Redonda, verde, mofletes rosados, ojos grandes encima de la cabeza; contorno grueso, estilo plano pastel.
- **Expresiones:** esperando (parpadea, mira el bocadillo) · anticipación (abre la boca cuando algo se acerca) · feliz (lengüetazo) · «puaj» · celebrando (eructo + corazón) · dormida (en el menú si no juegas).
- **Nombre provisional:** «Rani».

## Meta-progresión y retención
- **La charca de Rani:** las estrellas dan **nenúfares** (moneda blanda) para comprar decoración (flores, farolillos, una casita) y **accesorios** (gorritos, lazos).
- **Antojo del día:** un nivel diario igual para todos + **racha** de días.
- Mapa de niveles con estrellas; nada se bloquea por tiempo ni por vidas.

## Sensaciones («jugo»)
- Ingredientes que rebotan al caer en la cinta; desvío que hace «clic» y gira con rebote.
- Lengüetazo con aplastar y estirar; tono que **sube** con cada acierto seguido.
- Partículas suaves al comer; pequeña sacudida solo en la victoria.
- Música ambiental tranquila (charca, grillos) en bucle; todo silenciable; vibración opcional.

## Monetización (solo a partir de la Fase 6; en web, el SDK del portal)
- **Recompensados:** «Pista» (fija un desvío correcto), «Ver la solución», «Doble de nenúfares».
- **Intersticiales:** nunca antes del nivel 5, como mucho cada 3 niveles, nunca a mitad de nivel.
- **Compras:** «Quitar anuncios», packs de nenúfares y accesorios cosméticos.

## Objetivos, no-objetivos y anti-objetivos
- **Objetivos:** se entiende en 3 s sin texto · cada nivel da un pequeño «¡ajá!» · el vídeo de 15 s apetece verlo.
- **No-objetivos (por ahora):** multijugador, cuentas de usuario, temporizadores, vidas, historia con diálogos, 3D.
- **Anti-objetivos (fracaso aunque funcione):** frustrar (niveles injustos, castigos), anuncios que interrumpen, parecerse a un juego existente, textos obligatorios para entender.

## Decisiones técnicas
- **Phaser 3 + TypeScript + Vite**, todo en texto plano (lo que Claude maneja mejor).
- **La lógica separada del dibujo:** la simulación es TypeScript puro y testeable; Phaser solo la anima.
- **Niveles en JSON.** Un **solucionador automático** prueba todas las combinaciones de desvíos para garantizar que cada nivel tiene solución y estimar su dificultad. Más adelante, generador de niveles.
- Guardado en `localStorage` (web) → almacenamiento nativo (móvil, Capacitor).
- Textos traducibles desde el día 1 (español + inglés).

## Lo que queda para el prototipo (Fase 1)
Tamaño exacto del tablero, ritmo de los dispensadores, capacidad de la cesta, ingredientes concretos (ahora todo bichos: mosca, mariquita y caracol, más la hoja) y arte provisional con formas simples.

## Pendientes del usuario
- Comprobar el nombre «Antojitos» en tiendas y marcas antes de usarlo en público (Fase 0.2).
- Elegir la carpeta permanente del proyecto (Claude avisará justo antes de crearlo).

# Cómo crear niveles

Todos los niveles están en [`src/levels/niveles.json`](../src/levels/niveles.json). No hace falta tocar código para añadir o cambiar uno.

## Formato

```json
{
  "id": 1,
  "map": ["..A..", "..v..", ".vsv.", ".v.v.", ".X.F."],
  "switches": [{ "outs": ["L", "R"] }],
  "dispensers": { "A": ["fresa", "fresa", "fresa"] },
  "cravings": { "F": ["fresa", "fresa", "fresa"] },
  "basket": 3,
  "start": [0]
}
```

| Campo | Qué es |
|---|---|
| `map` | El tablero: una cadena por fila, un carácter por casilla (ver la leyenda) |
| `switches` | Las dos salidas de cada desvío (`U` arriba, `D` abajo, `L` izquierda, `R` derecha), **en orden de lectura** (de izquierda a derecha y de arriba abajo) |
| `dispensers` | Lo que suelta cada dispensador, en orden |
| `cravings` | El antojo de cada rana, en orden |
| `basket` | Cuántos ingredientes caben en la cesta de sobras (todas las cestas comparten el contador) |
| `start` | *(opcional)* Cómo están los desvíos al empezar; por defecto todos a 0 (su primera salida) |
| `every` | *(opcional)* Cada cuántos pasos puede soltar un dispensador; por defecto 2 |
| `dispenserDirs` | *(opcional)* Hacia dónde suelta cada dispensador; por defecto abajo |

## Leyenda del mapa

| Carácter | Casilla |
|---|---|
| `.` | vacío |
| `v` `^` `<` `>` | cinta hacia abajo, arriba, izquierda, derecha |
| `s` | desvío normal (el jugador elige su salida) |
| `a` | desvío alterno (cambia de salida solo tras cada ingrediente) |
| `A`–`E` | dispensador |
| `F`–`K` | rana (la `F` es Rani; la `G`, la segunda rana) |
| `X` | cesta de sobras |

Ingredientes: `fresa`, `arandano`, `mosca`, `hoja`, `dorada` (la mosca dorada es un extra: no cuenta para el antojo ni para la cesta).

## Reglas de la simulación

- Cada paso, los ingredientes avanzan una casilla. Los más antiguos se mueven primero; si la casilla de delante está ocupada, esperan.
- Cuando dos cintas se juntan y llegan a la vez, pasa primero el ingrediente más antiguo.
- Un desvío alterno cambia de lado justo después de que pase cada ingrediente (incluida la mosca dorada).
- Se pierde si una rana recibe algo que no toca, si una rana llena recibe más, si la cesta se desborda, si algo cae al vacío o si al final alguna rana sigue con hambre.

## Comprobar los niveles

```
npm run niveles
```

Prueba **todas** las combinaciones de desvíos de cada nivel y muestra cuántas ganan (cuantas menos, más difícil), si la mosca dorada es posible y cualquier problema (sin solución, cintas que apuntan al vacío, se gana sin tocar nada…).

Para ver paso a paso qué pasa con una combinación concreta:

```
npm run niveles -- 3 011
```

`npm test` también falla si algún nivel tiene problemas.

## Niveles automáticos

Los niveles 1–12 están hechos a mano (`niveles.json`): son los tutoriales y presentan cada mecánica. Del 13 en adelante los crea el generador y se guardan en `src/levels/generados.json`.

```
npm run generar
```

Cómo funciona (`src/logic/generator.ts`):

1. Construye al azar una red de cintas que solo bajan o van de lado, así que nunca hay bucles. Ningún desvío devuelve un ingrediente por donde vino ni apunta de lado a otro desvío.
2. Reparte ingredientes al azar y elige una combinación de desvíos. Con ella «graba» qué recibe cada rana: ese es su antojo. Por eso el nivel siempre tiene solución.
3. Lo descarta si hay más de una o dos soluciones, si algún desvío no importa (cambiarlo no hace perder), si no hay nada que separar o si el antojo es demasiado largo.
4. La posición inicial es la combinación perdedora más alejada de la solución.
5. Puntúa la dificultad: combinaciones posibles frente a soluciones, desvíos alternos, número de ingredientes, ranas y cruces.
6. De cada fase genera ~160 candidatos y elige los que tocan, de fácil a difícil, con un pico cada 4 niveles (dientes de sierra).

Las fases, cuántos niveles tiene cada una y qué se permite en ellas se configuran al principio de `scripts/generar-niveles.ts`. Es reproducible: con las mismas semillas salen siempre los mismos niveles. Para cambiar un nivel concreto que no guste, cambia la semilla de su fase o copia el nivel a `niveles.json` y edítalo a mano.

# Cómo crear niveles

Todos los niveles están en [`src/levels/niveles.json`](../src/levels/niveles.json). No hace falta tocar código para añadir o cambiar uno.

## Formato

```json
{
  "id": 1,
  "map": ["..A..", "..v..", ".vsv.", ".v.v.", ".X.F."],
  "switches": [{ "outs": ["L", "R"] }],
  "dispensers": { "A": ["mosca", "mosca", "mosca"] },
  "cravings": { "F": ["mosca", "mosca", "mosca"] },
  "basket": 3,
  "start": [0]
}
```

| Campo | Qué es |
|---|---|
| `map` | El tablero: una cadena por fila, un carácter por casilla (ver la leyenda) |
| `switches` | Las dos salidas de cada desvío o filtro (`U` arriba, `D` abajo, `L` izquierda, `R` derecha), **en orden de lectura** (de izquierda a derecha y de arriba abajo) |
| `dispensers` | Lo que suelta cada dispensador, en orden |
| `cravings` | La comanda de cada cliente: lo que quiere comer, en orden |
| `basket` | Cuántos ingredientes caben en la cesta de sobras (todas las cestas comparten el contador) |
| `start` | *(opcional)* Cómo están los desvíos al empezar; por defecto todos a 0 (su primera salida). En un filtro, 0 = lo que vuela sale por la primera salida |
| `every` | *(opcional)* Cada cuántos pasos puede soltar un dispensador; por defecto 2 |
| `dispenserDirs` | *(opcional)* Hacia dónde suelta cada dispensador; por defecto abajo |
| `bells` | *(si hay campanillas)* Número del desvío que mueve cada campanilla, en orden de lectura (el primer desvío es el 0) |

## Leyenda del mapa

| Carácter | Casilla |
|---|---|
| `.` | vacío |
| `v` `^` `<` `>` | cinta hacia abajo, arriba, izquierda, derecha |
| `s` | desvío normal (el jugador elige su salida) |
| `a` | desvío alterno (cambia de salida solo tras cada ingrediente) |
| `f` | itamae (filtro): el pescado (salmón, atún, toro) sale por un lado y lo demás (tamago, pepino) por el otro; el jugador elige el lado |
| `c` | campana de cristal (antes «caja de espera»: guarda una pieza) |
| `m` | wasabi (antes «barro»: tarda un paso más) |
| `h` | tabla del itamae (antes «seta mágica») |
| `b` | campanilla (ver `bells`) |
| `A`–`E` | dispensador |
| `F`–`H` | cliente (hasta 3 por nivel) |
| `X` | cesta de sobras |

Ingredientes: `salmon`, `atun`, `tamago`, `pepino` y `toro` (el toro es un extra: no cuenta para la comanda ni para la cocina).

En pantalla los niveles se ven girados: lo que aquí baja, en el juego va hacia la derecha (los noren a la izquierda y los clientes a la derecha). Ver `src/logic/orientation.ts`.

## Reglas de la simulación

- Cada paso, los ingredientes avanzan una casilla. Los más antiguos se mueven primero; si la casilla de delante está ocupada, esperan.
- Cuando dos cintas se juntan y llegan a la vez, pasa primero el ingrediente más antiguo.
- Un desvío alterno cambia de lado justo después de que pase cada ingrediente (incluido el toro).
- Caja de espera: el primer ingrediente que entra en una caja vacía se queda dentro. El siguiente pasa de largo y, en cuanto sale, la caja suelta el guardado detrás de él. Resultado: cada pareja sale al revés. Si ya no va a llegar nada más, la caja suelta lo que tenga.
- Itamae (filtro): reparte según si la pieza es pescado (salmón, atún y toro) o no (tamago y pepino). Nunca cambia solo.
- Barro: el ingrediente que entra se queda un paso más. Solo importa cuando dos cintas se juntan: cambia quién llega antes al cruce.
- Tabla del itamae (en los datos, «seta», `h`): convierte el salmón en atún y el atún en salmón. Lo demás pasa igual.
- Campanilla: cada ingrediente que pasa por ella cambia de lado el desvío enlazado (en el juego, los dos llevan un aro del mismo color).
- Se pierde si un cliente recibe algo que no ha pedido, si un cliente lleno recibe más, si la cocina se desborda, si algo cae al vacío o si al final alguien sigue con hambre.

## Comprobar los niveles

```
npm run niveles
```

Prueba **todas** las combinaciones de desvíos de cada nivel y muestra cuántas ganan (cuantas menos, más difícil), si el toro es posible y cualquier problema (sin solución, cintas que apuntan al vacío, se gana sin tocar nada…).

Para ver paso a paso qué pasa con una combinación concreta:

```
npm run niveles -- 3 011
```

`npm test` también falla si algún nivel tiene problemas.

## Niveles automáticos

Hay 100 niveles en 5 mundos de 20 (`src/levels/mundos.ts`). Las reglas son las mismas en todos; cada mundo cambia la ambientación y presenta algo nuevo:

| Mundo | Niveles | Novedades (nivel tutorial) |
|---|---|---|
| 1 · El mercado | 1–20 | plato giratorio (1), alterno (5), varios clientes (10), toro (15), campana de cristal (20) |
| 2 · Barra del barrio | 21–40 | itamae (25), wasabi (30), tabla del itamae (35), campanilla (40) |
| 3 · Casa de té del jardín | 41–60 | mezclas de al menos 2 mecánicas |
| 4 · Izakaya de noche | 61–80 | mezclas más difíciles |
| 5 · El onsen nevado | 81–100 | todo junto, el pepino y los niveles más difíciles |

Una novedad cada 5 niveles. Después de cada tutorial hay niveles para practicar esa mecánica sola. Desde el 41, cada nivel lleva al menos 2 mecánicas distintas y nunca repite la combinación del nivel anterior (opción `vary` del generador, que además reparte las mecánicas para que salgan todas).

Los niveles hechos a mano (`niveles.json`) son los tutoriales y algún nivel de práctica (1, 2, 5, 6, 10, 11, 15, 16, 20, 25, 30, 35 y 40) y tienen número fijo. El generador rellena los huecos y los guarda en `src/levels/generados.json`. Las fases están en `scripts/generar-niveles.ts`: el número de niveles de cada fase tiene que cuadrar con los huecos (si no, el script avisa). `minSpecials` obliga a llevar al menos esas mecánicas distintas. El consejo de cada mecánica sale en su nivel tutorial.

`npm test` comprueba además que haya 100 niveles y que ninguna mecánica aparezca antes de su tutorial.

```
npm run generar
```

Cómo funciona (`src/logic/generator.ts`):

1. Construye al azar una red de cintas que solo bajan o van de lado, así que nunca hay bucles. Ningún desvío devuelve un ingrediente por donde vino ni apunta de lado a otro desvío. Si la fase lo pide, algunos desvíos son filtros y algunas bajadas llevan una caja de espera.
2. Reparte ingredientes al azar y elige una combinación de desvíos. Con ella «graba» qué recibe cada cliente: esa es su comanda. Por eso el nivel siempre tiene solución.
3. Lo descarta si hay más de una o dos soluciones, si algún desvío no importa (cambiarlo no hace perder), si una caja, barro, seta o campanilla no cambia nada (con una cinta normal en su lugar los clientes recibirían lo mismo), si no hay nada que separar o si la comanda es demasiado larga.
   También lo descarta si sobra alguna cinta: si un noren va directo a la cocina sin pasar por ningún plato giratorio, o si por alguna casilla no pasa ninguna pieza con ninguna combinación.
4. Tablero a la medida: quita las filas que solo tienen cintas rectas (todas las piezas las cruzan una vez, así que el puzle no cambia y el tablero queda más compacto).
5. La posición inicial es la combinación perdedora más alejada de la solución. `minMoves` exige cambiar al menos esos platos para ganar (2 en general, 3 desde el restaurante 4) y `minMerges`, al menos ese número de cruces (1 desde el restaurante 2).
6. Puntúa la dificultad: combinaciones posibles frente a soluciones, desvíos alternos, número de piezas, clientes y cruces (los cruces pesan más: obligan a pensar en el orden).
7. De cada fase genera ~160 candidatos y elige los que tocan, de fácil a difícil, con un pico cada 4 niveles (dientes de sierra).

Las fases, cuántos niveles tiene cada una y qué se permite en ellas se configuran al principio de `scripts/generar-niveles.ts`. Es reproducible: con las mismas semillas salen siempre los mismos niveles. Para cambiar un nivel concreto que no guste, cambia la semilla de su fase o copia el nivel a `niveles.json` y edítalo a mano.

## Reto del día

`src/logic/daily.ts` crea un nivel nuevo cada día usando la fecha como semilla: el mismo día sale siempre el mismo nivel, sin servidor. Solo usa las mecánicas del mundo al que ha llegado el jugador. Para probarlo: `?reto` en la dirección.

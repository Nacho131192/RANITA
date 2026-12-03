# Antojitos 🐸

Puzle tranquilo para móvil, en horizontal: una barra de sushi giratorio donde cada cliente quiere sus piezas en el orden de su **comanda**. Colocas los platos giratorios de las cintas, pulsas **«¡A servir!»** y miras cómo todo llega hasta su boca.

Prototipo de la **Fase 1** de la [hoja de ruta](docs/HOJA_DE_RUTA.md). Diseño en [docs/DISEÑO.md](docs/DISEÑO.md).

## Jugar desde cualquier sitio

**https://nacho131192.github.io/RANITA/**

Cada vez que se sube un cambio a la rama `main` de GitHub, se comprueba con los tests, se construye y se publica ahí automáticamente en un par de minutos (`.github/workflows/pages.yml`).

## Ponerlo en marcha

```
npm install
npm run dev
```

- **En el ordenador:** abre la dirección `Local` que aparece (http://localhost:5173).
- **En el móvil:** conecta el móvil a la misma red Wi-Fi y abre la dirección `Network` que aparece (por ejemplo http://192.168.0.30:5173). Si no carga, puede que el cortafuegos de Windows esté bloqueando Node: permite el acceso en redes privadas cuando lo pregunte.
- **Atajo para probar un nivel:** añade `?nivel=7` a la dirección.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (se recarga al guardar) |
| `npm test` | Tests de la simulación y de todos los niveles |
| `npm run niveles` | Analiza los niveles: soluciones, dificultad, problemas |
| `npm run generar` | Genera los niveles automáticos (13 en adelante) |
| `npm run build` | Versión final optimizada en `dist/` |

## Estructura

```
src/
  logic/      Simulación, solucionador y tipos (TypeScript puro, sin Phaser)
  levels/     niveles.json (a mano) + generados.json (automáticos) + cargador
  game/       Todo lo visual: escenas, clientes, arte SVG, sonidos, botones, guardado, textos
  main.ts     Arranque de Phaser
tests/        Tests (Vitest)
scripts/      Herramientas (analizador de niveles)
docs/         Diseño, hoja de ruta, cómo crear niveles, investigación de mercado
```

## Qué incluye el prototipo

- 100 mesas en 5 restaurantes: una novedad cada 5 mesas hasta la 40 (tutoriales hechos a mano) y el resto creado por el generador automático, de dificultad escalonada, con hasta 3 clientes.
- Pensado para el móvil: tableros de 7 columnas como máximo y toques generosos (vale con tocar cerca de un desvío).
- Rani con expresiones (respira, parpadea, sigue con la mirada, lengüetazo, «puaj», celebración).
- Sonidos y música sintetizados (sin archivos de audio), vibración.
- 3 estrellas por mesa: pedido servido · toro (o sin pistas) · a la primera.
- Pistas automáticas (el solucionador calcula la solución más cercana a lo que tienes).
- Tutorial del nivel 1 y consejos al aparecer cada mecánica nueva.
- Velocidad ×2, guardado del progreso, español e inglés.

El arte es provisional (dibujado con código). Para cambiarlo, basta con cargar imágenes con las mismas claves que genera `src/game/textures.ts`.

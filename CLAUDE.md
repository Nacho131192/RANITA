# Antojitos — notas para Claude

Puzle móvil cozy (Phaser 3 + TypeScript + Vite). El usuario habla español y no es programador: explica en español sencillo, sin jerga.

- Diseño: `docs/DISEÑO.md` · Hoja de ruta: `docs/HOJA_DE_RUTA.md` · Formato de niveles: `docs/NIVELES.md`
- `src/logic/` es TypeScript puro y determinista (sin Phaser): simulación, solucionador, tipos. Todo cambio de reglas va aquí, con tests en `tests/`.
- `src/game/` es solo presentación: anima los eventos que devuelve `Simulation.step()`.
- 100 niveles en 5 mundos (`src/levels/mundos.ts`). Tutoriales a mano en `src/levels/niveles.json` con número fijo (una novedad cada 5 niveles: desvío 1, alterno 5, dos ranas 10, dorada 15, caja 20, filtro 25, barro 30, seta 35, campanilla 40; desde el 41, al menos 2 mecánicas por nivel, alternándolas); el resto (rellenan los huecos) los crea `npm run generar` (`src/logic/generator.ts`, fases en `scripts/generar-niveles.ts`) en `generados.json`: no editar ese archivo a mano. Máximo 7 columnas por tablero (móvil). Tras tocar niveles: `npm run niveles` y `npm test` (fallan si un nivel no tiene solución, se gana sin tocar nada, o la mosca dorada es imposible).
- Comprobaciones: `npm run typecheck` y `npm test`.
- Probar en el navegador: `npm run dev` y `?nivel=N` (nivel), `?reto` (reto del día), `?mundo=N` (mapa) o `?escena=Wardrobe` (cualquier pantalla). Si el panel del navegador está oculto, Phaser no avanza: usa `game.step(t, 16)` desde la consola para avanzar el tiempo (`window.game` está expuesto).
- Arte dibujado con código: `src/game/textures.ts`, sombreros en `src/game/hats.ts`, fondos y colores de cada mundo en `src/game/worlds.ts`. Sonidos sintetizados en `src/game/audio.ts`. Guardado en `src/game/storage.ts` (versión 2).
- Economía (gotas, pistas, racha, anuncios con recompensa): `docs/ECONOMIA.md`; reglas en `src/logic/economy.ts`, anuncios en `src/game/ads.ts` (`?anuncios=prueba` para probar).
- Textos de la interfaz en `src/game/i18n.ts` (es/en), nunca escritos a mano en las escenas.
- Publicación: el usuario autoriza subir siempre a `main` directamente (cada push a `main` publica en GitHub Pages: https://nacho131192.github.io/RANITA/). Si la sesión trabaja en otra rama, sube también a `main` cuando la entrega esté verificada. Autor de commits: Nacho131192 con su email noreply de GitHub.

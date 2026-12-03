# Antojitos — notas para Claude

Puzle móvil cozy (Phaser 3 + TypeScript + Vite). El usuario habla español y no es programador: explica en español sencillo, sin jerga.

- Diseño: `docs/DISEÑO.md` · Hoja de ruta: `docs/HOJA_DE_RUTA.md` · Formato de niveles: `docs/NIVELES.md`
- `src/logic/` es TypeScript puro y determinista (sin Phaser): simulación, solucionador, tipos. Todo cambio de reglas va aquí, con tests en `tests/`.
- `src/game/` es solo presentación: anima los eventos que devuelve `Simulation.step()`.
- Niveles a mano (tutoriales 1–12, 19 caja de espera, 29 filtro) en `src/levels/niveles.json` con número fijo; el resto (rellenan los huecos) los crea `npm run generar` (`src/logic/generator.ts`, fases en `scripts/generar-niveles.ts`) en `generados.json`: no editar ese archivo a mano. Máximo 7 columnas por tablero (móvil). Tras tocar niveles: `npm run niveles` y `npm test` (fallan si un nivel no tiene solución, se gana sin tocar nada, o la mosca dorada es imposible).
- Comprobaciones: `npm run typecheck` y `npm test`.
- Probar en el navegador: `npm run dev` y `?nivel=N` para abrir un nivel. Si el panel del navegador está oculto, Phaser no avanza: usa `game.step(t, 16)` desde la consola para avanzar el tiempo (`window.game` está expuesto).
- Arte provisional generado en `src/game/textures.ts`; sonidos sintetizados en `src/game/audio.ts`.
- Textos de la interfaz en `src/game/i18n.ts` (es/en), nunca escritos a mano en las escenas.
- Publicación: el usuario autoriza subir siempre a `main` directamente (cada push a `main` publica en GitHub Pages: https://nacho131192.github.io/RANITA/). Si la sesión trabaja en otra rama, sube también a `main` cuando la entrega esté verificada. Autor de commits: Nacho131192 con su email noreply de GitHub.

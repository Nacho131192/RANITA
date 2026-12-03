# Antojitos — notas para Claude

Puzle móvil cozy (Phaser 3 + TypeScript + Vite). El usuario habla español y no es programador: explica en español sencillo, sin jerga.

- Diseño: `docs/DISEÑO.md` · Hoja de ruta: `docs/HOJA_DE_RUTA.md` · Formato de niveles: `docs/NIVELES.md`
- `src/logic/` es TypeScript puro y determinista (sin Phaser): simulación, solucionador, tipos. Todo cambio de reglas va aquí, con tests en `tests/`.
- `src/game/` es solo presentación: anima los eventos que devuelve `Simulation.step()`.
- Niveles en `src/levels/niveles.json`. Tras tocar niveles: `npm run niveles` y `npm test` (fallan si un nivel no tiene solución, se gana sin tocar nada, o la mosca dorada es imposible).
- Comprobaciones: `npm run typecheck` y `npm test`.
- Probar en el navegador: `npm run dev` y `?nivel=N` para abrir un nivel. Si el panel del navegador está oculto, Phaser no avanza: usa `game.step(t, 16)` desde la consola para avanzar el tiempo (`window.game` está expuesto).
- Arte provisional generado en `src/game/textures.ts`; sonidos sintetizados en `src/game/audio.ts`.
- Textos de la interfaz en `src/game/i18n.ts` (es/en), nunca escritos a mano en las escenas.

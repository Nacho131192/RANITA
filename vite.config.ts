import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: el juego funciona igual en localhost que en
  // https://nacho131192.github.io/RANITA/ (GitHub Pages) o en un portal web.
  base: './',
  build: {
    // Phaser ocupa ~1,2 MB por sí solo; no hace falta avisar de ello.
    chunkSizeWarningLimit: 2000,
  },
});

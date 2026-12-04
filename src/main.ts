import Phaser from 'phaser';
import { audio } from './game/audio';
import { BootScene } from './game/scenes/BootScene';
import { GameScene } from './game/scenes/GameScene';
import { MenuScene } from './game/scenes/MenuScene';
import { ShopScene } from './game/scenes/ShopScene';
import { WardrobeScene } from './game/scenes/WardrobeScene';
import { WorldMapScene } from './game/scenes/WorldMapScene';
import { WorldsScene } from './game/scenes/WorldsScene';
import { H, W } from './game/theme';
import { positionBackdrop } from './game/worlds';

// El audio solo puede arrancar tras un toque del usuario.
window.addEventListener('pointerdown', () => audio.unlock());

// Las letras del juego se cargan antes de dibujar nada (si no, los textos saldrían con otra letra).
const fontsReady = Promise.all(['400 20px "Mochiy Pop One"', '700 20px "Zen Maru Gothic"', '900 20px "Zen Maru Gothic"'].map((f) => document.fonts.load(f))).catch(() => undefined);
const timeout = new Promise((r) => setTimeout(r, 2500));
await Promise.race([fontsReady, timeout]);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: 0xfff4e8,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: W,
    height: H,
  },
  render: { antialias: true },
  scene: [BootScene, MenuScene, WorldsScene, WorldMapScene, WardrobeScene, ShopScene, GameScene],
});

// Al girar el móvil, o cuando la barra del navegador aparece o se esconde, el
// hueco visible cambia de tamaño: se vuelve a encajar el juego.
const refit = () => setTimeout(() => {
  game.scale.refresh();
  setTimeout(positionBackdrop, 50);
}, 120);
game.scale.on('resize', () => setTimeout(positionBackdrop, 30));
window.addEventListener('resize', refit);
document.addEventListener('fullscreenchange', refit);

// En el móvil (Android), el primer toque pone el juego a pantalla completa y en horizontal:
// desaparecen las barras del navegador y el juego se ve más grande. En iPhone no se puede;
// allí se consigue añadiéndolo a la pantalla de inicio.
// Dentro de otra web (CrazyGames, Poki…) no: la pantalla completa la pone la propia web y sus normas prohíben hacerla por nuestra cuenta.
const embedded = window.self !== window.top;
const wantsFullscreen = !embedded && matchMedia('(pointer: coarse)').matches && document.fullscreenEnabled && !matchMedia('(display-mode: standalone)').matches;
if (wantsFullscreen) {
  const goFull = () => {
    if (document.fullscreenElement) return;
    document.documentElement
      .requestFullscreen({ navigationUI: 'hide' })
      .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
      .catch(() => undefined);
  };
  window.addEventListener('pointerup', goFull, { once: true });
}
window.addEventListener('orientationchange', refit);
window.visualViewport?.addEventListener('resize', refit);

// Acceso desde la consola del navegador para depurar.
(window as unknown as { game: Phaser.Game }).game = game;

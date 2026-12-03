import Phaser from 'phaser';
import { audio } from './game/audio';
import { BootScene } from './game/scenes/BootScene';
import { GameScene } from './game/scenes/GameScene';
import { MenuScene } from './game/scenes/MenuScene';
import { WardrobeScene } from './game/scenes/WardrobeScene';
import { WorldMapScene } from './game/scenes/WorldMapScene';
import { WorldsScene } from './game/scenes/WorldsScene';
import { H, W } from './game/theme';

// El audio solo puede arrancar tras un toque del usuario.
window.addEventListener('pointerdown', () => audio.unlock());

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: 0xf3efe7,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: W,
    height: H,
  },
  render: { antialias: true },
  scene: [BootScene, MenuScene, WorldsScene, WorldMapScene, WardrobeScene, GameScene],
});

// Al girar el móvil, o cuando la barra del navegador aparece o se esconde, el
// hueco visible cambia de tamaño: se vuelve a encajar el juego.
const refit = () => setTimeout(() => game.scale.refresh(), 120);
window.addEventListener('orientationchange', refit);
window.visualViewport?.addEventListener('resize', refit);

// Acceso desde la consola del navegador para depurar.
(window as unknown as { game: Phaser.Game }).game = game;

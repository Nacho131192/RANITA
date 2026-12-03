import Phaser from 'phaser';
import { audio } from './game/audio';
import { BootScene } from './game/scenes/BootScene';
import { GameScene } from './game/scenes/GameScene';
import { LevelsScene } from './game/scenes/LevelsScene';
import { MenuScene } from './game/scenes/MenuScene';
import { COLORS, H, W } from './game/theme';

// El audio solo puede arrancar tras un toque del usuario.
window.addEventListener('pointerdown', () => audio.unlock());

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: COLORS.bg,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: W,
    height: H,
  },
  render: { antialias: true },
  scene: [BootScene, MenuScene, LevelsScene, GameScene],
});

// Acceso desde la consola del navegador para depurar.
(window as unknown as { game: Phaser.Game }).game = game;

import Phaser from 'phaser';
import { audio } from './game/audio';
import { BootScene } from './game/scenes/BootScene';
import { GameScene } from './game/scenes/GameScene';
import { MenuScene } from './game/scenes/MenuScene';
import { WardrobeScene } from './game/scenes/WardrobeScene';
import { WorldMapScene } from './game/scenes/WorldMapScene';
import { WorldsScene } from './game/scenes/WorldsScene';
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
  scene: [BootScene, MenuScene, WorldsScene, WorldMapScene, WardrobeScene, GameScene],
});

// Acceso desde la consola del navegador para depurar.
(window as unknown as { game: Phaser.Game }).game = game;

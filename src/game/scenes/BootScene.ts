import Phaser from 'phaser';
import { createTextures } from '../textures';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    createTextures(this);
    // Atajo para probar: ?nivel=5 abre directamente ese nivel.
    const lvl = Number(new URLSearchParams(location.search).get('nivel'));
    if (lvl) this.scene.start('Game', { levelId: lvl });
    else this.scene.start('Menu');
  }
}

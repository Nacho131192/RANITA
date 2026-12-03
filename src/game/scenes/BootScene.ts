import Phaser from 'phaser';
import { createTextures } from '../textures';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    createTextures(this);
    // Atajos para probar: ?nivel=5 abre ese nivel, ?reto abre el reto del día,
    // ?mundo=2 abre el mapa de ese mundo y ?escena=Wardrobe cualquier pantalla.
    const q = new URLSearchParams(location.search);
    const lvl = Number(q.get('nivel'));
    if (lvl) this.scene.start('Game', { levelId: lvl });
    else if (q.has('reto')) this.scene.start('Game', { daily: true });
    else if (q.has('mundo')) this.scene.start('WorldMap', { world: Number(q.get('mundo')) - 1 });
    else if (q.get('escena')) this.scene.start(q.get('escena')!);
    else this.scene.start('Menu');
  }
}

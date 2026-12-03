// Arte provisional dibujado con código (sin archivos de imagen).
// Se genera una vez al arrancar. Para cambiarlo por arte definitivo basta con
// cargar imágenes con las mismas claves.
import Phaser from 'phaser';
import { COLORS } from './theme';

export const ING_SIZE = 128;

function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) {
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

export function createTextures(scene: Phaser.Scene) {






  // Galón de la cinta
  make(scene, 'chevron', 64, 64, (g) => {
    g.lineStyle(10, COLORS.chevron, 1);
    g.beginPath();
    g.moveTo(18, 14);
    g.lineTo(42, 32);
    g.lineTo(18, 50);
    g.strokePath();
  });


  // Partículas
  make(scene, 'dot', 24, 24, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillCircle(12, 12, 12);
  });
  make(scene, 'heart', 64, 64, (g) => {
    g.fillStyle(0xff7a93, 1);
    g.fillCircle(20, 22, 16);
    g.fillCircle(44, 22, 16);
    g.fillTriangle(5, 28, 59, 28, 32, 58);
  });
  make(scene, 'star', 128, 128, (g) => drawStar(g, 64, 64, 58, 26, 0xffffff));
  make(scene, 'sparkle', 48, 48, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(16, 24, 32, 24, 24, 2);
    g.fillTriangle(16, 24, 32, 24, 24, 46);
    g.fillTriangle(24, 16, 24, 32, 2, 24);
    g.fillTriangle(24, 16, 24, 32, 46, 24);
  });
}

export function drawStar(g: Phaser.GameObjects.Graphics, x: number, y: number, outer: number, inner: number, color: number) {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(new Phaser.Math.Vector2(x + Math.cos(a) * r, y + Math.sin(a) * r));
  }
  g.fillStyle(color, 1);
  g.fillPoints(pts, true);
}

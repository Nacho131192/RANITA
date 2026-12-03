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

  // Candado (niveles y mundos bloqueados)
  make(scene, 'lock', 96, 96, (g) => {
    g.lineStyle(12, 0x8a8a80, 1);
    g.beginPath();
    g.arc(48, 40, 20, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(0x8a8a80, 1);
    g.fillRoundedRect(18, 38, 60, 46, 12);
    g.fillStyle(0xb5b5a8, 1);
    g.fillRoundedRect(22, 42, 52, 38, 10);
    g.fillStyle(0x6a6a62, 1);
    g.fillCircle(48, 56, 7);
    g.fillRect(45, 58, 6, 12);
  });

  // Engranaje (ajustes)
  make(scene, 'gear', 96, 96, (g) => {
    g.fillStyle(0x7a7366, 1);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      g.fillCircle(48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30, 10);
    }
    g.fillCircle(48, 48, 30);
    g.fillStyle(0xfffaf0, 1);
    g.fillCircle(48, 48, 12);
  });

  // Gota de rocío (la moneda)
  make(scene, 'drop', 96, 96, (g) => {
    g.fillStyle(0x3f9fd9, 1);
    g.fillCircle(48, 58, 30);
    g.fillTriangle(20, 50, 76, 50, 48, 6);
    g.fillStyle(0x6fc3f5, 1);
    g.fillCircle(48, 58, 25);
    g.fillTriangle(25, 52, 71, 52, 48, 14);
    g.fillStyle(0xffffff, 0.85);
    g.fillEllipse(38, 56, 10, 18);
    g.fillCircle(44, 40, 4);
  });

  // Llama de la racha
  make(scene, 'flame', 96, 96, (g) => {
    g.fillStyle(0xe8603c, 1);
    g.fillCircle(48, 62, 28);
    g.fillTriangle(20, 60, 76, 60, 52, 4);
    g.fillTriangle(22, 58, 44, 58, 26, 22);
    g.fillStyle(0xffa94d, 1);
    g.fillCircle(48, 66, 20);
    g.fillTriangle(28, 64, 68, 64, 50, 22);
    g.fillStyle(0xffe066, 1);
    g.fillCircle(48, 72, 11);
    g.fillTriangle(38, 72, 58, 72, 48, 46);
  });

  // Hoja de descanso (protege la racha)
  make(scene, 'leaf', 96, 96, (g) => {
    g.lineStyle(6, 0x3b7a2c, 1);
    g.lineBetween(26, 76, 70, 22);
    g.fillStyle(0x4e9b45, 1);
    g.fillEllipse(48, 48, 46, 76);
    g.fillStyle(0x7fcf6a, 1);
    g.fillEllipse(47, 46, 38, 66);
    g.lineStyle(3, 0x4e9b45, 1);
    g.lineBetween(48, 16, 48, 80);
    for (const y of [30, 44, 58]) {
      g.lineBetween(48, y + 6, 36, y);
      g.lineBetween(48, y + 6, 60, y);
    }
  });

  // Galón de la cinta
  make(scene, 'chevron', 64, 64, (g) => {
    g.lineStyle(10, COLORS.chevron, 1);
    g.beginPath();
    g.moveTo(18, 14);
    g.lineTo(42, 32);
    g.lineTo(18, 50);
    g.strokePath();
  });

  // Flecha del desvío
  make(scene, 'arrow', 96, 96, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(16, 40, 44, 16, 8);
    g.fillTriangle(52, 22, 84, 48, 52, 74);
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

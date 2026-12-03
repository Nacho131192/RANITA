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
  const S = ING_SIZE;
  const c = S / 2;

  // Mariquita
  make(scene, 'ing-mariquita', S, S, (g) => {
    // Patitas
    g.lineStyle(5, 0x2a2a2a, 1);
    for (const y of [-2, 18, 38]) {
      g.lineBetween(c - 40, c + y, c - 50, c + y + 8);
      g.lineBetween(c + 40, c + y, c + 50, c + y + 8);
    }
    // Cabeza
    g.fillStyle(0x2a2a2a, 1);
    g.fillEllipse(c, c - 34, 50, 38);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(c - 11, c - 38, 9);
    g.fillCircle(c + 11, c - 38, 9);
    g.fillStyle(0x2a2a2a, 1);
    g.fillCircle(c - 10, c - 37, 4);
    g.fillCircle(c + 12, c - 37, 4);
    // Caparazón
    g.fillStyle(0xb8282f, 1);
    g.fillEllipse(c, c + 14, 92, 86);
    g.fillStyle(0xe8414a, 1);
    g.fillEllipse(c, c + 12, 86, 80);
    g.lineStyle(4, 0x2a2a2a, 1);
    g.lineBetween(c, c - 26, c, c + 52);
    g.fillStyle(0x2a2a2a, 1);
    for (const [x, y, r] of [[-22, -2, 9], [22, -2, 9], [-26, 26, 8], [26, 26, 8], [-12, 42, 6], [12, 42, 6]]) g.fillCircle(c + x, c + y, r);
    g.fillStyle(0xffffff, 0.5);
    g.fillEllipse(c - 24, c - 6, 14, 22);
  });

  // Caracol (no vuela)
  make(scene, 'ing-caracol', S, S, (g) => {
    // Cuerpo
    g.fillStyle(0xbf9a63, 1);
    g.fillRoundedRect(c - 52, c + 18, 108, 30, 15);
    g.fillStyle(0xe8c99a, 1);
    g.fillRoundedRect(c - 50, c + 18, 104, 24, 12);
    // Cuernos con ojos
    g.lineStyle(6, 0xe8c99a, 1);
    g.lineBetween(c + 40, c + 22, c + 34, c - 6);
    g.lineBetween(c + 48, c + 22, c + 54, c - 4);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(c + 34, c - 8, 8);
    g.fillCircle(c + 54, c - 6, 8);
    g.fillStyle(0x2a2a2a, 1);
    g.fillCircle(c + 36, c - 8, 4);
    g.fillCircle(c + 56, c - 6, 4);
    g.fillStyle(0x3d2b2b, 1);
    g.fillCircle(c + 46, c + 30, 3);
    // Concha en espiral
    g.fillStyle(0x9a5a2a, 1);
    g.fillCircle(c - 8, c - 2, 42);
    g.fillStyle(0xd98b4a, 1);
    g.fillCircle(c - 8, c - 4, 38);
    g.lineStyle(6, 0x9a5a2a, 1);
    g.beginPath();
    for (let k = 0; k <= 60; k++) {
      const a = (k / 60) * Math.PI * 4.2;
      const r = 4 + (k / 60) * 30;
      const x = c - 8 + Math.cos(a) * r;
      const y = c - 4 + Math.sin(a) * r;
      if (k === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokePath();
    g.fillStyle(0xffffff, 0.45);
    g.fillEllipse(c - 26, c - 22, 14, 20);
  });

  // Mosca
  const fly = (key: string, body: number, bodyDark: number, wing: number, sparkle: boolean) =>
    make(scene, key, S, S, (g) => {
      g.fillStyle(wing, 0.85);
      g.fillEllipse(c - 26, c - 22, 44, 30);
      g.fillEllipse(c + 26, c - 22, 44, 30);
      g.lineStyle(3, 0xffffff, 0.9);
      g.strokeEllipse(c - 26, c - 22, 44, 30);
      g.strokeEllipse(c + 26, c - 22, 44, 30);
      g.fillStyle(bodyDark, 1);
      g.fillEllipse(c, c + 10, 62, 72);
      g.fillStyle(body, 1);
      g.fillEllipse(c, c + 8, 56, 66);
      g.fillStyle(bodyDark, 0.6);
      g.fillRect(c - 26, c + 14, 52, 6);
      g.fillRect(c - 24, c + 28, 48, 6);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(c - 14, c - 12, 12);
      g.fillCircle(c + 14, c - 12, 12);
      g.fillStyle(0x2a2a2a, 1);
      g.fillCircle(c - 12, c - 10, 6);
      g.fillCircle(c + 16, c - 10, 6);
      if (sparkle) {
        g.fillStyle(0xffffff, 1);
        for (const [x, y, r] of [[-46, 30, 6], [44, 34, 5], [40, -50, 6]]) {
          g.fillTriangle(c + x - r, c + y, c + x + r, c + y, c + x, c + y - r * 2.4);
          g.fillTriangle(c + x - r, c + y, c + x + r, c + y, c + x, c + y + r * 2.4);
        }
      }
    });
  fly('ing-mosca', 0x5b5f6b, 0x3a3d45, 0xd6eefa, false);
  fly('ing-dorada', 0xffcf3a, 0xd99a1c, 0xfff4c2, true);

  // Hoja (reservada para niveles futuros)
  make(scene, 'ing-hoja', S, S, (g) => {
    g.fillStyle(0x4f9e3c, 1);
    g.fillEllipse(c, c, 70, 104);
    g.fillStyle(0x76c35a, 1);
    g.fillEllipse(c, c, 60, 94);
    g.lineStyle(4, 0x4f9e3c, 1);
    g.lineBetween(c, c - 44, c, c + 52);
  });

  // Dispensador (tarro)
  make(scene, 'jar', S, S, (g) => {
    g.fillStyle(COLORS.jarDark, 1);
    g.fillRoundedRect(14, 22, S - 28, S - 30, 26);
    g.fillStyle(COLORS.jar, 1);
    g.fillRoundedRect(18, 24, S - 36, S - 38, 22);
    g.fillStyle(0xfff1c2, 0.8);
    g.fillRoundedRect(28, 34, 18, 50, 9);
    g.fillStyle(0xe07a5f, 1);
    g.fillRoundedRect(8, 8, S - 16, 26, 10);
    g.fillStyle(0xffffff, 0.9);
    for (let x = 18; x < S - 16; x += 22) g.fillCircle(x, 21, 5);
    g.fillStyle(COLORS.jarDark, 1);
    g.fillRoundedRect(c - 22, S - 18, 44, 14, 6);
  });

  // Cesta de sobras
  make(scene, 'basket', S, S, (g) => {
    g.lineStyle(10, COLORS.basketDark, 1);
    g.beginPath();
    g.arc(c, c + 6, 40, Math.PI, 0, false);
    g.strokePath();
    g.fillStyle(COLORS.basketDark, 1);
    g.fillRoundedRect(12, c, S - 24, 56, 14);
    g.fillStyle(COLORS.basket, 1);
    g.fillRoundedRect(16, c + 2, S - 32, 50, 12);
    g.lineStyle(4, COLORS.basketDark, 0.6);
    for (let x = 30; x < S - 20; x += 16) g.lineBetween(x, c + 6, x, c + 48);
    g.lineBetween(18, c + 26, S - 18, c + 26);
  });

  // Caja de espera: fondo y tabla delantera por separado, para que lo guardado asome entre ambos.
  make(scene, 'crate-back', S, S, (g) => {
    g.fillStyle(COLORS.crateDark, 1);
    g.fillRoundedRect(10, 14, S - 20, S - 24, 14);
    g.fillStyle(COLORS.crateInside, 1);
    g.fillRoundedRect(18, 22, S - 36, S - 44, 10);
    g.fillStyle(COLORS.crate, 1);
    g.fillRoundedRect(10, 14, S - 20, 14, 7);
  });
  make(scene, 'crate-front', S, S, (g) => {
    g.fillStyle(COLORS.crateDark, 1);
    g.fillRoundedRect(8, c + 4, S - 16, S - c - 8, 12);
    g.fillStyle(COLORS.crate, 1);
    g.fillRoundedRect(12, c + 8, S - 24, S - c - 18, 9);
    g.lineStyle(4, COLORS.crateDark, 0.7);
    g.lineBetween(14, c + 26, S - 14, c + 26);
    g.lineBetween(16, c + 10, S - 16, S - 14);
    g.fillStyle(0xfff1d6, 0.9);
    for (const x of [20, S - 20]) g.fillCircle(x, c + 16, 4);
  });

  // Charco de barro
  make(scene, 'mud', S, S, (g) => {
    g.fillStyle(0x6e4a2e, 1);
    g.fillEllipse(c, c + 4, 112, 92);
    g.fillStyle(0x8c5f3b, 1);
    g.fillEllipse(c, c + 2, 104, 82);
    g.fillStyle(0xa87a52, 1);
    g.fillEllipse(c - 18, c - 12, 40, 20);
    g.fillEllipse(c + 24, c + 18, 30, 14);
    g.fillStyle(0xc49a6c, 0.9);
    for (const [x, y, r] of [[-30, 16, 7], [28, -18, 5], [6, 28, 4], [-8, -24, 4]]) g.fillCircle(c + x, c + y, r);
    g.fillStyle(0xffffff, 0.35);
    g.fillEllipse(c - 22, c - 16, 18, 7);
  });

  // Seta mágica (en la cinta)
  make(scene, 'mushroom', S, S, (g) => {
    g.fillStyle(0xb59cf0, 0.35);
    g.fillCircle(c, c, 60);
    g.fillStyle(0xf5e6c8, 1);
    g.fillRoundedRect(c - 16, c - 4, 32, 46, 12);
    g.fillStyle(0xe8d2a8, 1);
    g.fillRoundedRect(c - 16, c + 24, 32, 18, 9);
    g.fillStyle(0x8f3fb8, 1);
    g.fillEllipse(c, c - 8, 100, 62);
    g.fillStyle(0xb35fe0, 1);
    g.fillEllipse(c, c - 12, 92, 54);
    g.fillStyle(0xffffff, 1);
    for (const [x, y, r] of [[-26, -18, 8], [4, -28, 10], [30, -10, 7], [-6, -4, 5]]) g.fillCircle(c + x, c + y, r);
    g.fillStyle(0x3d2b2b, 1);
    g.fillCircle(c - 7, c + 12, 3);
    g.fillCircle(c + 7, c + 12, 3);
  });

  // Campanilla (flor que suena)
  make(scene, 'bell', S, S, (g) => {
    g.lineStyle(7, 0x4e9b45, 1);
    g.beginPath();
    g.arc(c + 30, c - 10, 40, Math.PI * 0.95, Math.PI * 1.5, false);
    g.strokePath();
    g.fillStyle(0x7fcf6a, 1);
    g.fillEllipse(c + 30, c - 50, 26, 12);
    g.fillStyle(0x4a6fd1, 1);
    g.fillTriangle(c - 34, c + 30, c + 34, c + 30, c, c - 22);
    g.fillEllipse(c, c - 8, 50, 50);
    g.fillStyle(0x6f93f2, 1);
    g.fillTriangle(c - 28, c + 26, c + 28, c + 26, c, c - 18);
    g.fillEllipse(c, c - 6, 42, 42);
    g.fillStyle(0x4a6fd1, 1);
    for (const x of [-30, -10, 10, 30]) g.fillCircle(c + x, c + 30, 8);
    g.fillStyle(0xffd45e, 1);
    g.fillCircle(c, c + 40, 8);
    g.fillStyle(0xffffff, 0.5);
    g.fillEllipse(c - 10, c - 14, 10, 18);
  });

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

  // Nenúfar (selector de niveles)
  make(scene, 'lilypad', 200, 200, (g) => {
    // Círculo con una muesca (sin pintar encima, para que se pueda teñir).
    const notchA = Phaser.Math.DegToRad(-70);
    const notchB = Phaser.Math.DegToRad(-35);
    g.fillStyle(0x5fae55, 1);
    g.slice(100, 104, 92, notchB, notchA + Math.PI * 2, false);
    g.fillPath();
    g.fillStyle(0x86cf72, 1);
    g.slice(100, 98, 88, notchB, notchA + Math.PI * 2, false);
    g.fillPath();
    g.lineStyle(4, 0x5fae55, 0.5);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * 0.2 + (i / 6) * Math.PI * 1.6;
      g.lineBetween(100, 98, 100 + Math.cos(a + Math.PI) * 70, 98 + Math.sin(a + Math.PI) * 70);
    }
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

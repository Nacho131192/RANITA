// Sombreros de Rani, dibujados con código. El origen (0, 0) es donde el
// sombrero se apoya en la cabeza; miden unos 120 px de ancho a escala 1.
import Phaser from 'phaser';
import type { HatId } from './collection';

function flower(g: Phaser.GameObjects.Graphics, x: number, y: number, petal: number, center: number, r = 9) {
  g.fillStyle(petal, 1);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    g.fillCircle(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.7);
  }
  g.fillStyle(center, 1);
  g.fillCircle(x, y, r * 0.55);
}

export function drawHat(g: Phaser.GameObjects.Graphics, id: HatId | string) {
  g.clear();
  switch (id) {
    case 'lazo': {
      g.fillStyle(0xd9577a, 1);
      g.fillTriangle(0, -6, -46, -30, -42, 16);
      g.fillTriangle(0, -6, 46, -30, 42, 16);
      g.fillStyle(0xff86a6, 1);
      g.fillTriangle(-4, -6, -38, -24, -36, 8);
      g.fillTriangle(4, -6, 38, -24, 36, 8);
      g.fillStyle(0xd9577a, 1);
      g.fillRoundedRect(-12, -18, 24, 24, 8);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(-26, -14, 4);
      break;
    }
    case 'flores': {
      g.lineStyle(6, 0x5fae55, 1);
      g.beginPath();
      g.arc(0, 40, 64, Math.PI * 1.15, Math.PI * 1.85, false);
      g.strokePath();
      const cols = [0xff9fb0, 0xfff0a0, 0xb9a6ff, 0xffb07a, 0xff9fb0];
      for (let k = 0; k < 5; k++) {
        const a = Math.PI * (1.18 + k * 0.16);
        flower(g, Math.cos(a) * 64, 40 + Math.sin(a) * 64, cols[k], 0xffd45e, k === 2 ? 12 : 10);
      }
      break;
    }
    case 'paja': {
      g.fillStyle(0xc99a4b, 1);
      g.fillEllipse(0, 2, 136, 30);
      g.fillStyle(0xe9c47a, 1);
      g.fillEllipse(0, -2, 128, 24);
      g.fillStyle(0xc99a4b, 1);
      g.fillRoundedRect(-36, -46, 72, 46, { tl: 30, tr: 30, bl: 6, br: 6 });
      g.fillStyle(0xf2d38f, 1);
      g.fillRoundedRect(-32, -44, 64, 40, { tl: 28, tr: 28, bl: 4, br: 4 });
      g.fillStyle(0xe35d5b, 1);
      g.fillRect(-33, -16, 66, 11);
      flower(g, 24, -12, 0xffffff, 0xffd45e, 8);
      break;
    }
    case 'seta': {
      g.fillStyle(0xb8323a, 1);
      g.fillEllipse(0, -18, 128, 70);
      g.fillStyle(0xe8484f, 1);
      g.fillEllipse(0, -22, 120, 62);
      g.fillStyle(0xf5e6c8, 1);
      g.fillEllipse(0, 4, 112, 18);
      g.fillStyle(0xffffff, 1);
      for (const [x, y, r] of [[-30, -32, 9], [8, -42, 11], [36, -22, 8], [-6, -16, 6], [-44, -14, 5]]) g.fillCircle(x, y, r);
      break;
    }
    case 'gorro': {
      // Gorro de dormir con la punta caída hacia un lado.
      const cone = (dx: number, dy: number, k: number) =>
        [
          { x: -46 * k + dx, y: 0 + dy },
          { x: -30 * k + dx, y: -52 * k + dy },
          { x: 6 * k + dx, y: -76 * k + dy },
          { x: 44 * k + dx, y: -66 * k + dy },
          { x: 62 * k + dx, y: -34 * k + dy },
          { x: 40 * k + dx, y: -46 * k + dy },
          { x: 30 * k + dx, y: -22 * k + dy },
          { x: 46 * k + dx, y: 0 + dy },
        ].map((p) => new Phaser.Geom.Point(p.x, p.y));
      g.fillStyle(0x3f52ad, 1);
      g.fillPoints(cone(0, 0, 1), true);
      g.fillStyle(0x6a80e6, 1);
      g.fillPoints(cone(0, -3, 0.9), true);
      g.fillStyle(0xffd45e, 1);
      for (const [x, y] of [[-14, -26], [10, -48], [34, -50], [-2, -10]]) g.fillCircle(x, y, 4);
      g.fillStyle(0xfff6e0, 1);
      g.fillRoundedRect(-52, -12, 104, 20, 10);
      g.fillCircle(62, -30, 13);
      break;
    }
    case 'lana': {
      g.fillStyle(0xd96a4c, 1);
      g.fillEllipse(0, -20, 112, 76);
      g.fillStyle(0xff8a65, 1);
      g.fillEllipse(0, -24, 104, 68);
      g.fillStyle(0xfff6e8, 1);
      g.fillRoundedRect(-56, -14, 112, 22, 10);
      g.lineStyle(4, 0xe8dcc4, 1);
      for (let x = -46; x <= 46; x += 12) g.lineBetween(x, -12, x, 6);
      g.lineStyle(4, 0xd96a4c, 0.7);
      for (let x = -30; x <= 30; x += 15) g.lineBetween(x, -52, x * 1.3, -18);
      g.fillStyle(0xfff6e8, 1);
      g.fillCircle(0, -62, 16);
      break;
    }
    case 'hoja': {
      g.lineStyle(6, 0x3b7a2c, 1);
      g.lineBetween(4, 4, 0, -24);
      g.fillStyle(0x3b7a2c, 1);
      g.fillEllipse(0, -34, 140, 46);
      g.fillStyle(0x7fcf6a, 1);
      g.fillEllipse(0, -36, 132, 38);
      g.lineStyle(3, 0x4e9b45, 1);
      g.lineBetween(-60, -36, 60, -36);
      for (let x = -40; x <= 40; x += 20) {
        g.lineBetween(x, -36, x + 12, -50);
        g.lineBetween(x, -36, x + 12, -22);
      }
      break;
    }
    case 'chef': {
      g.fillStyle(0xe8dcc4, 1);
      g.fillRoundedRect(-36, -30, 72, 34, 6);
      g.fillCircle(-30, -50, 24);
      g.fillCircle(30, -50, 24);
      g.fillCircle(0, -62, 28);
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-33, -30, 66, 30, 5);
      g.fillCircle(-28, -50, 21);
      g.fillCircle(28, -50, 21);
      g.fillCircle(0, -62, 25);
      g.lineStyle(3, 0xe8dcc4, 1);
      g.lineBetween(-14, -28, -14, -4);
      g.lineBetween(14, -28, 14, -4);
      break;
    }
    case 'corona': {
      g.fillStyle(0xd9a838, 1);
      g.fillRect(-46, -16, 92, 22);
      g.fillTriangle(-46, -14, -30, -14, -42, -52);
      g.fillTriangle(-16, -14, 16, -14, 0, -62);
      g.fillTriangle(30, -14, 46, -14, 42, -52);
      g.fillStyle(0xffcf3a, 1);
      g.fillRect(-42, -14, 84, 16);
      g.fillTriangle(-42, -12, -32, -12, -40, -44);
      g.fillTriangle(-12, -12, 12, -12, 0, -54);
      g.fillTriangle(32, -12, 42, -12, 40, -44);
      g.fillStyle(0xe8484f, 1);
      g.fillCircle(0, -6, 7);
      g.fillStyle(0x5d73d6, 1);
      g.fillCircle(-26, -6, 5);
      g.fillCircle(26, -6, 5);
      g.fillStyle(0xffffff, 0.9);
      for (const [x, y] of [[-40, -46], [0, -56], [40, -46]]) g.fillCircle(x, y, 4);
      break;
    }
    case 'girasol': {
      // Girasol grande de lado, como una horquilla.
      g.lineStyle(6, 0x5fae55, 1);
      g.lineBetween(20, 0, 10, -26);
      g.fillStyle(0xf2b428, 1);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        g.fillEllipse(0 + Math.cos(a) * 28, -40 + Math.sin(a) * 28, 22, 22);
      }
      g.fillStyle(0xffd45e, 1);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.26;
        g.fillCircle(Math.cos(a) * 24, -40 + Math.sin(a) * 24, 9);
      }
      g.fillStyle(0x8a5a2c, 1);
      g.fillCircle(0, -40, 18);
      g.fillStyle(0x6a4220, 1);
      for (const [x, y] of [[-6, -44], [6, -38], [-2, -34], [8, -46]]) g.fillCircle(x, y, 3);
      break;
    }
    case 'arcoiris': {
      const cols = [0xff6b6b, 0xffa94d, 0xffe066, 0x8ce99a, 0x74c0fc, 0xb197fc];
      cols.forEach((c, i) => {
        g.lineStyle(7, c, 1);
        g.beginPath();
        g.arc(0, 10, 58 - i * 7, Math.PI, 0, false);
        g.strokePath();
      });
      g.fillStyle(0xffffff, 1);
      for (const x of [-56, 56]) {
        g.fillCircle(x, 6, 14);
        g.fillCircle(x - 12, 10, 10);
        g.fillCircle(x + 12, 10, 10);
      }
      break;
    }
    case 'luna': {
      g.fillStyle(0xd9a838, 1);
      g.fillRoundedRect(-50, -10, 100, 14, 7);
      g.fillStyle(0xffe680, 0.35);
      g.fillCircle(0, -46, 40);
      g.fillStyle(0xfff3b0, 1);
      g.fillCircle(0, -46, 28);
      g.fillStyle(0xffd45e, 1);
      g.fillCircle(12, -54, 24);
      g.fillStyle(0xfff3b0, 1);
      g.fillCircle(-6, -46, 24);
      g.fillStyle(0xffffff, 1);
      for (const [x, y, r] of [[-38, -30, 5], [36, -24, 4], [30, -70, 4], [-30, -64, 3]]) g.fillCircle(x, y, r);
      break;
    }
    default:
      break;
  }
}

/** Altura del centro de cada dibujo (para centrarlo en una ficha o un círculo). */
const HAT_MID: Record<string, number> = { lazo: -7, flores: -6, paja: -15, seta: -21, gorro: -38, lana: -35, hoja: -26, chef: -43, corona: -28, girasol: -40, arcoiris: -22, luna: -44 };

export function hatMid(id: string): number {
  return HAT_MID[id] ?? -20;
}

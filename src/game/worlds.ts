// Ambientación de cada mundo: colores, fondo dibujado con código y partículas.
// Las reglas del juego son las mismas en todos; solo cambia el aspecto.
import Phaser from 'phaser';
import { WORLDS, type Mechanic, type WorldKey } from '../levels/mundos';
import { ING_SIZE } from './textures';
import { COLORS, H, W } from './theme';

export interface WorldTheme {
  key: WorldKey;
  /** Degradado del fondo (arriba y abajo). */
  top: number;
  bottom: number;
  /** Tablero. */
  panel: number;
  panelEdge: number;
  belt: number;
  beltEdge: number;
  chevron: number;
  /** Color de acento (nodos del mapa, cintas de título). */
  accent: number;
  accentDark: number;
  /** Texto sobre el fondo. */
  ink: string;
  inkSoft: string;
  /** Fondo oscuro (la noche). */
  dark: boolean;
}

export const THEMES: Record<WorldKey, WorldTheme> = {
  charca: {
    key: 'charca',
    top: 0xe6f5df,
    bottom: 0xbfe3c4,
    panel: 0xfffaf0,
    panelEdge: 0xd8cdb2,
    belt: 0xcbb9a4,
    beltEdge: 0xa8937c,
    chevron: 0xfff6e8,
    accent: 0x7fcf6a,
    accentDark: 0x4e9b45,
    ink: '#3d3a35',
    inkSoft: '#6b7a5e',
    dark: false,
  },
  huerto: {
    key: 'huerto',
    top: 0xfbf0d9,
    bottom: 0xedd3a4,
    panel: 0xfffbf2,
    panelEdge: 0xd6b98a,
    belt: 0xc9a57e,
    beltEdge: 0x9c7650,
    chevron: 0xfff3e0,
    accent: 0xff9a52,
    accentDark: 0xcf6c2c,
    ink: '#4a3a2a',
    inkSoft: '#8a6f52',
    dark: false,
  },
  bosque: {
    key: 'bosque',
    top: 0xefe4f6,
    bottom: 0xcdb6e2,
    panel: 0xfffaf6,
    panelEdge: 0xcbb4dc,
    belt: 0xc4afcb,
    beltEdge: 0x9881a6,
    chevron: 0xfbf3ff,
    accent: 0xe8706a,
    accentDark: 0xb84a45,
    ink: '#3f3047',
    inkSoft: '#7c6a88',
    dark: false,
  },
  noche: {
    key: 'noche',
    top: 0x2a3266,
    bottom: 0x161b3d,
    panel: 0xf4f0e6,
    panelEdge: 0x8b90c4,
    belt: 0xbab1c9,
    beltEdge: 0x8b83a1,
    chevron: 0xfffbea,
    accent: 0xffd36e,
    accentDark: 0xd9a838,
    ink: '#fff6dc',
    inkSoft: '#b9bde6',
    dark: true,
  },
  nieve: {
    key: 'nieve',
    top: 0xf1f8fd,
    bottom: 0xcfe2f1,
    panel: 0xffffff,
    panelEdge: 0xbfd3e4,
    belt: 0xbfcad6,
    beltEdge: 0x92a2b4,
    chevron: 0xffffff,
    accent: 0x6fb2e6,
    accentDark: 0x3f86bf,
    ink: '#2f4256',
    inkSoft: '#6a8299',
    dark: false,
  },
};

export function themeOf(worldIndex: number): WorldTheme {
  return THEMES[WORLDS[Math.max(0, Math.min(WORLDS.length - 1, worldIndex))].key];
}

/** Color de cada campanilla y su desvío enlazado. */
export const LINK_COLORS = [0xff6fa3, 0x4fb3ff, 0xffa53d, 0x9b6bff];

/** Número en hexadecimal para textos ('#rrggbb'). */
export function hex(n: number): string {
  return '#' + n.toString(16).padStart(6, '0');
}

// ---------------------------------------------------------------- Fondo

/**
 * Pinta el fondo del mundo (degradado + decorado). `height` permite fondos más
 * altos que la pantalla (el mapa, que se desplaza). Determinista: siempre igual.
 */
export function worldBackground(scene: Phaser.Scene, worldIndex: number, height = H, seed = 7) {
  const th = themeOf(worldIndex);
  const rng = new Phaser.Math.RandomDataGenerator([String(seed + worldIndex)]);
  const g = scene.add.graphics().setDepth(-10);
  g.fillGradientStyle(th.top, th.top, th.bottom, th.bottom, 1);
  g.fillRect(0, 0, W, height);

  const rnd = (a: number, b: number) => rng.realInRange(a, b);
  const side = () => (rng.frac() < 0.5 ? rnd(-20, 150) : rnd(W - 150, W + 20));

  switch (th.key) {
    case 'charca': {
      g.fillStyle(0xffffff, 0.22);
      for (let y = 80; y < height; y += 170) g.fillEllipse(rnd(0, W), y + rnd(-40, 40), rnd(140, 260), rnd(30, 60));
      for (let y = 300; y < height; y += 260) {
        const x = side();
        const r = rnd(34, 58);
        g.fillStyle(0x5fae55, 1);
        g.slice(x, y, r, Phaser.Math.DegToRad(-20), Phaser.Math.DegToRad(320), false);
        g.fillPath();
        g.fillStyle(0x86cf72, 1);
        g.slice(x, y - 3, r - 5, Phaser.Math.DegToRad(-20), Phaser.Math.DegToRad(320), false);
        g.fillPath();
        if (rng.frac() < 0.5) {
          g.fillStyle(0xff9fb0, 1);
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2;
            g.fillCircle(x + Math.cos(a) * 9, y - 6 + Math.sin(a) * 9, 7);
          }
          g.fillStyle(0xffe066, 1);
          g.fillCircle(x, y - 6, 5);
        }
      }
      reeds(g, height, 0x6aa85a, 0x8a5a2c, rng);
      break;
    }
    case 'huerto': {
      for (let y = 140; y < height; y += 190) {
        g.fillStyle(0xdcbb88, 0.45);
        g.fillRoundedRect(-40, y, W + 80, 40, 20);
        g.fillStyle(0xc9a26b, 0.4);
        g.fillRoundedRect(-40, y + 28, W + 80, 12, 6);
        for (let x = rnd(10, 60); x < W; x += rnd(90, 140)) {
          if (x > 130 && x < W - 130) continue; // solo en los bordes
          if (rng.frac() < 0.5) {
            // Zanahoria
            g.fillStyle(0xff8a3d, 1);
            g.fillTriangle(x - 12, y + 14, x + 12, y + 14, x, y + 44);
            g.fillStyle(0x5fae55, 1);
            g.fillEllipse(x - 8, y + 2, 12, 26);
            g.fillEllipse(x + 8, y + 2, 12, 26);
            g.fillEllipse(x, y - 2, 12, 30);
          } else {
            // Lechuga
            g.fillStyle(0x6fbf5a, 1);
            g.fillCircle(x, y + 12, 24);
            g.fillStyle(0x9fe07f, 1);
            g.fillCircle(x - 6, y + 8, 15);
            g.fillCircle(x + 8, y + 10, 13);
          }
        }
      }
      break;
    }
    case 'bosque': {
      g.fillStyle(0xb9a0d0, 0.5);
      for (let i = 0; i < 6; i++) {
        const x = i % 2 ? rnd(W - 140, W - 40) : rnd(20, 120);
        const w = rnd(40, 70);
        g.fillRoundedRect(x, -20, w, height + 40, w / 2);
      }
      for (let y = 160; y < height; y += 200) {
        const x = side();
        const s = rnd(0.7, 1.2);
        g.fillStyle(0xf5e6c8, 1);
        g.fillRoundedRect(x - 10 * s, y, 20 * s, 34 * s, 8 * s);
        g.fillStyle(rng.frac() < 0.5 ? 0xe8484f : 0xb35fe0, 1);
        g.fillEllipse(x, y, 64 * s, 40 * s);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(x - 12 * s, y - 6 * s, 5 * s);
        g.fillCircle(x + 10 * s, y - 10 * s, 6 * s);
      }
      break;
    }
    case 'noche': {
      for (let i = 0; i < height / 14; i++) {
        g.fillStyle(0xffffff, rnd(0.25, 0.9));
        g.fillCircle(rnd(0, W), rnd(0, height), rnd(1, 2.6));
      }
      g.fillStyle(0xfff3c4, 0.12);
      g.fillCircle(W - 120, 150, 110);
      g.fillStyle(0xfff3c4, 0.2);
      g.fillCircle(W - 120, 150, 80);
      g.fillStyle(0xfff6d8, 1);
      g.fillCircle(W - 120, 150, 56);
      g.fillStyle(0xe9dfb8, 1);
      g.fillCircle(W - 136, 140, 10);
      g.fillCircle(W - 104, 166, 7);
      reeds(g, height, 0x10142e, 0x10142e, rng);
      break;
    }
    case 'nieve': {
      for (let y = 220; y < height; y += 300) {
        g.fillStyle(0xffffff, 0.9);
        g.fillEllipse(rnd(-60, 160), y, rnd(260, 380), 120);
        g.fillEllipse(rnd(W - 160, W + 60), y + 140, rnd(260, 380), 120);
        for (const x of [rnd(10, 110), rnd(W - 110, W - 10)]) {
          const yy = y + rnd(-90, 80);
          g.fillStyle(0x4f8a86, 1);
          g.fillTriangle(x - 34, yy + 10, x + 34, yy + 10, x, yy - 56);
          g.fillTriangle(x - 28, yy - 16, x + 28, yy - 16, x, yy - 76);
          g.fillStyle(0xffffff, 1);
          g.fillTriangle(x - 12, yy - 56, x + 12, yy - 56, x, yy - 76);
          g.fillStyle(0x8a6a4a, 1);
          g.fillRect(x - 5, yy + 10, 10, 14);
        }
      }
      break;
    }
  }
  return g;
}

function reeds(g: Phaser.GameObjects.Graphics, height: number, stem: number, tip: number, rng: Phaser.Math.RandomDataGenerator) {
  for (const baseX of [30, W - 30]) {
    for (let k = 0; k < 4; k++) {
      const x = baseX + rng.realInRange(-24, 24);
      const h = rng.realInRange(110, 190);
      g.lineStyle(6, stem, 1);
      g.lineBetween(x, height, x + rng.realInRange(-10, 10), height - h);
      g.fillStyle(tip, 1);
      g.fillRoundedRect(x - 7, height - h - 10, 14, 44, 7);
    }
  }
}

/** Partículas de ambiente (fijas a la pantalla): burbujas, mariposas, esporas, luciérnagas o nieve. */
export function ambient(scene: Phaser.Scene, worldIndex: number, depth = -5) {
  const th = themeOf(worldIndex);
  const fixed = (o: Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth) => o.setScrollFactor(0).setDepth(depth);
  const R = Phaser.Math.Between;
  switch (th.key) {
    case 'charca':
      for (let i = 0; i < 9; i++) {
        const b = scene.add.circle(R(20, W - 20), H + 20, R(5, 12), 0xffffff, 0.4);
        fixed(b);
        scene.tweens.add({ targets: b, y: -20, x: b.x + R(-40, 40), duration: R(9000, 16000), delay: R(0, 8000), repeat: -1 });
      }
      break;
    case 'huerto':
      for (let i = 0; i < 4; i++) {
        const c = scene.add.container(R(0, W), R(100, H - 200));
        const col = [0xffffff, 0xffe066, 0xff9fb0][i % 3];
        const l = scene.add.ellipse(-6, 0, 14, 18, col);
        const r = scene.add.ellipse(6, 0, 14, 18, col);
        c.add([l, r]);
        fixed(c);
        scene.tweens.add({ targets: [l, r], scaleX: 0.3, duration: 160, yoyo: true, repeat: -1 });
        const wander = () =>
          scene.tweens.add({ targets: c, x: R(20, W - 20), y: R(120, H - 220), duration: R(5000, 9000), ease: 'Sine.easeInOut', onComplete: wander });
        wander();
      }
      break;
    case 'bosque':
      for (let i = 0; i < 14; i++) {
        const s = scene.add.circle(R(0, W), R(0, H), R(3, 6), 0xfff3a0, 0.7);
        fixed(s);
        scene.tweens.add({ targets: s, y: s.y - R(200, 500), alpha: { from: 0.8, to: 0 }, duration: R(5000, 9000), delay: R(0, 4000), repeat: -1 });
      }
      break;
    case 'noche':
      for (let i = 0; i < 16; i++) {
        const f = scene.add.container(R(0, W), R(0, H));
        f.add([scene.add.circle(0, 0, 14, 0xffe680, 0.18), scene.add.circle(0, 0, 4, 0xfff6b0, 1)]);
        fixed(f);
        scene.tweens.add({ targets: f, alpha: { from: 0.2, to: 1 }, duration: R(700, 1600), yoyo: true, repeat: -1 });
        const wander = () =>
          scene.tweens.add({ targets: f, x: f.x + R(-120, 120), y: f.y + R(-120, 120), duration: R(3000, 6000), ease: 'Sine.easeInOut', onComplete: wander });
        wander();
      }
      break;
    case 'nieve':
      for (let i = 0; i < 26; i++) {
        const s = scene.add.circle(R(0, W), -10, R(3, 7), 0xffffff, 0.95);
        fixed(s);
        scene.tweens.add({ targets: s, y: H + 20, x: s.x + R(-80, 80), duration: R(7000, 13000), delay: R(0, 9000), repeat: -1 });
      }
      break;
  }
}

// ---------------------------------------------------------------- Iconos

/** Dibujo pequeño de cada mecánica (para el mapa y las novedades). */
export function mechanicIcon(scene: Phaser.Scene, mech: Mechanic, x: number, y: number, size: number) {
  const c = scene.add.container(x, y);
  const img = (key: string, k = 1) => scene.add.image(0, 0, key).setScale((size * k) / ING_SIZE);
  switch (mech) {
    case 'desvio':
    case 'alterno': {
      c.add(scene.add.circle(0, 0, size * 0.45, mech === 'desvio' ? COLORS.switchFixed : COLORS.switchAlt));
      c.add(scene.add.image(0, 0, 'arrow').setScale((size * 0.7) / 96));
      break;
    }
    case 'dosranas':
      c.add([scene.add.circle(-size * 0.2, 0, size * 0.3, COLORS.frog), scene.add.circle(size * 0.2, 0, size * 0.3, COLORS.frog2)]);
      break;
    case 'dorada':
      c.add(img('ing-dorada'));
      break;
    case 'caja':
      c.add([img('crate-back'), img('crate-front')]);
      break;
    case 'filtro':
      c.add(scene.add.circle(0, 0, size * 0.45, COLORS.switchFilter));
      c.add(img('ing-mosca', 0.45).setX(-size * 0.17));
      c.add(img('ing-caracol', 0.45).setX(size * 0.17));
      break;
    case 'barro':
      c.add(img('mud'));
      break;
    case 'seta':
      c.add(img('mushroom'));
      break;
    case 'campanilla':
      c.add(img('bell'));
      break;
  }
  return c;
}

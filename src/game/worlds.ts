// Ambientación de cada restaurante (mundo): colores, fondo y partículas.
// Las reglas del juego son las mismas en todos; solo cambia el aspecto.
import Phaser from 'phaser';
import { WORLDS, type Mechanic, type WorldKey } from '../levels/mundos';
import { ING_SIZE } from './textures';
import { COLORS, H, W } from './theme';

export interface WorldTheme {
  key: WorldKey;
  /** Tablero (la barra de madera donde corren las cintas). */
  panel: number;
  panelEdge: number;
  /** Cinta transportadora. */
  belt: number;
  beltEdge: number;
  chevron: number;
  /** Color de acento (nodos del mapa, cintas de título). */
  accent: number;
  accentDark: number;
  /** Texto sobre el fondo. */
  ink: string;
  inkSoft: string;
  /** Fondo oscuro (la izakaya de noche). */
  dark: boolean;
  /** Color liso de respaldo del fondo (mapas largos). */
  wall: number;
}

export const THEMES: Record<WorldKey, WorldTheme> = {
  mercado: {
    key: 'mercado', panel: 0xefe2c8, panelEdge: 0xb89c70, belt: 0x3a3330, beltEdge: 0x1d1917, chevron: 0x8a7f76,
    accent: 0xc8452f, accentDark: 0x8f2d1e, ink: '#2b2522', inkSoft: '#6c625a', dark: false, wall: 0xf3efe7,
  },
  barrio: {
    key: 'barrio', panel: 0xecd5b4, panelEdge: 0x8a5a34, belt: 0x3a3330, beltEdge: 0x1d1917, chevron: 0x9a8a7a,
    accent: 0xe0703a, accentDark: 0xa84d22, ink: '#3a2618', inkSoft: '#7a5a42', dark: false, wall: 0xefe1cf,
  },
  jardin: {
    key: 'jardin', panel: 0xeee2c4, panelEdge: 0x8a7350, belt: 0x343a30, beltEdge: 0x1a1e18, chevron: 0x8a9a7c,
    accent: 0x4f8a5a, accentDark: 0x2f5f3a, ink: '#28331f', inkSoft: '#5f6f52', dark: false, wall: 0xeef0e4,
  },
  noche: {
    key: 'noche', panel: 0x6b4a34, panelEdge: 0x2e1f16, belt: 0x241c18, beltEdge: 0x0e0b09, chevron: 0xb08a5a,
    accent: 0xe0452f, accentDark: 0x9e2a1a, ink: '#fff1dc', inkSoft: '#c9b9a8', dark: true, wall: 0x1f2547,
  },
  nieve: {
    key: 'nieve', panel: 0xf1e8d8, panelEdge: 0x9c8466, belt: 0x3a3a40, beltEdge: 0x1c1c22, chevron: 0x9aa4b0,
    accent: 0x3f86bf, accentDark: 0x2a5f8a, ink: '#2a3a4a', inkSoft: '#647a8e', dark: false, wall: 0xeef4f8,
  },
};

export function themeOf(worldIndex: number): WorldTheme {
  return THEMES[WORLDS[Math.max(0, Math.min(WORLDS.length - 1, worldIndex))].key];
}

/** Color de cada campanilla (fūrin) y su plato giratorio enlazado. */
export const LINK_COLORS = [0xff6fa3, 0x4fb3ff, 0xffa53d, 0x9b6bff];

/** Número en hexadecimal para textos ('#rrggbb'). */
export function hex(n: number): string {
  return '#' + n.toString(16).padStart(6, '0');
}

/** Fondo del restaurante (imagen de 1280 × 720 que cubre la pantalla). */
export function worldBackground(scene: Phaser.Scene, worldIndex: number) {
  const key = WORLDS[Math.max(0, Math.min(WORLDS.length - 1, worldIndex))].key;
  return scene.add.image(W / 2, H / 2, `bg-${key}`).setDepth(-10).setScrollFactor(0);
}

/** Partículas de ambiente (fijas a la pantalla): vapor, pétalos, hojas, luciérnagas o nieve. */
export function ambient(scene: Phaser.Scene, worldIndex: number, depth = -5) {
  const th = themeOf(worldIndex);
  const R = Phaser.Math.Between;
  const fixed = <T extends Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth>(o: T) => o.setScrollFactor(0).setDepth(depth);
  switch (th.key) {
    case 'mercado':
      for (let i = 0; i < 6; i++) {
        const b = fixed(scene.add.circle(R(40, W - 40), H + 20, R(6, 12), 0xffffff, 0.35));
        scene.tweens.add({ targets: b, y: 300, alpha: 0, x: b.x + R(-30, 30), duration: R(6000, 10000), delay: R(0, 6000), repeat: -1 });
      }
      break;
    case 'barrio':
      for (let i = 0; i < 8; i++) {
        const p = fixed(scene.add.ellipse(R(0, W), -10, 10, 7, 0xffb7c5, 0.85));
        scene.tweens.add({ targets: p, y: H + 20, x: p.x + R(-120, 120), angle: 360, duration: R(8000, 14000), delay: R(0, 8000), repeat: -1 });
      }
      break;
    case 'jardin':
      for (let i = 0; i < 7; i++) {
        const l = fixed(scene.add.triangle(R(0, W), -10, 0, 0, 12, 4, 0, 10, [0xd98a5b, 0xc9673c, 0xe0b24a][i % 3], 0.85));
        scene.tweens.add({ targets: l, y: H + 20, x: l.x + R(-150, 150), angle: 540, duration: R(9000, 15000), delay: R(0, 9000), repeat: -1 });
      }
      break;
    case 'noche':
      for (let i = 0; i < 12; i++) {
        const f = scene.add.container(R(0, W), R(60, 600));
        f.add([scene.add.circle(0, 0, 12, 0xffe680, 0.18), scene.add.circle(0, 0, 3.5, 0xfff6b0, 1)]);
        fixed(f);
        scene.tweens.add({ targets: f, alpha: { from: 0.2, to: 1 }, duration: R(700, 1600), yoyo: true, repeat: -1 });
        const wander = () =>
          scene.tweens.add({ targets: f, x: f.x + R(-120, 120), y: Phaser.Math.Clamp(f.y + R(-100, 100), 40, 620), duration: R(3000, 6000), ease: 'Sine.easeInOut', onComplete: wander });
        wander();
      }
      break;
    case 'nieve':
      for (let i = 0; i < 24; i++) {
        const s = fixed(scene.add.circle(R(0, W), -10, R(3, 6), 0xffffff, 0.95));
        scene.tweens.add({ targets: s, y: H + 20, x: s.x + R(-80, 80), duration: R(7000, 13000), delay: R(0, 9000), repeat: -1 });
      }
      break;
  }
}

/** Dibujo pequeño de cada mecánica (para el mapa y las novedades). */
export function mechanicIcon(scene: Phaser.Scene, mech: Mechanic, x: number, y: number, size: number) {
  const c = scene.add.container(x, y);
  const img = (key: string, k = 1) => scene.add.image(0, 0, key).setDisplaySize(size * k, size * k * (scene.textures.get(key).getSourceImage().height / scene.textures.get(key).getSourceImage().width));
  switch (mech) {
    case 'desvio':
    case 'alterno': {
      c.add(scene.add.circle(0, 0, size * 0.42, mech === 'desvio' ? COLORS.switchFixed : COLORS.switchAlt).setStrokeStyle(3, 0x2b2522));
      c.add(scene.add.image(0, 0, 'arrow').setScale((size * 0.62) / 96));
      break;
    }
    case 'clientes':
      c.add(img('cust-mika-idle', 0.62).setX(-size * 0.2));
      c.add(img('cust-tanaka-idle', 0.62).setX(size * 0.22));
      break;
    case 'toro':
      c.add(img('ing-toro', 0.95));
      break;
    case 'caja':
      c.add([img('crate-back', 0.9), img('crate-front', 0.9)]);
      break;
    case 'filtro':
      c.add(scene.add.circle(0, 0, size * 0.44, COLORS.switchFilter).setStrokeStyle(3, 0x2b2522));
      c.add(img('ing-salmon', 0.42).setX(-size * 0.18));
      c.add(img('ing-tamago', 0.42).setX(size * 0.18));
      break;
    case 'barro':
      c.add(img('mud', 0.9));
      break;
    case 'seta':
      c.add(img('mushroom', 0.95));
      break;
    case 'campanilla':
      c.add(img('bell', 0.8));
      break;
  }
  void ING_SIZE;
  return c;
}

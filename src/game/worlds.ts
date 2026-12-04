// Ambientación de cada restaurante (mundo): colores, fondo y partículas.
// Las reglas del juego son las mismas en todos; solo cambia el aspecto.
import Phaser from 'phaser';
import { WORLDS, type Mechanic, type WorldKey } from '../levels/mundos';
import { backgroundColors, backgroundTileSvg, wallTileSvg, BELT_SKINS, BOARD_SKINS } from './art';
import { cintas, tablero } from './storage';
import { ING_SIZE } from './textures';
import { COLORS, H, W } from './theme';

export interface WorldTheme {
  key: WorldKey;
  /** Tablero (la barra de madera donde corren las cintas). */
  panel: number;
  panelEdge: number;
  /** Cinta transportadora. */
  belt: number;
  /** Carril central de la cinta, algo más claro. */
  beltTrack: number;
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
    key: 'mercado', panel: 0xf6dcc0, panelEdge: 0xe9c6a4, belt: 0x8a6a60, beltTrack: 0x9c7b70, beltEdge: 0x5a3f37, chevron: 0xfde9d6,
    accent: 0xff7a6b, accentDark: 0xd65a4c, ink: '#5a3f37', inkSoft: '#a08578', dark: false, wall: 0xfff4e8,
  },
  barrio: {
    key: 'barrio', panel: 0xf8d9c2, panelEdge: 0xeabea0, belt: 0x8a6a60, beltTrack: 0x9c7b70, beltEdge: 0x5a3f37, chevron: 0xfde9d6,
    accent: 0xff8a6b, accentDark: 0xd6664c, ink: '#5a3f37', inkSoft: '#a08578', dark: false, wall: 0xffefe2,
  },
  jardin: {
    key: 'jardin', panel: 0xf1e2bf, panelEdge: 0xdcc596, belt: 0x7f6a5c, beltTrack: 0x93806f, beltEdge: 0x5a3f37, chevron: 0xf3ecd6,
    accent: 0x6fae6c, accentDark: 0x4f8a4c, ink: '#5a3f37', inkSoft: '#8a7f66', dark: false, wall: 0xf1f8ea,
  },
  noche: {
    key: 'noche', panel: 0xd9b48f, panelEdge: 0xc29873, belt: 0x6e5148, beltTrack: 0x80625a, beltEdge: 0x3a2a26, chevron: 0xfde2c4,
    accent: 0xff7a6b, accentDark: 0xd65a4c, ink: '#fff1e4', inkSoft: '#d9c9e0', dark: true, wall: 0x2f3463,
  },
  nieve: {
    key: 'nieve', panel: 0xf3e6d6, panelEdge: 0xdccab3, belt: 0x7f7186, beltTrack: 0x928599, beltEdge: 0x5a3f37, chevron: 0xf2eefa,
    accent: 0x6fa8dc, accentDark: 0x4f86ba, ink: '#5a3f37', inkSoft: '#8a8fa8', dark: false, wall: 0xeef6fb,
  },
};

export function themeOf(worldIndex: number): WorldTheme {
  return THEMES[WORLDS[Math.max(0, Math.min(WORLDS.length - 1, worldIndex))].key];
}

/** El tema del restaurante con lo comprado en la tienda (color de cintas y madera del tablero). */
export function playerTheme(worldIndex: number): WorldTheme {
  const th = { ...themeOf(worldIndex) };
  const belt = BELT_SKINS[cintas() ?? ''];
  if (belt) Object.assign(th, { belt: belt.belt, beltTrack: belt.track, chevron: belt.chevron });
  const board = BOARD_SKINS[tablero() ?? ''];
  if (board) Object.assign(th, board);
  return th;
}

/** Color de cada campanilla (fūrin) y su plato giratorio enlazado. */
export const LINK_COLORS = [0xff6fa3, 0x4fb3ff, 0xffa53d, 0x9b6bff];

/** Número en hexadecimal para textos ('#rrggbb'). */
export function hex(n: number): string {
  return '#' + n.toString(16).padStart(6, '0');
}

/** Fondo del restaurante (imagen de 1280 × 720 que cubre la pantalla). */
export function worldBackground(scene: Phaser.Scene, worldIndex: number, game = false) {
  const key = WORLDS[Math.max(0, Math.min(WORLDS.length - 1, worldIndex))].key;
  setBackdrop(key);
  return scene.add.image(W / 2, H / 2, game ? `bg-${key}-game` : `bg-${key}`).setDepth(-10).setScrollFactor(0);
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
      c.add(scene.add.circle(0, 0, size * 0.42, mech === 'desvio' ? COLORS.switchFixed : COLORS.switchAlt).setStrokeStyle(3, COLORS.ink));
      c.add(scene.add.image(0, 0, 'arrow').setScale((size * 0.8) / 96));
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
      c.add(scene.add.circle(0, 0, size * 0.44, COLORS.switchFilter).setStrokeStyle(3, COLORS.ink));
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

// ---------------------------------------------------------------- Fondo alrededor del juego

/**
 * El juego mide 16:9 y los móviles suelen ser más alargados: en lugar de franjas lisas,
 * la página de alrededor continúa el fondo del restaurante (pared, cortinas y barra),
 * alineado con el del juego.
 */
let backdropKey = '';
let backdropUrl = '';
let wallUrl = '';
export function setBackdrop(key: WorldKey) {
  if (key === backdropKey) return positionBackdrop();
  backdropKey = key;
  backdropUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(backgroundTileSvg(key));
  wallUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wallTileSvg(key));
  positionBackdrop();
}

export function positionBackdrop() {
  const canvas = document.querySelector('#game canvas');
  if (!canvas || !backdropKey) return;
  const r = canvas.getBoundingClientRect();
  if (!r.height) return;
  const k = r.height / H;
  const { wall, counter } = backgroundColors(backdropKey as WorldKey);
  const split = r.top + 637 * k;
  const st = document.documentElement.style;
  // Capas, de arriba abajo: la franja con cortinas y barra, la barra que sigue hacia abajo y la pared.
  st.backgroundImage = `url("${backdropUrl}"), linear-gradient(transparent ${split}px, ${counter} ${split}px), url("${wallUrl}")`;
  st.backgroundSize = `${1120 * k}px ${r.height}px, 100% 100%, ${56 * k}px ${28 * k}px`;
  st.backgroundPosition = `${r.left}px ${r.top}px, 0 0, ${r.left}px ${r.top}px`;
  st.backgroundRepeat = 'repeat-x, no-repeat, repeat';
  st.backgroundColor = wall;
}

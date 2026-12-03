// Botones y paneles reutilizables.
import Phaser from 'phaser';
import { audio, vibrate } from './audio';
import { COLORS, TEXT, textStyle } from './theme';

export interface ButtonOpts {
  width?: number;
  height?: number;
  color?: number;
  edge?: number;
  textColor?: string;
  size?: number;
  onClick: () => void;
}

export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  private opts: Required<Omit<ButtonOpts, 'onClick'>> & { onClick: () => void };

  constructor(scene: Phaser.Scene, x: number, y: number, text: string, opts: ButtonOpts) {
    super(scene, x, y);
    this.opts = {
      width: 300,
      height: 96,
      color: COLORS.primary,
      edge: COLORS.primaryDark,
      textColor: TEXT.white,
      size: 40,
      ...opts,
    };
    const { width: w, height: h } = this.opts;
    this.bg = scene.add.graphics();
    this.label = scene.add.text(0, -4, text, textStyle(this.opts.size, this.opts.textColor)).setOrigin(0.5);
    this.add([this.bg, this.label]);
    this.draw();
    this.setSize(w, h);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => {
      audio.unlock();
      scene.tweens.add({ targets: this, scale: 0.94, duration: 60 });
    });
    this.on('pointerout', () => scene.tweens.add({ targets: this, scale: 1, duration: 80 }));
    this.on('pointerup', () => {
      scene.tweens.add({ targets: this, scale: 1, duration: 120, ease: 'Back.easeOut' });
      audio.click();
      vibrate(8);
      this.opts.onClick();
    });
    scene.add.existing(this);
  }

  private draw() {
    const { width: w, height: h, color, edge } = this.opts;
    const r = Math.min(h / 2, 36);
    this.bg.clear();
    this.bg.fillStyle(edge, 1);
    this.bg.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, r);
    this.bg.fillStyle(color, 1);
    this.bg.fillRoundedRect(-w / 2, -h / 2, w, h - 4, r);
    this.bg.fillStyle(0xffffff, 0.18);
    this.bg.fillRoundedRect(-w / 2 + 12, -h / 2 + 8, w - 24, h * 0.3, r * 0.6);
  }

  setText(text: string) {
    this.label.setText(text);
    return this;
  }

  setColors(color: number, edge: number, textColor: string) {
    this.opts.color = color;
    this.opts.edge = edge;
    this.opts.textColor = textColor;
    this.label.setColor(textColor);
    this.draw();
    return this;
  }

  pulse() {
    return this.scene.tweens.add({ targets: this, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

/** Botón redondo con un símbolo (volver, reiniciar, ajustes…). */
export function iconButton(scene: Phaser.Scene, x: number, y: number, symbol: string, onClick: () => void, size = 84) {
  return new Button(scene, x, y, symbol, {
    width: size,
    height: size,
    color: COLORS.secondary,
    edge: COLORS.panelEdge,
    textColor: TEXT.dark,
    size: Math.round(size * 0.46),
    onClick,
  });
}

export function secondaryButton(scene: Phaser.Scene, x: number, y: number, text: string, onClick: () => void, width = 280) {
  return new Button(scene, x, y, text, {
    width,
    height: 88,
    color: COLORS.secondary,
    edge: COLORS.panelEdge,
    textColor: TEXT.dark,
    size: 34,
    onClick,
  });
}

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, color = COLORS.panel, radius = 32) {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.panelEdge, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2 + 8, w, h, radius);
  g.fillStyle(color, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, radius);
  return g;
}

/** Baldosa cuadrada con un dibujo arriba y un texto debajo (menú principal). */
export class Tile extends Phaser.GameObjects.Container {
  badge: Phaser.GameObjects.Container | null = null;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    draw: (c: Phaser.GameObjects.Container) => void,
    onClick: () => void,
    size = 190,
  ) {
    super(scene, x, y);
    const g = scene.add.graphics();
    g.fillStyle(COLORS.panelEdge, 1);
    g.fillRoundedRect(-size / 2, -size / 2 + 8, size, size, 40);
    g.fillStyle(COLORS.panel, 1);
    g.fillRoundedRect(-size / 2, -size / 2, size, size, 40);
    g.fillStyle(0xffffff, 0.6);
    g.fillRoundedRect(-size / 2 + 14, -size / 2 + 10, size - 28, size * 0.22, 20);
    const art = scene.add.container(0, -size * 0.1);
    draw(art);
    const text = scene.add.text(0, size * 0.32, label, textStyle(26)).setOrigin(0.5);
    this.add([g, art, text]);
    this.setSize(size, size);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => {
      audio.unlock();
      scene.tweens.add({ targets: this, scale: 0.93, duration: 60 });
    });
    this.on('pointerout', () => scene.tweens.add({ targets: this, scale: 1, duration: 80 }));
    this.on('pointerup', () => {
      scene.tweens.add({ targets: this, scale: 1, duration: 120, ease: 'Back.easeOut' });
      audio.click();
      vibrate(8);
      onClick();
    });
    scene.add.existing(this);
  }

  /** Globito de aviso en la esquina ("¡Nuevo!"). */
  setBadge(text: string | null) {
    this.badge?.destroy();
    this.badge = null;
    if (!text) return this;
    const b = this.scene.add.container(this.width / 2 - 24, -this.height / 2 + 10);
    const label = this.scene.add.text(0, 0, text, textStyle(22, TEXT.white)).setOrigin(0.5);
    const w = label.width + 26;
    const bg = this.scene.add.graphics();
    bg.fillStyle(COLORS.danger, 1);
    bg.fillRoundedRect(-w / 2, -20, w, 40, 20);
    b.add([bg, label]);
    this.add(b);
    this.scene.tweens.add({ targets: b, scale: 1.12, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.badge = b;
    return this;
  }
}

/** Pastilla con icono y número (estrellas, retos…). */
export function chip(scene: Phaser.Scene, x: number, y: number, drawIcon: (g: Phaser.GameObjects.Graphics, cx: number, cy: number) => void, text: string) {
  const c = scene.add.container(x, y);
  const label = scene.add.text(14, 0, text, textStyle(30)).setOrigin(0, 0.5);
  const w = label.width + 76;
  const bg = scene.add.graphics();
  bg.fillStyle(COLORS.panelEdge, 1);
  bg.fillRoundedRect(-30, -30 + 5, w, 60, 30);
  bg.fillStyle(COLORS.panel, 0.96);
  bg.fillRoundedRect(-30, -30, w, 60, 30);
  const icon = scene.add.graphics();
  drawIcon(icon, -2, 0);
  c.add([bg, icon, label]);
  return c;
}

/** Ventana centrada con fondo oscurecido. `close()` la cierra con animación. */
export function openModal(scene: Phaser.Scene, width: number, height: number, onClose?: () => void) {
  const W = scene.scale.width;
  const H = scene.scale.height;
  const root = scene.add.container(0, 0).setDepth(200).setScrollFactor(0);
  const dim = scene.add.rectangle(W / 2, H / 2, W, H, 0x2c3a2a, 0.5).setInteractive();
  const box = scene.add.container(W / 2, H / 2);
  box.add(panel(scene, 0, 0, width, height));
  root.add([dim, box]);
  box.setScale(0.6).setAlpha(0);
  scene.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 280, ease: 'Back.easeOut' });
  const close = () => {
    scene.tweens.add({ targets: box, scale: 0.8, alpha: 0, duration: 150, onComplete: () => root.destroy() });
    onClose?.();
  };
  return { root, box, close };
}

/** Transición suave entre escenas. */
export function goTo(scene: Phaser.Scene, key: string, data?: object) {
  scene.input.enabled = false;
  scene.cameras.main.fadeOut(180, 255, 250, 240);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => scene.scene.start(key, data));
}

/** Fija a la pantalla (sin desplazarse con la cámara) un contenedor y todo lo que lleva dentro. */
export function fixScroll(obj: Phaser.GameObjects.GameObject) {
  const o = obj as Phaser.GameObjects.GameObject & { setScrollFactor?: (x: number) => unknown; list?: Phaser.GameObjects.GameObject[] };
  o.setScrollFactor?.(0);
  o.list?.forEach(fixScroll);
}

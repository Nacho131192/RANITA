// Botones y paneles reutilizables.
import Phaser from 'phaser';
import { audio, vibrate } from './audio';
import { COLORS, TEXT, displayStyle, textStyle } from './theme';

/** Símbolos de los botones redondos que tienen un icono dibujado (ver art.ts). */
const SYMBOL_ICONS: Record<string, string> = { '‹': 'icon-atras', '›': 'icon-adelante', '💡': 'icon-pista', '↺': 'icon-reiniciar', '»': 'icon-velocidad' };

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
  icon: Phaser.GameObjects.Image | null = null;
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
    const iconKey = SYMBOL_ICONS[text];
    this.label = scene.add.text(0, -3, iconKey ? '' : text, this.labelStyle()).setOrigin(0.5);
    this.add([this.bg, this.label]);
    if (iconKey) this.setIcon(iconKey);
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

  private labelStyle() {
    const st = displayStyle(this.opts.size, this.opts.textColor);
    // Texto blanco con un borde del color del botón, más oscuro: se lee mejor.
    const white = this.opts.textColor === TEXT.white;
    Object.assign(st, { stroke: '#' + this.opts.edge.toString(16).padStart(6, '0'), strokeThickness: white ? Math.max(4, this.opts.size * 0.16) : 0 });
    return st;
  }

  private draw() {
    const { width: w, height: h, color, edge } = this.opts;
    const r = Math.min(h / 2, 40);
    const ol = Math.max(2.5, Math.min(3.5, h / 22));
    this.bg.clear();
    // Labio de abajo (da volumen) y cara del botón, los dos con contorno cacao.
    this.bg.fillStyle(edge, 1);
    this.bg.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, r);
    this.bg.lineStyle(ol, COLORS.ink, 1);
    this.bg.strokeRoundedRect(-w / 2, -h / 2 + 6, w, h, r);
    this.bg.fillStyle(color, 1);
    this.bg.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    this.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    // Brillo arriba a la izquierda.
    this.bg.fillStyle(0xffffff, 0.38);
    const gw = w > h * 1.4 ? w * 0.42 : w * 0.36;
    this.bg.fillRoundedRect(-w / 2 + Math.min(16, w * 0.16), -h / 2 + h * 0.12, gw, h * 0.17, h * 0.085);
  }

  /** Pone un icono dibujado en lugar del texto. */
  setIcon(key: string) {
    this.label.setText('');
    if (!this.icon) {
      this.icon = this.scene.add.image(0, -1, key);
      this.add(this.icon);
    } else this.icon.setTexture(key);
    this.icon.setScale((this.opts.height * 0.62) / 96);
    return this;
  }

  setText(text: string) {
    const iconKey = SYMBOL_ICONS[text];
    if (iconKey) return this.setIcon(iconKey);
    this.icon?.destroy();
    this.icon = null;
    this.label.setText(text);
    return this;
  }

  setColors(color: number, edge: number, textColor: string) {
    this.opts.color = color;
    this.opts.edge = edge;
    this.opts.textColor = textColor;
    this.label.setStyle(this.labelStyle());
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
  g.fillStyle(COLORS.ink, 0.18);
  g.fillRoundedRect(x - w / 2 + 4, y - h / 2 + 10, w, h, radius);
  g.fillStyle(color, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, radius);
  g.lineStyle(4, COLORS.ink, 1);
  g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, radius);
  g.lineStyle(3, COLORS.panelEdge, 0.8);
  g.strokeRoundedRect(x - w / 2 + 10, y - h / 2 + 10, w - 20, h - 20, Math.max(8, radius - 10));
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
    g.lineStyle(3.5, COLORS.ink, 1);
    g.strokeRoundedRect(-size / 2, -size / 2 + 8, size, size, 40);
    g.fillStyle(COLORS.panel, 1);
    g.fillRoundedRect(-size / 2, -size / 2, size, size, 40);
    g.strokeRoundedRect(-size / 2, -size / 2, size, size, 40);
    g.fillStyle(0xffffff, 0.7);
    g.fillRoundedRect(-size / 2 + 18, -size / 2 + 12, size * 0.4, size * 0.07, 8);
    const art = scene.add.container(0, -size * 0.1);
    draw(art);
    // Los dibujos están pensados para una baldosa de 150: se ajustan al tamaño real.
    art.setScale(Math.min(1.1, size / 150));
    const fs = Math.round(size * (label.length > 11 ? 0.12 : label.length > 8 ? 0.135 : 0.15));
    const text = scene.add.text(0, size * 0.33, label, displayStyle(fs)).setOrigin(0.5);
    if (text.width > size - 14) text.setScale((size - 14) / text.width);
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
    bg.lineStyle(3, COLORS.ink, 1);
    bg.strokeRoundedRect(-w / 2, -20, w, 40, 20);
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
  const label = scene.add.text(14, 0, text, displayStyle(26)).setOrigin(0, 0.5);
  const w = label.width + 76;
  const bg = scene.add.graphics();
  bg.fillStyle(COLORS.panel, 0.98);
  bg.fillRoundedRect(-30, -30, w, 60, 30);
  bg.lineStyle(3, COLORS.ink, 1);
  bg.strokeRoundedRect(-30, -30, w, 60, 30);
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
  const dim = scene.add.rectangle(W / 2, H / 2, W, H, COLORS.ink, 0.5).setInteractive();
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
  scene.cameras.main.fadeOut(180, 255, 244, 232);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => scene.scene.start(key, data));
}

/** Fija a la pantalla (sin desplazarse con la cámara) un contenedor y todo lo que lleva dentro. */
export function fixScroll(obj: Phaser.GameObjects.GameObject) {
  const o = obj as Phaser.GameObjects.GameObject & { setScrollFactor?: (x: number) => unknown; list?: Phaser.GameObjects.GameObject[] };
  o.setScrollFactor?.(0);
  o.list?.forEach(fixScroll);
}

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

/** Fondo de charca con burbujitas que suben. */
export function pondBackground(scene: Phaser.Scene) {
  const g = scene.add.graphics();
  g.fillStyle(COLORS.bg, 1);
  g.fillRect(0, 0, scene.scale.width, scene.scale.height);
  g.fillStyle(COLORS.bgDark, 0.55);
  for (let i = 0; i < 14; i++) {
    const x = Phaser.Math.Between(0, scene.scale.width);
    const y = Phaser.Math.Between(0, scene.scale.height);
    g.fillEllipse(x, y, Phaser.Math.Between(60, 180), Phaser.Math.Between(24, 60));
  }
  for (let i = 0; i < 8; i++) {
    const b = scene.add.circle(Phaser.Math.Between(20, scene.scale.width - 20), scene.scale.height + 20, Phaser.Math.Between(5, 12), 0xffffff, 0.35);
    scene.tweens.add({
      targets: b,
      y: -20,
      x: b.x + Phaser.Math.Between(-40, 40),
      duration: Phaser.Math.Between(9000, 16000),
      delay: Phaser.Math.Between(0, 8000),
      repeat: -1,
    });
  }
  return g;
}

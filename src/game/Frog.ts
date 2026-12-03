// Rani, la rana: dibujo y expresiones.
import Phaser from 'phaser';
import { drawHat } from './hats';
import { COLORS } from './theme';

export type Mood = 'idle' | 'open' | 'happy' | 'yuck' | 'full';

export interface FrogPalette {
  body: number;
  dark: number;
  belly: number;
}

export const FROG_PALETTES: FrogPalette[] = [
  { body: COLORS.frog, dark: COLORS.frogDark, belly: COLORS.frogBelly },
  { body: COLORS.frog2, dark: COLORS.frog2Dark, belly: COLORS.frog2Belly },
];

/** Tamaño de diseño: unos 170 px de ancho a escala 1. */
export class Frog extends Phaser.GameObjects.Container {
  private inner: Phaser.GameObjects.Container;
  private body_: Phaser.GameObjects.Graphics;
  private eyes: Phaser.GameObjects.Container[] = [];
  private lids: Phaser.GameObjects.Graphics[] = [];
  private pupils: Phaser.GameObjects.Arc[] = [];
  private mouth: Phaser.GameObjects.Graphics;
  private tongue: Phaser.GameObjects.Graphics;
  private hat: Phaser.GameObjects.Graphics;
  private belly = 1;
  private mood: Mood = 'idle';
  private blinkTimer: Phaser.Time.TimerEvent;
  readonly palette: FrogPalette;

  constructor(scene: Phaser.Scene, x: number, y: number, palette: FrogPalette = FROG_PALETTES[0]) {
    super(scene, x, y);
    this.palette = palette;
    scene.add.existing(this);
    this.inner = scene.add.container(0, 0);
    this.add(this.inner);

    this.body_ = scene.add.graphics();
    this.inner.add(this.body_);
    this.drawBody();

    for (const side of [-1, 1]) {
      const eye = scene.add.container(side * 40, -58);
      const ring = scene.add.circle(0, 0, 30, palette.body).setStrokeStyle(5, palette.dark);
      const white = scene.add.circle(0, 0, 22, 0xffffff);
      const pupil = scene.add.circle(side * 2, 2, 11, 0x2a2a2a);
      const shine = scene.add.circle(side * 2 - 4, -3, 4, 0xffffff);
      const lid = scene.add.graphics();
      eye.add([ring, white, pupil, shine, lid]);
      this.inner.add(eye);
      this.eyes.push(eye);
      this.pupils.push(pupil);
      this.lids.push(lid);
    }

    this.mouth = scene.add.graphics();
    this.tongue = scene.add.graphics();
    this.hat = scene.add.graphics({ x: 0, y: -76 });
    this.inner.add([this.mouth, this.tongue, this.hat]);
    this.setMood('idle');

    // Respira suavemente y parpadea de vez en cuando.
    scene.tweens.add({ targets: this.inner, scaleY: 1.03, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.blinkTimer = scene.time.addEvent({ delay: 2600, loop: true, callback: () => this.blink() });
    this.once(Phaser.GameObjects.Events.DESTROY, () => this.blinkTimer.remove());
  }

  private drawBody() {
    const g = this.body_;
    const p = this.palette;
    const b = this.belly;
    g.clear();
    g.fillStyle(p.dark, 1);
    g.fillEllipse(-62, 52, 56, 30);
    g.fillEllipse(62, 52, 56, 30);
    g.fillEllipse(0, 6, 172 * b, 128);
    g.fillStyle(p.body, 1);
    g.fillEllipse(0, 2, 164 * b, 120);
    g.fillStyle(p.belly, 1);
    g.fillEllipse(0, 26, 104 * b, 64);
    g.fillStyle(COLORS.cheek, 0.75);
    g.fillEllipse(-54, 6, 30, 16);
    g.fillEllipse(54, 6, 30, 16);
  }

  /** Pone un sombrero del armario ('ninguno' para quitarlo). */
  setHat(id: string) {
    drawHat(this.hat, id);
    return this;
  }

  setMood(mood: Mood) {
    this.mood = mood;
    const g = this.mouth;
    g.clear();
    for (const lid of this.lids) lid.clear();
    this.pupils.forEach((p) => p.setVisible(true));
    const dark = 0x3d2b2b;

    switch (mood) {
      case 'idle':
        g.lineStyle(6, dark, 1);
        g.beginPath();
        g.arc(0, -8, 28, Math.PI * 0.15, Math.PI * 0.85, false);
        g.strokePath();
        break;
      case 'open':
        g.fillStyle(dark, 1);
        g.fillEllipse(0, 8, 64, 40);
        g.fillStyle(0xff7d8f, 1);
        g.fillEllipse(0, 16, 40, 16);
        break;
      case 'happy':
        g.lineStyle(6, dark, 1);
        g.beginPath();
        g.arc(0, -14, 34, Math.PI * 0.1, Math.PI * 0.9, false);
        g.strokePath();
        for (const lid of this.lids) {
          lid.lineStyle(6, dark, 1);
          lid.beginPath();
          lid.arc(0, 8, 14, Math.PI * 1.15, Math.PI * 1.85, false);
          lid.strokePath();
          lid.fillStyle(0xffffff, 1);
        }
        this.pupils.forEach((p) => p.setVisible(false));
        this.eyes.forEach((e) => e.list.slice(1, 4).forEach((o) => (o as Phaser.GameObjects.Arc).setVisible(false)));
        return;
      case 'yuck':
        g.lineStyle(6, dark, 1);
        g.beginPath();
        g.moveTo(-26, 6);
        g.lineTo(-12, 0);
        g.lineTo(0, 8);
        g.lineTo(12, 0);
        g.lineTo(26, 6);
        g.strokePath();
        g.fillStyle(0xff7d8f, 1);
        g.fillEllipse(10, 18, 18, 22);
        for (const lid of this.lids) {
          lid.fillStyle(this.palette.body, 1);
          lid.fillRect(-24, -24, 48, 22);
        }
        break;
      case 'full':
        g.lineStyle(6, dark, 1);
        g.beginPath();
        g.arc(0, -8, 22, Math.PI * 0.2, Math.PI * 0.8, false);
        g.strokePath();
        for (const lid of this.lids) {
          lid.fillStyle(this.palette.body, 1);
          lid.fillRect(-24, -24, 48, 18);
        }
        break;
    }
    this.eyes.forEach((e) => e.list.slice(1, 4).forEach((o) => (o as Phaser.GameObjects.Arc).setVisible(true)));
  }

  blink() {
    if (this.mood === 'happy') return;
    for (const lid of this.lids) {
      lid.fillStyle(this.palette.body, 1);
      lid.fillRect(-24, -24, 48, 48);
    }
    this.scene.time.delayedCall(120, () => this.active && this.setMood(this.mood));
  }

  /** Mira hacia un punto del mundo. */
  lookAt(wx: number, wy: number) {
    for (let i = 0; i < 2; i++) {
      const eye = this.eyes[i];
      const ex = this.x + eye.x * this.scaleX;
      const ey = this.y + eye.y * this.scaleY;
      const a = Math.atan2(wy - ey, wx - ex);
      this.pupils[i].setPosition(Math.cos(a) * 7, Math.sin(a) * 7);
    }
  }

  /** Lengüetazo hacia un punto del mundo; `onGrab` se llama cuando la lengua lo alcanza. */
  lick(wx: number, wy: number, duration: number, onGrab: () => void) {
    this.setMood('open');
    const lx = (wx - this.x) / this.scaleX;
    const ly = (wy - this.y) / this.scaleY;
    const state = { t: 0 };
    const draw = () => {
      const g = this.tongue;
      g.clear();
      const tx = lx * state.t;
      const ty = 8 + (ly - 8) * state.t;
      g.lineStyle(16, 0xff7d8f, 1);
      g.lineBetween(0, 8, tx, ty);
      g.fillStyle(0xff7d8f, 1);
      g.fillCircle(tx, ty, 13);
    };
    this.scene.tweens.add({
      targets: state,
      t: 1,
      duration: duration * 0.45,
      ease: 'Quad.easeOut',
      onUpdate: draw,
      onComplete: () => {
        onGrab();
        this.scene.tweens.add({ targets: state, t: 0, duration: duration * 0.45, ease: 'Quad.easeIn', onUpdate: draw, onComplete: () => this.tongue.clear() });
      },
    });
  }

  /** Traga: se pone contenta y engorda un poquito. */
  gulp(final: boolean) {
    this.belly = Math.min(1.25, this.belly + 0.05);
    this.drawBody();
    this.setMood('happy');
    this.scene.tweens.add({ targets: this.inner, scaleX: 1.12, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
    if (!final) this.scene.time.delayedCall(350, () => this.active && this.mood === 'happy' && this.setMood('idle'));
  }

  yuck() {
    this.setMood('yuck');
    this.scene.tweens.add({ targets: this, x: this.x + 8, duration: 50, yoyo: true, repeat: 5 });
  }

  celebrate() {
    this.setMood('happy');
    const y = this.y;
    this.scene.tweens.add({ targets: this, y: y - 40, duration: 220, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
  }

  reset() {
    this.belly = 1;
    this.drawBody();
    this.tongue.clear();
    this.setMood('idle');
  }
}

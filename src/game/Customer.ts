// Los clientes de la barra: dibujo (texturas SVG de art.ts) y sus reacciones.
import Phaser from 'phaser';
import { CUSTOMER_BOX, MOUTH, SEAT, type CustomerKey, type Mood } from './art';

/** Escala de textura: los dibujos se cargan al doble de tamaño (400 × 440 px). */
const TEX = 2;

export class Customer extends Phaser.GameObjects.Container {
  readonly key: CustomerKey;
  private img: Phaser.GameObjects.Image;
  private mood: Mood = 'idle';
  private base: number;
  private breath: Phaser.Tweens.Tween;

  /** `height` es la altura en pantalla; `flip` lo pone mirando a la derecha. */
  constructor(scene: Phaser.Scene, x: number, y: number, key: CustomerKey, height: number, flip = false) {
    super(scene, x, y);
    this.key = key;
    this.base = height / (CUSTOMER_BOX.h * TEX);
    this.img = scene.add.image(0, 0, `cust-${key}-idle`).setScale(this.base).setFlipX(flip);
    this.add(this.img);
    scene.add.existing(this);
    this.breath = scene.tweens.add({ targets: this.img, scaleY: this.base * 1.025, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** Dónde está su boca en la pantalla. */
  mouth(): { x: number; y: number } {
    const k = this.base * TEX * this.scale;
    return { x: this.x + MOUTH.x * k * (this.img.flipX ? -1 : 1), y: this.y + MOUTH.y * k };
  }

  /** Dónde termina su cinta respecto al centro del dibujo (su costado izquierdo, a la altura de la boca). */
  static seatOffset(height: number) {
    const k = height / CUSTOMER_BOX.h;
    return { x: SEAT.x * k, y: SEAT.y * k };
  }

  setMood(m: Mood) {
    this.mood = m;
    this.img.setTexture(`cust-${this.key}-${m}`);
    return this;
  }

  getMood() {
    return this.mood;
  }

  /** Abre la boca; `onOpen` se llama cuando está abierta (para tragar la pieza). */
  open(duration: number, onOpen: () => void) {
    this.setMood('open');
    this.scene.tweens.add({ targets: this.img, scaleX: this.base * 1.06, duration: duration * 0.4, yoyo: true, ease: 'Quad.easeOut' });
    this.scene.time.delayedCall(duration * 0.45, () => this.active && onOpen());
  }

  /** Mastica contento un momento. */
  chew(final: boolean) {
    this.setMood('chew');
    this.scene.tweens.add({ targets: this.img, y: { from: 0, to: -6 }, duration: 110, yoyo: true, repeat: 2 });
    if (!final) this.scene.time.delayedCall(520, () => this.active && this.mood === 'chew' && this.setMood('idle'));
  }

  /** ¡Puaj! */
  yuck() {
    this.setMood('yuck');
    this.scene.tweens.add({ targets: this, x: this.x + 8, duration: 50, yoyo: true, repeat: 5 });
  }

  celebrate() {
    this.setMood('chew');
    const y = this.y;
    this.scene.tweens.add({ targets: this, y: y - 24, duration: 200, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
  }

  reset() {
    this.setMood('idle');
  }

  destroy(fromScene?: boolean) {
    this.breath?.remove();
    super.destroy(fromScene);
  }
}

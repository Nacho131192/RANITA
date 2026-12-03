// Los clientes de la barra: mochis blanditos que se aplastan, se estiran y rebotan.
//
// Cada cliente se monta con piezas (texturas de art.ts): sombra, la parte de arriba
// (rizo o moño), el cuerpo y la cara. La cara cambia de fotograma (parpadear, mirar,
// masticar…) y el cuerpo se mueve con un muelle: cuando recibe un golpe («impulso»)
// se aplasta y vuelve oscilando cada vez menos, como una gominola. La parte de arriba
// se balancea con un poco de retraso y la sombra se encoge cuando salta.
import Phaser from 'phaser';
import { ACCESSORIES, CUSTOMER_BOX, FACE_BOX, MOUTH, SEAT, TOP_BOX, type CustomerKey, type Expr, type Mood } from './art';
import { wornBy } from './storage';

/** Las texturas se cargan al doble de tamaño. */
const TEX = 2;
/** Pie del mochi (unidades del dibujo): el punto que se queda pegado al suelo al aplastarse. */
const FOOT_Y = 212;
/** Muelle del cuerpo: rigidez y amortiguación. */
const STIFF = 170;
const DAMP = 8.5;

export class Customer extends Phaser.GameObjects.Container {
  readonly key: CustomerKey;
  private mood: Mood = 'idle';
  private expr: Expr = 'idle';
  /** Unidades del dibujo → píxeles. */
  private k: number;
  private rig: Phaser.GameObjects.Container;
  private bodyImg: Phaser.GameObjects.Image;
  private face: Phaser.GameObjects.Image;
  private top: Phaser.GameObjects.Image;
  private shadowImg: Phaser.GameObjects.Image;
  private faceY: number;
  /** Aplastamiento (positivo: más ancho y más bajo) y su velocidad. */
  private squash = 0;
  private vel = 0;
  /** Altura del salto (píxeles hacia arriba). */
  private hop = { h: 0 };
  /** Balanceo de la parte de arriba (sigue al cuerpo con retraso). */
  private sway = 0;
  private t = Math.random() * 10;
  private timers: Phaser.Time.TimerEvent[] = [];
  private seq: Phaser.Time.TimerEvent[] = [];
  private shake = 0;
  private onUpdate: (time: number, delta: number) => void;
  /** Complemento puesto (por delante y, si tiene, por detrás del cuerpo). */
  private acc: Phaser.GameObjects.Image[] = [];
  private accId: string | null = null;

  /** `height` es la altura en pantalla del dibujo completo. */
  constructor(scene: Phaser.Scene, x: number, y: number, key: CustomerKey, height: number) {
    super(scene, x, y);
    this.key = key;
    this.k = height / CUSTOMER_BOX.h;
    const s = this.k / TEX;
    const footY = (FOOT_Y - CUSTOMER_BOX.h / 2) * this.k;
    this.shadowImg = scene.add.image(0, footY - 2 * this.k, 'cust-shadow').setScale(s * 0.95);
    this.rig = scene.add.container(0, footY);
    // Todo dentro del «rig» se mide desde el pie.
    const ry = (uy: number) => (uy - FOOT_Y) * this.k;
    this.top = scene.add.image(0, ry(TOP_BOX.pivotY), `cust-${key}-top`).setScale(s).setOrigin(0.5, (TOP_BOX.pivotY - TOP_BOX.y) / TOP_BOX.h);
    this.bodyImg = scene.add.image(0, 0, `cust-${key}-body`).setScale(s).setOrigin(0.5, FOOT_Y / CUSTOMER_BOX.h);
    this.faceY = ry(FACE_BOX.y + FACE_BOX.h / 2);
    this.face = scene.add.image((FACE_BOX.x + FACE_BOX.w / 2 - 100) * this.k, this.faceY, `cust-${key}-face-idle`).setScale(s);
    this.rig.add([this.top, this.bodyImg, this.face]);
    this.add([this.shadowImg, this.rig]);
    scene.add.existing(this);

    this.onUpdate = (_t, delta) => this.tick(Math.min(delta, 50) / 1000);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.onUpdate);
    this.setAccessory(wornBy(key));
    this.scheduleBlink();
    this.scheduleFidget();
  }

  /** Pone un complemento de la tienda (o lo quita con null). Va pegado al cuerpo y se mueve con él. */
  setAccessory(id: string | null) {
    this.acc.forEach((o) => o.destroy());
    this.acc = [];
    this.accId = id && ACCESSORIES[id] ? id : null;
    if (!this.accId) return this;
    const a = ACCESSORIES[this.accId];
    const [bx, by, bw, bh] = a.box;
    const x = (bx + bw / 2 - 100) * this.k;
    const y = (by + bh / 2 - FOOT_Y) * this.k;
    const s = this.k / TEX;
    if (a.back) {
      const back = this.scene.add.image(x, y, `acc-${this.accId}-back`).setScale(s);
      this.rig.addAt(back, 0);
      this.acc.push(back);
    }
    if (a.front) {
      const front = this.scene.add.image(x, y, `acc-${this.accId}`).setScale(s);
      this.rig.add(front);
      this.acc.push(front);
    }
    return this;
  }

  accessory() {
    return this.accId;
  }

  // ---------------------------------------------------------------- Física

  private tick(dt: number) {
    if (!this.active) return;
    this.t += dt;
    // Muelle amortiguado: tira del aplastamiento hacia cero.
    const acc = -STIFF * this.squash - DAMP * this.vel;
    this.vel += acc * dt;
    this.squash += this.vel * dt;
    // Respiración: se estira y se ensancha un poco, muy despacio.
    const breath = Math.sin(this.t * 2.4) * 0.016;
    const sq = Phaser.Math.Clamp(this.squash, -0.35, 0.35);
    this.rig.setScale(1 + sq - breath * 0.5, 1 - sq + breath);
    // La cara se queda un pelín atrás cuando el cuerpo se mueve rápido (movimiento secundario).
    this.face.y = this.faceY + this.vel * 0.06 * this.k * 10;
    // La parte de arriba se balancea con retraso.
    const target = -this.vel * 9 + Math.sin(this.t * 1.7) * 2;
    this.sway += (target - this.sway) * Math.min(1, dt * 10);
    this.top.setAngle(this.sway);
    // Salto y temblor.
    const shakeX = this.shake > 0 ? Math.sin(this.t * 70) * this.shake * this.k * 6 : 0;
    this.rig.x = shakeX;
    this.rig.y = (FOOT_Y - CUSTOMER_BOX.h / 2) * this.k - this.hop.h;
    const air = Phaser.Math.Clamp(this.hop.h / (60 * this.k), 0, 1);
    this.shadowImg.setScale((this.k / TEX) * 0.95 * (1 - air * 0.45), (this.k / TEX) * 0.95 * (1 - air * 0.3)).setAlpha(1 - air * 0.5);
  }

  /** Un golpe al muelle: positivo lo aplasta, negativo lo estira. */
  private kick(v: number) {
    this.vel += v;
  }

  // ---------------------------------------------------------------- Fotogramas de la cara

  private setExpr(e: Expr) {
    this.expr = e;
    this.face.setTexture(`cust-${this.key}-face-${e}`);
  }

  private later(ms: number, fn: () => void, list = this.seq) {
    const ev = this.scene.time.delayedCall(ms, () => this.active && fn());
    list.push(ev);
    return ev;
  }

  private clearSeq() {
    this.seq.forEach((e) => e.remove());
    this.seq = [];
  }

  /** Parpadea cada pocos segundos (solo si está esperando tranquilo). */
  private scheduleBlink() {
    this.later(Phaser.Math.Between(1800, 4200), () => {
      if (this.expr === 'idle' || this.expr === 'look') {
        const back = this.expr;
        this.setExpr('blink');
        this.later(110, () => this.expr === 'blink' && this.setExpr(back), this.timers);
        // A veces, doble parpadeo.
        if (Math.random() < 0.25) this.later(240, () => this.expr === back && (this.setExpr('blink'), this.later(100, () => this.expr === 'blink' && this.setExpr(back), this.timers)), this.timers);
      }
      this.scheduleBlink();
    }, this.timers);
  }

  /** De vez en cuando hace algo: un saltito, mira a la cinta o se balancea. */
  private scheduleFidget() {
    this.later(Phaser.Math.Between(4500, 9000), () => {
      if (this.mood === 'idle' && this.expr === 'idle' && this.hop.h === 0) {
        const r = Math.random();
        if (r < 0.4) this.hopOnce(18, 230);
        else if (r < 0.75) {
          this.setExpr('look');
          this.kick(0.8);
          this.later(900, () => this.expr === 'look' && this.mood === 'idle' && this.setExpr('idle'), this.timers);
        } else this.kick(-1.6);
      }
      this.scheduleFidget();
    }, this.timers);
  }

  /** Salto completo: se agacha, sale estirado, cae y se aplasta al tocar el suelo. */
  private hopOnce(height: number, dur: number, onLand?: () => void) {
    this.kick(2.2);
    this.later(90, () => {
      this.kick(-3.2);
      this.scene.tweens.add({
        targets: this.hop,
        h: height * this.k,
        duration: dur * 0.5,
        ease: 'Quad.easeOut',
        yoyo: true,
        onComplete: () => {
          this.hop.h = 0;
          this.kick(3.4);
          onLand?.();
        },
      });
    });
  }

  // ---------------------------------------------------------------- Lo que usa el juego

  /** Dónde está su boca en la pantalla. */
  mouth(): { x: number; y: number } {
    const k = this.k * this.scale;
    return { x: this.x + MOUTH.x * k, y: this.y + MOUTH.y * k - this.hop.h * this.scale };
  }

  /** Dónde termina su cinta respecto al centro del dibujo (su costado izquierdo, a la altura de la boca). */
  static seatOffset(height: number) {
    const k = height / CUSTOMER_BOX.h;
    return { x: SEAT.x * k, y: SEAT.y * k };
  }

  setMood(m: Mood) {
    this.mood = m;
    this.setExpr(m);
    return this;
  }

  getMood() {
    return this.mood;
  }

  /** Ve venir una pieza: la mira con ganas. */
  expect() {
    if (this.mood !== 'idle' || this.expr === 'open') return;
    this.setExpr('look');
    this.kick(-0.9);
  }

  /** Abre la boca; `onOpen` se llama cuando está abierta (para tragar la pieza). */
  open(duration: number, onOpen: () => void) {
    this.clearSeq();
    this.mood = 'open';
    // Anticipación: se agacha un poco mirando la pieza…
    this.setExpr('look');
    this.kick(2.4);
    // …y se estira hacia ella con la boca abierta.
    this.later(duration * 0.18, () => {
      this.setExpr('open');
      this.kick(-3.6);
    });
    this.later(duration * 0.45, onOpen);
  }

  /** Mastica: alterna dos fotogramas con un botecito en cada bocado y acaba contento. */
  chew(final: boolean) {
    this.clearSeq();
    this.mood = 'chew';
    this.kick(3);
    const frames: Expr[] = ['chew', 'chew2', 'chew', 'chew2', 'chew'];
    frames.forEach((f, i) =>
      this.later(i * 105, () => {
        this.setExpr(f);
        this.kick(i % 2 ? -1.3 : 1.5);
      }),
    );
    this.later(frames.length * 105, () => {
      this.setExpr('happy');
      this.kick(-1.2);
    });
    if (!final) this.later(frames.length * 105 + 380, () => this.setMood('idle'));
  }

  /** ¡Puaj! Se pone verde, tiembla y se le escurre una gota. */
  yuck() {
    this.clearSeq();
    this.mood = 'yuck';
    this.setExpr('yuck');
    this.kick(4);
    this.scene.tweens.addCounter({ from: 0, to: 1, duration: 260, onUpdate: (tw) => { const v = tw.getValue() ?? 1; this.bodyImg.setTint(Phaser.Display.Color.GetColor(Math.round(255 - 60 * v), Math.round(255 - 12 * v), Math.round(255 - 70 * v))); } });
    this.shake = 1;
    this.scene.tweens.add({ targets: this, shake: 0, duration: 650, ease: 'Quad.easeOut' });
  }

  /** ¡Mesa completada! Saltos de alegría. */
  celebrate() {
    this.clearSeq();
    this.mood = 'chew';
    this.setExpr('happy');
    const jump = (n: number) => {
      if (n === 0) return;
      this.hopOnce(46, 380, () => this.later(120, () => jump(n - 1)));
    };
    this.later(Phaser.Math.Between(0, 140), () => jump(3));
  }

  reset() {
    this.clearSeq();
    this.bodyImg.clearTint();
    this.shake = 0;
    this.setMood('idle');
  }

  destroy(fromScene?: boolean) {
    this.scene?.events.off(Phaser.Scenes.Events.UPDATE, this.onUpdate);
    this.timers.forEach((e) => e.remove());
    this.clearSeq();
    super.destroy(fromScene);
  }
}

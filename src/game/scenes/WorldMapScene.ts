import Phaser from 'phaser';
import { WORLDS } from '../../levels/mundos';
import { audio } from '../audio';
import { CUSTOMER_KEYS } from '../art';
import { Customer } from '../Customer';
import { t } from '../i18n';
import { isDone, isUnlocked, markWorldSeen, starsBetween, starsOf, worldSeen } from '../storage';
import { drawStar } from '../textures';
import { COLORS, DISPLAY, H, TEXT, W, displayStyle, textStyle } from '../theme';
import { Button, chip, fixScroll, goTo, iconButton, openModal } from '../ui';
import { ambient, hex, mechanicIcon, themeOf, worldBackground } from '../worlds';

const HEADER = 110;
const STEP = 170;
const MARGIN = 190;

/** Mapa de un restaurante: un camino de 20 mesas que avanza hacia la derecha. */
export class WorldMapScene extends Phaser.Scene {
  private worldIndex = 0;

  constructor() {
    super('WorldMap');
  }

  init(data: { world?: number }) {
    this.worldIndex = Phaser.Math.Clamp(data.world ?? 0, 0, WORLDS.length - 1);
  }

  create() {
    const w = WORLDS[this.worldIndex];
    const th = themeOf(w.index);
    const count = w.last - w.first + 1;
    const contentW = MARGIN * 2 + (count - 1) * STEP;
    audio.setWorld(w.index);

    worldBackground(this, w.index);
    ambient(this, w.index, -5);

    // Posición de cada mesa (la primera a la izquierda).
    const midY = HEADER + (H - HEADER - 110) / 2 + 10;
    const pos = (k: number) => ({ x: MARGIN + k * STEP, y: midY + Math.sin(k * 0.95) * 120 });

    // Camino de puntitos entre mesas.
    const path = this.add.graphics();
    for (let k = 0; k < count - 1; k++) {
      const a = pos(k);
      const b = pos(k + 1);
      const doneSeg = isDone(w.first + k);
      const n = 7;
      for (let s2 = 1; s2 < n; s2++) {
        const tt = s2 / n;
        const x = Phaser.Math.Linear(a.x, b.x, tt);
        const y = Phaser.Math.Linear(a.y, b.y, tt) + Math.sin(tt * Math.PI) * 20 * (k % 2 ? 1 : -1);
        path.fillStyle(doneSeg ? th.accent : 0x5a3f37, doneSeg ? 1 : 0.22);
        path.fillCircle(x, y, 6);
        if (doneSeg) {
          path.lineStyle(2, 0x5a3f37, 1);
          path.strokeCircle(x, y, 6);
        }
      }
    }

    let currentX = pos(0).x;
    let dragged = 0;
    for (let k = 0; k < count; k++) {
      const id = w.first + k;
      const { x, y } = pos(k);
      const unlocked = isUnlocked(id);
      const stars = starsOf(id);
      const last = k === count - 1;
      const r = last ? 58 : 46;
      const node = this.add.container(x, y);
      const g = this.add.graphics();
      const current = unlocked && stars === 0;
      if (current) currentX = x;

      if (last) node.add(this.add.image(0, -4, unlocked ? 'star-on' : 'star-off').setScale(((r + 40) * 2) / 128).setAlpha(unlocked ? 1 : 0.8));
      // Cada mesa es un platito visto desde arriba: borde de color y centro de porcelana.
      const rim = !unlocked ? 0xe6d8cc : th.accent;
      const inner = !unlocked ? 0xf3ebe3 : stars > 0 ? th.accent : 0xfffaf4;
      g.fillStyle(0x5a3f37, 0.16);
      g.fillCircle(3, 7, r);
      g.fillStyle(rim, 1);
      g.fillCircle(0, 0, r);
      g.lineStyle(3, 0x5a3f37, 1);
      g.strokeCircle(0, 0, r);
      g.fillStyle(inner, 1);
      g.fillCircle(0, 0, r - 10);
      g.lineStyle(2.5, 0x5a3f37, stars > 0 ? 0.35 : 0.6);
      g.strokeCircle(0, 0, r - 10);
      g.fillStyle(0xffffff, 0.5);
      g.fillEllipse(-r * 0.38, -r * 0.45, r * 0.42, r * 0.18);
      if (current) {
        g.lineStyle(6, 0xffd36a, 1);
        g.strokeCircle(0, 0, r + 8);
        g.lineStyle(2.5, 0x5a3f37, 1);
        g.strokeCircle(0, 0, r + 11);
      }
      node.add(g);

      if (unlocked) {
        const label = this.add.text(0, -1, String(id), displayStyle(last ? 34 : 28, stars > 0 ? TEXT.white : '#5a3f37')).setOrigin(0.5);
        if (stars > 0) label.setStroke(hex(th.accentDark), 6);
        node.add(label);
        for (let s2 = 0; s2 < 3; s2++) node.add(this.add.image((s2 - 1) * 30, r + 16 + (s2 === 1 ? 5 : 0), s2 < stars ? 'star-on' : 'star-off').setScale(30 / 128));
      } else {
        node.add(this.add.image(0, 0, 'lock').setScale(0.42).setAlpha(0.75));
      }

      // Novedad: dibujito de la mecánica que se presenta en esta mesa.
      const intro = w.intros.find((i) => i.level === id);
      if (intro) {
        const badge = this.add.container(r * 0.8, -r * 0.85);
        badge.add(this.add.circle(0, 0, 26, 0xfffaf4).setStrokeStyle(3, 0x5a3f37));
        badge.add(mechanicIcon(this, intro.mechanic, 0, 0, 40));
        node.add(badge);
        this.tweens.add({ targets: badge, angle: { from: -8, to: 8 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }

      if (unlocked) {
        node.setSize(r * 2.2, r * 2.2).setInteractive({ useHandCursor: true });
        node.on('pointerdown', () => this.tweens.add({ targets: node, scale: 0.9, duration: 60 }));
        node.on('pointerout', () => this.tweens.add({ targets: node, scale: 1, duration: 80 }));
        node.on('pointerup', () => {
          this.tweens.add({ targets: node, scale: 1, duration: 80 });
          if (dragged > 14) return; // era un arrastre, no un toque
          audio.click();
          goTo(this, 'Game', { levelId: id });
        });
      }
      if (current) {
        this.tweens.add({ targets: node, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        // Un cliente espera junto a la mesa que toca.
        const cu = new Customer(this, x + 4, y - r - 70, CUSTOMER_KEYS[(id * 3) % CUSTOMER_KEYS.length], 120);
        this.tweens.add({ targets: cu, y: cu.y - 6, duration: 500, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
      }
    }

    // Cabecera fija.
    const band = this.add.graphics().setScrollFactor(0).setDepth(10);
    band.fillStyle(0xfffdf6, 0.94);
    band.fillRect(0, 0, W, HEADER - 14);
    band.fillStyle(th.accent, 1);
    band.fillRect(0, HEADER - 20, W, 6);
    iconButton(this, 50, 48, '‹', () => goTo(this, 'Worlds'), 72).setScrollFactor(0).setDepth(11);
    this.add.text(110, 18, t('worldN', { n: w.index + 1 }).toUpperCase(), textStyle(14, TEXT.soft)).setScrollFactor(0).setDepth(11).setLetterSpacing(2);
    this.add.text(110, 38, t(`world_${w.key}`), { ...textStyle(30, '#5a3f37'), fontFamily: DISPLAY, fontStyle: 'normal' }).setScrollFactor(0).setDepth(11);
    chip(this, W - 160, 48, (g, x, y) => drawStar(g, x, y, 20, 9, COLORS.star), `${starsBetween(w.first, w.last)}/${count * 3}`)
      .setScrollFactor(0)
      .setDepth(11)
      .setScale(0.9);

    // Pie fijo: restaurantes vecinos.
    if (w.index > 0) {
      iconButton(this, 50, H - 50, '‹', () => goTo(this, 'WorldMap', { world: w.index - 1 }), 68).setScrollFactor(0).setDepth(11);
      this.add.text(94, H - 50, t(`world_${WORLDS[w.index - 1].key}`), textStyle(18, th.inkSoft)).setOrigin(0, 0.5).setScrollFactor(0).setDepth(11).setShadow(0, 1, th.dark ? '#000' : '#fff', 3, false, true);
    }
    if (w.index < WORLDS.length - 1) {
      const nextOpen = isUnlocked(WORLDS[w.index + 1].first);
      const b = iconButton(this, W - 50, H - 50, nextOpen ? '›' : '', () => nextOpen && goTo(this, 'WorldMap', { world: w.index + 1 }), 68);
      b.setScrollFactor(0).setDepth(11);
      if (!nextOpen) b.add(this.add.image(0, -3, 'lock').setScale(0.38));
      this.add.text(W - 94, H - 50, t(`world_${WORLDS[w.index + 1].key}`), textStyle(18, th.inkSoft)).setOrigin(1, 0.5).setScrollFactor(0).setDepth(11).setShadow(0, 1, th.dark ? '#000' : '#fff', 3, false, true);
    }

    this.setupScroll(contentW, currentX, (d) => (dragged = d));
    this.cameras.main.fadeIn(250, 243, 239, 231);

    if (!worldSeen(w.index)) this.time.delayedCall(350, () => this.showIntro());
  }

  /** Presentación del mundo la primera vez que se entra. */
  private showIntro() {
    const w = WORLDS[this.worldIndex];
    const th = themeOf(w.index);
    markWorldSeen(w.index);
    const news = w.intros;
    // Hasta 3 novedades en una fila; con más, en dos filas.
    const perRow = 4;
    const rows = Math.ceil(news.length / perRow);
    const extra = rows > 1 ? 120 : 0;
    const { root, box, close } = openModal(this, 1000, (news.length ? 540 : 400) + extra);
    const top = (news.length ? -220 : -140) - extra / 2;
    const ribbon = this.add.graphics();
    ribbon.fillStyle(th.accentDark, 1);
    ribbon.fillRoundedRect(-200, top - 34 + 6, 400, 68, 34);
    ribbon.fillStyle(th.accent, 1);
    ribbon.fillRoundedRect(-200, top - 34, 400, 68, 34);
    box.add(ribbon);
    box.add(this.add.text(0, top, t('worldN', { n: w.index + 1 }).toUpperCase(), textStyle(30, TEXT.white)).setOrigin(0.5));
    box.add(this.add.text(0, top + 84, t(`world_${w.key}`), { ...textStyle(46), fontFamily: DISPLAY, fontStyle: 'normal' }).setOrigin(0.5));
    box.add(this.add.text(0, top + 140, t(`worldsub_${w.key}`), textStyle(24, TEXT.soft, false)).setOrigin(0.5));
    news.forEach((n, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, news.length - row * perRow);
      const x = ((i % perRow) - (inRow - 1) / 2) * 220;
      const y = top + 236 + row * 120;
      box.add(this.add.circle(x, y, 42, 0xffffff).setStrokeStyle(4, COLORS.gold));
      box.add(mechanicIcon(this, n.mechanic, x, y, 64));
      box.add(this.add.text(x, y + 52, t(`mech_${n.mechanic}`), { ...textStyle(18), wordWrap: { width: 200 } }).setOrigin(0.5, 0));
    });
    box.add(new Button(this, 0, (news.length ? 200 : 110) + extra / 2, t('play'), { width: 320, height: 104, size: 44, onClick: close }));
    fixScroll(root);
    audio.golden();
  }

  /** Desplazamiento lateral con el dedo (con inercia) o con la rueda del ratón. */
  private setupScroll(contentW: number, focusX: number, onDrag: (d: number) => void) {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, Math.max(W, contentW), H);
    cam.scrollX = Phaser.Math.Clamp(focusX - W / 2, 0, Math.max(0, contentW - W));
    let lastX = 0;
    let velocity = 0;
    let dragged = 0;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      lastX = p.x;
      dragged = 0;
      velocity = 0;
      onDrag(0);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown) return;
      const dx = p.x - lastX;
      lastX = p.x;
      dragged += Math.abs(dx);
      onDrag(dragged);
      velocity = dx;
      cam.scrollX -= dx;
    });
    this.input.on('wheel', (_p: unknown, _o: unknown, dx: number, dy: number) => {
      cam.scrollX += dx || dy;
    });
    this.events.on(Phaser.Scenes.Events.UPDATE, () => {
      if (this.input.activePointer.isDown || Math.abs(velocity) < 0.5) return;
      cam.scrollX -= velocity;
      velocity *= 0.92;
    });
  }
}

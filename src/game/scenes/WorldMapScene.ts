import Phaser from 'phaser';
import { WORLDS } from '../../levels/mundos';
import { audio } from '../audio';
import { Frog } from '../Frog';
import { t } from '../i18n';
import { currentHat, isDone, isUnlocked, markWorldSeen, starsBetween, starsOf, worldSeen } from '../storage';
import { drawStar } from '../textures';
import { COLORS, H, TEXT, W, textStyle } from '../theme';
import { Button, chip, fixScroll, goTo, iconButton, openModal } from '../ui';
import { ambient, hex, mechanicIcon, themeOf, worldBackground } from '../worlds';

const HEADER = 140;
const FOOTER = 150;
const STEP = 170;

/** Mapa de un mundo: un camino de 20 niveles que sube desde abajo. */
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
    const contentH = HEADER + 160 + (count - 1) * STEP + FOOTER + 140;
    audio.setWorld(w.index);

    worldBackground(this, w.index, contentH);
    ambient(this, w.index, -5);

    // Posición de cada nivel (el primero abajo).
    const pos = (k: number) => ({
      x: W / 2 + Math.sin(k * 0.95) * 190,
      y: contentH - FOOTER - 120 - k * STEP,
    });

    // Camino de puntitos entre niveles.
    const path = this.add.graphics();
    for (let k = 0; k < count - 1; k++) {
      const a = pos(k);
      const b = pos(k + 1);
      const doneSeg = isDone(w.first + k);
      const n = 7;
      for (let s = 1; s < n; s++) {
        const tt = s / n;
        const x = Phaser.Math.Linear(a.x, b.x, tt) + Math.sin(tt * Math.PI) * 26 * (k % 2 ? 1 : -1);
        const y = Phaser.Math.Linear(a.y, b.y, tt);
        path.fillStyle(doneSeg ? th.accentDark : th.dark ? 0x8b90c4 : 0xffffff, doneSeg ? 0.9 : 0.75);
        path.fillCircle(x, y, 7);
      }
    }

    let currentY = pos(0).y;
    let dragged = 0;
    for (let k = 0; k < count; k++) {
      const id = w.first + k;
      const { x, y } = pos(k);
      const unlocked = isUnlocked(id);
      const stars = starsOf(id);
      const last = k === count - 1;
      const r = last ? 70 : 56;
      const node = this.add.container(x, y);
      const g = this.add.graphics();
      const current = unlocked && stars === 0;
      if (current) currentY = y;

      if (last) {
        // Nivel final del mundo: estrella grande detrás.
        drawStar(g, 0, -6, r + 40, r * 0.7, unlocked ? COLORS.star : 0xd8d2c4);
      }
      const fill = !unlocked ? 0xcfcac0 : stars > 0 ? th.accent : 0xffffff;
      const edge = !unlocked ? 0xa8a398 : th.accentDark;
      g.fillStyle(edge, 1);
      g.fillCircle(0, 8, r);
      g.fillStyle(fill, 1);
      g.fillCircle(0, 0, r);
      g.fillStyle(0xffffff, 0.35);
      g.fillEllipse(-r * 0.3, -r * 0.4, r * 0.8, r * 0.4);
      if (current) {
        g.lineStyle(8, th.accent, 1);
        g.strokeCircle(0, 0, r - 4);
      }
      node.add(g);

      if (unlocked) {
        const label = this.add.text(0, -2, String(id), textStyle(last ? 52 : 44, stars > 0 ? TEXT.white : hex(th.accentDark))).setOrigin(0.5);
        if (stars > 0) label.setStroke(hex(th.accentDark), 8);
        node.add(label);
        const sg = this.add.graphics();
        for (let s = 0; s < 3; s++) drawStar(sg, (s - 1) * 36, r + 18 + (s === 1 ? 6 : 0), 17, 8, s < stars ? COLORS.star : COLORS.starOff);
        node.add(sg);
      } else {
        node.add(this.add.image(0, 0, 'lock').setScale(0.62));
      }

      // Novedad: dibujito de la mecánica que se presenta en este nivel.
      const intro = w.intros.find((i) => i.level === id);
      if (intro) {
        const badge = this.add.container(r * 0.85, -r * 0.8);
        badge.add(this.add.circle(0, 0, 30, 0xffffff).setStrokeStyle(4, COLORS.gold));
        badge.add(mechanicIcon(this, intro.mechanic, 0, 0, 46));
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
        // Rani espera junto al nivel que toca.
        const side = x > W / 2 ? -1 : 1;
        const frog = new Frog(this, x + side * (r + 70), y + 10).setScale(0.5);
        frog.setHat(currentHat());
        this.tweens.add({ targets: frog, y: y - 6, duration: 500, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
      }
    }

    // Cabecera fija.
    const band = this.add.graphics().setScrollFactor(0).setDepth(10);
    band.fillStyle(th.top, 0.97);
    band.fillRect(0, 0, W, HEADER);
    band.fillStyle(th.accent, 1);
    band.fillRect(0, HEADER - 6, W, 6);
    iconButton(this, 66, 70, '‹', () => goTo(this, 'Worlds')).setScrollFactor(0).setDepth(11);
    this.add.text(W / 2, 52, t('worldN', { n: w.index + 1 }).toUpperCase(), textStyle(22, th.inkSoft)).setOrigin(0.5).setScrollFactor(0).setDepth(11);
    this.add.text(W / 2, 90, t(`world_${w.key}`), textStyle(40, th.ink)).setOrigin(0.5).setScrollFactor(0).setDepth(11);
    chip(this, W - 150, 70, (g, x, y) => drawStar(g, x, y, 20, 9, COLORS.star), `${starsBetween(w.first, w.last)}/${count * 3}`)
      .setScrollFactor(0)
      .setDepth(11)
      .setScale(0.85);

    // Pie fijo: mundos vecinos.
    const foot = this.add.graphics().setScrollFactor(0).setDepth(10);
    foot.fillStyle(th.top, 0.92);
    foot.fillRoundedRect(20, H - 120, W - 40, 100, 50);
    if (w.index > 0) {
      iconButton(this, 90, H - 70, '‹', () => goTo(this, 'WorldMap', { world: w.index - 1 }), 76).setScrollFactor(0).setDepth(11);
      this.add.text(140, H - 70, t(`world_${WORLDS[w.index - 1].key}`), textStyle(22, th.inkSoft)).setOrigin(0, 0.5).setScrollFactor(0).setDepth(11);
    }
    if (w.index < WORLDS.length - 1) {
      const nextOpen = isUnlocked(WORLDS[w.index + 1].first);
      const b = iconButton(this, W - 90, H - 70, nextOpen ? '›' : '', () => nextOpen && goTo(this, 'WorldMap', { world: w.index + 1 }), 76);
      b.setScrollFactor(0).setDepth(11);
      if (!nextOpen) b.add(this.add.image(0, -3, 'lock').setScale(0.42));
      this.add.text(W - 140, H - 70, t(`world_${WORLDS[w.index + 1].key}`), textStyle(22, th.inkSoft)).setOrigin(1, 0.5).setScrollFactor(0).setDepth(11);
    }

    this.setupScroll(contentH, currentY, (d) => (dragged = d));
    this.cameras.main.fadeIn(250, 255, 250, 240);

    if (!worldSeen(w.index)) this.time.delayedCall(350, () => this.showIntro());
  }

  /** Presentación del mundo la primera vez que se entra. */
  private showIntro() {
    const w = WORLDS[this.worldIndex];
    const th = themeOf(w.index);
    markWorldSeen(w.index);
    const news = w.intros.filter((i) => !['desvio', 'alterno', 'dosranas', 'dorada'].includes(i.mechanic));
    // Hasta 3 novedades en una fila; con más, en dos filas.
    const perRow = news.length > 3 ? 2 : 3;
    const rows = Math.ceil(news.length / perRow);
    const extra = rows > 1 ? 190 : 0;
    const { root, box, close } = openModal(this, 600, (news.length ? 640 : 480) + extra);
    const top = (news.length ? -250 : -170) - extra / 2;
    const ribbon = this.add.graphics();
    ribbon.fillStyle(th.accentDark, 1);
    ribbon.fillRoundedRect(-200, top - 34 + 6, 400, 68, 34);
    ribbon.fillStyle(th.accent, 1);
    ribbon.fillRoundedRect(-200, top - 34, 400, 68, 34);
    box.add(ribbon);
    box.add(this.add.text(0, top, t('worldN', { n: w.index + 1 }).toUpperCase(), textStyle(30, TEXT.white)).setOrigin(0.5));
    box.add(this.add.text(0, top + 90, t(`world_${w.key}`), textStyle(52)).setOrigin(0.5));
    box.add(this.add.text(0, top + 150, t(`worldsub_${w.key}`), textStyle(28, TEXT.soft, false)).setOrigin(0.5));
    news.forEach((n, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, news.length - row * perRow);
      const x = ((i % perRow) - (inRow - 1) / 2) * (perRow === 2 ? 240 : 180);
      const y = top + 270 + row * 190;
      box.add(this.add.circle(x, y, 56, 0xffffff).setStrokeStyle(5, COLORS.gold));
      box.add(mechanicIcon(this, n.mechanic, x, y, 84));
      box.add(this.add.text(x, y + 78, t(`mech_${n.mechanic}`), textStyle(24)).setOrigin(0.5));
    });
    box.add(new Button(this, 0, (news.length ? 240 : 140) + extra / 2, t('play'), { width: 320, height: 104, size: 44, onClick: close }));
    fixScroll(root);
    audio.golden();
  }

  /** Desplazamiento con el dedo (con inercia) o con la rueda del ratón. */
  private setupScroll(contentH: number, focusY: number, onDrag: (d: number) => void) {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, W, Math.max(H, contentH));
    cam.scrollY = Phaser.Math.Clamp(focusY - H / 2, 0, Math.max(0, contentH - H));
    let lastY = 0;
    let velocity = 0;
    let dragged = 0;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      lastY = p.y;
      dragged = 0;
      velocity = 0;
      onDrag(0);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown) return;
      const dy = p.y - lastY;
      lastY = p.y;
      dragged += Math.abs(dy);
      onDrag(dragged);
      velocity = dy;
      cam.scrollY -= dy;
    });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => {
      cam.scrollY += dy;
    });
    this.events.on(Phaser.Scenes.Events.UPDATE, () => {
      if (this.input.activePointer.isDown || Math.abs(velocity) < 0.5) return;
      cam.scrollY -= velocity;
      velocity *= 0.92;
    });
  }
}

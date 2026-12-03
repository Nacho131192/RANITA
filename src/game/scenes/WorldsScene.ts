import Phaser from 'phaser';
import { WORLDS, type World } from '../../levels/mundos';
import { audio } from '../audio';
import { t } from '../i18n';
import { isDone, isUnlocked, nextLevel, starsBetween, totalStars } from '../storage';
import { drawStar } from '../textures';
import { COLORS, DISPLAY, H, TEXT, W, textStyle } from '../theme';
import { chip, goTo, iconButton } from '../ui';
import { ambient, themeOf, worldBackground } from '../worlds';

const CW = 222;
const CH = 470;

/** Los cinco restaurantes, en fila. */
export class WorldsScene extends Phaser.Scene {
  constructor() {
    super('Worlds');
  }

  create() {
    const current = Math.max(0, WORLDS.findIndex((w) => nextLevel(WORLDS[WORLDS.length - 1].last) <= w.last));
    worldBackground(this, current);
    ambient(this, current);
    const th = themeOf(current);

    iconButton(this, 50, 50, '‹', () => goTo(this, 'Menu'), 72);
    this.add.text(W / 2, 50, t('worlds'), { ...textStyle(40, th.ink), fontFamily: DISPLAY, fontStyle: 'normal' }).setOrigin(0.5);
    chip(this, W - 150, 50, (g, x, y) => drawStar(g, x, y, 22, 10, COLORS.star), `${totalStars()}`);

    const gap = 20;
    const total = WORLDS.length * CW + (WORLDS.length - 1) * gap;
    WORLDS.forEach((w, i) => this.card(w, (W - total) / 2 + CW / 2 + i * (CW + gap), H / 2 + 40, i));
    this.cameras.main.fadeIn(250, 243, 239, 231);
  }

  private card(w: World, x: number, y: number, i: number) {
    const th = themeOf(w.index);
    const unlocked = isUnlocked(w.first);
    const done = isDone(w.last);
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.12);
    g.fillRoundedRect(-CW / 2 + 4, -CH / 2 + 10, CW, CH, 22);
    g.fillStyle(0xfffaf4, 1);
    g.fillRoundedRect(-CW / 2, -CH / 2, CW, CH, 22);
    g.lineStyle(3, 0x5a3f37, 1);
    g.strokeRoundedRect(-CW / 2, -CH / 2, CW, CH, 22);
    // Cabecera del color del restaurante, como una cortina noren.
    g.fillStyle(th.accent, 1);
    g.fillRoundedRect(-CW / 2, -CH / 2, CW, 170, { tl: 22, tr: 22, bl: 0, br: 0 });
    g.lineStyle(3, 0x5a3f37, 1);
    g.lineBetween(-CW / 2, -CH / 2 + 170, CW / 2, -CH / 2 + 170);
    g.lineBetween(0, -CH / 2 + 30, 0, -CH / 2 + 170);
    c.add(g);
    const emblem = this.add.graphics();
    this.drawEmblem(emblem, w.index, 0, -CH / 2 + 92);
    c.add(emblem);

    c.add(this.add.text(0, -CH / 2 + 200, t('worldN', { n: i + 1 }).toUpperCase(), textStyle(14, TEXT.soft)).setOrigin(0.5).setLetterSpacing(2));
    c.add(this.add.text(0, -CH / 2 + 238, t(`world_${w.key}`), { ...textStyle(24, TEXT.dark), wordWrap: { width: CW - 24 }, fontFamily: DISPLAY, fontStyle: 'normal' }).setOrigin(0.5, 0.5));
    c.add(this.add.text(0, -CH / 2 + 290, t(`worldsub_${w.key}`), { ...textStyle(16, TEXT.soft, false), wordWrap: { width: CW - 30 } }).setOrigin(0.5, 0));

    if (unlocked) {
      const stars = starsBetween(w.first, w.last);
      const max = (w.last - w.first + 1) * 3;
      const bar = this.add.graphics();
      bar.fillStyle(0xf3e6d8, 1);
      bar.fillRoundedRect(-CW / 2 + 20, CH / 2 - 70, CW - 40, 16, 8);
      bar.fillStyle(COLORS.star, 1);
      if (stars > 0) bar.fillRoundedRect(-CW / 2 + 20, CH / 2 - 70, Math.max(16, ((CW - 40) * stars) / max), 16, 8);
      bar.lineStyle(2.5, 0x5a3f37, 1);
      bar.strokeRoundedRect(-CW / 2 + 20, CH / 2 - 70, CW - 40, 16, 8);
      c.add(bar);
      c.add(this.add.image(-30, CH / 2 - 32, 'star-on').setScale(30 / 128));
      c.add(this.add.text(-12, CH / 2 - 32, `${stars}/${max}`, textStyle(18)).setOrigin(0, 0.5));
    } else {
      const veil = this.add.graphics();
      // Velo de nata: se ve el restaurante, pero apagado.
      veil.fillStyle(0xfff4e8, 0.55);
      veil.fillRoundedRect(-CW / 2, -CH / 2, CW, CH, 22);
      veil.lineStyle(3, 0x5a3f37, 1);
      veil.strokeRoundedRect(-CW / 2, -CH / 2, CW, CH, 22);
      c.add(veil);
      c.add(this.add.image(0, CH / 2 - 92, 'lock').setScale(0.6));
      c.add(this.add.text(0, CH / 2 - 40, t('worldLocked'), { ...textStyle(15, TEXT.soft), wordWrap: { width: CW - 30 } }).setOrigin(0.5));
    }
    if (done) {
      const ok = this.add.graphics();
      ok.fillStyle(COLORS.greenDark, 1);
      ok.fillCircle(CW / 2 - 26, -CH / 2 + 26, 20);
      ok.lineStyle(5, 0xffffff, 1);
      ok.beginPath();
      ok.moveTo(CW / 2 - 35, -CH / 2 + 26);
      ok.lineTo(CW / 2 - 28, -CH / 2 + 33);
      ok.lineTo(CW / 2 - 16, -CH / 2 + 19);
      ok.strokePath();
      c.add(ok);
    }

    c.setSize(CW, CH).setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => this.tweens.add({ targets: c, scale: 0.96, duration: 60 }));
    c.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 80 }));
    c.on('pointerup', () => {
      this.tweens.add({ targets: c, scale: 1, duration: 100 });
      if (!unlocked) {
        audio.yuck();
        this.tweens.add({ targets: c, x: x + 8, duration: 50, yoyo: true, repeat: 3 });
        return;
      }
      audio.click();
      goTo(this, 'WorldMap', { world: w.index });
    });
    c.setAlpha(0).setY(y + 60);
    this.tweens.add({ targets: c, alpha: 1, y, duration: 320, delay: i * 70, ease: 'Back.easeOut' });
  }

  /** Dibujo que representa cada restaurante. */
  private drawEmblem(g: Phaser.GameObjects.Graphics, i: number, x: number, y: number) {
    g.lineStyle(3, 0x5a3f37, 1);
    switch (i) {
      case 0: // pescado del mercado
        g.fillStyle(0xfffdf6, 1);
        g.fillEllipse(x - 6, y, 92, 44);
        g.strokeEllipse(x - 6, y, 92, 44);
        g.fillTriangle(x + 36, y, x + 60, y - 22, x + 60, y + 22);
        g.strokeTriangle(x + 36, y, x + 60, y - 22, x + 60, y + 22);
        g.fillStyle(0x5a3f37, 1);
        g.fillCircle(x - 34, y - 4, 4);
        g.lineBetween(x - 22, y - 14, x - 18, y + 14);
        break;
      case 1: // farolillo
        g.fillStyle(0xfff1dc, 1);
        g.fillEllipse(x, y, 64, 82);
        g.strokeEllipse(x, y, 64, 82);
        g.fillStyle(0x5a3f37, 1);
        g.fillRect(x - 16, y - 48, 32, 8);
        g.fillRect(x - 16, y + 40, 32, 8);
        g.lineBetween(x - 30, y - 16, x + 30, y - 16);
        g.lineBetween(x - 32, y + 2, x + 32, y + 2);
        g.lineBetween(x - 30, y + 20, x + 30, y + 20);
        break;
      case 2: // taza de té y hoja de arce
        g.fillStyle(0xfffdf6, 1);
        g.fillRoundedRect(x - 34, y - 14, 68, 46, { tl: 4, tr: 4, bl: 22, br: 22 });
        g.strokeRoundedRect(x - 34, y - 14, 68, 46, { tl: 4, tr: 4, bl: 22, br: 22 });
        g.fillStyle(0x8fbf4a, 1);
        g.fillRect(x - 28, y - 10, 56, 8);
        g.fillStyle(0xf2b23a, 1);
        g.fillTriangle(x + 18, y - 44, x + 36, y - 20, x + 6, y - 22);
        break;
      case 3: // luna y farolillo rojo
        g.fillStyle(0xf6ecd2, 1);
        g.fillCircle(x - 18, y - 10, 30);
        g.fillStyle(0x4a4f8f, 1);
        g.fillCircle(x - 4, y - 18, 26);
        g.fillStyle(0xe0452f, 1);
        g.fillEllipse(x + 30, y + 18, 34, 44);
        g.strokeEllipse(x + 30, y + 18, 34, 44);
        break;
      case 4: // onsen: agua con vapor
        g.fillStyle(0xbfe3ef, 1);
        g.fillEllipse(x, y + 22, 96, 30);
        g.strokeEllipse(x, y + 22, 96, 30);
        g.lineStyle(5, 0xfffdf6, 1);
        for (const dx of [-20, 0, 20]) {
          g.beginPath();
          g.moveTo(x + dx, y + 6);
          g.lineTo(x + dx - 6, y - 10);
          g.lineTo(x + dx + 4, y - 26);
          g.lineTo(x + dx - 4, y - 42);
          g.strokePath();
        }
        break;
    }
  }
}

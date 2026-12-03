import Phaser from 'phaser';
import { WORLDS, type World } from '../../levels/mundos';
import { audio } from '../audio';
import { t } from '../i18n';
import { isDone, isUnlocked, nextLevel, starsBetween, totalStars } from '../storage';
import { drawStar } from '../textures';
import { COLORS, TEXT, W, textStyle } from '../theme';
import { chip, goTo, iconButton } from '../ui';
import { ambient, themeOf, worldBackground } from '../worlds';

export class WorldsScene extends Phaser.Scene {
  constructor() {
    super('Worlds');
  }

  create() {
    const current = WORLDS.findIndex((w) => nextLevel(WORLDS[WORLDS.length - 1].last) <= w.last);
    worldBackground(this, Math.max(0, current));
    ambient(this, Math.max(0, current));

    iconButton(this, 66, 66, '‹', () => goTo(this, 'Menu'));
    const th = themeOf(Math.max(0, current));
    this.add.text(W / 2, 66, t('worlds'), textStyle(54, th.ink)).setOrigin(0.5);
    chip(this, W - 170, 66, (g, x, y) => drawStar(g, x, y, 22, 10, COLORS.star), `${totalStars()}`);

    WORLDS.forEach((w, i) => this.card(w, 250 + i * 212, i));
    this.cameras.main.fadeIn(250, 255, 250, 240);
  }

  private card(w: World, y: number, i: number) {
    const th = themeOf(w.index);
    const unlocked = isUnlocked(w.first);
    const done = isDone(w.last);
    const cw = 650;
    const ch = 190;
    const c = this.add.container(W / 2, y);
    const g = this.add.graphics();
    g.fillStyle(th.accentDark, 1);
    g.fillRoundedRect(-cw / 2, -ch / 2 + 8, cw, ch, 36);
    g.fillStyle(th.bottom, 1);
    g.fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 36);
    g.fillStyle(th.top, 1);
    g.fillRoundedRect(-cw / 2, -ch / 2, cw, ch * 0.55, { tl: 36, tr: 36, bl: 0, br: 0 });
    g.fillStyle(0xffffff, th.dark ? 0.08 : 0.35);
    g.fillRoundedRect(-cw / 2 + 16, -ch / 2 + 12, cw - 32, 30, 15);
    c.add(g);

    // Emblema del mundo.
    const emblem = this.add.graphics();
    emblem.fillStyle(0xffffff, th.dark ? 0.15 : 0.7);
    emblem.fillCircle(-cw / 2 + 100, 0, 70);
    this.drawEmblem(emblem, w.index, -cw / 2 + 100, 0);
    c.add(emblem);

    const ink = th.ink;
    c.add(this.add.text(-cw / 2 + 196, -58, t('worldN', { n: i + 1 }).toUpperCase(), textStyle(22, th.inkSoft)).setOrigin(0, 0.5));
    c.add(this.add.text(-cw / 2 + 196, -22, t(`world_${w.key}`), textStyle(38, ink)).setOrigin(0, 0.5));
    c.add(this.add.text(-cw / 2 + 196, 18, t(`worldsub_${w.key}`), textStyle(22, th.inkSoft, false)).setOrigin(0, 0.5));

    // Barra de progreso con estrellas.
    const stars = starsBetween(w.first, w.last);
    const max = (w.last - w.first + 1) * 3;
    const bar = this.add.graphics();
    const bx = -cw / 2 + 196;
    const bw = 300;
    c.add(bar);
    if (!unlocked) {
      // Bloqueado: en vez de la barra, el aviso con un candado.
      const veil = this.add.graphics();
      veil.fillStyle(0x6b6b60, 0.45);
      veil.fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 36);
      c.add(veil);
      c.add(this.add.image(bx + 18, 60, 'lock').setScale(0.42));
      c.add(this.add.text(bx + 46, 60, t('worldLocked'), textStyle(20, TEXT.white)).setOrigin(0, 0.5).setShadow(0, 1, '#000000', 3, false, true));
      this.makeTappable(c, w.index, false, i);
      return;
    }
    bar.fillStyle(th.dark ? 0x0b0e24 : 0xffffff, 0.5);
    bar.fillRoundedRect(bx, 48, bw, 24, 12);
    bar.fillStyle(COLORS.star, 1);
    if (stars > 0) bar.fillRoundedRect(bx, 48, Math.max(24, (bw * stars) / max), 24, 12);
    drawStar(bar, bx + bw + 28, 60, 18, 8, COLORS.star);
    c.add(this.add.text(bx + bw + 52, 60, `${stars}/${max}`, textStyle(24, ink)).setOrigin(0, 0.5));

    if (done) {
      const ribbon = this.add.graphics();
      ribbon.fillStyle(COLORS.frog, 1);
      ribbon.fillCircle(cw / 2 - 40, -ch / 2 + 30, 28);
      ribbon.lineStyle(7, 0xffffff, 1);
      ribbon.beginPath();
      ribbon.moveTo(cw / 2 - 52, -ch / 2 + 30);
      ribbon.lineTo(cw / 2 - 42, -ch / 2 + 40);
      ribbon.lineTo(cw / 2 - 26, -ch / 2 + 20);
      ribbon.strokePath();
      c.add(ribbon);
    }

    this.makeTappable(c, w.index, true, i);
  }

  private makeTappable(c: Phaser.GameObjects.Container, index: number, unlocked: boolean, i: number) {
    c.setSize(650, 190).setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => this.tweens.add({ targets: c, scale: 0.96, duration: 60 }));
    c.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, duration: 80 }));
    c.on('pointerup', () => {
      this.tweens.add({ targets: c, scale: 1, duration: 100 });
      if (!unlocked) {
        audio.yuck();
        this.tweens.add({ targets: c, x: W / 2 + 10, duration: 50, yoyo: true, repeat: 3 });
        return;
      }
      audio.click();
      goTo(this, 'WorldMap', { world: index });
    });
    c.setAlpha(0).setX(W / 2 + 80);
    this.tweens.add({ targets: c, alpha: 1, x: W / 2, duration: 320, delay: i * 70, ease: 'Back.easeOut' });
  }

  /** Dibujo que representa cada mundo. */
  private drawEmblem(g: Phaser.GameObjects.Graphics, i: number, x: number, y: number) {
    switch (i) {
      case 0: // nenúfar con flor
        g.fillStyle(0x5fae55, 1);
        g.slice(x, y + 6, 50, Phaser.Math.DegToRad(-20), Phaser.Math.DegToRad(320), false);
        g.fillPath();
        g.fillStyle(0x86cf72, 1);
        g.slice(x, y + 2, 45, Phaser.Math.DegToRad(-20), Phaser.Math.DegToRad(320), false);
        g.fillPath();
        g.fillStyle(0xff9fb0, 1);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          g.fillCircle(x + Math.cos(a) * 14, y - 4 + Math.sin(a) * 14, 11);
        }
        g.fillStyle(0xffe066, 1);
        g.fillCircle(x, y - 4, 9);
        break;
      case 1: // zanahoria
        g.fillStyle(0xff8a3d, 1);
        g.fillTriangle(x - 24, y - 12, x + 24, y - 12, x, y + 52);
        g.fillStyle(0xd96a2a, 1);
        for (const yy of [4, 18, 32]) g.fillRect(x - 10, y + yy, 12, 4);
        g.fillStyle(0x5fae55, 1);
        g.fillEllipse(x - 14, y - 30, 18, 40);
        g.fillEllipse(x + 14, y - 30, 18, 40);
        g.fillEllipse(x, y - 36, 18, 46);
        break;
      case 2: // seta
        g.fillStyle(0xf5e6c8, 1);
        g.fillRoundedRect(x - 16, y, 32, 46, 12);
        g.fillStyle(0xe8484f, 1);
        g.fillEllipse(x, y - 4, 104, 66);
        g.fillStyle(0xffffff, 1);
        for (const [dx, dy, r] of [[-26, -14, 9], [6, -24, 11], [30, -6, 7]]) g.fillCircle(x + dx, y + dy, r);
        break;
      case 3: // luna y luciérnaga
        g.fillStyle(0xfff6d8, 1);
        g.fillCircle(x, y, 40);
        g.fillStyle(0x2a3266, 1);
        g.fillCircle(x + 18, y - 12, 34);
        g.fillStyle(0xffe680, 0.35);
        g.fillCircle(x + 30, y + 30, 16);
        g.fillStyle(0xfff6b0, 1);
        g.fillCircle(x + 30, y + 30, 6);
        break;
      case 4: // abeto nevado
        g.fillStyle(0x4f8a86, 1);
        g.fillTriangle(x - 44, y + 30, x + 44, y + 30, x, y - 30);
        g.fillTriangle(x - 34, y, x + 34, y, x, y - 52);
        g.fillStyle(0xffffff, 1);
        g.fillTriangle(x - 14, y - 30, x + 14, y - 30, x, y - 52);
        g.fillEllipse(x - 20, y + 30, 30, 10);
        g.fillEllipse(x + 22, y + 2, 26, 8);
        g.fillStyle(0x8a6a4a, 1);
        g.fillRect(x - 6, y + 30, 12, 16);
        break;
    }
  }
}

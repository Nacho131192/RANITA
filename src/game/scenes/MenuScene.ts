import Phaser from 'phaser';
import { TOTAL_LEVELS, worldOf } from '../../levels/mundos';
import { audio } from '../audio';
import { newHats } from '../collection';
import { Frog } from '../Frog';
import { drawHat } from '../hats';
import { t } from '../i18n';
import { currentHat, dailyCount, dailyDoneToday, nextLevel, resetProgress, setSetting, settings, totalStars, worldSeen } from '../storage';
import { drawStar, ING_SIZE } from '../textures';
import { COLORS, TEXT, W, textStyle } from '../theme';
import { Button, chip, goTo, iconButton, openModal, secondaryButton, Tile } from '../ui';
import { ambient, hex, themeOf, worldBackground } from '../worlds';

/** Colores de las letras del título. */
const LOGO_COLORS = [0xff8a65, 0xffc83d, 0x7fcf6a, 0x5fc2bd, 0xff9fb0, 0x8fa4ff];

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const next = nextLevel(TOTAL_LEVELS);
    const world = worldOf(next);
    const th = themeOf(world.index);
    worldBackground(this, world.index);
    ambient(this, world.index);
    audio.setWorld(world.index);

    // Barra superior: estrellas, retos del día y ajustes.
    chip(this, 66, 66, (g, x, y) => drawStar(g, x, y, 22, 10, COLORS.star), `${totalStars()}`);
    chip(this, 236, 66, (g, x, y) => this.drawCalendar(g, x, y, 0.42), `${dailyCount()}`);
    const gear = iconButton(this, W - 66, 66, '', () => this.openSettings());
    gear.add(this.add.image(0, -3, 'gear').setScale(0.55));
    this.tweens.add({ targets: gear.list[gear.list.length - 1], angle: 360, duration: 12000, repeat: -1 });

    this.drawLogo(th.dark);

    // Rani en su nenúfar, con su sombrero.
    const pad = this.add.image(W / 2, 700, 'lilypad').setScale(2.5, 1.05);
    this.tweens.add({ targets: pad, y: 708, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const frog = new Frog(this, W / 2, 610).setScale(1.8);
    frog.setHat(currentHat());
    this.tweens.add({ targets: frog, y: 618, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => frog.lookAt(p.x, p.y));
    frog.setSize(300, 260).setInteractive({ useHandCursor: true });
    frog.on('pointerdown', () => {
      audio.unlock();
      audio.croak();
      frog.celebrate();
      this.time.delayedCall(800, () => frog.setMood('idle'));
    });
    this.flyAround(frog);

    // Botón principal: directo al siguiente nivel.
    const play = new Button(this, W / 2, 890, t('play'), {
      width: 440,
      height: 132,
      size: 60,
      onClick: () => {
        if (!worldSeen(world.index)) goTo(this, 'WorldMap', { world: world.index });
        else goTo(this, 'Game', { levelId: next });
      },
    });
    play.pulse();
    this.add
      .text(W / 2, 982, `${t('playLevel', { n: next })} · ${t(`world_${world.key}`)}`, textStyle(28, th.ink))
      .setOrigin(0.5)
      .setShadow(0, 2, th.dark ? '#000000' : '#ffffff', 4, false, true);

    // Baldosas: mundos, reto del día y armario.
    const y = 1140;
    new Tile(this, W / 2 - 215, y, t('worlds'), (c) => this.drawWorldsIcon(c), () => goTo(this, 'Worlds'));
    const daily = new Tile(this, W / 2, y, t('daily'), (c) => {
      const g = this.add.graphics();
      this.drawCalendar(g, 0, 0, 1);
      c.add(g);
    }, () => goTo(this, 'Game', { daily: true }));
    if (!dailyDoneToday()) daily.setBadge(t('dailyNew'));
    const wardrobe = new Tile(this, W / 2 + 215, y, t('wardrobe'), (c) => {
      const g = this.add.graphics().setScale(0.85);
      drawHat(g, 'paja');
      g.setY(30);
      c.add(g);
    }, () => goTo(this, 'Wardrobe'));
    const fresh = newHats().length;
    if (fresh) wardrobe.setBadge(String(fresh));

    this.cameras.main.fadeIn(250, 255, 250, 240);
  }

  /** Título con letras de colores que botan una detrás de otra. */
  private drawLogo(dark: boolean) {
    const word = t('title');
    const size = 108;
    const letters = word.split('').map((ch, i) =>
      this.add
        .text(0, 250, ch, { ...textStyle(size, hex(LOGO_COLORS[i % LOGO_COLORS.length])), stroke: '#ffffff', strokeThickness: 16 })
        .setOrigin(0.5)
        .setShadow(0, 8, dark ? '#0b0e24' : '#3d3a35', 0, true, false),
    );
    const total = letters.reduce((a, l) => a + l.width - 14, 0);
    let x = W / 2 - total / 2;
    letters.forEach((l, i) => {
      l.setX(x + (l.width - 14) / 2);
      x += l.width - 14;
      l.setAngle(i % 2 ? 4 : -4);
      this.tweens.add({ targets: l, y: 232, duration: 600, yoyo: true, repeat: -1, delay: i * 90, ease: 'Sine.easeInOut' });
    });
    const sub = this.add.text(W / 2, 350, t('subtitle'), textStyle(32, dark ? '#fff6dc' : TEXT.soft)).setOrigin(0.5);
    sub.setShadow(0, 2, dark ? '#000000' : '#ffffff', 4, false, true);
  }

  /** Una mosquita revolotea alrededor de Rani y, de vez en cuando, se la zampa. */
  private flyAround(frog: Frog) {
    const fly = this.add.image(0, 0, 'ing-mosca').setScale(34 / ING_SIZE).setDepth(5);
    const state = { a: 0 };
    const cx = W / 2;
    const cy = 520;
    this.tweens.add({
      targets: state,
      a: Math.PI * 2,
      duration: 5200,
      repeat: -1,
      onUpdate: () => {
        fly.setPosition(cx + Math.cos(state.a) * 190, cy + Math.sin(state.a * 2) * 50);
        fly.setFlipX(Math.sin(state.a) > 0);
        frog.lookAt(fly.x, fly.y);
      },
    });
    this.time.addEvent({
      delay: 7000,
      loop: true,
      callback: () => {
        if (!fly.visible) return;
        frog.lick(fly.x, fly.y, 520, () => {
          fly.setVisible(false);
          frog.gulp(false);
          audio.chomp(0);
          this.time.delayedCall(2500, () => fly.setVisible(true));
        });
      },
    });
  }

  private drawCalendar(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number) {
    g.fillStyle(0xd8cdb2, 1);
    g.fillRoundedRect(x - 44 * s, y - 36 * s, 88 * s, 84 * s, 14 * s);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(x - 44 * s, y - 40 * s, 88 * s, 82 * s, 14 * s);
    g.fillStyle(COLORS.primary, 1);
    g.fillRoundedRect(x - 44 * s, y - 40 * s, 88 * s, 26 * s, { tl: 14 * s, tr: 14 * s, bl: 0, br: 0 });
    g.fillStyle(COLORS.primaryDark, 1);
    g.fillCircle(x - 22 * s, y - 40 * s, 6 * s);
    g.fillCircle(x + 22 * s, y - 40 * s, 6 * s);
    g.fillStyle(0xe0d8c8, 1);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.fillRoundedRect(x - 34 * s + c * 18 * s, y - 6 * s + r * 15 * s, 12 * s, 10 * s, 3 * s);
    if (s > 0.6) {
      g.fillStyle(COLORS.star, 1);
      drawStar(g, x + 16 * s, y + 18 * s, 16 * s, 7 * s, COLORS.star);
    }
  }

  private drawWorldsIcon(c: Phaser.GameObjects.Container) {
    const g = this.add.graphics();
    const colors = [0x7fcf6a, 0xff9a52, 0xe8706a, 0x2a3266, 0x6fb2e6];
    // Camino de puntos y cinco islitas.
    g.lineStyle(5, 0xd8cdb2, 1);
    const pts = [[-50, 34], [-20, 12], [14, 26], [40, 0], [18, -30]];
    for (let i = 0; i < pts.length - 1; i++) g.lineBetween(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    pts.forEach(([x, y], i) => {
      g.fillStyle(colors[i], 1);
      g.fillCircle(x, y, i === 4 ? 18 : 13);
      g.fillStyle(0xffffff, 0.45);
      g.fillCircle(x - 4, y - 4, 4);
    });
    c.add(g);
  }

  private openSettings() {
    const { box, close } = openModal(this, 600, 820);
    box.add(this.add.text(0, -350, t('settings'), textStyle(52)).setOrigin(0.5));
    const toggles: { key: 'sound' | 'music' | 'vibration'; label: string }[] = [
      { key: 'sound', label: t('sound') },
      { key: 'music', label: t('music') },
      { key: 'vibration', label: t('vibration') },
    ];
    toggles.forEach((tg, i) => {
      const y = -230 + i * 110;
      box.add(this.add.text(-230, y, tg.label, textStyle(34)).setOrigin(0, 0.5));
      const sw = this.add.container(170, y);
      const track = this.add.graphics();
      const knob = this.add.circle(0, 0, 26, 0xffffff).setStrokeStyle(4, 0xe0d8c8);
      sw.add([track, knob]);
      const draw = (animate: boolean) => {
        const on = settings()[tg.key];
        track.clear();
        track.fillStyle(on ? COLORS.frog : COLORS.starOff, 1);
        track.fillRoundedRect(-50, -30, 100, 60, 30);
        const x = on ? 20 : -20;
        if (animate) this.tweens.add({ targets: knob, x, duration: 160, ease: 'Back.easeOut' });
        else knob.setX(x);
      };
      draw(false);
      sw.setSize(120, 70).setInteractive({ useHandCursor: true });
      sw.on('pointerup', () => {
        setSetting(tg.key, !settings()[tg.key]);
        if (tg.key === 'music') audio.updateMusic();
        audio.click();
        draw(true);
      });
      box.add(sw);
    });
    box.add(
      secondaryButton(this, 0, 110, t('language'), () => {
        setSetting('lang', settings().lang === 'es' ? 'en' : 'es');
        this.scene.restart();
      }, 300),
    );
    const reset = secondaryButton(this, 0, 220, t('reset'), () => {
      const confirm = openModal(this, 540, 380);
      confirm.box.add(this.add.text(0, -90, t('resetConfirm'), { ...textStyle(34), wordWrap: { width: 460 } }).setOrigin(0.5));
      confirm.box.add(
        new Button(this, -120, 80, t('yes'), {
          width: 220,
          height: 96,
          size: 32,
          color: COLORS.danger,
          edge: 0xb8321f,
          onClick: () => {
            resetProgress();
            this.scene.restart();
          },
        }),
      );
      confirm.box.add(secondaryButton(this, 130, 80, t('no'), () => confirm.close(), 200));
    }, 300);
    reset.label.setColor(TEXT.danger);
    box.add(reset);
    box.add(new Button(this, 0, 330, t('close'), { width: 300, height: 96, size: 38, onClick: close }));
    box.add(this.add.text(0, 395, t('credits'), textStyle(20, TEXT.soft, false)).setOrigin(0.5));
  }
}

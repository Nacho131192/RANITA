import Phaser from 'phaser';
import { TOTAL_LEVELS, worldOf } from '../../levels/mundos';
import { audio } from '../audio';
import { newHats } from '../collection';
import { Frog } from '../Frog';
import { drawHat } from '../hats';
import { t } from '../i18n';
import { CALENDAR, LEAF_COST, MAX_LEAVES, checkStreak } from '../../logic/economy';
import { dateKey } from '../../logic/daily';
import {
  buyLeaf,
  claimToday,
  currentHat,
  dailyDoneToday,
  drops,
  nextLevel,
  resetProgress,
  setSetting,
  settings,
  streak,
  totalStars,
  worldSeen,
} from '../storage';
import { drawStar, ING_SIZE } from '../textures';
import { COLORS, TEXT, W, textStyle } from '../theme';
import { Button, chip, goTo, iconButton, openModal, secondaryButton, Tile } from '../ui';
import { ambient, hex, themeOf, worldBackground } from '../worlds';

/** Colores de las letras del título. */
const LOGO_COLORS = [0xff8a65, 0xffc83d, 0x7fcf6a, 0x5fc2bd, 0xff9fb0, 0x8fa4ff];

export class MenuScene extends Phaser.Scene {
  private dropsChip!: Phaser.GameObjects.Container;
  private streakChip!: Phaser.GameObjects.Container;

  constructor() {
    super('Menu');
  }

  /** Pastilla con una imagen y un número; se puede tocar. */
  private iconChip(x: number, key: string, text: string, onTap: () => void) {
    const c = chip(this, x, 66, () => undefined, text);
    c.add(this.add.image(-2, 0, key).setScale(0.48));
    c.setSize(150, 64).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => {
      audio.click();
      onTap();
    });
    return c;
  }

  private setChip(c: Phaser.GameObjects.Container, text: string) {
    (c.list[2] as Phaser.GameObjects.Text).setText(text);
    this.tweens.add({ targets: c, scale: { from: 1.25, to: 1 }, duration: 300, ease: 'Back.easeOut' });
  }

  // ---------------------------------------------------------------- Regalo diario y racha

  /** Ventana del regalo diario: calendario de 7 días, racha y hojas de descanso. */
  private openGift() {
    const s = streak();
    const today = dateKey();
    const check = checkStreak(s, today);
    const claimed = check.kind === 'claimed';
    // Casillas ya recogidas en la semana actual y la que toca hoy.
    const base = claimed ? s.count - 1 : check.kind === 'continue' || check.kind === 'saved' ? s.count : 0;
    const todayIdx = base % CALENDAR.length;
    const shownCount = claimed ? s.count : base;

    const { box, close } = openModal(this, 640, 980);
    box.add(this.add.text(0, -430, t('giftTitle'), textStyle(50)).setOrigin(0.5));
    const flame = this.add.image(-120, -362, 'flame').setScale(0.6);
    const streakText = this.add.text(-84, -362, shownCount === 1 ? t('streakOne') : t('streakDays', { n: shownCount }), textStyle(32, '#d9603a')).setOrigin(0, 0.5);
    box.add([flame, streakText]);
    this.tweens.add({ targets: flame, scaleY: 0.68, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    let msg = '';
    if (check.kind === 'saved') msg = t('streakSaved');
    if (check.kind === 'lost' && check.previous > 1) msg = t('streakLost', { n: s.best });
    if (msg) box.add(this.add.text(0, -308, msg, { ...textStyle(22, TEXT.soft), wordWrap: { width: 560 } }).setOrigin(0.5));

    // Calendario: 4 arriba y 3 abajo (el 7.º, más grande).
    const cells: Phaser.GameObjects.Container[] = [];
    CALENDAR.forEach((amount, i) => {
      const big = i === 6;
      const row = i < 4 ? 0 : 1;
      const x = row === 0 ? (i - 1.5) * 136 : [-185, -49, 136][i - 4];
      const y = row === 0 ? -190 : -40;
      const w = big ? 220 : 122;
      const h = 132;
      const c = this.add.container(x, y);
      const done = i < todayIdx || (claimed && i === todayIdx);
      const isToday = i === todayIdx;
      const g = this.add.graphics();
      g.fillStyle(big ? 0xd9a838 : 0xe0d8c8, 1);
      g.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 22);
      g.fillStyle(big ? 0xfff0b8 : done ? 0xeaf6e2 : 0xffffff, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
      if (isToday && !claimed) {
        g.lineStyle(6, COLORS.gold, 1);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 22);
      }
      c.add(g);
      c.add(this.add.text(0, -h / 2 + 20, t('dayN', { n: i + 1 }), textStyle(20, TEXT.soft)).setOrigin(0.5));
      if (big) {
        c.add(this.add.image(-40, 10, 'drop').setScale(0.75));
        c.add(this.add.image(40, 14, 'leaf').setScale(0.55));
      } else c.add(this.add.image(0, 4, 'drop').setScale(0.55).setAlpha(done ? 0.45 : 1));
      c.add(this.add.text(0, h / 2 - 22, `${amount}`, textStyle(24, done ? TEXT.soft : TEXT.dark)).setOrigin(0.5));
      if (done) {
        const ok = this.add.graphics();
        ok.fillStyle(COLORS.frog, 1);
        ok.fillCircle(w / 2 - 18, -h / 2 + 18, 16);
        ok.lineStyle(5, 0xffffff, 1);
        ok.beginPath();
        ok.moveTo(w / 2 - 26, -h / 2 + 18);
        ok.lineTo(w / 2 - 19, -h / 2 + 25);
        ok.lineTo(w / 2 - 9, -h / 2 + 11);
        ok.strokePath();
        c.add(ok);
      }
      if (isToday && !claimed) this.tweens.add({ targets: c, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      box.add(c);
      cells.push(c);
    });

    // Hojas de descanso.
    const leavesY = 100;
    const leafLine = this.add.text(-250, leavesY, t('leaves', { n: s.leaves, m: MAX_LEAVES }), textStyle(26)).setOrigin(0, 0.5);
    box.add([this.add.image(-280, leavesY, 'leaf').setScale(0.5), leafLine]);
    box.add(this.add.text(-250, leavesY + 50, t('leafHelp'), { ...textStyle(19, TEXT.soft, false), wordWrap: { width: 300 }, align: 'left' }).setOrigin(0, 0.5));
    const buy = secondaryButton(this, 175, leavesY + 30, t('buyLeaf', { n: LEAF_COST }), () => {
      if (streak().leaves >= MAX_LEAVES) return;
      if (!buyLeaf()) {
        this.tweens.add({ targets: buy, x: buy.x + 8, duration: 50, yoyo: true, repeat: 3 });
        audio.yuck();
        return;
      }
      audio.golden();
      leafLine.setText(t('leaves', { n: streak().leaves, m: MAX_LEAVES }));
      this.setChip(this.dropsChip, `${drops()}`);
    }, 250);
    buy.label.setFontSize(22).setX(-12);
    buy.add(this.add.image(buy.label.width / 2 + 6, -4, 'drop').setScale(0.3));
    if (s.leaves >= MAX_LEAVES) buy.setAlpha(0.5);
    box.add(buy);

    box.add(this.add.text(0, 215, t('streakHatsInfo'), { ...textStyle(21, TEXT.soft), wordWrap: { width: 560 } }).setOrigin(0.5));
    box.add(this.add.text(0, 248, t('streakBest', { n: Math.max(s.best, shownCount) }), textStyle(19, TEXT.soft, false)).setOrigin(0.5));

    const btnY = 345;
    if (claimed) {
      box.add(this.add.text(0, 290, t('comeBack', { n: (todayIdx + 1) % CALENDAR.length + 1 }), textStyle(22, TEXT.soft)).setOrigin(0.5));
      box.add(new Button(this, 0, btnY + 20, t('close'), { width: 300, height: 100, size: 40, onClick: close }));
      return;
    }
    const claimBtn = new Button(this, 0, btnY + 20, t('claim'), {
      width: 360,
      height: 110,
      size: 46,
      onClick: () => {
        const r = claimToday();
        claimBtn.disableInteractive();
        const cell = cells[todayIdx];
        audio.win();
        // Las gotas vuelan hasta el contador.
        for (let k = 0; k < 8; k++) {
          const d = this.add.image(W / 2 + cell.x, this.scale.height / 2 + cell.y, 'drop').setScale(0.4).setDepth(300);
          this.tweens.add({
            targets: d,
            x: this.dropsChip.x - 2,
            y: this.dropsChip.y,
            scale: 0.25,
            delay: k * 70,
            duration: 650,
            ease: 'Cubic.easeIn',
            onComplete: () => d.destroy(),
          });
        }
        this.time.delayedCall(1200, () => {
          this.setChip(this.dropsChip, `${drops()}`);
          this.setChip(this.streakChip, `${r.streak.count}`);
          close();
          if (r.leafGift) this.toast(t('leafGift'));
        });
      },
    });
    claimBtn.pulse();
    box.add(claimBtn);
  }

  private toast(text: string) {
    const c = this.add.container(W / 2, 1010).setDepth(250);
    const label = this.add.text(0, 0, text, textStyle(28, TEXT.white)).setOrigin(0.5);
    const w = label.width + 60;
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.text, 0.9);
    bg.fillRoundedRect(-w / 2, -32, w, 64, 32);
    c.add([bg, label]);
    this.tweens.add({ targets: c, alpha: 0, delay: 2200, duration: 300, onComplete: () => c.destroy() });
  }

  create() {
    const next = nextLevel(TOTAL_LEVELS);
    const world = worldOf(next);
    const th = themeOf(world.index);
    worldBackground(this, world.index);
    ambient(this, world.index);
    audio.setWorld(world.index);

    // Barra superior: estrellas, gotas, racha y ajustes.
    chip(this, 60, 66, (g, x, y) => drawStar(g, x, y, 22, 10, COLORS.star), `${totalStars()}`);
    this.dropsChip = this.iconChip(214, 'drop', `${drops()}`, () => this.openGift());
    this.streakChip = this.iconChip(384, 'flame', `${streak().count}`, () => this.openGift());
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

    // Si hoy aún no ha recogido el regalo, se lo enseñamos (una vez al día, nunca más).
    if (checkStreak(streak(), dateKey()).kind !== 'claimed') this.time.delayedCall(600, () => this.openGift());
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

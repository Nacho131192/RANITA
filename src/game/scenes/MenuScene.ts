import Phaser from 'phaser';
import { TOTAL_LEVELS, worldOf } from '../../levels/mundos';
import { audio, vibrate } from '../audio';
import { openMissions } from '../missionsUI';
import { TIPS_MAX } from '../../logic/missions';
import { CUSTOMER_KEYS } from '../art';
import { newNoren } from '../collection';
import { Customer } from '../Customer';
import { t } from '../i18n';
import { CALENDAR, LEAF_COST, MAX_LEAVES, checkStreak } from '../../logic/economy';
import { dateKey } from '../../logic/daily';
import {
  collectTips,
  missions,
  missionsDone,
  tipsNow,
  buyLeaf,
  claimToday,
  currentNoren,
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
import { drawStar } from '../textures';
import { COLORS, DISPLAY, H, TEXT, W, displayStyle, textStyle } from '../theme';
import { Button, chip, goTo, iconButton, openModal, secondaryButton, Tile } from '../ui';
import { ambient, hex, themeOf, worldBackground } from '../worlds';

/** Colores de las letras del título. */
const LOGO_COLORS = [0xff7a6b, 0x7d9be6, 0xf2c14e, 0x8cc58a, 0xff9fb4, 0x7d9be6];
/** Centro de la columna izquierda (título, jugar y accesos). */
const LX = 330;

export class MenuScene extends Phaser.Scene {
  private dropsChip!: Phaser.GameObjects.Container;
  private streakChip!: Phaser.GameObjects.Container;

  constructor() {
    super('Menu');
  }

  /** Pastilla con una imagen y un número; se puede tocar. */
  private iconChip(x: number, key: string, text: string, onTap: () => void) {
    const c = chip(this, x, 50, () => undefined, text);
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

  // ---------------------------------------------------------------- Misiones y bote de propinas

  private drawMissionsIcon(c: Phaser.GameObjects.Container) {
    const g = this.add.graphics();
    g.fillStyle(0xfffaf4, 1);
    g.fillRoundedRect(-22, -28, 44, 54, 8);
    g.lineStyle(2.6, COLORS.ink, 1);
    g.strokeRoundedRect(-22, -28, 44, 54, 8);
    const st = missions();
    [-14, 0, 14].forEach((yy, i) => {
      const done = st.progress[i] >= (st.list[i]?.of ?? 1);
      g.fillStyle(done ? COLORS.green : 0xf3e6d8, 1);
      g.fillCircle(-10, yy, 5);
      g.lineStyle(1.8, COLORS.ink, 1);
      g.strokeCircle(-10, yy, 5);
      g.lineStyle(3, COLORS.ink, 0.45);
      g.lineBetween(-1, yy, 14, yy);
    });
    c.add(g);
  }

  /** Aviso de la baldosa: misiones hechas hoy (o nada si están todas). */
  private markMissions(tile: Tile) {
    const done = missionsDone();
    tile.setBadge(done < 3 ? `${done}/3` : null);
  }

  /** Tarro de cristal en la barra: se llena de propinas mientras no juegas; al tocarlo, se recogen. */
  private drawTipsJar() {
    const x = 596;
    const y = 472;
    const jar = this.add.image(x, y, 'jar-0').setScale(0.62).setDepth(6);
    const label = this.add.text(x, y + 5, t('tipsJar'), textStyle(13)).setOrigin(0.5).setDepth(7);
    const bubble = this.add.container(x + 34, y - 100).setDepth(8);
    const bg = this.add.graphics();
    bg.fillStyle(0xfffaf4, 1);
    bg.fillRoundedRect(-82, -34, 164, 62, 22);
    bg.lineStyle(3, COLORS.ink, 1);
    bg.strokeRoundedRect(-82, -34, 164, 62, 22);
    bg.fillStyle(0xfffaf4, 1);
    bg.fillTriangle(-10, 26, 10, 26, 0, 42);
    bg.lineStyle(3, COLORS.ink, 1);
    bg.lineBetween(-10, 28, 0, 42);
    bg.lineBetween(10, 28, 0, 42);
    const title = this.add.text(0, -16, t('tipsFull'), displayStyle(16)).setOrigin(0.5);
    const amount = this.add.text(8, 10, '', displayStyle(18, '#3f86bf')).setOrigin(0, 0.5);
    bubble.add([bg, title, this.add.image(-8, 10, 'drop').setScale(0.24), amount]);
    this.tweens.add({ targets: bubble, y: bubble.y - 6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const paint = () => {
      const n = tipsNow();
      jar.setTexture(`jar-${Math.min(4, Math.ceil((n / TIPS_MAX) * 4))}`);
      amount.setText(`+${n}`);
      title.setText(n >= TIPS_MAX ? t('tipsFull') : t('tipsJar'));
      bubble.setVisible(n >= 5);
    };
    paint();
    this.time.addEvent({ delay: 30000, loop: true, callback: paint });
    jar.setInteractive({ useHandCursor: true });
    bubble.setSize(164, 62).setInteractive({ useHandCursor: true });
    const collect = () => {
      const n = collectTips();
      if (!n) {
        this.tweens.add({ targets: jar, angle: { from: -6, to: 6 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => jar.setAngle(0) });
        return;
      }
      audio.golden();
      vibrate(12);
      for (let i = 0; i < Math.min(10, n); i++) {
        const d = this.add.image(x, y - 20, 'drop').setScale(0.36).setDepth(300);
        this.tweens.add({
          targets: d,
          x: this.dropsChip.x - 2,
          y: this.dropsChip.y,
          delay: i * 60,
          duration: 520,
          ease: 'Quad.easeIn',
          onComplete: () => d.destroy(),
        });
      }
      this.time.delayedCall(600 + Math.min(10, n) * 60, () => this.setChip(this.dropsChip, `${drops()}`));
      this.tweens.add({ targets: jar, scaleY: 0.56, scaleX: 0.68, duration: 90, yoyo: true });
      paint();
    };
    jar.on('pointerup', collect);
    bubble.on('pointerup', collect);
    void label;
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

    const { box, close } = openModal(this, 1060, 620);
    box.add(this.add.text(0, -262, t('giftTitle'), textStyle(44)).setOrigin(0.5));
    const flame = this.add.image(-120, -206, 'flame').setScale(0.55);
    const streakText = this.add.text(-86, -206, shownCount === 1 ? t('streakOne') : t('streakDays', { n: shownCount }), textStyle(30, '#d9603a')).setOrigin(0, 0.5);
    box.add([flame, streakText]);
    this.tweens.add({ targets: flame, scaleY: 0.68, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    let msg = '';
    if (check.kind === 'saved') msg = t('streakSaved');
    if (check.kind === 'lost' && check.previous > 1) msg = t('streakLost', { n: s.best });
    if (msg) box.add(this.add.text(0, -166, msg, { ...textStyle(20, TEXT.soft), wordWrap: { width: 800 } }).setOrigin(0.5));

    // Calendario: los 7 días en fila (el 7.º, más grande).
    const cells: Phaser.GameObjects.Container[] = [];
    CALENDAR.forEach((amount, i) => {
      const big = i === 6;
      const w = big ? 180 : 116;
      const h = 132;
      const x = -470 + i * 128 + w / 2 + (big ? 0 : 0);
      const y = -64;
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
        ok.fillStyle(COLORS.greenDark, 1);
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
    const leavesY = 66;
    const leafLine = this.add.text(-440, leavesY, t('leaves', { n: s.leaves, m: MAX_LEAVES }), textStyle(24)).setOrigin(0, 0.5);
    box.add([this.add.image(-470, leavesY, 'leaf').setScale(0.45), leafLine]);
    box.add(this.add.text(-440, leavesY + 44, t('leafHelp'), { ...textStyle(18, TEXT.soft, false), wordWrap: { width: 460 }, align: 'left' }).setOrigin(0, 0.5));
    const buy = secondaryButton(this, 330, leavesY + 20, t('buyLeaf', { n: LEAF_COST }), () => {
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

    box.add(this.add.text(-440, 156, `${t('streakHatsInfo')} · ${t('streakBest', { n: Math.max(s.best, shownCount) })}`, { ...textStyle(18, TEXT.soft), wordWrap: { width: 880 }, align: 'left' }).setOrigin(0, 0.5));

    const btnY = 236;
    if (claimed) {
      box.add(this.add.text(-160, btnY, t('comeBack', { n: (todayIdx + 1) % CALENDAR.length + 1 }), textStyle(20, TEXT.soft)).setOrigin(1, 0.5));
      box.add(new Button(this, 120, btnY, t('close'), { width: 260, height: 84, size: 34, onClick: close }));
      return;
    }
    const claimBtn = new Button(this, 0, btnY, t('claim'), {
      width: 320,
      height: 90,
      size: 40,
      onClick: () => {
        const r = claimToday();
        claimBtn.disableInteractive();
        const cell = cells[todayIdx];
        audio.win();
        // Las gotas vuelan hasta el contador.
        for (let k = 0; k < 8; k++) {
          const d = this.add.image(W / 2 + cell.x, H / 2 + cell.y, 'drop').setScale(0.4).setDepth(300);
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
    const c = this.add.container(LX, 560).setDepth(250);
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
    chip(this, 60, 50, (g, x, y) => drawStar(g, x, y, 22, 10, COLORS.star), `${totalStars()}`);
    this.dropsChip = this.iconChip(214, 'drop', `${drops()}`, () => this.openGift());
    this.streakChip = this.iconChip(384, 'flame', `${streak().count}`, () => this.openGift());
    const gear = iconButton(this, W - 56, 50, '', () => this.openSettings(), 76);
    gear.add(this.add.image(0, -3, 'gear').setScale(0.5));
    this.tweens.add({ targets: gear.list[gear.list.length - 1], angle: 360, duration: 12000, repeat: -1 });

    this.drawLogo(th.dark);
    this.drawSushiBar();

    // Botón principal: directo al siguiente nivel.
    const play = new Button(this, LX, 392, t('play'), {
      width: 360,
      height: 112,
      size: 54,
      onClick: () => {
        if (!worldSeen(world.index)) goTo(this, 'WorldMap', { world: world.index });
        else goTo(this, 'Game', { levelId: next });
      },
    });
    play.pulse();
    this.add
      .text(LX, 466, `${t('playLevel', { n: next })} · ${t(`world_${world.key}`)}`, textStyle(22, th.ink))
      .setOrigin(0.5)
      .setShadow(0, 2, th.dark ? '#000000' : '#ffffff', 4, false, true);

    // Baldosas: restaurantes, plato del día y noren.
    const y = 616;
    const size = 108;
    const gap = 126;
    new Tile(this, LX - gap * 2, y, t('worlds'), (c) => this.drawWorldsIcon(c), () => goTo(this, 'Worlds'), size);
    const daily = new Tile(this, LX - gap, y, t('daily'), (c) => {
      const g = this.add.graphics();
      this.drawCalendar(g, 0, 0, 0.8);
      c.add(g);
    }, () => goTo(this, 'Game', { daily: true }), size);
    if (!dailyDoneToday()) daily.setBadge(t('dailyNew'));
    const tasks = new Tile(this, LX, y, t('missions'), (c) => this.drawMissionsIcon(c), () => openMissions(this, () => this.time.delayedCall(200, () => this.markMissions(tasks))), size);
    this.markMissions(tasks);
    const wardrobe = new Tile(this, LX + gap, y, t('wardrobe'), (c) => {
      c.add(this.add.image(0, 4, `noren-${currentNoren()}`).setScale(0.8));
    }, () => goTo(this, 'Wardrobe'), size);
    const fresh = newNoren().length;
    if (fresh) wardrobe.setBadge(String(fresh));
    new Tile(this, LX + gap * 2, y, t('shop'), (c) => {
      c.add(this.add.image(0, 2, 'decor-neko').setScale(0.72));
    }, () => goTo(this, 'Shop'), size);
    this.drawTipsJar();

    this.cameras.main.fadeIn(250, 243, 239, 231);

    // Si hoy aún no ha recogido el regalo, se lo enseñamos (una vez al día, nunca más).
    if (checkStreak(streak(), dateKey()).kind !== 'claimed') this.time.delayedCall(600, () => this.openGift());
  }

  /** Título con letras de colores que botan una detrás de otra. */
  private drawLogo(dark: boolean) {
    const word = t('title');
    const size = 92;
    const letters = word.split('').map((ch, i) =>
      this.add
        .text(0, 190, ch, { ...textStyle(size, hex(LOGO_COLORS[i % LOGO_COLORS.length])), fontFamily: DISPLAY, fontStyle: 'normal', stroke: '#5a3f37', strokeThickness: 14 })
        .setOrigin(0.5)
        .setShadow(0, 6, dark ? '#000000' : '#5a3f37', 0, true, false),
    );
    const total = letters.reduce((a, l) => a + l.width - 10, 0);
    let x = LX - total / 2;
    letters.forEach((l, i) => {
      l.setX(x + (l.width - 10) / 2);
      x += l.width - 10;
      l.setAngle(i % 2 ? 3 : -3);
      this.tweens.add({ targets: l, y: 176, duration: 650, yoyo: true, repeat: -1, delay: i * 90, ease: 'Sine.easeInOut' });
    });
    const sub = this.add.text(LX, 266, t('subtitle'), textStyle(24, dark ? '#fff6dc' : TEXT.soft)).setOrigin(0.5);
    sub.setShadow(0, 2, dark ? '#000000' : '#ffffff', 4, false, true);
  }

  /** A la derecha, la barra en marcha: platos que pasan por la cinta y clientes que se los comen. */
  private drawSushiBar() {
    const beltY = 560;
    const x0 = 660;
    const x1 = W + 40;
    const g = this.add.graphics();
    g.fillStyle(COLORS.ink, 1);
    g.fillRoundedRect(x0, beltY - 28, x1 - x0 + 40, 56, 28);
    g.fillStyle(COLORS.belt, 1);
    g.fillRoundedRect(x0 + 3, beltY - 25, x1 - x0 + 34, 50, 25);
    g.fillStyle(0x9c7b70, 1);
    g.fillRect(x0 + 10, beltY - 12, x1 - x0 + 20, 24);
    g.fillStyle(COLORS.chevron, 0.9);
    for (let x = x0 + 30; x < x1; x += 46) g.fillTriangle(x, beltY - 8, x + 10, beltY, x, beltY + 8);
    const noren = this.add.image(x0 + 6, beltY - 16, `noren-${currentNoren()}`).setScale(0.95).setDepth(5);
    void noren;
    // Clientes sentados detrás de la cinta, mirando hacia la izquierda (hacia la cocina).
    const seats = [800, 980, 1160];
    const customers = seats.map((x, i) => new Customer(this, x, beltY - 150, CUSTOMER_KEYS[i], 270).setDepth(2));
    customers.forEach((c) => {
      c.setSize(160, 240).setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => {
        audio.unlock();
        c.open(400, () => c.chew(false));
        audio.chomp(0);
      });
    });
    // Un plato nuevo cada poco; a veces un cliente lo coge al pasar.
    const kinds = ['salmon', 'atun', 'tamago', 'pepino', 'salmon', 'toro'];
    let k = 0;
    const launch = () => {
      const kind = kinds[k++ % kinds.length];
      const plate = this.add.image(x0 + 40, beltY, `ing-${kind}`).setScale(0.52).setDepth(4);
      const eater = Phaser.Math.Between(0, 3); // 3 = nadie
      const target = eater < 3 ? seats[eater] - 60 : x1;
      this.tweens.add({
        targets: plate,
        x: target,
        duration: (target - x0) * 9,
        onComplete: () => {
          if (eater === 3) return plate.destroy();
          const c = customers[eater];
          c.open(380, () => {
            const m = c.mouth();
            this.tweens.add({ targets: plate, x: m.x, y: m.y, scale: 0, duration: 140, onComplete: () => plate.destroy() });
            this.time.delayedCall(150, () => c.chew(false));
          });
        },
      });
    };
    launch();
    this.time.addEvent({ delay: 1400, loop: true, callback: launch });
  }

  private drawCalendar(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number) {
    g.fillStyle(0xe8c9a8, 1);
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
    const colors = [0xff7a6b, 0xffa86b, 0x8cc58a, 0x7b86c9, 0x6fa8dc];
    // Camino de puntos y cinco farolillos (los cinco restaurantes).
    g.lineStyle(5, 0xe8c9a8, 1);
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
    const { box, close } = openModal(this, 880, 560);
    box.add(this.add.text(0, -232, t('settings'), textStyle(44)).setOrigin(0.5));
    const toggles: { key: 'sound' | 'music' | 'vibration'; label: string }[] = [
      { key: 'sound', label: t('sound') },
      { key: 'music', label: t('music') },
      { key: 'vibration', label: t('vibration') },
    ];
    toggles.forEach((tg, i) => {
      const y = -140 + i * 84;
      box.add(this.add.text(-380, y, tg.label, textStyle(30)).setOrigin(0, 0.5));
      const sw = this.add.container(-60, y);
      const track = this.add.graphics();
      const knob = this.add.circle(0, 0, 26, 0xffffff).setStrokeStyle(4, 0xe0d8c8);
      sw.add([track, knob]);
      const draw = (animate: boolean) => {
        const on = settings()[tg.key];
        track.clear();
        track.fillStyle(on ? COLORS.green : COLORS.starOff, 1);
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
      secondaryButton(this, 230, -140, t('language'), () => {
        setSetting('lang', settings().lang === 'es' ? 'en' : 'es');
        this.scene.restart();
      }, 300),
    );
    const reset = secondaryButton(this, 230, -40, t('reset'), () => {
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
    box.add(new Button(this, 0, 170, t('close'), { width: 280, height: 86, size: 34, onClick: close }));
    box.add(this.add.text(0, 240, t('credits'), textStyle(18, TEXT.soft, false)).setOrigin(0.5));
  }
}

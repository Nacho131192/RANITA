import Phaser from 'phaser';
import { TOTAL_LEVELS, WORLDS, worldOf } from '../../levels/mundos';
import { audio, vibrate } from '../audio';
import { HATS, newHats, type Hat } from '../collection';
import { Frog } from '../Frog';
import { drawHat, hatMid } from '../hats';
import { t } from '../i18n';
import { currentHat, markHatsSeen, nextLevel, setHat } from '../storage';
import { COLORS, TEXT, W, textStyle } from '../theme';
import { goTo, iconButton } from '../ui';
import { ambient, hex, themeOf, worldBackground } from '../worlds';

/** El armario: Rani se prueba los sombreros que ha ganado. */
export class WardrobeScene extends Phaser.Scene {
  private frog!: Frog;
  private cards: { hat: Hat; frame: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text }[] = [];
  private sparkles!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Wardrobe');
  }

  create() {
    this.cards = [];
    const wi = worldOf(nextLevel(TOTAL_LEVELS)).index;
    const th = themeOf(wi);
    worldBackground(this, wi);
    ambient(this, wi);

    iconButton(this, 66, 66, '‹', () => goTo(this, 'Menu'));
    this.add.text(W / 2, 66, t('wardrobeTitle'), textStyle(46, th.ink)).setOrigin(0.5);

    // Rani en su nenúfar, como en un probador.
    this.add.ellipse(W / 2, 430, 420, 120, 0xffffff, th.dark ? 0.12 : 0.45);
    this.add.image(W / 2, 400, 'lilypad').setScale(2.1, 0.9);
    this.frog = new Frog(this, W / 2, 320).setScale(1.5);
    this.frog.setHat(currentHat());
    this.sparkles = this.add.particles(0, 0, 'sparkle', {
      speed: { min: 80, max: 260 },
      lifespan: 700,
      scale: { start: 0.7, end: 0 },
      tint: [0xffe066, 0xffffff, 0xffc83d],
      emitting: false,
    }).setDepth(50);

    const fresh = newHats();
    markHatsSeen(HATS.filter((h) => h.unlocked()).map((h) => h.id));

    const cols = 3;
    const cw = 206;
    const ch = 176;
    HATS.forEach((hat, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, HATS.length - row * cols);
      const x = W / 2 + (col - (inRow - 1) / 2) * (cw + 14);
      const y = 610 + row * (ch + 14);
      this.card(hat, x, y, cw, ch, fresh.includes(hat.id));
    });
    this.refresh();
    this.cameras.main.fadeIn(250, 255, 250, 240);
  }

  private card(hat: Hat, x: number, y: number, w: number, h: number, isNew: boolean) {
    const unlocked = hat.unlocked();
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.panelEdge, 1);
    bg.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 28);
    bg.fillStyle(unlocked ? COLORS.panel : 0xece6da, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 28);
    const frame = this.add.graphics();
    const art = this.add.graphics({ x: 0, y: -22 - hatMid(hat.id) * 0.7 }).setScale(0.7);
    drawHat(art, hat.id);
    if (hat.id === 'ninguno') {
      art.lineStyle(8, 0xd8d2c4, 1);
      art.strokeCircle(0, -20, 34);
      art.lineBetween(-24, 4, 24, -44);
    }
    if (!unlocked) art.setAlpha(0.18);
    const name = this.add.text(0, h / 2 - 50, t(`hat_${hat.id}` as never), textStyle(22, unlocked ? TEXT.dark : TEXT.soft)).setOrigin(0.5);
    const how = t(hat.how, { n: hat.n ?? 0, w: hat.world !== undefined ? t(`world_${WORLDS[hat.world].key}`) : '' });
    const tag = this.add.text(0, h / 2 - 22, unlocked ? '' : how, { ...textStyle(16, TEXT.soft, false), wordWrap: { width: w - 20 } }).setOrigin(0.5);
    c.add([bg, frame, art, name, tag]);
    if (!unlocked) c.add(this.add.image(w / 2 - 30, -h / 2 + 30, 'lock').setScale(0.4));
    if (isNew) {
      const b = this.add.text(-w / 2 + 14, -h / 2 + 12, t('new'), textStyle(18, TEXT.white)).setBackgroundColor(hex(COLORS.danger)).setPadding(8, 4, 8, 4);
      c.add(b);
      this.tweens.add({ targets: b, scale: 1.1, duration: 500, yoyo: true, repeat: -1 });
    }
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => {
      if (!unlocked) {
        audio.yuck();
        this.tweens.add({ targets: c, x: x + 8, duration: 50, yoyo: true, repeat: 3 });
        return;
      }
      setHat(hat.id);
      this.frog.setHat(hat.id);
      this.frog.celebrate();
      this.sparkles.explode(16, W / 2, 230);
      audio.golden();
      vibrate(10);
      this.time.delayedCall(800, () => this.frog.setMood('idle'));
      this.refresh();
    });
    c.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 260, delay: 60 + this.cards.length * 40, ease: 'Back.easeOut' });
    this.cards.push({ hat, frame, tag });
  }

  /** Marca el sombrero que lleva puesto. */
  private refresh() {
    const worn = currentHat();
    for (const { hat, frame, tag } of this.cards) {
      frame.clear();
      if (hat.id === worn) {
        frame.lineStyle(7, COLORS.frog, 1);
        frame.strokeRoundedRect(-103, -88, 206, 176, 28);
        tag.setText(t('wearing')).setColor('#3a9a3a');
      } else if (hat.unlocked()) {
        tag.setText('');
      }
    }
  }
}

import Phaser from 'phaser';
import { TOTAL_LEVELS, WORLDS, worldOf } from '../../levels/mundos';
import { audio, vibrate } from '../audio';
import { NOREN, newNoren, type Noren } from '../collection';
import { t, type StringKey } from '../i18n';
import { currentNoren, markNorenSeen, nextLevel, setNoren } from '../storage';
import { COLORS, DISPLAY, H, TEXT, textStyle } from '../theme';
import { goTo, iconButton } from '../ui';
import { ambient, hex, themeOf, worldBackground } from '../worlds';

const GAP = 14;

/** La colección de noren: la cortina por la que salen los platos de la cocina. */
export class WardrobeScene extends Phaser.Scene {
  private preview!: Phaser.GameObjects.Image;
  private cardSize = 150;
  private previewName!: Phaser.GameObjects.Text;
  private cards: { item: Noren; frame: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text }[] = [];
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

    const plate = this.add.graphics();
    plate.fillStyle(0xfffdf6, th.dark ? 0.14 : 0.85);
    plate.fillRoundedRect(8, 8, 660, 96, 20);
    iconButton(this, 50, 50, '‹', () => goTo(this, 'Menu'), 72);
    this.add.text(110, 22, t('wardrobeTitle'), { ...textStyle(34, th.ink), fontFamily: DISPLAY, fontStyle: 'normal' });
    this.add.text(112, 70, t('wardrobeSub'), textStyle(17, th.inkSoft, false));

    // La cortina elegida, grande, colgada sobre la entrada de la cocina.
    const px = 230;
    const py = 380;
    const door = this.add.graphics();
    door.fillStyle(0x5a3f37, 1);
    door.fillRect(px - 150, py - 150, 300, 330);
    door.fillStyle(0x3a3330, 1);
    door.fillRect(px - 136, py - 120, 272, 300);
    this.preview = this.add.image(px, py - 30, `noren-${currentNoren()}`).setScale(2.3).setOrigin(0.5, 0.25);
    this.tweens.add({ targets: this.preview, angle: { from: -1.5, to: 1.5 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.previewName = this.add.text(px, py + 210, t(`noren_${currentNoren()}` as StringKey), textStyle(24, th.ink)).setOrigin(0.5);

    this.sparkles = this.add.particles(0, 0, 'sparkle', {
      speed: { min: 80, max: 260 },
      lifespan: 700,
      scale: { start: 0.7, end: 0 },
      tint: [0xffe066, 0xffffff, 0xffc83d],
      emitting: false,
    }).setDepth(50);

    const fresh = newNoren();
    markNorenSeen(NOREN.filter((h) => h.unlocked()).map((h) => h.id));

    const left = 470;
    const top = 130;
    // Los de la tienda solo salen aquí cuando ya son tuyos (sin comprar están en la tienda).
    const list = NOREN.filter((n) => n.how !== 'how_shop' || n.unlocked());
    const many = list.length > 15;
    const COLS = many ? 6 : 5;
    const CARD = many ? 122 : 150;
    this.cardSize = CARD;
    list.forEach((item, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = left + col * (CARD + GAP) + CARD / 2;
      const y = top + row * (CARD + GAP + 14) + CARD / 2;
      this.card(item, x, y, fresh.includes(item.id));
    });
    this.refresh();
    this.cameras.main.fadeIn(250, 243, 239, 231);
    void H;
  }

  private card(item: Noren, x: number, y: number, isNew: boolean) {
    const CARD = this.cardSize;
    const unlocked = item.unlocked();
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.12);
    bg.fillRoundedRect(-CARD / 2 + 3, -CARD / 2 + 6, CARD, CARD + 14, 16);
    bg.fillStyle(unlocked ? 0xfffdf6 : 0xece6da, 1);
    bg.fillRoundedRect(-CARD / 2, -CARD / 2, CARD, CARD + 14, 16);
    bg.lineStyle(2.5, 0x5a3f37, 1);
    bg.strokeRoundedRect(-CARD / 2, -CARD / 2, CARD, CARD + 14, 16);
    const frame = this.add.graphics();
    const art = this.add.image(0, -18 * (CARD / 150), `noren-${item.id}`).setScale(0.78 * (CARD / 150));
    if (!unlocked) art.setAlpha(0.22);
    const name = this.add.text(0, CARD / 2 - 26, t(`noren_${item.id}` as StringKey), textStyle(17, unlocked ? TEXT.dark : TEXT.soft)).setOrigin(0.5);
    const how = t(item.how, { n: item.n ?? 0, w: item.world !== undefined ? t(`world_${WORLDS[item.world].key}`) : '' });
    const tag = this.add.text(0, CARD / 2 - 2, unlocked ? '' : how, { ...textStyle(12, TEXT.soft, false), wordWrap: { width: CARD - 12 } }).setOrigin(0.5);
    c.add([bg, frame, art, name, tag]);
    if (!unlocked) c.add(this.add.image(CARD / 2 - 22, -CARD / 2 + 22, 'lock').setScale(0.3));
    if (isNew) {
      const b = this.add.text(-CARD / 2 + 10, -CARD / 2 + 8, t('new'), textStyle(14, TEXT.white)).setBackgroundColor(hex(COLORS.danger)).setPadding(6, 3, 6, 3);
      c.add(b);
      this.tweens.add({ targets: b, scale: 1.1, duration: 500, yoyo: true, repeat: -1 });
    }
    c.setSize(CARD, CARD + 14).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => {
      if (!unlocked) {
        audio.yuck();
        this.tweens.add({ targets: c, x: x + 8, duration: 50, yoyo: true, repeat: 3 });
        return;
      }
      setNoren(item.id);
      this.preview.setTexture(`noren-${item.id}`);
      this.previewName.setText(t(`noren_${item.id}` as StringKey));
      this.tweens.add({ targets: this.preview, scaleY: { from: 2.0, to: 2.3 }, duration: 300, ease: 'Back.easeOut' });
      this.sparkles.explode(16, this.preview.x, this.preview.y + 60);
      audio.golden();
      vibrate(10);
      this.refresh();
    });
    c.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 260, delay: 60 + this.cards.length * 35, ease: 'Back.easeOut' });
    this.cards.push({ item, frame, tag });
  }

  /** Marca el noren que está colgado. */
  private refresh() {
    const worn = currentNoren();
    const CARD = this.cardSize;
    for (const { item, frame, tag } of this.cards) {
      frame.clear();
      if (item.id === worn) {
        frame.lineStyle(6, COLORS.greenDark, 1);
        frame.strokeRoundedRect(-CARD / 2, -CARD / 2, CARD, CARD + 14, 16);
        tag.setText(t('wearing')).setColor('#3a7a4a');
      } else if (item.unlocked()) {
        tag.setText('');
      }
    }
  }
}

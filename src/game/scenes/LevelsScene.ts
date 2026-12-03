import Phaser from 'phaser';
import { LEVELS } from '../../levels';
import { audio } from '../audio';
import { t } from '../i18n';
import { isUnlocked, starsOf, totalStars } from '../storage';
import { drawStar } from '../textures';
import { COLORS, H, TEXT, W, textStyle } from '../theme';
import { iconButton, pondBackground } from '../ui';

export class LevelsScene extends Phaser.Scene {
  constructor() {
    super('Levels');
  }

  create() {
    pondBackground(this);
    iconButton(this, 70, 70, '‹', () => this.scene.start('Menu'));
    this.add.text(W / 2, 70, t('levels'), textStyle(56)).setOrigin(0.5);
    const g0 = this.add.graphics();
    drawStar(g0, W - 150, 70, 22, 10, COLORS.star);
    this.add.text(W - 120, 70, `${totalStars()}/${LEVELS.length * 3}`, textStyle(32)).setOrigin(0, 0.5);

    const cols = 3;
    const startY = 250;
    const stepX = 210;
    const stepY = 230;
    LEVELS.forEach((level, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      // Camino en zigzag, como un mapa de nenúfares.
      const x = W / 2 + (col - 1) * stepX + (row % 2 ? 30 : -30);
      const y = startY + row * stepY;
      const unlocked = isUnlocked(level.id);
      const stars = starsOf(level.id);

      const pad = this.add.image(x, y, 'lilypad').setScale(0.85).setAngle(Phaser.Math.Between(-20, 20));
      if (!unlocked) pad.setTint(0xb5b5a8);
      this.add.text(x, y - 8, unlocked ? String(level.id) : '🔒', textStyle(unlocked ? 56 : 44, unlocked ? TEXT.white : TEXT.soft))
        .setOrigin(0.5)
        .setStroke(unlocked ? '#4e9b45' : '#8a8a80', unlocked ? 8 : 0);

      const g = this.add.graphics();
      for (let s = 0; s < 3; s++) drawStar(g, x + (s - 1) * 40, y + 62 + (s === 1 ? 8 : 0), 18, 8, s < stars ? COLORS.star : COLORS.starOff);

      if (unlocked) {
        pad.setInteractive({ useHandCursor: true });
        pad.on('pointerdown', () => this.tweens.add({ targets: pad, scale: 0.78, duration: 60 }));
        pad.on('pointerup', () => {
          audio.click();
          this.scene.start('Game', { levelId: level.id });
        });
        if (stars === 0) this.tweens.add({ targets: pad, scale: 0.92, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    });

    this.add.text(W / 2, H - 70, t('soon'), textStyle(28, TEXT.soft, false)).setOrigin(0.5);
  }
}

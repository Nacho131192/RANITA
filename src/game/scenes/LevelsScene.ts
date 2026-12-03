import Phaser from 'phaser';
import { LEVELS } from '../../levels';
import { audio } from '../audio';
import { t } from '../i18n';
import { isUnlocked, starsOf, totalStars } from '../storage';
import { drawStar } from '../textures';
import { COLORS, H, TEXT, W, textStyle } from '../theme';
import { iconButton, pondBackground } from '../ui';

const HEADER = 140;

export class LevelsScene extends Phaser.Scene {
  constructor() {
    super('Levels');
  }

  create() {
    pondBackground(this).setScrollFactor(0);

    const cols = 3;
    const startY = HEADER + 110;
    const stepX = 210;
    const stepY = 230;
    let currentY = startY;
    let dragged = 0;

    LEVELS.forEach((level, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      // Camino en zigzag, como un mapa de nenúfares.
      const x = W / 2 + (col - 1) * stepX + (row % 2 ? 30 : -30);
      const y = startY + row * stepY;
      const unlocked = isUnlocked(level.id);
      const stars = starsOf(level.id);
      if (unlocked && stars === 0) currentY = y;

      const pad = this.add.image(x, y, 'lilypad').setScale(0.85).setAngle(((level.id * 37) % 40) - 20);
      if (!unlocked) pad.setTint(0xb5b5a8);
      this.add.text(x, y - 8, unlocked ? String(level.id) : '🔒', textStyle(unlocked ? 56 : 44, unlocked ? TEXT.white : TEXT.soft))
        .setOrigin(0.5)
        .setStroke(unlocked ? '#4e9b45' : '#8a8a80', unlocked ? 8 : 0);

      const g = this.add.graphics();
      for (let s = 0; s < 3; s++) drawStar(g, x + (s - 1) * 40, y + 62 + (s === 1 ? 8 : 0), 18, 8, s < stars ? COLORS.star : COLORS.starOff);

      if (unlocked) {
        pad.setInteractive({ useHandCursor: true });
        pad.on('pointerdown', () => this.tweens.add({ targets: pad, scale: 0.78, duration: 60 }));
        pad.on('pointerout', () => this.tweens.add({ targets: pad, scale: 0.85, duration: 80 }));
        pad.on('pointerup', () => {
          this.tweens.add({ targets: pad, scale: 0.85, duration: 80 });
          if (dragged > 14) return; // era un arrastre para desplazar, no un toque
          audio.click();
          this.scene.start('Game', { levelId: level.id });
        });
        if (stars === 0) this.tweens.add({ targets: pad, scale: 0.92, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    });

    const rows = Math.ceil(LEVELS.length / cols);
    const contentH = startY + (rows - 1) * stepY + 220;
    this.add.text(W / 2, contentH - 80, t('soon'), textStyle(28, TEXT.soft, false)).setOrigin(0.5);

    // Cabecera fija.
    const band = this.add.graphics().setScrollFactor(0).setDepth(10);
    band.fillStyle(COLORS.bg, 0.96);
    band.fillRect(0, 0, W, HEADER);
    band.fillStyle(COLORS.bgDark, 1);
    band.fillRect(0, HEADER - 4, W, 4);
    iconButton(this, 70, 70, '‹', () => this.scene.start('Menu')).setScrollFactor(0).setDepth(11);
    this.add.text(W / 2, 70, t('levels'), textStyle(56)).setOrigin(0.5).setScrollFactor(0).setDepth(11);
    const g0 = this.add.graphics().setScrollFactor(0).setDepth(11);
    drawStar(g0, W - 150, 70, 22, 10, COLORS.star);
    this.add.text(W - 120, 70, `${totalStars()}/${LEVELS.length * 3}`, textStyle(32)).setOrigin(0, 0.5).setScrollFactor(0).setDepth(11);

    // Desplazamiento: arrastrando con el dedo o con la rueda del ratón.
    const cam = this.cameras.main;
    cam.setBounds(0, 0, W, Math.max(H, contentH));
    cam.scrollY = Phaser.Math.Clamp(currentY - H / 2, 0, Math.max(0, contentH - H));
    let lastY = 0;
    let velocity = 0;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      lastY = p.y;
      dragged = 0;
      velocity = 0;
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown) return;
      const dy = p.y - lastY;
      lastY = p.y;
      dragged += Math.abs(dy);
      velocity = dy;
      cam.scrollY -= dy;
    });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => {
      cam.scrollY += dy;
    });
    // Inercia suave al soltar.
    this.events.on(Phaser.Scenes.Events.UPDATE, () => {
      if (this.input.activePointer.isDown || Math.abs(velocity) < 0.5) return;
      cam.scrollY -= velocity;
      velocity *= 0.92;
    });
  }
}

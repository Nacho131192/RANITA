import Phaser from 'phaser';
import { audio } from '../audio';
import { Frog } from '../Frog';
import { t } from '../i18n';
import { setSetting, settings } from '../storage';
import { COLORS, H, TEXT, W, textStyle } from '../theme';
import { Button, pondBackground, secondaryButton } from '../ui';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    pondBackground(this);

    const title = this.add.text(W / 2, 230, t('title'), { ...textStyle(120, '#ffffff'), stroke: '#4e9b45', strokeThickness: 18 }).setOrigin(0.5);
    title.setShadow(0, 10, '#4e9b45', 0, true, true);
    this.tweens.add({ targets: title, angle: { from: -2, to: 2 }, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.text(W / 2, 330, t('subtitle'), textStyle(34, TEXT.soft)).setOrigin(0.5);

    // Nenúfar y Rani
    this.add.ellipse(W / 2, 700, 440, 150, 0x86cf72).setStrokeStyle(8, 0x5fae55);
    const frog = new Frog(this, W / 2, 610).setScale(1.7);
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => frog.lookAt(p.x, p.y));
    frog.setSize(300, 260).setInteractive();
    frog.on('pointerdown', () => {
      audio.unlock();
      audio.croak();
      frog.celebrate();
      this.time.delayedCall(800, () => frog.setMood('idle'));
    });

    const play = new Button(this, W / 2, 900, t('play'), { width: 380, height: 120, size: 54, onClick: () => this.scene.start('Levels') });
    play.pulse();

    const s = settings();
    const toggles: { key: 'sound' | 'music' | 'vibration'; label: string }[] = [
      { key: 'sound', label: t('sound') },
      { key: 'music', label: t('music') },
      { key: 'vibration', label: t('vibration') },
    ];
    toggles.forEach((tg, i) => {
      const x = W / 2 + (i - 1) * 220;
      const b = secondaryButton(this, x, 1080, '', () => {
        setSetting(tg.key, !settings()[tg.key]);
        refresh();
        if (tg.key === 'music') audio.updateMusic();
      }, 200);
      b.label.setFontSize(26);
      const refresh = () => {
        const on = settings()[tg.key];
        b.setText(`${tg.label}\n${on ? '✓' : '✕'}`);
        b.setColors(on ? COLORS.secondary : COLORS.starOff, COLORS.panelEdge, TEXT.dark);
      };
      refresh();
    });
    void s;

    secondaryButton(this, W / 2, 1190, t('language'), () => {
      setSetting('lang', settings().lang === 'es' ? 'en' : 'es');
      this.scene.restart();
    }, 260).label.setFontSize(28);

    this.add.text(W - 16, H - 12, 'v0.1 prototipo', textStyle(18, TEXT.soft, false)).setOrigin(1, 1);
  }
}

// Ventana de las misiones del día (opción B de la maqueta «Volver cada día»).
import Phaser from 'phaser';
import { t, type StringKey } from './i18n';
import { WEEKLY_GOAL, type Mission } from '../logic/missions';
import { dateKey } from '../logic/daily';
import { missions } from './storage';
import { COLORS, TEXT, displayStyle, textStyle } from './theme';
import { iconButton, openModal } from './ui';

/** Texto de una misión en el idioma del jugador. */
export function missionText(m: Mission): string {
  const what = m.what && m.kind === 'serve' ? t(`p_${m.what}` as StringKey) : '';
  const who = m.what && m.kind !== 'serve' ? t(`c_${m.what}` as StringKey) : '';
  return t(`m_${m.kind}` as StringKey, { n: m.of, what, who });
}

/** Dibujito de cada misión. */
function missionIcon(scene: Phaser.Scene, m: Mission) {
  if (m.kind === 'serve' && m.what) return scene.add.image(0, 2, `ing-${m.what}`).setScale(0.44);
  if ((m.kind === 'serveBy' || m.kind === 'toro') && m.what) return scene.add.image(0, 4, `cust-${m.what}-idle`).setScale(0.13);
  if (m.kind === 'winNoHint') return scene.add.image(0, 0, 'icon-pista').setScale(0.55);
  if (m.kind === 'daily') return scene.add.image(0, 2, 'ing-toro').setScale(0.44);
  return scene.add.image(0, 0, 'star-on').setScale(0.36);
}

function bar(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, v: number, col: number) {
  g.fillStyle(0xf3e6d8, 1);
  g.fillRoundedRect(x, y, w, h, h / 2);
  if (v > 0) {
    g.fillStyle(col, 1);
    g.fillRoundedRect(x + 3, y + 3, Math.max(h - 6, (w - 6) * v), h - 6, (h - 6) / 2);
    g.fillStyle(0xffffff, 0.45);
    g.fillRoundedRect(x + 8, y + 5, Math.max(0, (w - 20) * v * 0.6), (h - 6) * 0.28, 2);
  }
  g.lineStyle(2.6, COLORS.ink, 1);
  g.strokeRoundedRect(x, y, w, h, h / 2);
}

export function openMissions(scene: Phaser.Scene, onClose?: () => void) {
  const st = missions();
  const { box, close } = openModal(scene, 840, 600, onClose);
  // Cinta del título.
  const rib = scene.add.graphics();
  rib.fillStyle(COLORS.primary, 1);
  const rw = 520;
  rib.beginPath();
  rib.moveTo(-rw / 2, -330);
  rib.lineTo(rw / 2, -330);
  rib.lineTo(rw / 2 + 24, -292);
  rib.lineTo(rw / 2, -254);
  rib.lineTo(-rw / 2, -254);
  rib.lineTo(-rw / 2 - 24, -292);
  rib.closePath();
  rib.fillPath();
  rib.lineStyle(4, COLORS.ink, 1);
  rib.strokePath();
  box.add(rib);
  box.add(scene.add.text(0, -294, t('missionsTitle'), { ...displayStyle(32, TEXT.white), stroke: '#c4503f', strokeThickness: 7 }).setOrigin(0.5));
  box.add(scene.add.text(0, -226, t('missionsRenew', { h: 24 - new Date().getHours() }), textStyle(16, TEXT.soft)).setOrigin(0.5));

  const w = 740;
  st.list.forEach((m, i) => {
    const y = -196 + i * 104;
    const done = st.progress[i] >= m.of;
    const row = scene.add.container(-w / 2, y);
    const g = scene.add.graphics();
    g.fillStyle(COLORS.ink, 0.12);
    g.fillRoundedRect(2, 5, w, 88, 22);
    g.fillStyle(done ? 0xeaf6e2 : 0xfffdf8, 1);
    g.fillRoundedRect(0, 0, w, 88, 22);
    g.lineStyle(3, COLORS.ink, 1);
    g.strokeRoundedRect(0, 0, w, 88, 22);
    g.fillStyle(0xfffaf4, 1);
    g.fillCircle(46, 44, 31);
    g.lineStyle(2.6, COLORS.ink, 1);
    g.strokeCircle(46, 44, 31);
    bar(g, 92, 52, w - 270, 22, st.progress[i] / m.of, COLORS.green);
    row.add(g);
    const ic = missionIcon(scene, m);
    ic.setPosition(46 + ic.x, 44 + ic.y);
    row.add(ic);
    row.add(scene.add.text(92, 30, missionText(m), textStyle(19)).setOrigin(0, 0.5));
    row.add(scene.add.text(w - 168, 63, `${Math.min(st.progress[i], m.of)}/${m.of}`, displayStyle(16)).setOrigin(0, 0.5));
    if (done) {
      const stamp = scene.add.container(w - 56, 44).setAngle(-12);
      const sg = scene.add.graphics();
      sg.fillStyle(COLORS.green, 1);
      sg.fillCircle(0, 0, 30);
      sg.lineStyle(3, COLORS.ink, 1);
      sg.strokeCircle(0, 0, 30);
      sg.lineStyle(6, 0xffffff, 1);
      sg.beginPath();
      sg.moveTo(-12, 0);
      sg.lineTo(-3, 9);
      sg.lineTo(13, -9);
      sg.strokePath();
      stamp.add(sg);
      row.add(stamp);
    } else {
      const pill = scene.add.container(w - 62, 44);
      const pg = scene.add.graphics();
      pg.fillStyle(0xfff6c9, 1);
      pg.fillRoundedRect(-46, -19, 92, 38, 19);
      pg.lineStyle(2.6, COLORS.ink, 1);
      pg.strokeRoundedRect(-46, -19, 92, 38, 19);
      pill.add([pg, scene.add.image(-24, 0, 'drop').setScale(0.28), scene.add.text(-8, 1, `+${m.reward}`, displayStyle(19)).setOrigin(0, 0.5)]);
      row.add(pill);
    }
    box.add(row);
  });

  // Premio de la semana.
  const wy = 128;
  const day = dateKey();
  const [y, mo, d] = day.split('-').map(Number);
  const left = 7 - ((new Date(y, mo - 1, d).getDay() + 6) % 7);
  box.add(scene.add.text(-w / 2, wy, t('weeklyPrize'), displayStyle(22)).setOrigin(0, 0.5));
  box.add(scene.add.text(w / 2 - 120, wy, st.prized ? t('weeklyDone') : left === 1 ? t('weeklyLeftOne') : t('weeklyLeft', { n: left }), textStyle(16, st.prized ? '#3f8f5a' : TEXT.soft)).setOrigin(1, 0.5));
  const g = scene.add.graphics();
  bar(g, -w / 2, wy + 22, w - 130, 34, Math.min(1, st.weekDone / WEEKLY_GOAL), 0xffd36a);
  box.add(g);
  box.add(scene.add.text(-w / 2 + (w - 130) / 2, wy + 39, t('weeklyCount', { n: Math.min(st.weekDone, WEEKLY_GOAL), of: WEEKLY_GOAL }), displayStyle(16)).setOrigin(0.5));
  const prize = scene.add.container(w / 2 - 52, wy + 30);
  const pg = scene.add.graphics();
  pg.fillStyle(st.prized ? 0xeaf6e2 : 0xfff1d6, 1);
  pg.fillCircle(0, 0, 54);
  pg.lineStyle(3, COLORS.ink, 1);
  pg.strokeCircle(0, 0, 54);
  pg.lineStyle(5, 0xffd36a, 1);
  pg.strokeCircle(0, 0, 46);
  prize.add([pg, scene.add.image(0, 6, 'thumb-nigiri').setScale(0.42)]);
  scene.tweens.add({ targets: prize, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  box.add(prize);

  box.add(iconButton(scene, 380, -262, '×', close, 56));
  return { box, close };
}

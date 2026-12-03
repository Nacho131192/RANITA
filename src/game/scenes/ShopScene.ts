// La tienda (diseño B de la maqueta): arriba, la barra en vivo, donde se prueba lo que tocas;
// abajo, las pestañas y un carrusel con las cosas. Se paga con gotas; también se pueden
// conseguir gotas viendo un anuncio (hasta 3 al día).
//
// Uso: toca una tarjeta para probarla; tócala otra vez para comprarla o ponértela.
// Los complementos se le ponen al cliente elegido (toca un cliente para elegirlo).
import Phaser from 'phaser';
import { ads } from '../ads';
import { BELT_SKINS, BOARD_SKINS, CUSTOMER_KEYS } from '../art';
import { audio, vibrate } from '../audio';
import { CATALOG, itemName, itemsOf } from '../catalog';
import { Customer } from '../Customer';
import { t, type StringKey } from '../i18n';
import { AD_DROPS } from '../../logic/economy';
import { dateKey } from '../../logic/daily';
import { offerOf, offerPrice } from '../../logic/missions';
import type { ShopCat, ShopItem } from '../../logic/shop';
import { SHOP_CATS } from '../../logic/shop';
import {
  adDropsLeft,
  adornos,
  bonusHints,
  buyItem,
  cintas,
  claimAdDrops,
  currentNoren,
  drops,
  owns,
  setCintas,
  setNoren,
  setTablero,
  setWear,
  tablero,
  toggleAdorno,
  wornBy,
} from '../storage';
import { COLORS, H, TEXT, W, displayStyle, textStyle } from '../theme';
import { Button, goTo, iconButton, openModal, secondaryButton } from '../ui';
import { themeOf, worldBackground } from '../worlds';

const CARD_W = 178;
const CARD_H = 222;
const CARD_GAP = 14;
const CAR_X = 214;
const CAR_Y = 456;
const COUNTER_Y = 336;
const SEATS = [415, 575, 735, 895];

export class ShopScene extends Phaser.Scene {
  private cat: ShopCat = 'complementos';
  private selected: string | null = null;
  private seat = 0;
  private customers: Customer[] = [];
  private bar!: Phaser.GameObjects.Graphics;
  private norenImg!: Phaser.GameObjects.Image;
  private decor: Phaser.GameObjects.Image[] = [];
  private marker!: Phaser.GameObjects.Container;
  private hint!: Phaser.GameObjects.Text;
  private dropsText!: Phaser.GameObjects.Text;
  private tabs: Phaser.GameObjects.Container[] = [];
  private strip!: Phaser.GameObjects.Container;
  private stripX = 0;
  private drag = { down: false, startX: 0, startStrip: 0, moved: 0 };
  private sparkles!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Shop');
  }

  init() {
    this.cat = 'complementos';
    this.selected = null;
    this.seat = 0;
    this.customers = [];
    this.decor = [];
    this.tabs = [];
    this.stripX = 0;
  }

  create() {
    worldBackground(this, 0);
    this.drawTop();
    this.drawBar();
    this.drawTabs();
    this.strip = this.add.container(CAR_X, CAR_Y);
    const mask = this.make.graphics({}, false);
    mask.fillRect(CAR_X - 6, CAR_Y - 12, W - CAR_X, CARD_H + 30);
    this.strip.setMask(mask.createGeometryMask());
    this.setupDrag();
    this.sparkles = this.add.particles(0, 0, 'sparkle', { speed: { min: 80, max: 240 }, lifespan: 700, scale: { start: 0.7, end: 0 }, tint: [0xffe066, 0xffffff, 0xffc83d], emitting: false }).setDepth(60);
    this.refresh();
    this.cameras.main.fadeIn(250, 255, 244, 232);
  }

  // ---------------------------------------------------------------- Arriba: título y gotas

  private drawTop() {
    const plate = this.add.graphics();
    plate.fillStyle(0xfffaf4, 0.95);
    plate.fillRoundedRect(8, 8, 250, 66, 26);
    plate.lineStyle(3, COLORS.ink, 1);
    plate.strokeRoundedRect(8, 8, 250, 66, 26);
    iconButton(this, 44, 41, '‹', () => goTo(this, 'Menu'), 52);
    this.add.text(86, 41, t('shop'), displayStyle(32)).setOrigin(0, 0.5);
    const chip = this.add.container(W - 150, 41);
    const bg = this.add.graphics();
    bg.fillStyle(0xfffaf4, 1);
    bg.fillRoundedRect(-80, -26, 160, 52, 26);
    bg.lineStyle(3, COLORS.ink, 1);
    bg.strokeRoundedRect(-80, -26, 160, 52, 26);
    this.dropsText = this.add.text(-30, 1, '', displayStyle(24)).setOrigin(0, 0.5);
    chip.add([bg, this.add.image(-52, 0, 'drop').setScale(0.4), this.dropsText]);
  }

  // ---------------------------------------------------------------- La barra en vivo

  private drawBar() {
    this.norenImg = this.add.image(150, 250, `noren-${currentNoren()}`).setScale(1.25);
    SEATS.forEach((x, i) => {
      const cu = new Customer(this, x, COUNTER_Y - 95, CUSTOMER_KEYS[i], 200);
      cu.setSize(150, 170).setInteractive({ useHandCursor: true });
      cu.on('pointerup', () => {
        this.seat = i;
        audio.click();
        cu.expect();
        this.refresh();
      });
      this.customers.push(cu);
    });
    this.bar = this.add.graphics().setDepth(5);
    this.marker = this.add.container(0, 0).setDepth(6);
    const arrow = this.add.graphics();
    arrow.fillStyle(0xffd36a, 1);
    arrow.fillTriangle(-14, -10, 14, -10, 0, 8);
    arrow.lineStyle(3, COLORS.ink, 1);
    arrow.strokeTriangle(-14, -10, 14, -10, 0, 8);
    this.marker.add(arrow);
    this.tweens.add({ targets: arrow, y: 8, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.hint = this.add.text(640, 432, '', textStyle(17, TEXT.soft)).setOrigin(0.5);
  }

  /** Lo que se ve en la barra: lo puesto y, encima, lo que se está probando. */
  private paintBar() {
    const sel = this.selected ? CATALOG.find((i) => i.id === this.selected) : null;
    // Clientes: cada uno con lo suyo; el elegido, con lo que se prueba.
    this.customers.forEach((cu, i) => {
      const worn = wornBy(CUSTOMER_KEYS[i]);
      const show = sel?.cat === 'complementos' && i === this.seat ? sel.id : worn;
      if (cu.accessory() !== show) cu.setAccessory(show);
    });
    this.marker.setVisible(this.cat === 'complementos').setPosition(SEATS[this.seat], 108);
    // Barra y cinta, con la madera y el color elegidos (o el que se prueba).
    const th = themeOf(0);
    const boardId = sel?.kind === 'tablero' ? sel.id : tablero();
    const beltId = sel?.kind === 'cintas' ? sel.id : cintas();
    const board = BOARD_SKINS[boardId ?? ''] ?? { panel: th.panel, panelEdge: th.panelEdge };
    const belt = BELT_SKINS[beltId ?? ''] ?? { belt: th.belt, track: th.beltTrack, chevron: th.chevron };
    const g = this.bar.clear();
    const x0 = 230;
    const x1 = 1070;
    g.fillStyle(COLORS.ink, 0.15);
    g.fillRoundedRect(x0 + 4, COUNTER_Y + 6, x1 - x0, 44, 14);
    g.fillStyle(board.panel, 1);
    g.fillRoundedRect(x0, COUNTER_Y, x1 - x0, 44, 14);
    g.lineStyle(3, COLORS.ink, 1);
    g.strokeRoundedRect(x0, COUNTER_Y, x1 - x0, 44, 14);
    g.lineStyle(2, board.panelEdge, 1);
    g.strokeRoundedRect(x0 + 7, COUNTER_Y + 7, x1 - x0 - 14, 30, 9);
    // Cinta delante de la barra.
    g.fillStyle(COLORS.ink, 1);
    g.fillRoundedRect(x0 - 3, COUNTER_Y + 50, x1 - x0 + 6, 34, 17);
    g.fillStyle(belt.belt, 1);
    g.fillRoundedRect(x0, COUNTER_Y + 53, x1 - x0, 28, 14);
    g.fillStyle(belt.track, 1);
    g.fillRect(x0 + 14, COUNTER_Y + 61, x1 - x0 - 28, 12);
    g.fillStyle(belt.chevron, 1);
    for (let x = x0 + 40; x < x1 - 20; x += 52) g.fillTriangle(x, COUNTER_Y + 60, x + 9, COUNTER_Y + 67, x, COUNTER_Y + 74);
    // Adornos en los extremos de la barra.
    let list = [...adornos()];
    if (sel?.kind === 'adorno' && !list.includes(sel.id)) list = [...list, sel.id].slice(-2);
    this.decor.forEach((d) => d.destroy());
    this.decor = list.map((id, i) => this.add.image(i === 0 ? x0 + 46 : x1 - 46, COUNTER_Y + 6, `decor-${id}`).setScale(110 / 160).setOrigin(0.5, 0.92).setDepth(7));
    // Noren.
    this.norenImg.setTexture(`noren-${sel?.cat === 'noren' ? sel.id : currentNoren()}`);
    this.hint.setText(this.cat === 'pistas' ? t('shopHintsOwned', { n: bonusHints() }) : t(this.cat === 'complementos' ? 'shopPickCustomer' : 'shopTryHint'));
    this.dropsText.setText(String(drops()));
  }

  // ---------------------------------------------------------------- Pestañas

  private drawTabs() {
    SHOP_CATS.forEach((cat, i) => {
      const c = this.add.container(110, CAR_Y + 26 + i * 58);
      const bg = this.add.graphics();
      const label = this.add.text(0, -1, t(`shopTab_${cat}` as StringKey), displayStyle(17)).setOrigin(0.5);
      c.add([bg, label]);
      c.setSize(176, 48).setInteractive({ useHandCursor: true });
      c.on('pointerup', () => {
        if (this.cat === cat) return;
        this.cat = cat;
        this.selected = null;
        this.stripX = 0;
        audio.click();
        this.refresh();
      });
      c.setData('cat', cat);
      this.tabs.push(c);
    });
  }

  private paintTabs() {
    for (const c of this.tabs) {
      const on = c.getData('cat') === this.cat;
      const bg = c.list[0] as Phaser.GameObjects.Graphics;
      const label = c.list[1] as Phaser.GameObjects.Text;
      bg.clear();
      bg.fillStyle(on ? COLORS.primary : 0xfffaf4, 1);
      bg.fillRoundedRect(-88, -24 + (on ? 0 : 3), 176, 48, 24);
      bg.lineStyle(3, COLORS.ink, 1);
      bg.strokeRoundedRect(-88, -24 + (on ? 0 : 3), 176, 48, 24);
      label.setStyle({ ...displayStyle(17, on ? TEXT.white : TEXT.dark), stroke: on ? '#d65a4c' : '#000000', strokeThickness: on ? 4 : 0 });
      label.setY(on ? -1 : 2);
    }
  }

  // ---------------------------------------------------------------- Carrusel

  private setupDrag() {
    const zone = this.add.zone(CAR_X + (W - CAR_X) / 2, CAR_Y + CARD_H / 2, W - CAR_X, CARD_H + 20).setInteractive();
    zone.setDepth(-1);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y < CAR_Y - 10 || p.x < CAR_X) return;
      this.drag = { down: true, startX: p.x, startStrip: this.stripX, moved: 0 };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.drag.down) return;
      this.drag.moved = Math.max(this.drag.moved, Math.abs(p.x - this.drag.startX));
      this.scrollTo(this.drag.startStrip + (p.x - this.drag.startX));
    });
    this.input.on('pointerup', () => (this.drag.down = false));
    this.input.on('wheel', (_p: unknown, _o: unknown, dx: number, dy: number) => this.scrollTo(this.stripX - (dx || dy)));
  }

  private scrollTo(x: number) {
    const count = this.strip.list.length;
    const width = count * (CARD_W + CARD_GAP);
    const min = Math.min(0, W - CAR_X - 16 - width);
    this.stripX = Phaser.Math.Clamp(x, min, 0);
    this.strip.x = CAR_X + this.stripX;
  }

  /** La oferta de hoy: algo que aún no tienes (ni pistas ni premios), con descuento. */
  private offer(): ShopItem | null {
    const owned = CATALOG.filter((i) => owns(i.id)).map((i) => i.id);
    return offerOf(dateKey(), CATALOG.filter((i) => i.cat !== 'pistas' && !i.prize), owned);
  }

  private priceOf(it: ShopItem) {
    return this.offer()?.id === it.id ? offerPrice(it.price) : it.price;
  }

  private cards() {
    this.strip.removeAll(true);
    const offer = this.offer();
    const list: (ShopItem | 'ad' | 'offer')[] = itemsOf(this.cat).filter((i) => i.id !== offer?.id);
    if (offer) list.unshift('offer');
    if (ads.available()) list.unshift('ad');
    list.forEach((it, i) => {
      const card = it === 'ad' ? this.adCard() : it === 'offer' ? this.itemCard(offer!, true) : this.itemCard(it);
      card.setPosition(i * (CARD_W + CARD_GAP) + CARD_W / 2, CARD_H / 2);
      this.strip.add(card);
    });
    this.scrollTo(this.stripX);
  }

  private cardBase(fill: number, selected: boolean) {
    const g = this.add.graphics();
    g.fillStyle(COLORS.ink, 0.15);
    g.fillRoundedRect(-CARD_W / 2 + 3, -CARD_H / 2 + 6, CARD_W, CARD_H, 22);
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 22);
    g.lineStyle(selected ? 4 : 3, COLORS.ink, 1);
    g.strokeRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 22);
    if (selected) {
      g.lineStyle(4, 0xffd36a, 1);
      g.strokeRoundedRect(-CARD_W / 2 + 6, -CARD_H / 2 + 6, CARD_W - 12, CARD_H - 12, 17);
    }
    return g;
  }

  /** Estado de una cosa: sin comprar, comprada o puesta. */
  private status(it: ShopItem): 'price' | 'prize' | 'equip' | 'equipped' {
    if (it.prize && !owns(it.id)) return 'prize';
    if (it.cat === 'pistas' || !owns(it.id)) return 'price';
    let on = false;
    if (it.cat === 'complementos') on = wornBy(CUSTOMER_KEYS[this.seat]) === it.id;
    else if (it.cat === 'noren') on = currentNoren() === it.id;
    else if (it.kind === 'adorno') on = adornos().includes(it.id);
    else if (it.kind === 'cintas') on = cintas() === it.id;
    else if (it.kind === 'tablero') on = tablero() === it.id;
    return on ? 'equipped' : 'equip';
  }

  private itemCard(it: ShopItem, offer = false) {
    const sel = this.selected === it.id;
    const c = this.add.container(0, 0);
    c.add(this.cardBase(sel || offer ? 0xfff1d6 : 0xfffaf4, sel));
    if (offer) {
      const frame = this.add.graphics();
      frame.lineStyle(4, COLORS.primary, 1);
      frame.strokeRoundedRect(-CARD_W / 2 + 6, -CARD_H / 2 + 6, CARD_W - 12, CARD_H - 12, 17);
      c.add(frame);
    }
    const top = -CARD_H / 2;
    if (it.cat === 'complementos') c.add(this.add.image(0, top + 76, `thumb-${it.id}`).setScale(0.62));
    else if (it.cat === 'decoracion') c.add(this.add.image(0, top + 76, `decor-${it.id}`).setScale(118 / 160));
    else if (it.cat === 'noren') c.add(this.add.image(0, top + 76, `noren-${it.id}`).setScale(0.95));
    else {
      c.add(this.add.image(-6, top + 74, 'icon-pista').setScale(1.1));
      const b = this.add.container(34, top + 104);
      b.add([this.add.circle(0, 0, 22, COLORS.primary).setStrokeStyle(3, COLORS.ink), this.add.text(0, 0, `x${it.amount}`, { ...displayStyle(17, TEXT.white), stroke: '#d65a4c', strokeThickness: 4 }).setOrigin(0.5)]);
      c.add(b);
    }
    if (offer) {
      const r = this.add.container(0, top + 22);
      const rg = this.add.graphics();
      rg.fillStyle(COLORS.primary, 1);
      rg.fillRoundedRect(-72, -15, 144, 30, 15);
      rg.lineStyle(2.6, COLORS.ink, 1);
      rg.strokeRoundedRect(-72, -15, 144, 30, 15);
      r.add([rg, this.add.text(0, 0, t('offerDay'), { ...displayStyle(14, TEXT.white), stroke: '#d65a4c', strokeThickness: 4 }).setOrigin(0.5)]);
      const pct = this.add.container(CARD_W / 2 - 28, top + 62).setAngle(14);
      pct.add([this.add.circle(0, 0, 23, 0xffd36a).setStrokeStyle(2.6, COLORS.ink), this.add.text(0, 0, '-30%', displayStyle(13)).setOrigin(0.5)]);
      c.add([r, pct]);
      c.add(this.add.text(0, CARD_H / 2 - 50, t('offerLeft', { h: 24 - new Date().getHours() }), textStyle(12, TEXT.soft)).setOrigin(0.5));
    } else if (it.special || it.prize) {
      const r = this.add.container(CARD_W / 2 - 40, top + 20).setAngle(10);
      const rg = this.add.graphics();
      rg.fillStyle(0xffd36a, 1);
      rg.fillRoundedRect(-40, -13, 80, 26, 13);
      rg.lineStyle(2.4, COLORS.ink, 1);
      rg.strokeRoundedRect(-40, -13, 80, 26, 13);
      r.add([rg, this.add.text(0, 0, t(it.prize ? 'prizeTag' : 'special'), displayStyle(12)).setOrigin(0.5)]);
      c.add(r);
    }
    c.add(this.add.text(0, CARD_H / 2 - (offer ? 70 : 58), itemName(it), { ...textStyle(14), wordWrap: { width: CARD_W - 16 } }).setOrigin(0.5));
    c.add(this.tag(it, sel, offer));
    c.setSize(CARD_W, CARD_H).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => {
      if (this.drag.moved > 10) return;
      this.onCard(it);
    });
    return c;
  }

  /** Etiqueta de abajo: precio, «Ponerlo» o «Puesto». */
  private tag(it: ShopItem, sel: boolean, offer = false) {
    const st = this.status(it);
    const c = this.add.container(0, CARD_H / 2 - 24);
    const g = this.add.graphics();
    const w = 120;
    const fill = st === 'equipped' ? COLORS.green : st === 'equip' ? 0xfffaf4 : sel ? COLORS.primary : 0xfff6c9;
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-w / 2, -18, w, 36, 18);
    g.lineStyle(2.6, COLORS.ink, 1);
    g.strokeRoundedRect(-w / 2, -18, w, 36, 18);
    c.add(g);
    if (st === 'prize') {
      c.add(this.add.text(0, 1, t('prizeHow'), { ...textStyle(11), wordWrap: { width: w - 10 } }).setOrigin(0.5));
    } else if (st === 'price') {
      const white = sel;
      if (offer) c.add(this.add.text(-40, 1, String(it.price), textStyle(15, sel ? TEXT.white : TEXT.soft)).setOrigin(0.5));
      if (offer) {
        const strike = this.add.graphics();
        strike.lineStyle(2, sel ? 0xffffff : 0xa08578, 1);
        strike.lineBetween(-52, 1, -28, 1);
        c.add(strike);
      }
      c.add(this.add.image(offer ? -14 : -30, 0, 'drop').setScale(0.3));
      c.add(this.add.text(offer ? 0 : -14, 1, String(this.priceOf(it)), { ...displayStyle(19, white ? TEXT.white : TEXT.dark), stroke: '#d65a4c', strokeThickness: white ? 4 : 0 }).setOrigin(0, 0.5));
    } else {
      const on = st === 'equipped';
      c.add(this.add.text(0, 1, t(on ? 'shopEquipped' : 'shopEquip'), { ...displayStyle(16, on ? TEXT.white : TEXT.dark), stroke: '#5f9e5c', strokeThickness: on ? 4 : 0 }).setOrigin(0.5));
    }
    return c;
  }

  private adCard() {
    const left = adDropsLeft();
    const c = this.add.container(0, 0);
    c.add(this.cardBase(0xdff1ff, false));
    c.add(this.add.image(-24, -36, 'drop').setScale(0.75));
    c.add(this.add.image(30, -26, 'drop').setScale(0.55));
    c.add(this.add.text(0, CARD_H / 2 - 62, t('shopFreeDrops', { n: left }), { ...textStyle(14), wordWrap: { width: CARD_W - 16 } }).setOrigin(0.5));
    const b = this.add.container(0, CARD_H / 2 - 24);
    const g = this.add.graphics();
    g.fillStyle(left ? 0x6fb8e6 : 0xe6dcd2, 1);
    g.fillRoundedRect(-66, -18, 132, 36, 18);
    g.lineStyle(2.6, COLORS.ink, 1);
    g.strokeRoundedRect(-66, -18, 132, 36, 18);
    b.add([g, this.add.text(0, 1, left ? `▶ +${AD_DROPS}` : t('shopNoMoreAds'), { ...displayStyle(left ? 17 : 13, left ? TEXT.white : TEXT.soft), stroke: '#3f86bf', strokeThickness: left ? 4 : 0 }).setOrigin(0.5)]);
    c.add(b);
    c.setSize(CARD_W, CARD_H).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => {
      if (this.drag.moved > 10 || !left) return;
      this.watchAd();
    });
    return c;
  }

  // ---------------------------------------------------------------- Acciones

  private onCard(it: ShopItem) {
    audio.click();
    // Primer toque: probarlo. Segundo toque: comprarlo o ponérselo.
    if (this.selected !== it.id) {
      this.selected = it.id;
      if (it.cat === 'complementos') this.customers[this.seat].expect();
      this.refresh();
      return;
    }
    const st = this.status(it);
    if (st === 'prize') this.toast(t('prizeHow'));
    else if (st === 'price') this.askBuy(it);
    else this.toggleEquip(it, st === 'equipped');
  }

  private toggleEquip(it: ShopItem, on: boolean) {
    const key = CUSTOMER_KEYS[this.seat];
    if (it.cat === 'complementos') setWear(key, on ? null : it.id);
    else if (it.cat === 'noren') setNoren(on ? 'clasico' : it.id);
    else if (it.kind === 'adorno') toggleAdorno(it.id);
    else if (it.kind === 'cintas') setCintas(on ? null : it.id);
    else if (it.kind === 'tablero') setTablero(on ? null : it.id);
    vibrate(8);
    if (!on) this.customers[this.seat].chew(false);
    this.refresh();
  }

  private askBuy(it: ShopItem) {
    const have = drops();
    const price = this.priceOf(it);
    if (have < price) {
      this.toast(`${t('shopMissing', { n: price - have })}${ads.available() && adDropsLeft() ? '' : `\n${t('shopEarn')}`}`);
      audio.yuck();
      return;
    }
    const { box, close } = openModal(this, 640, 400);
    box.add(this.add.text(0, -140, t('shopConfirm', { name: itemName(it) }), { ...displayStyle(28), wordWrap: { width: 560 } }).setOrigin(0.5));
    const img = it.cat === 'complementos' ? `thumb-${it.id}` : it.cat === 'decoracion' ? `decor-${it.id}` : it.cat === 'noren' ? `noren-${it.id}` : 'icon-pista';
    box.add(this.add.image(-90, -20, img).setScale(it.cat === 'complementos' ? 0.6 : it.cat === 'noren' ? 0.95 : 0.8));
    box.add(this.add.image(40, -20, 'drop').setScale(0.55));
    box.add(this.add.text(70, -20, String(price), displayStyle(44)).setOrigin(0, 0.5));
    box.add(new Button(this, 130, 110, t('shopBuy'), { width: 240, height: 80, size: 32, onClick: () => { close(); this.buy({ ...it, price }); } }));
    box.add(secondaryButton(this, -140, 110, t('shopCancel'), () => close(), 220));
  }

  private buy(it: ShopItem) {
    const err = buyItem(it);
    if (err) return;
    audio.golden();
    vibrate([20, 40, 20]);
    // Lo comprado se pone solo (las pistas se guardan para cuando hagan falta).
    if (it.cat === 'pistas') this.toast(`${t('shopBought')} ${t('shopHintsOwned', { n: bonusHints() })}`);
    else {
      this.toggleEquip(it, false);
      this.toast(t('shopBought'));
    }
    this.customers.forEach((cu, i) => this.time.delayedCall(i * 90, () => cu.celebrate()));
    this.sparkles.explode(24, SEATS[this.seat], COUNTER_Y - 120);
    this.refresh();
  }

  private watchAd() {
    const cover = this.add.container(0, 0).setDepth(400);
    cover.add(this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.75).setInteractive());
    if (ads.isTest()) cover.add(this.add.text(W / 2, H / 2, t('adPlaying'), textStyle(36, TEXT.white)).setOrigin(0.5));
    audio.click();
    void ads.rewarded().then((ok) => {
      cover.destroy();
      if (!ok) return this.toast(t('adFailed'));
      const got = claimAdDrops();
      if (!got) return;
      audio.golden();
      this.sparkles.explode(20, W - 150, 60);
      this.toast(t('dropsWon', { n: got }));
      this.refresh();
    });
  }

  private toast(text: string) {
    const c = this.add.container(640, 400).setDepth(300);
    const label = this.add.text(0, 0, text, { ...textStyle(22, TEXT.white), wordWrap: { width: 560 } }).setOrigin(0.5);
    const h = label.height + 28;
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.ink, 0.94);
    bg.fillRoundedRect(-310, -h / 2, 620, h, Math.min(h / 2, 28));
    c.add([bg, label]);
    this.tweens.add({ targets: c, alpha: { from: 0, to: 1 }, y: 390, duration: 200 });
    this.tweens.add({ targets: c, alpha: 0, delay: 2200, duration: 300, onComplete: () => c.destroy() });
  }

  private refresh() {
    this.paintTabs();
    this.paintBar();
    this.cards();
  }
}

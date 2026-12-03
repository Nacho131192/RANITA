// Paleta, tamaños y tipografía del juego.

export const W = 1280;
export const H = 720;

export const COLORS = {
  /** Contorno color cacao de todos los dibujos y botones. */
  ink: 0x5a3f37,
  bg: 0xfff4e8,
  bgDark: 0xf5dcc8,
  panel: 0xfff6ec,
  panelEdge: 0xe8c9a8,
  belt: 0x8a6a60,
  beltEdge: 0x5a3f37,
  chevron: 0xfde9d6,
  switchFixed: 0xffd2dc,
  switchFixedDark: 0xe0a6b4,
  switchAlt: 0xbcd9ff,
  switchAltDark: 0x8fb4e6,
  switchFilter: 0xfbe3b0,
  switchFilterDark: 0xe0bf7a,
  crate: 0xe2b77c,
  crateDark: 0xa9784a,
  crateInside: 0x7a5434,
  frog: 0x8cc58a,
  frogDark: 0x5f9e5c,
  frogBelly: 0xd6efcf,
  frog2: 0xf2b45a,
  frog2Dark: 0xbf8432,
  frog2Belly: 0xfbe0b0,
  cheek: 0xffa4b0,
  basket: 0xd9a873,
  basketDark: 0xa8723f,
  jar: 0xffd36e,
  jarDark: 0xd9a838,
  text: 0x5a3f37,
  white: 0xffffff,
  primary: 0xff7a6b,
  primaryDark: 0xd65a4c,
  secondary: 0xfffaf4,
  green: 0x8cc58a,
  greenDark: 0x5f9e5c,
  star: 0xffd36a,
  starOff: 0xefe2d6,
  danger: 0xff6b6b,
  gold: 0xffcf3a,
};

export const TEXT = {
  dark: '#5a3f37',
  soft: '#a08578',
  white: '#ffffff',
  danger: '#e0503f',
};

/** Letra del texto (redondeada) y de los títulos (gordita, de pastelería). Se cargan en index.html. */
export const FONT = '"Zen Maru Gothic", "Trebuchet MS", "Segoe UI", Arial, sans-serif';
export const DISPLAY = '"Mochiy Pop One", "Zen Maru Gothic", "Trebuchet MS", sans-serif';

export function textStyle(size: number, color = TEXT.dark, bold = true): Phaser.Types.GameObjects.Text.TextStyle {
  return { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: bold ? '900' : '700', align: 'center' };
}

/** Títulos y botones: letra gordita. */
export function displayStyle(size: number, color = TEXT.dark): Phaser.Types.GameObjects.Text.TextStyle {
  return { fontFamily: DISPLAY, fontSize: `${size}px`, color, fontStyle: 'normal', align: 'center' };
}

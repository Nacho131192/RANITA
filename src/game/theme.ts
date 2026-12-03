// Paleta, tamaños y tipografía del juego.

export const W = 720;
export const H = 1280;

export const COLORS = {
  bg: 0xdff0da,
  bgDark: 0xc8e4c0,
  panel: 0xfffaf0,
  panelEdge: 0xe8dcc4,
  belt: 0xcbb9a4,
  beltEdge: 0xa8937c,
  chevron: 0xfff6e8,
  switchFixed: 0xff9a76,
  switchFixedDark: 0xd96f4c,
  switchAlt: 0x5fc2bd,
  switchAltDark: 0x3a948f,
  switchFilter: 0xb59cf0,
  switchFilterDark: 0x8a6fcc,
  crate: 0xe2b77c,
  crateDark: 0xa9784a,
  crateInside: 0x7a5434,
  frog: 0x7fcf6a,
  frogDark: 0x4e9b45,
  frogBelly: 0xc4ebb0,
  frog2: 0xf2b45a,
  frog2Dark: 0xbf8432,
  frog2Belly: 0xfbe0b0,
  cheek: 0xff9fb0,
  basket: 0xd9a066,
  basketDark: 0xa8723f,
  jar: 0xffd36e,
  jarDark: 0xd9a838,
  text: 0x3d3a35,
  white: 0xffffff,
  primary: 0xff8a65,
  primaryDark: 0xd8653f,
  secondary: 0xfffaf0,
  star: 0xffc83d,
  starOff: 0xd8d2c4,
  danger: 0xe2604a,
  gold: 0xffcf3a,
};

export const TEXT = {
  dark: '#3d3a35',
  soft: '#7a7366',
  white: '#ffffff',
  danger: '#d9503a',
};

export const FONT = '"Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export function textStyle(size: number, color = TEXT.dark, bold = true): Phaser.Types.GameObjects.Text.TextStyle {
  return { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: bold ? 'bold' : 'normal', align: 'center' };
}

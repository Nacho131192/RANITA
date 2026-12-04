// Uso: npx vite-node scripts/portadas-crazygames.ts <carpeta>  (luego se pasan a PNG con Playwright).
// Genera el SVG de las portadas de CrazyGames (se rasterizan con Playwright).
import { customerSvg, pieceSvg, norenSvg, accessorySvg, ACCESSORIES, INK } from '../src/game/art';
import { writeFileSync } from 'node:fs';
const inner = (s: string) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const vb = (s: string) => s.match(/viewBox="([^"]+)"/)![1].split(' ').map(Number);
/** Coloca un dibujo (su viewBox) en x,y con ancho w. */
function place(svgText: string, x: number, y: number, w: number) {
  const [vx, vy, vw] = vb(svgText);
  const k = w / vw;
  return `<g transform="translate(${x} ${y}) scale(${k}) translate(${-vx} ${-vy})">${inner(svgText)}</g>`;
}
function cust(key: any, mood: any, x: number, y: number, w: number, acc?: string) {
  let s = place(customerSvg(key, mood), x, y, w);
  if (acc) { const a = ACCESSORIES[acc]; const [bx, by, bw] = a.box; const k = w / 200; s += place(accessorySvg(acc, 'front'), x + bx * k, y + by * k, bw * k); }
  return s;
}
const waves = `<pattern id="w" width="56" height="28" patternUnits="userSpaceOnUse"><path d="M0 28 A28 28 0 0 1 56 28 M10 28 A18 18 0 0 1 46 28 M20 28 A8 8 0 0 1 36 28" fill="none" stroke="#ff9a8c" stroke-width="2.4" opacity=".55"/></pattern>`;
const glow = `<radialGradient id="g" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#ffb3a4"/><stop offset="1" stop-color="#ff7a6b"/></radialGradient>`;
function flaps(W: number) { const n = Math.ceil(W / 160); return Array.from({ length: n }, (_, i) => `<path d="M${i * 160 + 4} 0 H${i * 160 + 156} V70 Q${i * 160 + 80} 86 ${i * 160 + 4} 70Z" fill="${i % 2 ? '#8a94d2' : '#7b86c9'}" stroke="${INK}" stroke-width="4"/><circle cx="${i * 160 + 80}" cy="36" r="15" fill="#fffaf4" opacity=".9"/>`).join(''); }
function title(x: number, y: number, size: number) {
  const t = 'Antojitos';
  const cols = ['#ff7a6b', '#7d9be6', '#f2c14e', '#8cc58a', '#ff9fb4', '#7d9be6', '#f2c14e', '#8cc58a', '#ff7a6b'];
  const letters = t.split('').map((ch, i) => `<tspan fill="${cols[i]}">${ch}</tspan>`).join('');
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Mochiy Pop One" font-size="${size}" stroke="${INK}" stroke-width="${size * 0.13}" paint-order="stroke" stroke-linejoin="round" style="filter:drop-shadow(0 ${size * 0.06}px 0 ${INK})">${letters}</text>`;
}
function counter(W: number, y: number, h: number) {
  return `<rect x="0" y="${y}" width="${W}" height="${h}" fill="#e3b98d" stroke="${INK}" stroke-width="5"/><rect x="0" y="${y + 26}" width="${W}" height="${h - 26}" fill="#d9a873"/>
    <rect x="-10" y="${y + 40}" width="${W + 20}" height="76" rx="38" fill="${INK}"/><rect x="-10" y="${y + 45}" width="${W + 20}" height="66" rx="33" fill="#8a6a60"/><rect x="-10" y="${y + 62}" width="${W + 20}" height="32" fill="#9c7b70"/>`;
}
function belt(W: number, y: number, kinds: string[], w: number) {
  return kinds.map((k, i) => place(pieceSvg(k as any), 40 + i * (W / kinds.length), y, w)).join('');
}
function cover(W: number, H: number, layout: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${waves}${glow}</defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#w)"/>${flaps(W)}${layout}</svg>`;
}
const L = cover(1920, 1080, `${title(960, 330, 230)}
  ${cust('kenta', 'chew', 250, 470, 360, 'hachimaki')}${cust('tanaka', 'open', 600, 420, 400, 'gorro')}${cust('mika', 'idle', 960, 430, 400, 'lazo')}${cust('haru', 'chew', 1330, 470, 360)}
  ${counter(1920, 820, 260)}${belt(1920, 838, ['salmon', 'tamago', 'toro', 'atun', 'pepino', 'salmon'], 150)}`);
const P = cover(800, 1200, `${title(400, 330, 122)}
  ${cust('tanaka', 'open', 20, 470, 420, 'gorro')}${cust('mika', 'chew', 380, 510, 390, 'lazo')}
  ${counter(800, 940, 260)}${belt(800, 958, ['salmon', 'toro', 'tamago'], 150)}`);
const S = cover(800, 800, `${title(400, 235, 120)}
  ${cust('tanaka', 'open', 90, 280, 320, 'gorro')}${cust('mika', 'chew', 410, 300, 300, 'lazo')}
  ${counter(800, 640, 160)}${belt(800, 652, ['salmon', 'toro', 'tamago'], 125)}`);
writeFileSync(process.argv[2] + '/portada-1920x1080.svg', L);
writeFileSync(process.argv[2] + '/portada-800x1200.svg', P);
writeFileSync(process.argv[2] + '/portada-800x800.svg', S);
// Fondo del vídeo vertical (1080 × 1620): el título arriba, la barra abajo y un hueco en medio para la partida.
const V = cover(1080, 1620, `${title(540, 400, 170)}
  <rect x="0" y="540" width="1080" height="640" fill="#fff4e8" opacity=".0"/>
  ${counter(1080, 1290, 330)}${belt(1080, 1310, ['salmon', 'toro', 'tamago', 'atun'], 170)}`);
writeFileSync(process.argv[2] + '/fondo-vertical.svg', V);

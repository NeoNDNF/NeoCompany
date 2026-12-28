// A arte das telas do mundo novo: o mapa, os marcos de cada lugar, o selo dos ranks sem fim e o acampamento de um homem só.
import * as S from './sprites.js';
import * as D from './data.js';
import * as N from './neo.js';
import { S as solid } from './sprites.js';
import { PROPS8 } from './neolands.js';
import { F, L, at, lum, el, twin } from './ruinlands.js';
import { hunterBig } from './scenes.js';
import { fire, vgrad } from './ruintale.js';
import { MARKS } from './neoforge.js';
import { seal } from './kit.js';

const { sin, cos, min, max, abs, PI, floor } = Math, TAU = PI * 2, { mix, dark, lite, alpha, INK } = S, f1 = v => +v.toFixed(1);

// ---------- selo do rank ----------
// Cada família tem um contorno e um sinal; os losangos embaixo contam o degrau.
export const SHAPE = [
  'M32 4L50 9L59 25L56 45L41 58L20 57L6 43L5 22L17 8z',
  'M32 3L55 16L60 34L48 54L32 61L16 54L4 34L9 16z',
  'M32 2L41 13L58 12L52 28L61 42L45 46L32 62L19 46L3 42L12 28L6 12L23 13z',
  'M32 2L38 12L50 5L49 18L62 20L54 31L62 43L49 45L50 58L38 51L32 62L26 51L14 58L15 45L2 43L10 31L2 20L15 18L14 5L26 12z',
  'M32 3L39 14L52 6L51 21L61 24L55 38L51 57L13 57L9 38L3 24L13 21L12 6L25 14z',
  'M32 1L37 11L46 4L47 15L58 13L54 23L63 28L55 34L61 43L51 44L52 55L42 51L38 61L32 53L26 61L22 51L12 55L13 44L3 43L9 34L1 28L10 23L6 13L17 15L18 4L27 11z',
  'M32 1L43 8L56 8L56 21L63 32L56 43L56 56L43 56L32 63L21 56L8 56L8 43L1 32L8 21L8 8L21 8z'];
export const SIGN = [
  'M22 12L36 12L36 32L51 40L52 47L20 47L20 38L23 33zM20 49.500L52 49.500L52 53L20 53zM24 16L24 20L34 20L34 16z',
  'M12 32C20 19 44 19 52 32C44 45 20 45 12 32zM32 24a8 8 0 1 0 .01 0zM32 27.500L34 32L32 38L30 32z',
  'M30 12L34 12L34 50L30 50zM34 16C46 14 50 22 48 34C43 29 38 28 34 29zM30 16C22 16 18 21 18 28C22 25 26 25 30 27z',
  'M20 14C26 22 26 36 18 48C30 42 32 26 20 14zM33 12C39 21 39 38 31 51C43 44 45 24 33 12zM45 16C50 24 50 34 44 44C54 38 55 25 45 16z',
  'M14 22L23 31L32 14L41 31L50 22L46 45L18 45zM18 48L46 48L46 51L18 51z',
  'M32 20a12 12 0 1 0 .01 0zM30.500 8L33.500 8L33 16L31 16zM30.500 56L33.500 56L33 48L31 48zM8 30.500L16 31L16 33L8 33.500zM56 30.500L48 31L48 33L56 33.500zM14 15L21 20L19.500 21.500zM50 15L43 20L44.500 21.500zM14 49L21 44L19.500 42.500zM50 49L43 44L44.500 42.500z',
  'M10 32C10 20 24 20 32 29C40 20 54 20 54 32C54 44 40 44 32 35C24 44 10 44 10 32zM16 32C16 38 23 38 28 32C23 26 16 26 16 32zM36 32C41 38 48 38 48 32C48 26 41 26 36 32z'];
export function seal7(i, size = 2.6) {
  const k = N.famOf(i), Z = N.FAM[k], n = N.tierIn(i), pips = k < 6 ? Array.from({ length: 5 }, (_, j) => `<path d="M${14 + j * 9} 66l3.4 4-3.4 4-3.4-4z" fill="${j < n ? Z.c : '#141c22'}" stroke="#05080a" stroke-width="1.3"/>`).join('') : `<text x="32" y="75" text-anchor="middle" font-family="Barlow,sans-serif" font-weight="700" font-size="12" fill="${Z.c}" stroke="#05080a" stroke-width="2.6" paint-order="stroke">${N.roman(min(3999, n))}</text>`, id = `s7${k}`;
  return `<svg class="seal s7" style="width:${size}rem;height:${size * 78 / 64}rem" viewBox="0 0 64 78" role="img" aria-label="${N.rankName(i)}"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${lite(Z.c, 0.42)}"/><stop offset=".5" stop-color="${Z.c}"/><stop offset="1" stop-color="${Z.c2}"/></linearGradient></defs><path d="${SHAPE[k]}" fill="${Z.c2}" stroke="#05080a" stroke-width="2.600" stroke-linejoin="round"/><path d="${SHAPE[k]}" fill="url(#${id})" transform="translate(32 32) scale(.86) translate(-32 -32)"/><path d="${SHAPE[k]}" fill="${dark(Z.c2, 0.45)}" transform="translate(32 32) scale(.7) translate(-32 -32)"/><path d="${SIGN[k]}" fill="${lite(Z.c, 0.3)}" fill-rule="evenodd" transform="translate(32 32) scale(.8) translate(-32 -32)"/>${pips}</svg>`;
}

// ---------- marcos do mapa ----------
const prop = (c, b, v, x, y, s, fl = 1) => { c.save(); c.translate(x, y); c.scale(s * fl, s); PROPS8[D.BIOMES[b].prop](c, v, D.BIOMES[b]); c.restore(); };
const ground = (c, col, w = 58, h = 15) => { F(c, el(0, 4, w, h), dark(col, 0.45)); F(c, el(0, 1, w, h), col); F(c, el(-5, -1, w * 0.8, h * 0.66), lite(col, 0.09)); };
const poster = (c, x, y, r, k, t) => at(c, x, y, r + sin(t * 1.3 + x) * 0.02, () => { solid(c, 'M-10 -14L10 -14L9 14L-9 13z', '#e8d8b0', { lw: 1.4, ox: 0 }); S.blit(c, S.sprite(k, 1, '', 1), 0, 8, 1, 0.24, 0.24); F(c, 'M-6 9.500L6 9.500L6 11L-6 11z', '#8a2a1a'); F(c, el(0, -12, 1.6, 1.6), '#a83a2a'); });
export function landmark(c, k, t, o = {}) { // desenhado em volta do pé, com 120 de largura
  const b = +k; if (b >= 0) { const B = D.BIOMES[N.NB + b]; ground(c, B.f1); const id = N.NB + b;
    if (b === 0) { lum(c, 0, -44, 60, B.glow, 0.5); prop(c, id, 2, -30, -4, 0.62); prop(c, id, 2, 31, -5, 0.56, -1); solid(c, 'M-13 2L-11 -52L11 -52L13 2z', '#5a3a50', { ox: -4 }); solid(c, 'M-16 -52L0 -82L16 -52z', '#a8503a', { ox: -4 }); const bl = t % 4.2 > 4; solid(c, bl ? 'M-9 -40C-4 -38 4 -38 9 -40C4 -37 -4 -37 -9 -40z' : 'M-9 -40C-4 -48 4 -48 9 -40C4 -32 -4 -32 -9 -40z', '#fff2d8', { lw: 1.3, ox: 0 }); if (!bl) { F(c, el(f1(sin(t * 0.8) * 3), -40, 3.2, 4), '#d8741a'); F(c, el(f1(sin(t * 0.8) * 3), -40, 1.2, 3.2), INK); } prop(c, id, 0, 6, 9, 0.5); }
    if (b === 1) { prop(c, id, 0, -27, -4, 0.8); prop(c, id, 0, 27, -4, 0.8, -1); prop(c, id, 1, 0, 3, 1.18); at(c, 0, -57, 0, () => { L(c, 'M0 8L0 -26', INK, 4); L(c, 'M0 8L0 -26', '#c8b088', 2); const s = sin(t * 2.4) * 2.4; solid(c, `M1 -25C10 ${f1(-29 + s)} 16 ${f1(-20 - s)} 27 ${f1(-25 + s)}L25 ${f1(-11 + s)}C16 ${f1(-8 - s)} 9 ${f1(-15 + s)} 1 -11z`, '#3a62a8', { lw: 1.5 }); }); }
    if (b === 2) { prop(c, id, 0, -20, -2, 0.92); for (const [x, y] of [[8, -56], [48, -48]]) { L(c, `M${x} 0L${x} ${y}`, INK, 5); L(c, `M${x} 0L${x} ${y}`, '#8a5a40', 2.8); } L(c, 'M8 -54Q28 -44 48 -46', '#f0dccc', 1.4); for (const [x, s] of [[13, 0], [29, 2]]) { const f = sin(t * 1.8 + s) * 3; solid(c, `M${x} -50L${x + 13} -48C${f1(x + 15 + f)} -36 ${x + 11} -28 ${f1(x + 14 + f)} -16L${f1(x + 1 + f)} -18C${x + 3} -30 ${f1(x - 2 + f)} -38 ${x} -50z`, s ? '#ffc8d8' : '#fff4f4', { lw: 1.4 }); } }
    if (b === 3) { lum(c, 0, -40, 58, B.glow, 0.45); for (const d of [-1, 1]) { solid(c, `M${d * 32} 2L${d * 31} -46L${d * 19} -46L${d * 18} 2z`, '#3f6156', { ox: -3 }); solid(c, `M${d * 34} -46L${d * 25} -72L${d * 16} -46z`, '#2a463c', { ox: -3 }); } solid(c, 'M-20 3L-20 -40L0 -62L20 -40L20 3z', '#4f7568', { ox: -5 }); F(c, 'M-7 3L-7 -12C-7 -22 7 -22 7 -12L7 3z', '#0a1613'); F(c, el(0, -36, 7.4, 7.4), '#0a1613'); F(c, el(0, -36, 5.6, 5.6), mix(B.glow, '#ffffff', 0.2 + 0.2 * sin(t * 2))); for (const a of [0, 1, 2]) at(c, 0, -36, a * PI / 3, () => L(c, 'M-6 0L6 0', '#0a1613', 1.3)); L(c, 'M-4 -9L4 -3M4 -9L-4 -3', '#c8a84a', 1.8); prop(c, id, 0, 0, 13, 0.38); }
    if (b === 4) { prop(c, id, 0, -4, -4, 1.12); prop(c, id, 1, 22, 5, 0.86); prop(c, id, 2, -36, 3, 0.72); }
    if (b === 5) { lum(c, 0, -44, 66, B.glow, 0.6); for (const [x, h, w] of [[-34, 44, 9], [34, 44, 9], [-21, 62, 10], [21, 62, 10]]) { solid(c, `M${x - w} 2L${x - w} ${-h}L${x + w} ${-h}L${x + w} 2z`, '#4a3a78', { ox: -4 }); solid(c, `M${x - w - 2} ${-h}L${x} ${-h - 24}L${x + w + 2} ${-h}z`, '#2c2150', { ox: -4 }); F(c, el(x, -h + 12, 2, 4), '#ffd24a'); } solid(c, 'M-14 4L-14 -72L14 -72L14 4z', '#5f4c98', { ox: -5 }); solid(c, 'M-18 -72L-20 -92L-9 -80L0 -100L9 -80L20 -92L18 -72z', '#ffd24a', { ox: -4, lw: 1.7 }); F(c, el(0, -80, 2.6, 3.2), '#c02a4a'); solid(c, 'M-8 4L-8 -16C-8 -28 8 -28 8 -16L8 4z', '#120a20', { lw: 1.4 }); L(c, 'M0 -56L0 -30M-6 -49L6 -49', '#e8e0f4', 2.6); lum(c, 0, -44, 20, '#ff4a6a', 0.4 + 0.3 * sin(t * 3)); }
    return; }
  if (k === 'mina') { ground(c, '#5a4632'); solid(c, 'M-46 4C-50 -30 -28 -58 0 -60C30 -60 50 -30 46 4z', '#6a5038', { ox: -7 }); L(c, 'M-30 -30L-22 -40M20 -48L32 -34M-38 -8L-32 -16', '#8a6a48', 2.4); F(c, 'M-20 4L-20 -26C-20 -40 20 -40 20 -26L20 4z', '#120a04'); lum(c, 0, -10, 34, '#ffc83d', 0.75 + 0.15 * sin(t * 4)); for (const x of [-21, 15]) solid(c, `M${x} 5L${x} -32L${x + 6} -32L${x + 6} 5z`, '#9a6a40', { lw: 1.6, ox: -2 }); solid(c, 'M-27 -30L27 -30L25 -38L-25 -38z', '#b07c4c', { lw: 1.6 }); L(c, 'M-10 2L-26 13M10 2L22 13', '#8a94a0', 2.2); const u = sin(t * 0.9) * 5; at(c, u - 4, 7, 0, () => { solid(c, 'M-15 -5L15 -5L11 -19L-11 -19z', '#5a6470', { lw: 1.6, sy: -1 }); solid(c, 'M-17 -19L17 -19L12 -5L-12 -5z', '#7a8694', { lw: 1.6, ox: -3 }); for (const [x, y, r] of [[-8, -21, 5], [1, -24, 6], [9, -20, 4.6]]) solid(c, el(x, y, r, r * 0.86), '#ffcf4a', { lw: 1.3 }); for (const x of [-8, 8]) solid(c, el(x, -2, 4, 4), '#3a4048', { lw: 1.3 }); }); for (let i = 0; i < 3; i++) twin(c, -12 + i * 13, -16 - i * 5, 2 + 2 * abs(sin(t * 2.4 + i * 2)), '#fff4c0'); return; }
  if (k === 'colosso') { ground(c, '#4a5f66'); const s = sin(t * 0.9) * 3; at(c, 2, -4, 0.02 * sin(t * 0.9), () => { solid(c, `M-20 4L-22 -26L-6 -28L-4 4z`, '#7f979c', { ox: -4 }); solid(c, `M5 4L6 -28L22 -26L21 4z`, '#7f979c', { ox: -4 }); solid(c, 'M-26 -22L-30 -56C-22 -72 22 -72 30 -56L26 -22L0 -16z', '#9ab4b8', { ox: -8 }); solid(c, `M-30 -58L-44 -44L-40 ${f1(-16 + s)}L-28 ${f1(-14 + s)}L-26 -44z`, '#8aa4a8', { ox: -4 }); solid(c, `M30 -58L44 -44L41 ${f1(-14 - s)}L29 ${f1(-16 - s)}L26 -44z`, '#8aa4a8', { ox: -4 }); solid(c, 'M-13 -66L-15 -84L-6 -92L8 -92L15 -82L13 -66L0 -62z', '#a8c0c2', { ox: -4 }); for (const x of [-5.500, 5.500]) { lum(c, x, -78, 11, '#8fd8ff', 0.9); F(c, el(x, -78, 2.6, 2), '#e8fbff'); } L(c, 'M-8 -56L-2 -44L-8 -34M12 -58L16 -48', '#5a7278', 2); F(c, 'M-28 -56C-20 -68 -4 -70 4 -66C-4 -62 -18 -58 -24 -50zM8 -90L15 -83L10 -80z', '#7fa05a'); }, 0.95); for (const [x, y, z] of [[-42, 6, 0.36], [44, 7, 0.32]]) prop(c, N.LAND.colosso, 1, x, y, z); return; }
  if (k === 'abismo') { F(c, el(0, -2, 58, 24), '#2a2450'); F(c, el(0, -3, 52, 21), '#4a4088'); for (let i = 0; i < 6; i++) { const q = 1 - i * 0.155; F(c, el(0, -3 + i * 2.4, 47 * q, 18 * q), mix('#38307a', '#05030c', i / 4 > 1 ? 1 : i / 4)); } c.save(); c.translate(0, 4); c.scale(1, 0.4); for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * (0.9 - i * 0.012), r = 8 + i * 1.5; c.globalAlpha = 0.4 + 0.6 * abs(sin(i * 3 + t)); F(c, el(f1(cos(a) * r), f1(sin(a) * r), 1.3, 2.6), i % 3 ? '#b8a8ff' : '#ffffff'); } c.restore(); c.globalAlpha = 1; lum(c, 0, 0, 40, '#8f7aff', 0.5); for (let i = 0; i < 6; i++) { const u = (t * 0.22 + i / 6) % 1; at(c, sin(i * 2.4) * 30, -6 - u * 56, i + t, () => { c.globalAlpha = sin(u * PI); solid(c, 'M-4 -3L3 -5L5 2L-2 5z', '#5a4f9a', { lw: 1.2 }); }); } c.globalAlpha = 1; for (const [x, y] of [[-50, 2], [47, 4], [-22, 16], [26, 15]]) solid(c, `M${x - 7} ${y + 4}L${x - 4} ${y - 9}L${x + 4} ${y - 12}L${x + 8} ${y + 4}z`, '#3a3468', { lw: 1.5 }); return; }
  if (k === 'caca') { ground(c, '#5a4a3a', 46); for (const x of [-34, 29]) solid(c, `M${x} 4L${x} -62L${x + 6} -62L${x + 6} 4z`, '#7a5434', { ox: -2 }); solid(c, 'M-42 -50L42 -50L42 -12L-42 -12z', '#8f6540', { ox: -6 }); L(c, 'M-41 -37L41 -37M-41 -25L41 -25', '#6a4628', 1.6); solid(c, 'M-47 -50L0 -70L47 -50L42 -46L0 -63L-42 -46z', '#a84a34', { lw: 1.6 }); const W = o.want || ['lobo', 'golem', 'furia']; poster(c, -26, -30, -0.06, W[0] || 'golem', t); poster(c, 0, -29, 0.03, W[1] || 'golem', t); poster(c, 26, -31, 0.07, W[2] || 'golem', t); lum(c, -31, -58, 16, '#ffb04a', 0.9); return; }
  if (k === 'tumulo') { ground(c, '#4e5a50'); lum(c, 0, -26, 58, '#cfe8d8', 0.5); solid(c, 'M-42 4L-38 -5L38 -5L42 4z', '#7a867a'); solid(c, 'M-32 -5L-32 -42L32 -42L32 -5z', '#8f9c8f', { ox: -6 }); for (const x of [-27, -13, 7, 21]) solid(c, `M${x} -5L${x} -40L${x + 6} -40L${x + 6} -5z`, '#b4c0b2', { lw: 1.4, ox: -2 }); solid(c, 'M-39 -42L0 -66L39 -42z', '#a4b0a4', { ox: -6 }); F(c, 'M-6 -5L-6 -27L6 -27L6 -5z', '#0e1510'); lum(c, 0, -14, 15, '#eafff0', 0.7 + 0.2 * sin(t * 2)); solid(c, 'M-12 -64L-14 -80L-6 -73L0 -84L6 -73L14 -80L12 -64z', '#ffd86a', { lw: 1.6 }); for (const [x, s] of [[-48, 1], [48, -1]]) at(c, x, 5, 0.06 * s, () => { L(c, 'M0 0L0 -34', INK, 5); L(c, 'M0 0L0 -34', '#c8d0d4', 2.6); L(c, 'M-6 -25L6 -25', '#c8a84a', 2.8); }); return; }
}

// ---------- o mapa ----------
// Em pé, o mundo sobe do chão até o trono; deitado, ele anda da esquerda para a direita.
export const MW = 400, MH = 1720;
export const NODES = [
  ['caca', 0.74, 0.948], [0, 0.3, 0.902], ['mina', 0.75, 0.82], [1, 0.3, 0.748], ['colosso', 0.74, 0.665], [2, 0.29, 0.588], ['abismo', 0.74, 0.508], [3, 0.3, 0.428], [4, 0.72, 0.34], ['tumulo', 0.28, 0.258], [5, 0.56, 0.122]];
export const spot = (n, wide) => wide ? [(1 - n[2]) * 0.965 + 0.028, 0.17 + (1 - n[1]) * 0.62] : [n[1], n[2]];
const COL = k => typeof k === 'number' ? D.BIOMES[N.NB + k] : k === 'mina' ? D.BIOMES[34] : k === 'colosso' ? D.BIOMES[35] : k === 'tumulo' ? D.BIOMES[36] : k === 'abismo' ? { f1: '#3a3470', f2: '#2a2450', edge: '#0e0a24', glow: '#8f7aff' } : { f1: '#6a5438', f2: '#544028', edge: '#2a1c10', glow: '#ffb04a' };
let memo = null;
export function worldMap(c, w, h, open, king) {
  const wide = w > h, key = `${w | 0}x${h | 0}|${open}|${king}`; if (memo?.key === key) return void c.drawImage(memo.v, 0, 0, w, h);
  const q = (wide ? h / 400 : w / 400), z = min(2, 2200 / max(w, h)), v = S.mk(w * z, h * z), d = v.getContext('2d'), R = S.rng(91); d.scale(z, z); d.fillStyle = '#161b20'; d.fillRect(0, 0, w, h);
  const P = NODES.map(n => { const [x, y] = spot(n, wide); return [x * w, y * h, n[0]]; }), on = k => open.split(',').includes(String(k));
  // cada terra pinta o chão em volta dela; onde duas se encontram, as cores se misturam
  for (let i = 0; i < 1500 * (wide ? w / h / 3.4 : h / w / 4.3); i++) { const x = R() * w, y = R() * h; let b = null, m = 1e9; for (const p of P) { const e = ((x - p[0]) * (wide ? 1.15 : 0.8)) ** 2 + ((y - p[1]) * (wide ? 0.8 : 1.15)) ** 2 + (R() - 0.5) * 5200 * q * q; if (e < m) { m = e; b = p; } } const C = COL(b[2]), k = on(b[2]) ? 0 : 0.62, s = (20 + R() * 34) * q; d.globalAlpha = 0.5; d.fillStyle = mix(R() < 0.5 ? C.f1 : R() < 0.6 ? C.f2 : dark(C.f1, 0.25), '#12171c', k); d.beginPath(); d.ellipse(x, y, s, s * 0.46, 0, 0, TAU); d.fill(); }
  d.globalAlpha = 1;
  // rio que desce do trono e passa por baixo da estrada
  { const Q = (u, o) => { const a = u, x = 0.5 + 0.36 * sin(a * 9.3 + 0.8) + o; return wide ? [(1 - a) * w, (1 - x) * h * 0.96] : [x * w, a * h]; }; for (const [W, k] of [[19, '#0c1418'], [14, '#2a4a5a'], [8, '#3f6f80']]) { d.strokeStyle = k; d.lineWidth = W * q; d.lineCap = 'round'; d.lineJoin = 'round'; d.beginPath(); for (let i = 0; i <= 90; i++) d.lineTo(...Q(0.19 + i / 90 * 0.83, 0)); d.stroke(); } { const [x, y] = Q(0.19, 0); for (const [W, k] of [[34, '#0c1418'], [31, '#2a4a5a'], [24, '#3f6f80'], [13, '#5a93a4']]) { d.fillStyle = k; d.beginPath(); d.ellipse(x, y, W * q, W * 0.5 * q, 0, 0, TAU); d.fill(); } } d.strokeStyle = 'rgba(200,240,250,.4)'; d.lineWidth = 1.2 * q; for (let i = 0; i < 80; i++) { const u = 0.2 + R() * 0.8, [x, y] = Q(u, (R() - 0.5) * 0.02); d.beginPath(); d.moveTo(x - 4 * q, y); d.quadraticCurveTo(x, y - 2 * q, x + 4 * q, y); d.stroke(); } }
  // relevo: cada reino tem o seu mato
  for (let i = 0; i < (wide ? 210 : 230); i++) { const x = R() * w, y = R() * h; let b = null, m = 1e9; for (const p of P) { const e = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (e < m) { m = e; b = p; } } if (m < (78 * q) ** 2) continue; const C = COL(b[2]), lk = on(b[2]) ? 0 : 0.5, s = (0.55 + R() * 0.5) * q, k = b[2], u = R(), col = mix(C.f1, C.glow, 0.24); at(d, x, y, 0, () => {
    F(d, el(2, 1, 10, 3.4), 'rgba(0,0,0,.28)'); const O = { lw: 1.4, ox: -2 }, m0 = q => mix(q, '#161b20', lk);
    if (k === 0) { solid(d, 'M-7 0L-7 -10L7 -10L7 0z', m0('#6a4a60'), O); solid(d, 'M-9 -10L0 -18L9 -10z', m0('#a8503a'), O); F(d, 'M-2 -8L2 -8L2 -4L-2 -4z', lk ? '#2a2430' : '#ffcf7a'); }
    else if (k === 1) { solid(d, 'M-14 0L-9 -13L-3 -8L3 -19L9 -9L15 0z', m0('#62748c'), O); F(d, 'M3 -19L-1 -12L3 -13L6 -12z', m0('#d8e6f4')); }
    else if (k === 2) { L(d, 'M0 0L0 -16M-6 -13L6 -13', m0('#a87c68'), 2.2); F(d, 'M-6 -13L-1 -13L-2 -4L-6 -5zM1 -13L6 -13L6 -6L2 -3z', m0(u < 0.5 ? '#ffe8ec' : '#e090a8')); }
    else if (k === 3) { solid(d, 'M-4 0C-9 -6 -6 -14 0 -24C6 -14 9 -6 4 0z', m0('#2f5a4a'), O); }
    else if (k === 4) { L(d, 'M-6 0C-12 -8 -9 -15 -1 -18M4 0C-2 -8 1 -15 9 -18', INK, 4.4); L(d, 'M-6 0C-12 -8 -9 -15 -1 -18M4 0C-2 -8 1 -15 9 -18', m0('#e4d4b8'), 2.6); }
    else if (k === 5) { solid(d, 'M-5 0L-4 -18L0 -27L4 -18L5 0z', m0('#4a3a78'), O); }
    else if (k === 'mina') { solid(d, 'M-11 0L-7 -11L2 -14L10 -5L12 0z', m0('#7a5e3e'), O); F(d, 'M-3 -8L0 -11L3 -7L0 -4z', m0('#ffcf4a')); }
    else if (k === 'colosso') { solid(d, 'M-9 0C-12 -7 -5 -14 3 -12C10 -11 12 -5 9 0z', m0('#8a9ca0'), O); L(d, 'M-12 1L-13 -5M12 1L14 -5', m0('#7fa05a'), 1.8); }
    else if (k === 'tumulo') { solid(d, 'M-5 0L-5 -11C-5 -17 5 -17 5 -11L5 0z', m0('#94a294'), O); L(d, 'M0 -13L0 -5M-3 -10L3 -10', m0('#5f6c60'), 1.4); }
    else if (k === 'abismo') { solid(d, 'M-4 0L-2 -17L3 -11L5 0z', m0('#6a5fb0'), O); }
    else { solid(d, 'M0 -21L8 -5L-8 -5z', m0('#4a6a48'), O); solid(d, 'M-1.600 -5L1.600 -5L1.600 0L-1.600 0z', m0('#6a4a30'), { lw: 1 }); }
  }, s * 1.12); }
  // a estrada: caminhada até onde ele já foi, apagada daí para a frente
  const pt = i => P[max(0, min(P.length - 1, i))]; let last = 0; P.forEach((p, i) => { if (on(p[2])) last = i; });
  for (const [W, k] of [[11, 'rgba(8,8,8,.55)'], [7, '#8a7a5a'], [4, '#c8b48a']]) for (let i = 0; i < P.length - 1; i++) { const a = pt(i), b = pt(i + 1), A = pt(i - 1), B = pt(i + 2), go = i < last; if (!go && W === 4) continue; d.globalAlpha = go ? 1 : 0.45; d.strokeStyle = k; d.lineWidth = W * q * (go ? 1 : 0.6); d.setLineDash(go ? [] : [6 * q, 9 * q]); d.beginPath(); d.moveTo(a[0], a[1]); d.bezierCurveTo(a[0] + (b[0] - A[0]) * 0.2, a[1] + (b[1] - A[1]) * 0.2, b[0] - (B[0] - a[0]) * 0.2, b[1] - (B[1] - a[1]) * 0.2, b[0], b[1]); d.stroke(); } d.setLineDash([]); d.globalAlpha = 1;
  // névoa por cima do que ainda não abriu
  for (const p of P) if (!on(p[2])) for (let i = 0; i < 26; i++) { const a = R() * TAU, r = R() ** 0.6 * 108 * q, s = (32 + R() * 40) * q; d.globalAlpha = 0.18; d.fillStyle = i % 3 ? '#39444c' : '#4c5a62'; d.beginPath(); d.ellipse(p[0] + cos(a) * r, p[1] + sin(a) * r * 0.75, s, s * 0.42, 0, 0, TAU); d.fill(); } d.globalAlpha = 1;
  const g = wide ? d.createLinearGradient(0, 0, 0, h) : d.createLinearGradient(0, 0, w, 0); for (const [a, b] of [[0, 0.7], [0.13, 0], [0.87, 0], [1, 0.7]]) g.addColorStop(a, `rgba(8,11,14,${b})`); d.fillStyle = g; d.fillRect(0, 0, w, h);
  memo = { key, v }; c.drawImage(v, 0, 0, w, h);
}

// ---------- acampamento ----------
// Uma fogueira só. As coroas de quem ele derrubou ficam fincadas na beira da estrada.
let bg = null;
export const sealOf = (c, size) => c.z ? seal7(c.z.rk, size) : seal(c.rank, size);
export function soloCamp(c, w, h, t, card, king, done, bot = 0) {
  const q = min(w / 400, h / 480), wide = w > h, gy = !wide && bot ? max(h * 0.24, bot - 132 * q) : min(h * 0.56, wide ? h * 0.62 : h - 330 * q), k = min(5, king), B = done ? { f1: '#7a7a4a', f2: '#5a6a3a', edge: '#1c2414', glow: '#ffe9b0', sky: ['#2a3f6a', '#f0a88a'] } : D.BIOMES[N.NB + k], key = `${w | 0}x${h | 0}:${done ? 'f' : k}`;
  if (bg?.key !== key) { const v = S.mk(Math.ceil(w * 1.4), Math.ceil(h * 1.4)), d = v.getContext('2d'); d.scale(1.4, 1.4); if (done) vgrad(d, w, 0, gy + 8, [[0, '#24385e'], [0.4, '#7a78a8'], [0.75, '#f0a88a'], [1, '#ffe6b4']]); vgrad(d, w, gy, h, [[0, mix(B.f1, B.sky[1], 0.35)], [0.25, B.f1], [0.62, B.f2], [1, B.edge]]);
    // a estrada que traz e que leva
    d.fillStyle = mix(B.f1, '#e0cfa0', 0.32); d.beginPath(); d.moveTo(w * 0.62, gy); d.bezierCurveTo(w * 0.6, gy + 40 * q, w * 0.9, gy + 70 * q, w * 0.72, gy + 150 * q); d.bezierCurveTo(w * 0.6, gy + 220 * q, w * 0.34, gy + 240 * q, w * 0.28, h); d.lineTo(w * 1.02, h); d.bezierCurveTo(w * 1.06, gy + 200 * q, w * 1.08, gy + 40 * q, w * 0.655, gy); d.fill();
    const G = S.rng(14); for (let i = 0; i < 130; i++) { const u = G() ** 1.5, y = gy + 5 * q + u * (h - gy), x = G() * w, s = (0.4 + u * 1.5) * q; at(d, x, y, 0, () => L(d, i % 3 ? 'M-4 0Q-5 -5 -7 -9M0 0Q0 -8 1 -13M4 0Q5 -5 8 -8' : 'M-3 0L3 0', i % 4 ? mix(B.f1, B.glow, 0.25) : dark(B.f2, 0.3), 1.6), s); }
    bg = { key, v }; }
  if (!done) S.landscape(c, w, gy + 6, N.NB + k, t, null); c.drawImage(bg.v, 0, 0, w, h);
  if (done) { lum(c, w * 0.3, gy - 26 * q, 200 * q, '#ffe9b0', 0.9); at(c, w * 0.76, gy + 22 * q, 0, () => { solid(c, 'M-26 6L-24 -18L-6 -20L-8 -52L-20 -76L-10 -70L-3 -58L2 -22L22 -16L26 6z', '#4a4460', { lw: 2, ox: -5 }); solid(c, 'M10 5L22 -8L34 -4L38 6z', '#5a5472', { lw: 1.8 }); solid(c, 'M-44 7L-38 -5L-28 -2L-24 7z', '#5a5472', { lw: 1.8 }); }, q * 1.25); }
  const fx = w * (wide ? 0.4 : 0.68), fy = gy + 92 * q, hx = w * (wide ? 0.27 : 0.42), hy = gy + 118 * q, L0 = [];
  // coroas dos traidores
  for (let i = 0; i < king; i++) { const x = w * (wide ? 0.09 + i * 0.045 : 0.07 + (i % 3) * 0.105), y = gy + (wide ? 58 + i % 2 * 22 : 34 + floor(i / 3) * 44 + (i % 3) * 7) * q, C = N.KING[i].c; L0.push([y, () => at(c, x, y, (i % 2 ? 0.07 : -0.09), () => { F(c, el(0, 0, 13, 4), 'rgba(0,0,0,.35)'); L(c, 'M0 0L0 -50', INK, 6); L(c, 'M0 0L0 -50', '#8a6a48', 3.4); solid(c, 'M-10 -44L-14 -60L-6 -54L0 -64L6 -54L14 -60L10 -44z', mix('#c8a84a', C, 0.35), { lw: 1.6 }); F(c, el(0, -50, 2, 2.6), C); L(c, 'M3 -45L7 -57', INK, 1.3); }, q * 0.92)]); }
  L0.push([fy + 2 * q, () => { lum(c, fx, fy - 8 * q, 165 * q, '#ff9a3c', 0.75 + 0.08 * sin(t * 9)); at(c, fx, fy + 3 * q, 0, () => { F(c, el(0, 2, 30, 9), 'rgba(0,0,0,.4)'); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; solid(c, el(f1(cos(a) * 25), f1(sin(a) * 8), 6, 4.6), i % 2 ? '#8a8a88' : '#74767a', { lw: 1.4, ox: -2 }); } solid(c, 'M-18 2L15 -9L18 -4L-15 7z', '#6a4428', { lw: 1.5 }); solid(c, 'M18 3L-15 -8L-18 -3L15 7z', '#7a5030', { lw: 1.5 }); }, q); fire(c, fx, fy - 2 * q, 0.86 * q, t, 2, ['#ff7a3a', '#ffb45a', '#fff0b8']); }]);
  // um só lugar para dormir
  L0.push([gy + 66 * q, () => at(c, w * (wide ? 0.47 : 0.9), gy + 66 * q, 0, () => { F(c, el(0, 2, 40, 9), 'rgba(0,0,0,.35)'); solid(c, 'M-38 2C-34 -10 28 -13 38 -4L36 5L-36 7z', '#5f5648', { lw: 1.7 }); solid(c, 'M-40 0C-44 -12 -26 -16 -22 -8L-24 4z', '#a89878', { lw: 1.6 }); L(c, 'M-14 -9C-12 -4 -12 2 -14 6M8 -10C10 -5 10 1 8 5', '#3f382e', 1.8); }, q)]);
  L0.push([hy, () => hunterBig(c, hx, hy, 2.5 * q, card, t)]); for (const s of L0.sort((a, b) => a[0] - b[0])) s[1]();
  for (let i = 0; i < 22; i++) { const u = (t * 0.13 + i * 0.137) % 1; c.globalAlpha = 1 - u; c.fillStyle = i % 3 ? '#ffb45a' : '#fff0b8'; c.beginPath(); c.arc(fx + sin(i * 5 + t) * (10 + 44 * u) * q, fy - 18 * q - u * 200 * q, (0.9 + i % 3 * 0.6) * q, 0, TAU); c.fill(); } c.globalAlpha = 1;
  const f = c.createLinearGradient(0, h * 0.66, 0, h); f.addColorStop(0, 'rgba(10,12,16,0)'); f.addColorStop(1, '#0a0c10'); c.fillStyle = f; c.fillRect(0, h * 0.66, w, h * 0.34);
}

// ---------- o corpo com os poderes ----------
// Os poderes acesos giram em volta de quem os comeu.
export function powerBody(c, w, h, card, act, max7, t, col) {
  const g = c.createRadialGradient(w / 2, h * 0.56, 0, w / 2, h * 0.56, h * 0.9); g.addColorStop(0, mix(col, '#0a0e12', 0.62)); g.addColorStop(0.5, mix(col, '#0a0e12', 0.86)); g.addColorStop(1, '#0a0e12'); c.fillStyle = g; c.fillRect(0, 0, w, h); const q = min(h / 210, w / 330), cx = w / 2, cy = h * 0.86;
  c.save(); c.translate(cx, cy - 2 * q); c.scale(1, 0.3); c.strokeStyle = alpha(col, 0.5); c.rotate(t * 0.12); for (const [r, wd] of [[112, 2], [102, 1], [58, 1.4]]) { c.lineWidth = wd * q; c.beginPath(); c.arc(0, 0, r * q, 0, TAU); c.stroke(); } for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(58 * q, 0); c.lineTo(102 * q, 0); c.stroke(); } c.restore();
  hunterBig(c, cx - 6 * q, cy, 2.5 * q, card, t);
}

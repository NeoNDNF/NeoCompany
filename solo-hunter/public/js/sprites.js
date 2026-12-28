// Todo o elenco, armas e cenários são desenhados em vetor. Origem nos pés (0,0), olhando para a direita.
import { MOBS, BOSSES, BIOMES, LOOK, ITEMS, SHC } from './data.js';
import { drawItem, drawWeapon, armorBack, armorBody, pauldron, armored, setFx } from './gear.js';
import { CAPES, FITS, WS, skinWeapon, throneCrown } from './style.js';
import { BEYOND, SELF } from './beyond.js';
import { emperorCrown } from './ruinstyle.js';
import { RUINART, cracks } from './ruinart.js';
import { HELMS, MARKS, mitt } from './neoforge.js';
import { NEOART } from './neoart.js';
import { LASTART } from './lastart.js';
import { PROPS, hasPlan, vista } from './lands.js';
export { drawItem, drawWeapon, animated } from './gear.js';

export const INK = '#0c1216', TAU = Math.PI * 2;
const pc = new Map(), sin = Math.sin, cos = Math.cos;
export const P = d => { let p = pc.get(d); if (!p) { p = new Path2D(d); if (pc.size < 4000) pc.set(d, p); } return p; };
export const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const dark = (c, t = 0.35) => mix(c, '#0a0f16', t), lite = (c, t = 0.3) => mix(c, '#ffffff', t);
export const alpha = (c, a) => `rgba(${hex(c).join(',')},${a})`;

// Forma com plano de sombra recortado e contorno
export function S(c, d, col, o = {}) {
  const p = typeof d === 'string' ? P(d) : d;
  c.fillStyle = dark(col, o.dk ?? 0.34); c.fill(p);
  c.save(); c.clip(p); c.translate(o.ox ?? -2.2, o.oy ?? -1.8); c.fillStyle = col; c.fill(p); c.restore();
  if (o.lw !== 0) { c.strokeStyle = o.ol || INK; c.lineWidth = o.lw || 1.7; c.lineJoin = 'round'; c.stroke(p); }
}
const F = (c, d, col) => { c.fillStyle = col; c.fill(P(d)); };
const L = (c, d, col, w = 1.6) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(P(d)); };
const el = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const n1 = v => Math.round(v * 10) / 10;
let eyes = null;
export function eye(c, x, y, col, s = 1, slant = 1) {
  if (eyes) { const m = c.getTransform(); eyes.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, s * Math.hypot(m.a, m.b)]); }
  c.fillStyle = alpha(col, 0.28); c.beginPath(); c.arc(x, y, 3.6 * s, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.rotate(0.35 * slant); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 2.3 * s, 1.35 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0.5 * s, -0.2 * s, 0.7 * s, 0, TAU); c.fill(); c.restore();
}

// ---------- armas: cabo na origem, lâmina para +x ----------
export function weapon(c, cls, c1, c2, star = 0) {
  const gold = star ? ['', '#ffc83d', '#ff8ae0'][star] : c2;
  const grip = (a, b) => { L(c, `M${a} 0L${b} 0`, INK, 5.4); L(c, `M${a} 0L${b} 0`, dark(c2, 0.2), 3); };
  if (star) { c.save(); c.shadowColor = gold; c.shadowBlur = 8; }
  if (cls === 'espada') { grip(-8, 3); S(c, 'M4 -3.4L34 -3.2L42 0L34 3.2L4 3.4z', c1, { ox: 0, oy: -3 }); L(c, 'M7 0L33 0', lite(c1, 0.6), 1); S(c, 'M2 -8L6 -7L6 7L2 8z', gold, { ox: -1 }); S(c, el(-9, 0, 2.6, 2.6), gold); }
  else if (cls === 'adaga') { grip(-6, 3); S(c, 'M4 -3.6L18 -4L27 0.6L17 3L4 3z', c1, { ox: 0, oy: -3 }); S(c, 'M2 -6L5.5 -5L5.5 5L2 6z', gold, { ox: -1 }); }
  else if (cls === 'katana') { grip(-12, 2); S(c, 'M3 -2.4C18 -5 34 -4 46 3C34 0.8 18 0.6 3 2.4z', c1, { ox: 0, oy: -2.4 }); S(c, el(2.4, 0, 2.2, 5), gold); L(c, 'M8 -1.4C20 -3.2 32 -2.4 40 0.6', lite(c1, 0.7), 0.9); }
  else if (cls === 'foice') { grip(-22, 30); S(c, 'M26 3C30 20 18 30 -2 30C12 25 18 16 18 2z', c1, { ox: 2, oy: -1 }); S(c, 'M22 -4L32 -4L32 4L22 4z', gold); L(c, 'M4 29C18 26 25 17 25 6', lite(c1, 0.6), 1); }
  else if (cls === 'lanca') { grip(-24, 32); S(c, 'M31 -5L36 -7L56 0L36 7L31 5L34 0z', c1, { ox: 0, oy: -3.5 }); S(c, 'M28 -3.6L33 -3.6L33 3.6L28 3.6z', gold); L(c, 'M36 0L52 0', lite(c1, 0.6), 1); }
  else if (cls === 'marreta') { grip(-14, 22); S(c, 'M18 -13L36 -13L39 -8L39 8L36 13L18 13L16 8L16 -8z', c1, { ox: -2, oy: -4 }); S(c, 'M23 -13.6L30 -13.6L30 13.6L23 13.6z', gold, { ox: -1 }); L(c, 'M19 -9L21 -9', lite(c1, 0.6), 1.4); }
  if (star) c.restore();
}
export const MOBW = {
  faca: c => weapon(c, 'adaga', '#c9d2d4', '#6a4a2a'), espada: (c, p) => weapon(c, 'espada', p.void ? '#ff4a3d' : p.ghost ? '#c8f4ff' : '#d3dbe0', p.void ? '#1a1d21' : '#6a5a3a'),
  clava: c => { L(c, 'M-6 0L10 0', INK, 6); S(c, 'M6 -4L22 -7C28 -7 28 7 22 7L6 4z', '#8a6038'); for (const [x, y] of [[14, -6], [22, -7], [20, 7]]) S(c, `M${x - 2} ${y}L${x} ${y * 1.7}L${x + 2} ${y}z`, '#e8e0cc', { lw: 1 }); },
  machado: c => { L(c, 'M-10 0L26 0', INK, 5.6); L(c, 'M-10 0L26 0', '#6a4628', 3.2); S(c, 'M16 -2C12 -12 16 -18 24 -19C32 -12 32 -4 27 -2z', '#c4ccd0'); S(c, 'M16 2C13 8 16 13 22 14C28 9 29 4 27 2z', '#aeb8bd'); },
  arco: (c, p) => { L(c, 'M4 -17C18 -10 18 10 4 17', INK, 5); L(c, 'M4 -17C18 -10 18 10 4 17', p.void ? '#ff4a3d' : '#a8743c', 2.6); L(c, 'M4 -17L0 0L4 17', '#f0ead8', 0.9); },
  cajado: (c, p) => { L(c, 'M-20 0L22 0', INK, 5.4); L(c, 'M-20 0L22 0', '#7a5430', 3); S(c, 'M20 -8C30 -10 33 -2 28 3C33 -4 25 -7 20 -2z', '#7a5430'); c.fillStyle = alpha(p.orb || '#7fd8ff', 0.35); c.beginPath(); c.arc(27, -1, 9, 0, TAU); c.fill(); S(c, el(27, -1, 4.4, 4.4), p.orb || '#7fd8ff', { lw: 1.2 }); },
  cetro: c => { L(c, 'M-16 0L20 0', INK, 5.4); L(c, 'M-16 0L20 0', '#c9962e', 3); S(c, 'M18 -7L30 -4L34 0L30 4L18 7L22 0z', '#ffc83d'); S(c, el(25, 0, 3, 3), '#ff4a3d', { lw: 1 }); },
  lanca: (c, p) => weapon(c, 'lanca', p.ghost ? '#d8fff8' : p.lava ? '#ff7a3a' : '#e0d8c0', '#7a5a30'),
  foice: (c, p) => drawWeapon(c, p.lava ? 'caos' : 'lunar'), marreta: c => weapon(c, 'marreta', '#8a8078', '#c0392b'),
  pa: c => { L(c, 'M-16 0L20 0', INK, 5); L(c, 'M-16 0L20 0', '#7a5430', 2.8); S(c, 'M18 -6L28 -6C34 -4 34 4 28 6L18 6z', '#9aa6aa'); }
};

const wingFeather = (c, col, s, f, y = -24) => { // asa emplumada atrás do corpo
  const k = sin(f * TAU) * 6;
  for (const d of [1, -1]) { c.save(); c.translate(-3 * d, y); c.scale(-d * s, s); c.rotate(-0.25 + k * 0.03); S(c, 'M0 0C10 -20 28 -28 42 -24C38 -18 40 -14 38 -10C34 -10 34 -4 30 -2C27 -3 26 3 21 4C18 2 14 8 0 8z', col); L(c, 'M8 -4C16 -12 26 -17 34 -18M9 0C16 -4 24 -8 31 -9', dark(col, 0.45), 1.3); c.restore(); }
};
export const crown = (c, x, y, s = 1, col = '#ffc83d') => { c.save(); c.translate(x, y); c.scale(s, s); S(c, 'M-10 3L-12 -8L-6 -3L-3 -11L1 -4L5 -11L7 -3L13 -7L10 3z', col, { oy: -2.6 }); S(c, el(0, 0, 1.9, 1.9), '#ff4a3d', { lw: 0.8 }); c.restore(); };
const horns = (c, x, y, s = 1, col = '#e8ddc4') => { c.save(); c.translate(x, y); c.scale(s, s); S(c, 'M-7 2C-17 -1 -18 -11 -13 -17C-13 -9 -9 -6 -3 -4z', col); S(c, 'M6 1C16 -2 18 -11 14 -18C13 -10 9 -7 3 -5z', col); c.restore(); };

// ---------- humanoides ----------
function hum(c, p, f) {
  const st = sin(f * TAU) * 4.2, bob = -Math.abs(sin(f * TAU)) * 1.8, fat = p.fat ? 1.28 : 1, sk = p.skin, cl = p.cloth, dkc = dark(cl, 0.3);
  if (p.halo) { c.strokeStyle = alpha(p.halo, 0.35); c.lineWidth = 6; c.beginPath(); c.ellipse(1, -51 + bob, 12, 4, 0, 0, TAU); c.stroke(); c.strokeStyle = p.halo; c.lineWidth = 2.2; c.stroke(); }
  if (p.wings) wingFeather(c, p.wings, 0.95, f, -25 + bob);
  if (p.tail) L(c, `M-6 -10C-20 -6 -22 ${-18 + st} -26 ${-16 + st}`, INK, 5), L(c, `M-6 -10C-20 -6 -22 ${-18 + st} -26 ${-16 + st}`, sk, 2.6);
  if (p.cape) S(c, `M-8 ${-27 + bob}C-16 -18 -20 -8 ${n1(-22 - st)} 1L${n1(-15 - st)} -2L${n1(-11 - st)} 3L${n1(-5 - st)} -1L2 2L6 ${-24 + bob}z`, p.cape);
  // pernas
  if (p.dress) S(c, `M${-9 * fat} -14C${-14 * fat} -6 ${-14 * fat} -1 ${-13 * fat} 0L${13 * fat} 0C${13 * fat} -4 ${11 * fat} -9 ${8 * fat} -14z`, cl);
  else if (!p.ghost) { S(c, `M${n1(-6 * fat - st * 0.7)} -11L${n1(-1 - st * 0.7)} -11L${n1(-0.5 - st)} 0L${n1(-8 * fat - st)} 0z`, dkc); S(c, `M${n1(1 + st * 0.7)} -11L${n1(6.5 * fat + st * 0.7)} -11L${n1(9 * fat + st)} 0L${n1(1 + st)} 0z`, dkc); }
  else S(c, `M${-9 * fat} -14C-12 -6 -14 ${n1(-2 + st * 0.4)} -9 ${n1(2 + st * 0.3)}C-6 -4 -3 -3 0 ${n1(3 - st * 0.4)}C3 -4 7 -2 11 ${n1(1 + st * 0.3)}C12 -7 10 -11 ${8 * fat} -14z`, alphaHex(cl));
  c.save(); c.translate(0, bob);
  // braço de trás
  S(c, `M${-7 * fat} -23C${-13 * fat} -21 ${-14 * fat} -14 ${-12 * fat} -11C-9 -10 -7 -13 -6 -18z`, sk);
  if (p.arms) for (const [x, y, a] of [[-12, -26, -2.5], [13, -26, -0.6], [-13, -18, 2.9], [14, -14, 0.3]]) { c.save(); c.translate(x * 0.6, y); c.rotate(a); S(c, 'M0 -3L15 -2.4C19 -2 19 3 15 3L0 3z', sk); c.restore(); }
  // tronco
  S(c, `M${-8.5 * fat} -25C${-11 * fat} -18 ${-10 * fat} -12 ${-8.5 * fat} -9L${8.5 * fat} -9C${10.5 * fat} -13 ${10.5 * fat} -19 ${8 * fat} -25z`, cl);
  if (p.fat && !p.dress) S(c, `M${-5 * fat} -20C-6 -13 -4 -10 2 -10C8 -10 9 -15 8 -20z`, mix(sk, cl, 0.2), { lw: 1.1 });
  F(c, `M${-9.4 * fat} -13L${9.6 * fat} -13L${9.2 * fat} -10L${-9 * fat} -10z`, dark(cl, 0.6)); F(c, 'M0 -13.6L4.5 -13.6L4.5 -9.4L0 -9.4z', p.void ? '#ff4a3d' : '#e0b050');
  if (p.lava) L(c, 'M-5 -23L-2 -19L-6 -16M6 -22L4 -18L8 -15', '#ff8a3c', 1.6);
  if (p.pads) { S(c, `M${-7 * fat} -27C${-15 * fat} -29 ${-17 * fat} -22 ${-15 * fat} -18L${-7 * fat} -20z`, '#9aa3a6'); S(c, `M${6 * fat} -27C${14 * fat} -29 ${16 * fat} -22 ${14 * fat} -18L${6 * fat} -20z`, '#b3bcbf'); }
  // cabeça
  const hx = 1.5, hy = -33;
  if (p.ears) { S(c, `M-7 ${hy}L-21 ${hy - 6}L-9 ${hy + 6}z`, sk); S(c, `M11 ${hy - 1}L23 ${hy - 8}L12 ${hy + 5}z`, sk); }
  if (p.horns) horns(c, hx, hy - 6, 1.05);
  S(c, `M-8.5 ${hy - 1}C-9 ${hy - 11} 11 ${hy - 13} 12 ${hy - 1}C12.4 ${hy + 6} 8 ${hy + 10} 2.5 ${hy + 10}C-4 ${hy + 10} -8.4 ${hy + 6} -8.5 ${hy - 1}z`, p.skullface ? '#ece4d0' : sk);
  if (p.snout) { S(c, `M3 ${hy + 1}C10 ${hy - 1} 16 ${hy + 2} 15 ${hy + 7}C13 ${hy + 11} 5 ${hy + 11} 3 ${hy + 7}z`, lite(sk, 0.25), { lw: 1.4 }); F(c, el(12.6, hy + 4.5, 1.1, 1.4), INK); L(c, `M11 ${hy + 8}C13 ${hy + 12} 15 ${hy + 10} 14 ${hy + 7}`, '#ffc83d', 1.3); }
  if (p.skullface) { F(c, el(2, hy, 3.2, 3.6), INK); F(c, el(9, hy, 2.6, 3.4), INK); L(c, `M1 ${hy + 7.4}L10 ${hy + 7.4}M3.4 ${hy + 6}L3.4 ${hy + 9}M6 ${hy + 6}L6 ${hy + 9}M8.6 ${hy + 6}L8.6 ${hy + 9}`, INK, 0.9); }
  if (p.tusk) { S(c, `M3 ${hy + 7}L4.5 ${hy + 1.5}L6 ${hy + 7}z`, '#fff4d8', { lw: 0.9 }); S(c, `M9 ${hy + 7}L10.2 ${hy + 2}L11.4 ${hy + 6.4}z`, '#fff4d8', { lw: 0.9 }); }
  if (typeof p.hair === 'string') S(c, `M-9 ${hy + 1}C-13 ${hy - 13} 8 ${hy - 17} 12 ${hy - 5}C6 ${hy - 8} 0 ${hy - 7} -3 ${hy - 2}L-5 ${hy + 5}z`, p.hair);
  if (p.hood) { S(c, `M-11 ${hy + 9}C-14 ${hy - 10} 0 ${hy - 17} 7 ${hy - 13}C13 ${hy - 10} 14 ${hy - 2} 12.6 ${hy + 4}C10 ${hy - 6} 1 ${hy - 6} -1 ${hy + 2}C-2 ${hy + 8} -5 ${hy + 11} -11 ${hy + 9}z`, p.void ? '#14171b' : dark(cl, 0.12)); if (!p.void) c.globalAlpha = 0.45; F(c, `M0 ${hy + 2}C1 ${hy - 6} 10 ${hy - 6} 12 ${hy + 3}C11 ${hy + 1} 4 ${hy} 0 ${hy + 2}z`, INK); c.globalAlpha = 1; }
  if (p.helm) { const m = p.ghost ? '#c9defa' : '#aab4bb'; S(c, `M-10 ${hy + 6}C-13 ${hy - 13} 13 ${hy - 15} 13.4 ${hy + 1}L13 ${hy + 7}L8 ${hy + 9}L8 ${hy + 2}L-1 ${hy + 2}L-1 ${hy + 10}z`, m); F(c, `M-1 ${hy - 1}L13 ${hy - 2}L13 ${hy + 3}L-1 ${hy + 3}z`, INK); S(c, `M-2 ${hy - 11}C-6 ${hy - 20} -16 ${hy - 14} -16 ${hy - 6}C-12 ${hy - 11} -6 ${hy - 11} 2 ${hy - 9}z`, p.cape || (p.ghost ? '#6f9fff' : '#b8362a')); }
  if (p.crown) crown(c, hx, hy - 9, 1);
  if (p.feather) for (const [x, r, k] of [[-5, -0.5, '#ff5238'], [0, -0.05, '#ffc83d'], [6, 0.4, '#3fa7e8']]) { c.save(); c.translate(x + 1, hy - 8); c.rotate(r); S(c, 'M-2.4 0C-4 -8 -2 -13 0 -16C2.6 -13 4 -8 2.4 0z', k, { lw: 1.2 }); c.restore(); }
  const ec = p.void ? '#ff4a3d' : p.lava ? '#ffb03a' : p.ghost ? '#6fe0ff' : p.wings || p.halo ? (p.halo || '#ffd35a') : p.hood ? '#ffb03a' : '#ffe04a';
  if (!p.skullface) { eye(c, 2.6, hy + 0.6, ec, 0.95, 1); eye(c, 9, hy + 0.6, ec, 0.85, -1); if (p.ears) L(c, `M2 ${hy + 6}C5 ${hy + 8} 8 ${hy + 8} 10 ${hy + 5.4}`, INK, 1.3); } else { eye(c, 2, hy, ec, 0.7, 0); eye(c, 9, hy, ec, 0.6, 0); }
  // arma e braço da frente
  c.save(); c.translate(11 * fat, -15); c.rotate(p.wpn === 'arco' ? 0 : ['lanca', 'cajado', 'cetro', 'pa'].includes(p.wpn) ? -1.35 : -0.95); if (p.wpn) MOBW[p.wpn](c, p); c.restore();
  S(c, `M${6.5 * fat} -23C${12 * fat} -22 ${15 * fat} -17 ${13.5 * fat} -12.5C${11 * fat} -11 ${8.6 * fat} -12 ${7.6 * fat} -15z`, sk);
  if (p.claws) for (const y of [-14, -12, -10]) L(c, `M13 ${y}L18 ${y + 2}`, '#f0e8d8', 1.4);
  if (p.shield) { S(c, 'M-15 -24L-2 -24C-1 -14 -4 -8 -8.5 -5C-13 -8 -16 -14 -15 -24z', p.ghost ? '#8fb8ff' : '#8a97a0'); L(c, 'M-8.5 -22L-8.5 -8M-13 -18L-4 -18', p.ghost ? '#e8f4ff' : '#e0b050', 1.7); }
  c.restore();
}
const alphaHex = c => c;

// ---------- quadrúpedes ----------
function beast(c, p, f) {
  const a = sin(f * TAU), b = cos(f * TAU), y = -Math.abs(a) * 2;
  const leg = (x, k, col) => S(c, `M${x - 3} -13L${x + 3} -13L${n1(x + 3 + k * 5)} 0L${n1(x - 3 + k * 5)} 0z`, col);
  if (p.croc) {
    leg(-12, b, dark(p.c)); leg(11, -b, dark(p.c));
    S(c, `M-18 ${-12 + y}C-30 -12 -36 ${n1(-6 + a * 3)} -44 ${n1(-10 + a * 5)}C-36 0 -24 -2 -14 -4z`, p.c);
    S(c, `M-20 ${-10 + y}C-20 -24 -4 -26 8 -24C18 -23 20 -14 18 -8C6 -3 -12 -3 -20 ${-10 + y}z`, p.c);
    F(c, `M-14 -7C-4 -3 8 -4 16 -8C10 -11 -6 -10 -14 -7z`, p.c2);
    for (let i = 0; i < 6; i++) S(c, `M${-18 + i * 6} ${-20 - (i % 2) * 2 + y}L${-15 + i * 6} ${-30 + Math.abs(i - 2.5) + y}L${-11 + i * 6} ${-21 + y}z`, lite(p.c, 0.18), { lw: 1.2 });
    c.save(); c.translate(14, -18 + y); S(c, `M0 6C10 12 24 ${12 + a * 2} 34 ${9 + a * 2}L33 5L4 1z`, p.c2); S(c, 'M-2 4C-2 -9 8 -11 14 -8C22 -5 32 -3 36 1L35 5L4 5z', p.c); for (let i = 0; i < 6; i++) F(c, `M${8 + i * 4.4} 4.6L${10 + i * 4.4} 9L${12 + i * 4.4} 4.6z`, '#fff8e4'); eye(c, 9, -5, '#ffd23a', 1.1, 0); F(c, el(32, 0, 1, 0.8), INK); c.restore();
    leg(-16, -b, p.c); leg(14, b, p.c); return;
  }
  leg(-10, b, dark(p.c)); leg(9, -b, dark(p.c));
  S(c, `M-15 ${-18 + y}C-26 ${n1(-20 + a * 3)} -30 ${n1(-28 + a * 4)} -32 ${n1(-24 + a * 4)}C-30 ${n1(-14 + a * 3)} -22 -11 -14 -12z`, p.stripe ? p.c : p.c2);
  S(c, `M-17 ${-14 + y}C-18 -25 -6 -26 3 -26C14 -27 18 -19 15 -12C6 -7 -10 -7 -17 ${-14 + y}z`, p.c);
  F(c, `M-10 ${-10 + y}C-3 -7 6 -7 13 -11C8 -14 -4 -14 -10 ${-10 + y}z`, p.c2);
  if (p.stripe) L(c, `M-10 ${-24 + y}L-8 -16M-3 -25L-2 -17M4 -25L4 -18`, p.c2, 2.4);
  c.save(); c.translate(15, -25 + y);
  S(c, 'M-8 -5L-8 -17L-1 -9z', p.c); S(c, 'M0 -8L5 -18L8 -7z', p.c);
  S(c, 'M-11 1C-11 -11 4 -13 9 -8C13 -5 20 -4 21 0C21 5 12 7 6 8C-2 9 -11 8 -11 1z', p.c); F(c, 'M4 4C10 3 18 2 20.6 1C20 5 12 6.4 6 7.4z', p.c2);
  if (p.stripe) L(c, 'M-4 -10L-2 -5M1 -11L2 -6', p.c2, 1.6); F(c, el(20, -1.6, 1.8, 1.5), INK); F(c, 'M10 5L12 10L14 4.6z', '#fff'); eye(c, 5, -3, p.stripe ? '#c79bff' : '#ffd23a', 1.05, 1); c.restore();
  leg(-13, -b, p.c); leg(12, b, p.c);
}

// ---------- serpentes ----------
function serp(c, p, f) {
  const a = sin(f * TAU), hs = p.heads || 1;
  S(c, `M-26 0C-34 -8 -22 -15 0 -15C24 -15 34 -8 26 0C10 5 -12 5 -26 0z`, p.c); S(c, 'M-18 -8C-22 -16 -10 -20 2 -20C16 -20 22 -14 17 -8C6 -4 -8 -4 -18 -8z', lite(p.c, 0.1));
  L(c, `M24 -4C34 -4 ${n1(38 + a * 2)} -8 ${n1(41 + a * 3)} -13`, INK, 6); L(c, `M24 -4C34 -4 ${n1(38 + a * 2)} -8 ${n1(41 + a * 3)} -13`, p.c, 3.4);
  const head = (x, y, s, ph) => {
    const q = sin(f * TAU + ph) * 3;
    const nk = `M${x * 0.35 - 7 * s} -14C${x * 0.6 - 12 * s} -28 ${x - 14 * s + q} ${y + 16} ${x - 6 * s + q} ${y}L${x + 7 * s + q} ${y + 5}C${x - 1 + q} ${y + 18} ${x * 0.6 + 6 * s} -26 ${x * 0.35 + 8 * s} -13z`;
    if (p.hood) S(c, `M${x - 6 + q} ${y - 8}C${x - 24 + q} ${y - 2} ${x - 20 + q} ${y + 20} ${x - 4 + q} ${y + 26}C${x + 15 + q} ${y + 20} ${x + 14 + q} ${y + 2} ${x + 2 + q} ${y - 6}z`, dark(p.c, 0.15));
    if (p.fins) S(c, `M${x - 8 + q} ${y + 2}L${x - 24 + q} ${y - 8}L${x - 18 + q} ${y + 6}L${x - 24 + q} ${y + 14}L${x - 8 + q} ${y + 14}z`, p.c2);
    if (p.flower) for (let i = 0; i < 6; i++) { c.save(); c.translate(x + q, y); c.rotate(i * TAU / 6 + 0.3); S(c, 'M3 -5C14 -11 23 -5 21 1C17 7 9 7 3 5z', p.c2); c.restore(); }
    S(c, nk, p.c); c.save(); c.clip(P(nk)); for (let i = 0; i < 6; i++) F(c, `M${x * 0.4 + 1} ${-18 - i * 7}L${x + 14 + q} ${-21 - i * 7}L${x + 14 + q} ${-17.4 - i * 7}L${x * 0.4 + 1} ${-14.4 - i * 7}z`, p.c2); c.restore();
    c.save(); c.translate(x + q, y); c.scale(s, s); S(c, `M-2 5C8 ${11 + a} 17 ${9 + a} 21 ${6 + a}L19 2z`, p.c2, { lw: 1.4 }); S(c, 'M-11 1C-11 -11 2 -13 9 -9C16 -7 23 -3 23 1C20 5 6 6 -2 6C-8 6 -11 5 -11 1z', p.c); F(c, 'M11 4L12.6 9L14.4 3.6z', '#fff'); F(c, 'M16 3.4L17.4 7.6L19 2.8z', '#fff');
    if (p.fins || hs > 1 && !p.flower) { S(c, 'M-4 -9L-13 -18L-9 -5z', p.c2, { lw: 1.3 }); S(c, 'M2 -10L-2 -19L7 -9z', p.c2, { lw: 1.3 }); } eye(c, 6, -3.4, p.heads && !p.flower ? '#ffe04a' : p.flower ? '#fff27a' : '#ffd23a', 1.1, 1); L(c, `M22 2L${28 + a * 2} 4L31 2M${28 + a * 2} 4L31 6`, '#ff4a5a', 1.1); c.restore();
  };
  if (hs === 3) { head(-19, -44, 0.85, 2); head(20, -40, 0.85, 4); head(2, -58, 1, 0); } else head(4, -48, 1.12, 0);
}

// ---------- golem ----------
function golem(c, p, f) {
  const st = sin(f * TAU) * 3, y = -Math.abs(sin(f * TAU)) * 1.6, k = p.crystal, g = p.c2, col = p.c;
  S(c, `M${n1(-11 - st)} -13L${n1(-2 - st)} -12L${n1(-1 - st)} 0L${n1(-14 - st)} 0z`, dark(col)); S(c, `M${n1(2 + st)} -12L${n1(11 + st)} -13L${n1(15 + st)} 0L${n1(2 + st)} 0z`, dark(col));
  c.save(); c.translate(0, y);
  const arm = (x, d) => { S(c, `M${x} -34L${x + 10 * d} -31L${x + 13 * d} -19L${x + 5 * d} -16L${x - 1 * d} -22z`, col); c.save(); c.translate(x + 10 * d, -10 - st * d); S(c, k ? 'M-7 -8L0 -11L7 -7L8 3L1 11L-7 4z' : 'M-8 -7L2 -10L9 -4L8 6L-2 9L-9 3z', lite(col, 0.1)); L(c, 'M-3 -3L2 0L-1 4', g, 1.5); c.restore(); };
  arm(-15, -1);
  S(c, k ? 'M-14 -34L0 -42L15 -35L17 -20L8 -9L-8 -9L-17 -20z' : 'M-17 -30L-10 -39L10 -40L18 -31L15 -13L6 -8L-8 -8L-16 -14z', col);
  L(c, k ? 'M0 -42L0 -9M-14 -34L0 -26L15 -35M0 -26L8 -9' : 'M-10 -39L-4 -29L-9 -20M10 -24L4 -18L7 -9', dark(col, 0.45), 1.5);
  c.fillStyle = alpha(g, 0.35); c.beginPath(); c.arc(1, -24, 8, 0, TAU); c.fill(); S(c, 'M1 -30L6 -24L1 -18L-4 -24z', g, { lw: 1.4 });
  if (p.void) L(c, 'M-12 -30L-6 -24L-12 -16M12 -32L9 -26L14 -18', g, 1.6);
  S(c, k ? 'M-7 -40L2 -54L11 -41L6 -35L-3 -35z' : 'M-8 -39L-6 -49L5 -52L13 -46L12 -38L3 -35z', lite(col, 0.12)); eye(c, 1, -43, g, 1, 1); eye(c, 8, -43, g, 0.9, -1); if (p.crown) crown(c, 2, -52, 0.95, '#ffe27a');
  arm(15, 1); if (!k && !p.void) { F(c, 'M-15 -33C-10 -40 -2 -40 0 -38C-5 -35 -10 -33 -15 -33z', alpha(g, 0.55)); } c.restore();
}

// ---------- fantasma ----------
function ghost(c, p, f) {
  const a = sin(f * TAU) * 3, y = -7 + sin(f * TAU) * 2;
  c.save(); c.translate(0, y); if (p.winged) wingFeather(c, '#ffe8dc', 0.9, f, -28);
  S(c, `M-13 -30C-19 -14 -20 ${-4 + a} -15 4C-12 -2 -8 -2 -6 ${5 + a}C-3 -1 2 -1 4 ${6 - a}C7 -1 11 0 14 ${3 + a}C19 -10 15 -24 11 -32z`, p.c); F(c, 'M-9 -24C-13 -12 -13 -4 -11 0C-8 -8 -5 -15 -4 -24z', alpha(p.c2, 0.45));
  if (p.hair) S(c, `M-10 -38C-22 -30 ${-24 - a} -14 ${-26 - a} -8C-18 -10 -14 -16 -11 -22L-6 -34z`, p.c2);
  S(c, 'M-11 -36C-12 -52 13 -54 14 -38C14.6 -28 8 -23 2 -23C-6 -23 -10.6 -28 -11 -36z', p.c);
  if (p.hair) S(c, `M-13 -33C-17 -54 8 -60 15 -44C10 -48 4 -47 0 -42C-4 -38 -7 -32 -13 -33z`, p.c2);
  else if (!p.winged) S(c, 'M-13 -28C-18 -50 0 -59 8 -53C14 -49 16 -42 14 -36C11 -44 2 -45 -1 -38C-3 -31 -7 -26 -13 -28z', p.c2);
  F(c, 'M0 -40C2 -43 5 -42 5 -38C5 -35 1 -35 0 -40z', INK); F(c, 'M8 -40C10 -43 12.6 -42 12.4 -38.4C12 -35 8.6 -35.4 8 -40z', INK); F(c, el(6.4, -29, p.hair ? 3 : 2, p.hair ? 4.2 : 2.4), INK); eye(c, 3, -38.6, p.winged ? '#ff4a3d' : p.c2, 0.6, 0); eye(c, 10.4, -38.6, p.winged ? '#ff4a3d' : p.c2, 0.55, 0);
  for (const [x, d] of [[12, 1], [-10, -1]]) S(c, `M${x} -25C${x + 9 * d} ${-26 + a} ${x + 14 * d} ${-20 + a} ${x + 12 * d} ${-15 + a}C${x + 8 * d} ${-16 + a} ${x + 5 * d} -17 ${x} -18z`, lite(p.c, 0.2));
  if (p.trumpet) { c.save(); c.translate(18, -22); c.rotate(-0.5); S(c, 'M-6 -2L16 -2.6C22 -4 25 -8 27 -9L27 9C25 8 22 4 16 2.6L-6 2z', '#ffc83d'); c.restore(); } c.restore();
}

// ---------- voadores ----------
function bat(c, p, f) {
  const k = sin(f * TAU), y = -22 + k * 3; c.save(); c.translate(0, y);
  if (p.wasp) { c.globalAlpha = 0.75; for (const r of [-0.9 + k * 0.4, -0.3 + k * 0.4]) { c.save(); c.translate(-2, -6); c.rotate(r - 1); S(c, 'M0 0C8 -8 24 -7 26 -1C22 5 8 5 0 0z', '#e8f8ff'); c.restore(); } c.globalAlpha = 1; S(c, 'M-4 -6C-18 -9 -24 1 -21 8C-12 10 -5 6 -2 1z', p.c); L(c, 'M-10 -7L-8 6M-15 -5L-13 8', INK, 3); L(c, 'M-21 8L-26 14', INK, 2.4); S(c, el(3, -3, 8.5, 7.5), dark(p.c, 0.45)); S(c, el(11, -5, 6.5, 6), p.c); eye(c, 13, -6, '#ff4a3d', 1.2, 1); L(c, 'M12 -10C14 -16 18 -17 20 -16', INK, 1.5); c.restore(); return; }
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.rotate(-k * 0.45); S(c, 'M4 -3C12 -18 26 -18 34 -11C29 -8 29 -3 28 2C24 -2 20 -1 18 5C14 0 9 0 5 5z', dark(p.c, 0.18)); L(c, 'M6 -2C14 -11 22 -13 32 -11M7 0C13 -5 20 -6 27 0', dark(p.c, 0.5), 1.1); c.restore(); }
  S(c, 'M-8 -9L-11 -21L-3 -13z', p.c); S(c, 'M8 -9L11 -21L3 -13z', p.c); if (p.horned) horns(c, 0, -9, 0.62); S(c, 'M-9 -5C-9 -16 9 -16 9 -5C9 4 5 11 0 11C-5 11 -9 4 -9 -5z', p.c); eye(c, -1, -5, '#ffe04a', 1, 1); eye(c, 5.4, -5, '#ffe04a', 0.95, -1); F(c, 'M0 1L1.4 5L2.8 1zM4 1L5.2 5L6.6 1z', '#fff'); c.restore();
}
function bird(c, p, f) {
  const k = sin(f * TAU); c.save(); c.translate(0, -24 + k * 3); for (const [q, z] of [[-6, 0.3], [0, 0], [6, -0.3]]) { c.save(); c.translate(-8, 4); c.rotate(2.7 + z + k * 0.08); S(c, 'M0 -2C12 -6 24 -5 32 0C24 5 12 5 0 3z', q ? p.c2 : p.c); c.restore(); }
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.rotate(-k * 0.5 - 0.1); S(c, 'M3 -4C10 -20 26 -30 40 -26C36 -21 38 -17 36 -13C32 -13 32 -7 28 -5C24 -6 22 1 16 2C12 0 8 5 3 5z', p.c); F(c, 'M22 -6C28 -10 34 -16 37 -22C36 -14 30 -8 28 -5z', p.c2); L(c, 'M10 -6C18 -14 26 -19 34 -20', p.c2, 1.5); c.restore(); }
  S(c, 'M-9 0C-9 -10 6 -12 9 -5C10 4 4 10 -2 10C-7 9 -9 5 -9 0z', p.c); S(c, 'M2 -8C2 -18 14 -20 16 -12C16 -7 11 -4 6 -4z', p.c); S(c, 'M14.6 -13L24 -10L15 -8z', '#ffb03a', { lw: 1.3 }); S(c, 'M5 -16C1 -24 -4 -25 -8 -23C-4 -21 -1 -17 2 -13zM9 -18C8 -25 4 -29 1 -30C3 -25 4 -20 6 -16z', p.c2, { lw: 1.2 }); eye(c, 11, -12.6, '#ff6ad0', 1, 1); c.restore();
}
function skull(c, p, f) {
  const k = sin(f * TAU), y = -20 + k * 3; c.save(); c.translate(0, y); if (p.winged) wingFeather(c, '#fff0d0', 0.55, f, 0);
  for (let i = 0; i < 5; i++) { const q = sin(f * TAU + i * 1.7) * 3; F(c, `M${-10 + i * 5} -8C${-13 + i * 4 + q} -18 ${-8 + i * 4} -22 ${-7 + i * 4 + q} ${-27 + Math.abs(i - 2) * 4}C${-3 + i * 4} -20 ${0 + i * 4} -15 ${-4 + i * 5} -8z`, i % 2 ? p.c2 : lite(p.c2, 0.4)); }
  if (p.eyeball) { S(c, el(0, 0, 13, 12.4), '#f3e6d8'); L(c, 'M-11 3L-4 1M-9 -6L-3 -3M-6 9L-2 5', '#d8402a', 1.1); S(c, el(4, 0, 6.8, 7), p.c2, { lw: 1.2 }); F(c, el(5.4, 0, 2.4, 5), INK); F(c, el(3, -3, 1.6, 1.6), '#fff'); }
  else { S(c, 'M-11 -2C-12 -14 12 -15 13 -2C13 3 10 5 9 6L9 11L-4 11L-5 6C-9 5 -11 2 -11 -2z', p.c); F(c, el(1, -2, 3.8, 4), INK); F(c, el(9, -2, 3, 3.8), INK); F(c, 'M4.6 3L6.6 3L5.6 6z', INK); L(c, 'M-1 8L-1 11M2.4 8L2.4 11M5.6 8L5.6 11', INK, 1.2); eye(c, 1.4, -2, p.c2, 0.8, 0); eye(c, 9, -2, p.c2, 0.7, 0); } c.restore();
}
function frog(c, p, f) {
  const k = Math.abs(sin(f * TAU)), q = 1 - k * 0.12; c.save(); c.scale(1 + k * 0.08, q);
  S(c, 'M-17 -4C-24 -10 -22 -18 -14 -17L-6 -6L-8 0L-20 0z', dark(p.c, 0.15)); S(c, 'M15 -4C22 -9 21 -16 14 -16L7 -6L8 0L19 0z', dark(p.c, 0.1));
  S(c, 'M-15 -10C-15 -24 15 -26 17 -11C17 -3 10 0 1 0C-9 0 -15 -3 -15 -10z', p.c); S(c, 'M-8 -7C-6 -13 12 -13 14 -7C12 -1 -5 0 -8 -7z', p.c2, { lw: 1.1 });
  if (p.flower) for (let i = 0; i < 6; i++) { c.save(); c.translate(0, -23); c.rotate(i * TAU / 6); S(c, 'M2 -4C9 -8 15 -3 13 1C10 5 5 5 2 3z', p.c2, { lw: 1.2 }); c.restore(); } else F(c, 'M-9 -17a2.6 2.2 0 1 0 5 0a2.6 2.2 0 1 0 -5 0zM-3 -20a2 1.6 0 1 0 4 0a2 1.6 0 1 0 -4 0z', dark(p.c, 0.3));
  S(c, el(3, -22, 5, 5), p.c); S(c, el(13, -21, 4.6, 4.6), p.c); F(c, el(4, -22, 3, 3), '#fff'); F(c, el(14, -21, 2.8, 2.8), '#fff'); F(c, el(5, -22, 1.4, 2.2), INK); F(c, el(15, -21, 1.3, 2), INK); L(c, 'M-2 -10C4 -7 12 -7 16 -11', INK, 1.4); if (p.crown) crown(c, 8, -27, 0.85); c.restore();
}
function scorp(c, p, f) {
  const k = sin(f * TAU) * 3;
  for (const [x, d] of [[-9, 1], [-2, -1], [5, 1]]) { L(c, `M${x} -9L${x - 5} -13L${n1(x - 7 + k * d)} 0`, INK, 4.4); L(c, `M${x} -9L${x - 5} -13L${n1(x - 7 + k * d)} 0`, dark(p.c, 0.2), 2.2); }
  if (p.mantis) { S(c, 'M-20 -10C-26 -16 -12 -26 2 -20L6 -12C-4 -6 -14 -6 -20 -10z', p.c); S(c, 'M2 -12L4 -34L12 -34L12 -12z', lite(p.c, 0.1)); S(c, 'M2 -40L20 -42L13 -31z', p.c); eye(c, 7, -39, '#5af07a', 1.1, 1); eye(c, 15, -39, '#5af07a', 1, -1); for (const y of [-28, -22]) { c.save(); c.translate(10, y); c.rotate(0.2 + k * 0.06); S(c, 'M0 -2L12 -8C22 -10 26 0 24 8C20 0 16 -3 0 3z', '#fff0b8'); c.restore(); } return; }
  L(c, `M-12 -12C-28 -14 -28 ${-36 + k} -8 ${-36 + k}`, INK, 8); L(c, `M-12 -12C-28 -14 -28 ${-36 + k} -8 ${-36 + k}`, p.c, 5); S(c, `M-10 ${-40 + k}L4 ${-33 + k}L-8 ${-31 + k}z`, '#ffe27a');
  S(c, 'M-17 -9C-17 -19 11 -20 14 -10C13 -4 -14 -3 -17 -9z', p.c); L(c, 'M-10 -16L-10 -6M-3 -17L-3 -5M4 -17L4 -5', dark(p.c, 0.45), 1.4);
  for (const y of [-14, -7]) { L(c, `M11 ${y}L20 ${y - 3}`, INK, 5); S(c, `M18 ${y - 7}C27 ${y - 10} 31 ${y - 5} 30 ${y - 1}L24 ${y - 3}L28 ${y + 2}C24 ${y + 4} 18 ${y + 2} 18 ${y - 7}z`, lite(p.c, 0.12)); } eye(c, 9, -13, '#ff4a3d', 0.9, 1); if (p.crown) crown(c, 7, -19, 0.72);
}
function dragon(c, p, f) {
  const k = sin(f * TAU), y = -Math.abs(k) * 2; L(c, `M-12 -12C-26 -8 -30 ${-16 + k * 3} -36 ${-22 + k * 3}`, INK, 8); L(c, `M-12 -12C-26 -8 -30 ${-16 + k * 3} -36 ${-22 + k * 3}`, p.c, 5);
  c.save(); c.translate(0, y); for (const d of [-0.35, 0.1]) { c.save(); c.translate(-4, -26); c.rotate(d - k * 0.28); S(c, 'M0 2C-6 -18 -22 -30 -38 -26C-32 -20 -34 -14 -30 -10C-25 -10 -24 -4 -20 0C-14 -4 -8 4 0 8z', d < 0 ? dark(p.c, 0.25) : p.c2); L(c, 'M-2 0C-10 -14 -22 -22 -34 -24M-4 2C-12 -6 -20 -10 -28 -11', dark(p.c, 0.35), 1.2); c.restore(); }
  S(c, `M${n1(-9 - k * 2)} -10L-2 -10L${n1(-1 - k * 2)} 0L${n1(-11 - k * 2)} 0z`, dark(p.c)); S(c, `M3 -10L10 -10L${n1(12 + k * 2)} 0L${n1(2 + k * 2)} 0z`, p.c);
  S(c, 'M-14 -14C-14 -28 8 -34 13 -22C16 -12 8 -6 -2 -6C-10 -6 -14 -9 -14 -14z', p.c); F(c, 'M2 -27C11 -25 13 -14 6 -7C1 -10 0 -20 2 -27z', p.c2); S(c, 'M2 -24C2 -40 10 -46 16 -44L18 -34C12 -34 12 -28 12 -22z', p.c);
  c.save(); c.translate(14, -44); S(c, 'M-6 -4L-16 -13L-3 -9zM0 -6L-4 -17L6 -7z', p.c2, { lw: 1.3 }); S(c, 'M-9 2C-9 -9 6 -10 10 -5C15 -4 20 -1 20 3C16 8 -2 9 -9 2z', p.c); eye(c, 4, -2.4, '#2a7aff', 1.1, 1); F(c, el(17.6, 1, 1, 0.8), INK); F(c, 'M9 5L10.6 9L12 4.6z', '#fff'); c.restore(); c.restore();
}

// ---------- caçador ----------
export const DEFAULT_LOOK = { skin: 2, hair: 1, hairc: 0, hood: 1, cape: 1, capec: 0, mark: 0, eye: 0 };
// o: {look, ac1, ac2, f, void}
export function hero(c, o) {
  const k = { ...DEFAULT_LOOK, ...o.look }, f = o.f || 0, run = o.idle ? 0 : 1, V = o.void;
  const st = sin(f * TAU) * 5 * run, bob = o.idle ? sin(f * TAU) * 0.7 * (o.amp || 1) : -Math.abs(sin(f * TAU)) * 2.2, w = sin(f * TAU + 1) * (o.idle ? 1.4 : 3);
  const sk = V ? '#2a2e34' : LOOK.skin[k.skin], hc = V ? '#0e1013' : LOOK.hairc[k.hairc], cc = V ? '#0e1013' : LOOK.capec[k.capec], ec = V ? '#ff4a3d' : o.ec || LOOK.eye[k.eye], a1 = V ? '#22262c' : o.ac1 || '#6a6258', a2 = V ? '#ff4a3d' : o.ac2 || '#3d3832', fit = !V && FITS[k.fit], pants = V ? '#15181c' : fit ? fit.pants : mix(a2, '#1c242b', 0.62), tunic = V ? '#1a1d22' : fit ? fit.tunic : mix(a2, '#27323a', 0.35);
  const ak = V ? 'trevas' : o.ak || 'trapos', A1 = V ? '#2a2f36' : (ITEMS[ak]?.c1 || a1), A2 = V ? '#0e1013' : (ITEMS[ak]?.c2 || a2), at = f;
  c.save(); c.translate(0, bob); if (!fit) armorBack(c, ak, A1, A2, at); c.restore();
  const pw = !V && k.pw; if (pw) for (const e of pw) if (MARKS[e]?.back) { c.save(); c.translate(0, bob); MARKS[e].back(c, f); c.restore(); }
  // capa
  if (k.cape === 1) S(c, `M-6 ${-29 + bob}C-15 -20 ${n1(-19 - w)} -10 ${n1(-22 - w * 1.6)} -1L${n1(-17 - w)} -5L${n1(-14 - w * 1.4)} 2L${n1(-9 - w)} -4L${n1(-5 - w)} 1L5 ${-26 + bob}z`, cc);
  if (k.cape === 3) { S(c, `M-7 ${-29 + bob}C-17 -18 ${n1(-20 - w)} -8 ${n1(-20 - w * 1.4)} 2L${n1(8 - w)} 2L8 ${-26 + bob}z`, cc); L(c, `M${n1(-19 - w * 1.4)} -1L${n1(7 - w)} -1`, '#ffc83d', 1.6); }
  if (CAPES[k.cape]) CAPES[k.cape](c, f, w, bob, cc);
  if (fit) { c.save(); c.translate(0, bob); fit.back?.(c, w * 0.5, f); c.restore(); }
  // pernas
  const boot = fit ? fit.boot : mix(a2, '#101418', 0.35);
  for (const [x, s, z] of [[-3.4, -st, 0.2], [3.6, st, 0]]) { const up = Math.max(0, s * 0.35); S(c, `M${x - 3.4} -14L${x + 3.4} -14L${n1(x + s + 3)} ${n1(-4 - up)}L${n1(x + s - 3.2)} ${n1(-4 - up)}z`, dark(pants, z), { lw: 1.6 }); S(c, `M${n1(x + s - 3.6)} ${n1(-6 - up)}L${n1(x + s + 3.4)} ${n1(-6 - up)}L${n1(x + s + 6)} ${n1(-0.6 - up)}L${n1(x + s + 5.6)} ${n1(0.6 - up)}L${n1(x + s - 3.8)} ${n1(0.6 - up)}z`, dark(boot, z), { lw: 1.6 }); }
  c.save(); c.translate(0, bob);
  // braço de trás
  if (!o.dual) S(c, `M-6 -26C-12 -24 ${n1(-13 - st * 0.5)} -17 ${n1(-11 - st * 0.7)} -13L${n1(-7 - st * 0.7)} -13C-6 -17 -4 -20 -4 -24z`, dark(tunic, 0.25));
  // tronco: túnica, peitoral e cinto
  S(c, 'M-7.4 -28C-9.4 -21 -9 -14 -9.8 -9L-4 -7.4L1 -9L6 -7.4L10.4 -9.6C9.2 -15 9.4 -21 7.6 -28z', tunic);
  const sh = d => { if (!fit) return pauldron(c, ak, A1, A2, d, at); c.save(); c.translate(d > 0 ? 8.4 : -8.6, -26); c.scale(d, 1); fit.sh(c, d, f); c.restore(); };
  if (fit) { if (!o.dual) sh(-1); fit.body(c, w * 0.35, f); } else { armorBody(c, ak, A1, A2, w * 0.35); if (!o.dual) sh(-1); } // com duas armas, quem desenha este ombro é o braço (offArm)
  if (k.cape === 2) { S(c, `M-7 -30C-16 -30 ${n1(-24 - w)} ${n1(-30 + w)} ${n1(-31 - w)} ${n1(-24 + w * 1.6)}L${n1(-27 - w)} ${n1(-20 + w * 1.6)}C${n1(-20 - w)} ${n1(-24 + w)} -14 -24 -6 -25z`, cc); S(c, 'M-8 -31.4C-3 -28 6 -28 9.6 -31.4L9 -25.6C4 -23.4 -4 -23.4 -8 -26z', cc); }
  if (fit?.head) { head(c, { ...k, hood: k.hood === 2 ? 2 : 0, hair: k.fit >= 7 ? k.hair : 0 }, { sk, hc, cc, ec, V, w, f }); fit.head(c, -38, ec, w * 0.5, f); } else head(c, k, { sk, hc, cc, ec, V, w, f });
  if (k.velho) { S(c, 'M-6 -35C-7 -27 -4 -20 3 -14C8 -20 12 -27 11.600 -34.500C8 -31.500 1 -31 -6 -35z', hc, { lw: 1.5 }); L(c, 'M-2 -29L2 -19M3 -29L3.600 -18M8 -29L6 -20', dark(hc, 0.25), 1); L(c, 'M1 -32.600C3 -34 5.600 -34 7 -32.800C8.400 -34 10 -34 11.400 -32.800', dark(hc, 0.12), 2.2); }
  if (k.hk && !V && !fit?.head && HELMS[k.hk]) HELMS[k.hk](c, -38, ec, w * 0.5, f);
  // braço da frente (a arma é desenhada pelo jogo, girando na mão)
  if (!o.noArm) { S(c, `M6 -27C11.6 -26 ${n1(13.6 + st * 0.4)} -20 ${n1(12.6 + st * 0.6)} -15L${n1(8.4 + st * 0.6)} -14.4C7.6 -18 6 -21 5 -24z`, tunic); S(c, el(n1(10.8 + st * 0.6), -13.4, 3, 3), fit?.glove || (k.hood === 5 && !fit ? a1 : dark(sk, 0.05)), { lw: 1.5 }); }
  if (!o.noArm) sh(1);
  if (!V) { const hx = 10.8 + st * 0.6, hy = -13.4; if (k.gk && !o.noArm) mitt(c, k.gk, hx, hy, f); if (pw) for (const e of pw) if (!o.noArm || e !== 'fogo' && e !== 'terra') MARKS[e]?.front?.(c, f, hx, hy); }
  c.restore();
}
function head(c, k, { sk, hc, cc, ec, V, w, f = 0 }) {
  const y = -38; if (k.hk && HELMS[k.hk]) k = { ...k, hood: 0, hair: k.hair === 3 || k.hair === 5 ? k.hair : 0 }; const hooded = k.hood === 1, helm = k.hood === 5;
  if (!hooded && !helm) { // cabelo de trás
    if (k.hair === 3) S(c, `M-9 ${y - 4}C-15 ${y + 6} ${n1(-15 - w)} ${y + 16} ${n1(-13 - w)} ${y + 22}L${n1(-4 - w * 0.5)} ${y + 20}L3 ${y + 6}z`, hc);
    if (k.hair === 5) S(c, `M-8 ${y - 6}C-18 ${y - 10} ${n1(-24 - w)} ${y + 2} ${n1(-22 - w)} ${y + 14}C${n1(-17 - w)} ${y + 8} -13 ${y + 2} -7 ${y + 1}z`, hc);
    if (k.hair === 7) for (const x of [-9, -5]) for (let i = 0; i < 4; i++) S(c, el(n1(x - i * 0.6 - w * i * 0.2), y + 6 + i * 4.6, 2.7, 2.7), hc, { lw: 1.2 });
    if (k.hair === 6) for (const [x, q, r] of [[-9, -4, 6], [-10, 3, 5], [-5, -10, 6]]) S(c, el(x, y + q, r, r), hc);
  }
  if (k.hood === 4) { S(c, `M-6 ${y - 7}C-14 ${y - 10} -15 ${y - 20} -9 ${y - 25}C-10 ${y - 17} -5 ${y - 14} 0 ${y - 9}z`, '#e8ddc4'); S(c, `M5 ${y - 8}C12 ${y - 11} 14 ${y - 20} 9 ${y - 25}C9 ${y - 18} 5 ${y - 14} 1 ${y - 10}z`, '#f4ecd8'); }
  // rosto
  S(c, `M-8 ${y - 1}C-8.4 ${y - 10} 9.4 ${y - 11} 10 ${y - 1}C10.4 ${y + 5} 6.6 ${y + 9.6} 2 ${y + 9.6}C-3.6 ${y + 9.6} -7.8 ${y + 5} -8 ${y - 1}z`, sk, { lw: 1.7 });
  if (!hooded && !helm) S(c, el(-6.4, y + 2, 2.2, 2.8), sk, { lw: 1.2 });
  if (k.mark === 1) L(c, `M7 ${y - 5}L4.4 ${y + 5}`, '#a83a3a', 1.2);
  if (k.mark === 2) { F(c, `M-1 ${y + 3.4}L9 ${y + 3}L8.6 ${y + 5.4}L-0.4 ${y + 5.6}z`, alpha('#c22a2a', 0.85)); }
  if (k.mark === 3) L(c, `M-3.6 ${y + 1}L-2 ${y + 4}L-4 ${y + 6}M3.8 ${y - 7}L3.8 ${y - 4}`, ec, 1.2);
  if (hooded || k.hood === 2) { if (hooded) { c.globalAlpha = 0.42; F(c, `M-8 ${y - 2}C-7 ${y - 10} 9 ${y - 10} 10 ${y - 1}L10 ${y + 2}C6 ${y - 1} -2 ${y - 1} -7 ${y + 3}z`, INK); c.globalAlpha = 1; } }
  // olhos
  for (const [x, s] of [[2, 1], [7.4, 0.88]]) { F(c, el(x, y + 0.6, 2 * s, 2.7 * s), INK); F(c, el(x + 0.2, y + 0.7, 1.35 * s, 2 * s), ec); F(c, el(x + 0.7, y - 0.3, 0.55, 0.7), '#fff'); }
  if (hooded || V) { c.fillStyle = alpha(ec, 0.25); c.beginPath(); c.arc(4.6, y + 0.6, 7, 0, TAU); c.fill(); }
  if (k.hood === 2) { S(c, `M-7.4 ${y + 2.6}L10 ${y + 3}C9.6 ${y + 8} 6 ${y + 10.4} 2 ${y + 10.4}C-3 ${y + 10.4} -7 ${y + 7} -7.4 ${y + 2.6}z`, '#20272d', { lw: 1.5 }); L(c, `M3 ${y + 5.6}L8 ${y + 5.4}`, ec, 1); }
  else if (!hooded && !V) L(c, `M3.4 ${y + 5.8}C5 ${y + 6.6} 6.4 ${y + 6.4} 7.2 ${y + 5.4}`, dark(sk, 0.6), 1.1);
  if (!hooded && !helm) {
    const cap = `M-9.6 ${y + 3}C-12 ${y - 12} 6 ${y - 17} 10.6 ${y - 4}C7 ${y - 6.6} 3 ${y - 6.4} 0 ${y - 5}C-3 ${y - 3.6} -5 ${y - 2} -5.6 ${y + 2}z`;
    if (k.hair === 1) S(c, `M-9.6 ${y + 3}C-13 ${y - 9} -5 ${y - 15} -1 ${y - 13}L1 ${y - 16}L4 ${y - 12.6}L8 ${y - 13.4}L8.6 ${y - 9.4}L11.6 ${y - 7}C9 ${y - 6} 7 ${y - 3} 6 ${y - 4.6}L3.6 ${y - 3}L1 ${y - 5}L-3 ${y - 2}L-5.6 ${y + 2.4}z`, hc);
    if (k.hair === 2) { S(c, `M-8.6 ${y - 2}L-13 ${y - 8}L-7 ${y - 9}L-9 ${y - 17}L-2 ${y - 13}L0 ${y - 21}L4 ${y - 13}L9 ${y - 18}L8.6 ${y - 7}C4 ${y - 9.6} -3 ${y - 8} -8.6 ${y - 2}z`, hc); }
    if (k.hair === 3 || k.hair === 5 || k.hair === 7) S(c, cap, hc);
    if (k.hair === 4) S(c, `M-9.6 ${y + 5}C-13 ${y - 12} 8 ${y - 18} 11 ${y - 4}C11 ${y + 1} 9 ${y + 3} 6 ${y + 5}C7 ${y - 1} 4 ${y - 4} 0 ${y - 4}C-4 ${y - 3} -5 ${y} -5.6 ${y + 5}z`, hc);
    if (k.hair === 6) for (const [x, q, r] of [[-2, -9, 5.6], [4, -9.4, 5.4], [9, -6, 4], [-7, -4, 4.6]]) S(c, el(x, y + q, r, r), hc, { lw: 1.5 });
  }
  if (hooded) { S(c, `M-10 ${y + 11}C-14 ${y - 8} -3 ${y - 17} 5 ${y - 15}C12 ${y - 12} 13 ${y - 3} 11.6 ${y + 4}C10 ${y - 6} 1 ${y - 8} -2 ${y}C-3 ${y + 6} -3 ${y + 9} 1 ${y + 11.6}z`, cc); L(c, `M-1.6 ${y + 1}C0 ${y - 7} 9 ${y - 6.4} 11 ${y + 2}`, lite(cc, 0.28), 1.1); }
  if (k.hood === 6) throneCrown(c, y); if (k.hood === 7) emperorCrown(c, y, f);
  if (k.hood === 3) { S(c, `M-9 ${y - 3}L-11.6 ${y - 14}L-6 ${y - 9.6}L-3.4 ${y - 18}L0.6 ${y - 10.6}L4.4 ${y - 18.6}L6.4 ${y - 10}L11.6 ${y - 14}L10.4 ${y - 3}C5 ${y - 6.4} -4 ${y - 6.4} -9 ${y - 3}z`, '#ece4d0'); F(c, el(0.8, y - 7.6, 1.6, 2), ec); }
  if (helm) { S(c, `M-10 ${y + 8}C-14 ${y - 13} 11 ${y - 17} 12 ${y - 1}L11.6 ${y + 7}L7 ${y + 9.6}L6.4 ${y + 3}L-1 ${y + 3}L-1.4 ${y + 11}z`, '#b9c4c9'); F(c, `M-1.6 ${y - 1.6}L12 ${y - 2.4}L12 ${y + 2.8}L-1.6 ${y + 2.8}z`, INK); for (const x of [2.4, 7.8]) F(c, el(x, y + 0.6, 1.7, 1.5), ec); S(c, `M-1 ${y - 12}C-5 ${y - 23} -18 ${y - 18} -19 ${y - 7}C-14 ${y - 13} -8 ${y - 13} 2 ${y - 10}z`, cc); }
}

const FN = { hum, beast, serp, golem, ghost, bat, bird, skull, frog, scorp, dragon, hero: (c, p, f) => { hero(c, { look: { hood: 1, cape: 3 }, f, void: p.void }); c.save(); c.translate(11, -15); c.rotate(-0.8); drawWeapon(c, 'nulidade'); c.restore(); }, ...BEYOND, ...RUINART, ...LASTART, ...NEOART };
// Quem é "você" para o reflexo e para a última luta. Trocar limpa só esses dois desenhos.
export function setSelf(me, past) { const k = JSON.stringify([me, past]); if (setSelf.k === k) return; setSelf.k = k; SELF.me = me; SELF.past = past || me; for (const id of [...cache.keys()]) if (/^(SIL)?(copia|voce)\b/.test(id)) cache.delete(id); }
// 'bau#' é o baú fechado, antes de mostrar os dentes
export const def = key => { if (key.endsWith('#')) key = key.slice(0, -1); return MOBS[key] || BOSSES[key]; };
export function creature(c, key, f) { const m = def(key); FN[m.spr.f](c, key.endsWith('#') ? { ...m.spr, shut: 1 } : m.spr, f); if (m.spr.rot) cracks(c, m.spr.c2, m.r + m.t); }

// ---------- cache de quadros ----------
// Celular tem pouca memória de vídeo. Passou do teto, saem os quadros parados há mais tempo; os da luta atual ficam.
const cache = { m: new Map(), sum: 0, cap: (globalThis.navigator?.deviceMemory || 8) <= 3 ? 72e6 : 112e6,
  get(k) { const e = this.m.get(k); if (!e) return; e.t = performance.now(); return e.v; },
  set(k, v) { this.delete(k); const cv = v.cv || v, n = cv.width * cv.height * 4; this.m.set(k, { v, cv, n, t: performance.now() }); this.sum += n; if (this.sum > this.cap) this.trim(this.cap * 0.8, 5000); },
  drop(k, e) { this.m.delete(k); this.sum -= e.n; e.cv.width = e.cv.height = 1; }, // zerar o tamanho devolve a memória na hora, sem esperar o navegador
  delete(k) { const e = this.m.get(k); if (e) this.drop(k, e); },
  keys() { return this.m.keys(); },
  clear() { for (const [k, e] of [...this.m]) this.drop(k, e); this.sum = 0; },
  trim(to, idle = 0) { const now = performance.now(); for (const [k, e] of [...this.m].sort((a, b) => a[1].t - b[1].t)) { if (this.sum <= to || now - e.t < idle) break; this.drop(k, e); } },
  old(k) { const e = this.m.get(k); if (e) e.t -= 6e4; } // só serviu de molde: é o primeiro a sair
};
export const trimCache = mb => cache.trim(mb * 1e6), cacheSize = () => cache.sum;
const mk = (w, h) => { const v = document.createElement('canvas'); v.width = Math.max(1, Math.ceil(w)); v.height = Math.max(1, Math.ceil(h)); return v; };
export const FRAMES = 8;
const BW = 66, BU = 82, BD = 12, BOX = [BW, BU, BD];
let Q = 2, lim = 3; export const setQuality = q => { q = Math.min(q, lim); if (q !== Q) { Q = q; cache.clear(); } };
export function clearCache() { cache.clear(); }
// Desenho pequeno e fixo, feito uma vez só: u é o tamanho em unidades da luta.
export function baked(id, w, h, draw) { let r = cache.get(id); if (r) return r; r = mk(w * Q, h * Q); const c = r.getContext('2d'); c.scale(Q, Q); draw(c); cache.set(id, r); return r; }
// O aparelho às vezes apaga os desenhos guardados quando a memória de vídeo acaba. Confere um deles; se estiver vazio, refaz tudo mais leve.
let eyeC = null, turnI = 0, bad = 0; const onLost = [];
export const whenLost = f => onLost.push(f);
export function check() {
  const L = [...cache.m].filter(([, e]) => e.v.cv && performance.now() - e.t < 1500); eyeC ||= mk(16, 16).getContext('2d', { willReadFrequently: true });
  for (let n = 0; n < 2 && L.length; n++) { const [k, e] = L[(turnI += 7) % L.length]; eyeC.clearRect(0, 0, 16, 16); eyeC.drawImage(e.cv, 0, 0, 16, 16); const d = eyeC.getImageData(0, 0, 16, 16).data; let ok = false; for (let i = 3; i < d.length && !ok; i += 4) ok = d[i] > 0; if (!ok) { cache.delete(k); bad++; } } // um vazio só: refaz esse
  if (bad > 1) purge(true);
}
// less: faltou memória, então daqui para a frente guarda menos e desenha mais leve
export function purge(less) { bad = 0; if (less) { cache.cap = Math.max(4e7, cache.cap * 0.7); lim = 2; Q = Math.min(Q, lim); } cache.clear(); for (const f of onLost) f(); }
// variant: '' normal | 'w' branco (dano) | 's' sombra | 'i' congelado
function post(src, variant, w, h, q, ey) {
  if (!variant) return src;
  const v = mk(w, h), c = v.getContext('2d');
  if (variant === 'w' || variant === 'i') { c.drawImage(src, 0, 0, w, h); c.globalCompositeOperation = 'source-atop'; c.fillStyle = variant === 'w' ? 'rgba(255,255,255,.88)' : 'rgba(140,215,255,.62)'; c.fillRect(0, 0, w, h); return v; }
  if (variant === 'n') { // Pesadelo: cores afundadas em carmim, contorno aceso e olhos vermelhos
    const sil = mk(w, h), s = sil.getContext('2d'); s.drawImage(src, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#ff1f4c'; s.fillRect(0, 0, w, h); c.globalAlpha = 0.13; for (let i = 0; i < 8; i++) c.drawImage(sil, cos(i * TAU / 8) * 3.6 * q, sin(i * TAU / 8) * 3.6 * q); c.globalAlpha = 0.9; for (let i = 0; i < 8; i++) c.drawImage(sil, cos(i * TAU / 8) * 0.9 * q, sin(i * TAU / 8) * 0.9 * q); c.globalAlpha = 1;
    const b = mk(w, h), d = b.getContext('2d'); d.drawImage(src, 0, 0); d.globalCompositeOperation = 'source-atop'; const g = d.createLinearGradient(0, h * 0.2, 0, h); g.addColorStop(0, 'rgba(40,4,28,.34)'); g.addColorStop(1, 'rgba(110,6,36,.66)'); d.fillStyle = g; d.fillRect(0, 0, w, h); c.drawImage(b, 0, 0);
    for (const [x, y, z] of ey || []) { c.drawImage(glow('#ff1f4c', 1), x - z * 4.4, y - z * 4.4, z * 8.8, z * 8.8); c.fillStyle = '#ffe4e0'; c.beginPath(); c.ellipse(x, y, z * 1.5, z, 0.2, 0, TAU); c.fill(); } return v;
  }
  const col = variant === 's' ? '#62f0c4' : variant === 's1' ? '#ffd35a' : variant === 's2' ? '#ff9ae8' : SHC[+variant[1]] || '#62f0c4', sil = mk(w, h), s = sil.getContext('2d'); s.drawImage(src, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = col; s.fillRect(0, 0, w, h);
  c.globalAlpha = 0.16; for (let i = 0; i < 8; i++) c.drawImage(sil, cos(i * TAU / 8) * 4 * q, sin(i * TAU / 8) * 4 * q); c.globalAlpha = 1; for (let i = 0; i < 8; i++) c.drawImage(sil, cos(i * TAU / 8) * 1.1 * q, sin(i * TAU / 8) * 1.1 * q);
  const b = mk(w, h), d = b.getContext('2d'); d.drawImage(src, 0, 0); d.globalCompositeOperation = 'source-atop'; const g = d.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(8,16,20,.8)'); g.addColorStop(0.75, 'rgba(8,20,22,.88)'); g.addColorStop(1, alpha(col, 0.55)); d.fillStyle = g; d.fillRect(0, 0, w, h);
  c.drawImage(b, 0, 0);
  for (const [x, y, z] of ey || []) { c.drawImage(glow(col, 1), x - z * 5, y - z * 5, z * 10, z * 10); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, z * 1.8, z * 1.2, 0.2, 0, TAU); c.fill(); }
  return v;
}
// Chefes altos ou largos demais para o quadro comum.
const BIG = [78, 106, 26], TALL = new Set(['caosz', 'primeiro', 'guardiao', 'estandarteb', 'mercador', 'levvidro', 'rainhar', 'relojoeira', 'torre', 'arqverd', 'carrasco', 'carregador', 'torrinha', 'voce', 'monarcac', 'rainharosa', 'jardineiro', 'cervinho', 'pedagio', 'elefante', 'pedestal', 'semaforo']), HUGE = [104, 156, 30], VAST = new Set(Object.keys(BOSSES).filter(k => BOSSES[k].t >= 14));
export function sprite(key, frame, variant = '', s = 1) {
  const id = key + '|' + frame + '|' + variant + '|' + s; let r = cache.get(id); if (r) return r;
  const n = key.replace('#', ''), b = VAST.has(n) || BOSSES[n]?.neo ? HUGE : TALL.has(n) ? BIG : null, [X, U, V] = b || BOX, q = Math.min(Q * s, Math.max(s, 5)) * (variant === 'w' ? 0.5 : 1), w = Math.ceil(X * 2 * q), h = Math.ceil((U + V) * q);
  if (variant) { const o = sprite(key, frame, '', s); r = { cv: post(o.cv, variant, w, h, Math.max(1, q / s), o.eyes), s, b }; if (variant === 'n') cache.old(key + '|' + frame + '||' + s); } else { const v = mk(w, h), c = v.getContext('2d'); c.scale(q, q); c.translate(X, U); eyes = []; setFx(false); creature(c, key, frame / FRAMES); setFx(true); r = { cv: v, s, eyes, b }; eyes = null; }
  cache.set(id, r); return r;
}
// As asas dos renascidos passam da caixa comum: o quadro delas é maior.
const WING = [96, 112, 16], boxOf = o => o.look?.cape >= 10 || o.look?.hk || o.look?.pw?.length || ITEMS[o.ak]?.neo ? WING : null;
export function heroSprite(id, o, frame, idle, variant = '') {
  const k = id + '|' + frame + '|' + (idle ? 1 : 0) + '|' + variant; let r = cache.get(k); if (r) return r;
  const b = boxOf(o), [X, U, V] = b || [BW, BU, BD], q = Q * 1.05, w = Math.ceil(X * 2 * q), h = Math.ceil((U + V) * q);
  if (variant) r = { cv: post(heroSprite(id, o, frame, idle).cv, variant, w, h, Q), s: 1.05, b }; else { const v = mk(w, h), c = v.getContext('2d'); c.scale(q, q); c.translate(X, U); hero(c, { ...o, f: frame / FRAMES, idle }); r = { cv: v, s: 1.05, b }; }
  cache.set(k, r); return r;
}
// altura ocupada acima do chão, para criaturas altas caberem no retrato
export function rise(spr) {
  if (spr.up) return spr.up; const [, U, V] = spr.b || BOX, H = Math.ceil(U + V), v = mk(8, H), c = v.getContext('2d', { willReadFrequently: true }); c.drawImage(spr.cv, 0, 0, 8, H); const d = c.getImageData(0, 0, 8, H).data;
  for (let y = 0; y < H; y++) for (let x = 0; x < 8; x++) if (d[(y * 8 + x) * 4 + 3] > 24) return spr.up = Math.max(20, U - y); return spr.up = U;
}
// meia largura ocupada pelo desenho, para criaturas compridas caberem na tela
export function reach(spr) {
  if (spr.hw) return spr.hw; const v = mk(BW * 2, BU + BD), c = v.getContext('2d', { willReadFrequently: true }); c.drawImage(spr.cv, 0, 0, v.width, v.height); const d = c.getImageData(0, 0, v.width, v.height).data; let m = 8;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 90) m = Math.max(m, Math.abs(((i - 3) / 4) % v.width - BW)); return spr.hw = m * (spr.b ? spr.b[0] / BW : 1);
}
export function blit(c, spr, x, y, fl = 1, sx = 1, sy = 1, rot = 0) {
  const s = spr.s, [X, U, V] = spr.b || BOX; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(fl * sx, sy); c.drawImage(spr.cv, -X * s, -U * s, X * 2 * s, (U + V) * s); c.restore();
}
// espada com aura: 6 quadros em cache
export const WX = 62, WY = 64, WW = 176, WH = 128;
// O que aparece no corpo: aparência copiada de item já conquistado, senão o equipamento de verdade.
export const shown = (look, st) => ({ wk: look?.tw && ITEMS[look.tw]?.cls === ITEMS[st.wk]?.cls ? look.tw : st.wk, ak: look?.ta && 'ap'.includes(ITEMS[look.ta]?.t || '-') ? look.ta : st.ak });
export const shVar = (star, col) => star ? 's' + star : col ? 'h' + col : 's';
// Tema de arma: troca o desenho inteiro, mas mantém a classe e o brilho das estrelas.
const armed = (c, key, star, t, skin) => { if (!skin) return drawWeapon(c, key, star, t); c.save(); c.scale(1.22, 1.22); skinWeapon(c, WS[skin], ITEMS[key].cls, t); c.restore(); };
export function weaponSprite(key, star = 0, t = 0, skin = 0) { const f = skin || ITEMS[key].r >= 3 || star ? Math.floor(t * 10) % 8 : 0, k = skin ? 'WK' + skin + ITEMS[key].cls + f : 'W' + key + star + f; let r = cache.get(k); if (r) return r; r = mk(WW * Q, WH * Q); const c = r.getContext('2d'); c.scale(Q, Q); c.translate(WX, WY); armed(c, key, star, f / 8 * 3.2, skin); cache.set(k, r); return r; }
export function weaponSil(key, col, skin = 0) { const k = 'WS' + (skin ? skin + ITEMS[key].cls : key) + col; let r = cache.get(k); if (r) return r; r = mk(WW * Q, WH * Q); const c = r.getContext('2d'); c.scale(Q, Q); c.translate(WX, WY); setFx(false); armed(c, key, 0, 0, skin); setFx(true); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, r.width, r.height); cache.set(k, r); return r; }
export function pauldronSprite(key, fit = 0, d = 1, fr = 0) { const k = 'O' + d + (fit ? 'f' + fit : key) + '|' + fr; let r = cache.get(k); if (r) return r; const v = mk(60 * Q, 60 * Q), c = v.getContext('2d'); c.scale(Q, Q); c.translate(d > 0 ? 22 : 38, 56); if (FITS[fit]) { c.translate(d > 0 ? 8.4 : -8.6, -26); c.scale(d, 1); FITS[fit].sh(c, d, fr / FRAMES); } else pauldron(c, key, ITEMS[key].c1, ITEMS[key].c2, d, fr / FRAMES); cache.set(k, v); return v; }
// Segunda arma: como cada tipo descansa na mão esquerda. [ângulo, lado do fio, mão x, mão y]
export const HOLD = { espada: [2.86, -1, -12, -13.4], katana: [2.94, -1, -12, -14], adaga: [2.3, -1, -11.4, -14.6], foice: [-2.28, -1, -11, -15], lanca: [-2.08, 1, -11.6, -14.4], marreta: [-2.3, 1, -11, -15], manopla: [-0.62, 1, 2.4, -20.6] };
// Braço esquerdo com a arma por cima do corpo. draw() desenha a arma com a mão na origem.
export function offArm(c, look, ak, hx, hy, bob, draw, big, fr = 0, fist = 0) { // fr: quadro do corpo (0 a 7), para o ombro mexer junto
  const [slv, skin] = sleeve(look, ak), x = -6.4, y = -24 + bob, ex = (x + hx) / 2 - (hx < x + 4 ? 2.6 : 0), ey = (y + hy) / 2 + 2; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(ex, ey, hx, hy); c.stroke(); c.strokeStyle = dark(slv, 0.12); c.lineWidth = 5.8; c.stroke();
  c.save(); c.translate(hx, hy); draw(); c.restore(); if (!fist) { c.fillStyle = INK; c.beginPath(); c.arc(hx, hy, 4.1, 0, TAU); c.fill(); c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, 2.8, 0, TAU); c.fill(); } if (big) { const f = FITS[look.fit]; c.save(); c.translate(0, bob); if (f) { c.translate(-8.6, -26); c.scale(-1, 1); f.sh(c, -1, fr / FRAMES); } else pauldron(c, ak, ITEMS[ak].c1, ITEMS[ak].c2, -1, fr / FRAMES); c.restore(); } else c.drawImage(pauldronSprite(ak, look.fit, -1, fr), -38, -56 + bob, 60, 60);
}
// cor da manga e da mão que segura a arma
export const sleeve = (look, ak) => { const f = FITS[look.fit]; return [f ? dark(f.tunic, 0.12) : dark(ITEMS[ak].c2, 0.25), f?.glove || LOOK.skin[look.skin] || '#c98']; };
export function glow(col, a = 1) { const k = 'G' + col + a; let r = cache.get(k); if (r) return r; r = mk(64, 64); const c = r.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, alpha(col, a)); g.addColorStop(0.35, alpha(col, a * 0.42)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(0, 0, 64, 64); cache.set(k, r); return r; }

// ---------- obstáculos ----------
export function prop(c, type, r, v, b) {
  const s = r / 20; c.save(); c.scale(s * (v === 1 ? -1 : 1), s);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 2, 27, 10, 0, 0, TAU); c.fill();
  const g = b.glow;
  if (PROPS[type]) PROPS[type](c, v, b);
  else if (type === 'stalag') { S(c, 'M-22 2L-14 -22L-8 -6L0 -46L8 -10L15 -26L23 2C10 8 -10 8 -22 2z', '#6a725c', { ox: -4 }); F(c, 'M-22 2C-14 -4 -2 -6 6 -3C12 -6 20 -4 23 2C10 8 -10 8 -22 2z', alpha(g, 0.55)); for (const [x, y] of [[-15, -2], [14, -4]]) { S(c, `M${x - 1.5} ${y}L${x + 1.5} ${y}L${x + 1} ${y - 7}L${x - 1} ${y - 7}z`, '#e8f0d0', { lw: 1 }); S(c, `M${x - 6} ${y - 6}C${x - 5} ${y - 14} ${x + 5} ${y - 14} ${x + 6} ${y - 6}z`, g, { lw: 1.2 }); } }
  else if (type === 'stump') { S(c, 'M-24 4C-14 0 -14 -12 -12 -24L12 -26C13 -12 16 -2 26 3C18 6 12 2 8 6C2 2 -4 7 -10 4C-14 7 -20 6 -24 4z', '#5a4a3a', { ox: -4 }); S(c, el(0, -25, 12.4, 5), '#a88a60'); L(c, el(0, -25, 7, 2.8), '#7a5f3c', 1.1); F(c, 'M-12 -20C-6 -14 2 -18 12 -20L12 -26L-12 -24z', alpha(g, 0.4)); S(c, 'M12 -12C20 -14 24 -10 23 -8C18 -6 14 -8 12 -8z', '#d87a4a', { lw: 1.2 }); }
  else if (type === 'rock') { S(c, 'M-24 3L-22 -14L-10 -26L4 -30L18 -20L25 -4L22 4C8 9 -12 9 -24 3z', '#a8694a', { ox: -5, oy: -4 }); L(c, 'M-10 -26L-4 -14L-10 -2M4 -30L10 -16L6 -6', dark('#a8694a', 0.4), 1.5); if (v === 2) { S(c, 'M-6 -28C-4 -38 6 -40 10 -32L8 -26z', '#ece2cc', { lw: 1.3 }); F(c, el(1, -32, 1.7, 2), INK); F(c, el(6, -32, 1.5, 2), INK); } }
  else if (type === 'tomb') { S(c, 'M-16 4L-16 -26C-16 -44 16 -44 16 -26L16 4z', '#7a86a0', { ox: -4, oy: -3 }); L(c, 'M0 -32L0 -14M-7 -26L7 -26', dark('#7a86a0', 0.45), 2.6); L(c, 'M8 -36L4 -28L9 -22', dark('#7a86a0', 0.5), 1.3); S(c, 'M-24 5C-20 -3 -10 -2 -6 3C0 -2 14 -3 24 4C10 9 -14 9 -24 5z', '#4a5a5a'); if (v === 2) { S(c, 'M10 2L10 -6L15 -6L15 2z', '#f0ead8', { lw: 1.1 }); c.drawImage(glow(g, 0.9), 0, -24, 25, 25); F(c, 'M12.5 -14C15.5 -10 14.5 -6 12.5 -6C10.5 -6 9.5 -10 12.5 -14z', g); } }
  else if (type === 'crystal') { S(c, 'M-20 3L-24 -14L-15 -22L-8 -4z', '#8fd4ea', { ox: -3 }); S(c, 'M-10 4L-12 -32L0 -48L11 -30L9 4z', '#bdeefa', { ox: -5, oy: -2 }); S(c, 'M8 4L14 -20L23 -14L20 3z', '#9adcf0', { ox: -3 }); L(c, 'M0 -48L-1 4M-12 -32L-1 -26L11 -30', '#f4feff', 1.3); }
  else if (type === 'column') { S(c, 'M-18 6L-18 -2L18 -2L18 6z', '#b8a88a'); S(c, v === 2 ? 'M-13 -2L-13 -30L-4 -36L2 -28L13 -34L13 -2z' : 'M-13 -2L-13 -46L13 -46L13 -2z', '#d8c8a4', { ox: -6, oy: 0 }); L(c, v === 2 ? 'M-6 -3L-6 -30M1 -3L1 -26M8 -3L8 -28' : 'M-6 -3L-6 -45M1 -3L1 -45M8 -3L8 -45', dark('#d8c8a4', 0.3), 1.3); if (v !== 2) S(c, 'M-18 -46L18 -46L15 -54L-15 -54z', '#e8dab8'); }
  else if (type === 'ember') { L(c, 'M0 4C-2 -14 2 -24 -2 -40M-1 -22C-10 -28 -14 -34 -16 -42M0 -28C8 -32 14 -36 18 -46M-2 -40L-7 -50M-2 -38L5 -52', INK, 9); L(c, 'M0 4C-2 -14 2 -24 -2 -40M-1 -22C-10 -28 -14 -34 -16 -42M0 -28C8 -32 14 -36 18 -46M-2 -40L-7 -50M-2 -38L5 -52', '#4a3a38', 5.4); L(c, 'M0 0C-1 -10 1 -18 0 -26M6 -32L12 -37', g, 1.6); S(c, 'M-16 5C-10 -4 8 -6 17 4C8 9 -8 9 -16 5z', '#3a3032'); }
  else if (type === 'statue') { S(c, 'M-17 6L-15 -8L15 -8L17 6z', '#b8b08c'); S(c, 'M-10 -8C-14 -22 -10 -32 -6 -36C-8 -46 8 -46 6 -36C12 -32 14 -22 10 -8z', '#d8d0a8', { ox: -4 }); if (v !== 2) L(c, 'M-4 -40L-1 -40M2 -40L5 -40', INK, 1.4); L(c, 'M-8 -28C-2 -20 4 -20 9 -28M0 -20L0 -10', dark('#d8d0a8', 0.35), 1.4); F(c, 'M-14 -10C-8 -14 -4 -6 2 -9C8 -14 12 -9 14 -8L15 -4L-15 -4z', '#7a9a4a'); F(c, el(9, -11, 2.4, 2.4), g); F(c, el(-9, -9, 2, 2), '#ff9ac0'); }
  else { S(c, 'M-16 4L-10 -34L0 -54L6 -26L16 -40L18 4C6 8 -8 8 -16 4z', '#16191d', { ox: -4, dk: 0.6 }); L(c, 'M0 -50L-2 2M16 -38L8 2', '#5a6068', 1.2); }
  c.restore();
}

// ---------- paisagens dos cartões de portal ----------
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function landscape(c, w, h, tier, t = 0, boss = null) {
  const b = BIOMES[tier], R = rng(tier * 97 + 13), light = tier === 8;
  const shade = sx => { if (!boss) return; const q = h / 92; c.save(); c.translate(sx, h * 0.86); c.scale(-q * 1.05, q * 1.05); const z = q > 2 ? 4 : 1, sp = sprite(boss, 1, '', z), v = silhouette(sp, light ? '#f4f1e8' : tier === 21 ? '#43297e' : dark(b.sky[0], 0.35), boss + tier + z); const [X, U, V] = sp.b || BOX, f = sp.b ? Math.min(1, 118 / (U + V)) : 1; c.drawImage(v, -X * f, -U * f, X * 2 * f, (U + V) * f); c.restore(); };
  if (hasPlan(tier)) vista(c, w, h, tier, t, R, shade); else {
  let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, b.sky[0]); g.addColorStop(0.72, b.sky[1]); g.addColorStop(1, lite(b.sky[1], 0.2)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const sx = w * 0.68, sy = h * 0.4, sr = h * 0.27; c.drawImage(glow(light ? '#111417' : lite(b.glow, 0.4), 0.55), sx - sr * 2.6, sy - sr * 2.6, sr * 5.2, sr * 5.2);
  c.fillStyle = light ? '#111417' : lite(b.glow, 0.65); c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
  for (let l = 0; l < 3; l++) {
    const y0 = h * (0.62 + l * 0.14), col = light ? mix('#cfcabd', '#15181c', l * 0.42) : mix(b.sky[1], b.edge, 0.42 + l * 0.29); c.fillStyle = col; c.beginPath(); c.moveTo(0, h); let x = -10; c.lineTo(x, y0);
    while (x < w + 20) {
      const s = (22 + R() * 34) * (h / 150) * (1 + l * 0.35), k = b.prop, near = Math.abs(x + s / 2 - sx) < sr * 1.5, H2 = s * (0.5 + R() * 0.9) * (near ? 0.1 : 1);
      if (k === 'stalag' || k === 'crystal' || k === 'shard') { c.lineTo(x + s * 0.3, y0 - H2 * 0.3); c.lineTo(x + s * 0.5, y0 - H2 * 1.3); c.lineTo(x + s * 0.72, y0 - H2 * 0.25); }
      else if (k === 'rock') { c.lineTo(x + s * 0.12, y0 - H2 * 0.95); c.lineTo(x + s * 0.7, y0 - H2); c.lineTo(x + s * 0.86, y0); }
      else if (k === 'tomb' || k === 'column' || k === 'statue') { c.lineTo(x + s * 0.3, y0); c.lineTo(x + s * 0.3, y0 - H2); if (k === 'tomb') c.quadraticCurveTo(x + s * 0.45, y0 - H2 * 1.35, x + s * 0.6, y0 - H2); else { c.lineTo(x + s * 0.24, y0 - H2 * 1.1); c.lineTo(x + s * 0.66, y0 - H2 * 1.1); c.lineTo(x + s * 0.6, y0 - H2); } c.lineTo(x + s * 0.6, y0); }
      else { c.lineTo(x + s * 0.42, y0); c.lineTo(x + s * 0.46, y0 - H2 * 1.5); c.lineTo(x + s * 0.3, y0 - H2 * 1.8); c.lineTo(x + s * 0.5, y0 - H2 * 1.62); c.lineTo(x + s * 0.68, y0 - H2 * 1.95); c.lineTo(x + s * 0.56, y0 - H2 * 1.4); c.lineTo(x + s * 0.58, y0); }
      x += s; c.lineTo(x, y0 + (R() - 0.5) * 5);
    } c.lineTo(w, h); c.closePath(); c.fill();
    if (l === 0) shade(sx);
  } }
  c.fillStyle = b.dust; for (let i = 0; i < 16; i++) { const px = (R() * w + sin(t * 0.4 + i) * 12 + w) % w, py = (R() * h - t * (5 + i % 4 * 3) % h + h * 4) % h; c.globalAlpha = 0.25 + 0.5 * Math.abs(sin(t + i)); c.beginPath(); c.arc(px, py, 1 + (i % 3) * 0.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
}
export function silhouette(sp, col, id) { const k = 'SIL' + id + col; let r = cache.get(k); if (r) return r; r = mk(sp.cv.width, sp.cv.height); const c = r.getContext('2d'); c.drawImage(sp.cv, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, r.width, r.height); cache.set(k, r); return r; }
export { BW, BU, BD, mk, rng };

// ícone de item já desenhado, para soltar no meio da luta
const ICO = new Map(); export function icon7(key, s, star = 0) { const id = key + '|' + s + '|' + star; let v = ICO.get(id); if (!v) { v = mk(s * 2, s * 2); const c = v.getContext('2d'); c.scale(2, 2); drawItem(c, key, s, star, 0.6); ICO.set(id, v); if (ICO.size > 90) ICO.delete(ICO.keys().next().value); } return v; }

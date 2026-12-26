// O desenho das habilidades das sombras. Cada matéria (osso, gelo, ouro...) tem uma forma própria,
// desenhada uma vez e reaproveitada: caindo do céu, voando, brotando do chão ou girando em volta.
import * as S from './sprites.js';
import { ART } from './arcana.js';
import { POWER } from './legion.js';
import { sfx } from './audio.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math, out3 = k => 1 - (1 - k) ** 3, cl = v => max(0, min(1, v)), rnd = (a, b) => a + Math.random() * (b - a);
const glow = (c, col, x, y, r, a = 1, sy = 1) => { if (a <= 0) return; c.globalAlpha = a; c.drawImage(S.glow(col, 1), x - r, y - r * sy, r * 2, r * 2 * sy); };
const F = (c, d, col) => { c.fillStyle = col; c.fill(new Path2D(d)); }, L = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };

// ---------- as formas: ponta para a direita, dentro de 92 x 44 ----------
const SHAPE = {
  bone(c, q) { S.S(c, 'M-28 -4L24 -4C24 -13 38 -11 34 -1C40 9 26 13 23 4L-28 4C-28 13 -42 10 -37 0C-42 -10 -28 -13 -28 -4z', q, { ox: 0, oy: -2.4 }); L(c, 'M-20 -1L12 -1', '#fffbe8', 1.6); },
  star(c, q) { S.S(c, 'M40 0L8 5L0 17L-6 5L-34 0L-6 -5L0 -17L8 -5z', q, { ox: -2 }); F(c, 'M26 0L4 2.500L0 9L-3 2.500L-20 0L-3 -2.500L0 -9L4 -2.500z', '#ffffff'); },
  rock(c, q) { S.S(c, 'M34 2L22 14L4 17L-18 14L-32 4L-28 -10L-10 -17L10 -14L26 -11z', q, { ox: -4, oy: -4 }); L(c, 'M-10 -16L-4 -4L-14 6M10 -13L8 0L18 8', S.dark(q, 0.45), 2); F(c, 'M-24 -7L-9 -13L-6 -9L-20 -3z', S.lite(q, 0.4)); },
  slime(c, q) { S.S(c, 'M34 0C28 12 10 17 -6 11C-18 8 -28 4 -40 0C-28 -4 -18 -8 -6 -11C10 -17 28 -12 34 0z', q, { ox: -2, oy: -3 }); disc(c, 14, -5, 4, S.lite(q, 0.7)); disc(c, 4, 4, 2.6, S.lite(q, 0.45)); disc(c, -8, -2, 2, S.lite(q, 0.45)); },
  water(c, q) { S.S(c, 'M36 0C24 13 4 15 -8 9C-20 12 -30 8 -40 -2C-28 0 -22 -4 -14 -8C0 -17 24 -13 36 0z', q, { ox: -1, oy: -3, ol: '#0f3f52' }); L(c, 'M24 -2C14 -9 0 -9 -10 -3M10 5C2 8 -6 6 -12 4', '#f2ffff', 2.4); },
  blade(c, q) { S.S(c, 'M42 0L26 -7L-14 -6L-14 6L26 7z', '#e6ecf4', { ox: 0, oy: -3 }); L(c, 'M-10 0L28 0', q, 2.6); S.S(c, 'M-14 -13L-9 -12L-9 12L-14 13z', q, { ox: -1 }); S.S(c, 'M-15 -3L-32 -3L-32 3L-15 3z', S.dark(q, 0.55), { lw: 1.4 }); disc(c, -34, 0, 4, q); },
  soul(c, q) { S.S(c, 'M34 0C34 -13 16 -15 6 -11C-8 -13 -16 -4 -40 -9C-28 -1 -30 2 -42 8C-22 6 -8 13 6 11C16 15 34 13 34 0z', q, { ox: -2, ol: '#141035' }); for (const y of [-4.5, 4.5]) F(c, `M${24} ${y}C${22} ${y - 4} ${14} ${y - 3} ${14} ${y}C${14} ${y + 3} ${22} ${y + 4} ${24} ${y}z`, '#120c30'); disc(c, 20, -4.5, 1.2, '#ffffff'); disc(c, 20, 4.5, 1.2, '#ffffff'); },
  sand(c, q) { S.S(c, 'M42 -3C28 -2 22 -14 6 -14C-12 -14 -18 -9 -36 -9L-36 9C-18 9 -12 14 6 14C20 14 24 4 42 -3z', q, { ox: -2, oy: -4 }); L(c, 'M6 -13C1 -6 1 6 6 13M-12 -11C-16 -5 -16 5 -12 11M-26 -9L-26 9', S.dark(q, 0.4), 2.2); L(c, 'M12 -9C20 -9 24 -5 30 -3', '#fff6dc', 2); },
  fire(c, q) { S.S(c, 'M36 1C34 13 16 18 2 13C-10 16 -16 8 -38 9C-28 4 -30 0 -42 -5C-26 -4 -20 -10 -14 -9C-8 -18 26 -18 36 1z', q, { ox: 0, oy: 0, dk: 0, ol: '#5a1408' }); F(c, 'M28 1C26 10 12 12 2 8C-8 9 -14 5 -26 4C-18 0 -14 -4 -8 -5C0 -12 24 -11 28 1z', S.lite(q, 0.5)); F(c, 'M22 1C20 6 10 7 4 4C-2 4 -6 2 -10 1C-4 -2 0 -3 4 -4C12 -7 21 -5 22 1z', '#fffbe0'); },
  feather(c, q) { S.S(c, 'M40 -2C24 -14 -4 -16 -26 -4L-22 -1L-30 1L-22 3L-26 8C-4 14 26 10 40 -2z', q, { ox: 0, oy: -4 }); L(c, 'M36 -2C16 -2 -10 1 -42 4', S.lite(q, 0.65), 2); L(c, 'M18 -2L10 -9M6 -1L-2 -9M-6 0L-14 -7M14 0L8 7M2 1L-5 7', S.dark(q, 0.4), 1.5); },
  ice(c, q) { S.S(c, 'M42 0L18 -11L-20 -8L-36 0L-20 9L16 10z', q, { ox: 0, oy: -5, ol: '#1c4a66' }); L(c, 'M38 0L14 -2L-32 0M14 -2L18 -10M14 -2L15 9', '#ffffff', 1.7); S.S(c, 'M-10 8L2 17L8 9z', q, { lw: 1.4, ol: '#1c4a66' }); S.S(c, 'M-14 -7L-6 -17L2 -9z', q, { lw: 1.4, ol: '#1c4a66' }); },
  bolt(c, q) { S.S(c, 'M44 -2L10 -4L16 -15L-14 -8L-10 -1L-40 6L-2 6L-8 16L20 7L14 1z', q, { ox: 0, oy: 0, dk: 0, ol: '#33260a' }); F(c, 'M36 -1L4 -2L8 -10L-8 -5L-4 1L-26 5L4 4L0 10L14 5L8 1z', '#ffffff'); },
  void(c, q) { S.S(c, 'M42 0L16 -12L6 -5L-12 -15L-16 -5L-38 -3L-20 2L-26 12L-2 6L10 14L16 7z', '#130a26', { ox: 0, dk: 0, lw: 3, ol: q }); F(c, 'M30 0L10 -4L-14 -1L8 4z', S.lite(q, 0.5)); },
  eye(c, q) { S.S(c, 'M40 0C24 -20 -20 -20 -40 0C-20 20 24 20 40 0z', '#fff2e4', { ox: 0, oy: -4, ol: '#2a0808', lw: 2.4 }); disc(c, 4, 0, 11.5, q); disc(c, 4, 0, 7, S.dark(q, 0.5)); F(c, 'M4 -10L7 0L4 10L1 0z', '#0c0406'); disc(c, 8, -4, 2.4, '#ffffff'); },
  holy(c, q) { S.S(c, 'M42 0L20 -5L8 -5L4 -17L-2 -17L-3 -5L-36 -4L-36 4L-3 5L-2 17L4 17L8 5L20 5z', q, { ox: 0, oy: -2, ol: '#6a4212' }); L(c, 'M-30 0L34 0M1 -12L1 12', '#ffffff', 2.4); },
  thorn(c, q) { S.S(c, 'M42 -2C22 -12 -10 -12 -36 -8L-36 8C-10 13 20 9 42 -2z', q, { ox: -1, oy: -3, ol: '#16240c' }); S.S(c, 'M10 -9L4 -20L-4 -10zM-10 -10L-20 -20L-24 -9zM14 6L4 19L-2 9zM-14 10L-24 20L-26 8z', S.lite(q, 0.25), { lw: 1.5, ol: '#16240c' }); L(c, 'M30 -2C10 -5 -10 -4 -30 -2', S.lite(q, 0.55), 1.8); },
  glass(c, q) { c.globalAlpha = 0.86; S.S(c, 'M42 -3L14 -15L-30 -9L-38 3L-6 15L20 8z', q, { ox: 0, oy: -6, ol: '#2c5870', lw: 2 }); c.globalAlpha = 1; F(c, 'M34 -4L12 -11L0 -9L18 -1z', '#ffffff'); L(c, 'M-26 -4L4 0L16 6M4 0L-4 12', 'rgba(255,255,255,.9)', 1.5); },
  rose(c, q) { S.S(c, 'M36 0C32 -15 4 -19 -18 -9C-28 -5 -34 -2 -40 1C-32 4 -26 7 -16 11C6 18 32 14 36 0z', q, { ox: -2, oy: -4, ol: '#4a0a1c' }); F(c, 'M28 -3C20 -11 2 -12 -14 -5C0 -7 14 -5 26 2z', S.lite(q, 0.5)); L(c, 'M-30 1C-10 2 10 3 24 4', S.dark(q, 0.35), 1.6); },
  gold(c, q) { S.S(c, 'M22 0C22 12 12 18 0 18C-12 18 -22 12 -22 0C-22 -12 -12 -18 0 -18C12 -18 22 -12 22 0z', q, { ox: -4, oy: -2, ol: '#4a2a08', lw: 2.2 }); c.strokeStyle = S.dark(q, 0.32); c.lineWidth = 2; c.beginPath(); c.ellipse(-1, 0, 14, 12, 0, 0, TAU); c.stroke(); F(c, 'M-1 -9L3 -3L9 -2L4 3L6 9L-1 6L-8 9L-6 3L-11 -2L-5 -3z', '#fff6c8'); },
  clock(c, q) { S.S(c, 'M43 0L22 -10L25 -3L2 -3C0 -9 -9 -9 -11 -3L-30 -3C-34 -10 -43 -7 -42 0C-43 7 -34 10 -30 3L-11 3C-9 9 0 9 2 3L25 3L22 10z', q, { ox: 0, oy: -2, ol: '#4a2e0a' }); disc(c, -4.5, 0, 2.6, '#4a2e0a'); L(c, 'M4 -0.500L30 -0.500', '#fffbe0', 1.5); }
};
const BW = 92, BH = 44, stamp = (f, col) => S.baked('LG' + f + col, BW, BH, c => { c.translate(BW / 2, BH / 2); (SHAPE[f] || SHAPE.star)(c, col); });
// a: para onde aponta; s: tamanho
const put = (c, z, x, y, a, s = 1, al = 1, sq = 1) => { if (al <= 0 || s <= 0) return; c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.scale(s, s * sq); c.drawImage(stamp(z.f, z.col), -BW / 2, -BH / 2, BW, BH); c.restore(); };
const art = (V, f, x, y, l, o) => V.p({ k: 'art', f, x, y, l, ...o });

// ---------- os restos: cada matéria se desfaz do seu jeito ----------
const BIT = { fire: { k: 'dot', g: -160 }, soul: { k: 'dot', g: -140 }, slime: { k: 'dot', g: 420 }, water: { k: 'dot', g: 420 }, sand: { k: 'shard', g: 300 }, rock: { k: 'shard', g: 460 }, bone: { k: 'shard', g: 460 }, ice: { k: 'shard', g: 320 }, glass: { k: 'shard', g: 320 }, gold: { k: 'coin', g: 520, s: 4.5 }, clock: { k: 'spark' }, bolt: { k: 'spark' }, blade: { k: 'spark' }, feather: { k: 'petal', g: 60 }, rose: { k: 'petal', g: 60 }, thorn: { k: 'petal', g: 200 } };
const SMOKE = { fire: '#3a1a10', rock: '#4a4640', sand: '#7a6238', bone: '#4a4436', void: '#150a24', soul: '#141a34', thorn: '#1c2a14' };
const bits = (V, z, x, y, n, v = 170) => { const b = BIT[z.f] || { k: 'star', s: 4 }; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(0.4, 1) * v; V.p({ x, y: y - 6, vx: cos(a) * q, vy: sin(a) * q * 0.7 - (b.g > 0 ? 110 : 20), c: i % 3 ? z.col : S.lite(z.col, 0.6), l: rnd(0.35, 0.7), s: rnd(2.2, 4.4), ...b }); } if (SMOKE[z.f]) V.smoke(x, y, SMOKE[z.f], min(4, n), { s: 9 }); };
const NOISE = { ice: 'crash', glass: 'crash', bolt: 'zap', blade: 'sword', gold: 'coin', clock: 'clock', water: 'tide', feather: 'volley' }, noise = (z, big) => sfx(NOISE[z.f] || (big ? 'boombig' : 'boom'));

Object.assign(ART, {
  // cai do alto, com rastro, e cresce ao chegar perto
  lgfall(c, p, V, k) { const u = k * k, h = (1 - u) * p.h, z = p.z; c.save(); c.globalAlpha = 0.5 * u; const g = c.createLinearGradient(0, p.y - h - 150 * p.s, 0, p.y - h); g.addColorStop(0, S.alpha(z.col, 0)); g.addColorStop(1, z.col); c.fillStyle = g; const w = 15 * p.s; c.fillRect(p.x - w / 2, p.y - h - 150 * p.s, w, 140 * p.s); c.restore(); glow(c, z.col, p.x, p.y - h - 18 * p.s, 44 * p.s, 0.8); put(c, z, p.x, p.y - h - 26 * p.s, p.turn ? PI / 2 + p.t * p.turn : PI / 2, p.s, 1, z.f === 'rock' ? 1.4 : 1); },
  // fica cravado no chão e some
  lgstuck(c, p, V, k) { const j = sin(p.t * 55) * 0.05 * max(0, 1 - p.t * 5); const flat = p.z.f === 'rock' || p.z.f === 'gold'; put(c, p.z, p.x, p.y - (flat ? 15 : 20) * p.s, (flat ? 0 : PI / 2) + p.a + j, p.s * (p.z.f === 'rock' ? 0.86 : 1), min(1, (1 - k) * 2.4), p.z.f === 'rock' ? 1.55 : 1); },
  // brota de baixo para cima
  lgspike(c, p, V, k) { const u = k < 0.16 ? out3(k / 0.16) : 1, d = cl((k - 0.7) / 0.3), h = 58 * p.s * u * (1 - d); if (h < 2) return; c.save(); c.beginPath(); c.rect(p.x - 70, p.y - 160, 140, 163); c.clip(); glow(c, p.z.col, p.x, p.y - 12, 34 * p.s, 0.7 * (1 - d)); for (const [o, s, r] of [[-13, 0.68, -0.26], [12, 0.74, 0.24], [0, 1, 0]]) put(c, p.z, p.x + o * p.s, p.y + 44 * p.s * s - h * s, -PI / 2 + r, p.s * s * 0.95, 1, 0.85); c.restore(); },
  // coroa de formas saindo do centro
  lgring(c, p, V, k) { const e = out3(k), a = min(1, (1 - k) * 2.2), n = 10; for (let i = 0; i < n; i++) { const q = i * TAU / n + p.t * 0.8, x = p.x + cos(q) * p.s * e, y = p.y + sin(q) * p.s * e * 0.7; put(c, p.z, x, y - 8, Math.atan2(sin(q) * 0.7, cos(q)), 0.62 + 0.25 * e, a); } },
  // corte gigante: meia faixa que se abre e afina
  lgcut(c, p, V, k) { const e = out3(min(1, k * 3)), a = min(1, (1 - k) * 1.9), l = p.s * e, w = 26 * (1 - k) * (p.w || 1); c.save(); c.translate(p.x, p.y); c.rotate(p.a); glow(c, p.z.col, 0, 0, p.s * 0.8, 0.5 * a, 0.35); for (const [m, cc] of [[1.5, p.z.col], [0.72, '#ffffff']]) { c.globalAlpha = a; c.fillStyle = cc; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w * m, l, 0); c.quadraticCurveTo(0, w * m * 0.5, -l, 0); c.fill(); } c.restore(); put(c, p.z, p.x + cos(p.a) * (l * 2 * k - l * 0.4), p.y + sin(p.a) * (l * 2 * k - l * 0.4), p.a, 0.95 * (p.w || 1), a); },
  // o golpe-relâmpago: um risco curto e a forma atravessando
  lgsnap(c, p, V, k) { const a = 1 - k, l = p.s * (0.6 + k * 0.6); c.save(); c.translate(p.x, p.y); c.rotate(p.a); for (const [m, cc] of [[1.8, p.z.col], [0.8, '#ffffff']]) { c.globalAlpha = a; c.fillStyle = cc; c.beginPath(); c.moveTo(-l, 0); c.lineTo(0, -5.5 * m * a); c.lineTo(l, 0); c.lineTo(0, 5.5 * m * a); c.fill(); } c.restore(); put(c, p.z, p.x + cos(p.a) * (k - 0.5) * p.s * 2, p.y + sin(p.a) * (k - 0.5) * p.s * 2, p.a, 0.7, a * 1.4); },
  // investida: a sombra vira a própria matéria
  lgrush(c, p, V, k) { const e = out3(min(1, k * 2)), a = min(1, (1 - k) * 1.8), C = cos(p.a), Q = sin(p.a); c.save(); c.translate(p.x, p.y); c.rotate(p.a); for (const [m, cc, o] of [[1, p.z.col, 0.55], [0.45, S.lite(p.z.col, 0.7), 0.9]]) { c.globalAlpha = a * o; c.fillStyle = cc; const w = p.w * 0.5 * m * a; c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(p.s * e * 0.6, -w, p.s * e + 22, 0); c.quadraticCurveTo(p.s * e * 0.6, w, -10, 0); c.fill(); } c.restore(); for (let i = 0; i < 4; i++) { const u = p.s * e * (1 - i * 0.2), n = (i % 2 ? 1 : -1) * i * 7; put(c, p.z, p.x + C * u - Q * n, p.y + Q * u + C * n, p.a, 1.15 - i * 0.18, a * (1 - i * 0.2)); } },
  // raio: três camadas e formas correndo dentro
  lgbeam(c, p, V, k) { const u = min(1, k * 7) * min(1, (1 - k) * 2.6), w = p.w * u * (1 + 0.08 * sin(p.t * 60)); c.save(); c.translate(p.x, p.y - 8); c.rotate(p.a); for (const [m, cc, al] of [[1.5, p.z.col, 0.3], [0.95, p.z.col, 0.85], [0.42, '#ffffff', 1]]) { c.globalAlpha = al * min(1, u * 1.5); c.fillStyle = cc; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(22, -w * m / 2, 44, -w * m / 2); c.lineTo(p.s - 16, -w * m / 2); c.quadraticCurveTo(p.s + 14, 0, p.s - 16, w * m / 2); c.lineTo(44, w * m / 2); c.quadraticCurveTo(22, w * m / 2, 4, 0); c.fill(); } for (let i = 0; i < 5; i++) { const q = (p.t * 2.6 + i / 5) % 1; put(c, p.z, 26 + q * (p.s - 50), sin(i * 2.4 + p.t * 9) * w * 0.3, 0, 0.62, u); } c.restore(); glow(c, p.z.col, p.x + cos(p.a) * 14, p.y - 8 + sin(p.a) * 14, 40, u); },
  // guarda: formas girando em volta de quem é protegido
  lgward(c, p, V, k) { const a = min(1, k * 8) * min(1, (1 - k) * 3), P = p.who || p; glow(c, p.z.col, P.x, P.y - 18, 56, 0.45 * a); for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + p.t * 3.2, s = sin(q); put(c, p.z, P.x + cos(q) * 36, P.y - 18 + s * 15, -PI / 2, 0.42 + 0.12 * s, a * (0.72 + 0.28 * s)); } c.globalAlpha = 0.9 * a; c.strokeStyle = p.z.col; c.lineWidth = 2; c.beginPath(); c.ellipse(P.x, P.y - 18, 36, 15, 0, 0, TAU); c.stroke(); }
});

// ---------- quando a sombra usa ----------
export function cast(V, r, e) {
  const [, id, b, x, y, a] = e, z = POWER[b]; if (!z) return; const s = r.sh.find(q => q.id === id), p = s && r.players.find(q => q.id === s.own), mine = p && p.id === V.me;
  V.sa[id] = 0.3; V.p({ k: 'sigil', x, y, s: 42, c: z.col, l: 0.75 }); V.ring(x, y - 12, 34, z.col, 0.3, 4); if (mine) V.word(x, y - 80, z.n, S.lite(z.col, 0.25), 15, 1.05);
  if (z.k === 'dash') { art(V, 'lgrush', x, y - 14, 0.5, { z, a, s: 210, w: 62 }); sfx('swing3'); }
  else if (z.k === 'guard') { art(V, 'lgward', x, y, 1.5, { z, who: p }); }
  else if (z.k === 'mend' && p) for (let i = 0; i < 9; i++) V.p({ k: 'petal', x: x + rnd(-40, 40), y: y - rnd(0, 40), vx: (p.x - x) * 2.4 + rnd(-30, 30), vy: (p.y - y) * 2.4 + rnd(-60, 10), c: i % 2 ? z.col : '#ffd0da', l: rnd(0.6, 1), s: rnd(3, 5) });
}

// ---------- as áreas ----------
export function zone(c, V, z) {
  const w = z.lk ||= { m: (z.f || 'ring:star').split(':')[0], f: (z.f || 'ring:star').split(':')[1], col: z.col }, m = w.m, k = z.tel ? min(1, z.t / z.tel) : 1, post = z.t - z.tel; c.save();
  if (z.k === 'c') {
    const big = m === 'slam', x = z.x, y = z.y;
    if (!z.up) { z.up = 1; if ((big || m === 'rain') && z.tel - z.t > 0.1) art(V, 'lgfall', x, y, z.tel - z.t, { z: w, s: big ? min(2.3, z.r / 36) : 0.95, h: big ? 270 : 210, turn: w.f === 'gold' || w.f === 'rock' ? 5 : 0 }); }
    if (post < 0) { if (m !== 'cuts') { c.translate(x, y); c.scale(1, 0.72); c.globalAlpha = 0.2 * k; disc(c, 0, 0, z.r * k, w.col); c.globalAlpha = 0.35 + 0.5 * k; c.strokeStyle = w.col; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, z.r, 0, TAU); c.stroke(); } }
    else if (!z.bm) {
      z.bm = 1;
      if (big) { V.ring(x, y, z.r * 1.08, w.col, 0.45, 13); V.ring(x, y, z.r * 0.72, '#ffffff', 0.3, 6); V.crack(x, y, z.r * 0.85, w.col); art(V, 'lgstuck', x, y, 0.7, { z: w, s: min(2.1, z.r / 40), a: rnd(-0.14, 0.14) }); bits(V, w, x, y, 12, 240); V.shake(4.5); noise(w, 1); }
      else if (m === 'rain') { art(V, 'lgstuck', x, y, 0.75, { z: w, s: 0.95, a: rnd(-0.2, 0.2) }); V.ring(x, y, z.r, w.col, 0.3, 6); bits(V, w, x, y, 5, 150); V.shake(1.6); noise(w); }
      else if (m === 'spikes') { art(V, 'lgspike', x, y, 0.8, { z: w, s: 1.02 }); V.crack(x, y, z.r * 0.8, w.col); bits(V, w, x, y, 4, 130); V.shake(1.6); noise(w); }
      else if (m === 'cuts') { art(V, 'lgsnap', x, y - 16, 0.32, { z: w, s: 46, a: rnd(-0.9, 0.9) + (Math.random() < 0.5 ? PI : 0) }); V.ring(x, y - 14, z.r * 1.1, w.col, 0.22, 4); bits(V, w, x, y - 8, 4, 150); V.shake(1.6); sfx('swing3'); }
      else if (m === 'pool') { V.ring(x, y, z.r * 1.1, w.col, 0.35, 8); bits(V, w, x, y, 8, 170); V.shake(2); noise(w); }
      else { art(V, 'lgring', x, y, 0.55, { z: w, s: z.r }); V.ring(x, y, z.r * 1.12, '#ffffff', 0.32, 7); V.ring(x, y, z.r, w.col, 0.5, 13); V.crack(x, y, z.r * 0.8, w.col); bits(V, w, x, y, 11, 240); V.shake(4); noise(w, 1); }
    }
  } else if (z.k === 'l') {
    if (m === 'dash') { c.restore(); return; } const cross = m === 'cross'; if (post < 0) { c.translate(z.x, z.y); c.rotate(z.a); c.globalAlpha = 0.3 + 0.5 * k; c.strokeStyle = w.col; c.lineWidth = 1.5 + 2.5 * k; c.setLineDash([12, 9]); c.lineDashOffset = -V.t * 90; c.beginPath(); c.moveTo(0, 0); c.lineTo(z.len * (cross ? 1 : k), 0); c.stroke(); if (!cross) glow(c, w.col, 0, -4, 16 + 34 * k, k); }
    else if (!z.bm) { z.bm = 1; if (cross) { const x = z.x + cos(z.a) * z.len / 2, y = z.y + sin(z.a) * z.len / 2; art(V, 'lgcut', x, y - 8, 0.45, { z: w, a: z.a, s: z.len * 0.6 }); V.ring(x, y - 8, 60, w.col, 0.3, 6); bits(V, w, x, y, 7, 230); V.shake(3.5); sfx('slashbig'); } else { art(V, 'lgbeam', z.x, z.y, 0.6, { z: w, a: z.a, s: z.len, w: z.w }); for (let i = 1; i < 5; i++) bits(V, w, z.x + cos(z.a) * z.len * i / 5, z.y + sin(z.a) * z.len * i / 5, 3, 130); V.shake(4); sfx('laser'); } }
  } else if (z.k === 'pool') {
    const u = min(1, max(0, post) * 6) * min(1, max(0, (z.dur + 0.3 - post) * 3)); if (post < 0) { c.globalAlpha = 0.4 + 0.5 * k; c.strokeStyle = w.col; c.lineWidth = 2; c.beginPath(); c.ellipse(z.x, z.y, z.r, z.r * 0.74, 0, 0, TAU); c.stroke(); }
    else if (u > 0) {
      const blob = (m, col, al) => { c.globalAlpha = al * u; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i * TAU / 20, d = z.r * m * (1 + 0.06 * sin(a * 5 + z.id + V.t * 2.4)); c.lineTo(z.x + cos(a) * d, z.y + sin(a) * d * 0.74); } c.fill(); };
      blob(1.06, S.dark(w.col, 0.72), 0.6); blob(0.98, S.dark(w.col, 0.35), 0.75); blob(0.68, w.col, 0.55); glow(c, w.col, z.x, z.y, z.r * 1.2, 0.35 * u, 0.7);
      for (let i = 0; i < 7; i++) { const q = (V.t * 0.8 + i * 0.37 + z.id) % 1, a = i * 2.4 + z.id, x = z.x + cos(a) * z.r * (0.3 + 0.12 * (i % 5)), y = z.y + sin(a) * z.r * (0.22 + 0.09 * (i % 5)); if (w.f === 'fire') put(c, w, x, y - 6 - q * 24, -PI / 2, 0.62 * (1 - q * 0.6), u * (1 - q)); else { c.globalAlpha = u * (1 - q); disc(c, x, y - q * 4, 3 + q * 7, S.lite(w.col, 0.35)); c.strokeStyle = S.lite(w.col, 0.75); c.lineWidth = 1.4; c.stroke(); } }
    }
  } else if (z.k === 'hole') {
    if (z.t < z.dur) { const u = min(1, z.t * 5) * min(1, (z.dur - z.t) * 6), R = z.r * u; if (R > 1) { c.translate(z.x, z.y); glow(c, w.col, 0, 0, R * 2, 0.75 * u); for (let i = 0; i < 9; i++) { const q = (V.t * 0.75 + i / 9) % 1, d = R * (2 - 1.5 * q), a = i * 2.4 + q * 4.2; put(c, w, cos(a) * d, sin(a) * d * 0.66, a + 2.2, 0.72 * (1 - q * 0.6), q * 1.6); } c.scale(1, 0.62); for (let j = 0; j < 3; j++) { c.globalAlpha = 0.85; c.strokeStyle = j === 1 ? '#ffffff' : w.col; c.lineWidth = j === 1 ? 2 : 5; c.beginPath(); c.arc(0, 0, R * (0.62 + j * 0.13), V.t * (5 - j) + j, V.t * (5 - j) + j + 4.6); c.stroke(); } c.globalAlpha = 1; disc(c, 0, 0, R * 0.56, '#07050e'); } }
  } c.restore(); c.globalAlpha = 1;
}

// projétil em voo: 'lg:' + matéria
export function shot(c, V, s) {
  const z = s.lk ||= { f: s.st.slice(3), col: s.col }, a = Math.atan2(s.vy, s.vx); glow(c, s.col, s.x, s.y, 26, 0.75); c.globalAlpha = 1; put(c, z, s.x, s.y, z.f === 'gold' ? V.t * 12 : a, 0.56 + s.r * 0.024);
  if (Math.random() < 0.35) V.p({ x: s.x, y: s.y, c: Math.random() < 0.5 ? s.col : '#ffffff', l: 0.32, s: rnd(1.6, 3) });
}

// ---------- a ficha da sombra: a habilidade em miniatura, com movimento ----------
export function icon(c, w, h, z, t) {
  if (!z) return; const q = min(w, h) / 64, u = (t * 0.55) % 1; c.save(); c.translate(w / 2, h / 2); c.scale(q, q); glow(c, z.col, 0, 0, 36, 0.55);
  if (z.k === 'slam') { const y = u < 0.35 ? -34 + 34 * (u / 0.35) ** 2 : 0; put(c, z, 0, y - 6, PI / 2, 0.86); if (u > 0.35) { c.globalAlpha = 1 - (u - 0.35) / 0.65; c.strokeStyle = z.col; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 20, 30 * out3((u - 0.35) / 0.65), 9 * out3((u - 0.35) / 0.65), 0, 0, TAU); c.stroke(); } }
  else if (z.k === 'rain') for (const [x, d] of [[-17, 0], [2, 0.34], [18, 0.67]]) { const v = (u + d) % 1; put(c, z, x, -36 + 66 * v, PI / 2, 0.5, min(1, (1 - v) * 4)); }
  else if (z.k === 'fan' || z.k === 'seek') for (let i = -1; i < 2; i++) { const a = i * 0.5, d = z.k === 'seek' ? 12 + sin(t * 3 + i * 2) * 4 : 6 + 16 * u; put(c, z, -14 + cos(a) * (12 + d), sin(a) * (12 + d) * 1.3, z.k === 'seek' ? -a * 0.7 : a, 0.5); }
  else if (z.k === 'ring' || z.k === 'guard') { const n = 6; for (let i = 0; i < n; i++) { const a = i * TAU / n + t * 0.8, R = z.k === 'ring' ? 13 + 9 * (0.5 + 0.5 * sin(t * 3)) : 20; put(c, z, cos(a) * R, sin(a) * R, z.k === 'ring' ? a : -PI / 2, 0.36); } glow(c, '#ffffff', 0, 0, 12, 0.9); }
  else if (z.k === 'cross' || z.k === 'cuts') for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.72); c.globalAlpha = 1; for (const [m, cc] of [[6, z.col], [2.6, '#ffffff']]) { c.fillStyle = cc; c.beginPath(); c.moveTo(-29, 0); c.quadraticCurveTo(0, -m, 29, 0); c.quadraticCurveTo(0, m, -29, 0); c.fill(); } put(c, z, -18 + 36 * ((u + (s > 0 ? 0.5 : 0)) % 1), 0, 0, 0.46); c.restore(); }
  else if (z.k === 'spikes') { c.beginPath(); c.rect(-32, -34, 64, 58); c.clip(); for (const [x, s, d] of [[-17, 0.55, 0], [0, 0.72, 0.12], [18, 0.9, 0.24]]) { const v = out3(cl((u - d) * 4)); put(c, z, x, 24 + 30 * s - 52 * s * v, -PI / 2, s); } }
  else if (z.k === 'beam') { c.rotate(-0.5); for (const [m, cc, al] of [[17, z.col, 0.45], [10, z.col, 1], [4, '#ffffff', 1]]) { c.globalAlpha = al; c.fillStyle = cc; c.beginPath(); c.roundRect(-20, -m / 2 * (1 + 0.1 * sin(t * 14)), 50, m * (1 + 0.1 * sin(t * 14)), m / 2); c.fill(); } put(c, z, -20, 0, 0, 0.6); }
  else if (z.k === 'hole') { for (let i = 0; i < 6; i++) { const v = (u + i / 6) % 1, a = i * 2.4 + v * 4, d = 30 - 22 * v; put(c, z, cos(a) * d, sin(a) * d, a + 2.2, 0.42 * (1 - v * 0.5), v * 2); } disc(c, 0, 0, 12, '#07050e'); c.strokeStyle = z.col; c.lineWidth = 3; c.stroke(); }
  else if (z.k === 'pool') { c.globalAlpha = 0.9; c.fillStyle = S.dark(z.col, 0.4); c.beginPath(); c.ellipse(0, 14, 28, 11, 0, 0, TAU); c.fill(); for (const [x, d] of [[-13, 0], [3, 0.4], [15, 0.7]]) { const v = (u + d) % 1; put(c, z, x, 12 - 26 * v, -PI / 2, 0.46, min(1, (1 - v) * 2)); } }
  else if (z.k === 'mend') { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - PI / 2 + t * 0.5; put(c, z, cos(a) * 15, sin(a) * 15, a, 0.5); } disc(c, 0, 0, 5, '#ffe9a8'); }
  else { for (let i = 2; i >= 0; i--) put(c, z, 8 - i * 11 + sin(t * 5) * 2, i * 3 - 3, -0.22, 0.86 - i * 0.16, 1 - i * 0.28); }
  c.restore(); c.globalAlpha = 1;
}

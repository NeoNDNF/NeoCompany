// Habilidades do Outro Lado: a alma dupla, a Morte, a maré, o relógio e a Espada do Trono.
import * as S from './sprites.js';
import { TIDE } from './engine.js';
import { tear } from './throne.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math, out3 = k => 1 - (1 - k) ** 3, cl = v => max(0, min(1, v)), rnd = (a, b) => a + Math.random() * (b - a);
const glow = (c, col, x, y, r, a = 1, sy = 1) => { if (a <= 0) return; c.globalAlpha = a; c.drawImage(S.glow(col, 1), x - r, y - r * sy, r * 2, r * 2 * sy); c.globalAlpha = 1; };
const F = (c, d, col) => { c.fillStyle = col; c.fill(new Path2D(d)); }, L = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
export const soulSpr = (p, col) => { const sp = S.heroSprite(p.hid1, p.ho1, 0, true); return { ...sp, cv: S.silhouette(sp, col, p.hid1 + 'alma') }; };

// Espírito pequeno: cabeça oca, boca aberta e cauda de fumaça.
const wisp = (c, x, y, s, a, t, col) => {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const w = sin(t * 11) * 4; c.fillStyle = col; c.beginPath(); c.moveTo(9, 0); c.bezierCurveTo(9, -9, -5, -10, -10, -6); c.quadraticCurveTo(-20, -4 + w, -34, w); c.quadraticCurveTo(-20, 5 + w, -10, 6); c.bezierCurveTo(-5, 10, 9, 9, 9, 0); c.fill();
  c.fillStyle = '#0b1030'; for (const q of [-3.4, 3.4]) { c.beginPath(); c.ellipse(2.4, q, 2.2, 1.5, 0, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(-3.4, 0, 2.4, 1.8, 0, 0, TAU); c.fill(); c.restore();
};

// ---------- Morte: capuz, costelas, manto rasgado e a foice que passa ----------
function reaper(c, t, sw, a) {
  const b = sin(t * 5) * 2; c.save(); glow(c, '#ffb84a', 0, -62, 96, 0.55 * a); c.globalAlpha = a;
  // manto
  const hem = []; for (let i = 0; i <= 10; i++) hem.push(`L${(38 - i * 7.6).toFixed(1)} ${(4 + (i % 2 ? -13 : 0) + sin(t * 7 + i) * 4).toFixed(1)}`);
  S.S(c, `M0 -118C18 -114 26 -96 25 -82C44 -70 46 -34 40 2${hem.join('')}C-46 -34 -44 -70 -25 -82C-26 -96 -18 -114 0 -118z`, '#1c1626', { ox: -7, oy: -2, lw: 2.4, ol: '#ffb84a' });
  F(c, 'M-9 -74L9 -74L14 -6L4 -18L0 -2L-5 -18L-14 -8z', '#0a0710'); for (let i = 0; i < 4; i++) L(c, `M-8 ${-66 + i * 9}Q0 ${-60 + i * 9} 8 ${-66 + i * 9}`, '#e9dcc0', 2.6); L(c, 'M0 -72L0 -34', '#e9dcc0', 2.6);
  // capuz e caveira
  S.S(c, 'M0 -124C20 -120 25 -100 21 -78L11 -72L-11 -72L-21 -78C-25 -100 -20 -120 0 -124z', '#2a2038', { ox: -5, lw: 2.2, ol: '#ffb84a' }); F(c, 'M0 -114C12 -112 15 -98 13 -80L-13 -80C-15 -98 -12 -112 0 -114z', '#07050b');
  S.S(c, 'M0 -110C10 -110 12 -101 10 -94L7 -90L6 -82L-6 -82L-7 -90L-10 -94C-12 -101 -10 -110 0 -110z', '#f1e6cc', { ox: -2, lw: 1.3 }); for (const s of [-1, 1]) { F(c, `M${s * 1.6} -98L${s * 7.6} -101L${s * 7} -94L${s * 2.6} -93z`, '#120a06'); glow(c, '#ffb84a', s * 4.6, -97, 9, a); c.globalAlpha = a; F(c, `M${s * 3.4} -98.500L${s * 6} -97L${s * 4.4} -95.200z`, '#fff0b0'); } L(c, 'M-4 -86L-4 -82M-1.3 -86L-1.3 -82M1.3 -86L1.3 -82M4 -86L4 -82', '#120a06', 1);
  // foice: cabo comprido, lâmina com fio aceso
  c.save(); c.translate(6, -58 + b); c.rotate(sw); L(c, 'M-10 46L4 -86', '#120c10', 7); L(c, 'M-10 46L4 -86', '#7a5230', 4); for (const q of [-60, -20, 20]) L(c, `M${(-5 - q * 0.106 - 3).toFixed(1)} ${q}l6 -1`, '#ffc85a', 2.4);
  S.S(c, 'M0 -90C26 -112 66 -104 92 -58C68 -80 36 -84 8 -72z', '#4a4454', { ox: 0, oy: 6, lw: 2.2, ol: '#0b0810' }); L(c, 'M92 -58C68 -80 36 -84 8 -72', '#ffd27a', 4); L(c, 'M92 -58C68 -80 36 -84 8 -72', '#ffffff', 1.6); S.S(c, 'M-8 -88L6 -98L14 -84L4 -72L-8 -76z', '#c98a2e', { lw: 1.6 });
  for (const [x, y] of [[-6, 10], [0, -34]]) { L(c, `M${x - 6} ${y - 3}L${x + 6} ${y - 5}M${x - 6} ${y + 1}L${x + 6} ${y - 1}M${x - 5} ${y + 5}L${x + 6} ${y + 3}`, '#120a06', 4); L(c, `M${x - 6} ${y - 3}L${x + 6} ${y - 5}M${x - 6} ${y + 1}L${x + 6} ${y - 1}M${x - 5} ${y + 5}L${x + 6} ${y + 3}`, '#f1e6cc', 2.4); } c.restore(); c.restore(); c.globalAlpha = 1;
}

// ---------- a Espada do Trono ----------
function bigSword(c, t) {
  c.save(); glow(c, '#ff4a62', 0, -190, 120, 0.8, 2.1); // ponta em 0,0; punho no alto
  S.S(c, 'M0 0L-24 -46L-27 -262L27 -262L24 -46z', '#8a1426', { ox: 9, lw: 3 }); F(c, 'M0 -14L-9 -56L-10 -258L10 -258L9 -56z', '#2a060e'); L(c, 'M-20 -48L-23 -258M20 -48L23 -258', '#ff9aa8', 2.4); L(c, 'M-24 -46L0 0L24 -46', '#ffffff', 2);
  for (let i = 0; i < 5; i++) { const y = -84 - i * 38, a = 0.55 + 0.45 * sin(t * 9 - i); c.globalAlpha = a; F(c, `M0 ${y - 13}L6 ${y}L0 ${y + 13}L-6 ${y}z`, '#ffd27a'); F(c, `M0 ${y - 6}L2.600 ${y}L0 ${y + 6}L-2.600 ${y}z`, '#ffffff'); } c.globalAlpha = 1;
  // guarda em asas de coroa
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); S.S(c, 'M0 -258L30 -254C54 -250 74 -262 88 -288C84 -262 92 -250 104 -248C84 -230 56 -228 34 -236L0 -238z', '#d99a2e', { ox: -3, oy: 4, lw: 2.4 }); L(c, 'M8 -251L34 -247C56 -244 72 -254 82 -270', '#fff0b4', 2.2); S.S(c, 'M14 -258L22 -292L34 -256z', '#e8b04a', { lw: 2 }); c.restore(); }
  S.S(c, 'M-9 -262L-8 -326L8 -326L9 -262z', '#3a1018', { ox: -4, lw: 2.2 }); for (let i = 0; i < 6; i++) L(c, `M-8 ${-268 - i * 10}L8 ${-274 - i * 10}`, '#d99a2e', 2.4);
  S.S(c, 'M-20 -326L-24 -352L-11 -342L0 -362L11 -342L24 -352L20 -326z', '#ffcb4e', { ox: -4, lw: 2.4 }); S.S(c, 'M0 -270L15 -250L0 -226L-15 -250z', '#ff2f4e', { ox: -4, lw: 2.2 }); F(c, 'M-2 -262L5 -251L-3 -246L-8 -251z', '#ffc4cc'); c.restore();
}

// ---------- relógio ----------
const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function dial(q) { // mostrador pronto num quadro só: desenhar 60 marcas e 12 numerais a cada quadro pesaria
  const R = 300, v = S.mk(R * 2 + 40, R * 2 + 40), c = v.getContext('2d'); c.translate(R + 20, R + 20); const ring = (r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  const g = c.createRadialGradient(0, 0, 20, 0, 0, R); g.addColorStop(0, 'rgba(255,224,138,.30)'); g.addColorStop(0.7, 'rgba(120,80,20,.16)'); g.addColorStop(1, 'rgba(255,210,110,.34)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  ring(R - 6, 13, '#3a2508'); ring(R - 6, 8, '#e0a83a'); ring(R - 2, 2, '#fff3c4'); ring(R - 24, 2, '#ffe08a'); ring(R - 82, 3, '#ffe08a'); ring(R - 90, 1.2, '#fff3c4'); ring(96, 2.4, '#ffe08a');
  for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * TAU / 60); c.fillStyle = i % 5 ? '#ffe08a' : '#ffffff'; c.fillRect(-(i % 5 ? 1 : 2.4), -R + 14, i % 5 ? 2 : 4.8, i % 5 ? 9 : 16); c.restore(); }
  c.font = '800 44px "Grenze Gotisch",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; ROM.forEach((s, i) => { c.save(); c.rotate(i * TAU / 12); c.translate(0, -R + 54); c.strokeStyle = '#2a1a06'; c.lineWidth = 8; c.strokeText(s, 0, 0); c.fillStyle = '#ffe9a8'; c.fillText(s, 0, 0); c.restore(); });
  c.strokeStyle = 'rgba(255,224,138,.75)'; c.lineWidth = 1.6; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12); c.beginPath(); c.moveTo(0, -96); c.quadraticCurveTo(34, -150, 0, -206); c.quadraticCurveTo(-34, -150, 0, -96); c.stroke(); c.restore(); }
  return q.dial_ = v;
}
const gear = (c, x, y, r, n, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < n; i++) { const u = i * TAU / n, w = TAU / n; for (const [q, R] of [[0, r], [0.28, r], [0.36, r * 1.17], [0.64, r * 1.17], [0.72, r]]) c.lineTo(cos(u + q * w) * R, sin(u + q * w) * R); } c.closePath(); c.moveTo(r * 0.42, 0); c.arc(0, 0, r * 0.42, 0, TAU, true); c.fillStyle = S.alpha(col, 0.42); c.fill('evenodd'); c.strokeStyle = col; c.lineWidth = 1.8; c.stroke(); c.restore(); };
export function clockFloor(c, V) {
  const q = V.still; if (!q) return; const u = out3(cl(q.t / 0.4)), v = V.dial_ || dial(V), R = 320 * u; c.save(); c.translate(q.x, q.y); glow(c, '#ffd35a', 0, 0, 420, 0.28 * u); c.save(); c.rotate((1 - u) * -2.2); c.globalAlpha = 0.8 * u; c.drawImage(v, -R, -R, R * 2, R * 2); c.restore(); c.globalAlpha = 0.7 * u;
  gear(c, -40, 44, 52 * u, 14, 0.4 + (1 - u) * 5, '#ffcf6a'); gear(c, 46, -34, 38 * u, 11, -0.9 - (1 - u) * 7, '#ffe9a8');
  // ponteiros travam e tremem; o fino conta o tempo que resta
  const J = q.t < 0.4 ? (1 - u) * 14 : sin(V.t * 60) * 0.008, hand = (a, l, w, col) => { c.save(); c.rotate(a); S.S(c, `M${-w} 26L${-w * 0.5} ${-l * 0.62}L${-w * 1.7} ${-l * 0.72}L0 ${-l}L${w * 1.7} ${-l * 0.72}L${w * 0.5} ${-l * 0.62}L${w} 26z`, col, { lw: 2 }); c.restore(); };
  hand(5.2 + J * 0.3, 142 * u, 6, '#ffcf6a'); hand(0.6 + J, 216 * u, 4.6, '#fff0c0'); c.strokeStyle = '#ff5a4a'; c.lineWidth = 2.6; const a = -PI / 2 + TAU * cl(q.t / q.T); c.beginPath(); c.moveTo(-cos(a) * 30, -sin(a) * 30); c.lineTo(cos(a) * 262, sin(a) * 262); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.globalAlpha = 0.9; c.beginPath(); c.arc(0, 0, 289 * u, a, TAU - PI / 2); c.stroke(); c.globalAlpha = 1;
  S.S(c, 'M0 -13L13 0L0 13L-13 0z', '#e0a83a', { lw: 2 }); c.restore();
}
// Tira a cor de tudo que parou. Quem está livre é desenhado de novo por cima.
export function grey(c, V) {
  const q = V.still, [x0, y0, x1, y1] = V.vb, R = q.t * 1500; c.save(); if (R < 1500) { c.beginPath(); c.arc(q.x, q.y, R, 0, TAU); c.clip(); }
  c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.86; c.fillStyle = '#808080'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.2; c.fillStyle = '#2a2140'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore();
  if (R < 1500) { c.globalAlpha = 1 - R / 1500; for (const [w, col] of [[22, '#ffe08a'], [6, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(q.x, q.y, R, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
}
export function shatter(V, x, y) {
  V.ring(x, y, 460, '#ffffff', 0.7, 12); V.ring(x, y, 320, '#ffe08a', 0.55, 20); V.ring(x, y, 180, '#ffffff', 0.4, 8); for (let i = 0; i < 34; i++) { const a = rnd(0, TAU), d = rnd(20, 270), v = rnd(140, 420); V.p({ k: 'art', f: 'glass', x: x + cos(a) * d, y: y + sin(a) * d, vx: cos(a) * v, vy: sin(a) * v - 60, g: 240, s: rnd(9, 26), a: rnd(0, 6), w: rnd(-9, 9), c: ['#ffe08a', '#fff6d8', '#c98a2e'][i % 3], l: rnd(0.6, 1.1) }); }
  for (const [n, r] of [[14, 40], [11, 28], [9, 20]]) { const a = rnd(0, TAU); V.p({ k: 'art', f: 'gear', x, y, vx: cos(a) * 300, vy: sin(a) * 200 - 180, g: 520, n, s: r, l: 1.1 }); } V.crack(x, y, 230, '#ffe08a'); V.crack(x, y, 150, '#ffffff'); V.burst(x, y - 10, '#ffe08a', 24, 380, { k: 'spark', l: 0.6 });
}

// ---------- maré ----------
const crest = (z, V, n = 26) => { const q = TIDE.from + (z.t - z.tel) * TIDE.v, u = cl((z.t - z.tel) * 3 + 0.25) * cl((TIDE.len - q) / 160), C = cos(z.a), Q = sin(z.a), P = []; for (let i = 0; i <= n; i++) { const w = (i / n - 0.5) * TIDE.w, j = q + sin(i * 0.9 + V.t * 5) * 9 - (abs(w) / 90) ** 2 * 0.8; P.push([z.x + C * j - Q * w, z.y + Q * j + C * w, (92 + 22 * sin(i * 1.7 + V.t * 6) + 12 * sin(i * 0.6 - V.t * 4)) * u]); } return { P, u, C, Q, q }; };
export function tideFloor(c, z, V) {
  if (z.t < z.tel) { glow(c, '#8ff0ff', z.x, z.y, 150 * z.t / z.tel, 0.8, 0.6); return; } const { P, u, C, Q } = crest(z, V); if (u <= 0) return; const back = d => { c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); for (let i = P.length - 1; i >= 0; i--) { const e = d + 16 * sin(i * 1.3 + V.t * 4); c.lineTo(P[i][0] - C * e, P[i][1] - Q * e); } c.closePath(); };
  for (const [d, al, col] of [[330, 0.2, '#1a8ab0'], [215, 0.3, '#2ab0d0'], [110, 0.42, '#6ae0f4']]) { back(d); c.globalAlpha = al * u; c.fillStyle = col; c.fill(); } c.globalAlpha = 0.75 * u; c.strokeStyle = '#dffaff'; c.lineWidth = 2; // riscos de espuma
  for (let k = 1; k < 5; k++) { c.beginPath(); P.forEach(([x, y], i) => { const e = k * 58 + 13 * sin(i * 1.1 + k * 2 + V.t * 5); c[(i + k) % 4 ? 'lineTo' : 'moveTo'](x - C * e, y - Q * e); }); c.globalAlpha = (0.8 - k * 0.15) * u; c.stroke(); } c.globalAlpha = 1;
}
export function tideWall(c, z, V, dt) {
  if (z.t < z.tel) return; const { P, u, C, Q } = crest(z, V); if (u <= 0) return; const top = (i, k = 1, f = 34) => [P[i][0] + C * f * k, P[i][1] + Q * f * k - P[i][2] * k], n = P.length;
  const face = (k0, k1) => { c.beginPath(); for (let i = 0; i < n; i++) c[i ? 'lineTo' : 'moveTo'](...top(i, k0)); for (let i = n - 1; i >= 0; i--) c.lineTo(...top(i, k1)); c.closePath(); };
  for (const [a, b, col, al] of [[0, 1, '#0f5f86', 0.5], [0.25, 1, '#1f95ba', 0.42], [0.55, 1, '#5fd8ee', 0.5], [0.82, 1, '#dffbff', 0.75]]) { face(a, b); c.globalAlpha = al * u; c.fillStyle = col; c.fill(); }
  // facetas de vidro na parede e cristais na crista
  c.lineJoin = 'round'; for (let i = 0; i < n - 1; i++) { const [a, b] = top(i, 0.08), [d, e] = top(i + 1, 0.5), [f, g] = top(i, 0.86); c.globalAlpha = (0.2 + 0.35 * abs(sin(i * 2.1 + V.t * 3))) * u; c.fillStyle = i % 2 ? '#ffffff' : '#a8f4ff'; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.fill();
    if (i % 2 || i % 3 === 0) { const [x, y] = top(i, 0.9), h = (30 + 24 * abs(sin(i * 3.7))) * u, r = sin(i * 5) * 0.35 + C * 0.5; c.save(); c.globalAlpha = 0.95 * u; c.translate(x, y); c.rotate(r); S.S(c, `M-8 4L-6 ${(-h * 0.6).toFixed(1)}L0 ${(-h).toFixed(1)}L7 ${(-h * 0.55).toFixed(1)}L8 4z`, i % 4 ? '#8ff0ff' : '#c4a8ff', { ox: 3, lw: 1.8, ol: '#0b3a52' }); L(c, `M-2 0L-1 ${(-h * 0.8).toFixed(1)}`, '#ffffff', 1.6); c.restore(); } }
  c.globalAlpha = u; for (const [w, col] of [[9, 'rgba(143,240,255,.6)'], [3.4, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) c[i ? 'lineTo' : 'moveTo'](...top(i)); c.stroke(); } c.globalAlpha = 1;
  if (dt) { for (let i = 0; i < 3; i++) { const [x, y] = top(Math.floor(rnd(0, n)), rnd(0, 1.1)); V.p({ k: i ? 'dot' : 'art', f: 'glass', x, y, vx: C * rnd(80, 260) + rnd(-50, 50), vy: Q * rnd(80, 260) - rnd(30, 150), g: 320, c: i % 2 ? '#dffbff' : '#8ff0ff', l: rnd(0.4, 0.8), s: i ? rnd(2, 5) : rnd(6, 13), a: rnd(0, 6), w: rnd(-8, 8) }); } V.shake(2.6); }
}

// ---------- partículas próprias ----------
export const ART = {
  glass(c, p, V, k) { c.save(); c.globalAlpha = min(1, (1 - k) * 1.8) * 0.9; c.translate(p.x, p.y); c.rotate(p.a + p.w * p.t); c.scale(1, 0.35 + 0.65 * abs(cos(p.t * 7 + p.a))); c.fillStyle = p.c; c.beginPath(); c.moveTo(-p.s * 0.5, p.s * 0.4); c.lineTo(-p.s * 0.1, -p.s * 0.75); c.lineTo(p.s * 0.55, -p.s * 0.1); c.lineTo(p.s * 0.2, p.s * 0.6); c.closePath(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.stroke(); c.restore(); },
  gear(c, p, V, k) { c.globalAlpha = min(1, (1 - k) * 2); gear(c, p.x, p.y, p.s, p.n, p.t * 8, '#ffcf6a'); },
  wisp(c, p, V, k) { const a = p.a + p.t * p.w, d = p.s * out3(k), x = p.x + cos(a) * d, y = p.y + sin(a) * d * 0.7 - 70 * k * k; c.globalAlpha = min(1, k * 8) * min(1, (1 - k) * 1.8); c.drawImage(S.glow('#8fa8ff', 0.9), x - 20, y - 20, 40, 40); wisp(c, x, y, p.z, Math.atan2(sin(a) * 0.7 - 0.9 * k, cos(a)), p.t + p.a, p.z > 0.8 ? '#e6ecff' : '#a9bcff'); },
  // a alma que fica: o corpo incha de luz, com espíritos girando em volta
  soul(c, p, V, k) {
    const j = k > 0.6 ? rnd(-2.4, 2.4) : 0, s = 1 + 0.32 * k * k, u = min(1, k * 7); glow(c, '#6a86ff', p.x, p.y - 22, 46 + 60 * k, 0.9 * u); c.globalAlpha = 0.55 * u; for (const q of [-7, 7]) S.blit(c, p.spr, p.x + q * sin(p.t * 9) + j, p.y - 5 * k, p.fl, s, s); c.globalAlpha = 0.95 * u; S.blit(c, p.spr, p.x + j, p.y - 6 * k, p.fl, s, s);
    c.globalAlpha = k; c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.lineJoin = 'round'; for (const [a, b, d, e, f, g] of [[-4, -40, 3, -30, -3, -20], [5, -26, -2, -16, 4, -5], [-9, -24, -4, -18, -8, -10]]) { c.beginPath(); c.moveTo(p.x + a * s, p.y + b * s); c.lineTo(p.x + d * s, p.y + e * s); c.lineTo(p.x + f * s, p.y + g * s); c.stroke(); }
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + p.t * 7, R = 40 * (1 - 0.45 * k), z = sin(a); c.globalAlpha = u * (0.6 + 0.4 * z); wisp(c, p.x + cos(a) * R, p.y - 20 + z * R * 0.42, 0.62, a + PI / 2, p.t + i, '#dfe6ff'); } c.globalAlpha = 1;
  },
  // fio que liga os dois corpos, com imagens de quem passou
  tether(c, p, V, k) {
    const X = p.x2 - p.x, Y = p.y2 - p.y, l = Math.hypot(X, Y) || 1, nx = -Y / l, ny = X / l, a = 1 - k; for (let i = 1; i < 5; i++) { const u = i / 5; c.globalAlpha = a * (0.25 + 0.5 * u); S.blit(c, p.spr, p.x + X * u, p.y + Y * u, X < 0 ? -1 : 1, 1 + 0.25 * a, 1, 0); }
    c.lineCap = 'round'; for (let j = 0; j < 4; j++) for (const [w, col] of [[7, 'rgba(106,134,255,.5)'], [2.2, j % 2 ? '#ffffff' : '#b9c8ff']]) { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w * a + 0.4; c.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18, o = sin(u * 9 + j * 1.6 - p.t * 22) * 20 * sin(u * PI) * (0.6 + 0.4 * k); c.lineTo(p.x + X * u + nx * o, p.y - 20 + Y * u + ny * o); } c.stroke(); } c.globalAlpha = 1;
  },
  reaper(c, p, V, k) {
    const r = out3(cl(p.t / 0.3)), a = min(1, p.t * 5) * cl((p.l - p.t) / 0.3), w = cl((p.t - 0.3) / 0.13), s = cl((p.t - 0.43) / 0.17), sw = -1.25 * out3(w) + 2.9 * out3(s); c.save(); c.translate(p.x, p.y + 14 - 26 * (1 - cl((p.l - p.t) / 0.3))); c.scale(p.fl * p.s, p.s); c.beginPath(); c.rect(-190, -330, 380, 340); c.clip(); c.translate(0, 120 * (1 - r)); c.rotate(-0.1 * w + 0.22 * s); reaper(c, p.t, sw, a); c.restore(); c.globalAlpha = 1;
  },
  // o corte da foice: meia-lua larga, fio branco e brasas
  scythe(c, p, V, k) {
    const a = 1 - k, e = out3(min(1, k * 2)); c.save(); c.translate(p.x, p.y); c.scale(p.fl, 0.62); for (const [q, col, al] of [[1, '#c9701a', 0.55], [0.72, '#ffb84a', 0.9], [0.3, '#ffffff', 1]]) { const A0 = -2.7, A1 = A0 + 3.9 * e, T = p.s * 0.42 * q * a; c.globalAlpha = al * min(1, a * 1.7); c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 26; i++) { const u = A0 + (A1 - A0) * i / 26; c.lineTo(cos(u) * p.s, sin(u) * p.s); } for (let i = 26; i >= 0; i--) { const u = A0 + (A1 - A0) * i / 26, d = p.s - T * sin(i / 26 * PI * 0.85 + 0.12); c.lineTo(cos(u) * d, sin(u) * d); } c.fill(); } c.restore(); c.globalAlpha = 1;
  },
  charge(c, p, V, k) {
    const e = out3(k), C = cos(p.a), Q = sin(p.a) * 0.75, d = 190 - 380 * e, x = p.x + C * d, y = p.y + Q * d; c.globalAlpha = 1 - k; c.fillStyle = S.alpha(p.c, 0.6); c.beginPath(); c.moveTo(p.x + C * 190, p.y + Q * 190 - 22); c.lineTo(x - Q * 17, y - 22 + C * 17); c.lineTo(x + Q * 17, y - 22 - C * 17); c.fill(); c.globalAlpha = min(1, (1 - k) * 2); if (p.spr) S.blit(c, p.spr, x, y, C > 0 ? -1 : 1, 1.1, 1.1, 0.25 * (C > 0 ? -1 : 1)); c.globalAlpha = 1;
  },
  // o céu se abre, a espada desce, crava e some em brasa
  verdict(c, p, V, k) {
    const F0 = 0.5, f = cl((p.t - 0.12) / (F0 - 0.12)), y = -620 * (1 - f * f * f), post = p.t - F0, a = cl((p.l - p.t) / 0.45), o = cl(p.t * 6) * cl(1 - (post - 0.2) * 3);
    if (o > 0) { c.save(); c.translate(p.x, p.y - 400); c.rotate(PI / 2); tear(c, 0, 0, 330, p.t * 3, '#ff4a62', o); c.restore(); }
    if (post < 0) { c.globalAlpha = 0.5 * f; c.fillStyle = '#ff4a62'; c.fillRect(p.x - 25 * f, p.y - 400, 50 * f, 400); c.globalAlpha = 1; } else { const w = max(0, 1 - post * 1.5); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = w; c.drawImage(V.ray('#ff4a62'), p.x - 190 * w, p.y - 560, 380 * w, 600); c.drawImage(V.ray('#ffffff'), p.x - 70 * w, p.y - 560, 140 * w, 590); c.restore(); }
    c.save(); c.translate(p.x, p.y + 12 + y); if (post > 0) c.rotate(sin(post * 44) * 0.035 * max(0, 1 - post * 3)); c.globalAlpha = a; c.beginPath(); c.rect(-260, -900, 520, 900 - (post > 0 ? 12 : 0)); c.clip(); const q = sword(V, p.t); c.globalAlpha = a; c.drawImage(q, -130, -390, 260, 400); c.restore(); c.globalAlpha = 1;
    if (post > 0 && a < 1) for (let i = 0; i < 2; i++) V.p({ k: 'spark', x: p.x + rnd(-24, 24), y: p.y - rnd(0, 330), vx: rnd(-40, 40), vy: -rnd(60, 180), c: i ? '#ffd27a' : '#ff4a62', l: 0.6 });
  },
};
const sword = (V, t) => { const f = Math.floor(t * 12) % 6, B = V.sw_ ||= []; if (B[f]) return B[f]; const v = S.mk(520, 800), c = v.getContext('2d'); c.scale(2, 2); c.translate(130, 390); bigSword(c, f / 12 * 1.4); return B[f] = v; };
export const warmArt = (V, st) => { const k = st.skills.map(s => s?.k), J = []; if (k.includes('tempo')) J.push(() => V.dial_ || dial(V)); if (k.includes('decreto')) for (let f = 0; f < 6; f++) J.push(() => sword(V, f / 12 + 0.01)); return J; };

// O chão escurece enquanto o decreto vale, e o selo do trono se desenha sob o alvo.
export function decreeFloor(c, z, V) {
  const [x0, y0, x1, y1] = V.vb, a = min(1, z.t * 5) * cl((z.tel + z.dur - z.t) * 3); c.globalAlpha = 0.5 * a; c.fillStyle = '#160208'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.save(); c.translate(z.x, z.y); c.scale(1, 0.62); const u = out3(cl(z.t / 0.7)); c.globalAlpha = a; c.drawImage(S.glow('#ff4a62', 0.9), -z.r * 1.3, -z.r * 1.3, z.r * 2.6, z.r * 2.6);
  c.strokeStyle = '#ff8a98'; for (const [m, w] of [[1, 4], [0.93, 1.6], [0.6, 2.2]]) { c.lineWidth = w; c.beginPath(); c.arc(0, 0, z.r * m, -PI / 2, -PI / 2 + TAU * u); c.stroke(); } c.rotate(V.t * 0.5); c.fillStyle = '#ffd27a'; c.strokeStyle = '#ffd27a'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.globalAlpha = a * cl(u * 8 - i); c.beginPath(); c.moveTo(z.r * 0.63, 0); c.lineTo(z.r * 0.76, -9); c.lineTo(z.r * 0.9, 0); c.lineTo(z.r * 0.76, 9); c.fill(); c.beginPath(); c.moveTo(z.r * 0.58, 0); c.lineTo(cos(TAU * 3 / 8) * z.r * 0.58, sin(TAU * 3 / 8) * z.r * 0.58); c.stroke(); } c.restore(); c.globalAlpha = 1;
}

// A nota da 7.0: capa animada e uma página por novidade, folheada como história. Um só desenho por vez.
import * as D from './data.js';
import * as K from './kit.js';
import * as S from './sprites.js';
import { t as tr } from './i18n.js';
import { hunterBig } from './scenes.js';
import { riseOf } from './laststyle.js';
import { F, L, at, lum, el, vgrad, cl, ease } from './ruintale.js';
const TAU = Math.PI * 2, { sin, cos, min, max, abs, floor, PI } = Math, { mix, dark, alpha, INK } = S, n1 = v => v.toFixed(1);
const HOLD = 6.2; // segundos em cada página enquanto ninguém toca
const st = { i: 0, was: 0, at: 0, auto: true, t: 0, n: 0, key: '', me: null };
const LET = ['E', 'D', 'C', 'B', 'A', 'S', 'N', 'Ω'], RK = ['#a9c7c0', '#6fd08a', '#5fa8ff', '#b58cff', '#ffb347', '#ff5a5a', '#c79bff', '#fff6d8'];
const word = (c, s, x, y, z, col, a = 1, fam = '"Grenze Gotisch",serif') => { c.save(); c.globalAlpha *= a; c.font = `800 ${z}px ${fam}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = z * 0.16; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
const rays = (c, x, y, r, n, t, col, a) => { c.save(); c.translate(x, y); c.rotate(t); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.beginPath(); for (let i = 0; i < n; i++) { const q = i * TAU / n; c.moveTo(0, 0); c.lineTo(cos(q) * r, sin(q) * r); c.lineTo(cos(q + TAU / n * 0.5) * r, sin(q + TAU / n * 0.5) * r); } c.fill(); c.restore(); };

const PAGE = {
  // capa: o mostrador dos ranks no céu, os Juízes de pé, a porta que se abre e o caçador na frente dela
  capa(c, w, h, t) {
    const u = min(w / 420, h / 520), x = w / 2, y = h * 0.29; vgrad(c, w, 0, h, [[0, '#0b0618'], [0.26, '#2c1450'], [0.46, '#8a2a56'], [0.64, '#ff8a4a'], [0.8, '#1a0d13'], [1, '#1a0d13']]);
    for (let i = 0; i < 40; i++) { const q = i * 97.3; c.globalAlpha = 0.25 + 0.6 * abs(sin(t * 0.8 + i)); c.fillStyle = '#fff'; c.fillRect((q * 7.1) % w, (q * 3.3) % (h * 0.5), i % 5 ? 1.4 : 2.4, i % 5 ? 1.4 : 2.4); } c.globalAlpha = 1;
    rays(c, x, y, h * 0.9, 14, t * 0.05, '#ffd08a', 0.42); lum(c, x, y, 210 * u, '#ffb06a', 0.9);
    at(c, x, y, 0, u * 1.06, () => { F(c, el(0, 0, 122, 122), INK); F(c, el(0, 0, 118, 118), '#ffd88a'); F(c, el(0, 0, 112, 112), '#fff0c8'); for (const [r, k, q] of [[116, 4, '#c8861a'], [84, 2.4, '#c8861a'], [80, 1, '#c8861a']]) { c.strokeStyle = q; c.lineWidth = k; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
      c.save(); c.rotate(t * 0.12); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); c.translate(0, -98); word(c, LET[i], 0, 0, 23, mix(RK[i], '#5a2a10', 0.25)); c.restore(); } for (let i = 0; i < 48; i++) { c.save(); c.rotate(i * TAU / 48); c.fillStyle = '#8a5a1a'; c.fillRect(-0.7, -84, 1.4, i % 6 ? 5 : 11); c.restore(); } c.restore(); });
    for (const [q, s, k, e] of [[-1, 1, 0.06, '#ff5a72'], [1, 1, 0.94, '#6ff0ff'], [-1, 0.76, 0.24, '#ffd24a'], [1, 0.76, 0.76, '#d9a0ff']]) at(c, w * k, h * 0.66 + sin(t * 0.7 + k * 9) * 3, 0, u * 1.5 * s, () => { F(c, 'M-44 60C-50 -10 -46 -60 -26 -78C-28 -100 -14 -116 0 -116C14 -116 28 -100 26 -78C46 -60 50 -10 44 60z', s < 1 ? '#3a1638' : '#1c0a1e'); F(c, 'M-24 -98L-30 -124L-14 -112L0 -132L14 -112L30 -124L24 -98z', s < 1 ? '#4a1e42' : '#26102a'); lum(c, -8, -92, 13, e, 1); lum(c, 8, -92, 13, e, 1); for (const o of [-8, 8]) F(c, el(o, -92, 3.6, 1.8), '#ffffff'); });
    const kn = t % 3.4, sh = kn < 0.9 ? sin(kn * 50) * 2.4 * (1 - kn / 0.9) : 0; at(c, x + sh * u, h * 0.62, 0, u * 1.35, () => { lum(c, 0, -52, 96, '#fff4d0', 1); F(c, 'M-41 4L-41 -66C-41 -100 -22 -118 0 -118C22 -118 41 -100 41 -66L41 4z', INK); F(c, 'M-37 2L-37 -66C-37 -96 -20 -113 0 -113C20 -113 37 -96 37 -66L37 2z', '#a898ec'); F(c, 'M-28 2L-28 -65C-28 -90 -16 -103 0 -103C16 -103 28 -90 28 -65L28 2z', '#fffaea'); const o = 0.22 + 0.16 * sin(t * 0.9); for (const s of [-1, 1]) { F(c, `M${s * 28} 2L${s * 28} -65C${s * 28} -88 ${s * 18} -101 ${n1(s * 27 * o)} ${n1(-102 + 14 * o)}L${n1(s * 27 * o)} ${n1(2 + 6 * o)}z`, '#d8ccff'); L(c, `M${n1(s * 27 * o)} ${n1(-100 + 14 * o)}L${n1(s * 27 * o)} ${n1(2 + 6 * o)}`, INK, 1.6); } });
    for (let j = 0; j < 3; j++) { const k = (kn - j * 0.24) / 1.1; if (k > 0 && k < 1) { c.globalAlpha = 1 - k; c.strokeStyle = '#fff4d0'; c.lineWidth = 5 * u * (1 - k); c.beginPath(); c.arc(x, h * 0.5, (40 + k * 190) * u, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
    F(c, `M0 ${h}L0 ${h * 0.65}Q${x} ${h * 0.585} ${w} ${h * 0.65}L${w} ${h}z`, '#1a0d13'); for (let i = 0; i < 16; i++) { const k = (t * 0.09 + i * 0.137) % 1, px = (i * 71.7 % 100) / 100 * w + sin(t + i) * 22, py = h * (1 - k * 1.1); at(c, px, py, t * (i % 2 ? 1 : -1) + i, u * (0.8 + (i % 3) * 0.35), () => { F(c, 'M-7 -5L6 -6L7 4L-6 6z', i % 4 ? '#fff6e4' : '#ffd24a'); L(c, 'M-4 -2L4 -2.6M-4 1L3 0.5', '#b8303a', 0.9); }); }
    lum(c, x, h * 0.6, 84 * u, '#fff0c0', 0.8); hunterBig(c, x - 4 * u, h * 0.665, 2.7 * u, st.me, t);
  },
  // cinco lugares: um passeio pelos cenários, com quem manda em cada um
  lugares(c, w, h, t) {
    const D0 = 2.6, z = (t / D0) % 5, i = floor(z), k = z - i, B = i => [22, 23, 24, 25, 26][i % 5]; const one = q => S.landscape(c, w, h, B(q), t);
    one(i); if (k > 0.78) { const o = ease((k - 0.78) / 0.22), X = w * (1.25 - 1.5 * o); c.save(); c.beginPath(); c.moveTo(w + 1, 0); c.lineTo(X + w * 0.14, 0); c.lineTo(X - w * 0.14, h); c.lineTo(w + 1, h); c.closePath(); c.clip(); one(i + 1); c.restore(); L(c, `M${X + w * 0.14} 0L${X - w * 0.14} ${h}`, '#ffffff', 4); }
    const nm = tr(D.BIOMES[B(i)].n), a = cl(k * 6) * cl((0.78 - k) * 9), q = min(w / 380, 1.3); c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(12,6,14,.78)'; c.font = `800 ${25 * q}px "Grenze Gotisch",serif`; const m = c.measureText(nm).width + 34; c.beginPath(); c.moveTo(0, h * 0.13); c.lineTo(m + 16, h * 0.13); c.lineTo(m, h * 0.13 + 40 * q); c.lineTo(0, h * 0.13 + 40 * q); c.fill(); c.fillStyle = D.BIOMES[B(i)].glow; c.fillRect(0, h * 0.13, 6, 40 * q); c.fillStyle = '#fff4e0'; c.textBaseline = 'middle'; c.fillText(nm, 18, h * 0.13 + 21 * q); c.restore();
  },
  // três jeitos de lutar, em faixas inclinadas
  jeitos(c, w, h, t) {
    const L3 = [['caca', 'Caçada', 5], ['fuga', 'Fuga', 11], ['exped', 'Expedição', 24]], H = h * 0.69; vgrad(c, w, 0, h, [[0, '#0c0610'], [1, '#1a0d13']]);
    L3.forEach(([k, n, b], i) => { const y0 = i * H / 3, d = h * 0.05, on = 1 + 0.03 * sin(t * 1.4 + i * 2); c.save(); c.beginPath(); c.moveTo(0, y0 + (i ? d : 0)); c.lineTo(w, y0 - (i ? d : 0)); c.lineTo(w, y0 + H / 3 - d); c.lineTo(0, y0 + H / 3 + d); c.closePath(); c.clip(); c.translate(w * 0.5, y0 + H / 6); c.scale(on, on); c.translate(-w * 0.5, -(H / 6 + d)); K.painters.kd(c, w, H / 3 + d * 2, k, t, b, ''); c.restore(); if (i) L(c, `M0 ${y0 + d}L${w} ${y0 - d}`, '#ffd24a', 3); word2(c, tr(n), 20, y0 + H / 6 + d * 0.2, min(34, w * 0.09), S.lite(['#ff8a4a', '#ffd24a', '#b58cff'][i], 0.3)); });
  },
  // uma arma passando pelas cinco formas
  armas(c, w, h, t) {
    const S3 = ['ultimorank', 'asfalto', 'primeiraluz'], T = 1.15, z = t / T, w3 = S3[floor(z / 7) % 3], q = min(floor(z % 7), 5), k = z % 7 > 5 ? 1 : z % 1, col = D.ITEMS[w3].c2, s = min(w * 0.94, h * 0.78), x = w / 2, y = h * 0.41; vgrad(c, w, 0, h, [[0, '#0d0a18'], [0.6, dark(mix(col, '#3a1430', 0.6), 0.45)], [1, '#1a0d13']]);
    rays(c, x, y, h * 0.8, 12, t * 0.16, col, 0.1 + 0.1 * q); lum(c, x, y, s * (0.34 + q * 0.05), col, 0.35 + q * 0.12); for (let i = 0; i < q * 5; i++) { const u = (t * 0.4 + i * 0.217) % 1, a = i * 2.4; at(c, x + cos(a) * s * 0.42, y + s * 0.4 - u * s * 0.85, 0, 1, () => F(c, 'M0 -5L1.6 0L0 5L-1.6 0z', alpha(i % 2 ? '#ffffff' : col, sin(u * PI)))); }
    const p = q && k < 0.3 ? 1 + 0.16 * sin(k / 0.3 * PI) : 1; c.save(); c.translate(x - s * p / 2, y - s * p / 2 + sin(t * 1.6) * 5); S.drawItem(c, w3, s * p, q * 100, t); c.restore(); if (q && k < 0.28) { c.globalAlpha = 1 - k / 0.28; c.strokeStyle = '#ffffff'; c.lineWidth = 7 * (1 - k / 0.28); c.beginPath(); c.arc(x, y, s * (0.2 + k * 1.6), 0, TAU); c.stroke(); lum(c, x, y, s * 0.6, '#ffffff', 0.8); c.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) at(c, x + (i - 2) * 30, h * 0.8, 0, i < q ? 1.25 : 1, () => { if (i < q) lum(c, 0, 0, 18, col, 0.9); F(c, 'M0 -10L10 0L0 10L-10 0z', INK); F(c, 'M0 -7.6L7.6 0L0 7.6L-7.6 0z', i < q ? '#fff4d0' : '#3a2a34'); });
  },
  // três ritmos de recarga lado a lado; ao encher, a habilidade estoura
  poderes(c, w, h, t) {
    vgrad(c, w, 0, h, [[0, '#081418'], [0.55, '#1c1434'], [1, '#1a0d13']]); const R0 = min(w * 0.12, h * 0.092), T = [['Rápida', '4 a 7 s', 1.3, '#8affd8'], ['Média', '9 a 13 s', 2.6, '#ffd98a'], ['Suprema', 'até 20 s', 4.2, '#ff8a9a']];
    T.forEach(([n, s, d, col], i) => { const x = w * (0.19 + i * 0.31), y = h * 0.17, k = (t / d) % 1, f = k < 0.16 && t > d ? 1 - k / 0.16 : 0; lum(c, x, y, R0 * (1.7 + f * 1.6), col, 0.35 + f * 0.6); F(c, el(x, y, R0 * 1.12, R0 * 1.12), INK); F(c, el(x, y, R0, R0), dark(col, 0.72)); c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R0, -PI / 2, -PI / 2 + TAU * k); c.fill(); if (f) { F(c, el(x, y, R0, R0), alpha('#ffffff', f)); c.strokeStyle = alpha('#ffffff', f); c.lineWidth = 4 * f; c.beginPath(); c.arc(x, y, R0 * (1.1 + (1 - f) * 1.1), 0, TAU); c.stroke(); } at(c, x, y, 0, R0 / 12, () => F(c, 'M1.6 -8.500L-5 1.200L-0.800 1.200L-1.800 8.500L5 -1.800L0.800 -1.800z', INK)); word(c, tr(n), x, y + R0 * 1.62, min(23, w * 0.062), col); word(c, tr(s), x, y + R0 * 2.2, min(16, w * 0.043), '#ffffff', 0.9, '"Barlow Semi Condensed",sans-serif'); });
    const x = w / 2, y = h * (w > h ? 0.5 : 0.44), g = cl((t % 5) / 1.2), P = [['Ela persegue', '#62f0c4', -1], ['Ela dobra', '#ff7a5e', 1]]; for (const [, col, s] of P) { const d = s * w * 0.25; c.save(); c.setLineDash([400]); c.lineDashOffset = 400 * (1 - g); L(c, `M${x} ${y}C${x} ${y + h * 0.06} ${x + d} ${y + h * 0.02} ${x + d} ${y + h * 0.1}`, alpha(col, 0.45), 10); L(c, `M${x} ${y}C${x} ${y + h * 0.06} ${x + d} ${y + h * 0.02} ${x + d} ${y + h * 0.1}`, '#ffffff', 2.6); c.restore(); }
    at(c, x, y, 0, 1.15, () => { lum(c, 0, 0, 30, '#ffd24a', 0.9); F(c, 'M0 -17L17 0L0 17L-17 0z', INK); F(c, 'M0 -14L14 0L0 14L-14 0z', '#ffd24a'); word(c, '10', 0, 1, 16, '#ffffff'); });
    for (const [, col, s] of P) { const X = x + s * w * 0.25, Y = h * 0.6, z = min(w / 380, h / 420, 1.2) * ease(cl((t % 5 - 0.9) / 0.4)); if (z < 0.05) continue; at(c, X, Y, 0, z, () => { lum(c, 0, 0, 84, col, 0.7); if (s < 0) for (let i = 0; i < 5; i++) { const a = t * 2.2 + i * TAU / 5, r = 38; at(c, cos(a) * r, sin(a) * r * 0.62, a + 2, 1.1, () => { F(c, 'M-15 0C-6 -9 8 -9 17 0C8 -3 -6 -3 -15 0z', INK); F(c, 'M-12 -1C-5 -6.500 7 -7 14 -1C7 -3 -5 -3 -12 -1z', i % 2 ? '#ffffff' : col); }); } else for (const [o, a] of [[0, 1], [0.34, 0.7]]) { const u = ((t * 0.9 - o) % 1 + 1) % 1; at(c, 0, 0, -0.5 + o, 0.7 + u * 0.7, () => { c.globalAlpha = (1 - u) * a; F(c, 'M-48 12C-26 -34 28 -34 48 6C24 -14 -20 -12 -48 12z', '#ffffff'); F(c, 'M-44 10C-22 -22 24 -24 44 5C22 -10 -18 -6 -44 10z', col); c.globalAlpha = 1; }); } }); }
  },
  // o próprio jogador, do nível 300 ao 400
  aura(c, w, h, t) {
    const T = 1.5, k = min((t % 9) / (T * 5), 1), lv = floor(300 + k * 100), q = riseOf(lv + 1), x = w / 2, y = h * 0.74, u = min(w / 380, h / 420), col = ['#bfe8ff', '#bfe8ff', '#c9b0ff', '#ffb0c8', '#ffd98a', '#fff0b8'][q]; vgrad(c, w, 0, h, [[0, '#0a0a18'], [0.62, dark(mix(col, '#2a1a4a', 0.5), 0.35)], [1, '#1a0d13']]);
    rays(c, x, h * 0.42, h * 0.85, 16, t * 0.1, col, 0.07 * q); F(c, el(x, y + 6, w * 0.46, h * 0.07), alpha('#000', 0.35)); L(c, el(x, y + 6, w * 0.42, h * 0.058), alpha(col, 0.6), 2); hunterBig(c, x - 8 * u, y - 20 * u, 4.2 * u, { ...st.me, lvl: lv + 1 }, t, 1, { amp: 1.3 }); word(c, String(lv), w * 0.8, h * 0.13 + (w > h ? 22 * u : 0), 46 * u, col); word(c, tr('Nível'), w * 0.8, h * 0.13 - (w > h ? 10 : 32) * u, 15 * u, '#ffffff', 0.85, '"Barlow Semi Condensed",sans-serif');
  },
  // poções na prateleira: uma acende e conta os usos
  ajustes(c, w, h, t) {
    vgrad(c, w, 0, h, [[0, '#140a10'], [0.6, '#2c1420'], [1, '#1a0d13']]); const u = min(w / 380, h / 420), P = ['#ffc24d', '#62f0c4', '#ff7a5e'], on = floor(t / 2.2) % 3; for (const y of [0.66]) { F(c, `M${w * 0.06} ${h * y}L${w * 0.94} ${h * y}L${w * 0.97} ${h * (y + 0.035)}L${w * 0.03} ${h * (y + 0.035)}z`, INK); F(c, `M${w * 0.07} ${h * y + 2}L${w * 0.93} ${h * y + 2}L${w * 0.95} ${h * (y + 0.028)}L${w * 0.05} ${h * (y + 0.028)}z`, '#7a4a2a'); }
    P.forEach((col, i) => { const a = i === on, k = (t % 2.2) / 2.2, x = w * (0.21 + i * 0.29), y = h * 0.66 - (a ? ease(cl(k * 5)) * ease(cl((1 - k) * 5)) * 24 * u : 0); if (a) { rays(c, x, y - 50 * u, 130 * u, 10, t * 0.5, col, 0.5); lum(c, x, y - 46 * u, 96 * u, col, 0.8); } at(c, x, y, a ? sin(t * 5) * 0.04 : 0, 1.5 * u, () => { F(c, 'M-10 -74L10 -74L10 -50C24 -42 30 -30 30 -18C30 -4 20 0 0 0C-20 0 -30 -4 -30 -18C-30 -30 -24 -42 -10 -50z', INK); F(c, 'M-7 -71L7 -71L7 -48C20 -41 26 -29 26 -18C26 -7 18 -3 0 -3C-18 -3 -26 -7 -26 -18C-26 -29 -20 -41 -7 -48z', '#cfe4ea'); const f = sin(t * 3 + i) * 2; F(c, `M-23.500 ${n1(-28 + f)}Q-10 ${n1(-33 - f)} 0 ${n1(-28 + f)}T23.500 ${n1(-28 - f)}C26 -22 26 -14 24 -10C20 -4 10 -3.500 0 -3.500C-10 -3.500 -20 -4 -24 -10C-26 -14 -26 -22 -23.500 ${n1(-28 + f)}z`, a ? col : mix(col, '#5a5a66', 0.45)); for (let j = 0; j < 4; j++) { const v = (t * 0.6 + j * 0.27) % 1; F(c, el(-14 + j * 9, -6 - v * 20, 2.2 * (1 - v), 2.2 * (1 - v)), alpha('#ffffff', 0.7)); } L(c, 'M-17 -30C-20 -24 -20 -16 -17 -11', '#ffffff', 3); F(c, 'M-9 -84L9 -84L8 -71L-8 -71z', '#a8743e'); L(c, 'M-9 -84L9 -84L8 -71L-8 -71z', INK, 2.4); }); const left = 5 - (a ? 1 : 0) - i; for (let j = 0; j < 5; j++) F(c, el(x + (j - 2) * 11 * u, h * 0.735, 3.6 * u, 3.6 * u), j < left ? col : '#3a2630'); });
    word(c, tr('Ligada'), w * (0.21 + on * 0.29), h * 0.2, 24 * u, P[on]);
  }
};
const word2 = (c, s, x, y, z, col) => { c.save(); c.font = `800 ${z}px "Grenze Gotisch",serif`; c.textBaseline = 'middle'; c.lineWidth = z * 0.2; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); };

K.painters.n7 = (c, w, h, v, t) => {
  if (!st.me) return; const P = st.n7.pg; if (!st.at) st.at = t; if (st.auto && t - st.at > HOLD) go((st.i + 1) % P.length, t);
  const u = t - st.at, draw = (i, T) => { c.save(); PAGE[P[i][0]](c, w, h, T); c.restore(); }; if (u < 0.5 && st.was !== st.i) { draw(st.was, st.wt + u); const k = ease(u / 0.5), X = st.dir > 0 ? w * (1.3 - 1.6 * k) : w * (-0.3 + 1.6 * k), s = h * 0.14; c.save(); c.beginPath(); if (st.dir > 0) { c.moveTo(w + 1, 0); c.lineTo(X + s, 0); c.lineTo(X - s, h); c.lineTo(w + 1, h); } else { c.moveTo(-1, 0); c.lineTo(X + s, 0); c.lineTo(X - s, h); c.lineTo(-1, h); } c.closePath(); c.clip(); draw(st.i, u); c.restore(); L(c, `M${X + s} 0L${X - s} ${h}`, '#ffe9a8', 5); } else draw(st.i, u);
  const g = c.createLinearGradient(0, h * 0.62, 0, h); g.addColorStop(0, 'rgba(26,13,19,0)'); g.addColorStop(0.42, 'rgba(26,13,19,.88)'); g.addColorStop(1, '#1a0d13'); c.fillStyle = g; c.fillRect(0, h * 0.62, w, h * 0.38 + 1);
  const f = document.querySelector('.n7 .npg i.on b'); if (f) f.style.transform = `scaleX(${st.auto ? cl(u / HOLD) : 1})`; st.now = t;
};
const text = i => { const n = st.n7, [k, t, d] = n.pg[i]; return i ? `<h2>${t}</h2><p>${d}</p>` : `${st.tag}<h2>${t}</h2><p><b>${n.v}</b> · <span>${n.d}</span></p><p>${d}</p>`; };
function go(i, t = st.now || 0) { const N = st.n7.pg.length; i = (i + N) % N; if (i === st.i) return; st.dir = i > st.i || (st.i === N - 1 && !i && st.auto) ? 1 : -1; st.wt = t - st.at; st.was = st.i; st.i = i; st.at = t || 0.001; const e = document.querySelector('.n7'); if (!e) return; e.querySelector('.ntx').innerHTML = text(i); e.querySelector('.ntx').className = 'ntx' + (i ? '' : ' cov'); e.querySelectorAll('.npg i').forEach((q, j) => q.className = j === i ? 'on' : j < i ? 'was' : ''); }
K.actions.n7 = v => { st.auto = false; go(st.i + (+v || 1)); };
K.actions.n7p = v => { st.auto = false; go(+v); };
let sx = null; // arrastar para o lado também vira a página
document.addEventListener('touchstart', e => { sx = e.target.closest?.('.n7') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!sx) return; const q = e.changedTouches[0], dx = q.clientX - sx[0]; if (abs(dx) > 42 && abs(dx) > abs(q.clientY - sx[1]) * 1.4) { st.auto = false; go(st.i + (dx < 0 ? 1 : -1)); } sx = null; }, { passive: true });

export function note7(n, tag, me) {
  Object.assign(st, { i: 0, was: 0, at: 0, auto: true, n7: n, tag, me, now: 0 });
  return `<div class="n7">${K.cv('n7:' + n.v, '', 1)}<div class="npg">${n.pg.map((p, i) => `<i class="${i ? '' : 'on'}" data-a="n7p" data-v="${i}"><b></b></i>`).join('')}</div><button class="nav7 l" data-a="n7" data-v="-1" aria-label="Página anterior">${K.ic('back')}</button><button class="nav7 r" data-a="n7" data-v="1" aria-label="Próxima página">${K.ic('next')}</button><div class="ntx cov">${text(0)}</div></div>`;
}

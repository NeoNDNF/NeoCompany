// Vestiário de O Último Rank e a aura que cresce do nível 300 ao 400. Tudo se repete em f (0 a 1), como em style.js.
import { metal, flat, line, halo, gem, al, INK } from './gear.js';
import { mantle, p2, tail, star } from './style.js';
const TAU = Math.PI * 2, { sin, cos, PI, max, min } = Math, n = v => Math.round(v * 10) / 10, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const LET = ['E', 'D', 'C', 'B', 'A', 'S', 'N', 'Ω'], RK = ['#a9c7c0', '#6fd08a', '#5fa8ff', '#b58cff', '#ffb347', '#ff5a5a', '#c79bff', '#ffffff'];
const word = (c, s, x, y, z, col, a = 1) => { c.save(); c.globalAlpha *= a; c.font = `800 ${z}px "Grenze Gotisch",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = z * 0.2; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
// medalha de rank, riscada ou inteira
const medal = (c, x, y, r, i, cut) => { c.save(); c.translate(x, y); metal(c, `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, RK[i], { y0: -r, y1: r, lw: 1.1 }); if (cut) { line(c, `M${n(-r * 1.1)} ${n(r * 0.8)}L${n(r * 1.1)} ${n(-r * 0.8)}`, INK, 3); line(c, `M${n(-r * 1.1)} ${n(r * 0.8)}L${n(r * 1.1)} ${n(-r * 0.8)}`, '#ff3a48', 1.5); } c.restore(); };
const coat = (c, w) => { p2(c, `M-8.8 -14L9.8 -14L${14 + w * 0.7} 0L7.4 -3.4L4 -9L1.2 -1L-2.2 -9L-6.6 -3.4L${-14 + w * 0.7} 0z`, '#17141c', { y0: -14, y1: 1 }); line(c, `M${13 + w * 0.7} -1.4L7.4 -4.8L4 -10.2M-2.2 -10.2L-6.6 -4.8L${-13 + w * 0.7} -1.4`, '#ffd24a', 1.5); };

export const FITS7 = {
  // ---------- Sem Rank: o casaco de quem apagou a própria letra ----------
  13: { tunic: '#17141c', pants: '#0f0d13', boot: '#e8dcc0', glove: '#ffffff', keepHair: 1,
    back: (c, w, f) => { halo(c, 0, -26, 42, '#ffe08a', 0.5); tail(c, w, '#100d15', '#ffd24a', 14); for (let i = 0; i < 7; i++) { const k = (f + i * 0.37) % 1; c.save(); c.globalAlpha = sin(k * PI); c.translate(-13 - i * 1.8 - k * 9, -3 - i * 1.4 - k * 15); c.rotate(k * 4 + i); flat(c, 'M-2.4 -1.6L2 -2L2.4 1.4L-2 2z', i % 2 ? '#fff6e4' : '#ffd24a', 0.8); c.restore(); } },
    body: (c, w, f) => { coat(c, w); p2(c, 'M-1.8 -13L4.8 -13L4.2 -2.6L1.5 0.6L-1.2 -2.6z', '#f4ead6', { y0: -13, y1: 0, lw: 1.1 }); line(c, 'M-0.6 -10.6L3.6 -11.4M-0.4 -8L3.4 -8.8M0 -5.4L3 -6', '#b8303a', 1);
      p2(c, 'M-9.6 -29.8C-12 -23 -10 -18 -8 -13L9.4 -13C12 -18 11.8 -25 9.6 -29.8z', '#221d29'); p2(c, 'M-5 -29.4L7 -29.4L4.4 -20L1.4 -15L-2.4 -20z', '#fff6e4', { lw: 1.1 }); line(c, 'M-5.4 -29.4L-2.6 -20L1.4 -14.6L4.6 -20L7.2 -29.4', '#ffd24a', 1.7);
      line(c, 'M1.2 -28L1.2 -23.6', INK, 2.6); line(c, 'M1.2 -28L1.2 -23.6', '#ffd24a', 1.2); halo(c, 1.2, -20.4, 10, '#ffffff', 0.5 + 0.3 * sin(f * TAU)); flat(c, 'M-2.4 -20.4a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0z', '#ffffff', 1.2); line(c, 'M-0.2 -20.4L2.6 -20.4', '#17141c', 1.4);
      medal(c, -7.4, -25.6, 1.9, 5, 1); medal(c, -7.6, -21, 1.9, 4, 1); medal(c, -7.2, -16.8, 1.7, 2, 1); line(c, 'M9.6 -27.6L6.8 -20M9.8 -23L8 -17.6', '#ffd24a', 1.2); p2(c, 'M-9.6 -15.6L10.2 -15.6L10.4 -11.8L-9.8 -11.8z', '#ffd24a', { y0: -16, y1: -11 }); for (const x of [-6, -2.6, 5.4, 8.4]) line(c, `M${x} -15L${x} -12.6`, '#7a4a10', 0.9); flat(c, 'M-0.8 -16.8L3.8 -16.8L4.4 -10.8L-1.4 -10.8z', '#ffffff', 1.1); },
    sh: (c, d, f = 0) => { if (d > 0) c.scale(0.8, 0.8); for (const [r, l, k] of [[-1.4, 19, 6], [-1.0, 23, 5], [-0.58, 21, 4], [-0.16, 15, 2]]) { c.save(); c.translate(2, -3); c.rotate(r + sin(f * TAU + r) * 0.04); metal(c, `M0 -3L${l - 5} -4L${l} -1L${l - 3} 0.6L${l - 1} 3L0 3z`, '#2c2634', { y0: -4, y1: 4, lw: 1.2 }); line(c, `M2 -0.4L${l - 6} -0.8`, RK[k], 1.6); c.restore(); }
      p2(c, 'M-6 -4C-2 -13 11 -13 14 -2L12.4 5L-3 4z', '#17141c', { y0: -12, y1: 5 }); line(c, 'M-3 2.6L12.4 4M-4 -3C1 -10 9.6 -10 12.4 -1.6', '#ffd24a', 1.9); flat(c, 'M0.6 -4a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0z', '#ffffff', 1.2); line(c, 'M1.8 -1.4L7 -6.4', '#ff3a48', 1.6); },
    head: (c, y, ec, w, f = 0) => { const Y = y - 21 + sin(f * TAU) * 0.8; halo(c, 1, y - 18, 28, '#ffe9a8', 0.7); // o mostrador dos ranks, quebrado, no lugar da coroa
      for (const [a0, a1] of [[-2.9, -1.95], [-1.7, -0.2], [0.1, 1.2], [1.5, 2.9]]) for (const [lw, k] of [[4.6, INK], [2.4, '#ffd24a']]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.ellipse(1, Y, 15, 5, -0.08, a0 + f * 0, a1); c.stroke(); }
      for (let i = 0; i < 5; i++) { const u = (i - 2) / 2, h = [10, 14, 20, 14, 10][i]; metal(c, `M${n(u * 11 - 1)} ${n(y - 6)}L${n(u * 12.4 - 1.2)} ${n(y - 7 - h * 0.6)}L${n(u * 13 + 1)} ${n(y - 7 - h)}L${n(u * 12.4 + 3)} ${n(y - 7 - h * 0.5)}L${n(u * 11 + 3)} ${n(y - 6)}z`, i % 2 ? '#ffffff' : '#ffd24a', { v: 1, x0: u * 12 - 2, x1: u * 12 + 3, lw: 1.1 }); }
      metal(c, `M-10.6 ${y - 3.6}L-10.6 ${y - 8}C-4 ${y - 11.4} 6 ${y - 11.4} 12 ${y - 7.6}L11.8 ${y - 3}C6 ${y - 6.8} -4 ${y - 7.4} -10.6 ${y - 3.6}z`, '#2c2634', { y0: y - 12, y1: y - 3, lw: 1.3 }); line(c, `M-10 ${y - 4.6}C-4 ${y - 8.2} 6 ${y - 7.8} 11.6 ${y - 4}`, '#ffd24a', 1.1); star(c, 1, y - 8.4, 3.8, '#ffffff'); } }
};

const NM = ['ANA', 'RUI', 'LIA', 'IVO', 'EVA', 'NOÁ', 'CLÉO', 'TOM', 'BIA', 'GIL', 'ISA', 'LEO', 'MEL', 'JÔ'];
export const CAPES7 = {
  // Manto dos Nomes: a lista inteira, que agora protege quem a apagou
  14: (c, f, w, bob) => { halo(c, -14, -14, 54, '#ffe9a8', 0.5);
    mantle(c, f, w * 1.35, bob, { cols: ['#fffaf0', '#f4e6c8', '#ffe2a0', '#ffc24d'], rim: '#ffffff', trim: '#c8861a', len: 18, in: (a, b) => { c.save(); c.translate(-4, -26); c.rotate(0.52); for (let i = 0; i < 9; i++) { const y = i * 4.1, g = 0.5 + 0.5 * sin(f * TAU + i * 0.9), x = -6 - i * 1.1; line(c, `M${n(x - 12)} ${n(y)}L${n(x + 13)} ${n(y)}`, al('#8a5a1a', 0.22 + g * 0.2), 0.8); c.font = '700 3.9px "Barlow Semi Condensed",sans-serif'; c.fillStyle = g > 0.6 ? '#b8303a' : '#5a3a14'; c.fillText(NM[i], x - 9, y - 0.6); c.fillText(NM[(i + 6) % 14], x + 2, y - 0.6); } c.restore(); } });
    for (let i = 0; i < 12; i++) { const k = (f + i * 0.29) % 1, x = -46 + i * 3.6 - k * 16 - w * 1.4, y = -2 - k * 26 + sin(i * 3) * 4; c.save(); c.globalAlpha = sin(k * PI); c.translate(x, y); c.rotate(i + k * 5); flat(c, 'M-3.4 -2L3 -2.6L3.4 1.8L-3 2.4z', i % 3 ? '#fff6e4' : '#ffd24a', 0.9); line(c, 'M-2 -0.4L1.8 -0.8M-1.8 0.9L1 0.6', '#8a5a1a', 0.6); c.restore(); }
    c.save(); c.translate(0, bob); metal(c, 'M-7 -28C-13 -32 -18 -41 -17.4 -50C-12.4 -43 -7 -39 -2 -37L10 -37C13 -39 16 -43 17 -48C18.6 -40 14 -31 8 -28z', '#fff6e4', { y0: -50, y1: -28 }); line(c, 'M-16.6 -48C-12.4 -42 -7 -38 -2 -36L10 -36C13 -38 15.6 -42 16.4 -46', '#c8861a', 1.7); medal(c, -11, -31.5, 2.8, 5, 1); medal(c, 9.6, -30.4, 2.8, 4, 1); c.restore(); }
};

export const SKINS7 = { riscada: { n: 'Rank riscado', c: '#fff6e4', e: '#ff3a48', h: '#17141c', gd: '#ffd24a', gm: '#ffe08a', au: 'luz', gf: (c, t) => { c.save(); c.rotate(t * 0.35); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); c.translate(12.5, 0); c.rotate(PI / 2); word(c, LET[i], 0, 0, 6.6, RK[i]); c.restore(); } c.restore(); metal(c, 'M-7.8 0a7.8 7.8 0 1 0 15.6 0a7.8 7.8 0 1 0 -15.6 0z', '#ffd24a', { y0: -8, y1: 8, lw: 1.5 }); flat(c, 'M-5.4 0a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0 -10.8 0z', '#17141c', 0.9); line(c, 'M-3.8 3.6L3.8 -3.6', '#ff3a48', 2.4); } } };

export const AURAS7 = {
  relogio: { n: 'Relógio dos ranks',
    g: (c, t) => { halo(c, 0, 0, 50, '#ffe08a', 0.75); c.save(); c.scale(1, 0.36); c.fillStyle = al('#14101a', 0.78); c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); for (const [r, w, k] of [[42, 3, '#ffd24a'], [30, 1.4, '#fff6e4']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.save(); c.rotate(t * 0.22); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); c.translate(36, 0); c.rotate(PI / 2); c.scale(1, 1.25); word(c, LET[i], 0, 0, 12, RK[i]); c.restore(); } for (let i = 0; i < 24; i++) { c.save(); c.rotate(i * TAU / 24 + 0.13); c.fillStyle = '#ffd24a'; c.fillRect(26, -0.6, 3.4, 1.2); c.restore(); } c.restore(); c.save(); c.rotate(-t * 1.3); flat(c, 'M-6 -2L27 -0.6L27 0.6L-6 2z', '#ff3a48', 1.1); c.restore(); c.save(); c.rotate(t * 0.4); flat(c, 'M-5 -2.4L19 0L-5 2.4z', '#ffffff', 1.1); c.restore(); c.restore(); },
    v: (c, t) => { for (let i = 0; i < 8; i++) { const k = (t * 0.26 + i / 8) % 1, q = i * 2.4 + t * 0.5, r = 33 - k * 8, a = sin(k * PI); if (sin(q) > -0.2) word(c, LET[i], cos(q) * r, 4 + sin(q) * 9 - k * 58, 8.4, RK[i], a); } for (let i = 0; i < 6; i++) { const k = (t * 0.4 + i * 0.31) % 1; star(c, cos(i * 2.3) * 34, 6 - k * 64, 2.8 * sin(k * PI) + 0.1, i % 2 ? '#ffffff' : '#ffd24a', sin(k * PI)); } } }
};

// ================= A AURA QUE CRESCE =================
// Do nível 300 ao 400, em cinco degraus: brilho no chão, anel, lascas de luz, véu, e no 400 o disco inteiro às costas.
export const riseOf = l => l > 300 ? min(5, 1 + Math.floor((l - 300) / 25)) : 0;
const HUE = ['#bfe8ff', '#bfe8ff', '#c9b0ff', '#ffb0c8', '#ffd98a', '#fff0b8'];
// de trás do corpo
export function riseBack(c, l, t, light) { const k = riseOf(l); if (!k) return; const h = HUE[k], b = 0.75 + 0.25 * sin(t * 2.4); halo(c, 0, 0, 24 + k * 5, h, (light ? 0.3 : 0.4) * b);
  if (k > 1) { c.save(); c.scale(1, 0.36); c.rotate(t * 0.6); c.strokeStyle = al(h, 0.75); c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 22 + k * 1.6, i * TAU / 3, i * TAU / 3 + 1.35); c.stroke(); } if (k > 3) { c.rotate(-t * 1.3); c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 29 + k * 1.6, i * TAU / 4, i * TAU / 4 + 0.8); c.stroke(); } } c.restore(); }
  if (k > 3) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 4, 0, -72); g.addColorStop(0, al(h, 0.34 * b)); g.addColorStop(0.5, al(h, 0.14)); g.addColorStop(1, al(h, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(-19, 4); c.quadraticCurveTo(-24, -34, -13 + sin(t * 1.4) * 3, -72); c.lineTo(13 + sin(t * 1.7) * 3, -72); c.quadraticCurveTo(24, -34, 19, 4); c.fill(); c.restore(); }
  if (k > 4) { c.save(); c.translate(0, -34); c.rotate(t * 0.18); for (let i = 0; i < 16; i++) { c.save(); c.rotate(i * TAU / 16); c.fillStyle = al(i % 2 ? '#ffffff' : '#ffd24a', 0.8); c.beginPath(); c.moveTo(24, -1.3); c.lineTo(i % 2 ? 29 : 35 + sin(t * 3 + i) * 1.6, 0); c.lineTo(24, 1.3); c.fill(); c.restore(); } c.strokeStyle = al('#ffe9a8', 0.85); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.stroke(); c.restore(); }
}
// na frente do corpo: lascas que sobem e giram
export function riseFront(c, l, t) { const k = riseOf(l); if (!k) return; const h = HUE[k];
  for (let i = 0; i < 2 + k * 2; i++) { const u = (t * (0.32 + (i % 3) * 0.08) + i * 0.37) % 1, q = i * 2.4; star(c, cos(q) * (15 + (i % 4) * 5), 5 + sin(q) * 5 - u * (34 + k * 7), (1.5 + k * 0.3) * sin(u * PI) + 0.1, i % 3 ? h : '#ffffff', sin(u * PI)); }
  if (k > 2) for (let i = 0; i < k; i++) { const q = t * 1.1 + i * TAU / k; if (sin(q) < -0.1) continue; c.save(); c.translate(cos(q) * 27, -20 + sin(q) * 8 + sin(t * 2 + i) * 3); c.rotate(cos(q) * 0.4); flat(c, 'M0 -6L2.4 0L0 6L-2.4 0z', i % 2 ? '#ffffff' : h, 1); c.restore(); } }

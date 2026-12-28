// O que se vê das lutas do mundo novo: a saída da mina, o teto caindo, o poder sendo arrancado, a fúria e o saque que cai.
import * as D from './data.js';
import * as N from './neo.js';
import * as S from './sprites.js';
import { W, H } from './engine.js';
import { sfx, buzz } from './audio.js';
import { flat, metal, line, halo } from './gear.js';
import { MARKS, mitt } from './neoforge.js';
import { POWER } from './power.js';

const { sin, cos, min, max, PI, hypot, floor, abs } = Math, TAU = PI * 2, rnd = (a, b) => a + Math.random() * (b - a), cl = v => max(0, min(1, v)), n = v => +v.toFixed(1), out3 = k => 1 - (1 - k) ** 3;
const at = (c, x, y, r, fn, s = 1) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); fn(c); c.restore(); };
const lum = (c, x, y, r, col, a = 1) => { c.globalAlpha = a; c.drawImage(S.glow(col, 0.9), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
const elOf = b => N.ELEM[N.elemOf(b)] || N.ELEM.alma;

// ---------- a mina ----------
const MINA = r => r.kind === 'mina';
// boca do elevador no chão
export function ground(c, V, r) {
  const o = r.obj; if (o?.k !== 22) return; const t = V.t, P = r.players.find(p => p.id === V.me) || r.players[0], hurry = (r.q?.t ?? 99) < 16, col = hurry ? '#ff5a3a' : '#ffd86a', k = 0.5 + 0.5 * sin(t * (hurry ? 9 : 4));
  if (hurry || (r.q?.lv || 0) > 1) { const dx = o.x - P.x, dy = o.y - P.y, d = hypot(dx, dy) || 1, a = Math.atan2(dy, dx); for (let i = 0; i < d / 40 - 1; i++) { const s = (i * 40 + t * 90) % d; at(c, P.x + dx / d * s, P.y + dy / d * s, a, () => { c.globalAlpha = 0.25 + 0.6 * sin(s / d * PI); flat(c, 'M8 0L-5 -7L-1 0L-5 7z', col, 0); }); } c.globalAlpha = 1; }
  c.save(); c.translate(o.x, o.y); c.scale(1, 0.74); lum(c, 0, 0, o.r * 2.1, col, 0.55 + 0.25 * k); c.fillStyle = S.alpha(col, 0.13); c.beginPath(); c.arc(0, 0, o.r, 0, TAU); c.fill(); if (o.p > 0) { c.fillStyle = S.alpha(col, 0.34); c.beginPath(); c.arc(0, 0, o.r * o.p, 0, TAU); c.fill(); }
  c.setLineDash([16, 10]); c.lineDashOffset = -t * 30; for (const [w, q] of [[7, 'rgba(10,8,4,.6)'], [3, col]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(0, 0, o.r, 0, TAU); c.stroke(); } c.setLineDash([]); if (o.p > 0) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, o.r, -PI / 2, -PI / 2 + TAU * o.p); c.stroke(); } c.restore();
}
export const things = r => r.wit ? r.wit.map(w => [w.y, 6, { ...w, wit: 1 }]) : r.obj?.k === 22 ? [[r.obj.y - 26, 6, { ...r.obj, lift: 1 }]] : [];
// a gaiola do elevador, com roda e corrente
export function stand(c, V, o, r) {
  if (o.wit) { const P = r.players[0], sp = S.sprite(o.b, Math.floor(V.t * 2 + o.x) % 8, S.shVar(1, 0), 1.6); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(o.x, o.y, 24, 7, 0, 0, TAU); c.fill(); S.blit(c, sp, o.x, o.y, P.x < o.x ? -1 : 1, 1, 1); return true; } // as sombras só olham
  if (!o.lift) return false; const t = V.t, sp = o.p > 0 ? 5 : 0.6, y = o.y - 26; at(c, o.x, y, 0, () => {
    lum(c, 0, -36, 74, '#ffcf6a', 0.8); for (const d of [1, -1]) { c.save(); c.scale(d, 1); metal(c, 'M22 4L25 -92L32 -92L31 4z', '#7a5230', { v: 1, x0: 22, x1: 32, lw: 1.8 }); metal(c, 'M23 -8L1 -46L1 -53L25 -18z', '#5f3f24', { y0: -50, y1: -8, lw: 1.4 }); c.restore(); }
    metal(c, 'M-38 -90L38 -90L36 -80L-36 -80z', '#8a5f38', { y0: -90, y1: -80, lw: 1.8 }); at(c, 0, -94, t * sp, () => { metal(c, 'M-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0z', '#a8b0b8', { y0: -15, y1: 15, lw: 1.8 }); flat(c, 'M-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z', '#2a2016', 1.2); for (let i = 0; i < 3; i++) at(c, 0, 0, i * PI / 3, () => line(c, 'M-12 0L12 0', '#a8b0b8', 3)); flat(c, 'M-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z', '#e0b050', 1.2); });
    line(c, 'M-15 -92L-15 -58M15 -92L15 -58', '#c8ccd2', 2); const up = -o.p * 14; at(c, 0, up, 0, () => { flat(c, 'M-20 2L-20 -58L20 -58L20 2z', '#1a120a', 1.8); lum(c, 0, -30, 34, '#ffd86a', 0.9); for (const x of [-13, -6.5, 0, 6.5, 13]) line(c, `M${x} -56L${x} 0`, '#8a94a0', 1.8); metal(c, 'M-23 -61L23 -61L23 -54L-23 -54z', '#c89a4a', { y0: -61, y1: -54, lw: 1.5 }); metal(c, 'M-24 -2L24 -2L24 5L-24 5z', '#c89a4a', { y0: -2, y1: 5, lw: 1.5 }); });
    const u = sin(t * 5) * 3; at(c, 0, -126 + u, 0, () => { flat(c, 'M0 -13L14 2L6 2L6 12L-6 12L-6 2L-14 2z', (r.q?.t ?? 99) < 16 ? '#ff5a3a' : '#ffd86a', 2); });
  }); return true;
}
// poeira, pedrisco e o escuro fechando quando o teto não aguenta mais
export function sky(c, V, r, dt) {
  if (!MINA(r) || r.state !== 'fight') return; const q = r.q, lv = q.lv || 0, end = q.t <= 0, hot = q.t < 14; if (Math.random() < (0.12 + lv * 0.16 + (end ? 0.6 : 0))) V.p({ k: 'shard', x: V.cam.x + rnd(-200, 200), y: V.cam.y - 300, vy: 330, vx: rnd(-20, 20), g: 500, c: ['#6a5230', '#8a6a3c', '#4a3820'][floor(rnd(0, 3))], l: 1.1, s: rnd(2, 4.6 + lv) });
  if (hot && (V.mq = (V.mq || 0) - dt) <= 0) { V.mq = end ? 0.5 : 1.3; V.shake(end ? 7 : 3.4); sfx('deep', V.cam.x, V.cam.y, end ? 0.8 : 0.45); } if (hot) { c.globalAlpha = (end ? 0.34 : 0.14) * (0.6 + 0.4 * sin(V.t * 7)); c.fillStyle = '#ff3a1a'; c.fillRect(V.vb[0], V.vb[1], V.vb[2] - V.vb[0], V.vb[3] - V.vb[1]); c.globalAlpha = 1; }
}

// ---------- zonas ----------
export function zone(c, V, z) {
  if (z.st === 'skyrock') { // pedra que se solta do teto
    const k = z.tel ? min(1, z.t / z.tel) : 1; if (k < 1) { c.save(); c.translate(z.x, z.y); c.scale(1, 0.62); c.fillStyle = S.alpha('#ff3a22', 0.18); c.beginPath(); c.arc(0, 0, z.r, 0, TAU); c.fill(); c.fillStyle = `rgba(0,0,0,${n(0.2 + 0.36 * k)})`; c.beginPath(); c.arc(0, 0, z.r * (0.3 + 0.62 * k), 0, TAU); c.fill(); c.strokeStyle = '#ff5238'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, z.r, 0, TAU); c.stroke(); c.restore(); const h = (1 - k) ** 1.6 * 330; if (h < 300) at(c, z.x, z.y - h - 16, z.x + V.t * 2.6, () => { metal(c, 'M-22 6L-18 -14L-4 -23L15 -17L23 0L14 18L-8 21z', '#7a6040', { y0: -22, y1: 20, lw: 2 }); line(c, 'M-12 -10L-2 0L-6 12M-2 0L12 -4', '#3e2f1c', 1.8); }, z.r / 40); }
    else if (!z.bm) { z.bm = 1; V.smoke(z.x, z.y, '#6a563a', 5, { s: 10 }); V.burst(z.x, z.y - 6, '#a88a5a', 8, 230, { k: 'shard', g: 420, s: 4 }); V.ring(z.x, z.y, z.r * 1.1, '#e0c890', 0.3, 6); if (V.crack) V.crack(z.x, z.y, z.r * 0.7, '#3a2c18'); V.shake(2.4); sfx('si:rock:1', z.x, z.y, 0.6); } return true;
  }
  if (z.st === 'fury') { const k = z.tel ? min(1, z.t / z.tel) : 1; if (k < 1) lum(c, z.x, z.y - 14, z.r * (1.4 - k), z.col || '#ff5a8a', k); else if (!z.bm) { z.bm = 1; V.p({ k: 'pillar', x: z.x, y: z.y, s: 110, c: '#ffffff', l: 0.6 }); for (const [m, w, a] of [[1, 16, 0.6], [0.7, 9, 0.45], [1.5, 5, 0.9]]) V.ring(z.x, z.y - 8, z.r * m, m === 0.7 ? '#ffffff' : z.col || '#ff5a8a', a, w); if (V.crack) V.crack(z.x, z.y, z.r * 0.9, z.col || '#ff5a8a'); } return true; }
  return false;
}

// ---------- partículas próprias ----------
const DRAW = {
  // o poder saindo do corpo: três rasgos, o núcleo aparece, hesita e é puxado para dentro do caçador
  eat(c, V, p) {
    const u = p.t / p.l, P = V.run?.players.find(q => q.id === p.to) || p, col = p.c, rip = cl(p.t / 0.3), go = cl((p.t - 0.62) / 0.5), e = go * go * (3 - 2 * go), x = p.x + (P.x - p.x) * e, y = p.y - 34 + (P.y - 22 - (p.y - 34)) * e - sin(e * PI) * 70;
    if (p.t < 0.9) { const a = 1 - cl((p.t - 0.5) / 0.4); for (const i of [-1, 0, 1]) at(c, p.x + i * 17, p.y - 36, 0.42, () => { const l = 66 * out3(rip); c.globalAlpha = a; for (const [w, k] of [[9, S.INK], [6, col], [2, '#ffffff']]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(w, 0, 0, l); c.quadraticCurveTo(-w, 0, 0, -l); c.fill(); } }); }
    c.globalAlpha = 1; if (go < 1) { for (let i = 6; i > 0; i--) { const q = cl(e - i * 0.035), X = p.x + (P.x - p.x) * q, Y = p.y - 34 + (P.y - 22 - (p.y - 34)) * q - sin(q * PI) * 70; if (go > 0.02) lum(c, X, Y, 22 - i * 2, col, 0.5); } const s = 1 + 0.16 * sin(p.t * 26), R = 15 * s * (go > 0.8 ? 1 - (go - 0.8) * 3 : 1) * cl(p.t * 5); lum(c, x, y, R * 3.4, col, 1); at(c, x, y, p.t * 3, () => { flat(c, `M0 ${n(-R)}C${n(R * 0.5)} ${n(-R * 0.5)} ${n(R * 0.9)} ${n(-R * 0.6)} ${n(R)} 0C${n(R * 0.5)} ${n(R * 0.5)} ${n(R * 0.4)} ${n(R * 0.9)} 0 ${n(R)}C${n(-R * 0.5)} ${n(R * 0.5)} ${n(-R * 0.9)} ${n(R * 0.6)} ${n(-R)} 0C${n(-R * 0.5)} ${n(-R * 0.4)} ${n(-R * 0.4)} ${n(-R * 0.9)} 0 ${n(-R)}z`, col, 1.8); flat(c, `M${n(-R * 0.42)} 0a${n(R * 0.42)} ${n(R * 0.42)} 0 1 0 ${n(R * 0.84)} 0a${n(R * 0.42)} ${n(R * 0.42)} 0 1 0 ${n(-R * 0.84)} 0z`, '#ffffff', 0); }); }
    else if (!p.in) { p.in = 1; V.ring(P.x, P.y - 16, 90, col, 0.5, 11); V.ring(P.x, P.y - 16, 46, '#ffffff', 0.35, 6); V.burst(P.x, P.y - 18, col, 24, 260, { k: 'star', s: 4.6, l: 0.7 }); V.p({ k: 'pillar', x: P.x, y: P.y, s: 46, c: col, l: 0.6 }); if (p.mine) { V.word(P.x, P.y - 82, p.n, col, 22, 2.2); V.flash = 0.4; V.flashC = col; V.stop = max(V.stop, 0.12); V.punch = 0.08; buzz([20, 20, 70]); } }
  },
  // cada golpe solto por um poder mostra de quem ele era: a sombra da criatura abre por trás do caçador
  echo7(c, V, p, k) { const P = V.run?.players.find(q => q.id === p.to) || p, spr = S.sprite(p.b, floor(p.t * 12) % 8, 'w', 1), a = sin(min(1, k * 1.15) * PI); lum(c, P.x, P.y - 30, 58, p.c, a * 0.75); c.save(); c.globalAlpha = a * 0.5; c.globalCompositeOperation = 'lighter'; const s = p.sc * (0.8 + 0.35 * out3(k)); S.blit(c, spr, P.x - P.fl * 8, P.y - 6 - k * 10, P.fl, s, s, 0); c.restore(); },
  // peça no chão, girando dentro do facho
  loot(c, V, p, k) { const a = min(1, k * 6) * min(1, (1 - k) * 4), y = p.y - 26 - 14 * out3(min(1, k * 2.4)) + sin(p.t * 4) * 2; c.globalAlpha = a; lum(c, p.x, y, 26 + p.q * 5, p.c, a * 0.9); c.globalAlpha = a; if (p.q > 2) for (let i = 0; i < 8; i++) at(c, p.x, y, i * TAU / 8 + p.t * 0.9, () => flat(c, `M0 -2.6L${18 + p.q * 5 + (i % 2) * 6} 0L0 2.6z`, S.alpha(p.c, 0.5), 0)); const m = p.cv ||= S.icon7(p.key, 60, 0); c.drawImage(m, p.x - 17, y - 17, 34, 34); c.globalAlpha = 1; }
};
export function part(c, V, p, k) { if (p.k !== 'n8') return false; c.save(); DRAW[p.f](c, V, p, k); c.restore(); c.globalAlpha = 1; return true; }

// ---------- eventos ----------
export function event(V, r, e, me) {
  V.run = r; if (!r.neo) return false; const k = e[0];
  if (k === 'devour') { const [, b, x, y] = e, col = elOf(b)[1]; for (const p of r.players) if (!p.gone) V.p({ k: 'n8', f: 'eat', x, y, to: p.id, c: col, l: 1.4, n: POWER[b].n, mine: p.id === me }); V.stop = max(V.stop, 0.22); V.shake(10); V.smoke(x, y - 30, '#14101c', 14, { s: 14, l: 1 }); V.burst(x, y - 34, col, 26, 280, { k: 'spark' }); sfx('devour'); buzz([40, 60, 40, 200, 80]); return true; }
  if (k === 'pow') { const [, id, b, x, y] = e, p = r.players.find(q => q.id === id), sc = min(1.3, 1.5 / (D.BOSSES[b].s || 2)), col = elOf(b)[1]; (V.vis[id] ||= {}).cast = 0.3; V.p({ k: 'n8', f: 'echo7', x, y, to: id, b, c: col, sc: sc * 1.5, l: 0.55 }); V.ring(x, y - 12, 44, col, 0.32, 5); if (p) { p.pwx = b; p.pwy = V.t; } sfx('pow', x, y, id === me ? 1 : 0.5); sfx('sh:' + b, x, y, id === me ? 0.8 : 0.4, 0.05); return true; }
  if (k === 'mix') { const [, id, m, x, y] = e, M = N.MIX[m], [a, b] = m.split('+').map(q => N.ELEM[q][1]); V.flash = 0.35; V.flashC = M[3]; V.stop = max(V.stop, 0.08); for (const [q, w, l] of [[70, 12, 0.5], [120, 6, 0.7]]) { V.ring(x, y - 12, q, a, l, w); V.ring(x, y - 12, q * 0.8, b, l, w * 0.6); } for (const q of [a, b]) V.burst(x, y - 16, q, 16, 260, { k: 'star', s: 4.4, l: 0.7 }); if (id === me) V.word(x, y - 84, M[0], M[3], 24, 1.6); V.shake(5); sfx('mixup', x, y); return true; }
  if (k === 'fury') { const [, id, x, y] = e, p = r.players.find(q => q.id === id), col = p?.st.rc || '#ff5a8a'; (V.vis[id] ||= {}).cast = 0.7; V.p({ k: 'sigil', x, y, s: 150, c: col, l: 1.3 }); V.punch = 0.13; V.stop = max(V.stop, 0.26); V.flash = 0.6; V.flashC = col; V.shake(13); V.smoke(x, y, '#140a14', 20, { s: 18, l: 1.2 }); for (const w of p?.st.pw || []) V.burst(x, y - 20, elOf(w.b)[1], 9, 330, { k: 'star', s: 5, l: 0.9 }); V.word(x, y - 66, 'FÚRIA', col, 28); sfx('furyup'); buzz([30, 30, 100]); return true; }
  if (k === 'deep') { V.shake(9); V.flash = 0.3; V.flashC = '#ffb03a'; const P = r.players.find(q => q.id === me) || r.players[0]; V.word(P.x, P.y - 96, `Saco ×${1 + e[1] * 0.5}`, '#ffd24a', 26, 1.8); for (let i = 0; i < 24; i++) V.p({ k: 'shard', x: V.cam.x + rnd(-200, 200), y: V.cam.y - rnd(180, 320), vy: 260, g: 420, c: '#8a6a3c', l: 1.2, s: rnd(3, 6) }); sfx('deep'); buzz(50); return true; }
  if (k === 'drop' && e[5] != null) { if (e[1] !== me) return true; const [, , key, x, y, q] = e, it = D.ITEMS[key], R = N.RAR[q], X = x + rnd(-26, 26); V.p({ k: 'n8', f: 'loot', x: X, y, key, q, c: R.c, l: 1.9 + q * 0.2 }); V.p({ k: 'beam', x: X, y, c: R.c, l: 1.5 + q * 0.2, s: 12 + q * 5 }); if (q > 0) V.word(X, y - 74, it.n, R.c, 13 + q * 1.6, 1.7 + q * 0.15); sfx('loot' + min(4, q > 4 ? 4 : q)); if (q > 2) { V.ring(X, y - 10, 60 + q * 16, R.c, 0.5, 8); V.burst(X, y - 20, R.c, 10 + q * 5, 260, { k: 'star', s: 4.5, l: 0.8 }); } if (q > 3) { V.flash = 0.5; V.flashC = R.c; V.shake(7); V.p({ k: 'pillar', x: X, y, s: 44, c: R.c, l: 0.9 }); buzz([30, 40, 90]); } return true; }
  if (k === 'chest' && MINA(r)) { const [, x, y] = e; for (let i = 0; i < 12; i++) V.p({ k: 'coin', x, y: y - 14, vx: rnd(-150, 150), vy: rnd(-280, -120), g: 520, l: rnd(0.6, 1), s: 3.4, c: '#ffc83d', to: 1 }); V.burst(x, y - 12, '#8a6a3c', 9, 210, { k: 'shard', g: 380, s: 4.6 }); V.ring(x, y - 8, 46, '#ffd86a', 0.35, 6); V.shake(2.6); sfx('veinup', x, y); return true; }
  if (k === 'fx' && e[1] === 'coin') return true;
  return false;
}
// a mão da frente durante a luta: manopla e os poderes que moram nela
export function hand(c, look, x, y, a, f) { if (look.gk) at(c, x, y, a, () => mitt(c, look.gk, 0, 0, f)); if (look.pw) for (const e of look.pw) if (e === 'fogo' || e === 'terra') MARKS[e].front(c, f, x, y); }

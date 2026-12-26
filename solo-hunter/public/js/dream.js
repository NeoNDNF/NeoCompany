// O que muda na tela quando o portal sonha: céu com olho, veias, chão que olha de volta e a moldura carmim.
import * as D from './data.js';
import * as S from './sprites.js';
import { eye, blink } from './night.js';
import { INK } from './gear.js';
const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot } = Math, out3 = k => 1 - (1 - k) ** 3;
export const RED = '#ff2f5a';
// a íris de cada região guarda um pouco da cor de lá
const iris = i => i === 8 ? '#a99aff' : S.lite(D.BIOMES[i].glow, 0.12);

// ramo de veias: cresce de (x,y) na direção a e se divide
function branch(c, R, x, y, a, len, w) {
  if (w < 0.5 || len < 5) return; let X = x, Y = y; const n = 4; c.lineWidth = w; c.beginPath(); c.moveTo(X, Y); for (let i = 0; i < n; i++) { a += (R() - 0.5) * 0.75; X += cos(a) * len / n; Y += sin(a) * len / n; c.lineTo(X, Y); } c.stroke();
  branch(c, R, X, Y, a + 0.3 + R() * 0.4, len * 0.72, w * 0.66); branch(c, R, X, Y, a - 0.3 - R() * 0.4, len * 0.66, w * 0.6);
}
export function veins(c, list, seed, col, glow = 0.35) { for (const [k, cc] of [[3.2, S.alpha(RED, glow)], [1, col]]) { const R = S.rng(seed); c.strokeStyle = cc; c.lineCap = c.lineJoin = 'round'; for (const [x, y, a, l, w] of list) { c.save(); c.translate(x, y); if (k > 1) { c.globalAlpha *= 0.5; } branch(c, R, 0, 0, a, l, w * k); c.restore(); } } }

function sil(c, boss, x, y, q, col, red = 1) {
  const sp = S.sprite(boss, 1, '', q > 2 ? 4 : q > 1 ? 2 : 1), v = S.silhouette(sp, col, 'nm' + boss + sp.s), s = q / sp.s; S.blit(c, { ...sp, cv: v }, x, y, -1, s, s);
  const [X, U, V] = sp.b || [S.BW, S.BU, S.BD]; if (red) for (const [ex, ey, z] of sp.eyes || []) { const px = x - (ex / v.width * X * 2 - X) * q, py = y + (ey / v.height * (U + V) - U) * q, r = max(1.3, z / v.width * X * 2 * q * 1.7); c.drawImage(S.glow(RED, 1), px - r * 5, py - r * 5, r * 10, r * 10); c.fillStyle = '#ffe0e4'; c.beginPath(); c.ellipse(px, py, r, r * 0.62, 0.2, 0, TAU); c.fill(); }
}
// A mesma paisagem do portal, dormindo: o sol vira um olho e o chefe vira um vulto.
export function nightLand(c, w, h, i, t, boss) {
  c.save(); S.landscape(c, w, h, i, t, null); const M = (op, a) => { c.globalCompositeOperation = op; const g = c.createLinearGradient(0, 0, 0, h); a.forEach((k, n) => g.addColorStop(n / (a.length - 1), k)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; };
  if (i === 8) M('multiply', ['#5a1838', '#a8324e', '#6a1430']); else M('multiply', ['#4a1238', '#a82a48', '#5a1028']); M('screen', ['#1a0212', '#38061a', '#180208']);
  const x = w * 0.68, y = h * 0.32, r = h * 0.25, q = h / 150; c.drawImage(S.glow(RED, 0.75), x - r * 3.4, y - r * 3, r * 6.8, r * 6);
  c.save(); c.globalAlpha = 0.85; veins(c, Array.from({ length: 9 }, (_, k) => { const a = k * TAU / 9 + 0.2; return [x + cos(a) * r * 1.35, y + sin(a) * r * 0.9, a, r * 0.8, 2.3 * q]; }), 31 + i, '#1a020c', 0.5); c.restore();
  eye(c, x, y, r, iris(i), { open: blink(t * 0.8), lx: sin(t * 0.5) * 0.8 - 0.15, ly: cos(t * 0.37) * 0.5, slit: 0.24, lid: '#25040f', sc: '#ffe3d6', h: 0.66 });
  c.fillStyle = '#12020a'; for (let k = -4; k < 5; k++) { const a = -Math.PI / 2 + k * 0.27, a2 = Math.PI / 2 - k * 0.27; for (const [b, d, s] of [[a, r * 0.92, -1], [a2, r * 0.86, 1]]) { const bx = x + cos(b) * r * 1.5, by = y + sin(b) * d; c.beginPath(); c.moveTo(bx - r * 0.09, by); c.lineTo(bx + cos(b) * r * 0.42, by + s * r * (0.42 - abs(k) * 0.045)); c.lineTo(bx + r * 0.09, by); c.fill(); } }
  if (boss) { const b = h / 118, Y = h * 0.97; c.drawImage(S.glow(RED, 0.55), x - h * 0.7, Y - h * 0.75, h * 1.4, h * 0.9); sil(c, boss, x, Y, b, '#0d0207'); }
  for (let k = 0; k < 4; k++) { const W = w * 0.8, X = (k * w * 0.37 + t * (5 + k * 2)) % (w + W) - W * 0.6, g = c.createRadialGradient(0, 0, 0, 0, 0, 1); c.save(); c.translate(X, h * (0.9 + (k % 2) * 0.07)); c.scale(W * 0.5, h * 0.17); g.addColorStop(0, 'rgba(90,8,34,.75)'); g.addColorStop(1, 'rgba(60,4,24,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
  c.globalCompositeOperation = 'lighter'; embers(c, w, h, t, 22, q); c.restore();
}
function embers(c, w, h, t, n, q = 1) { for (let i = 0; i < n; i++) { const k = (t * (0.07 + (i % 5) * 0.018) + i * 0.618) % 1, x = ((i * 0.381) % 1) * w + sin(t * 1.3 + i * 2) * 9 * q, y = h * (1.04 - k * 1.1), r = (1 + i % 3 * 0.7) * max(0.8, q * 0.8); c.globalAlpha = sin(k * Math.PI) * 0.95; c.fillStyle = i % 4 ? '#ff3a5a' : '#ffb08a'; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.fillRect(-r, -r * 0.6, r * 2, r * 1.2); c.restore(); } c.globalAlpha = 1; }

// ---------- telas ----------
export const paintDream = {
  // fundo da folha: veias que descem dos cantos
  nmbg: (c, w, h) => { c.globalAlpha = 0.5; const L = Math.min(150, w * 0.36), s = []; for (const X of [0, w]) for (let y = 0; y < h; y += 150) s.push([X, y + (X ? 60 : 0), X ? Math.PI - 0.25 : 0.25, L * (y % 300 ? 0.55 : 0.9), 2.4]); veins(c, s, 77, '#8a1838', 0.16); c.globalAlpha = 1; },
  nmember: (c, w, h, a, t) => { c.globalCompositeOperation = 'lighter'; embers(c, w, h, t, 16, 1.2); c.globalCompositeOperation = 'source-over'; },
  // olho solto: a = cor ou bioma, b = 0 fechado / 1 aberto
  nmeye: (c, w, h, a, t, b, s) => { const r = min(w / 3.4, h / 2.3); eye(c, w / 2, h / 2, r, a[0] === '#' ? a : iris(+a || 0), { open: b === '0' ? 0.05 : blink(t, +s || 0), lx: sin(t * 0.9 + (+s || 0)) * 0.9, lid: b === '0' ? '#33202a' : '#5a1028', glow: 0, sc: '#ffeee4' }); },
  nland: (c, w, h, a, t, b) => nightLand(c, w, h, +a, t, b || null)
};
let made = 0;
// Moldura do Pesadelo: os mesmos encaixes do jogo em carne e carmim, só dentro de .nmare
export function frames({ panel, slab, button }) {
  if (made++) return; const v = { 'f-panel': panel('#3a0c22', '#14050d', '#7a1c3c', '#ff4a6a'), 'f-deep': panel('#25081a', '#10040b', '#5a1630', '#a8344e'), 'f-slab': slab('#2c0a1a', '#7a2440'), 'f-slab2': slab('#4a1028', '#a83a58'), 'f-on': slab('#7a0f2c', '#ff5a78'), 'f-red': panel('#5a0e22', '#1c050c', '#a82a48', '#ff5a78'), 'b-dark': button('#5a1a34', '#22081a', '#c0587a'), 'b-red': button('#ff3a5e', '#7a0c28', '#ffb0b8'), 'b-mint': button('#ff8aa0', '#8a1838', '#ffe0e4') };
  const e = document.createElement('style'); e.textContent = `.nmare{${Object.entries(v).map(([k, q]) => `--${k}:${q}`).join(';')};--dim:#c99aa8}`; document.head.append(e);
}
// A pálpebra: fecha sobre a tela, troca o mundo por baixo e abre.
export function lids(host, swap, on = true) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return swap(); const e = document.createElement('div'); e.className = 'lids' + (on ? '' : ' off'); e.innerHTML = '<i></i><i></i>'; host.append(e); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('in')));
  setTimeout(() => { swap(); requestAnimationFrame(() => e.classList.remove('in')); setTimeout(() => e.remove(), 330); }, 210);
}

// ---------- luta ----------
export function nightFloor(c, W, H, r) {
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = r.biome === 8 ? '#7a3450' : '#a8687e'; c.fillRect(-90, -90, W + 180, H + 180); c.beginPath(); c.roundRect(12, 26, W - 24, H - 38, 34); c.clip(); c.globalCompositeOperation = 'source-over';
  for (const [x, y, s] of [[90, 200, 210], [620, 520, 240], [180, 800, 220], [560, 120, 180]]) { c.globalAlpha = 0.3; c.drawImage(S.glow('#c8103a', 0.8), x - s, y - s * 0.7, s * 2, s * 1.4); } c.globalAlpha = 0.6;
  const cx = W / 2, cy = H * 0.36, L = Array.from({ length: 13 }, (_, k) => { const a = k * TAU / 13 + 0.1; return [cx + cos(a) * 84, cy + sin(a) * 52, a, 165 + (k % 3) * 45, 6.5]; }); for (const [x, y, a] of [[20, 300, 0.2], [W - 20, 420, 3], [30, 760, -0.3], [W - 30, 800, 3.4], [200, H - 30, -1.4], [540, H - 30, -1.8]]) L.push([x, y, a, 150, 5]); veins(c, L, 9 + r.biome, '#3a0414', 0.42); c.restore();
}
// O olho do centro acompanha quem está mais perto e se irrita com o chefe.
export function centerEye(c, W, H, r, P, t) {
  const x = W / 2, y = H * 0.36, dx = P.x - x, dy = P.y - y, d = hypot(dx, dy) || 1, k = min(1, d / 120), open = min(1, max(0, r.t - 0.6) * 1.4) * blink(t * 0.7); c.save(); c.globalAlpha = 0.8; c.translate(x, y); c.scale(1, 0.72); eye(c, 0, 0, 56, r.boss ? RED : iris(min(13, r.biome)), { open: max(0.05, open), lx: dx / d * k, ly: dy / d * k, slit: r.boss ? 0.14 : 0.26, lid: '#24040f', sc: r.boss ? '#ffc4b8' : '#e8c8bc', glow: 0.7 }); c.restore();
}
// Zona do olho: a pálpebra se rasga no chão, encara o alvo e explode.
export function eyeZone(c, z, v, P) {
  const k = min(1, z.t / z.tel), post = z.t - z.tel; c.save();
  if (post < 0) {
    c.fillStyle = S.alpha('#ff1a44', 0.2); c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill(); c.fillStyle = S.alpha('#ff1a44', 0.3); c.beginPath(); c.arc(z.x, z.y, z.r * k, 0, TAU); c.fill(); c.strokeStyle = '#ff3a5e'; c.lineWidth = 2.6; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.stroke();
    const dx = P.x - z.x, dy = P.y - z.y, d = hypot(dx, dy) || 1, q = min(1, d / 50), o = out3(min(1, k * 1.9)), j = k > 0.75 ? sin(v.t * 70) * 1.6 : 0; eye(c, z.x + j, z.y, z.r * 0.6, RED, { open: max(0.05, o), lx: dx / d * q, ly: dy / d * q, slit: 0.34 - 0.24 * k, lid: '#1c030c', sc: S.mix('#ffe8dc', '#ff8a8a', k * 0.8) });
    if (Math.random() < 0.25) v.p({ x: z.x + (Math.random() - 0.5) * z.r, y: z.y, vy: -50, c: '#ff5a78', l: 0.5, s: 2.4 });
  } else if (!z.bm) { z.bm = 1; v.p({ k: 'pillar', x: z.x, y: z.y, s: z.r, c: RED, l: 0.5 }); v.ring(z.x, z.y, z.r, '#ff8aa0', 0.35, 8); v.burst(z.x, z.y - 8, '#ff3a5e', 10, 260, { k: 'spark', l: 0.5 }); v.burst(z.x, z.y - 8, '#1c030c', 6, 200, { k: 'shard', g: 460, s: 5 }); v.crack(z.x, z.y, z.r * 0.7, RED); v.shake(3); return void c.restore(), true; }
  c.restore(); return false;
}

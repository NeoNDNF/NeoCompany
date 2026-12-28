// Cenas ilustradas dos menus: tela de título, acampamento e palco do grupo.
import * as S from './sprites.js';
import { tear } from './throne.js';
import * as D from './data.js';
import { nightLand } from './dream.js';
import { AURAS, AU, WS, skinWeapon } from './style.js';
import { riseBack, riseFront } from './laststyle.js';
const TAU = Math.PI * 2, { sin, cos, min, max } = Math;

function portal(c, x, y, r, t, col = '#62f0c4', core = '#eafff6') {
  c.drawImage(S.glow(col, 0.9), x - r * 2.5, y - r * 2.5, r * 5, r * 5);
  c.save(); c.translate(x, y); c.scale(0.86, 1);
  c.fillStyle = '#071013'; c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fill();
  const g = c.createRadialGradient(0, 0, r * 0.05, 0, 0, r); g.addColorStop(0, core); g.addColorStop(0.22, S.lite(col, 0.35)); g.addColorStop(0.62, S.mix(col, '#0b3b3a', 0.55)); g.addColorStop(1, '#082022'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.95, 0, TAU); c.fill();
  c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const q = 0.2 + i * 0.075, a = t * (0.9 - i * 0.055) + i * 1.9; c.strokeStyle = S.alpha(i % 3 ? S.lite(col, 0.25) : '#ffffff', 0.25 + 0.3 * (1 - i / 11)); c.lineWidth = r * (0.055 - i * 0.003); c.beginPath(); c.ellipse(0, 0, r * q, r * q * 0.94, i * 0.4, a, a + 2 + sin(i) * 0.6); c.stroke(); }
  // anel de pedra rúnica
  const n = 14; for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.1, b = TAU / n * 0.9, R1 = r * 0.96, R2 = r * (1.17 + (i % 3 === 0 ? 0.07 : 0)); const pt = (A, R) => `${(cos(A) * R).toFixed(1)} ${(sin(A) * R).toFixed(1)}`; S.S(c, `M${pt(a, R1)}L${pt(a + 0.02, R2)}L${pt(a + b - 0.02, R2)}L${pt(a + b, R1)}z`, S.mix('#33464c', '#1c2a30', (i % 4) / 4), { ox: -r * 0.02, oy: -r * 0.02, lw: max(1.5, r * 0.014) }); const m = a + b / 2, k = 0.45 + 0.55 * sin(t * 1.6 + i * 1.3); c.save(); c.translate(cos(m) * r * 1.07, sin(m) * r * 1.07); c.rotate(m); c.strokeStyle = S.alpha(col, 0.35 + 0.6 * max(0, k)); c.lineWidth = r * 0.018; c.beginPath(); c.moveTo(-r * 0.035, -r * 0.05); c.lineTo(r * 0.03, 0); c.lineTo(-r * 0.03, r * 0.05); if (i % 2) { c.moveTo(-r * 0.04, 0); c.lineTo(r * 0.04, 0); } c.stroke(); c.restore(); }
  c.restore();
}
const M = Array.from({ length: 46 }, (_, i) => [Math.random(), Math.random(), 0.3 + Math.random() * 0.7, i]);
function motes(c, w, h, t, col) { for (const [x, y, s, i] of M) { const X = (x * w + sin(t * 0.5 + i) * 16), Y = ((y * h - t * 14 * s) % h + h) % h; c.globalAlpha = 0.2 + 0.6 * Math.abs(sin(t * 0.8 + i)); c.fillStyle = col; c.beginPath(); c.arc(X, Y, 0.8 + s * 1.7, 0, TAU); c.fill(); } c.globalAlpha = 1; }
function ridge(c, w, h, y, amp, seed, col, step = 26) { const R = S.rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(0, y); for (let x = 0; x <= w + step; x += step) c.lineTo(x, y - amp * R() * (0.35 + 0.65 * Math.abs(x / w - 0.5) * 2)); c.lineTo(w, h); c.fill(); }

// caçador de costas, em silhueta com luz do portal
function backHunter(c, t) {
  const w = sin(t * 1.5) * 4, v = sin(t * 1.5 + 1) * 5, body = '#0b171b';
  const cape = `M-24 -128C-46 -96 -56 -44 ${-66 + w} 0L${-48 + w} -9L${-38 + w} 5L${-22 + v} -7L${-8 + v} 6L${8 + v} -8L${24 + v} 5L${40 + w} -8L${62 + v} 2C52 -46 44 -98 24 -128z`;
  c.fillStyle = '#071013'; c.fillRect(-24, -26, 17, 32); c.fillRect(8, -26, 17, 32);
  c.save(); c.translate(38, -66); c.rotate(1.12); S.drawWeapon(c, 'vazio', 0, t); c.restore();
  c.fillStyle = body; const p = new Path2D(cape); c.fill(p); c.save(); c.clip(p); c.fillStyle = '#122a2e'; for (const x of [-34, -10, 16, 38]) { c.beginPath(); c.moveTo(x * 0.45, -124); c.quadraticCurveTo(x, -60, x * 1.25 + w, 8); c.lineTo(x * 1.25 + 7 + w, 8); c.quadraticCurveTo(x + 5, -60, x * 0.45 + 3, -124); c.fill(); } c.restore();
  c.strokeStyle = '#8ffbdc'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-24, -128); c.bezierCurveTo(-46, -96, -56, -44, -66 + w, 0); c.moveTo(24, -128); c.bezierCurveTo(44, -98, 52, -46, 62 + v, 2); c.stroke();
  const hood = new Path2D('M-25 -122C-34 -160 -18 -184 2 -186C22 -184 34 -158 25 -122C12 -112 -12 -112 -25 -122z'); c.fillStyle = body; c.fill(hood); c.stroke(hood); c.fillStyle = '#122a2e'; c.beginPath(); c.moveTo(2, -186); c.quadraticCurveTo(12, -150, 4, -116); c.quadraticCurveTo(-2, -150, 2, -186); c.fill();
  c.strokeStyle = '#ff5238'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -124); c.bezierCurveTo(-46, -126, -70, -112 + w, -92, -122 + v * 2); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -121); c.bezierCurveTo(-42, -114, -60, -98 + v, -78, -100 + w * 2); c.stroke();
}

export function title(c, w, h, t, land) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1418'); g.addColorStop(0.45, '#12343a'); g.addColorStop(0.75, '#1a5450'); g.addColorStop(1, '#0a1518'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const cx = land ? w * 0.7 : w / 2, cy = h * (land ? 0.42 : 0.47), r = land ? h * 0.33 : min(w * 0.36, h * 0.2), gy = h * (land ? 0.8 : 0.74); const R = S.rng(77); c.fillStyle = '#cfeee4'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.15 + 0.5 * Math.abs(sin(t * 0.7 + i * 2)); const s = R() * 1.5 + 0.4; c.fillRect(R() * w, R() * h * 0.5, s, s); } c.globalAlpha = 1;
  ridge(c, w, h, h * 0.62, h * 0.24, 11, '#154147', 30); ridge(c, w, h, h * 0.68, h * 0.2, 23, '#103237', 40);
  portal(c, cx, cy, r, t);
  // raios de luz no chão
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.24; const lg = c.createLinearGradient(0, gy, 0, h); lg.addColorStop(0, '#62f0c4'); lg.addColorStop(1, 'rgba(98,240,196,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(cx - r * 0.7, gy); c.lineTo(cx + r * 0.7, gy); c.lineTo(cx + r * 2.2, h); c.lineTo(cx - r * 2.2, h); c.fill(); c.restore();
  c.fillStyle = '#0c2227'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, gy + 8); c.quadraticCurveTo(cx, gy - 18, w, gy + 8); c.lineTo(w, h); c.fill();
  // exército: silhuetas com olhos acesos
  const q = land ? h / 460 : min(w / 400, h / 760), aw = land ? min(w * 0.58, h * 1.25) : w, ay = land ? 0.07 : 0, army = [['golem', 0.12, 0.72, 1.5], ['reiesp', 0.88, 0.72, 1.5], ['cobra', 0.3, 0.73, 1.05], ['furia', 0.73, 0.73, 1.05], ['senhororc', 0.02, 0.79, 1.7], ['banshee', 0.99, 0.79, 1.7], ['jacare', 0.21, 0.81, 1.25], ['caosz', 0.81, 0.82, 1.55]];
  for (const [k, x, y, s] of army) { const o = S.sprite(k, Math.floor(t * 2 + x * 9) % 8, 's', 1); S.blit(c, o, cx + (x - 0.5) * aw, (y + ay) * h + sin(t * 1.3 + x * 9) * 2, x < 0.5 ? 1 : -1, s * q * 1.12, s * q * 1.12); }
  c.save(); c.translate(cx, h * (land ? 0.95 : 0.845)); c.scale(q * 1.02, q * 1.02); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, 4, 82, 15, 0, 0, TAU); c.fill(); backHunter(c, t); c.restore();
  if (land) { const f = c.createLinearGradient(0, 0, w * 0.5, 0); f.addColorStop(0, 'rgba(7,13,16,.8)'); f.addColorStop(1, 'rgba(7,13,16,0)'); c.fillStyle = f; c.fillRect(0, 0, w * 0.5, h); } else { const f = c.createLinearGradient(0, h * 0.8, 0, h); f.addColorStop(0, 'rgba(7,13,16,0)'); f.addColorStop(0.5, 'rgba(7,13,16,.86)'); f.addColorStop(1, '#070d10'); c.fillStyle = f; c.fillRect(0, h * 0.78, w, h * 0.22); } const f2 = c.createLinearGradient(0, 0, 0, h * 0.3); f2.addColorStop(0, 'rgba(7,13,16,.72)'); f2.addColorStop(1, 'rgba(7,13,16,0)'); c.fillStyle = f2; c.fillRect(0, 0, w, h * 0.3); motes(c, w, h, t, '#a8ffe2');
}

// ícone do aplicativo (tools/icon.html gera os PNG)
export function emblem(c, w, k = 1) {
  const g = c.createRadialGradient(w / 2, w * 0.46, w * 0.05, w / 2, w * 0.5, w * 0.75); g.addColorStop(0, '#1f6a62'); g.addColorStop(0.55, '#10343a'); g.addColorStop(1, '#081216'); c.fillStyle = g; c.fillRect(0, 0, w, w);
  c.save(); c.translate(w / 2, w / 2); c.scale(k, k); c.translate(-w / 2, -w / 2); portal(c, w / 2, w * 0.47, w * 0.36, 2.2); c.translate(w * 0.51, w * 1.08); c.scale(w / 268, w / 268); backHunter(c, 0.6); c.restore();
}

// Trono que sobe do chão atrás de quem chega. u: quanto subiu, a: opacidade.
export function shadowThrone(c, u, a, t, k = 1) {
  if (a <= 0) return; c.save(); c.scale(k, k); c.globalAlpha = 0.9 * a; c.drawImage(S.glow('#ff8a3a', 0.9), -52, -88, 104, 104); c.globalAlpha = a; c.beginPath(); c.rect(-60, -130, 120, 134); c.clip(); c.translate(0, 92 * (1 - u) ** 2); c.fillStyle = '#120a0c'; c.strokeStyle = '#ff9a4a'; c.lineWidth = 1.5; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-25, 3); c.lineTo(-27, -26); c.lineTo(-20, -30); c.lineTo(-23, -64); c.lineTo(-17, -92 - sin(t * 5) * 2); c.lineTo(-9, -72); c.lineTo(0, -106 - sin(t * 4 + 1) * 2); c.lineTo(9, -72); c.lineTo(17, -92 - sin(t * 5 + 2) * 2); c.lineTo(23, -64); c.lineTo(20, -30); c.lineTo(27, -26); c.lineTo(25, 3); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffb060'; for (const [x, y, r] of [[0, -78, 3.6], [-15, -66, 2], [15, -66, 2], [-23, -21, 2], [23, -21, 2]]) { c.beginPath(); c.moveTo(x, y - r * 1.5); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.5); c.lineTo(x - r, y); c.fill(); } c.restore(); c.globalAlpha = 1;
}
// Entrada no portal, versão dos menus: p vai de 0 a 1. Devolve [altura, opacidade, largura, altura do corpo].
export function gateArt(c, kind, p, t, col = '#62f0c4') {
  const G = (q, a, r) => { c.globalAlpha = a; c.drawImage(S.glow(q, 0.9), -r, -r, r * 2, r * 2); c.globalAlpha = 1; }, ring = (r, q, a, lw = 2) => { c.globalAlpha = max(0, a); c.strokeStyle = q; c.lineWidth = lw; c.beginPath(); c.ellipse(0, 0, r, r * 0.36, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; };
  if (kind === 1) { const q = min(1, p / 0.4), y = -150 * (1 - q * q); if (q < 1) { c.globalAlpha = 0.75; c.fillStyle = '#cfe9ff'; for (const x of [-9, -3, 4, 10]) c.fillRect(x, y - 110 + x * 2, 1.6, 66); c.globalAlpha = 1; return [y, 1, 0.88, 1.16]; } const k = (p - 0.4) / 0.6; ring(18 + 44 * k, '#ffe9c8', 1 - k, 5); c.globalAlpha = 1 - k; c.strokeStyle = '#ffe0b0'; c.lineWidth = 1.8; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; c.beginPath(); c.moveTo(cos(a) * 9, sin(a) * 3.4); c.lineTo(cos(a + 0.16) * 24, sin(a + 0.16) * 8); c.lineTo(cos(a) * 38, sin(a) * 13); c.stroke(); } c.globalAlpha = 1; const u = max(0, 1 - k * 3); return [0, 1, 1 + 0.2 * u, 1 - 0.28 * u]; }
  if (kind === 2) { if (p < 0.6) { const R = S.rng(Math.floor(p * 9) + 3); G('#8fd0ff', 0.8, 52); for (let b = 0; b < 2; b++) { c.beginPath(); c.moveTo((R() - 0.5) * 60, -130); for (let q = 1; q < 6; q++) c.lineTo((R() - 0.5) * 46 * (1 - q / 6), -130 + 22 * q); c.lineTo(0, 2); for (const [q, lw] of [['rgba(111,192,255,.5)', 6], ['#f2fbff', 1.8]]) { c.strokeStyle = q; c.lineWidth = lw; c.stroke(); } } } ring(14 + 50 * p, '#8fd0ff', 1 - p, 4); return [0, p > 0.4 ? 1 : 0, 1, 1]; }
  if (kind === 3) { for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + p * 2, d = p < 0.55 ? 78 * (1 - p / 0.55) + 6 : 150 * (p - 0.55), f = sin(t * 18 + i) * 4; c.globalAlpha = p < 0.55 ? 0.95 : max(0, 1 - (p - 0.55) * 2.4); c.save(); c.translate(cos(a) * d, -24 + sin(a) * d * 0.7); c.fillStyle = '#0b0e14'; c.strokeStyle = '#8a5cff'; c.lineWidth = 1; c.beginPath(); c.moveTo(-8, -f); c.quadraticCurveTo(-3, -3, 0, 0); c.quadraticCurveTo(3, -3, 8, -f); c.quadraticCurveTo(3, 2, 0, 4); c.quadraticCurveTo(-3, 2, -8, -f); c.fill(); c.stroke(); c.restore(); } c.globalAlpha = 1; return [0, min(1, max(0, p - 0.5) * 5), 1, 1]; }
  if (kind === 4) { G('#ff9ac4', 0.45 * (1 - p), 46); for (let i = 0; i < 26; i++) { const a = i * 1.7 + p * 9, d = 34 * (1 - p * 0.5) + (i % 5) * 4, y = -((i * 2.3 + p * 60) % 62); c.save(); c.globalAlpha = max(0, 1 - max(0, p - 0.7) * 3); c.translate(cos(a) * d, y + sin(a) * 6); c.rotate(a); c.fillStyle = ['#ff9ac4', '#fff0f6', '#ffd0e2'][i % 3]; c.beginPath(); c.ellipse(0, 0, 3.6, 1.9, 0, 0, TAU); c.fill(); c.restore(); } c.globalAlpha = 1; return [0, min(1, max(0, p - 0.3) * 2.6), 1, 1]; }
  if (kind === 5) { const u = min(1, p / 0.3), d = max(0, (p - 0.72) / 0.28); shadowThrone(c, u, 1 - d, t); if (d > 0) ring(20 + 44 * d, '#ff8a3a', 1 - d, 4); return [0, min(1, max(0, p - 0.22) * 6), 1, 1]; }
  if (kind === 6) { const o = p < 0.7 ? min(1, p / 0.22) : 1 - (p - 0.7) / 0.3; tear(c, 0, -34, 96, t * 3, '#c9b6ff', max(0, o)); const q = min(1, max(0, p - 0.3) / 0.35); if (p > 0.6) ring(16 + 60 * (p - 0.6), '#e6dcff', 1 - (p - 0.6) * 2.5, 3); return [-6 * (1 - q), q, 0.35 + 0.65 * q, 1]; }
  if (kind === 7) { const o = p < 0.75 ? min(1, p / 0.25) : 1 - (p - 0.75) / 0.25, q = min(1, max(0, p - 0.25) / 0.35); G('#fff0b8', 0.9 * o, 70); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 9, l = (54 + 14 * sin(t * 4 + i * 2)) * o; c.globalAlpha = 0.55 * o; c.fillStyle = i % 2 ? '#ffd86a' : '#ffffff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a - 0.07) * l, sin(a - 0.07) * l); c.lineTo(cos(a + 0.07) * l, sin(a + 0.07) * l); c.fill(); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = o; c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(0, 0, 21 * o, Math.PI, TAU); c.fill(); c.globalAlpha = 1; ring(14 + 58 * p, '#ffd86a', 1 - p, 4); return [10 * (1 - q), q, 1, 0.7 + 0.3 * q]; }
  const e = 1 - Math.pow(1 - min(1, p * 1.6), 3); G(col, 0.8 * (1 - p), 50); for (const q of [30, 22, 13]) ring(q * (1 - p * 0.3), col, 1 - p, 2.6); return [22 * (1 - e), min(1, p * 2.4), 0.55 + 0.45 * e, 0.5 + 0.5 * e];
}

// O caçador grande dos menus, com tudo o que ele veste: aparência copiada, tema da arma, presença e entrada.
export function hunterBig(c, x, y, k, card, t, fl = 1, o = {}) {
  const L = card.look, sh = S.shown(L, card), au = o.face ? null : AURAS[AU[L.au]], skin = WS[L.ws]; let g = null;
  c.save(); c.translate(x, y); c.scale(k * fl, k); if (!o.air) { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(1, 1, 19, 5.5, 0, 0, TAU); c.fill(); } const A = o.amp || 1, f = (t * (o.amp ? 0.5 : 0.32)) % 1, wv = o.wave || 0; if (au) au.g(c, t); if (!o.face && !o.air) riseBack(c, card.lvl, t);
  if (o.gate) { g = gateArt(c, o.gate[0], o.gate[1], t, L.shc ? D.SHC[L.shc] : undefined); c.save(); c.translate(0, g[0]); c.scale(g[2], g[3]); c.globalAlpha = max(o.gate[2] || 0, g[1]); }
  const fist = card.wcls === 'manopla', two = o.bare || o.face ? null : D.ITEMS[card.w2?.k] ? card.w2 : fist ? { k: sh.wk, star: card.wstar } : null, bob = sin(f * TAU) * 0.7 * A, both = !o.bare && !o.face && !two && D.gripOf(sh.wk)?.atk > 1; if (o.lean) c.rotate(o.lean); S.hero(c, { look: L, ak: sh.ak, f, idle: true, dual: !!two || both, amp: A });
  if (two) { const cl = D.ITEMS[two.k].cls, [a, ey, hx, hy] = S.HOLD[cl]; S.offArm(c, L, sh.ak, hx, hy + bob, bob, () => { c.rotate(a - sin(t * 2) * 0.02 * A - wv * 0.5); c.scale(cl === 'manopla' ? 0.76 : 0.9, (cl === 'manopla' ? 0.76 : 0.9) * ey); if (skin) { c.scale(1.12, 1.12); skinWeapon(c, skin, cl, t + 0.4); } else S.drawWeapon(c, two.k, two.star || 0, t); }, 1, f * 8, cl === 'manopla'); }
  const long = ['lanca', 'foice'].includes(card.wcls); if (!o.bare) { c.save(); c.translate(long ? 15 : fist ? 14.6 : 12, (fist ? -15.6 : -13.6) + bob - wv * 7); c.rotate((long ? -1.08 : fist ? -0.42 : -0.72) + sin(t * 2) * 0.02 * A - wv * (long ? 0.35 : 0.8)); c.scale(fist ? 0.76 : 0.9, fist ? 0.76 : 0.9); if (skin) { c.save(); c.scale(1.12, 1.12); skinWeapon(c, skin, card.wcls, t); c.restore(); } else S.drawWeapon(c, sh.wk, card.wstar || 0, t); if (!fist) S.S(c, 'M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z', S.dark(S.sleeve(L, sh.ak)[1], 0.1), { lw: 1.4 }); c.restore(); }
  if (both) { const q = -9, r = (long ? -1.08 : -0.72) - wv * (long ? 0.35 : 0.8); S.offArm(c, L, sh.ak, (long ? 15 : 12) + cos(r) * q, (long ? -15.6 : -13.6) + bob - wv * 7 + sin(r) * q, bob, () => {}, 1, f * 8); }
  if (g) { c.restore(); c.globalAlpha = 1; } else if (au) au.v(c, t); if (!g && !o.face && !o.air) riseFront(c, card.lvl, t); c.restore();
}

// acampamento da guilda: fogueira, tendas, portal ao longe
export function camp(c, w, h, t, card, team, tier) {
  const b = D.BIOMES[tier], g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#101d26'); g.addColorStop(0.5, '#23454f'); g.addColorStop(0.72, '#5b6f62'); g.addColorStop(1, '#1a2826'); c.fillStyle = g; c.fillRect(0, 0, w, h); const q = min(w / 400, h / 480), gy = min(h * 0.545, w > h ? h * 0.6 : h - 330 * q);
  const R = S.rng(41); c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { c.globalAlpha = 0.15 + 0.5 * Math.abs(sin(t * 0.6 + i)); c.fillRect(R() * w, R() * h * 0.42, 1.5, 1.5); } c.globalAlpha = 1;
  ridge(c, w, h, h * 0.47, h * 0.26, 5, '#24474f', 34); portal(c, w * 0.5, h * 0.335, 52 * q, t, tier === 8 ? '#f3ecdb' : b.glow, '#fff'); ridge(c, w, h, h * 0.54, h * 0.14, 19, '#1a363b', 28);
  c.fillStyle = '#2b3a30'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, gy); c.quadraticCurveTo(w * 0.5, gy - 22 * q, w, gy + 4); c.lineTo(w, h); c.fill(); c.fillStyle = '#223027'; c.beginPath(); c.ellipse(w * 0.5, gy + 52 * q, w * 0.62, 42 * q, 0, 0, TAU); c.fill();
  // tendas e estandarte
  const tent = (x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); S.S(c, 'M-62 0L-4 -78L6 -78L58 0z', col, { ox: -9, oy: -3, lw: 2.4 }); S.S(c, 'M-14 0L0 -58L16 0z', '#141c1f', { lw: 2 }); S.S(c, 'M-14 0L0 -58L-22 -4z', S.lite(col, 0.18), { lw: 1.8 }); c.strokeStyle = S.INK; c.lineWidth = 3; c.beginPath(); c.moveTo(1, -78); c.lineTo(1, -94); c.stroke(); S.S(c, `M2 -94L${22 + sin(t * 3) * 2} -89L2 -83z`, '#ff5238', { lw: 1.5 }); c.restore(); };
  tent(w * 0.13, gy + 8 * q, q * 1.15, '#8a5a3a'); tent(w * 0.97, gy + 14 * q, q * 0.95, '#4a6a6a');
  c.save(); c.translate(w * 0.31, gy + 4 * q); c.scale(q, q); c.strokeStyle = S.INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -108); c.stroke(); c.strokeStyle = '#8a6038'; c.lineWidth = 3; c.stroke(); const s = sin(t * 1.7) * 3; S.S(c, `M2 -104L34 -104L${34 + s} -52L${18 + s} -62L${2 + s * 0.4} -52z`, '#a8281e', { lw: 2 }); S.S(c, `M18 ${-94}L24 -84L18 -74L12 -84z`, '#ffc24d', { lw: 1.4 }); c.restore();
  // fogueira
  const fx = w * 0.79, fy = gy + 40 * q, fl = 0.8 + 0.2 * sin(t * 11) * sin(t * 7.3); c.globalAlpha = 0.6 * fl; c.drawImage(S.glow('#ff9a3c', 0.9), fx - 130 * q, fy - 120 * q, 260 * q, 210 * q); c.globalAlpha = 1; c.save(); c.translate(fx, fy); c.scale(q, q); S.S(c, 'M-24 2L18 -9L21 -3L-21 8z', '#6a4428', { lw: 1.8 }); S.S(c, 'M24 2L-18 -9L-21 -3L21 8z', '#7a5030', { lw: 1.8 }); for (const [a, col] of [[1, '#ff5a2a'], [0.68, '#ffa03c'], [0.36, '#ffe9a0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-15 * a, -3); c.bezierCurveTo(-19 * a, -20 * a, -6 * a, -24 * a, (-3 + sin(t * 9) * 4) * a, -46 * a * fl - 4); c.bezierCurveTo(3 * a, -32 * a, 19 * a, -24 * a, 15 * a, -3); c.fill(); } c.restore();
  for (let i = 0; i < 9; i++) { const k = (t * 0.45 + i / 9) % 1; c.globalAlpha = 1 - k; c.fillStyle = '#ffb45a'; c.beginPath(); c.arc(fx + sin(i * 5 + t) * 15 * q, fy - 20 * q - k * 120 * q, 1.7 * q, 0, TAU); c.fill(); } c.globalAlpha = 1;
  // sombras atrás do caçador
  const pos = [[0.27, 34, 1.5], [0.68, 28, 1.45], [0.12, 58, 1.6], [0.9, 78, 1.6], [0.38, 12, 1.2], [0.6, 8, 1.2]]; team.slice(0, 6).map((s, i) => [s, ...pos[i]]).sort((a, b2) => a[2] - b2[2]).forEach(([s, x, y, k], i) => S.blit(c, S.sprite(s.b, Math.floor(t * 2.2 + i * 3) % 8, S.shVar(s.star, card.look.shc), 1), x * w, gy + y * q, x < 0.5 ? 1 : -1, k * q, k * q));
  hunterBig(c, w * 0.49, gy + 82 * q, 3.15 * q, card, t);
  const f = c.createLinearGradient(0, h * 0.66, 0, h); f.addColorStop(0, 'rgba(11,18,22,0)'); f.addColorStop(1, '#0d161a'); c.fillStyle = f; c.fillRect(0, h * 0.66, w, h * 0.34);
}

// palco do grupo no lobby: cada um chega pelo próprio portal, respira no seu ritmo e reage ao que acontece na sala
const SEAT = new Map(), HOPT = 0.55, WAVET = 1.5;
export const seatSay = (id, s) => { const q = SEAT.get(id); if (q) { q.say = s; q.sayT = q.hop = performance.now() / 1000; } };
export function stage(c, w, h, t, cards, tier, night, room) {
  (night ? nightLand : S.landscape)(c, w, h, tier, t); c.fillStyle = 'rgba(8,14,18,.35)'; c.fillRect(0, 0, w, h); const n = 4, gy = h * 0.86, now = performance.now() / 1000, k = min(w / 215, h / 98), say = [];
  for (const [id, q] of SEAT) if (q.room !== room || !cards.some(z => z.id === id)) SEAT.delete(id);
  for (let i = 0; i < n; i++) {
    const x = w * (0.155 + i * 0.235), y = gy + (i % 2 ? 0 : 7), z = cards[i]; c.fillStyle = 'rgba(8,14,18,.72)'; c.beginPath(); c.ellipse(x, y + 3, w * 0.105, h * 0.052, 0, 0, TAU); c.fill(); c.strokeStyle = z ? (z.ready ? '#62f0c4' : '#ffc24d') : 'rgba(243,236,219,.3)'; c.lineWidth = 2; if (!z) c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]); if (!z) continue;
    let q = SEAT.get(z.id); if (!q) SEAT.set(z.id, q = { room, in: now, ready: z.ready, ph: i * 1.7 + (String(z.id).charCodeAt(0) % 7) * 0.4, next: now + 3 + i * 1.6, wave: -9, hop: -9, sayT: -9 });
    if (z.ready !== q.ready) { q.ready = z.ready; if (z.ready) q.hop = q.wave = now; } if (now > q.next) { q.next = now + 6 + (q.ph * 3.1 % 4); q.wave = now; }
    const p = (now - q.in) / 1.15, u = (now - q.wave) / WAVET, v = (now - q.hop) / HOPT, wave = u > 0 && u < 1 ? sin(min(1, u * 1.15) * Math.PI) ** 0.7 * (1 + 0.25 * sin(u * 26)) : 0, hop = v > 0 && v < 1 ? sin(v * Math.PI) * 9 : 0, br = 1 + 0.014 * sin((t + q.ph) * Math.PI);
    if (hop) { c.fillStyle = 'rgba(8,14,18,.5)'; c.beginPath(); c.ellipse(x - 5, y + 1, 15 * k, 4 * k, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(x - 5, y - hop * k); c.scale(1 / br, br); hunterBig(c, 0, 0, k, z, t + q.ph, 1, { amp: 2.4, wave, lean: sin((t + q.ph) * 1.1) * 0.022, gate: p < 1 ? [z.look?.gate || 0, p] : null }); c.restore();
    if (now - q.sayT < 2.6) say.push([x, y - 66 * k, q.say, min(1, (now - q.sayT) * 8, (2.6 - now + q.sayT) * 4)]);
  }
  c.font = '700 15px Barlow,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [x, y, s, a] of say) { const W = c.measureText(s).width + 20, X = max(W / 2 + 4, min(w - W / 2 - 4, x)), Y = max(18, y); c.globalAlpha = a; c.fillStyle = '#f3ecdb'; c.strokeStyle = '#0b1014'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - W / 2, Y - 13); c.lineTo(X + W / 2 - 6, Y - 13); c.lineTo(X + W / 2, Y - 7); c.lineTo(X + W / 2, Y + 12); c.lineTo(x + 7, Y + 12); c.lineTo(x, Y + 20); c.lineTo(x - 5, Y + 12); c.lineTo(X - W / 2, Y + 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#0b1014'; c.fillText(s, X, Y); } c.globalAlpha = 1; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}
export function portrait(c, w, h, card, t = 0) {
  const b = D.BANNERS[card.prof?.banner || 0], g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, b[1]); g.addColorStop(1, b[2]); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = S.alpha(b[3], 0.16); c.lineWidth = h * 0.05; for (let i = -2; i < 9; i++) { c.beginPath(); c.moveTo(i * w * 0.2, h); c.lineTo(i * w * 0.2 + h * 0.8, 0); c.stroke(); }
  hunterBig(c, w * 0.47, h * 1.46, h / 40, card, t, 1, { face: 1 });
}

// ---------- marca de quem renasceu, atrás do caçador no cartão ----------
// 1 = asas de brasa. 2 = asas duplas de luz diante de um eclipse.
function plumes(c, u, side, n, len, from, to, col, t, wide) {
  for (let i = n - 1; i >= 0; i--) {
    const k = i / (n - 1), sway = Math.sin(t * 1.3 - k * 1.4) * 0.045 * (0.4 + k), a = from + (to - from) * k + sway, L = u * len * (0.5 + 0.5 * Math.sin(0.5 + k * 1.75)), w = u * wide * (1.15 - k * 0.35);
    c.save(); c.translate(side * u * 0.1, -u * 0.05 + k * u * 0.1); c.scale(side, 1); c.rotate(a);
    const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, col[2]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[0]); c.fillStyle = g; c.strokeStyle = col[3]; c.lineWidth = Math.max(1, u * 0.014);
    c.beginPath(); c.moveTo(0, -w * 0.3); c.quadraticCurveTo(L * 0.6, -w * 1.1, L, w * 0.15); c.quadraticCurveTo(L * 0.62, w * 0.95, 0, w * 0.55); c.closePath(); c.fill(); c.stroke();
    c.globalAlpha *= 0.55; c.strokeStyle = col[0]; c.beginPath(); c.moveTo(L * 0.2, w * 0.08); c.quadraticCurveTo(L * 0.6, -w * 0.18, L * 0.93, w * 0.12); c.stroke(); c.restore();
  }
}
export function rebornCrest(c, w, h, re, t) {
  if (!re) return; const u = Math.min(h * 0.5, w * 0.36), x = w / 2 - 4, y = h * 0.52, two = re > 1; c.save(); c.translate(x, y);
  const glow = (r, a, b) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); };
  if (!two) {
    glow(u * 1.5, 'rgba(255,140,50,.6)', 'rgba(255,90,20,0)');
    for (const s of [-1, 1]) plumes(c, u, s, 9, 1.32, -1.32, 0.5, ['#ffe7a0', '#ff8a2c', '#8e2208', '#4a1006'], t, 0.13);
    for (let i = 0; i < 16; i++) { const k = (t * (0.2 + i % 4 * 0.05) + i * 0.37) % 1, a = i * 2.4; c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = i % 3 ? '#ffb04a' : '#fff0c0'; const q = u * (0.022 + i % 3 * 0.009); c.beginPath(); c.arc(Math.cos(a) * u * 1.15 + Math.sin(t + i) * 4, u * (0.9 - k * 1.8), q, 0, 7); c.fill(); }
  } else {
    glow(u * 1.75, 'rgba(160,130,255,.75)', 'rgba(70,50,190,0)');
    c.save(); c.rotate(t * 0.12); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); const L = u * (i % 2 ? 1.02 : 1.24 + 0.06 * Math.sin(t * 2 + i)), g = c.createLinearGradient(0, -u * 0.6, 0, -L); g.addColorStop(0, 'rgba(255,244,205,.9)'); g.addColorStop(1, 'rgba(190,170,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-u * 0.035, -u * 0.6); c.lineTo(0, -L); c.lineTo(u * 0.035, -u * 0.6); c.fill(); } c.restore();
    for (const s of [-1, 1]) plumes(c, u, s, 11, 1.62, -1.38, 0.66, ['#ffffff', '#a794ff', '#33277e', '#19124a'], t, 0.125);
    c.fillStyle = '#0b0818'; c.beginPath(); c.arc(0, -u * 0.06, u * 0.6, 0, 7); c.fill(); c.lineWidth = u * 0.045; const g = c.createLinearGradient(-u * 0.6, -u * 0.6, u * 0.6, u * 0.6); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#ffd98a'); g.addColorStop(0.7, '#c9b6ff'); g.addColorStop(1, '#fff'); c.strokeStyle = g; c.stroke();
    for (const s of [-1, 1]) plumes(c, u, s, 7, 1.0, -1.05, 0.5, ['#fffbe6', '#ffd27a', '#8a5a1c', '#4a2c0c'], t + 0.5, 0.115);
    for (let i = 0; i < 10; i++) { const a = t * 0.35 + i * 0.628, z = Math.sin(t * 2.2 + i * 1.9), q = u * (0.05 + 0.03 * z), X = Math.cos(a) * u * 1.42, Y = Math.sin(a) * u * 0.86 - u * 0.05; c.globalAlpha = 0.6 + 0.4 * z; c.fillStyle = i % 2 ? '#fff' : '#ffe3a0'; c.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? q * 0.3 : q * 1.5, b = j * Math.PI / 4; c.lineTo(X + Math.cos(b) * r, Y + Math.sin(b) * r); } c.fill(); }
  }
  c.restore();
}

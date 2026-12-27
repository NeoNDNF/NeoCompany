// As telas do Último Rank: o cartão de cada tipo de missão, as portas da Expedição, a lista de missões e o mapa novo.
import * as D from './data.js';
import * as R from './rules.js';
import * as K from './kit.js';
import * as S from './sprites.js';
import * as Q from './quest.js';
import { vista } from './lands.js';
import { F, L, el, at, lum, vgrad, cl, person } from './ruintale.js';

const TAU = Math.PI * 2, { sin, cos, min, max, abs, PI } = Math, { ic, cv } = K, { mix, lite, dark, alpha, INK } = S, n1 = v => v.toFixed(1);
const sil = (c, key, x, y, s, col, fl = 1, f = 0, rot = 0) => { const sp = S.sprite(key, f, '', 1), v = { ...sp, cv: S.silhouette(sp, col, key + 'q' + f) }; S.blit(c, v, x, y, fl, s, s, rot); return sp; };
const ell = (c, x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };

// ---------- o cartão de cada tipo ----------
// kd:tipo:bioma:boss — uma cena pequena que conta como a missão é jogada
K.painters.kd = (c, w, h, a, t) => {
  const [k, b, bs] = a.split(':'), B = D.BIOMES[+b], boss = bs || (D.PORTAL_BOSS[+b] || D.PORTAL_BOSS[0])[0], col = Q.KIND[k].c, u = h / 100; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
  vgrad(c, w, 0, h, [[0, dark(B.edge, 0.35)], [0.6, mix(B.edge, col, 0.34)], [1, dark(B.f2, 0.35)]]); lum(c, w * 0.62, h * 0.42, h * 0.95, col, 0.75, 0.9);
  if (k === 'onda') { const x = w * 0.62, y = h * 0.5; for (const [r, q] of [[36, 0.25], [28, -0.4], [20, 0.7]]) { c.save(); c.translate(x, y); c.rotate(t * q); c.strokeStyle = alpha(r === 28 ? '#ffffff' : col, 0.9); c.lineWidth = 2.4 * u; c.setLineDash([r * 0.9 * u, r * 0.35 * u]); c.beginPath(); c.arc(0, 0, r * u, 0, TAU); c.stroke(); c.restore(); } lum(c, x, y, 34 * u, '#ffffff', 0.7); for (const [i, m] of D.PORTAL_MOBS[+b].slice(0, 3).entries()) sil(c, m, x + (i - 1) * 27 * u, h * 0.97 + (i === 1 ? 3 : 0) * u, 1.05 * u, '#0a0c12', i ? -1 : 1, Math.floor(t * 4 + i) % 8); }
  else if (k === 'caca') { for (let i = 0; i < 7; i++) { const x = w * (0.02 + i * 0.09), y = h * (0.9 - i * 0.028 + (i % 2 ? 0.035 : 0)); F(c, el(x, y, (4.6 - i * 0.3) * u, (2 - i * 0.12) * u), alpha(col, 0.35 + 0.09 * i)); } const j = abs(sin(t * 5)) * 4 * u; sil(c, boss, w * 0.7, h * 0.95 - j, 1.35 * u / max(1, S.reach(S.sprite(boss, 0, '', 1)) / 44), '#08090f', 1, Math.floor(t * 8) % 8, 0.12); for (let i = 0; i < 4; i++) { const y = h * (0.34 + i * 0.14), o = (t * 90 + i * 37) % 40; L(c, `M${n1(w * 0.3 - o)} ${n1(y)}L${n1(w * 0.46 - o)} ${n1(y)}`, alpha('#ffffff', 0.4), 1.6 * u); } }
  else if (k === 'fuga') { const hx = w * 0.56, hy = h * 0.24, o = (t * 0.9) % 1; F(c, `M${hx - 5 * u} ${hy}L${hx + 5 * u} ${hy}L${w * 0.98} ${h}L${w * 0.14} ${h}z`, dark(B.f2, 0.5)); for (let i = 0; i < 6; i++) { const z = ((i + o) / 6) ** 2, y = hy + (h - hy) * z, q = (5 + (w * 0.42 / u - 5) * z) * u; L(c, `M${n1(hx - q * 0.22)} ${n1(y)}L${n1(hx)} ${n1(y - 9 * z * u)}L${n1(hx + q * 0.22)} ${n1(y)}`, alpha(col, 0.3 + 0.7 * z), 1 + 4 * z * u); } sil(c, boss, w * 0.56, h * 1.22, 2.5 * u / max(1, S.reach(S.sprite(boss, 0, '', 1)) / 44), '#08070c', 1, Math.floor(t * 8) % 8); for (const s of [-1, 1]) lum(c, w * 0.56 + s * 9 * u, h * 0.66, 12 * u, '#ff3a22', 1); }
  else if (k === 'exped') { for (const [i, q] of ['tesouro', 'luta', 'descanso'].entries()) { const x = w * (0.4 + i * 0.235), s = i === 1 ? 1.12 : 0.92; door(c, x, h * 0.94, s * u * 0.86, q, t, i); } }
  else if (k === 'coliseu') { for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) { const x = w * (0.16 + i * 0.062) + (r % 2) * w * 0.03, y = h * (0.2 + r * 0.1) - abs(sin(t * 4 + i * 1.7 + r)) * 2.4 * u; ell(c, x, y, 2.6 * u, 2.8 * u, alpha(mix('#ffd0a0', '#4a1a22', 0.5 + r * 0.16), 0.95)); } F(c, `M0 ${h * 0.46}L${w} ${h * 0.46}L${w} ${h * 0.53}L0 ${h * 0.53}z`, '#1a0a10'); F(c, el(w * 0.58, h * 0.92, w * 0.46, h * 0.18), mix('#e0a860', '#4a1a22', 0.4)); sil(c, 'camplanca', w * 0.76, h * 0.98, 1.05 * u, '#0a0508', -1, Math.floor(t * 4) % 8); sil(c, 'campfogo', w * 0.42, h * 0.98, 1.05 * u, '#0a0508', 1, Math.floor(t * 4 + 3) % 8); F(c, `M${w * 0.59} ${h * 0.5}l${3 * u} ${9 * u}l${9 * u} ${2 * u}l${-9 * u} ${3 * u}l${-3 * u} ${9 * u}l${-3 * u} ${-9 * u}l${-9 * u} ${-3 * u}l${9 * u} ${-2 * u}z`, '#fff3c8'); }
  else { const x = w * 0.62, y = h * 0.9, o = sin(t * 1.4) * 2 * u, key = D.BOSSES[bs]?.spr?.f === 'colossusj' || D.BOSSES[bs]?.alt ? bs : 'juizpedra'; sil(c, key, x, y + 16 * u + o, 1.85 * u / max(1, D.BOSSES[key]?.s || 1) * 1.4, '#0a0b14', 1, Math.floor(t * 3) % 8); lum(c, x, h * 0.44 + o, 16 * u, '#ffd24a', 0.6 + 0.4 * sin(t * 3)); for (const s of [-1, 1]) { const b2 = max(0, sin(t * 2 + s)) * 9 * u; at(c, x + s * 40 * u, h * 0.98 - b2, 0, u * 0.62, () => { F(c, 'M-27 -44C-31 -30 -30 -12 -25 0L25 0C31 -14 31 -32 26 -45C12 -51 -14 -51 -27 -44z', '#0f111c'); L(c, 'M-15 0L-15 -18M0 0L0 -20M15 0L15 -18', alpha(col, 0.7), 2.4); }); } }
  const g = c.createLinearGradient(0, 0, w * 0.6, 0); g.addColorStop(0, 'rgba(5,8,12,.92)'); g.addColorStop(1, 'rgba(5,8,12,0)'); c.fillStyle = g; c.fillRect(0, 0, w * 0.6, h); c.restore();
};

// ---------- portas ----------
function door(c, x, y, s, k, t, i = 0) {
  const z = Q.ROOMS[k], open = 'M-26 0L-26 -52C-26 -72 -14 -84 0 -84C14 -84 26 -72 26 -52L26 0z'; at(c, x, y, 0, s, () => {
    lum(c, 0, -44, 66, z.c, 0.6, 0.8); F(c, 'M-37 2L-37 -54C-37 -82 -20 -97 0 -97C20 -97 37 -82 37 -54L37 2z', INK); F(c, 'M-34 0L-34 -54C-34 -79 -18 -93 0 -93C18 -93 34 -79 34 -54L34 0z', '#59606e'); for (const q of [-1, 1]) for (let j = 0; j < 4; j++) F(c, `M${q * 34} ${-2 - j * 15}L${q * 27} ${-2 - j * 15}L${q * 27} ${-13 - j * 15}L${q * 34} ${-13 - j * 15}z`, j % 2 ? '#6d7686' : '#4c5260'); F(c, 'M-7 -95L7 -95L5 -82L-5 -82z', mix(z.c, '#ffffff', 0.25));
    c.save(); c.clip(S.P(open)); const g = c.createLinearGradient(0, -84, 0, 0); g.addColorStop(0, dark(z.c, 0.75)); g.addColorStop(0.65, k === 'escuro' ? '#0a0a18' : mix(z.c, '#1a0e10', 0.35)); g.addColorStop(1, dark(z.c, 0.6)); c.fillStyle = g; c.fillRect(-30, -90, 60, 92);
    const fl = 0.85 + 0.15 * sin(t * 8 + i); if (k === 'luta' || k === 'elite') { lum(c, 0, -34, 30, z.c, 1); if (k === 'luta') for (const q of [-12, 11, 0]) { F(c, el(q, -9, 6.4, 11) + el(q, -23, 5, 5), '#0b0709'); for (const e of [-1.8, 1.8]) ell(c, q + e, -23, 1, 1.3, '#ff5238'); } else { F(c, 'M-15 0C-17 -22 -9 -34 0 -34C9 -34 17 -22 15 0z' + el(0, -40, 8, 8.4), '#0b0709'); F(c, 'M-9 -46L-10 -57L-4.5 -51L0 -60L4.5 -51L10 -57L9 -46z', '#ffd24a'); for (const e of [-3, 3]) ell(c, e, -40, 1.4, 1.8, '#ff5238'); } }
    else if (k === 'tesouro') { lum(c, 0, -22, 32, '#ffd24a', 1, fl); F(c, el(-10, -3, 13, 5) + el(10, -3, 14, 6) + el(0, -8, 12, 6), '#ffb82a'); for (let j = 0; j < 9; j++) ell(c, -16 + j * 4, -6 - (j * 7 % 5), 2.4, 1.6, j % 2 ? '#fff0a0' : '#e0902a'); F(c, 'M-12 -10L12 -10L12 -22L-12 -22z', '#8a4a24'); F(c, 'M-12 -22C-12 -34 12 -34 12 -22z', '#a85c2c'); F(c, 'M-3 -24L3 -24L3 -15L-3 -15z', '#ffd86a'); }
    else if (k === 'risco') { lum(c, 0, -34, 32, '#ff2a4a', 1, fl); F(c, 'M-14 -34C-16 -54 16 -54 14 -34L12 -24L8 -22L7 -15L-7 -15L-8 -22L-12 -24z', '#f0e0d8'); F(c, el(-5.4, -35, 4, 4.6) + el(5.4, -35, 4, 4.6) + 'M0 -30L-2.4 -24L2.4 -24z', '#2a0610'); for (const e of [-5.4, 5.4]) ell(c, e, -35, 1.5, 1.7, '#ff2a4a'); }
    else if (k === 'descanso') { lum(c, 0, -18, 36, '#ffb04a', 1, fl); F(c, 'M-14 -3L14 -8L15 -4L-13 1zM14 -3L-14 -8L-15 -4L13 1z', '#5a341c'); F(c, `M-9 -6C-14 -18 -4 -22 ${n1(-1 + sin(t * 9) * 2)} -38C5 -24 13 -18 9 -6z`, '#ff8a2a'); F(c, `M-5 -6C-7 -14 -1 -17 ${n1(sin(t * 9) * 1.4)} -26C3 -17 7 -14 5 -6z`, '#fff0a0'); }
    else if (k === 'selo') { c.save(); c.translate(0, -34); lum(c, 0, 0, 30, z.c, 1, fl); c.rotate(t * 0.6); c.strokeStyle = '#e8fbff'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.stroke(); for (const q of [0, PI]) { c.beginPath(); for (let j = 0; j < 3; j++) c.lineTo(cos(q + j * TAU / 3) * 15, sin(q + j * TAU / 3) * 15); c.closePath(); c.stroke(); } c.restore(); }
    else { for (const [q, y2, d] of [[-11, -52, 0], [9, -38, 1.3], [-6, -20, 2.4], [13, -60, 3.1]]) { if (sin(t * 1.6 + d) < -0.75) continue; for (const e of [-2.4, 2.4]) ell(c, q + e, y2, 1.4, 1.8, '#c8c0ff'); } lum(c, 0, -10, 20, z.c, 0.7, 0.6); } c.restore(); L(c, open.replace('z', ''), mix(z.c, '#ffffff', 0.3), 1.8);
  });
}
K.painters.door = (c, w, h, a, t) => { const [k, b] = a.split(':'), B = D.BIOMES[+b]; vgrad(c, w, 0, h, [[0, dark(B.edge, 0.55)], [1, mix(B.edge, B.f1, 0.25)]]); const s = min(h / 106, w / 82); door(c, w / 2, h * 0.96, s, k, t, k.length); };

// ---------- a escolha dentro da ficha de um portal ----------
const pay = k => ({ caca: 20, fuga: 20, exped: 50 })[k];
let kind = 'onda';
export const kindOf = i => Q.open(K_S(), i).includes(kind) ? kind : 'onda';
let K_S = () => null; export const useSave = f => { K_S = f; };
export const setKind = k => { kind = k; };
export function kindPick(i, B, base) {
  const L = Q.open(K_S(), i), on = kindOf(i); if (L.length < 2) return base;
  return `<div class="kds">${L.map(k => `<button class="kd ${k === on ? 'on' : ''}" data-a="kindSel" data-v="${i}:${k}" style="--k:${Q.KIND[k].c}">${cv(`kd:${k}:${i}:${B}`, '', k === on)}<b>${Q.KIND[k].n}</b>${pay(k) ? `<em>+${pay(k)}%</em>` : ''}</button>`).join('')}</div>${on === 'onda' ? base : `<p class="lead kdt">${Q.KIND[on].d} <b class="gold">Paga ${pay(on)}% a mais.</b> Conta igual para subir.</p>`}`;
}

// ---------- as missões de uma região do Último Rank ----------
const TW = { escuro: ['Sem luz', 'lua'], raio: ['Tempestade', 'bolt'], papel: ['Vento de papel', 'notes'], rival: ['Um rival aparece', 'people'] };
let mi = -1, mt = -1;
export const missOf = i => { const s = K_S(), L = D.MIS[i], done = min(L.length, s.portals[i]?.c || 0); if (mt !== i || mi > done) { mt = i; mi = -1; } return mi < 0 ? min(L.length - 1, done) : mi; };
export const setMiss = (i, n) => { mt = i; mi = n; };
export function missList(i) {
  const s = K_S(), L = D.MIS[i], done = min(L.length, s.portals[i]?.c || 0), on = missOf(i), z = L[on], k = Q.KIND[z.k];
  return `<div class="mhero" style="--k:${k.c}">${cv(`kd:${z.k}:${i}:${z.boss}`, '', 1)}<div><small>${k.n}${z.tw ? ` · ${TW[z.tw][0]}` : ''}</small><h3>${z.n}</h3><p>${z.d}</p></div></div><p class="lead kdt">${k.d}</p><div class="mis">${L.map((q, j) => { const st = j < done ? 'ok' : j === done ? 'now' : 'lk', c = Q.KIND[q.k]; return `<button class="mi ${st} ${j === on ? 'on' : ''}" data-a="missSel" data-v="${i}:${j}" style="--k:${c.c}" ${st === 'lk' ? 'disabled' : ''}><i>${st === 'ok' ? ic('check') : st === 'lk' ? ic('lock') : j + 1}</i><span class="grow"><b>${st === 'lk' ? 'Missão fechada' : q.n}</b><small>${c.n}${q.tw && st !== 'lk' ? ` · ${TW[q.tw][0]}` : ''}</small></span>${st === 'now' ? '<em>Agora</em>' : ''}</button>`; }).join('')}</div>`;
}

// ---------- o mapa do Último Rank ----------
export const MAP4_P = [[0.27, 0.8], [0.7, 0.64], [0.3, 0.47], [0.7, 0.31], [0.44, 0.13]], MAP4_L = [[0.11, 0.7], [0.31, 0.36], [0.52, 0.7], [0.71, 0.36], [0.89, 0.66]];
const PAL = ['#ffb04a', '#ff6a3a', '#e0c890', '#ffcf6a', '#ffe9a8'];
let mapBg = null;
export function mapArt(c, w, h, t, s) {
  const P = w > h ? MAP4_L : MAP4_P, u = min(w, h) / 380, key = w + 'x' + h + s.rank + (s.flags.lista || ''); if (mapBg?.key !== key) { const v = S.mk(w * 1.5, h * 1.5), d = v.getContext('2d'), rr = S.rng(77); d.scale(1.5, 1.5); vgrad(d, w, 0, h, [[0, '#2a2140'], [0.45, '#1a1a2e'], [1, '#0e0e1a']]);
    // o placar por trás de tudo: colunas de nomes riscados
    for (let x = 14 * u, k = 0; x < w; x += 58 * u, k++) for (let y = (k % 2 ? 8 : 20) * u; y < h; y += 15 * u) { const q = (18 + rr() * 26) * u; d.fillStyle = alpha('#c8bce8', 0.05 + rr() * 0.06); d.fillRect(x, y, q, 4.4 * u); if (rr() < 0.4) { d.fillStyle = alpha('#ff5a4a', 0.16); d.fillRect(x - 3 * u, y + 1.6 * u, q + 6 * u, 1.3 * u); } }
    d.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = P[i], b = P[i + 1], on = s.rank > D.ULT + i; for (const [wd, col] of [[13, INK], [9, on ? '#5a4a3a' : '#2a2836'], [2.4, on ? '#ffc24d' : '#4a4860']]) { d.strokeStyle = col; d.lineWidth = wd * u; d.setLineDash(wd < 3 ? [9 * u, 9 * u] : []); d.beginPath(); d.moveTo(a[0] * w, a[1] * h); const mx = (a[0] + b[0]) / 2 * w, my = (a[1] + b[1]) / 2 * h; w > h ? d.bezierCurveTo(mx, a[1] * h, mx, b[1] * h, b[0] * w, b[1] * h) : d.bezierCurveTo(a[0] * w, my, b[0] * w, my, b[0] * w, b[1] * h); d.stroke(); } d.setLineDash([]); }
    P.forEach(([x, y], i) => { const X = x * w, Y = y * h, r = 52 * u, on = s.rank >= D.ULT + i; lum(d, X, Y, r * 1.9, PAL[i], on ? 0.5 : 0.12); ell(d, X, Y + 6 * u, r + 5 * u, r * 0.78 + 5 * u, 'rgba(0,0,0,.5)'); d.save(); d.beginPath(); d.ellipse(X, Y, r, r * 0.78, 0, 0, TAU); d.clip(); d.save(); d.translate(X - r * 1.35, Y - r * 0.8); vista(d, r * 2.7, r * 1.66, D.ULT + i, 2, S.rng(i * 9 + 3)); d.restore(); if (!on) { d.fillStyle = 'rgba(12,12,24,.82)'; d.fillRect(X - r, Y - r, r * 2, r * 2); } d.restore(); d.lineWidth = 5 * u; d.strokeStyle = INK; d.beginPath(); d.ellipse(X, Y, r, r * 0.78, 0, 0, TAU); d.stroke(); d.lineWidth = 2.6 * u; d.strokeStyle = on ? PAL[i] : '#4a4860'; d.stroke(); });
    mapBg = { key, v }; }
  c.drawImage(mapBg.v, 0, 0, w, h); const q = s.rank - D.ULT; if (q >= 0 && q < 5 && !s.flags.lista) { const [x, y] = P[q], k = (t * 0.7) % 1; c.globalAlpha = 1 - k; c.strokeStyle = PAL[q]; c.lineWidth = 3 * u; c.beginPath(); c.ellipse(x * w, y * h, (52 + k * 26) * u, (52 + k * 26) * 0.78 * u, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  for (let i = 0; i < 14; i++) { const k = (t * 0.05 + i * 0.083) % 1, x = (i * 0.618 % 1) * w + sin(t + i) * 14, y = h * (1.05 - k * 1.1); c.save(); c.translate(x, y); c.rotate(sin(t * 1.4 + i) * 0.8); c.globalAlpha = 0.5 * sin(k * PI); c.fillStyle = '#fff0d8'; c.fillRect(-4 * u, -2.7 * u, 8 * u, 5.4 * u); c.restore(); } c.globalAlpha = 1;
}

// ---------- despertar das armas ----------
export const AWN = [['Centelha', 'O fio da arma acende'], ['Guarda Aberta', 'A guarda se abre em asas'], ['Segundo Corte', 'O golpe que fecha a sequência solta mais um corte'], ['Órbita', 'Cristais giram em volta, e o segundo corte dói mais'], ['Forma Verdadeira', 'De tempos em tempos a forma verdadeira cai em cima do inimigo']];
const look = (i, n) => R.itemLook({ ...i, aw: n }), pr = (c, ok) => `<span class="price">${ic('cash')}${R.fmt(c.cash)}</span><span class="price">${ic('ess')}${R.fmt(c.ess)}</span>`;
export function awBox(i) {
  if (D.ITEMS[i.k].t !== 'w') return ''; const s = K_S(), n = i.aw || 0, m = R.awMax(s), full = n >= R.AW_MAX;
  return `<button class="awb ${n ? 'on' : ''}" data-a="awk" data-v="${i.id}" style="--k:${D.ITEMS[i.k].c1}"><span class="awp">${Array.from({ length: R.AW_MAX }, (_, j) => `<i class="${j < n ? 'on' : j < m ? 'can' : ''}"></i>`).join('')}</span><span class="grow"><b>${n ? AWN[n - 1][0] : 'Despertar'}</b><small>${full ? 'A arma chegou à forma verdadeira' : n < m ? `Próxima forma: ${AWN[n][0]}` : R.AW_OPEN[n]}</small></span>${ic(full ? 'check' : n < m ? 'next' : 'lock')}</button>`;
}
export function awSheet(i) {
  const s = K_S(), n = i.aw || 0, m = R.awMax(s), full = n >= R.AW_MAX, c = !full && R.awCost(i), ok = n < m, D1 = full ? n : n + 1, from = s.inv.filter(o => o !== i && (o.aw || 0) > n).sort((a, b) => b.aw - a.aw)[0];
  return `<div class="awh" style="--k:${D.ITEMS[i.k].c1}"><div class="stand r${R.itemRank(i)}">${cv(`item:${i.k}:${look(i, D1)}`, '', 1)}</div><small>${full ? 'Forma final' : n ? `Agora: ${AWN[n - 1][0]}` : 'Ainda adormecida'}</small><h2>${AWN[D1 - 1][0]}</h2><p>${AWN[D1 - 1][1]}</p></div>
  <div class="aws">${AWN.map(([t], j) => `<span class="${j < n ? 'on' : j === n ? 'nx' : ''} ${j < m ? '' : 'lk'}">${cv(`item:${i.k}:${look(i, j + 1)}`)}<b>${t}</b></span>`).join('')}</div>
  ${full ? '' : `<div class="cmp awc"><span>${R.fmt(R.powOf(s, i))}</span> → <b class="gold">${R.fmt(R.powOf(s, { ...i, aw: n + 1 }))}</b><span>de dano</span></div>${ok ? K.btn(`Despertar ${pr(c)}`, 'awGo', { v: i.id, c: 'gold big', k: 'w100', off: !R.canPay(s, c) }) : `<p class="need">${ic('lock')}${R.AW_OPEN[n]}</p>`}`}
  ${from ? `<div class="box deep awx"><div class="row">${K.tile(from, { a: 'item' })}<span class="grow"><b>Passar o despertar</b><small>${R.itemName(from)} volta ao normal, e esta fica com as ${from.aw} formas. Custa menos da metade.</small></span></div>${K.btn(`Passar ${pr(R.passCost(from, i))}`, 'awPass', { v: `${from.id}|${i.id}`, k: 'w100', off: !R.canPay(s, R.passCost(from, i)) })}</div>` : ''}`;
}

// ---------- poções ----------
const mx = m => '×' + String(m).replace('.', ','), us = n => `${n} ${n > 1 ? 'usos' : 'uso'}`, NMP = { cash: 'Cash', exp: 'EXP', forca: 'Força' };
export const potRow = mode => { const s = K_S(), L = R.potKinds(mode).flatMap(k => s.pots[k] ? [1, 2].filter(l => s.pots[k].u[l - 1]).map(l => [k, l]) : []); return `<div class="ptr" data-m="${mode}">${L.length ? `<small>Poções nesta partida</small><div>${L.map(([k, l]) => { const on = s.pots[k].on === l; return `<button class="po ${k} ${on ? 'on' : ''}" data-a="potUse" data-v="${k}:${l}" aria-pressed="${on}">${ic(on ? 'check' : 'potion')}<b>${NMP[k]} ${mx(D.potMul(k, l))}</b><small>${on ? `ligada · ${us(s.pots[k].u[l - 1])}` : us(s.pots[k].u[l - 1])}</small></button>`; }).join('')}</div>` : ''}</div>`; };
export function potShop() {
  const s = K_S(), P = { cash: ['Mais cash por inimigo e por vitória', 'gold'], exp: ['Mais EXP: sobe de nível mais rápido', 'mint'], forca: ['Mais dano seu na luta inteira', 'bad'] };
  return `<p class="lead">Poção comprada fica guardada. Ligue a que quiser: ela vale até acabar, e cada partida gasta um uso. Castelo e Abismo gastam mais um a cada 10 andares.</p>${Object.entries(D.POTIONS).map(([k, p]) => { const z = s.pots[k]; return `<div class="sec">${NMP[k]} <small>${P[k][0]}</small></div>${[1, 2].map(l => { const n = z?.u[l - 1] || 0, on = z?.on === l; return `<div class="pshelf po ${k} ${on ? 'on' : ''}"><div class="ptop">${ic('potion')}<span class="grow"><b>${mx(D.potMul(k, l))}</b><small>${n ? `${us(n)} guardados` : 'Nenhuma guardada'}</small></span>${n ? `<button class="ptg ${on ? 'on' : ''}" data-a="potUse" data-v="${k}:${l}" aria-pressed="${on}">${on ? `${ic('check')}Ligada` : 'Ligar'}</button>` : ''}</div><div class="pbuy">${p.opts.map(([m, q, g], i) => D.potLv(k, m) === l ? `<button data-a="pot" data-v="${k}:${i}"><b>+${q}</b><small>usos</small><span class="price">${ic('gems')}${g}</span></button>` : '').join('')}</div></div>`; }).join('')}`; }).join('')}`;
}

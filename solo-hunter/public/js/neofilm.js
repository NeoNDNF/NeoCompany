// A história do mundo novo: o rei velho, a traição, os traidores de joelhos e o trono quebrado.
import * as S from './sprites.js';
import * as D from './data.js';
import * as N from './neo.js';
import * as X from './neorules.js';
import * as K from './kit.js';
import { hunterBig } from './scenes.js';
import { FILM, shots, frame, walk, bow, fill, seg, lin, hall } from './ruinfilm.js';
import { F, L, at, lum, el, vgrad, cl, ease } from './ruintale.js';
import { homeCamp } from './lastfilm.js';
import { A, card, commit } from './app.js';
import { sfx } from './audio.js';
import { cine, fade, mark, choice, emperor } from './lives.js';
import { play } from './play.js';
import { go } from './screens.js';
import { t as tx } from './i18n.js';

const TAU = Math.PI * 2, { sin, cos, min, max, abs, PI, floor } = Math, { mix, lite, dark, alpha, INK } = S, { ic, btn, cv, sheet, shut, actions } = K;
const boss = (c, b, x, y, s, t, fl = 1, spd = 2.4) => { const sp = S.sprite(b, floor(t * spd) % 8, '', 3); S.blit(c, sp, x, y, fl, s / 3, s / 3 * (1 + 0.012 * sin(t * 2))); };
const SHOT = {}; // o corpo inteiro virado silhueta
const shape = (id, w, h, draw7, col) => { let v = SHOT[id]; if (!v) { v = SHOT[id] = S.mk(w, h); } const d = v.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, h); draw7(d); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-atop'; d.fillStyle = col; d.fillRect(0, 0, w, h); return v; };
const eyes = (c, x, y, s, col, k = 1, t = 0) => { const b = abs(sin(t * 0.9 + x)) < 0.06 ? 0.15 : 1; lum(c, x, y, 26 * s, col, 0.9, k * 0.8); for (const d of [-1, 1]) { c.globalAlpha = k; c.fillStyle = col; c.beginPath(); c.ellipse(x + d * 6.5 * s, y, 3.8 * s, 2 * s * b, d * 0.25, 0, TAU); c.fill(); } c.globalAlpha = 1; };
const rainy = (c, w, h, t, q, n = 90, col = 'rgba(180,205,230,.4)') => { c.strokeStyle = col; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < n; i++) { const x = (i * 0.618 % 1) * w * 1.1, y = ((t * 1.6 + i * 0.373) % 1) * h * 1.1 - 20; c.moveTo(x, y); c.lineTo(x - 5 * q, y + 20 * q); } c.stroke(); };
const night = (c, w, gy, t, a = 1, spin = 0) => { const R = S.rng(77); for (let i = 0; i < 80; i++) { let x = R() * w, y = R() * gy * 0.9; if (spin) { const dx = x - w / 2, dy = y - gy, r = Math.hypot(dx, dy), g = Math.atan2(dy, dx) + spin; x = w / 2 + cos(g) * r; y = gy + sin(g) * r; } c.globalAlpha = a * (0.25 + 0.6 * abs(sin(t * 0.7 + i))); c.fillStyle = i % 5 ? '#fff' : '#ffd9a0'; c.fillRect(x, y, 1.5, 1.5); } c.globalAlpha = 1; };
export const oldCard = () => { const c = structuredClone(A.S.neo ? pastCard() : emperor()); Object.assign(c.look, { hair: 3, hairc: 4, velho: 1, hood: 7, hk: '', gk: '', pw: [], au: 0, ws: 0, tw: '' }); return c; };
const pastCard = () => { const c = structuredClone(card()); Object.assign(c.look, { fit: 9, cape: 12, hood: 7, ta: '', hk: '', gk: '', pw: [] }); Object.assign(c, { wk: 'trono', wcls: D.ITEMS.trono?.cls || 'espada', wstar: 1, w2: null }); return c; };
export const newCard = () => { const c = structuredClone(card()); Object.assign(c, { ak: 'trapo7', wk: 'galho', wcls: D.ITEMS.galho.cls, wstar: 0, w2: null, lvl: 1 }); Object.assign(c.look, { fit: 0, cape: 0, hood: 0, tw: '', ta: '', ws: 0, au: 0, hk: '', gk: '', pw: [] }); return c; };
const Q = (w, h) => min(w / 400, h / 620) * (w > h ? 1.25 : 1);
const TRA = N.KING.map(k => k.b), EYES = ['#ffb84a', '#8fbcff', '#ff6a8a', '#e8e0f0', '#ff7a4a', '#c79bff'];

// ---------- 1. O rei velho ----------
function velho(c, w, h, t, o) {
  const q = Q(w, h), cx = w / 2;
  shots(c, w, h, t, [
    [0, 7, (u, z) => { // as estações passam em volta da mesma fogueira
      homeCamp(c, w, h, t, o.me, o.team.slice(0, 4).map(b => ({ b, star: 1 })), 5, 1); const s = z / 7 * 4, P = ['#ff9ac0', '#ffd24a', '#e8783a', '#dfe9f5'], i = min(3, floor(s)), k = s - i; c.save(); c.globalCompositeOperation = 'soft-light'; fill(c, w, h, P[i], 0.75); if (i < 3) fill(c, w, h, P[i + 1], k * 0.75); c.restore(); for (let j = 0; j < 40; j++) { const v = (t * (i > 2 ? 0.12 : 0.17) + j * 0.137) % 1, x = (j * 0.618 % 1) * w + sin(t * 1.3 + j) * 22 * q, y = v * h * 1.1; at(c, x, y, i > 2 ? 0 : t * 2 + j, q, () => { c.globalAlpha = sin(v * PI); F(c, i > 2 ? el(0, 0, 2.2, 2.2) : 'M-4 0C-2 -4 3 -4 5 0C3 3 -2 3 -4 0z', i > 2 ? '#fff' : [P[i], lite(P[i], 0.3), dark(P[i], 0.2)][j % 3]); c.globalAlpha = 1; }); }
    }],
    [7, 12.6, (u, z) => { // de perto: a barba branca e a mão que não para
      const gy = h * 0.72; hall(c, w, h, t, gy, q, { night: 0.7 }); lum(c, w * 0.5, h * 0.42, 260 * q, '#ff9a4a', 0.5, 0.7); for (let i = 0; i < 6; i++) eyes(c, w * [0.1, 0.24, 0.38, 0.66, 0.8, 0.93][i], h * [0.4, 0.33, 0.37, 0.34, 0.4, 0.36][i], 1.1 * q, EYES[i], seg(z, 2.6 + i * 0.2, 4), t + i); hunterBig(c, cx - 18 * q, h * 0.99, (5.4 + 0.3 * u) * q, o.old, t, 1, { wave: 0.012 * sin(t * 46) + 0.05 * max(0, sin(t * 1.7)) });
    }],
    [12.6, 19, (u, z) => { // ninguém reparou nas sombras, porque sombra não envelhece
      const gy = h * 0.66; hall(c, w, h, t, gy, q, { night: 1, dead: 1 }); const k = ease(z / 6); fill(c, w, h, '#06030c', 0.45); TRA.forEach((b, i) => { const s = i % 2 ? 1 : -1, n = floor(i / 2), x = cx + s * (92 + n * 58 - 14 * k) * q, y = gy + (24 + n * 42) * q; const v = shape('t' + i, 260, 260, d => { d.translate(130, 236); boss(d, b, 0, 0, 1.75, t + i, -s); }, '#0c0616'); const z7 = (0.92 + 0.2 * k) * q; c.drawImage(v, x - 130 * z7, y - 236 * z7, 260 * z7, 260 * z7); eyes(c, x, y - 176 * z7, 0.9 * q, EYES[i], seg(z, i * 0.25, 1 + i * 0.25), t); }); lum(c, cx, gy + 20 * q, 120 * q, '#ff9a4a', 0.7, 0.8); hunterBig(c, cx - 6 * q, gy + 86 * q, 2.2 * q, o.old, t, 1, { wave: 0.02 * sin(t * 40) });
    }]
  ]);
  frame(c, w, h, [[0.8, 3.4, 'Foram anos bons.'], [3.8, 6.7, 'Depois foram muitos.'], [7.6, 9.8, 'A mão começou a tremer.'], [10, 12.3, 'A das sombras, não.'], [13.2, 15.6, 'Toda força que saía de você ia para algum lugar.'], [16, 18.6, 'E elas pararam de se ajoelhar tão rápido.']], t); fill(c, w, h, '#040203', max(1 - lin(t, 0, 0.8), lin(t, 18.4, 19)));
}

// ---------- 2. A traição ----------
function blade(c, x, y, s, k) { at(c, x, y, 0, s, () => { const l = 62 * k; if (l < 1) return; lum(c, l * 0.6, 0, 60 * k, '#ff3a5a', 0.9); S.S(c, `M0 -4.6L${l - 13} -4L${l} 0L${l - 13} 4L0 4.6z`, '#dfe6f2', { lw: 1.5 }); L(c, `M0 0L${l - 9} 0`, '#8a94a8', 1.4); L(c, `M1 -3L${l * 0.7} -2.4`, '#ff4a62', 1.8); }); }
function traicao(c, w, h, t, o) {
  const q = Q(w, h), cx = w / 2, HIT = 10.4;
  shots(c, w, h, t, [
    [0, 5.6, (u, z) => { // ele venceu. Está cansado.
      const gy = h * 0.6, k = 1.05 + 0.12 * u; c.translate(cx, gy); c.scale(k, k); c.translate(-cx, -gy); hall(c, w, h, t, gy, q, { night: 0.8, dead: 1 }); TRA.slice(0, 5).forEach((b, i) => { const x = w * [0.1, 0.9, 0.24, 0.77, 0.5][i], y = gy + [30, 26, 12, 14, 6][i] * q; boss(c, b, x, y, 1.9 * q, t + i, x < cx ? 1 : -1); }); fill(c, w, h, '#0a0412', 0.34); for (let i = 0; i < 5; i++) at(c, w * [0.2, 0.36, 0.7, 0.86, 0.55][i], gy + [120, 96, 104, 134, 150][i] * q, 0.2 - i * 0.1, q * 1.4, () => { S.S(c, 'M-16 0L-12 -6L10 -7L16 0L8 4L-10 4z', '#3a4450', { lw: 1.5 }); L(c, 'M14 -2L30 -5', '#8a94a0', 2.6); }); const br = 1 + 0.018 * sin(t * 3.4); c.save(); c.translate(cx, gy + 108 * q); c.scale(1, 0.93 * br); hunterBig(c, 0, 0, 2.8 * q, o.old, t, 1, { lean: 0.14 }); c.restore();
    }],
    [5.6, 9.8, (u, z) => { // a primeira chega por trás
      const gy = h * 0.7; vgrad(c, w, 0, h, [[0, '#120818'], [0.6, '#3a142a'], [1, '#08040a']]); lum(c, cx, h * 0.4, 300 * q, '#c2324a', 0.5); const y = h * 0.92, v = shape('caim', 420, 460, d => { d.translate(210, 430); boss(d, 'caim', 0, 0, 2.85, t); }, '#0a0512'), s = (1.35 + 0.35 * ease(u)) * q; c.globalAlpha = cl(z / 1.6); c.drawImage(v, cx - 210 * s - 34 * q, y - 430 * s, 420 * s, 460 * s); c.globalAlpha = 1; eyes(c, cx - 28 * q, y - 290 * s, 1.7 * q, '#c79bff', seg(z, 0.7, 1.8), t); hunterBig(c, cx + 34 * q, y, 3.5 * q, o.old, t, 1, { lean: 0.1, bare: 1 });
    }],
    [9.8, 15.2, (u, z) => { // a espada no peito
      const f = t - HIT, sh = f > 0 && f < 0.5 ? (0.5 - f) * 18 * q : 0, y = h * 0.76, k = (4.3 + 0.3 * u) * q; c.translate(sin(t * 91) * sh, cos(t * 77) * sh); vgrad(c, w, 0, h, [[0, '#2a0410'], [0.5, '#a8142c'], [1, '#1c0308']]); c.fillStyle = '#ffb0a0'; c.beginPath(); c.arc(cx, h * 0.4, 118 * q, 0, TAU); c.fill(); lum(c, cx, h * 0.4, 330 * q, '#ff4a4a', 0.9); const lean = f > 0 ? 0.1 * ease(f / 0.25) - 0.05 * ease(f / 3) : 0, kk = f > 0 ? cl(f / 0.12) : 0, X0 = cx + 2 * q, v = shape('hit', 760, 900, d => { d.translate(330, 860); hunterBig(d, 0, 0, 8.6, o.old, 0.4, 1, { bare: 1, lean }); }, '#0a0306'), s = k / 8.6; const cv7 = shape('caimh', 640, 700, d => { d.translate(300, 670); boss(d, 'caim', 0, 0, 5, 0.4, 1, 0); }, '#42081a'), s2 = (0.8 + 0.05 * u) * q; c.fillStyle = '#0a0306'; c.fillRect(-20, y - 3 * q, w + 40, h); c.drawImage(cv7, X0 - 74 * q - 300 * s2, y - 670 * s2, 640 * s2, 700 * s2); eyes(c, X0 - 70 * q, y - 500 * s2, 1.8 * q, '#e0c4ff', 1, 0.5); c.drawImage(v, X0 - 330 * s, y - 860 * s, 760 * s, 900 * s); blade(c, X0 + 3 * k, y - 20 * k, k / 2.6, kk); if (f > 0) { for (let i = 0; i < 26; i++) { const g = f - (i % 5) * 0.02, a = (i / 26 - 0.5) * 1.9, d = g * (70 + i % 7 * 26) * q; if (g < 0 || g > 1.6) continue; c.globalAlpha = 1 - g / 1.6; at(c, X0 + 14 * k + cos(a) * d * 1.4, y - 20 * k + sin(a) * d + 60 * g * g * q, a, q * (1.2 - g * 0.5), () => F(c, 'M-7 0L0 -2.4L9 0L0 2.4z', i % 3 ? '#ffd0c8' : '#fff')); } c.globalAlpha = 1; fill(c, w, h, '#fff', 0.9 - f * 3); }
    }, '#14030a'],
    [15.2, 20.2, (u, z) => { // no escuro, a coroa partida em seis
      c.fillStyle = '#030106'; c.fillRect(0, 0, w, h); TRA.forEach((b, i) => { const a = -PI / 2 + i / 6 * TAU, r = (92 + 34 * ease(z / 4)) * q, x = cx + cos(a) * r * (w > h ? 1.7 : 1), y = h * 0.44 + sin(a) * r * 1.1; eyes(c, x, y, 1.6 * q, EYES[i], seg(z, 0.2 + i * 0.14, 0.9 + i * 0.14) * (1 - seg(z, 4.2, 5)), t + i); const m = ease((z - 1.6) / 1.8), px = cx + (x - cx) * m * 0.82, py = h * 0.44 + (y + 30 * q - h * 0.44) * m * 0.82; at(c, px, py, i * 0.6 * m, q * (1.5 - 0.5 * m), () => { lum(c, 0, 0, 30, '#ffd24a', 0.8, 1 - m * 0.4); S.S(c, `M-9 6L-10 -4L-4 1L0 -12L4 1L10 -4L9 6z`, '#ffcf4a', { lw: 1.4 }); }); });
    }, '#030106'],
    [20.2, 26.8, (u, z) => { // séculos
      const gy = h * 0.66, k = ease(z / 6.4), day = (z * 1.7) % 1; vgrad(c, w, 0, gy + 6, [[0, mix('#0a0d22', '#3a5a8a', sin(day * PI) * 0.6)], [1, mix('#3a2a5a', '#e89a6a', sin(day * PI) * 0.7)]]); night(c, w, gy, t, 1 - sin(day * PI) * 0.8, z * 0.9); const sx = w * (day * 1.4 - 0.2), sy = gy - sin(day * PI) * h * 0.44; lum(c, sx, sy, 70 * q, '#ffe0a0', 0.9); c.fillStyle = '#fff0c8'; c.beginPath(); c.arc(sx, sy, 15 * q, 0, TAU); c.fill(); const G = S.rng(31); for (let i = 0; i < 14; i++) { const x = G() * w, H7 = (60 + G() * 150) * q * (1 - k * (0.35 + 0.6 * G())), ww = (18 + G() * 26) * q; c.fillStyle = mix('#2a2440', '#182420', k); c.beginPath(); c.moveTo(x, gy + 4); c.lineTo(x, gy - H7); c.lineTo(x + ww * 0.4, gy - H7 * (1 + 0.1 * (1 - k))); c.lineTo(x + ww * 0.7, gy - H7 * (1 - 0.35 * k)); c.lineTo(x + ww, gy - H7 * (1 - 0.6 * k)); c.lineTo(x + ww, gy + 4); c.fill(); } vgrad(c, w, gy, h, [[0, mix('#4a3a5a', '#3a5a40', k)], [0.4, mix('#2a2034', '#20382a', k)], [1, '#080a0c']]);
      at(c, cx, gy + 96 * q, 0, 1.5 * q, () => { S.S(c, `M-2.8 4L-3.4 -44L3.4 -44L2.8 4z`, mix('#c8d2e0', '#8a7a5a', k), { lw: 1.7 }); S.S(c, 'M-13 -44L13 -44L11 -50L-11 -50z', mix('#e0b050', '#7a6a3a', k), { lw: 1.6 }); S.S(c, 'M-3 -50L-2.600 -66L2.600 -66L3 -50z', '#4a3a30', { lw: 1.5 }); for (let i = 0; i < 9; i++) { const g = cl(k * 1.8 - i * 0.1); if (g > 0) at(c, (i % 2 ? 1 : -1) * 3.4, -4 - i * 5, (i % 2 ? 0.6 : -0.6), g, () => { F(c, 'M0 0C5 -7 12 -6 14 -2C10 3 4 3 0 0z', i % 3 ? '#4f8a4a' : '#6faa5a'); }); } for (let i = 0; i < 12; i++) { const g = cl(k * 1.5 - 0.1 - i * 0.05); L(c, `M${-34 + i * 6} 6Q${-35 + i * 6} ${6 - 9 * g} ${-38 + i * 6 + sin(t + i) * 2} ${6 - 16 * g}`, i % 2 ? '#5a9a52' : '#3f7a44', 2); } });
    }, '#030106'],
    [26.8, 32.4, (u, z) => { // a vala
      const gy = h * 0.6; S.landscape(c, w, gy + 6, N.NB, t, null); vgrad(c, w, gy, h, [[0, '#4a3848'], [0.3, '#2c222e'], [1, '#0c090e']]); fill(c, w, h, '#0a1020', 0.28); at(c, w * 0.5, gy + 120 * q, 0, q, () => { F(c, el(0, 8, 150, 34), '#1a141c'); F(c, el(0, 12, 132, 25), '#33465a'); for (let i = 0; i < 3; i++) { const r = (t * 0.6 + i / 3) % 1; c.globalAlpha = 1 - r; L(c, el(-40 + i * 44, 12 + i % 2 * 7, 26 * r, 7 * r), '#9ac0dc', 1.4); } c.globalAlpha = 1; }); const up = ease((z - 1.7) / 2); c.save(); c.translate(w * 0.5 - 10 * q, gy + 122 * q); c.rotate(-1.35 * (1 - up)); hunterBig(c, 0, 0, 2.5 * q, o.novo, t, 1, { bare: 1, air: up < 0.9 }); c.restore(); rainy(c, w, h, t, q);
    }, '#e8eef8'],
    [32.4, 38, (u, z) => { const gy = h * 0.66, k = 1.16 - 0.12 * ease(u); c.translate(cx, gy); c.scale(k, k); c.translate(-cx, -gy); S.landscape(c, w, gy + 6, N.NB, t, null); vgrad(c, w, gy, h, [[0, '#4a3a4a'], [0.4, '#251c28'], [1, '#08060a']]); walk(c, o.novo, cx - (90 - 84 * ease(u)) * q, gy + 90 * q, 2.4 * q, t, 1, z < 4.6 ? 6 : 0.001); rainy(c, w, h, t, q, 50); }]
  ]);
  frame(c, w, h, [[0.8, 3, 'Você venceu. Como sempre.'], [3.3, 5.3, 'Levou o dobro do tempo.'], [6.2, 9.5, 'A primeira sombra que você levantou chegou perto para ajudar.'], [11.2, 14.7, '“Você demorou demais para morrer.”'], [15.9, 19.6, 'Dividiram a sua força como quem divide comida.'], [20.9, 22.6, 'Cem anos.'], [22.8, 24.4, 'Trezentos.'], [24.6, 26.5, 'O seu nome virou uma palavra que ninguém usa.'], [27.4, 29, 'E aí você abriu os olhos.'], [29.3, 32, 'Sem coroa. Sem arma. Sem sombra.'], [32.9, 34.6, 'Desta vez, sozinho.'], [34.8, 37.7, 'Reencarnação', 1]], t); fill(c, w, h, '#040203', max(1 - lin(t, 0, 0.6), lin(t, 37.4, 38)));
}

// ---------- 3. O traidor de joelhos ----------
const PLEA = ['“Eu vi você voltar. Vi antes de todo mundo. Me deixa vigiar para você outra vez?”', '“Eu fiz o muro para ninguém mais te ferir. Manda abrir, meu rei. Eu abro.”', '“Guardei a sua camisa. Costurei o buraco da espada. Olha. Quase não aparece.”', 'Ele abre a boca pela primeira vez em séculos. Não sai nada.', '“Fica com a minha fome. Só não me deixa sozinha com ela.”', '“Eu só não queria que você morresse de velho. Rei não morre de velho.”'];
const kingAt = (c, k, x, y, q, kn, t) => { c.save(); c.translate(x, y); c.rotate(-0.17 * kn); boss(c, TRA[k], 0, 0, (4 - 0.75 * kn) * q, t * (1 - 0.6 * kn), -1); c.restore(); };
const field = (c, w, h, t, k, gy, q) => { const B = D.BIOMES[N.NB + k]; S.landscape(c, w, gy + 6, N.NB + k, t, null); vgrad(c, w, gy, h, [[0, B.f1], [0.35, B.f2], [1, '#07060a']]); };
function joelho(c, w, h, t, o) {
  const q = Q(w, h) * (w > h ? 0.7 : 1), gy = h * 0.6, cx = w * (w > h ? 0.42 : 0.5), z = 1.06 + 0.1 * ease(t / 6); c.save(); c.translate(cx, gy); c.scale(z, z); c.translate(-cx, -gy); field(c, w, h, t, o.k, gy, q); lum(c, cx + 60 * q, gy, 200 * q, EYES[o.k], 0.6, 0.6); kingAt(c, o.k, cx + 74 * q, gy + 56 * q, q, seg(t, 0.8, 2.2), t); hunterBig(c, cx - 92 * q, gy + 78 * q, 2.5 * q, o.me, t, 1); c.restore();
  frame(c, w, h, [[0.4, 2, D.BOSSES[TRA[o.k]].n + ' caiu.'], [2.5, 99, PLEA[o.k]]], t); fill(c, w, h, '#040203', 1 - lin(t, 0, 0.6));
}
function devora(c, w, h, t, o) {
  const q = Q(w, h) * (w > h ? 0.7 : 1), gy = h * 0.6, cx = w * (w > h ? 0.42 : 0.5), k = seg(t, 0.6, 3), col = EYES[o.k]; field(c, w, h, t, o.k, gy, q); fill(c, w, h, '#0a0408', 0.45 * k); const X0 = cx + 74 * q, Y0 = gy + 56 * q; c.save(); c.globalAlpha = 1 - k; kingAt(c, o.k, X0 + sin(t * 60) * 3 * q * k, Y0, q, 1, t); c.restore(); const HX = cx - 60 * q, HY = gy + 78 * q; lum(c, HX, HY - 60 * q, (90 + 150 * k) * q, col, 1, 0.4 + 0.6 * k); for (let i = 0; i < 70; i++) { const v = (t * 0.9 + i * 0.0373) % 1, s = cl(k * 3) * (1 - seg(t, 3.2, 4)); if (!s) break; const e = v * v, x = X0 + sin(i * 9) * 40 * q * (1 - v) + (HX + 16 * q - X0) * e, y = Y0 - (20 + i % 9 * 12) * q * (1 - e) - 58 * q * e - sin(v * PI) * 50 * q * sin(i * 3); c.globalAlpha = s * (1 - v * 0.6); c.fillStyle = i % 3 ? col : '#fff'; c.beginPath(); c.arc(x, y, (3.6 - 2.4 * v) * q, 0, TAU); c.fill(); } c.globalAlpha = 1; hunterBig(c, HX, HY, 2.7 * q, o.me, t, 1, { wave: 0.6 * k });
  frame(c, w, h, [[2, 4.4, 'O que era dele agora é seu.']], t); fill(c, w, h, '#fff', 0.5 - abs(t - 3.1) * 2); fill(c, w, h, '#040203', lin(t, 4.4, 5));
}
function passa(c, w, h, t, o) {
  const q = Q(w, h) * (w > h ? 0.7 : 1), gy = h * 0.6, cx = w * (w > h ? 0.42 : 0.5); field(c, w, h, t, o.k, gy, q); kingAt(c, o.k, cx + 40 * q, gy + 40 * q, q, 1, t); fill(c, w, h, '#0a0810', 0.3); const x = cx - 92 * q + (w * 0.5 + 170 * q) * ease(t / 5.4); walk(c, o.me, x, gy + 104 * q, 2.7 * q, t, 1, 6); frame(c, w, h, [[1, 4.3, 'Você nem diminuiu o passo.']], t); fill(c, w, h, '#040203', lin(t, 4.4, 5));
}

// ---------- 4. O trono ----------
const chair = (c, x, y, s, t, k = 0) => at(c, x, y, 0, s, () => { // k: 0 inteiro, 1 em pedaços
  const P = [['M-34 0L-30 -58L-20 -62L-18 0z', -1.2, -40, 60], ['M34 0L30 -58L20 -62L18 0z', 1.2, 44, 60], ['M-20 -8L-23 -96L-12 -122L0 -104L12 -122L23 -96L20 -8z', 0.5, 6, -70], ['M-24 2L-22 -26L22 -26L24 2z', -0.3, -8, 20], ['M-8 -112L0 -142L8 -112L0 -100z', 2.4, 30, -120]]; lum(c, 0, -60, 110, '#c79bff', 0.6, 1 - k);
  P.forEach(([d, r, dx, dy], i) => { c.save(); c.translate(dx * k * 1.5, dy * k + 130 * k * k * (i < 3 ? 1 : 0.6)); c.rotate(r * k); c.globalAlpha = 1 - max(0, k - 0.7) * 2; S.S(c, d, ['#3a2c50', '#3a2c50', '#4a3866', '#5a4678', '#ffcf4a'][i], { lw: 2 }); if (i === 2) S.S(c, 'M-13 -14L-15 -88L0 -100L15 -88L13 -14z', '#7a1428', { lw: 1.6 }); c.restore(); }); c.globalAlpha = 1;
});
function trono7(c, w, h, t, o) {
  const q = Q(w, h), cx = w / 2, BR = 13.6, T9 = ['zelador', 'portasete', 'alfaiate', 'sacristao', 'matilhao', 'mordomo', ...TRA];
  const legion = (gy, k, turn = 1) => { for (let r = 3; r >= 0; r--) for (let i = 0; i < 7; i++) { const x = cx + (i - 3) * (46 + r * 10) * q + (r % 2) * 20 * q, y = gy + (30 + (3 - r) * 34) * q; if (abs(x - cx) < 40 * q) continue; c.globalAlpha = 0.95; bow(c, T9[(i + r * 5) % 12], x, y, 0.95 * q, x < cx ? 1 : -1, t, k, o.me); } c.globalAlpha = 1; };
  shots(c, w, h, t, [
    [0, 6.4, (u, z) => { const gy = h * 0.55; S.landscape(c, w, gy + 6, N.NB + 5, t, null); vgrad(c, w, gy, h, [[0, '#3a2c4e'], [0.4, '#1c1428'], [1, '#07050b']]); chair(c, cx, gy + 12 * q, 1.05 * q, t); walk(c, o.me, cx, gy + (190 - 70 * ease(u)) * q, 2.7 * q, t, 1, z < 5 ? 5 : 0.001); }],
    [6.4, 12, (u, z) => { // um exército inteiro esperando ordem
      const gy = h * 0.46, k = 1.25 - 0.22 * ease(u); c.translate(cx, gy); c.scale(k, k); c.translate(-cx, -gy); S.landscape(c, w, gy + 6, N.NB + 5, t, null); vgrad(c, w, gy, h, [[0, '#3a2c4e'], [0.4, '#1c1428'], [1, '#07050b']]); chair(c, cx, gy + 8 * q, 0.95 * q, t); hunterBig(c, cx - 4 * q, gy + 40 * q, 1.7 * q, o.me, t, 1); legion(gy, seg(z, 0.6, 2.2));
    }],
    [12, 17.4, (u, z) => { const gy = h * 0.72, f = t - BR, sh = f > 0 && f < 0.7 ? (0.7 - f) * 14 * q : 0; c.translate(sin(t * 88) * sh, cos(t * 79) * sh); vgrad(c, w, 0, gy + 6, [[0, '#120c20'], [1, '#5a3a7a']]); vgrad(c, w, gy, h, [[0, '#3a2c4e'], [1, '#07050b']]); lum(c, cx + 40 * q, gy - 80 * q, 260 * q, '#c79bff', 0.7); chair(c, cx + 44 * q, gy + 18 * q, 1.7 * q, t, f > 0 ? ease(f / 1.6) : 0); hunterBig(c, cx - 84 * q, gy + 46 * q, 3.2 * q, o.me, t, 1, { wave: f < 0 ? -0.8 * ease(z / 1.2) : 1.4 * ease(f / 0.12) }); if (f > 0) { const a = 1 - f / 0.5; if (a > 0) { c.save(); c.globalAlpha = a; c.strokeStyle = '#fff'; c.lineWidth = 14 * q * a; c.lineCap = 'round'; c.beginPath(); c.arc(cx - 60 * q, gy - 40 * q, 130 * q, -1.4, 0.7); c.stroke(); c.restore(); } for (let i = 0; i < 30; i++) { const v = f / 1.8; if (v > 1) break; const g = i * 0.21 - 3; c.globalAlpha = 1 - v; at(c, cx + 44 * q + cos(g) * v * (80 + i % 6 * 30) * q, gy - 50 * q + sin(g) * v * 130 * q + 200 * v * v * q, i + f * 6, q, () => S.S(c, 'M-5 -3L4 -5L5 3L-4 4z', i % 4 ? '#5a4678' : '#ffcf4a', { lw: 1 })); } c.globalAlpha = 1; fill(c, w, h, '#fff', 0.8 - f * 4); } }],
    [17.4, 23, (u, z) => { const gy = h * 0.5; vgrad(c, w, 0, gy + 6, [[0, '#1c1a3a'], [0.6, '#7a5a8a'], [1, '#ffc89a']]); vgrad(c, w, gy, h, [[0, '#6a4a5e'], [0.4, '#2c2030'], [1, '#0a070c']]); for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const x = cx + (i - 3) * (46 + r * 12) * q, y = gy + (30 + r * 36) * q, d = seg(z, 1 + (i * 3 + r * 5) % 9 * 0.24, 2.4 + (i * 3 + r * 5) % 9 * 0.24); if (abs(x - cx) < 30 * q) continue; if (d < 1) { c.globalAlpha = 1 - d; bow(c, T9[(i + r * 5) % 12], x, y - 20 * d * q, 0.95 * q, x < cx ? 1 : -1, t, 1 - d, o.me); } c.globalAlpha = d * (1 - d) * 3; for (let j = 0; j < 4; j++) { c.fillStyle = '#e0c8ff'; c.beginPath(); c.arc(x + sin(j * 4 + t) * 12 * q, y - (20 + 60 * d + j * 12) * q, 2 * q, 0, TAU); c.fill(); } } c.globalAlpha = 1; walk(c, o.me, cx, gy + (60 + 130 * ease(u)) * q, (1.7 + 1.1 * u) * q, t, 1, 6); }],
    [23, 33, (u, z) => { const gy = h * 0.62; vgrad(c, w, 0, gy + 6, [[0, '#24385e'], [0.45, '#8a7ab0'], [0.8, '#ffb48a'], [1, '#ffe9b8']]); lum(c, w * 0.62, gy, 320 * q, '#fff0c0', 1); c.fillStyle = '#fff8dc'; c.beginPath(); c.arc(w * 0.62, gy - 12 * q, 52 * q, 0, TAU); c.fill(); const G = S.rng(5); c.fillStyle = '#5a5078'; c.beginPath(); c.moveTo(0, gy + 6); for (let x = 0; x <= 20; x++) c.lineTo(x / 20 * w, gy - (10 + G() * 46) * q * (x > 10 && x < 15 ? 0.3 : 1)); c.lineTo(w, gy + 6); c.fill(); vgrad(c, w, gy, h, [[0, '#c8a070'], [0.12, '#5a7a50'], [0.5, '#2c4434'], [1, '#0c1410']]); F(c, `M${w * 0.6} ${gy}C${w * 0.56} ${gy + 60 * q} ${w * 0.7} ${gy + 90 * q} ${cx - 60 * q} ${h}L${cx + 150 * q} ${h}C${w * 0.86} ${gy + 90 * q} ${w * 0.64} ${gy + 50 * q} ${w * 0.64} ${gy}z`, '#d8b888'); const k = ease(z / 9); walk(c, o.me, cx + (20 + 34 * k) * q, gy + (150 - 116 * k) * q, (2.7 - 1.7 * k) * q, t, 1, 5); for (let i = 0; i < 34; i++) { const v = (t * 0.06 + i * 0.137) % 1; c.globalAlpha = sin(v * PI) * 0.8; c.fillStyle = '#fff4c8'; c.beginPath(); c.arc((i * 0.618 % 1) * w + sin(t + i) * 14, h - v * h * 0.7, 1.6 * q, 0, TAU); c.fill(); } c.globalAlpha = 1; }]
  ]);
  frame(c, w, h, [[0.9, 3.4, 'A sua cadeira ainda estava quente.'], [3.7, 6.1, 'Você reinou nela uma vida inteira.'], [7, 9.4, 'Atrás de você, um exército inteiro esperava uma ordem.'], [9.7, 11.8, 'Você só tinha uma.'], [14.8, 17.2, '“Vão embora.”'], [18.2, 20.4, 'Ninguém mais se ajoelha.'], [20.7, 22.8, 'Nem para você.'], [24, 26.6, 'E o caminho continua.'], [27.4, 32, 'Solo Hunter', 1], [28.2, 32, 'Desta vez, solo de verdade.']], t); fill(c, w, h, '#040203', max(1 - lin(t, 0, 0.7), lin(t, 32.2, 33)));
}
Object.assign(FILM, {
  velho: { T: 19, music: 'oldking', paint: velho, cues: [[0.4, 'breath'], [7.4, 'breath'], [9.6, 'beat'], [10.4, 'beat'], [13, 'hush'], [16.2, 'breath']] },
  traicao: { T: 38, music: 'oldking', paint: traicao, cues: [[0.5, 'breath'], [2.6, 'breath'], [6, 'beat'], [7, 'beat'], [8, 'beat'], [8.8, 'beat'], [9.5, 'beat'], [10.4, 'swordin', [120, 40, 400]], [12.6, 'beat', 60], [14.2, 'beat', 40], [15.3, 'hush'], [16.8, 'q:crack'], [20.3, 'dissolve'], [27, 'ki:pick', 30], [28.6, 'breath'], [34.8, 'rank', [40, 40, 200]]] },
  joelho: { T: 5, music: 'oldking', paint: joelho, cues: [[1.1, 'kneel', 40]] },
  devora: { T: 5, music: null, paint: devora, cues: [[0.5, 'soulup'], [3, 'devour', [60, 40, 260]]] },
  passa: { T: 5, music: null, paint: passa, cues: [[0.4, 'ki:step6']] },
  trono7: { T: 33, music: 'ending', paint: trono7, cues: [[0.4, 'ki:step6'], [7, 'kneel', 30], [7.6, 'kneel'], [13.6, 'thronebreak', [120, 50, 500]], [18.4, 'dissolve'], [23.2, 'ki:peace'], [27.4, 'rank']] }
});
const O = () => ({ me: card(), old: oldCard(), novo: newCard() });
export const n7 = {
  film: (k, d, lock) => cine(k, { ...(k === 'velho' && !A.S.neo ? { me: emperor(), old: oldCard() } : O()), lock }, () => { d?.(); fade(); }),
  // O traidor pede para voltar. Não existe resposta certa; as duas pagam.
  king(k, next) {
    const o = { ...O(), k, team: [] }, Z = A.S.neo, end = () => { if (k < 5) { next(); return fade(); } Z.fl.fim = 1; mark('trono7'); commit(); cine('trono7', O(), () => { next(); fade(); }); };
    cine('joelho', o, () => choice([['devora', 'Devorar', 'O poder dele entra três vezes mais forte', 'claw'], ['passa', 'Passar reto', `Ele larga a coroa no chão: 60 gems e ${40 + k * 40} de éter`, 'boot']], c => { if (c === 'devora') Z.pw[TRA[k]].n += 2; else { A.S.gems += 60; Z.eter += 40 + k * 40; Z.fl['pass' + k] = 1; } commit(); cine(c, o, end); })); return true;
  }
};

// ---------- a porta de entrada ----------
actions.fallInfo = () => { const s = A.S, n = s.shadows.length; sheet(`<div class="hero-land">${cv('hall', '', 1)}<h2>O tempo passa</h2></div><p class="lead">Todos os mundos estão em paz e não sobrou ninguém para enfrentar. Só o tempo.</p><div class="box gold" style="margin:.8rem 0"><b>Um jogo inteiro começa aqui</b><p>Nível sem limite, 30 ranks novos e depois deles o Eterno, seis reinos, minas, colossos, caçadas e um Abismo sem fundo. Em meia hora você passa do poder que tem hoje.</p></div><div class="box deep"><b>${ic('warn')} O que muda para sempre</b><p style="margin-top:.3rem">Você perde ${n > 1 ? `as suas ${n} sombras` : 'as suas sombras'} e não vai ter outras. As armas, as armaduras e as moedas de hoje ficam num túmulo que você pode abrir mais tarde. O nível volta a 1.</p><p style="margin-top:.4rem"><b class="mint">Ficam com você:</b> gems, visuais, títulos, conquistas e o cartão de caçador.</p></div><p class="dim" style="font-weight:600;margin:.6rem 0">Não tem pressa. O mundo de hoje continua aqui enquanto você não começar.</p><div class="row">${btn('Ainda não', 'shut')}${btn('Continuar', 'fallAsk', { c: 'gold', i: 'crown' })}</div>`); };
actions.fallAsk = () => sheet(`<h2>Tem certeza?</h2><p class="lead">Depois desta noite as suas sombras não voltam. Este é o último momento em que dá para parar.</p><div class="row" style="margin-top:1rem">${btn('Voltar', 'fallInfo')}${btn('Deixar o tempo passar', 'fallGo', { c: 'red' })}</div>`, { c: 'small', w: 'mid' });
actions.fallGo = () => { if (!X.canFall(A.S)) return; shut(true); n7.film('velho', () => play.start({ mode: 'neo', pl: 'velho' }), 1); };
// A luta acabou. A cena não pode ser pulada, e quem fecha o jogo no meio volta para ela: o mundo só vira depois do fim.
export function fallen7() {
  const s = A.S; if (!X.canFall(s)) return go('hub', null, true); s.flags.rei7 = 1; commit(); const old = oldCard(), me = card(), novo = newCard(); Object.assign(novo.look, { tw: '', ta: '' });
  cine('traicao', { me, old, novo, lock: 1 }, () => { X.reincarnate(s); delete s.flags.rei7; for (const k of ['velho', 'traicao']) mark(k); commit(); go('hub', null, true); fade(); sheet(`<div class="stand" style="--c:#9aa6b0">${cv('item:galho:0', '', 1)}</div><h2 style="text-align:center">${D.ITEMS.galho.n}</h2><p class="saying">“É o que tinha na vala.”</p><p class="lead">O mundo não lembra de você, e as sombras que te mataram agora são reis. Os ranks de antes não valem mais nada.</p><p class="lead" style="margin:.5rem 0 1rem">O botão grande da fogueira sempre mostra o melhor lugar para ir agora. O resto está no Mapa.</p>${btn('Levantar', 'shut', { c: 'red big', k: 'w100', i: 'sword' })}`); sfx('claim'); });
}
// O que ele fala sozinho enquanto luta. Ninguém responde.
const TALK = [[2.6, 'Já fui mais rápido.'], [9, 'Podem ajudar, se quiserem.'], [16, '…'], [26, 'Caim? Está me ouvindo?'], [38, 'Só mais um pouco.'], [52, 'Antes eu fazia isso dormindo.'], [68, 'Cansei.']];
export const old7 = { i: 0, b: 0, begin(r) { this.i = 0; this.low = 0; this.b = 4; const s = A.S, T = s.team.map(id => s.shadows.find(z => z.id === id)?.b).filter(Boolean); const P = r.players[0]; r.wit = ['caim', ...T, 'bastiao', 'fera', 'mudo', 'linho', 'vesga'].filter((b, i, a) => a.indexOf(b) === i).slice(0, 7).map((b, i) => ({ b, x: P.x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 70, y: P.y - 215 + Math.ceil(i / 2) * 20 })); },
  tick(r, v, me, dt) { const t = r.t; if (me.hp < me.max * 0.3) { me.hp = me.max * 0.45; me.ifr = 1; if (!this.low) { this.low = 1; const q = v.vis[me.id] ||= {}; q.say = 2.4; q.sayS = tx('Ainda não.'); } } if (TALK[this.i] && t > TALK[this.i][0]) { const q = v.vis[me.id] ||= {}; q.say = 2.6; q.sayS = tx(TALK[this.i++][1]); } if ((this.b -= dt) < 0) { this.b = 5.5; sfx('breath'); } } };


// A nota da 8.0: as páginas dela. Quem folheia é lastnote.js.
import * as D from './data.js';
import * as N from './neo.js';
import * as S from './sprites.js';
import { t as tr } from './i18n.js';
import { hunterBig } from './scenes.js';
import { PAGE, st, word, rays } from './lastnote.js';
import { landmark, SHAPE, SIGN } from './neomap.js';
import { oldCard, newCard } from './neofilm.js';
import { F, L, at, lum, el, vgrad, cl, ease } from './ruintale.js';

const TAU = Math.PI * 2, { sin, cos, min, max, abs, floor } = Math, { mix, dark, lite, alpha, INK } = S, BS = 'Barlow,sans-serif';
let who = null, own = null; // os dois corpos dele, montados uma vez por abertura
const both = () => { if (who !== st.me) { who = st.me; const v = oldCard(), n = newCard(); own = { v, n }; } return own; };
const Q = (w, h) => min(w / 400, h / 520);
const boss = (c, b, x, y, s, t, fl = 1) => S.blit(c, S.sprite(b, floor(t * 2.4) % 8, '', 3), x, y, fl, s / 3, s / 3 * (1 + 0.012 * sin(t * 2)));
const name = (c, s, w, h, col, sub) => { const q = min(w / 380, 1.3), y = h * 0.085, H = (sub ? 62 : 40) * q; c.save(); c.textBaseline = 'middle'; c.font = `600 ${17 * q}px ${BS}`; const m2 = sub ? c.measureText(sub).width : 0; c.font = `800 ${25 * q}px "Grenze Gotisch",serif`; const m = max(m2, c.measureText(s).width) + 34; c.fillStyle = 'rgba(10,8,14,.84)'; c.beginPath(); c.moveTo(0, y); c.lineTo(m + 16, y); c.lineTo(m, y + H); c.lineTo(0, y + H); c.fill(); c.fillStyle = col; c.fillRect(0, y, 6, H); c.fillStyle = '#fff4e0'; c.fillText(s, 18, y + 21 * q); if (sub) { c.font = `600 ${17 * q}px ${BS}`; c.fillStyle = lite(col, 0.35); c.fillText(sub, 18, y + 46 * q); } c.restore(); };
const rank = (c, x, y, s, i, k = 1) => { const f = N.famOf(i), Z = N.FAM[f]; at(c, x, y, 0, s, () => { c.translate(-32, -32); c.globalAlpha *= k; F(c, SHAPE[f], INK); c.save(); c.translate(32, 32); c.scale(0.9, 0.9); c.translate(-32, -32); const g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, lite(Z.c, 0.4)); g.addColorStop(0.5, Z.c); g.addColorStop(1, Z.c2); F(c, SHAPE[f], g); c.restore(); c.save(); c.translate(32, 32); c.scale(0.74, 0.74); c.translate(-32, -32); F(c, SHAPE[f], dark(Z.c2, 0.45)); c.restore(); c.save(); c.translate(32, 32); c.scale(0.62, 0.62); c.translate(-32, -32); F(c, SIGN[f], lite(Z.c, 0.35)); c.restore(); }); };

Object.assign(PAGE, {
  // capa: em cima o rei que ele foi, sentado contra a lua; embaixo quem acorda na vala, andando para o sol
  rei(c, w, h, t) {
    const q = Q(w, h), O = both(), x = w / 2, gy = h * 0.35; vgrad(c, w, 0, h, [[0, '#07081a'], [0.22, '#1c1a44'], [0.34, '#5a3a78'], [0.4, '#c86a6a'], [0.5, '#ffb070'], [0.66, '#2a1a1c'], [1, '#1a0d13']]);
    for (let i = 0; i < 46; i++) { c.globalAlpha = 0.25 + 0.6 * abs(sin(t * 0.8 + i)); c.fillStyle = '#fff'; c.fillRect(i * 97.3 * 7.1 % w, i * 97.3 * 3.3 % (h * 0.34), i % 5 ? 1.4 : 2.4, i % 5 ? 1.4 : 2.4); } c.globalAlpha = 1;
    const my = h * 0.17; lum(c, x, my, 220 * q, '#c9b8ff', 0.85); F(c, el(x, my, 112 * q, 112 * q), '#efe6ff'); F(c, el(x - 34 * q, my - 30 * q, 20 * q, 17 * q), alpha('#b8a4e0', 0.5)); F(c, el(x + 46 * q, my + 26 * q, 27 * q, 22 * q), alpha('#b8a4e0', 0.4)); F(c, el(x + 30 * q, my - 56 * q, 11 * q, 9 * q), alpha('#b8a4e0', 0.45));
    // o exército parado no alto do morro
    F(c, `M0 ${gy + 16 * q}Q${x} ${gy - 34 * q} ${w} ${gy + 16 * q}L${w} ${h}L0 ${h}z`, '#1a1230'); for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16, X = u * w, Y = gy + 13 * q - 45 * q * 4 * u * (1 - u) * 0.55, z = (0.8 + (i * 7 % 5) * 0.09) * q; if (abs(X - x) < 50 * q) continue; at(c, X, Y, sin(t * 0.8 + i) * 0.015, z, () => { F(c, 'M-12 6C-14 -14 -10 -26 0 -30C10 -26 14 -14 12 6z', '#120c24'); F(c, 'M-6 -27L-8 -37L-1 -31L5 -38L6 -26z', '#120c24'); L(c, i % 2 ? 'M13 6L15 -46' : 'M-13 6L-16 -42', '#120c24', 2.2); const b = abs(sin(t * 0.7 + i * 1.7)) < 0.08 ? 0 : 1; if (b) for (const d of [-3.4, 3.4]) { lum(c, d, -20, 7, '#c79bff', 0.9); F(c, el(d, -20, 1.8, 1.1), '#f4e8ff'); } }); }
    at(c, x, gy - 16 * q, 0, q * 1.12, () => { F(c, 'M-34 14L-31 -76L-41 -98L-25 -90L-17 -112L-8 -94L0 -122L8 -94L17 -112L25 -90L41 -98L31 -76L34 14z', INK); F(c, 'M-30 12L-27 -74L-33 -88L-22 -82L-16 -100L-7 -86L0 -112L7 -86L16 -100L22 -82L33 -88L27 -74L30 12z', '#3a2a5c'); F(c, 'M-19 6L-18 -66L18 -66L19 6z', '#7a2338'); }); hunterBig(c, x - 5 * q, gy - 3 * q, 1.6 * q, O.v, t);
    // ele de novo, sem nada
    const g2 = h * 0.5; c.save(); c.beginPath(); c.moveTo(0, gy + 58 * q); c.quadraticCurveTo(x, gy + 6 * q, w, gy + 58 * q); c.lineTo(w, h); c.lineTo(0, h); c.clip(); vgrad(c, w, gy, g2 + 20 * q, [[0, '#6a2f52'], [0.4, '#d8686a'], [1, '#ffc07a']]); lum(c, w * 0.7, g2, 200 * q, '#ffe0a0', 1); F(c, el(w * 0.7, g2, 40 * q, 40 * q), '#fff4d4'); c.restore();
    F(c, `M0 ${g2 + 10 * q}C${w * 0.3} ${g2 - 14 * q} ${w * 0.6} ${g2 + 12 * q} ${w} ${g2 - 6 * q}L${w} ${h}L0 ${h}z`, '#3a2028'); F(c, `M${w * 0.64} ${g2 + 2 * q}Q${w * 0.7} ${g2 + 26 * q} ${w * 0.36} ${h * 0.72}L${w * 0.7} ${h * 0.72}Q${w * 0.84} ${g2 + 26 * q} ${w * 0.7} ${g2 + 1 * q}z`, '#8a5644');
    for (let i = 0; i < 26; i++) { const X = i * 61.7 % w, Y = g2 + (14 + i * 37 % 62) * q, k = sin(t * 1.6 + i) * 3; L(c, `M${X} ${Y}Q${X + k * 0.4} ${Y - 9 * q} ${X + k} ${Y - 17 * q}`, i % 3 ? '#5a3034' : '#b8744e', 1.8 * q); }
    hunterBig(c, w * (w > h ? 0.2 : 0.4), g2 + 58 * q, 1.95 * q, O.n, t);
    for (let i = 0; i < 12; i++) { const k = (t * 0.07 + i * 0.137) % 1; at(c, i * 71.7 % 100 / 100 * w + sin(t + i) * 24, h * (0.2 + k * 0.62), t + i * 2, q * (0.7 + i % 3 * 0.3), () => { c.globalAlpha = sin(k * Math.PI) * 0.9; F(c, 'M-5 0C-2 -5 4 -5 6 0C3 3 -2 3 -5 0z', i % 3 ? '#c79bff' : '#ffcf8a'); }); }
  },
  // um lugar por vez, com o que se ganha nele
  mapa(c, w, h, t) {
    const T = 2.3, P = [[0, 'Portais', 'EXP e armas'], ['mina', 'Minas Reais', 'Cash'], [1, 'Castelos', 'Relíquias'], ['colosso', 'Colossos', 'Armaduras'], ['caca', 'Caçadas', 'Poderes de boss'], ['abismo', 'Abismo', 'Essência e éter'], ['tumulo', 'Túmulo do Rei', 'O que era seu']], z = t / T, i = floor(z) % P.length, k = z % 1, q = Q(w, h);
    const one = (j, o) => { const [id] = P[j], B = typeof id === 'number' ? D.BIOMES[N.NB + id] : id === 'mina' ? D.BIOMES[34] : id === 'colosso' ? D.BIOMES[35] : id === 'tumulo' ? D.BIOMES[36] : { glow: id === 'abismo' ? '#8f7aff' : '#e0a860', f1: id === 'abismo' ? '#2a2450' : '#5a4630' }; vgrad(c, w, 0, h, [[0, '#0b0e16'], [0.4, dark(B.glow, 0.62)], [0.56, dark(B.glow, 0.4)], [0.57, B.f1], [1, '#1a0d13']]); rays(c, w / 2, h * 0.42, h * 0.8, 12, t * 0.08, B.glow, 0.2); for (let n = 0; n < 7; n++) { const u = (n + 0.5) / 7 * w; F(c, `M${u - 70 * q} ${h * 0.575}L${u} ${h * (0.44 - (n * 37 % 10) / 90)}L${u + 74 * q} ${h * 0.575}z`, alpha(dark(B.glow, 0.7), 0.55)); } at(c, w / 2 + o, h * 0.6, 0, 2.5 * q, () => landmark(c, id, t)); };
    const s = k > 0.86 ? ease((k - 0.86) / 0.14) : 0; one(i, -s * w * 1.1); if (s) { c.save(); c.beginPath(); c.rect(w * (1 - s), 0, w, h); c.clip(); one((i + 1) % P.length, (1 - s) * w * 0.6); c.restore(); }
    const a = cl(k * 7) * cl((0.86 - k) * 9); c.save(); c.globalAlpha = a; name(c, tr(P[i][1]), w, h, '#ffd24a', tr(P[i][2])); c.restore();
  },
  // os seis traidores, cada um na terra que tomou
  traidores(c, w, h, t) {
    const T = 2.5, z = t / T, i = floor(z) % 6, k = z % 1, q = Q(w, h), one = (j, u) => { const K = N.KING[j]; S.landscape(c, w, h * 0.7, N.NB + j, t, null); const g = c.createLinearGradient(0, h * 0.4, 0, h * 0.75); g.addColorStop(0, alpha(dark(K.c, 0.8), 0)); g.addColorStop(1, dark(K.c, 0.82)); c.fillStyle = g; c.fillRect(0, h * 0.4, w, h * 0.6); lum(c, w / 2, h * 0.44, 240 * q, K.c, 0.55); const s = [2.75, 2.45, 2.5, 2.05, 2.4, 2.45][j] * q * (1 + 0.05 * (1 - ease(cl(u * 4)))); boss(c, K.b, w / 2 + 10 * q, h * 0.66, s, t); };
    one(i, k); if (k > 0.84) { const o = ease((k - 0.84) / 0.16), X = w * (1.25 - 1.5 * o); c.save(); c.beginPath(); c.moveTo(w + 1, 0); c.lineTo(X + w * 0.14, 0); c.lineTo(X - w * 0.14, h); c.lineTo(w + 1, h); c.closePath(); c.clip(); one((i + 1) % 6, 0); c.restore(); L(c, `M${X + w * 0.14} 0L${X - w * 0.14} ${h}`, '#ffffff', 4); }
    c.save(); c.globalAlpha = cl(k * 7) * cl((0.84 - k) * 9); name(c, tr(N.KING[i].n), w, h, N.KING[i].c); c.restore();
  },
  // a escada que não acaba: seis famílias e o Eterno, com o nível correndo ao lado
  ranks(c, w, h, t) {
    const q = Q(w, h), T = 1.15, z = min(t % 11 / T, 7.4), i = min(6, floor(z)), k = z - i, Z = N.FAM[i], x = w / 2, y = h * 0.34, p = k < 0.3 ? 1 + 0.35 * (1 - ease(k / 0.3)) : 1; vgrad(c, w, 0, h, [[0, '#080a14'], [0.55, dark(Z.c2, 0.45)], [1, '#1a0d13']]); rays(c, x, y, h * 0.8, 16, t * 0.12, Z.c, 0.16 + i * 0.05); lum(c, x, y, (120 + i * 16) * q, Z.c, 0.8);
    rank(c, x, y, 2.7 * q * p, i * 5); if (k < 0.32) { c.strokeStyle = alpha('#ffffff', 1 - k / 0.32); c.lineWidth = 8 * (1 - k / 0.32) * q; c.beginPath(); c.arc(x, y, (80 + 260 * k) * q, 0, TAU); c.stroke(); }
    word(c, tr(Z.n), x, h * 0.58, 46 * q, lite(Z.c, 0.2)); for (let j = 0; j < 7; j++) rank(c, x + (j - 3) * 47 * q, h * 0.7, (j === i ? 0.72 : 0.56) * q, j * 5, j <= i ? 1 : 0.25);
    const lv = floor(4.2 ** (z * 0.86)); word(c, tr('Nível') + ' ' + lv.toLocaleString('pt-BR'), x, h * (w > h ? 0.13 : 0.075), 21 * q, '#ffffff', 0.95, BS);
  },
  // os bosses que ele comeu dando a volta nele
  poderes8(c, w, h, t) {
    const q = Q(w, h), P = ['golem', 'fenixz', 'cobra', 'rainhaesc', 'dragaogel', 'raizes', 'olhoz', 'colosso'].filter(b => D.BOSSES[b]), x = w / 2, y = h * 0.64; vgrad(c, w, 0, h, [[0, '#0d060a'], [0.5, '#4a1424'], [0.7, '#7a2030'], [1, '#1a0d13']]); rays(c, x, h * 0.42, h * 0.8, 14, -t * 0.1, '#ff5a5a', 0.24); lum(c, x, h * 0.45, 190 * q, '#ff7a4a', 0.6);
    const a0 = t * 0.5, D7 = P.map((b, i) => { const a = a0 + i * TAU / P.length; return [b, x + cos(a) * min(w * 0.38, 210 * q), h * 0.33 + sin(a) * h * 0.17, sin(a)]; }).sort((a, b) => a[3] - b[3]); const me = { ...st.me };
    const orb = ([b, X, Y, s]) => at(c, X, Y, 0, (0.88 + s * 0.24) * q, () => { const C = D.BOSSES[b].c || '#ff7a4a'; lum(c, 0, 0, 62, '#ff6a4a', 0.75); F(c, el(0, 0, 42, 42), INK); F(c, el(0, 0, 38, 38), dark(C, 0.55)); c.save(); c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.clip(); S.blit(c, S.sprite(b, floor(t * 2.4) % 8, '', 2), 0, 46, 1, 0.66, 0.66); c.restore(); L(c, el(0, 0, 38, 38), '#ff8a6a', 2.4); });
    for (const o of D7) if (o[3] < 0) orb(o); hunterBig(c, x - 14 * q, y - 34 * q, 2.3 * q, me, t); for (const o of D7) if (o[3] >= 0) orb(o);
    for (let i = 0; i < 18; i++) { const u = (t * 0.5 + i * 0.137) % 1, a = i * 2.4; c.globalAlpha = 1 - u; F(c, el(x + cos(a) * (170 - 150 * u) * q, h * 0.45 + sin(a) * (120 - 100 * u) * q, 2.6 * q, 2.6 * q), '#ffb08a'); } c.globalAlpha = 1;
  },
  // a mesma peça subindo de raridade, com os atributos entrando
  pecas(c, w, h, t) {
    const q = Q(w, h), K = [N.WEAPONS[0][0], N.RELICS[3][0], N.WEAPONS[4][1], N.WEAPONS[5][0]], T = 0.95, z = t / T, k0 = K[floor(z / 8) % K.length], i = min(6, floor(z % 8)), k = i === 6 && z % 8 >= 7 ? 1 : z % 1, R = N.RAR[i], x = w / 2, y = h * 0.3, s = min(w * 0.6, h * 0.42); vgrad(c, w, 0, h, [[0, '#0c0d14'], [0.55, dark(R.c, 0.66)], [1, '#1a0d13']]);
    rays(c, x, y, h * 0.8, 12, t * 0.14, R.c, 0.08 + i * 0.05); lum(c, x, y, s * (0.5 + i * 0.05), R.c, 0.45 + i * 0.08); c.save(); const p = k < 0.3 ? 1 + 0.16 * sin(k / 0.3 * Math.PI) : 1; c.translate(x - s * p / 2, y - s * p / 2 + sin(t * 1.7) * 4); S.drawItem(c, k0, s * p, i > 4 ? 2 : i > 2 ? 1 : 0, t); c.restore();
    word(c, tr(R.n), x, h * 0.555, 34 * q, lite(R.c, 0.15)); const n = N.LINES[i], W = min(w * 0.72, 330 * q), LN = ['Ataque', 'Crítico', 'Dano em boss', 'Roubo de vida', 'Recarga', 'EXP']; for (let j = 0; j < 6; j++) { const X = x + (j % 2 ? 1 : -1) * W * 0.255, Y = h * 0.625 + floor(j / 2) * 25 * q, on = j < n; c.globalAlpha = on ? 1 : 0.22; F(c, `M${X - W * 0.24} ${Y - 10 * q}L${X + W * 0.24} ${Y - 10 * q}L${X + W * 0.225} ${Y + 10 * q}L${X - W * 0.255} ${Y + 10 * q}z`, on ? dark(R.c, 0.72) : '#141418'); word(c, on ? tr(LN[j]) : '· · ·', X, Y, 15 * q, '#ffffff', 1, BS); c.globalAlpha = 1; }
  },
  // a caminhada: ele sozinho, para sempre
  sozinho(c, w, h, t) {
    const q = Q(w, h), O = both(), gy = h * 0.62, i = floor(t / 3) % 6, k = t / 3 % 1; S.landscape(c, w, gy + 6, N.NB + i, t, null); if (k > 0.8) { c.globalAlpha = (k - 0.8) / 0.2; S.landscape(c, w, gy + 6, N.NB + (i + 1) % 6, t, null); c.globalAlpha = 1; } vgrad(c, w, gy, h, [[0, '#3a2a2c'], [0.4, '#1f1318'], [1, '#1a0d13']]); for (let j = 0; j < 30; j++) { const u = ((j * 0.618 - t * 0.12) % 1 + 1) % 1, y = gy + (4 + j * 7 % 60) * q; F(c, el(u * w * 1.1, y, (3 + j % 4 * 2) * q, 1.8 * q), alpha('#c8a88a', 0.35)); }
    lum(c, w * 0.5, gy - 60 * q, 170 * q, '#ffe0a8', 0.5); hunterBig(c, w * 0.46, gy + 22 * q, 2.7 * q, O.n, t);
  }
});

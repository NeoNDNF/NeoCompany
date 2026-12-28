// Elenco do Outro Lado e o Guardião do Limiar. Mesma regra dos outros: origem nos pés, olhando para a direita, dentro de ±66 × 82.
import { ITEMS } from './data.js';
import { drawWeapon } from './gear.js';
import { S, P, mix, dark, lite, alpha, INK, eye, hero, crown, MOBW, DEFAULT_LOOK, HOLD, offArm } from './sprites.js';
const TAU = Math.PI * 2, { sin, cos, PI, abs, max } = Math; export const n = v => Math.round(v * 10) / 10;
export const F = (c, d, col) => { c.fillStyle = col; c.fill(P(d)); };
export const L = (c, d, col, w = 1.6) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(P(d)); };
export const LL = (c, d, col, w) => { L(c, d, INK, w + 2.6); L(c, d, col, w); };
export const el = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
export const gl = (c, x, y, r, col, a = 0.6) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(0.45, alpha(col, a * 0.4)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
export const at = (c, x, y, r, fn, s = 1) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); fn(c); c.restore(); };
export const grad = (c, x0, y0, x1, y1, ...k) => { const g = c.createLinearGradient(x0, y0, x1, y1); k.forEach((q, i) => g.addColorStop(i / (k.length - 1), q)); return g; };
// forma com degradê e contorno, para vidro, metal e tecido nobre
export const G = (c, d, fill, lw = 1.7, ol = INK) => { const p = P(d); c.fillStyle = fill; c.fill(p); if (lw) { c.strokeStyle = ol; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(p); } };
export const inside = (c, d, fn) => { c.save(); c.clip(P(d)); fn(); c.restore(); };
export const tint = (c, col) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(-66, -82, 132, 94); c.restore(); };
export const legs = (c, st, col, w = 1, y = -13) => { S(c, `M${n(-7 * w - st * 0.6)} ${y}L${n(-1 - st * 0.6)} ${y}L${n(-0.5 - st)} 0L${n(-8.5 * w - st)} 0z`, dark(col, 0.25)); S(c, `M${n(1 + st * 0.6)} ${y}L${n(7 * w + st * 0.6)} ${y}L${n(9.5 * w + st)} 0L${n(1 + st)} 0z`, col); };
export const wisp = (c, x, y, r, b, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.2, y - r * 1.8, x + b - r * 0.4, y - r * 2.4, x + b, y - r * 4); c.bezierCurveTo(x + b + r * 0.5, y - r * 2.2, x + r * 1.3, y - r * 1.4, x + r, y); c.arc(x, y, r, 0, PI); c.fill(); };
// espada simples fincada ou voando, lâmina para baixo
export const stuck = (c, x, y, r, s, col = '#cfd6dc', gd = '#8a5a3a') => at(c, x, y, r, () => { S(c, 'M-2.4 -6L2.4 -6L2 14L0 19L-2 14z', col, { lw: 1.3 }); L(c, 'M0 -4L0 13', lite(col, 0.6), 0.8); S(c, 'M-7 -8.6L7 -8.6L6 -5.4L-6 -5.4z', gd, { lw: 1.2 }); L(c, 'M0 -9L0 -16', INK, 4); L(c, 'M0 -9L0 -16', dark(gd, 0.3), 2.2); S(c, el(0, -17.4, 2, 2), gd, { lw: 1 }); }, s);

// O próprio jogador (Seu Reflexo) e a foto da primeira vida (última luta). A tela preenche os dois.
export const SELF = { me: null, past: null };

export const BEYOND = {
  // ---------- caçadores que ficaram ----------
  hunter(c, p, f) {
    const st = sin(f * TAU) * 5, bob = -abs(sin(f * TAU)) * 2.2;
    hero(c, { look: { ...DEFAULT_LOOK, ...p.look }, ak: p.ak, f, ec: p.eye });
    tint(c, 'rgba(58,18,34,.34)'); eye(c, 2.2, -37.4 + bob, p.eye, 0.85, 1); eye(c, 7.6, -37.4 + bob, p.eye, 0.75, -1);
    at(c, 11 + st * 0.5, -14 + bob, p.bow ? 0 : p.staff ? -1.35 : -0.75, () => { if (p.bow) at(c, 0, 0, 0, () => MOBW.arco(c, {}), 1.15); else if (p.staff) MOBW.cajado(c, { orb: p.staff }); else if (p.wk) at(c, 0, 0, 0, () => drawWeapon(c, p.wk), 0.82); });
    if (p.shield) { S(c, `M-17 ${-27 + bob}L-1 ${-28 + bob}C0 ${-15 + bob} -4 ${-8 + bob} -9 ${-4 + bob}C-14 ${-8 + bob} -18 ${-15 + bob} -17 ${-27 + bob}z`, p.shield); L(c, `M-14 ${-22 + bob}L-9 ${-17 + bob}L-3.6 ${-22 + bob}M-13 ${-15 + bob}L-9 ${-11 + bob}L-5 ${-15 + bob}`, '#ffd0a0', 1.8); L(c, `M-13 ${-25 + bob}L-8 ${-17 + bob}L-11 ${-12 + bob}`, INK, 1.1); }
    L(c, `M-3 ${-24 + bob}L1 ${-19 + bob}L-2 ${-15 + bob}M5 ${-22 + bob}L3 ${-17 + bob}`, alpha(p.eye, 0.9), 1.1);
  },
  self(c, p, f) {
    const d = (p.throne ? SELF.past : SELF.me) || { look: { hood: 1, cape: 1 }, wk: 'mestre', ak: 'guardiao', wstar: 0 }, bob = -abs(sin(f * TAU)) * 2.2, st = sin(f * TAU) * 5, y = -38 + bob;
    if (p.throne) { gl(c, 0, -30, 52, p.tint, 0.4); for (let i = 0; i < 9; i++) at(c, 0, -34, PI + 0.3 + i * (PI - 0.6) / 8, () => S(c, `M22 -2.4L${i % 2 ? 34 : 42} 0L22 2.4z`, i % 2 ? '#5a1420' : '#1a0a0e', { lw: 1.2 })); }
    hero(c, { look: { ...DEFAULT_LOOK, ...d.look }, ak: d.ak, f, ec: p.throne ? '#ff2f4a' : '#ffffff', dual: !p.throne && !!d.w2 });
    if (!p.throne && d.w2) { const [a, ey, hx, hy] = HOLD[ITEMS[d.w2.k].cls]; offArm(c, { ...DEFAULT_LOOK, ...d.look }, d.ak, hx - st * 0.5, hy + bob, bob, () => { c.rotate(a); c.scale(0.86, 0.86 * ey); drawWeapon(c, d.w2.k, d.w2.star, f * 3); }, 1, f * 8, ITEMS[d.w2.k].cls === 'manopla'); }
    at(c, 11 + st * 0.5, -14 + bob, -0.8, () => drawWeapon(c, d.wk, d.wstar, f * 3), 0.86);
    if (p.throne) {
      tint(c, 'rgba(18,4,10,.52)'); L(c, `M-4 ${-26 + bob}L0 ${-21 + bob}L-3 ${-15 + bob}M6 ${-25 + bob}L4 ${-19 + bob}L7 ${-14 + bob}`, '#ff5a6e', 1.3);
      S(c, `M-10 ${y - 9}L-12.6 ${y - 22}L-6.4 ${y - 15}L-3 ${y - 27}L1.4 ${y - 16}L6 ${y - 26}L8 ${y - 15}L13 ${y - 21}L11 ${y - 8}C5 ${y - 12} -4 ${y - 12} -10 ${y - 9}z`, '#2a0c14'); L(c, `M-9 ${y - 10}C-3 ${y - 13} 5 ${y - 13} 10.6 ${y - 9}`, '#ff5a6e', 1.3); S(c, el(1, y - 13, 2, 2.4), '#ff2f4a', { lw: 0.9 });
      eye(c, 2.2, y + 0.6, '#ff2f4a', 1.15, 1); eye(c, 7.8, y + 0.6, '#ff2f4a', 1, -1);
      for (let i = 0; i < 9; i++) { const k = (f + i * 0.29) % 1; c.globalAlpha = (1 - k) * 0.6; wisp(c, -22 + i * 5.4, 2 - k * 20, 2.6 * (1 - k) + 0.4, sin(i * 2) * 2, i % 2 ? '#ff2f4a' : '#4a0d18'); } c.globalAlpha = 1;
    } else {
      tint(c, 'rgba(150,240,255,.5)'); c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 5; i++) L(c, `M${-34 + i * 16} -70L${-52 + i * 16} 12`, 'rgba(255,255,255,.5)', i % 2 ? 2 : 5); c.restore();
      L(c, `M-6 ${-30 + bob}L2 ${-22 + bob}L-4 ${-12 + bob}M2 ${-22 + bob}L10 ${-20 + bob}`, '#ffffff', 1.2); eye(c, 2.2, y + 0.6, '#ffffff', 0.9, 1); eye(c, 7.8, y + 0.6, '#ffffff', 0.8, -1);
    }
  },
  // ---------- Mercado dos Ossos ----------
  mask(c, p, f) {
    const st = sin(f * TAU) * 4, b = -abs(sin(f * TAU)) * 1.8, w = sin(f * TAU + 1) * 2; legs(c, st, '#3a2440', 0.95, -12);
    c.save(); c.translate(0, b);
    S(c, 'M-34 -58C-36 -36 -34 -20 -26 -13L-6 -13L-5 -60C-14 -66 -28 -66 -34 -58z', '#7a5232', { ox: -4 }); L(c, 'M-33 -44L-6 -45M-32 -27L-6 -28', '#3a2414', 2.4); L(c, 'M-26 -64C-24 -72 -14 -72 -12 -65', INK, 4); L(c, 'M-26 -64C-24 -72 -14 -72 -12 -65', '#a8743c', 2);
    for (const [x, y, k, q] of [[-28, -36, '#ffffff', 0], [-17, -51, '#ff8a5a', 1], [-20, -21, '#8fe0c0', 2]]) at(c, x, y + (q === 1 ? w * 0.3 : 0), -0.12 + q * 0.12, () => { S(c, 'M-6 -6C-3 -8.6 3 -8.6 6 -6C7 1 3 7 0 8C-3 7 -7 1 -6 -6z', k, { lw: 1.3 }); F(c, 'M-4 -2.4L-1 -1.4L-3.6 0.4zM4 -2.4L1 -1.4L3.6 0.4z', INK); L(c, q === 1 ? 'M-2.6 4C-1 2.6 1 2.6 2.6 4' : 'M-2.6 3C-1 5 1 5 2.6 3', INK, 1); });
    S(c, `M-10 -30C-14 -18 -14 -9 ${-13 + w} -5L-5 -8L0 -4L6 -8L${13 + w} -5C13 -12 12 -22 9 -30z`, p.c); L(c, `M${-12 + w} -7L-5 -10L0 -6L6 -10L${12 + w} -7`, p.c2, 1.5); L(c, 'M-8 -28C-3 -20 4 -20 8 -28', p.c2, 1.6);
    S(c, 'M-12 -34C-15 -52 4 -58 12 -50C16 -44 14 -36 11 -31C3 -28 -6 -28 -12 -34z', dark(p.c, 0.15)); S(c, 'M-3 -45C1 -49 9 -49 13 -45C14 -37 10 -30 6 -28C0 -30 -4 -37 -3 -45z', p.skin); S(c, 'M6 -41L25 -34.6L8 -35z', lite(p.skin, 0.2), { lw: 1.3 }); F(c, 'M0 -41C2 -43 4 -42 4.6 -39.4C3 -38.4 1 -39 0 -41z', INK); F(c, 'M8.4 -42C10 -43.4 12 -42.4 12 -40.4C10.6 -39.6 9 -40 8.4 -42z', INK); eye(c, 2.6, -40.4, p.c2, 0.6, 0); eye(c, 10.4, -41, p.c2, 0.55, 0); L(c, 'M3 -32C5 -30.6 7 -30.6 9 -32.6', '#a8322a', 1.4);
    LL(c, `M9 -24C16 -24 19 -22 20 ${-18 + w * 0.4}`, p.c, 4); L(c, `M20 -18L20 ${-13 + w * 0.4}`, INK, 1.4); gl(c, 20, -8 + w * 0.4, 15, p.c2, 0.75); S(c, `M15.6 ${-13 + w * 0.4}L24.4 ${-13 + w * 0.4}L23.4 ${-3 + w * 0.4}L16.6 ${-3 + w * 0.4}z`, p.c2, { lw: 1.4 }); L(c, `M20 ${-12 + w * 0.4}L20 ${-4 + w * 0.4}`, '#7a3a14', 1); c.restore();
  },
  chest(c, p, f) {
    const k = p.shut ? 0 : 0.5 + 0.5 * sin(f * TAU), sq = p.shut ? 0 : abs(sin(f * TAU)) * 2, big = p.big, gd = p.c2, w = big ? 1.12 : 1; c.save(); c.translate(0, -sq); c.scale(w, w);
    if (!p.shut) for (const [x, d] of [[-14, -1], [12, 1]]) S(c, `M${x - 4} -4L${x + 4} -4L${x + 5 + d * k * 3} ${3 + sq}L${x - 5 + d * k * 3} ${3 + sq}z`, dark(p.c, 0.35));
    const lid = p.shut ? 0 : -0.5 - k * 0.22;
    if (!p.shut) { F(c, 'M-21 -22L21 -22L22 -36L-18 -40z', '#240a10'); gl(c, 2, -26, 24, gd, 0.8); }
    at(c, -21, -21, lid, () => { S(c, 'M0 0C0 -20 6 -24 21 -24C37 -24 43 -19 43 0z', p.c, { ox: -3 }); L(c, 'M4 -9C12 -13 31 -13 39.4 -9', dark(p.c, 0.45), 1.3); for (const x of [5, 32]) S(c, `M${x} 0C${x} -18 ${x + 1} -22 ${x + 3} -23L${x + 7} -23C${x + 6} -18 ${x + 6} -8 ${x + 6} 0z`, gd, { lw: 1.3 }); S(c, 'M-1 -3.6L44 -3.6L44 1L-1 1z', gd, { lw: 1.3 });
      if (!p.shut) { for (let i = 0; i < 7; i++) S(c, `M${2 + i * 6} 1L${5 + i * 6} ${9 + (i % 2) * 3}L${8 + i * 6} 1z`, '#fff4dc', { lw: 1.1 }); eye(c, 14, -12, '#ff5a3a', big ? 1.5 : 1.35, 1); eye(c, 29, -13, '#ff5a3a', big ? 1.35 : 1.2, -1); } });
    if (!p.shut) { const t = 6 + k * 5; S(c, `M-6 -20C6 -28 16 -20 ${22 + t * 0.6} ${-17}C${30 + t} -13 ${31 + t} -5 ${25 + t} -4C${20 + t} -3 ${21 + t} -9 15 -11C8 -12 0 -12 -6 -14z`, '#d8465e', { lw: 1.5 }); L(c, `M0 -18C8 -20 14 -15 ${22 + t * 0.6} -12`, '#8a1f36', 1.2); }
    S(c, 'M-22 -20L22 -20L20 0L-20 0z', p.c, { ox: -4 }); L(c, 'M-21 -13L21 -13M-20.6 -6L20.6 -6', dark(p.c, 0.45), 1.3); for (const x of [-16, 10]) S(c, `M${x} -20L${x + 6} -20L${x + 5.4} 0L${x + 0.6} 0z`, gd, { lw: 1.3 }); S(c, 'M-23 -21.6L23 -21.6L22.6 -17L-22.6 -17z', gd, { lw: 1.4 });
    if (!p.shut) for (let i = 0; i < 7; i++) S(c, `M${-19 + i * 6} -21L${-16 + i * 6} ${-28 - (i % 2) * 3}L${-13 + i * 6} -21z`, '#fff4dc', { lw: 1.1 });
    S(c, 'M-4 -19L5 -19L5 -8L0.5 -5L-4 -8z', gd, { lw: 1.3 }); F(c, 'M-1 -15.4a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0zM0 -14L1.4 -14L2 -9.6L-0.6 -9.6z', INK);
    if (big) { crown(c, 4, -50 - k * 5, 1.25); for (const [x, y, r] of [[-27, -2, 4], [-32, 0, 3.4], [27, -1, 4], [33, 1, 3], [-24, -8, 3.4]]) S(c, el(x, y, r, r * 0.62), '#ffd86a', { lw: 1.1 }); }
    c.restore();
  },
  lamp(c, p, f) {
    const k = sin(f * TAU), y = -30 + k * 3; gl(c, 0, y, 30, p.c2, 0.7); c.save(); c.translate(0, y); L(c, 'M0 -19C2 -26 8 -28 12 -25', INK, 3.4); L(c, 'M0 -19C2 -26 8 -28 12 -25', '#a8743c', 1.6);
    G(c, 'M-15 -10C-18 0 -14 11 -8 14L9 14C15 11 19 0 16 -10C12 -16 -11 -16 -15 -10z', grad(c, -16, 0, 17, 0, '#b8501a', p.c2, '#ffe9a0', p.c2, '#b8501a')); L(c, 'M-16.6 -5L17.6 -5M-16.6 2L17.6 2M-13 9L14 9', alpha('#7a2c0c', 0.8), 1.1);
    S(c, 'M-10 -18L11 -18L15 -12L-14 -12z', p.c); S(c, 'M-9 13L10 13L8 18L-7 18z', p.c); for (const x of [-5, 0.5, 6]) L(c, `M${x} 18C${x + k * 2} 23 ${x - k * 2} 26 ${x + k} ${30 + (x === 0.5 ? 3 : 0)}`, '#d8323a', 1.8);
    S(c, el(4, -2, 7, 7.4), '#fff8e4', { lw: 1.5 }); F(c, el(6, -2, 3.4, 5.6), '#7a1a12'); F(c, el(6.6, -2, 1.5, 4.2), INK); F(c, el(4.6, -4.6, 1.3, 1.5), '#fff'); L(c, 'M-3 8.6C1 12 7 12 11 8', '#5a1a0a', 1.5); F(c, 'M0 9.6L1.6 12.6L3 10.4z', '#fff');
    for (const [x, d] of [[-16, -1], [17, 1]]) { L(c, `M${x} 0C${x + 6 * d} ${2 + k * 2} ${x + 8 * d} ${-4 + k * 3} ${x + 11 * d} ${-7 + k * 3}`, INK, 3.8); L(c, `M${x} 0C${x + 6 * d} ${2 + k * 2} ${x + 8 * d} ${-4 + k * 3} ${x + 11 * d} ${-7 + k * 3}`, p.c, 1.8); } c.restore();
  },
  porter(c, p, f) {
    const st = sin(f * TAU) * 3.4, b = -abs(sin(f * TAU)) * 1.8, bone = p.c2; legs(c, st, dark(p.c, 0.15), 1.5, -13); c.save(); c.translate(0, b);
    // cesto e ossos
    for (const [x, y, r, s] of [[-26, -58, -0.5, 1], [-14, -64, 0.1, 1.15], [-3, -60, 0.5, 1], [-20, -68, -0.2, 0.9]]) at(c, x, y, r, () => { L(c, 'M0 10L0 -10', INK, 6.4); L(c, 'M0 10L0 -10', bone, 3.8); for (const q of [-2.6, 2.6]) S(c, el(q, -11, 3, 3), bone, { lw: 1.2 }); }, s);
    at(c, -9, -52, 0.2, () => { S(c, 'M-9 3C-11 -9 10 -11 10 2C10 6 7 7 7 9L-5 9C-5 7 -8 6 -9 3z', bone); F(c, el(-2, 1, 2.8, 3), INK); F(c, el(5, 1, 2.4, 2.8), INK); });
    S(c, 'M-36 -46L2 -48L-2 -14L-28 -14z', '#6a4428', { ox: -4 }); for (const y of [-40, -32, -24]) L(c, `M${-34 - (y + 40) * -0.35} ${y}L${1 + (y + 40) * -0.1} ${y - 1}`, '#3a2414', 1.8); for (const x of [-26, -16, -6]) L(c, `M${x} -47L${x + 3} -15`, '#a87a4a', 1.4);
    // corpo curvado
    S(c, 'M-15 -13C-20 -34 -4 -44 12 -38C22 -34 22 -18 15 -11z', p.c); S(c, 'M-14 -15C-6 -10 8 -10 16 -14L18 -6L10 -8L4 -3L-3 -8L-11 -4z', p.cloth); L(c, 'M-10 -36C-2 -26 -2 -20 -6 -13M8 -38C2 -28 4 -20 6 -13', '#3a2414', 2.6);
    S(c, 'M8 -40C8 -52 27 -52 29 -40C29 -32 24 -29 18 -29C11 -29 8 -33 8 -40z', lite(p.c, 0.1)); S(c, 'M13 -31L15 -38L17 -31zM22 -31L24 -38L26 -31.6z', '#fff4d8', { lw: 1 }); eye(c, 16, -41, '#ffb347', 0.95, 1); eye(c, 24, -41, '#ffb347', 0.85, -1); L(c, 'M12 -46L19 -44M27.6 -46L22 -44', INK, 1.8);
    for (const [x, d] of [[-13, -1], [16, 1]]) { S(c, `M${x - 4} -30C${x + 8 * d} -28 ${x + 12 * d} -18 ${x + 9 * d} -8L${x + 1 * d} -8C${x + 3 * d} -16 ${x} -20 ${x - 4} -22z`, lite(p.c, 0.06)); S(c, el(x + 6 * d, -5, 6, 5.4), lite(p.c, 0.14)); } c.restore();
  },
  // ---------- Mar de Vidro ----------
  glass(c, p, f) {
    const a = sin(f * TAU), b = cos(f * TAU), y = -abs(a) * 2, k = p.c, A = (q, l) => mix(k, l ? '#ffffff' : '#1f6a86', q), f1 = (d, q, l) => G(c, d, alpha(A(q, l), 0.88), 1.3, '#0d3a4a');
    const leg = (x, u, q) => f1(`M${x - 3.4} -14L${x + 3.4} -14L${n(x + 1.4 + u * 6)} 0L${n(x - 1 + u * 6)} 0z`, q, 0);
    leg(-12, b, 0.5); leg(9, -b, 0.5);
    f1(`M-15 ${-20 + y}L${-29} ${n(-30 + a * 4)}L${-38} ${n(-26 + a * 5)}L-24 ${n(-17 + a * 2)}L-14 -13z`, 0.35, 1);
    f1(`M-18 ${-14 + y}L-15 ${-26 + y}L0 ${-29 + y}L-3 ${-11 + y}z`, 0.15, 1); f1(`M0 ${-29 + y}L14 ${-26 + y}L16 ${-13 + y}L-3 ${-11 + y}z`, 0.12, 0); f1(`M-15 ${-26 + y}L-8 ${-38 + y}L0 ${-29 + y}z`, 0.55, 1); f1(`M-3 ${-29 + y}L4 ${-41 + y}L10 ${-27 + y}z`, 0.4, 1);
    c.save(); c.translate(15, -27 + y); f1('M-7 -5L-9 -19L0 -9z', 0.3, 0); f1('M1 -8L6 -21L9 -6z', 0.5, 1); f1('M-10 1L-4 -10L8 -8L6 6L-4 8z', 0.3, 1); f1('M8 -8L22 0L20 5L6 6z', 0.1, 0); f1('M6 6L20 5L10 10z', 0.45, 0); L(c, 'M-4 -10L6 6M8 -8L-4 8', '#ffffff', 1); eye(c, 6, -2.4, '#ffffff', 1.15, 1); F(c, 'M11 5L12.4 9.4L14 4.8zM16 5L17 8.6L18.4 4.8z', '#ffffff'); c.restore();
    L(c, `M-15 ${-26 + y}L-3 ${-11 + y}M0 ${-29 + y}L16 ${-13 + y}`, '#ffffff', 1); leg(-15, -b, 0.1); leg(12, b, 0.1);
  },
  jelly(c, p, f) {
    const k = sin(f * TAU), big = p.big, y = -38 + k * 3, sx = 1 + k * 0.05; gl(c, 0, y, 42, p.c, 0.5); c.save(); c.translate(0, y); if (big) c.scale(1.1, 1.1);
    for (let i = 0; i < (big ? 9 : 6); i++) { const m = big ? 9 : 6, x = -17 + i * 34 / (m - 1), q = f * TAU + i * 0.9, l = 22 + (i % 3) * 6; L(c, `M${n(x)} 4C${n(x + sin(q) * 5)} ${n(4 + l * 0.4)} ${n(x - sin(q) * 6)} ${n(4 + l * 0.7)} ${n(x + sin(q + 1) * 4)} ${n(4 + l)}`, i % 2 ? alpha(p.c2, 0.85) : alpha(p.c, 0.9), i % 2 ? 1.6 : 2.6); }
    for (const x of [-7, 3, 10]) L(c, `M${x} 3C${x - 5 + k * 3} 10 ${x + 7} 16 ${x - 2 - k * 3} 24C${x + 4} 27 ${x - 4} 30 ${x} 33`, alpha('#ffffff', 0.75), 3.2);
    c.scale(sx, 1 / sx); const d = 'M-22 3C-25 -28 24 -30 23 3C18 7 15 1 11 5C7 8 4 2 0 5C-4 8 -8 2 -12 5C-16 8 -19 6 -22 3z'; G(c, d, grad(c, 0, -22, 0, 6, alpha('#ffffff', 0.9), alpha(p.c, 0.8), alpha(p.c2, 0.85)), 1.6, '#143a5a');
    inside(c, d, () => { for (const [x, r] of [[-9, 5.4], [1, 7], [11, 5]]) { L(c, el(x, -9, r, r * 0.8), alpha(p.c2, 0.9), 1.8); } F(c, 'M-16 -12C-14 -20 -6 -23 0 -22C-6 -19 -11 -15 -13 -8z', alpha('#ffffff', 0.75)); });
    if (big) { crown(c, 1, -21, 1.15, '#ffe0f6'); for (const x of [-12, 13]) at(c, x, -16, x / 26, () => S(c, 'M-2.4 0L0 -13L2.4 0z', '#ffffff', { lw: 1.1 })); } eye(c, -1, -3, '#ffffff', 0.9, 1); eye(c, 9, -3, '#ffffff', 0.85, -1); c.restore();
  },
  crab(c, p, f) {
    const k = sin(f * TAU) * 3, y = -abs(sin(f * TAU)) * 1.5; for (const [x, d, q] of [[-17, -1, 1], [-11, -1, -1], [11, 1, 1], [17, 1, -1]]) LL(c, `M${x * 0.8} -11L${x + 9 * d} ${-15 + k * q * 0.4}L${n(x + 12 * d + k * q * 0.5)} 0`, dark(p.c, 0.2), 3);
    c.save(); c.translate(0, y); for (const [x, h, r] of [[-14, 22, -0.45], [-6, 32, -0.15], [4, 36, 0.1], [13, 25, 0.4]]) at(c, x, -21, r, () => { G(c, `M-5.4 4L-4.6 ${-h * 0.62}L0 ${-h}L5 ${-h * 0.55}L5.4 4z`, grad(c, -5, 0, 5, 0, '#3f9ab4', p.c2, '#bff2fa'), 1.5); L(c, `M0 ${-h}L0.6 2`, '#ffffff', 1); });
    S(c, 'M-23 -12C-24 -26 24 -28 24 -12C22 -3 -20 -2 -23 -12z', p.c, { ox: -4 }); L(c, 'M-18 -16C-8 -21 10 -21 19 -16', lite(p.c, 0.5), 1.5); F(c, 'M-14 -7C-4 -4 8 -4 16 -7C8 -2 -6 -2 -14 -7z', dark(p.c, 0.45));
    for (const x of [3, 13]) { L(c, `M${x} -19L${x + 1} -27`, INK, 4); L(c, `M${x} -19L${x + 1} -27`, p.c, 2); S(c, el(x + 1.4, -28.6, 3.4, 3.6), '#ffffff', { lw: 1.2 }); F(c, el(x + 2.4, -28.4, 1.4, 2.2), INK); }
    for (const [x, d, s] of [[-24, -1, 0.85], [25, 1, 1.12]]) { LL(c, `M${x * 0.8} -12C${x + 4 * d} -12 ${x + 7 * d} -16 ${x + 6 * d} -22`, p.c, 4.6); at(c, x + 6 * d, -26, d * (0.25 + k * 0.03), () => { c.scale(d, 1); G(c, 'M-7 6C-13 -6 -7 -17 4 -20C1 -13 2 -9 5 -7L12 -15C16 -5 11 6 2 8z', grad(c, -10, -18, 10, 8, '#dffbff', p.c, '#2f7a92'), 1.7); L(c, 'M-5 1C-6 -5 -4 -11 0 -14', '#ffffff', 1.3); }, s); } c.restore();
  },
  glassserp(c, p, f) {
    const a = sin(f * TAU), q = d => alpha(d, 0.82), nk = `M-22 -4C-40 -30 -22 -58 4 -60L12 -48C-8 -46 -16 -30 -4 -10z`;
    G(c, `M-34 0C-46 -10 -30 -20 -4 -18C24 -20 44 -14 40 -5C30 4 -14 5 -34 0z`, q(mix(p.c, '#1f5a72', 0.4)), 1.8); LL(c, `M34 -6C46 -8 ${n(50 + a * 3)} -16 ${n(52 + a * 4)} -26`, p.c, 5); S(c, `M${n(52 + a * 4)} -24L${n(43 + a * 4)} -38L${n(53 + a * 4)} -34L${n(62 + a * 4)} -40z`, p.c2, { lw: 1.4 });
    G(c, nk, grad(c, -30, 0, 10, -20, q('#ffffff'), q(p.c), q('#2f7a92')), 1.8); inside(c, nk, () => { L(c, 'M-10 -6C-26 -26 -16 -46 6 -54', alpha('#ffffff', 0.95), 2.6); for (let i = 0; i < 7; i++) { const t = i / 6, x = -12 - sin(t * PI) * 13 + t * 12, y = -10 - t * 42; L(c, `M${n(x - 9)} ${n(y - 1)}L${n(x + 9)} ${n(y + 3)}`, alpha('#f4ffff', 0.9), 1.7); } });
    // esqueleto de quem foi engolido
    at(c, 8, -10, 0.2, () => { F(c, el(0, 0, 4, 3.8), alpha('#fff8e8', 0.95)); F(c, el(1, 0, 1.2, 1.3), INK); F(c, el(-2, 0, 1.1, 1.2), INK); L(c, 'M-5 2L-18 2M-8 -1L-8 5M-12 -1L-12 5M-16 -1L-16 5', alpha('#fff8e8', 0.85), 1.4); });
    for (const [x, y, r, h] of [[-26, -30, -1.5, 14], [-22, -44, -1.1, 16], [-10, -56, -0.6, 15]]) at(c, x, y, r + PI / 2 - 1.57, () => S(c, `M-4 4L0 ${-h}L5 3z`, p.c2, { lw: 1.4 }));
    c.save(); c.translate(12, -56); S(c, `M-4 6C8 ${15 + a * 2} 24 ${14 + a * 2} 34 ${8 + a * 2}L30 3z`, mix(p.c, '#1f5a72', 0.35), { lw: 1.5 }); G(c, 'M-16 4C-18 -12 0 -20 12 -14C24 -10 36 -4 38 3C30 8 8 8 -2 8C-10 8 -15 8 -16 4z', grad(c, 0, -18, 0, 8, '#ffffff', p.c, '#3a8aa4'), 1.8); for (let i = 0; i < 6; i++) S(c, `M${8 + i * 4.8} 5L${10.4 + i * 4.8} ${11 + (i % 2) * 2}L${12.6 + i * 4.8} 5z`, '#ffffff', { lw: 1 }); S(c, 'M-10 -8L-26 -20L-6 -14zM0 -14L-8 -30L8 -15z', p.c2, { lw: 1.4 }); eye(c, 10, -4.4, '#ff6ad0', 1.4, 1); L(c, 'M-10 -2C0 -10 14 -10 28 -3', '#ffffff', 1.3); c.restore();
  },
  // ---------- Cidade Invertida ----------
  compass(c, p, f) {
    const st = sin(f * TAU) * 6, b = -abs(sin(f * TAU)) * 1.6, g = p.c; for (const [x, k] of [[-1, -st], [1, st]]) { G(c, `M${x * 3 - 3} -30L${x * 3 + 3} -30L${n(x * 8 + k + 1.4)} -4L${n(x * 8 + k)} 1L${n(x * 8 + k - 1.4)} -4z`, grad(c, -8, 0, 8, 0, '#8a6a2a', g, '#fff6d0'), 1.6); }
    c.save(); c.translate(0, b); S(c, 'M-10 -50C-13 -38 -10 -31 -6 -28L7 -28C11 -31 13 -38 11 -50z', p.c2); L(c, 'M-9 -44L10 -44M-9.6 -39L10.6 -39M-8 -34L9 -34M-3 -50L-3 -28M4 -50L4 -28', alpha('#c8d4ff', 0.55), 0.8); S(c, el(0.6, -30, 5, 5), g, { lw: 1.5 }); F(c, el(0.6, -30, 1.7, 1.7), INK);
    L(c, el(1, -61, 10.4, 10.4), INK, 6.6); L(c, el(1, -61, 10.4, 10.4), g, 3.8); F(c, el(1, -61, 8, 8), '#141a36'); at(c, 1, -61, f * TAU, () => { F(c, 'M0 -7L2 0L0 7L-2 0z', '#ffffff'); F(c, 'M0 -7L2 0L-2 0z', '#ff5a4a'); }); eye(c, 1, -61, '#fff2c8', 0.8, 0); S(c, 'M-2 -71L4 -71L3 -77L-1 -77z', g, { lw: 1.3 });
    LL(c, 'M-9 -46C-16 -44 -19 -38 -18 -33', p.c2, 4); at(c, -19, -30, 0.1, () => { G(c, 'M-13 6A13 13 0 0 1 13 6z', alpha('#dfe8ff', 0.92), 1.6); for (let i = 1; i < 8; i++) L(c, `M${n(cos(PI + i * PI / 8) * 12)} ${n(6 + sin(PI + i * PI / 8) * 12)}L${n(cos(PI + i * PI / 8) * 9)} ${n(6 + sin(PI + i * PI / 8) * 9)}`, '#3a4478', 0.9); });
    LL(c, 'M10 -46C17 -44 20 -40 20 -36', p.c2, 4); at(c, 20, -36, -0.9, () => { G(c, 'M-8 -2.6L36 -2.6L36 2.6L-8 2.6z', grad(c, 0, -3, 0, 3, '#fff6d8', g), 1.6); for (let i = 0; i < 10; i++) L(c, `M${-4 + i * 4} -2.4L${-4 + i * 4} ${i % 2 ? -0.6 : 0.8}`, '#5a4414', 0.8); }); c.restore();
  },
  cog(c, p, f) {
    const y = -22 - abs(sin(f * TAU)) * 2, st = sin(f * TAU) * 6; for (const [x, k] of [[-6, -st], [6, st]]) LL(c, `M${x} -8L${n(x + k)} 0L${n(x + k + 5)} 0`, '#3a4478', 2.6);
    const T = (r0, r1, m, a) => { let d = ''; for (let i = 0; i < m; i++) { const q = a + i * TAU / m, w = TAU / m; for (const [u, r] of [[0, r0], [0.22, r1], [0.5, r1], [0.72, r0]]) d += (d ? 'L' : 'M') + n(cos(q + u * w) * r) + ' ' + n(sin(q + u * w) * r); } return d + 'z'; };
    c.save(); c.translate(0, y); G(c, T(15.4, 20.4, 10, f * TAU / 10), grad(c, -14, -16, 14, 16, '#fff0b8', p.c, '#6a4a14'), 1.8); L(c, el(0, 0, 12.4, 12.4), '#6a4a14', 1.6); S(c, el(0, 0, 10, 10), p.c2); L(c, 'M-7 -5L0 -3M10 -6L4 -3', INK, 2.2); eye(c, -2.6, -0.4, '#ffe08a', 1.1, 1); eye(c, 5.4, -0.4, '#ffe08a', 1, -1); L(c, 'M-4 6L-1 4.6L2 6L5 4.6L8 6', INK, 1.6); c.restore();
    at(c, 17, y - 14, -f * TAU / 7, () => { G(c, T(5, 8, 7, 0), grad(c, -6, -6, 6, 6, '#fff0b8', '#a87a2a'), 1.4); F(c, el(0, 0, 2, 2), INK); });
  },
  window(c, p, f) {
    const k = sin(f * TAU), y = -34 + k * 3; gl(c, 0, y, 34, p.c2, 0.45); c.save(); c.translate(0, y); for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.translate(13, 0); c.scale(0.75 + k * 0.22, 1); S(c, 'M0 -19L18 -23L18 17L0 19z', p.c); for (let i = 0; i < 6; i++) L(c, `M3 ${-14 + i * 5.6}L15 ${-16 + i * 5.6}`, dark(p.c, 0.5), 1.8); c.restore(); }
    S(c, 'M-15 -20C-14 -31 15 -31 16 -20L16 20L-15 20z', '#d8dcf0'); G(c, 'M-11 -18C-10 -26 11 -26 12 -18L12 16L-11 16z', grad(c, 0, -24, 0, 16, '#1a1f44', '#3a4a8a', p.c2), 1.4); S(c, el(1, -3, 9, 7.4), '#fff8e4', { lw: 1.4 }); F(c, el(3, -3, 5, 5.6), '#3a5ad8'); F(c, el(3.6, -3, 2.3, 3.6), INK); F(c, el(1.6, -5, 1.4, 1.4), '#fff'); L(c, 'M0.5 -25L0.5 -10.4M0.5 4L0.5 16M-11 7L12 7', '#d8dcf0', 2.4);
    S(c, 'M-20 19L21 19L18 24L-17 24z', '#b8bedc'); for (const [x, q] of [[-10, '#ff7a8a'], [-2, '#ffd35a'], [6, '#ff7a8a'], [12, '#ffffff']]) { L(c, `M${x} 19L${x} 14`, '#4a8a4a', 1.4); S(c, el(x, 12.6 + k * 0.4, 2.4, 2.4), q, { lw: 0.9 }); } for (const x of [-12, 13]) L(c, `M${x} 24C${x + k * 3} 29 ${x - k * 3} 32 ${x + k * 2} 37`, alpha('#c8d4ff', 0.7), 1.8); c.restore();
  },
  house(c, p, f) {
    const st = sin(f * TAU) * 4, b = -abs(sin(f * TAU)) * 2, big = p.big, w = sin(f * TAU) * 0.03; for (const [x, k] of [[-10, -st], [9, st]]) { LL(c, `M${x} -14L${n(x + k * 0.6 + 2)} -7L${n(x + k)} 0`, '#4a5480', 4.4); S(c, `M${n(x + k - 5)} 2L${n(x + k - 4)} -3L${n(x + k + 5)} -3L${n(x + k + 9)} 2z`, '#2a3054', { lw: 1.4 }); }
    c.save(); c.translate(0, b); c.rotate(w); S(c, 'M-20 -12L-22 -44L19 -46L20 -12z', p.c, { ox: -4 }); for (const [x, y] of [[-16, -20], [-6, -16], [10, -17], [13, -40], [-17, -38]]) L(c, `M${x} ${y}L${x + 6} ${y}L${x + 6} ${y + 3}`, dark(p.c, 0.35), 1.1);
    S(c, 'M7 -58L7 -73L15 -73L15 -52z', '#a85a4a'); S(c, 'M5 -76L17 -76L17 -72L5 -72z', '#7a3a34', { lw: 1.4 }); for (let i = 0; i < 3; i++) { const k = (f + i / 3) % 1; c.globalAlpha = (1 - k) * 0.7; F(c, el(11 - k * 8, -76 - k * 6, 2 + k * 3, 1.6 + k * 2.4), '#dfe4ff'); } c.globalAlpha = 1;
    S(c, big ? 'M-29 -42L-14 -68L4 -62L16 -70L28 -44z' : 'M-28 -42L-4 -66L27 -44z', '#3a4478'); L(c, 'M-22 -47L22 -49M-14 -56L13 -57', '#7a88c8', 1.3);
    for (const [x, q] of [[-10, 1], [9, 0.92]]) { S(c, `M${x - 6} -40L${x + 6} -40.6L${x + 6} -28.6L${x - 6} -28z`, '#f4ecd4', { lw: 1.4 }); G(c, `M${x - 4.4} -38.4L${x + 4.4} -38.8L${x + 4.4} -30L${x - 4.4} -29.6z`, p.c2, 0); F(c, el(x + 1.6, -34, 1.8 * q, 3.6), INK); } L(c, 'M-18 -44L-5 -41.6M16 -45.6L4 -42', INK, 2.4);
    S(c, 'M-9 -12L-9 -21C-8 -26 8 -26 10 -21L10 -12z', '#2a1420'); for (let i = 0; i < 4; i++) F(c, `M${-7 + i * 4} -24L${-5 + i * 4} -19.4L${-3 + i * 4} -24.4z`, '#fff8e4'); for (let i = 0; i < 4; i++) F(c, `M${-7 + i * 4} -12L${-5 + i * 4} -15.4L${-3 + i * 4} -12z`, '#fff8e4');
    for (const [x, d] of [[-21, -1], [20, 1]]) { LL(c, `M${x} -30C${x + 8 * d} -28 ${x + 11 * d} -22 ${x + 10 * d} -16`, '#5a648f', 3.6); if (d > 0) at(c, x + 10, -16, -0.5, () => { L(c, 'M0 6L0 -20', INK, 4.4); L(c, 'M0 6L0 -20', '#a8743c', 2.4); S(c, 'M-6 -18L6 -18L6 -28L-6 -28z', '#c8d0ea', { lw: 1.4 }); L(c, 'M-6 -23L6 -23', '#7a88c8', 1.1); }); else S(c, el(x - 10, -14, 4, 4), '#5a648f', { lw: 1.4 }); }
    if (big) { crown(c, -4, -68, 1.1); L(c, 'M-24 -36L-34 -44M24 -38L33 -48', INK, 3.4); S(c, 'M-34 -44L-34 -56L-24 -52z', '#ff6a5a', { lw: 1.2 }); S(c, 'M33 -48L33 -60L43 -56z', '#ffe08a', { lw: 1.2 }); } c.restore();
  },
  // ---------- Trono Vazio ----------
  orphan(c, p, f) {
    const k = sin(f * TAU), y = -24 + k * 3; gl(c, 0, y, 26, p.c2, 0.3); c.save(); c.translate(0, y); for (let i = 0; i < 6; i++) { const q = (f + i * 0.31) % 1; c.globalAlpha = 1 - q; wisp(c, -10 - q * 20 + i * 1.4, 10 - i * 2.4, 4.6 * (1 - q) + 0.6, -5, i % 2 ? '#3a1420' : '#160a0e'); } c.globalAlpha = 1;
    S(c, `M-9 -6C-15 6 -12 15 ${-15 - k * 3} 22C-8 18 -5 20 -3 ${24 + k * 2}C0 18 4 19 7 ${22 - k * 2}C10 15 12 6 8 -6z`, p.c); S(c, 'M-11 -14C-12 -28 12 -30 13 -14C13 -5 7 -1 1 -1C-6 -1 -11 -5 -11 -14z', lite(p.c, 0.06)); S(c, 'M-10 -20C-14 -28 -10 -33 -7 -35C-7 -30 -3 -28 0 -28C4 -33 8 -34 12 -33C9 -30 10 -26 12 -21z', p.c, { lw: 1.3 });
    eye(c, 0.6, -13, p.c2, 1.5, 0); eye(c, 8.4, -13, p.c2, 1.35, 0); L(c, `M0.6 -9L0 ${-3 + k}M8.6 -9L9 ${-4 - k}`, alpha(p.c2, 0.9), 1.5); L(c, 'M3 -5.4C4.4 -6.6 6 -6.6 7 -5.4', p.c2, 1.2); LL(c, `M8 0C14 1 17 ${-3 + k * 2} 20 ${-7 + k * 2}`, p.c, 3); LL(c, `M-9 0C-13 3 -15 6 -16 ${9 + k}`, p.c, 3); c.restore();
  },
  knight(c, p, f) {
    const st = sin(f * TAU) * 5, b = -abs(sin(f * TAU)) * 2, w = sin(f * TAU + 1) * 3, m = '#4a3a42'; S(c, `M-7 ${-36 + b}C-18 -26 ${n(-22 - w)} -10 ${n(-27 - w * 1.4)} 1L${n(-19 - w)} -4L${n(-14 - w)} 3L${n(-8 - w)} -3L4 ${-32 + b}z`, '#7a1424'); legs(c, st, m, 1.1, -14); c.save(); c.translate(0, b);
    S(c, 'M-11 -36C-13 -24 -10 -15 -8 -10L10 -10C13 -16 13 -26 11 -36z', m); S(c, 'M-8 -34L1 -31L10 -34L7 -19L1 -14L-5 -19z', lite(m, 0.14), { lw: 1.3 }); L(c, 'M1 -31L1 -15M-6 -26L1 -23L8 -26', p.c2, 1.3); S(c, 'M-10 -12L11 -12L12 -5L6 -8L1 -4L-5 -8L-11 -5z', p.c); for (const [x, d] of [[-11, -1], [11, 1]]) { S(c, `M${x - 4 * d} -38C${x + 6 * d} -42 ${x + 11 * d} -34 ${x + 9 * d} -26L${x - 3 * d} -29z`, lite(m, 0.1)); S(c, `M${x + 2 * d} -39L${x + 9 * d} -49L${x + 8 * d} -35z`, m, { lw: 1.3 }); }
    S(c, 'M-9 -42C-12 -58 12 -60 13 -45L12 -37L6 -33L-3 -34L-9 -37z', lite(m, 0.06)); F(c, 'M0 -47L13 -48L13 -44L6 -42.6L0 -43.4z', INK); gl(c, 7, -45, 9, p.c2, 0.8); F(c, 'M3 -46.4L12 -47L11 -44.8L4 -44.6z', p.c2); L(c, 'M6 -42L6 -35M9.4 -42L9 -36.4', INK, 1.2); S(c, 'M-4 -55L-9 -70L2 -58zM5 -57L10 -72L10 -55z', m, { lw: 1.4 });
    at(c, 13, -18, -0.95, () => { L(c, 'M-12 0L5 0', INK, 5.4); L(c, 'M-12 0L5 0', '#5a1420', 3); G(c, 'M6 -5L40 -6L48 0L40 6L6 5z', grad(c, 0, -6, 0, 6, '#c8b8c0', '#4a3a42', '#1a1014'), 1.7); L(c, 'M9 0L41 0', p.c2, 1.8); S(c, 'M3 -11L8 -9L8 9L3 11z', '#2a1218'); }); S(c, 'M9 -33C16 -31 18 -24 16 -17L10 -17C11 -22 9 -26 7 -28z', m); S(c, el(13, -17, 4, 4), dark(m, 0.2)); c.restore();
  },
  mourner(c, p, f) {
    const k = sin(f * TAU), y = -4 + k * 2.4; gl(c, 2, -40, 30, p.c2, 0.32); c.save(); c.translate(0, y); S(c, `M-10 -36C-18 -16 -20 -4 ${-23 - k * 3} 3C-15 0 -12 5 -8 ${1 + k}C-4 6 1 0 5 ${4 - k}C9 0 13 4 ${18 + k * 2} 0C16 -14 13 -26 10 -36z`, p.c); L(c, `M-6 -30C-10 -16 -10 -6 ${-13 - k * 2} 0M2 -30C1 -16 3 -8 3 0M7 -30C9 -18 10 -10 ${12 + k} -1`, lite(p.c, 0.16), 1.4);
    F(c, 'M-4 -52C-4 -58 9 -58 10 -51C10 -44 7 -41 3 -41C-1 -41 -4 -46 -4 -52z', '#e8d4d0'); F(c, 'M-1 -51C1 -53 3.4 -52 3.6 -49.4C2 -48.4 0 -49 -1 -51zM5.6 -51C7 -53 9 -52 9.2 -50C8 -48.6 6.4 -49 5.6 -51z', INK); L(c, `M1.4 -49L1 ${-43 + k}M7.4 -49L7.8 ${-44 - k}`, '#ff2f4a', 1.4); L(c, 'M2.4 -44.4C3.6 -45.4 5 -45.4 6 -44.4', '#7a1a24', 1.2);
    c.globalAlpha = 0.86; S(c, `M-8 -44C-12 -62 10 -68 14 -52C15 -47 14 -42 12 -40C11 -50 8 -56 2 -56C-4 -55 -6 -48 -5 -40C-6 -30 -12 -22 ${-20 - k * 3} -14C-18 -26 -12 -34 -8 -44z`, lite(p.c, 0.08)); c.globalAlpha = 1; L(c, 'M-6 -56C-2 -62 8 -62 12 -55', '#8a2a3a', 1.6); for (const x of [-4, 1, 6, 11]) S(c, el(x, -60 + abs(x - 3.5) * 0.5, 2.2, 2.2), '#8a1a2c', { lw: 0.9 });
    LL(c, 'M-8 -32C-4 -24 2 -24 6 -26', p.c, 4.4); LL(c, 'M9 -32C13 -28 11 -25 6 -26', p.c, 4.4); S(c, 'M3 -26L3 -34L8 -34L8 -26z', '#f4e6d8', { lw: 1.2 }); gl(c, 5.6, -39, 12, '#ff8a98', 0.8); wisp(c, 5.6, -36, 2, k, '#ffd0d4'); c.restore();
  },
  oldking(c, p, f) {
    const st = sin(f * TAU) * 3, b = -abs(sin(f * TAU)) * 1.8; legs(c, st, '#2a1820', 1.5, -12); c.save(); c.translate(0, b); S(c, 'M-20 -38C-34 -22 -34 -6 -36 2L-22 -2L-8 3L6 -30z', '#6a1424'); L(c, 'M-34 0L-22 -4L-9 1', '#f0e4d8', 4); F(c, el(-29, -1.4, 1, 1.6), INK); F(c, el(-16, -1.4, 1, 1.6), INK);
    S(c, 'M-18 -40C-23 -22 -19 -12 -13 -8L15 -8C21 -14 21 -28 16 -40z', p.c); S(c, 'M-10 -40L9 -40L6 -10L-6 -10z', '#8a6a5a', { lw: 1.3 }); L(c, 'M-7 -34L6 -34M-7 -27L6 -27M-6 -20L5 -20', p.c2, 1.8); S(c, 'M-19 -15L20 -15L20 -9L-18 -9z', p.c2, { lw: 1.4 }); S(c, el(1, -12, 4, 4), '#ff2f4a', { lw: 1.2 });
    for (const [x, d] of [[-18, -1], [16, 1]]) { for (let i = 0; i < 4; i++) S(c, el(x - 6 * d + i * 5 * d, -41 + i * 3.6, 5, 4.6), '#f0e4d8', { lw: 1.2 }); }
    S(c, 'M-8 -46C-10 -60 14 -62 15 -46C15 -38 9 -34 3 -34C-4 -34 -8 -39 -8 -46z', '#a89488'); S(c, 'M-7 -42C-10 -28 -2 -20 4 -20C11 -21 15 -30 14 -41C10 -36 -2 -36 -7 -42z', '#d8ccc0'); L(c, 'M0 -34L1 -25M6 -34L6 -24', '#8a7a70', 1.2); at(c, 3, -52, 0.1, () => { S(c, 'M-14 6L-17 -13L-8 -4L-4 -17L1 -5L7 -17L9 -4L17 -12L14 6z', p.c2, { oy: -3 }); L(c, 'M-13 1L13 1', '#8a5a14', 1.4); for (const x of [-8, 0, 8]) S(c, el(x, 1.6, 2, 2), '#ff2f4a', { lw: 0.8 }); L(c, 'M-6 -9L-3 -3L-7 2', INK, 1.1); }); eye(c, 3, -42, '#ff2f4a', 0.9, 1); eye(c, 10, -42, '#ff2f4a', 0.8, -1);
    at(c, 21, -19, -1.15, () => { L(c, 'M-20 0L30 0', INK, 6.6); L(c, 'M-20 0L30 0', '#8a6a2a', 4); S(c, el(35, 0, 9, 9), p.c2); for (let i = 0; i < 8; i++) at(c, 35, 0, i * TAU / 8, () => S(c, 'M8 -3L15 0L8 3z', '#c9a04a', { lw: 1.2 })); S(c, el(35, 0, 4, 4), '#ff2f4a', { lw: 1.2 }); }); S(c, 'M13 -36C22 -34 26 -26 24 -17L16 -17C17 -24 14 -28 10 -29z', p.c); S(c, el(20, -17, 5, 4.6), '#a89488'); c.restore();
  }
};

// ---------- chefes ----------
Object.assign(BEYOND, {
  // Guardião do Limiar: armadura feita de porta, um portal girando no peito, capuz sem rosto e uma chave do tamanho de um homem
  warden(c, p, f) {
    const k = sin(f * TAU), y = k * 1.4, gd = '#e8c878', v = p.c2, nb = '#1c2150'; c.save(); c.translate(0, 1); c.scale(0.9, 0.9);
    c.save(); c.translate(0, -30); c.strokeStyle = alpha(v, 0.35); c.lineWidth = 5; c.beginPath(); c.arc(0, -8, 41, 0, TAU); c.stroke(); c.strokeStyle = gd; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -8, 41, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, -8, 35.6, 0, TAU); c.stroke();
    for (let i = 0; i < 12; i++) at(c, cos(i * TAU / 12 + f * TAU / 12) * 38.4, -8 + sin(i * TAU / 12 + f * TAU / 12) * 38.4, i * TAU / 12 + f * TAU / 12, () => L(c, ['M-1.6 -2L1.6 0L-1.6 2', 'M0 -2.4L0 2.4M-1.6 0L1.6 0', 'M-1.6 -2L-1.6 2M1.4 -2L1.4 2'][i % 3], '#ffffff', 1.1)); c.restore();
    for (const d of [1, -1]) for (let i = 0; i < 3; i++) { const fl = sin(f * TAU + i) * 1.6; at(c, d * (25 + i * 8), -44 - i * 9 + fl + (i === 2 ? 2 : 0), d * (0.35 + i * 0.22), () => G(c, 'M-4.6 12L-6 -8L0 -19L6 -8L4.6 12L0 17z', grad(c, -5, 0, 6, 0, i % 2 ? '#3a4290' : '#5a4fb0', '#cfc2ff', '#2a2f6a'), 1.5)); }
    c.save(); c.translate(0, y); S(c, `M-17 -38C-24 -18 ${n(-27 - k)} -4 ${n(-30 - k * 2)} 4L-21 0L-15 5L-8 0L0 5L8 0L15 5L21 0L${n(30 - k * 2)} 4C${n(27 - k)} -8 22 -22 17 -38z`, nb, { ox: -4 }); G(c, 'M-6 -20L7 -20L10 2L0.5 5L-9 2z', grad(c, 0, -20, 0, 5, '#4a4fa8', '#12153a'), 1.5); L(c, 'M-6 -19L-9 1.6M7 -19L10 1.6M0.5 -20L0.5 4', gd, 1.5); L(c, `M-20 -22C-23 -12 -25 -4 ${n(-28 - k * 2)} 1M20 -22C23 -12 25 -4 ${n(28 - k * 2)} 1`, v, 1.3);
    S(c, 'M-20 -44C-24 -32 -18 -22 -13 -19L14 -19C19 -23 24 -33 20 -44C12 -50 -12 -50 -20 -44z', '#343a80', { ox: -3 }); L(c, 'M-19 -42C-22 -32 -17 -24 -12 -21M19 -42C22 -32 18 -24 13 -21', gd, 1.8);
    // portal no peito
    gl(c, 0.5, -33, 22, v, 0.75); G(c, el(0.5, -33, 11.6, 11.6), gd, 1.6); F(c, el(0.5, -33, 9.2, 9.2), '#0a0a24'); inside(c, el(0.5, -33, 9.2, 9.2), () => { for (let i = 0; i < 5; i++) { c.strokeStyle = i % 2 ? '#ffffff' : v; c.lineWidth = 1.7; c.beginPath(); for (let j = 0; j <= 16; j++) { const q = i * TAU / 5 + j * 0.2 - f * TAU, r = j * 0.62; c.lineTo(0.5 + cos(q) * r, -33 + sin(q) * r); } c.stroke(); } F(c, el(0.5, -33, 2.4, 2.4), '#ffffff'); });
    for (const d of [-1, 1]) { G(c, `M${14 * d} -50C${24 * d} -58 ${37 * d} -50 ${35 * d} -38C${30 * d} -35 ${22 * d} -36 ${16 * d} -39z`, grad(c, 14 * d, -54, 34 * d, -38, '#6a68c8', '#2a2f6a'), 1.7); L(c, `M${17 * d} -41C${24 * d} -38 ${30 * d} -37.6 ${34 * d} -40`, gd, 1.8); S(c, `M${24 * d} -53L${31 * d} -69L${32 * d} -49z`, gd, { lw: 1.4 }); }
    // capuz com fechadura no lugar do rosto
    S(c, 'M-13 -44C-18 -66 -6 -79 3 -78C15 -76 19 -62 14 -44C8 -40 -6 -40 -13 -44z', nb, { ox: -3 }); G(c, 'M-7 -47C-10 -62 -3 -71 3 -71C11 -70 14 -60 11 -47C6 -43 -2 -43 -7 -47z', '#07081c', 1.5); L(c, 'M-12 -46C-16 -64 -6 -76 3 -75.6C13 -74 17 -62 13 -46', gd, 1.6); gl(c, 2.6, -58, 14, v, 0.85); F(c, el(2.6, -60.6, 3.7, 3.7), '#ffffff'); F(c, 'M1.2 -59L4 -59L6 -49L-0.8 -49z', '#ffffff'); eyes2(c, 2.6, -60.6, 1.2);
    S(c, 'M-3 -78L3 -90L8 -77z', gd, { lw: 1.3 });
    // chave-espada
    LL(c, 'M-22 -44C-32 -38 -34 -30 -30 -24', '#343a80', 6); S(c, el(-30, -23, 4.6, 4.6), gd, { lw: 1.4 }); at(c, 33, -31, 0.12, () => { L(c, 'M0 28L0 -14', INK, 7); L(c, 'M0 28L0 -14', '#4a4fa8', 4); L(c, el(0, 33, 7.4, 7.4), INK, 6.4); L(c, el(0, 33, 7.4, 7.4), gd, 3.6); G(c, 'M-5 -14L5 -14L4.4 -50L0 -58L-4.4 -50z', grad(c, -5, 0, 5, 0, '#8a7ae0', '#ffffff', '#6a5ac0'), 1.7); G(c, 'M4 -48L17 -48L17 -43L11 -43L11 -39L17 -39L17 -34L4 -34z', grad(c, 4, 0, 17, 0, '#ffffff', '#9a8ae8'), 1.6); S(c, 'M-10 -16L10 -16L8 -11L-8 -11z', gd, { lw: 1.4 }); L(c, 'M0 -18L0 -50', v, 1.4); });
    LL(c, 'M23 -44C31 -42 35 -38 33 -33', '#343a80', 6); S(c, el(33, -31, 4.8, 4.8), gd, { lw: 1.4 }); c.restore(); c.restore();
  },
  // ---------- Campo dos Caídos ----------
  colossus(c, p, f) {
    const k = sin(f * TAU), st = k * 3, y = -abs(k) * 1.6, m = '#a8a4b0', g = p.c2, bl = (x, y0, r, l, w, q = 0) => at(c, x, y0, r, () => { G(c, `M${-w} 4L${-w} ${-l + w * 2}L0 ${-l}L${w} ${-l + w * 2}L${w} 4z`, grad(c, -w, 0, w, 0, '#5a5666', q ? '#e8e4ec' : '#b8b2c0', '#4a4654'), 1.4); L(c, `M0 1L0 ${-l + w * 2.4}`, '#ffffff', 0.7); S(c, `M${-w * 2} 2L${w * 2} 2L${w * 1.7} 5.4L${-w * 1.7} 5.4z`, '#8a4a3a', { lw: 1.1 }); });
    c.save(); c.translate(0, 1); c.scale(0.9, 0.9);
    for (const [x, s] of [[-14, -st], [13, st]]) { for (const q of [-5, 0, 5]) bl(x + q + s, -20, PI + q * 0.02, 22, 3, q === 0); }
    c.save(); c.translate(0, y); for (const [x, r, l] of [[-20, -0.95, 42], [-14, -0.62, 48], [-6, -0.3, 52], [18, 0.95, 42], [13, 0.62, 48], [7, 0.3, 52], [0, 0, 56]]) bl(x * 0.6, -36, r, l * 0.86, 3.6, x % 4 === 0);
    G(c, 'M-22 -42L-8 -52L12 -52L24 -41L17 -18L4 -12L-12 -17z', grad(c, -20, -50, 20, -14, '#8f8a98', '#5a5564', '#3a3644'), 1.9); gl(c, 1, -33, 22, g, 0.9); S(c, 'M1 -44L9 -33L1 -21L-7 -33z', g, { lw: 1.6 }); F(c, 'M1 -39L5 -33L1 -27L-3 -33z', '#fff0d8'); L(c, 'M-20 -40L-7 -33L-10 -18M22 -40L9 -33L14 -20M1 -52L1 -44M1 -21L2 -13', g, 1.6);
    for (const [x, d] of [[-24, -1], [25, 1]]) { for (const [r, l] of [[0.6, 30], [1.05, 32], [1.5, 30]]) bl(x, -42, r * d, l, 3.2, r > 1.2); for (let i = 0; i < 4; i++) bl(x + 9 * d + (i - 1.5) * 4, -26, PI - d * 0.12 + (i - 1.5) * 0.1 + k * 0.05, 28, 2.7, i % 2); S(c, `M${x - 6} -44L${x + 5} -45L${x + 13 * d} -29L${x + 6 * d} -24L${x - 4} -32z`, m); }
    S(c, 'M-9 -50L-11 -64L0 -70L12 -65L12 -51L2 -46z', '#6a6674'); F(c, 'M-6 -59L11 -60L10 -55L-5 -54z', INK); eye(c, 0, -57, g, 1.25, 1); eye(c, 7.6, -57.4, g, 1.1, -1); bl(-6, -64, -0.35, 15, 2.2, 1); bl(2, -67, 0, 17, 2.4, 1); bl(9, -64, 0.35, 15, 2.2, 1); c.restore(); c.restore();
  },
  bearer(c, p, f) {
    const st = sin(f * TAU) * 5, b = -abs(sin(f * TAU)) * 2, w = sin(f * TAU), m = '#8a7f86'; c.save(); c.translate(0, b); L(c, 'M-10 -8L-17 -80', INK, 5.4); L(c, 'M-10 -8L-17 -80', '#7a5232', 3); S(c, 'M-19 -76L-15.6 -84L-14 -75z', '#e8dcc8', { lw: 1.2 });
    S(c, `M-17 -76C-30 ${n(-80 + w * 3)} -40 ${n(-70 - w * 3)} ${n(-58)} ${n(-74 + w * 3)}L${n(-56)} ${n(-60 + w * 3)}L-61 ${n(-52 + w * 4)}L-55 ${n(-46 + w * 3)}L-57 ${n(-37 + w * 4)}C-40 ${n(-34 - w * 3)} -30 ${n(-42 + w * 3)} -13.6 -38z`, p.c, { ox: -3 }); at(c, -34, -57 + w, -0.06, () => { L(c, el(0, 0, 10, 10), p.c2, 2); F(c, 'M0 -7.4L2 -2.2L7.2 -2.2L3 1.2L4.6 6.6L0 3.4L-4.6 6.6L-3 1.2L-7.2 -2.2L-2 -2.2z', p.c2); }); L(c, `M-54 ${n(-68 + w * 3)}L-48 -63M-24 -70L-20 -60M-46 ${n(-41 + w * 3)}L-42 -47`, INK, 1.2); c.restore();
    legs(c, st, '#4a3a40', 1.15, -14); c.save(); c.translate(0, b); S(c, 'M-13 -40C-15 -26 -11 -15 -9 -9L11 -9C15 -16 15 -28 13 -40z', m); S(c, 'M-10 -13L13 -13L14 -4L8 -7L2 -3L-4 -7L-12 -4z', p.c); S(c, 'M-8 -38L10 -38L6 -22L1 -18L-4 -22z', p.c, { lw: 1.3 }); L(c, 'M-4 -33L1 -28L6 -33M-3 -27L1 -23L5 -27', p.c2, 1.8); L(c, 'M8 -34L4 -27L9 -20', INK, 1.2);
    for (const [x, d] of [[-12, -1], [13, 1]]) { S(c, `M${x - 4 * d} -43C${x + 7 * d} -47 ${x + 13 * d} -38 ${x + 11 * d} -29L${x - 2 * d} -32z`, lite(m, 0.15)); L(c, `M${x - 1 * d} -34L${x + 10 * d} -31`, p.c2, 1.6); }
    S(c, 'M-9 -44C-12 -62 13 -64 14 -48L13 -39L7 -35L-3 -36L-9 -39z', lite(m, 0.1)); F(c, 'M0 -51L14 -52L13.4 -47L7 -46L7 -37L4 -37L4 -46L0 -46.6z', INK); eye(c, 4.4, -49, '#ff6b5a', 0.95, 1); eye(c, 10.6, -49.4, '#ff6b5a', 0.8, -1); S(c, 'M0 -60C-6 -72 -20 -68 -22 -56C-16 -62 -8 -62 4 -59z', p.c); LL(c, 'M-13 -36C-20 -32 -20 -26 -14 -22', m, 5);
    at(c, 19, -19, -0.7, () => { L(c, 'M-26 0L20 0', INK, 5.6); L(c, 'M-26 0L20 0', '#7a5232', 3.2); G(c, 'M18 -5L26 -8L46 0L26 8L18 5L22 0z', grad(c, 0, -8, 0, 8, '#ffffff', '#a8a0a8', '#5a5058'), 1.7); S(c, 'M10 -3C14 -12 24 -14 26 -10L18 -2z', p.c, { lw: 1.3 }); }); LL(c, 'M13 -37C21 -34 22 -26 19 -19', m, 5); S(c, el(19, -19, 4.4, 4.4), p.c2, { lw: 1.4 }); c.restore();
  },
  captain(c, p, f) {
    const st = sin(f * TAU) * 6, b = -abs(sin(f * TAU)) * 2.4, w = sin(f * TAU + 1) * 3, red = p.c, sk = '#d8b0a0', g = '#ffc983'; c.save(); c.translate(0, b);
    S(c, `M-6 -56C-20 -58 ${n(-30 - w)} -46 ${n(-34 - w * 1.4)} -28C${n(-30 - w)} -34 -26 -36 ${n(-25 - w)} -30C-22 -40 -16 -46 -5 -48z`, '#f2ece4'); L(c, `M-10 -53C-20 -52 -27 -42 ${n(-30 - w)} -34`, '#b8a8a0', 1.2);
    S(c, `M-6 -42C-18 -34 ${n(-24 - w)} -14 ${n(-30 - w * 1.6)} 0L${n(-20 - w)} -5L${n(-15 - w)} 3L${n(-7 - w)} -4L4 -38z`, '#7a1a26'); L(c, `M${n(-28 - w * 1.4)} -2L${n(-20 - w)} -7`, g, 1.4); c.restore();
    legs(c, st, '#2a2028', 0.95, -16); c.save(); c.translate(0, b);
    at(c, -14, -21, 2.5, () => { L(c, 'M-7 0L5 0', INK, 4.6); L(c, 'M-7 0L5 0', '#3a1a1e', 2.6); G(c, 'M5 -2.6C20 -5 34 -4 46 3C32 1.6 18 1.4 5 3z', grad(c, 0, -4, 0, 4, '#ffffff', '#c8bcc4'), 1.5); S(c, 'M3 -6L6 -6L6 6L3 6z', g, { lw: 1.2 }); });
    S(c, 'M-9 -41C-11 -30 -8 -22 -9 -14L-13 -3L-3 -9L1 -2L6 -9L15 -4L10 -15C11 -24 12 -32 10 -41z', red); S(c, 'M-3 -41L6 -41L4 -24L1 -20L-2 -24z', '#f2e8dc', { lw: 1.2 }); L(c, 'M-8 -38L0 -20L-1 -10M9.4 -38L2 -20', g, 1.5); S(c, 'M-9 -20L11 -20L11.4 -15.6L-9.6 -15.6z', '#2a1a1c', { lw: 1.4 }); S(c, 'M-2 -21L5 -21L5 -14.6L-2 -14.6z', g, { lw: 1.2 }); for (const y of [-33, -28]) F(c, el(7, y, 1.1, 1.1), g);
    S(c, 'M-14 -44C-12 -50 -4 -48 -4 -42L-6 -34C-12 -34 -16 -38 -14 -44z', '#c8c0c4'); L(c, 'M-13 -40L-5 -38', g, 1.4);
    S(c, 'M-8 -50C-9 -61 11 -62 12 -50C12 -43 7 -39.6 2 -39.6C-4 -39.6 -8 -44 -8 -50z', sk); S(c, 'M-10 -45C-15 -62 -2 -69 5 -66C13 -65 14 -56 13 -50C10 -56 5 -58 1 -56C-3 -54 -6 -50 -7 -44z', '#f2ece4'); L(c, 'M-4 -63C-8 -60 -9 -54 -9 -49M4 -64C8 -62 10 -59 11 -55', '#b8a8a0', 1.1);
    S(c, 'M5 -56L13 -54L12 -44L7 -41L4 -48z', '#3a2a30', { lw: 1.3 }); eye(c, 1.4, -49.6, '#ff6b5a', 1.05, 1); eye(c, 8.8, -49.6, '#ff6b5a', 0.95, -1); L(c, 'M1 -43.4L5 -43.8', '#7a3a34', 1.3); L(c, 'M-2 -54L3 -52.6', '#8a7a74', 1.4); S(c, 'M-9 -58L-15 -66L-5 -63z', red, { lw: 1.2 });
    at(c, 17, -25, -0.62, () => { L(c, 'M-9 0L5 0', INK, 5); L(c, 'M-9 0L5 0', '#3a1a1e', 2.8); gl(c, 28, 0, 20, '#ff8a6a', 0.35); G(c, 'M5 -3C22 -6 38 -5 52 3.4C36 2 20 1.8 5 3.4z', grad(c, 0, -5, 0, 4, '#ffffff', '#ffc0b0', '#c8606a'), 1.6); S(c, 'M2 -7L6 -7C10 -4 10 4 6 7L2 7z', g, { lw: 1.3 }); }); LL(c, 'M9 -38C16 -36 19 -31 17 -26', red, 4.4); S(c, el(17, -25, 3.6, 3.6), '#2a1a1c', { lw: 1.4 }); c.restore();
  },
  // ---------- Mercado dos Ossos ----------
  auction(c, p, f) {
    const k = sin(f * TAU), y = k * 1.4, g = p.c2, cl = p.c; c.save(); c.translate(0, y + 1); c.scale(0.9, 0.9); for (const [x, r, t, q] of [[-20, -0.55, '7', 0], [-27, -1.05, '2', 1], [21, 0.5, '9', 2]]) { at(c, x * 0.4, -44, r + sin(f * TAU + q * 2) * 0.06, () => { L(c, 'M0 0C-2 -10 2 -16 0 -22', INK, 6); L(c, 'M0 0C-2 -10 2 -16 0 -22', '#e8dccb', 3.4); L(c, 'M0 -20L0 -34', INK, 3.6); L(c, 'M0 -20L0 -34', '#8a5a34', 2); S(c, el(0, -37, 8, 8), '#fff4dc', { lw: 1.4 }); L(c, t === '7' ? 'M-3 -41L3 -41L-1 -33' : t === '2' ? 'M-3 -40C-2 -43 4 -42 2 -38L-3 -33L3 -33' : 'M2 -38C-3 -36 -4 -42 0 -42C4 -42 3 -36 0 -33', '#7a1a2a', 1.8); }); }
    S(c, `M-12 -46C-19 -26 -21 -10 ${n(-24 - k)} 3L-12 -1L0 4L12 -1L${n(23 - k)} 3C20 -12 18 -28 12 -46z`, cl, { ox: -4 }); S(c, 'M-4 -46L6 -46L8 -2L0 2L-8 -2z', dark(cl, 0.45), { lw: 1.4 }); for (let i = 0; i < 5; i++) S(c, el(1, -39 + i * 8, 1.9, 1.9), g, { lw: 0.9 }); L(c, `M-10 -42C-16 -24 -18 -12 ${n(-21 - k)} 0M11 -42C16 -26 18 -12 ${n(20 - k)} 0`, g, 1.5);
    S(c, 'M-15 -48C-8 -42 10 -42 16 -48L13 -40C6 -36 -6 -36 -12 -40z', '#f4ecd8'); S(c, 'M-8 -56C-9 -70 11 -71 12 -56C12 -48 7 -44 2 -44C-4 -44 -8 -48 -8 -56z', '#e8dccb'); S(c, 'M-9 -61L13 -62L13 -54L-9 -53z', '#7a1a2a', { lw: 1.4 }); S(c, `M-8 -58L${n(-22 - k * 2)} -62L${n(-19 - k)} -55L${n(-26 - k * 2)} -50L-8 -54z`, '#7a1a2a', { lw: 1.3 }); gl(c, 4, -57.6, 9, g, 0.6); L(c, el(4, -57.6, 2.6, 2.6), g, 1.4); S(c, 'M-2 -49C2 -45 8 -46 10 -50C7 -51 1 -51 -2 -49z', '#3a0c14', { lw: 1.2 }); L(c, 'M0 -49.6L9 -50.2', '#fff', 1.4);
    S(c, 'M-15 -66L18 -68L17 -64L-14 -62z', '#2a1838', { lw: 1.5 }); S(c, 'M-9 -66L-10 -83L12 -84L13 -67z', '#2a1838', { ox: -3 }); S(c, 'M-9.4 -72L12.6 -73L13 -67.4L-9 -66.4z', g, { lw: 1.2 });
    at(c, 25, -27, 0.5 + k * 0.08, () => { L(c, 'M0 14L0 -22', INK, 6.4); L(c, 'M0 14L0 -22', '#7a4a2a', 3.8); G(c, 'M-16 -36L16 -36L18 -32L18 -24L16 -20L-16 -20L-18 -24L-18 -32z', grad(c, 0, -36, 0, -20, '#a86a3c', '#5a3018'), 1.8); for (const x of [-12, 9]) S(c, `M${x} -37L${x + 4} -37L${x + 4} -19L${x} -19z`, g, { lw: 1.2 }); }); LL(c, 'M11 -44C22 -42 27 -36 25 -28', cl, 5.4); S(c, el(25, -26, 4.2, 4.2), '#e8dccb', { lw: 1.4 }); c.restore();
  },
  merchant(c, p, f) {
    const k = sin(f * TAU), y = k * 1.2, g = p.c2, cl = p.c, jar = (x, y0, col, s = 1) => at(c, x, y0 + k * 0.8, 0, () => { gl(c, 0, 0, 14, col, 0.8); G(c, 'M-5 -6L5 -6C9 -3 9 8 6 10L-6 10C-9 8 -9 -3 -5 -6z', alpha('#e8fff8', 0.4), 1.4); wisp(c, 0, 5, 3.6, k * 1.4, col); F(c, el(-1.2, 4, 0.8, 1.1), INK); F(c, el(1.6, 4, 0.8, 1.1), INK); S(c, 'M-4 -9L4 -9L4 -5.6L-4 -5.6z', '#8a5a34', { lw: 1.1 }); }, s);
    c.save(); c.translate(0, y); L(c, 'M-30 -72L30 -72', INK, 5); L(c, 'M-30 -72L30 -72', '#7a5232', 2.8); L(c, 'M0 -72L-6 -46', '#7a5232', 2.4); for (const [x, l, q] of [[-28, 14, '#62f0c4'], [28, 12, '#8fb8ff'], [-17, 6, '#ff9ae0']]) { L(c, `M${x} -72L${x} ${-72 + l}`, '#d8c8a4', 1.2); jar(x, -72 + l + 9, q, 0.82); }
    S(c, `M-22 -42C-34 -22 -36 -6 -33 3C-20 6 -12 2 0 5C14 2 24 6 34 3C36 -8 34 -24 22 -42z`, cl, { ox: -5 }); S(c, 'M-12 -38C-18 -22 -16 -8 -12 0C-4 3 8 3 14 0C19 -8 20 -24 13 -38z', '#e8c88a', { lw: 1.5 }); L(c, 'M-14 -26C-4 -21 8 -21 17 -26M-15 -14C-4 -9 10 -9 18 -14', '#a8782a', 1.4); S(c, 'M-16 -21L18 -21L19 -15L-17 -15z', '#7a1a3a', { lw: 1.4 }); S(c, el(1, -18, 4.6, 4.6), g, { lw: 1.3 }); F(c, el(1, -18, 2, 2), '#7a1a3a'); L(c, `M-22 -40C-31 -22 -32 -8 -30 1M23 -40C31 -24 32 -8 31 1`, g, 1.8);
    for (const [d, a, b2] of [[-1, -24, -26], [1, 26, -22]]) { LL(c, `M${18 * d} -38C${30 * d} -38 ${36 * d} -32 ${(abs(a) + 9) * d} ${b2}`, cl, 6.4); S(c, el((abs(a) + 9) * d, b2 + 1, 4.8, 4.4), '#c8a8c8', { lw: 1.4 }); }
    S(c, 'M-14 -46C-17 -64 17 -66 18 -47C18 -38 10 -34 2 -34C-8 -34 -14 -38 -14 -46z', '#c8a8c8'); S(c, 'M-7 -44C-2 -36 10 -36 15 -45C8 -43 -1 -43 -7 -44z', '#3a0c1a', { lw: 1.3 }); for (let i = 0; i < 6; i++) F(c, `M${-5 + i * 3.2} -43.8L${-3.4 + i * 3.2} -40.4L${-1.8 + i * 3.2} -43.4z`, g); eye(c, 1, -50, g, 1.2, 1); eye(c, 11, -50.4, g, 1.05, -1); L(c, 'M-4 -55L4 -53M15.6 -55.6L9 -53.4', INK, 2); L(c, 'M-10 -41L-13 -35', g, 2); S(c, el(-13.4, -33.4, 2.4, 2.4), '#62f0c4', { lw: 1 });
    S(c, 'M-17 -52C-22 -70 2 -78 14 -68C22 -63 21 -55 18 -52C8 -58 -6 -58 -17 -52z', '#f4e6c8', { ox: -4 }); L(c, 'M-15 -56C-6 -66 6 -68 18 -60M-10 -66C-2 -72 8 -72 15 -67', '#b89a5a', 1.5); S(c, el(4, -63, 4.4, 5), '#ff3a5a', { lw: 1.4 }); S(c, 'M2 -68C-1 -78 4 -82 9 -84C8 -78 10 -74 6 -68z', '#62c0a8', { lw: 1.4 });
    jar(35, -32, '#ffd35a', 1.05); at(c, -33, -28, -0.2, () => { L(c, 'M0 0L0 -13', '#d8c8a4', 1.4); L(c, 'M-10 -13L10 -13', INK, 3.4); L(c, 'M-10 -13L10 -13', g, 1.8); for (const d of [-1, 1]) { L(c, `M${10 * d} -13L${13 * d} -5M${10 * d} -13L${7 * d} -5`, '#d8c8a4', 0.9); S(c, `M${5.6 * d} -5L${14.4 * d} -5C${13 * d} -1 ${7 * d} -1 ${5.6 * d} -5z`, g, { lw: 1.1 }); } }); c.restore();
  },
  // ---------- Mar de Vidro ----------
  mirrorqueen(c, p, f) {
    const k = sin(f * TAU), y = k * 1.6, v = p.c, d2 = p.c2; c.save(); c.translate(0, y); gl(c, 0, -34, 46, v, 0.35); for (let i = 0; i < 9; i++) { const q = PI + 0.25 + i * (PI - 0.5) / 8, fl = sin(f * TAU + i) * 1.4; at(c, cos(q) * (30 + fl), -44 + sin(q) * (30 + fl), q + PI / 2, () => { G(c, `M-4 7L-5 -4L0 ${i % 2 ? -13 : -17}L5 -5L3.4 7z`, grad(c, -5, 0, 5, 0, '#ffffff', v, '#4a9ab4'), 1.4); L(c, 'M0 -12L-1 6', '#ffffff', 0.9); }); }
    const dr = [['M-8 -34L-20 -14L-30 3L-14 0z', '#ffffff', '#6ac0d4'], ['M-8 -34L-14 0L0 5L1 -20z', v, '#3a8aa4'], ['M1 -20L0 5L15 0L9 -34z', '#e8fdff', v], ['M9 -34L15 0L31 3L21 -14z', v, '#2a7088']]; for (const [d, a, b] of dr) G(c, d, grad(c, -20, -30, 20, 5, a, b), 1.6); L(c, 'M-8 -34L-24 2M9 -34L25 2M-4 -20L-7 2M6 -22L8 2', '#ffffff', 0.9);
    S(c, 'M-8 -46C-10 -39 -7 -34 -8 -32L9 -32C8 -35 12 -40 9 -46z', d2); G(c, 'M-4 -46L6 -46L1 -33z', '#e8fdff', 1.1); S(c, 'M-10 -34L11 -34L10 -30L-9 -30z', '#d8c890', { lw: 1.2 });
    LL(c, 'M-8 -45C-17 -42 -20 -36 -18 -28', '#f4ffff', 3.4); L(c, 'M0.6 -47L0.6 -52', INK, 5); L(c, 'M0.6 -47L0.6 -52', '#f4ffff', 3);
    // o rosto é um espelho oval com um sorriso que não é dela
    G(c, el(1, -62, 11.6, 14), grad(c, -10, -74, 12, -50, '#fff2c0', '#d8b050', '#8a6a1a'), 1.7); const m = el(1, -62, 8.8, 11.2); G(c, m, grad(c, -8, -72, 10, -52, '#ffffff', v, '#5ab0c8'), 1.2); inside(c, m, () => { L(c, 'M-9 -56L4 -76M-5 -52L9 -72', alpha('#ffffff', 0.85), 2.6); F(c, 'M-4.6 -64C-3 -67 0 -66 0.4 -62.6C-1.4 -61.4 -4 -62 -4.6 -64z', '#12323e'); F(c, 'M3 -64C5 -67 7.6 -66 8 -63C6.6 -61.4 4 -61.4 3 -64z', '#12323e'); L(c, 'M-4 -57C-1 -52.6 5 -52.6 8 -57', '#12323e', 1.5); L(c, 'M9 -70L3 -62L7 -54', '#ffffff', 1); }); eye(c, -2, -63.4, '#ffffff', 0.6, 0); eye(c, 5.6, -63.4, '#ffffff', 0.55, 0);
    for (const [x, h, r] of [[-10, 12, -0.5], [-4, 16, -0.18], [2, 18, 0.05], [8, 15, 0.28], [12, 11, 0.55]]) at(c, x * 0.8 + 0.6, -74, r, () => G(c, `M-2.8 2L0 ${-h * 0.62}L2.8 2z`, grad(c, -3, 0, 3, 0, '#ffffff', v), 1.2));
    LL(c, 'M9 -45C18 -44 23 -40 23 -33', '#f4ffff', 3.4); at(c, 23, -31, -0.35, () => { G(c, 'M-2.4 8L-3 -30L1 -40L4 -28L2.6 8z', grad(c, -3, 0, 4, 0, '#ffffff', v, '#3a8aa4'), 1.5); L(c, 'M0.6 -36L0 6', '#ffffff', 1); S(c, 'M-7 6L7 6L5 10L-5 10z', '#d8b050', { lw: 1.2 }); L(c, 'M0 10L0 18', INK, 4.4); L(c, 'M0 10L0 18', d2, 2.4); }); c.restore();
  },
  // ---------- Cidade Invertida ----------
  clockmaker(c, p, f) {
    const k = sin(f * TAU), y = k * 1.2, g = p.c, T = (r0, r1, m, a) => { let d = ''; for (let i = 0; i < m; i++) { const q = a + i * TAU / m, w = TAU / m; for (const [u, r] of [[0, r0], [0.22, r1], [0.5, r1], [0.72, r0]]) d += (d ? 'L' : 'M') + n(cos(q + u * w) * r) + ' ' + n(sin(q + u * w) * r); } return d + 'z'; };
    c.save(); c.translate(0, y); at(c, 0, -52, 0, () => { G(c, T(24, 29, 16, f * TAU / 16), grad(c, -24, -24, 24, 24, '#fff0b8', g, '#6a4a14'), 1.7); F(c, el(0, 0, 19, 19), '#1c2044'); }); at(c, 27, -72, 0, () => G(c, T(6, 9, 8, -f * TAU / 8), grad(c, -8, -8, 8, 8, '#fff0b8', '#a87a2a'), 1.4)); at(c, -28, -70, 0, () => G(c, T(7, 10.4, 9, -f * TAU / 9), grad(c, -8, -8, 8, 8, '#ffe8a0', '#8a5a1a'), 1.4));
    for (const [d, r, l] of [[-1, -1.0, 32], [1, 1.15, 34], [-1, -1.9, 28], [1, 2.0, 28]]) at(c, d * 9, -42, r + k * 0.05, () => { L(c, `M0 0L0 ${-l * 0.5}`, INK, 5); L(c, `M0 0L0 ${-l * 0.5}`, '#d8b8a0', 2.8); G(c, `M-2 ${-l * 0.45}L-3.4 ${-l * 0.8}L0 ${-l * 1.25}L3.4 ${-l * 0.8}L2 ${-l * 0.45}z`, grad(c, -3, 0, 3, 0, '#ffffff', p.c2, '#a8884a'), 1.4); });
    S(c, 'M-13 -44C-20 -32 -28 -14 -31 3C-16 7 18 7 32 3C28 -14 21 -32 13 -44z', '#3a4478', { ox: -4 }); L(c, 'M-28 -2C-14 2 16 2 29 -2', g, 2); at(c, 1, -17, 0, () => { G(c, el(0, 0, 14.6, 14.6), grad(c, -12, -12, 12, 12, '#fff0b8', g, '#6a4a14'), 1.7); F(c, el(0, 0, 11.6, 11.6), '#fffaf0'); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; L(c, `M${n(cos(q) * 10.4)} ${n(sin(q) * 10.4)}L${n(cos(q) * (i % 3 ? 8.8 : 7.6))} ${n(sin(q) * (i % 3 ? 8.8 : 7.6))}`, '#2a2f5a', i % 3 ? 0.9 : 1.7); } at(c, 0, 0, f * TAU, () => L(c, 'M0 2L0 -8.6', '#c8322a', 1.4)); at(c, 0, 0, 0.9 + f * TAU / 8, () => L(c, 'M0 1.6L0 -6', '#1a1e40', 2)); F(c, el(0, 0, 1.6, 1.6), g); });
    S(c, 'M-12 -48C-6 -42 8 -42 14 -48L12 -38L-10 -38z', '#fff4dc', { lw: 1.4 }); S(c, 'M-8 -56C-9 -67 11 -68 12 -56C12 -49 7 -45 2 -45C-4 -45 -8 -49 -8 -56z', '#d8b8a0'); S(c, 'M-10 -54C-14 -70 2 -76 9 -70C14 -67 14 -60 13 -55C8 -62 -4 -62 -10 -54z', '#e8e4ec'); S(c, el(-5, -72, 6.6, 6), '#e8e4ec'); L(c, 'M-12 -76L3 -68', g, 1.8);
    for (const [x, r] of [[1, 4.2], [9, 3.8]]) { S(c, el(x, -56, r, r), g, { lw: 1.2 }); F(c, el(x, -56, r - 1.4, r - 1.4), '#e8fbff'); eye(c, x, -56, '#5ab0ff', 0.7, 0); } L(c, 'M2 -48.6C4 -49.6 6 -49.6 8 -48.4', '#7a3a34', 1.3); c.restore();
  },
  architect(c, p, f) {
    const k = sin(f * TAU), y = k * 1.8, g = p.c2, w = p.c; c.save(); c.translate(0, y); gl(c, 0, -40, 48, g, 0.35);
    c.strokeStyle = alpha('#a8c0ff', 0.75); c.lineWidth = 1; c.save(); c.translate(0, -44); c.rotate(f * TAU / 8); for (const r of [36, 30]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * TAU / 8); c.strokeRect(-25, -25, 50, 50); c.restore(); } for (let i = 0; i < 24; i++) L(c, `M${n(cos(i * TAU / 24) * 30)} ${n(sin(i * TAU / 24) * 30)}L${n(cos(i * TAU / 24) * (i % 2 ? 33 : 36))} ${n(sin(i * TAU / 24) * (i % 2 ? 33 : 36))}`, alpha('#c8d8ff', 0.9), 0.9); c.restore();
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); for (const [r, l, q] of [[-0.95, 46, 0], [-0.55, 44, 1], [-0.12, 36, 0], [0.32, 27, 1]]) at(c, 8, -46, r + k * 0.05, () => { G(c, `M0 -3.4L${l * 0.8} -4L${l} 0L${l * 0.8} 3L0 3.4z`, grad(c, 0, 0, l, 0, q ? '#fff8e0' : '#ffffff', q ? g : '#d8e0ff'), 1.4); for (let i = 1; i < 7; i++) L(c, `M${n(6 + i * l * 0.11)} -3.4L${n(6 + i * l * 0.11)} ${i % 2 ? -1.4 : 0.4}`, '#6a5a2a', 0.8); }); c.restore(); }
    S(c, `M-12 -46C-17 -26 -19 -10 ${n(-23 - k)} 4L-12 0L-2 5L9 0L${n(22 - k)} 4C19 -12 17 -28 12 -46z`, w, { ox: -4 }); S(c, 'M-4 -46L6 -46L7 0L-1 4L-7 0z', '#36407a', { lw: 1.3 }); L(c, 'M-6 -10L6.6 -10M-5.6 -18L6.4 -18M-5.2 -26L6.2 -26M-4.6 -34L6 -34M0.6 -44L-0.6 2', alpha('#a8c0ff', 0.8), 0.8); L(c, `M-10 -42C-15 -24 -17 -10 ${n(-20 - k)} 1M11 -42C16 -26 17 -10 ${n(19 - k)} 1`, g, 1.8); S(c, 'M-13 -47C-6 -41 8 -41 14 -47L12 -38C5 -34 -5 -34 -11 -38z', g, { lw: 1.4 });
    S(c, 'M-8 -56C-9 -69 11 -70 12 -56C12 -48 7 -44 2 -44C-4 -44 -8 -48 -8 -56z', '#f4ecd4'); L(c, 'M-7 -56L12 -56M2 -68L2 -44', alpha('#6a7ac8', 0.55), 0.8); F(c, el(2, -57, 6, 6.6), '#141a36'); at(c, 2, -57, -f * TAU / 4, () => { for (let i = 0; i < 4; i++) at(c, 0, 0, i * TAU / 4, () => F(c, 'M0 -5.6L1.2 0L0 1L-1.2 0z', i % 2 ? '#ffffff' : g)); }); eye(c, 2, -57, '#ffffff', 1.05, 0);
    S(c, 'M-12 -60L2 -80L16 -60L12 -61L2 -74L-8 -61z', g, { lw: 1.5 });
    LL(c, 'M-11 -44C-20 -42 -23 -35 -20 -28', w, 4.6); at(c, -21, -27, -0.3, () => { G(c, 'M-10 9L10 9L10 -12z', grad(c, -10, 9, 10, -10, '#fff8dc', g), 1.4); F(c, 'M0 5.4L6.6 5.4L6.6 -2z', '#1a2048'); });
    LL(c, 'M11 -44C21 -42 26 -36 25 -29', w, 4.6); at(c, 25, -28, 0.14, () => { L(c, 'M0 30L0 -24', INK, 5.4); L(c, 'M0 30L0 -24', g, 3); S(c, el(0, -26, 4, 4), g, { lw: 1.4 }); for (const d of [-1, 1]) at(c, 0, -26, PI + d * 0.34, () => G(c, 'M-1.8 0L1.8 0L0.8 24L0 28L-0.8 24z', grad(c, -2, 0, 2, 0, '#ffffff', g), 1.3)); L(c, 'M-6 -40A16 16 0 0 0 6 -40', '#a8c0ff', 1.3); }); S(c, el(25, -28, 3.8, 3.8), '#f4ecd4', { lw: 1.3 }); c.restore();
  },
  // ---------- Trono Vazio ----------
  legion(c, p, f) {
    const k = sin(f * TAU), r = p.c2, hd = (x, y, s, q) => at(c, x, y + sin(f * TAU + q) * 1.4, (q % 3 - 1) * 0.12, () => { S(c, 'M-8 -2C-9 -13 9 -14 10 -2C10 6 5 9 1 9C-4 9 -8 5 -8 -2z', mix(p.c, '#4a2430', 0.16 + (q % 3) * 0.12), { lw: 1.5 }); eye(c, -1.4, -1.4, r, 1, 1); eye(c, 5.2, -1.4, r, 0.9, -1); L(c, q % 2 ? 'M-1 4.4C1 6 3 6 5 4.4' : 'M0 5L4 5', r, 1); if (q % 4 === 1) crown(c, 1, -10, 0.72, '#c9964a'); if (q % 4 === 2) { S(c, 'M-6 -8L-9 -17L-1 -11zM5 -11L9 -18L9 -8z', dark(p.c, 0.3), { lw: 1.2 }); } }, s);
    gl(c, 0, -30, 54, r, 0.25); for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, x = d * (18 + i * 2.6), h = 34 + (i * 13) % 26, q = sin(f * TAU + i * 1.3) * 4; L(c, `M${x * 0.5} -18C${x} ${-h * 0.5} ${n(x + q)} ${-h * 0.8} ${n(x + 6 * d + q)} ${-h - 6}`, INK, 6.4); L(c, `M${x * 0.5} -18C${x} ${-h * 0.5} ${n(x + q)} ${-h * 0.8} ${n(x + 6 * d + q)} ${-h - 6}`, '#3a1a26', 3.8); for (const a of [-0.7, 0, 0.7]) at(c, x + 6 * d + q, -h - 6, a, () => { L(c, 'M0 0L0 -6', INK, 3.6); L(c, 'M0 0L0 -6', '#3a1a26', 1.8); }); }
    S(c, `M-40 3C-46 -14 -36 -34 -20 -46C-10 -58 14 -58 24 -44C38 -34 46 -14 41 3C30 ${-1 + k * 2} 22 6 12 ${2 - k * 2}C2 7 -8 ${1 + k * 2} -18 5C-26 ${1 - k * 2} -32 5 -40 3z`, p.c, { ox: -5 }); L(c, 'M-30 -4C-36 -18 -26 -32 -16 -40M32 -4C36 -18 28 -30 20 -38', alpha(r, 0.45), 1.6);
    hd(-24, -17, 0.95, 0); hd(25, -16, 0.95, 5); hd(-13, -33, 1, 1); hd(14, -34, 1, 3); hd(-6, -11, 0.86, 4); hd(9, -13, 0.9, 7); hd(1, -55, 1.35, 9);
    for (let i = 0; i < 10; i++) { const q = (f + i * 0.27) % 1; c.globalAlpha = (1 - q) * 0.7; wisp(c, -34 + i * 7.6, -34 + abs(i - 4.5) * 5 - q * 18, 3 * (1 - q) + 0.4, sin(i) * 2, i % 2 ? r : '#3a1420'); } c.globalAlpha = 1;
  },
  headsman(c, p, f) {
    const st = sin(f * TAU) * 4, b = -abs(sin(f * TAU)) * 1.8, w = sin(f * TAU + 1) * 2, r = p.c2, sk = '#8a6a6e'; at(c, -13, -44 + b, -0.72, () => { L(c, 'M0 40L0 -36', INK, 6.4); L(c, 'M0 40L0 -36', '#4a2a22', 3.8); for (const d of [-1, 1]) { c.save(); c.scale(d, 1); G(c, 'M2 -40C10 -46 24 -46 30 -40C26 -30 26 -20 31 -10C22 -6 10 -8 2 -14z', grad(c, 2, 0, 30, 0, '#2a1a20', '#8a7a84', '#f0e4ea'), 1.8); L(c, 'M27 -38C23.6 -30 23.6 -20 27.6 -12', r, 1.7); c.restore(); } S(c, 'M-4 -40L0 -52L4 -40z', '#8a7a84', { lw: 1.4 }); S(c, el(0, -27, 4.4, 4.4), r, { lw: 1.4 }); });
    legs(c, st, '#2a1a1e', 1.45, -14); c.save(); c.translate(0, b); S(c, `M-15 -16L17 -16L${n(19 + w)} 0L11 -4L4 2L-4 -3L-10 1L${n(-18 + w)} -2z`, p.c); S(c, 'M-19 -42C-22 -26 -17 -17 -14 -13L16 -13C21 -19 22 -30 18 -42z', sk); L(c, 'M0 -38L0 -18M-10 -30C-5 -27 -2 -27 0 -30C3 -27 8 -27 12 -30M-6 -20L7 -20', dark(sk, 0.4), 1.4); L(c, 'M-16 -40L14 -16M17 -40L-12 -16', INK, 5); L(c, 'M-16 -40L14 -16M17 -40L-12 -16', '#5a2018', 2.8); S(c, el(0.6, -28, 4.4, 4.4), r, { lw: 1.4 }); S(c, 'M-16 -18L18 -18L18 -12L-16 -12z', '#3a1a16'); for (const x of [-10, -2, 8]) S(c, `M${x} -13L${x + 5} -13L${x + 2.4} -5z`, '#d8ccc4', { lw: 1.1 });
    for (const [x, d] of [[-19, -1], [18, 1]]) { S(c, `M${x - 3 * d} -46C${x + 9 * d} -47 ${x + 13 * d} -38 ${x + 9 * d} -31L${x - 3 * d} -33z`, '#3a2a30'); S(c, `M${x + 1 * d} -46L${x + 6 * d} -57L${x + 8 * d} -43z`, '#d8ccc4', { lw: 1.3 }); }
    S(c, `M-13 -40C-17 -62 -4 -76 6 -72C17 -68 18 -54 15 -40C8 -34 -6 -34 -13 -40z`, p.c, { ox: -3 }); S(c, 'M4 -72C2 -80 -8 -82 -14 -76C-10 -76 -6 -74 -5 -68z', p.c, { lw: 1.4 }); F(c, 'M-2 -56L5 -53L4 -49L-3 -50zM15 -56L9 -53L9.6 -49L15 -50.4z', INK); eye(c, 1.4, -52.4, r, 1.25, 1); eye(c, 11.6, -52.6, r, 1.1, -1); L(c, 'M-6 -40L-3 -44L1 -40L5 -44L9 -40L13 -43', alpha(r, 0.8), 1.3); L(c, 'M4 -68C5 -62 6 -60 6.4 -56', dark(p.c, 0.5), 1.4);
    LL(c, 'M-20 -36C-28 -30 -27 -22 -20 -21', sk, 6.4); S(c, el(-19, -21, 5, 4.8), '#3a2a30', { lw: 1.4 }); LL(c, 'M20 -36C28 -31 28 -22 24 -16', sk, 6.4); S(c, 'M19 -21L29 -21L28 -13L20 -13z', '#3a2a30', { lw: 1.4 }); S(c, el(24, -11, 5, 4.8), sk, { lw: 1.4 }); L(c, 'M24 -8L23 2M23 -2L26 6', '#8a8088', 2.2); c.restore();
  }
});
const eyes2 = (c, x, y, s) => eye(c, x, y, '#ffffff', s, 0);

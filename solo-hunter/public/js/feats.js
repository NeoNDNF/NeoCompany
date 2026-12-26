// O visual das habilidades deste lado: do corte simples do começo ao que só um monarca lança.
import * as S from './sprites.js';
import * as D from './data.js';
import { ART, soulSpr } from './arcana.js';
import { sfx, buzz } from './audio.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math, out3 = k => 1 - (1 - k) ** 3, cl = v => max(0, min(1, v)), rnd = (a, b) => a + Math.random() * (b - a);
const glow = (c, col, x, y, r, a = 1, sy = 1) => { if (a <= 0) return; c.globalAlpha = a; c.drawImage(S.glow(col, 1), x - r, y - r * sy, r * 2, r * 2 * sy); };
// meia-lua: cresce de a0 até a1, grossa no meio, afinando nas pontas
const moon = (c, R, a0, a1, T, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 18; i++) { const u = a0 + (a1 - a0) * i / 18; c.lineTo(cos(u) * R, sin(u) * R); } for (let i = 18; i >= 0; i--) { const u = a0 + (a1 - a0) * i / 18, d = R - T * sin(i / 18 * PI); c.lineTo(cos(u) * d, sin(u) * d); } c.fill(); };
const art = (V, f, x, y, l, o) => V.p({ k: 'art', f, x, y, l, ...o });

// espada celeste, desenhada uma vez; ponta em (32,146)
const great = V => { if (V.gs_) return V.gs_; const v = S.mk(128, 300), c = v.getContext('2d'); c.scale(2, 2); c.translate(32, 146); S.S(c, 'M0 0L-9 -16L-10 -96L10 -96L9 -16z', '#ffe7a6', { ox: 4, lw: 2 }); c.fillStyle = '#fffdf2'; c.fill(new Path2D('M0 -8L-3 -20L-3.500 -94L3.500 -94L3 -20z')); S.S(c, 'M0 -92L-13 -94C-22 -94 -26 -100 -29 -108C-20 -104 -14 -105 0 -105C14 -105 20 -104 29 -108C26 -100 22 -94 13 -94z', '#e0a02e', { oy: 2, lw: 2 }); S.S(c, 'M-3.500 -105L-3 -126L3 -126L3.500 -105z', '#7a3f1c', { lw: 1.6 }); S.S(c, 'M0 -138L6 -131L0 -124L-6 -131z', '#7fe8ff', { lw: 1.6 }); return V.gs_ = v; };

Object.assign(ART, {
  // Corte Giratório: duas meias-luas perseguindo uma à outra
  whirl(c, p, V, k) {
    const a = 1 - k, r = p.t * 17; c.save(); c.translate(p.x, p.y); c.scale(1, 0.72); for (const o of [0, PI]) { c.globalAlpha = 0.55 * min(1, a * 1.6); moon(c, p.s, r + o - 2.5, r + o, p.s * 0.42 * a + 4, p.c); c.globalAlpha = min(1, a * 1.8); moon(c, p.s * 0.98, r + o - 1.7, r + o, p.s * 0.17 * a + 2, '#ffffff'); } c.restore();
  },
  // Estocada: a lança de sombra que vai na frente
  spear(c, p, V, k) {
    const u = out3(min(1, k * 2.2)) * p.s, a = min(1, (1 - k) * 2); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = 0.5 * a; c.fillStyle = p.c; c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(u * 0.6, -30 * a, u + 34, 0); c.quadraticCurveTo(u * 0.6, 30 * a, -10, 0); c.fill(); glow(c, p.c, u, 0, 46, a);
    c.globalAlpha = a; S.S(c, `M${(u + 46).toFixed(0)} 0L${(u - 8).toFixed(0)} -15L${(u + 2).toFixed(0)} -5L${(u * 0.2).toFixed(0)} -2.500L${(u * 0.2).toFixed(0)} 2.500L${(u + 2).toFixed(0)} 5L${(u - 8).toFixed(0)} 15z`, '#dffff4', { lw: 1.8, ol: '#0b3a30', dk: 0.25 }); c.lineWidth = 2.4 * a; for (let j = 0; j < 3; j++) { c.strokeStyle = j % 2 ? '#fff' : p.c; c.beginPath(); c.ellipse(u * (0.35 + j * 0.25), 0, 6 + 5 * k, 20 + 12 * k - j * 3, 0, 0, TAU); c.stroke(); } c.restore();
  },
  // Nova Gélida: o chão congela e cristais rompem de dentro para fora
  frost(c, p, V, k) {
    const a = min(1, (1 - k) * 2.6), g = out3(cl(p.t / 0.22)); c.save(); c.translate(p.x, p.y); c.scale(1, 0.68); glow(c, '#8fd8ff', 0, 0, p.s * 1.25 * g, 0.55 * a); c.globalAlpha = 0.42 * a; c.fillStyle = '#c9f0ff'; c.beginPath(); c.arc(0, 0, p.s * g, 0, TAU); c.fill(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, p.s * g, 0, TAU); c.stroke();
    for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(p.s * 0.92 * g, 0); for (const m of [0.4, 0.64]) for (const s of [-1, 1]) { c.moveTo(p.s * m * g, 0); c.lineTo(p.s * (m + 0.15) * g, s * p.s * 0.15 * g); } c.stroke(); } c.restore();
    for (const [n, d, h, t0] of [[7, 0.42, 34, 0.04], [11, 0.72, 48, 0.1], [15, 1, 62, 0.16]]) for (let i = 0; i < n; i++) { const q = i * TAU / n + d * 3, u = out3(cl((p.t - t0) / 0.13)); if (u <= 0) continue; const x = p.x + cos(q) * p.s * d, y = p.y + sin(q) * p.s * d * 0.68, H = h * u * (0.75 + 0.35 * abs(sin(i * 5.3))), w = 8 + d * 3, l = cos(q) * 0.42; c.save(); c.globalAlpha = a; c.translate(x, y); c.transform(1, 0, -l, 1, 0, 0); c.fillStyle = '#1c5a86'; c.beginPath(); c.moveTo(-w - 1.6, 3); c.lineTo(-w * 0.5, -H * 0.6); c.lineTo(0, -H - 3); c.lineTo(w * 0.6, -H * 0.5); c.lineTo(w + 1.6, 3); c.fill(); c.fillStyle = '#8fdcff'; c.beginPath(); c.moveTo(-w, 1); c.lineTo(-w * 0.45, -H * 0.58); c.lineTo(0, -H); c.lineTo(w * 0.5, -H * 0.48); c.lineTo(w, 1); c.fill(); c.fillStyle = '#f2fcff'; c.beginPath(); c.moveTo(-w, 1); c.lineTo(-w * 0.45, -H * 0.58); c.lineTo(0, -H); c.lineTo(-1, 1); c.fill(); c.restore(); }
    if (k > 0.72 && !p.brk) { p.brk = 1; for (let i = 0; i < 22; i++) { const q = rnd(0, TAU), d = rnd(0.4, 1) * p.s; art(V, 'glass', p.x + cos(q) * d, p.y + sin(q) * d * 0.68 - 16, rnd(0.4, 0.7), { vx: cos(q) * 90, vy: -rnd(40, 160), g: 420, c: i % 2 ? '#dffbff' : '#8fdcff', s: rnd(6, 12), a: rnd(0, 6), w: rnd(-8, 8) }); } sfx('ki:crash', p.x, p.y); }
  },
  // Chuva de Espadas: círculo dourado no alto e lâminas que ficam cravadas
  heaven(c, p, V, k) { const a = min(1, k * 8) * min(1, (1 - k) * 4), y = p.y - 178; c.save(); c.translate(p.x, y); c.scale(1, 0.36); glow(c, '#ffc83d', 0, 0, 150, 0.8 * a); c.globalAlpha = a; c.rotate(p.t * 0.9); for (const [R, w, cc] of [[104, 3, '#ffe39a'], [92, 1.5, '#ffffff'], [58, 2.4, '#ffd35a']]) { c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); } c.fillStyle = '#fff3c4'; for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(88, 0); c.lineTo(68, -8); c.lineTo(44, 0); c.lineTo(68, 8); c.fill(); } c.restore(); },
  planted(c, p, V, k) { const a = min(1, (1 - k) * 2.6), j = sin(p.t * 60) * 0.05 * max(0, 1 - p.t * 5); glow(c, '#ffc83d', p.x, p.y - 26, 40, 0.75 * a); c.save(); c.globalAlpha = a; c.translate(p.x, p.y + 9); c.rotate(p.a + j); c.beginPath(); c.rect(-40, -170, 80, 161); c.clip(); c.drawImage(great(V), -26, -119, 52, 122); c.restore(); },
  // Passo do Vazio: a fenda fica aberta no ar um instante depois do corte
  voidcut(c, p, V, k) {
    const e = out3(min(1, k * 3.4)), a = k < 0.55 ? 1 : (1 - k) / 0.45, l = p.s * e, w = p.s * 0.13 * (k < 0.55 ? 0.7 + 0.3 * sin(p.t * 40) : a); c.save(); c.translate(p.x, p.y); c.rotate(p.a); glow(c, '#8a4cff', 0, 0, p.s * 0.8, 0.7 * a, 0.45); c.globalAlpha = a; for (const [m, cc] of [[1.9, '#b58cff'], [1.15, '#f1e6ff'], [0.75, '#0a0414']]) { c.fillStyle = cc; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w * m, l, 0); c.quadraticCurveTo(0, w * m, -l, 0); c.fill(); } c.restore();
  },
  // Buraco Negro no fim: tudo é sugado e volta de uma vez
  implode(c, p, V, k) { const s = k < 0.22 ? 1 - k / 0.22 : 0, e = out3(cl((k - 0.18) / 0.82)), a = 1 - k; if (s > 0) { c.globalAlpha = 1; c.fillStyle = '#07060d'; c.beginPath(); c.arc(p.x, p.y, p.s * 0.6 * s, 0, TAU); c.fill(); return; } c.save(); c.globalCompositeOperation = 'lighter'; glow(c, '#8a6bff', p.x, p.y, p.s * 1.7 * e + 10, a); glow(c, '#ffffff', p.x, p.y, p.s * 0.8 * a + 4, a); c.translate(p.x, p.y); c.globalAlpha = a; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12 + 0.02); const L = p.s * (i % 2 ? 1.5 : 1) * e, w = 7 * a; c.fillStyle = i % 2 ? '#c9b6ff' : '#ffffff'; c.beginPath(); c.moveTo(L * 0.25, -w); c.lineTo(L, 0); c.lineTo(L * 0.25, w); c.fill(); } c.restore(); },
  // Ecos: o corpo se divide em dois
  split(c, p, V, k) { const e = out3(k), a = 1 - k; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.globalAlpha = a * (0.9 - i * 0.2); S.blit(c, p.spr, p.x + s * (36 * e - i * 7 * e), p.y + 6 * e, p.fl, 1, 1); } glow(c, p.c, p.x, p.y - 20, 60 * (1 - 0.4 * k), a * 0.8); },
  // Frenesi: três garras a cada golpe
  claw(c, p, V, k) { const e = out3(min(1, k * 2.4)), a = 1 - k; c.save(); c.translate(p.x, p.y); c.rotate(p.a); for (const j of [-1, 0, 1]) { const L = p.s * (j ? 0.82 : 1), w = 6.5 * a; c.save(); c.translate(j * 5, j * 17); for (const [m, cc] of [[1.7, '#ff2a1a'], [0.8, '#ffd8b0']]) { c.globalAlpha = a; c.fillStyle = cc; c.beginPath(); c.moveTo(-L, 9); c.quadraticCurveTo(0, -12 - w * m, -L + 2 * L * e, 5); c.quadraticCurveTo(0, -12 + w * m, -L, 9); c.fill(); } c.restore(); } c.restore(); },
  // Contra-ataque: o escudo estoura numa cruz de aço
  riposte(c, p, V, k) { const a = min(1, (1 - k) * 1.7), e = out3(min(1, k * 2.6)); c.save(); c.translate(p.x, p.y); glow(c, '#ff8a5a', 0, 0, p.s * 1.1, 0.8 * a); for (const [q, d] of [[-0.62, 1], [0.62, -1]]) { c.save(); c.rotate(q); c.scale(1, 0.5); for (const [m, cc] of [[0.4, '#ff7a3a'], [0.24, '#ffd0a0'], [0.1, '#ffffff']]) { c.globalAlpha = a; moon(c, p.s, d > 0 ? -2.9 : -0.3, d > 0 ? -2.9 + 2.7 * e : -0.3 - 2.7 * e, p.s * m * a + 2, cc); } c.restore(); } c.restore(); }
});

// ---------- abertura: quando o jogador aperta o botão ----------
export function cast(V, r, p, k, x, y, a) {
  const z = D.SKILLS[k];
  if (k === 'giro') { art(V, 'whirl', x, y - 12, 0.46, { s: 92, c: p?.st.c1 && p.st.c1 !== '#ffffff' ? p.st.c1 : z.col }); V.smoke(x, y, '#8a8070', 5, { s: 6 }); V.shake(3); }
  else if (k === 'estocada') { art(V, 'spear', x, y - 16, 0.42, { s: 175, a, c: z.col }); V.shake(3); }
  else if (k === 'laminas') { for (let i = 0; i < 6; i++) V.p({ k: 'cut', x: x + cos(a + (i - 2.5) * 0.42) * 26, y: y - 14 + sin(a + (i - 2.5) * 0.42) * 26, a: a + (i - 2.5) * 0.42, s: 34, c: z.col, l: 0.24 }); V.shake(2); }
  else if (k === 'chuva') { art(V, 'heaven', x, y, 1.9, {}); V.flash = 0.2; V.flashC = '#ffe39a'; }
  else if (k === 'passo') { V.flash = 0.55; V.flashC = '#12061f'; V.stop = max(V.stop, 0.07); V.shake(6); if (p) (V.vis[p.id] ||= {}).ghosts = 0.35; buzz(20); }
  else if (k === 'ecos') { if (p?.hid1) { const col = D.SHC[p.look.shc || 0] || '#62f0c4'; art(V, 'split', x, y, 0.55, { spr: soulSpr(p, col), fl: p.fl, c: col }); for (const s of [-1, 1]) { V.p({ k: 'pillar', x: x + s * 34, y: y + 6, s: 24, c: col, l: 0.6 }); V.ring(x + s * 34, y + 6, 40, col, 0.45, 5); } } V.flash = 0.25; V.flashC = '#7fe0c8'; V.shake(5); }
  else if (k === 'frenesi') { for (const [m, cc, w] of [[150, '#ff2a1a', 16], [105, '#ffd0b0', 6], [70, '#ff5a4a', 9]]) V.ring(x, y - 14, m, cc, 0.5, w); for (const q of [-0.5, 0.5]) art(V, 'claw', x, y - 26, 0.5, { s: 84, a: q }); V.crack(x, y, 90, '#ff3a2a'); V.flash = 0.45; V.flashC = '#ff2a1a'; V.stop = max(V.stop, 0.09); V.punch = max(V.punch, 0.07); V.shake(9); V.word(x, y - 78, 'Frenesi', '#ff6a5a', 24, 0.9); buzz([30, 20, 50]); }
  else if (k === 'dragao') { V.flash = 0.3; V.flashC = '#5affc8'; V.punch = max(V.punch, 0.06); V.shake(9); buzz([20, 20, 60]); }
}
// ---------- impacto: quando a área acerta ----------
export function impact(V, z) {
  if (z.st === 'nova') { art(V, 'frost', z.x, z.y, 1.05, { s: z.r }); V.ring(z.x, z.y, z.r * 1.1, '#dff8ff', 0.4, 10); V.flash = 0.25; V.flashC = '#c9f0ff'; V.shake(6); }
  else if (z.st === 'counter') { art(V, 'riposte', z.x, z.y - 14, 0.5, { s: z.r }); V.ring(z.x, z.y, z.r, '#ff8a5a', 0.4, 12); V.burst(z.x, z.y, '#ffc49a', 18, 320, { k: 'spark' }); V.crack(z.x, z.y, z.r * 0.8, '#ff8a5a'); V.shake(6); sfx('ki:counter', z.x, z.y); }
  else if (z.st === 'implode') { art(V, 'implode', z.x, z.y, 0.6, { s: z.r }); V.ring(z.x, z.y, z.r * 1.25, '#c9b6ff', 0.5, 14); V.burst(z.x, z.y, '#e2d6ff', 20, 380, { k: 'star', s: 5 }); V.crack(z.x, z.y, z.r * 0.9, '#8a6bff'); V.stop = max(V.stop, 0.05); V.shake(9); sfx('ki:implode', z.x, z.y); }
  else if (z.st === 'sword') { art(V, 'planted', z.x, z.y, 0.85, { a: rnd(-0.16, 0.16) }); V.ring(z.x, z.y, z.r, '#fff0c9', 0.3, 6); V.burst(z.x, z.y, '#ffe9a8', 7, 190, { k: 'spark' }); V.crack(z.x, z.y, z.r * 0.6, '#ffc83d'); V.shake(2.6); sfx('ki:sword', z.x, z.y, 0.8); }
  else return false; return true;
}
// espada caindo, antes de cravar
export function fall(c, V, z, k) { const h = (1 - k * k) * 300; c.save(); c.globalAlpha = 0.5 * k; c.fillStyle = '#ffc83d'; c.beginPath(); c.ellipse(z.x, z.y, z.r * 0.7 * k, z.r * 0.4 * k, 0, 0, TAU); c.fill(); c.globalAlpha = 0.45; const g = c.createLinearGradient(0, z.y - h - 230, 0, z.y - h - 60); g.addColorStop(0, 'rgba(255,200,61,0)'); g.addColorStop(1, 'rgba(255,240,190,1)'); c.fillStyle = g; c.fillRect(z.x - 9, z.y - h - 230, 18, 180); c.globalAlpha = 1; c.drawImage(great(V), z.x - 26, z.y - h - 119, 52, 122); c.restore(); }
// lâmina espectral em voo
export function blade(c, t) { c.drawImage(S.glow('#7fd8ff', 0.9), -40, -20, 66, 40); c.globalAlpha = 0.5; c.fillStyle = '#7fd8ff'; c.beginPath(); c.moveTo(-6, -5); c.lineTo(-52, 0); c.lineTo(-6, 5); c.fill(); c.globalAlpha = 1; c.scale(1, 0.72 + 0.28 * sin(t * 26)); c.fillStyle = '#1b5a80'; c.beginPath(); c.moveTo(26, 0); c.lineTo(8, -8.5); c.lineTo(-10, -6); c.lineTo(-18, 0); c.lineTo(-10, 6); c.lineTo(8, 8.5); c.fill(); c.fillStyle = '#bfeeff'; c.beginPath(); c.moveTo(23, 0); c.lineTo(7, -6.5); c.lineTo(-9, -4.4); c.lineTo(-15, 0); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(23, 0); c.lineTo(7, 6.5); c.lineTo(-9, 4.4); c.lineTo(-15, 0); c.fill(); }
// Buraco Negro: disco inclinado que passa por trás e pela frente do núcleo
export function hole(c, z, t) {
  const u = min(1, z.t * 5) * min(1, (z.dur - z.t) * 6), R = z.r * u; if (R <= 0) return; c.save(); c.translate(z.x, z.y); glow(c, '#6a3cff', 0, 0, R * 2.2, 0.9); c.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const f = (t * 0.9 + i / 14) % 1, d = R * (2.1 - 1.5 * f), q = i * 2.4 + f * 3.4; c.globalAlpha = f * 0.9; c.strokeStyle = i % 3 ? '#b9a0ff' : '#ffffff'; c.lineWidth = 2.4 * f; c.beginPath(); c.arc(0, 0, d, q, q + 0.5); c.stroke(); }
  c.rotate(-0.32); const ring = (a0, a1) => { c.save(); c.scale(1, 0.34); for (const [m, w, cc, al] of [[1.42, 0.2, '#5a2cff', 0.7], [1.22, 0.2, '#b06aff', 0.85], [1.03, 0.16, '#ffb0f0', 0.95], [0.9, 0.07, '#ffffff', 1]]) { c.globalAlpha = al; c.strokeStyle = cc; c.lineWidth = R * w; c.lineCap = 'butt'; c.beginPath(); c.arc(0, 0, R * m, a0, a1); c.stroke(); } c.restore(); };
  ring(PI, TAU); c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, R * 0.62, 0, TAU); c.fill(); c.fillStyle = '#c08aff'; c.beginPath(); c.arc(0, 0, R * 0.655, PI, TAU); c.arc(0, 0, R * 0.6, 0, PI); c.fill(); c.fillStyle = '#04030a'; c.beginPath(); c.arc(0, 0, R * 0.58, 0, TAU); c.fill(); ring(0, PI); c.restore(); c.globalAlpha = 1;
}
// Frenesi ligado: chamas de fera em volta do corpo
export function rage(c, x, y, t) { c.save(); c.translate(x, y); glow(c, '#ff2a1a', 0, -26, 84, 0.75 + 0.2 * sin(t * 14)); for (const [m, cc, al] of [[1.15, '#a80f0a', 0.8], [0.9, '#ff3a22', 0.85], [0.6, '#ffb04a', 0.9]]) { c.globalAlpha = al; c.fillStyle = cc; c.beginPath(); c.moveTo(-38 * m, 2); for (let i = 0; i <= 8; i++) { const q = i / 8, w = (q - 0.5) * 84 * m, h = (38 + 44 * sin(q * PI)) * m * (i % 2 ? 1.25 + 0.25 * sin(t * 19 + i * 2) : 0.72); c.lineTo(w, 2 - h); } c.lineTo(38 * m, 2); c.quadraticCurveTo(0, 13, -38 * m, 2); c.fill(); } c.restore(); c.globalAlpha = 1; }
// Tempestade: nuvem carregada em cima e corrente elétrica no chão
export function storm(c, V, p, v) {
  const t = V.t, a = min(1, v.storm * 2, (5 - v.storm) * 4), N = [[-34, 4, 17], [32, 5, 16], [-17, -8, 21], [16, -7, 20], [0, 4, 22], [-2, -16, 17]], hot = sin(t * 9) + sin(t * 23) > 1.1; c.save(); c.globalAlpha = 0.9 * a; c.translate(p.x, p.y); c.save(); c.scale(1, 0.5); c.strokeStyle = '#8fd0ff'; for (let j = 0; j < 3; j++) { c.lineWidth = j ? 1.6 : 3; c.beginPath(); for (let i = 0; i <= 14; i++) { const q = t * (j % 2 ? -3 : 3) + j * 2 + i * 0.13, R = 74 - j * 12 + rnd(-6, 6); c.lineTo(cos(q) * R, sin(q) * R); } c.stroke(); } c.restore();
  c.translate(0, -100); glow(c, '#5a9cff', 0, 0, 74, 0.8 * a, 0.7); c.globalAlpha = a; for (const [o, f] of [[2, S.INK], [0, 0]]) for (const [x, y, q] of N) { c.fillStyle = f || (y < -5 ? hot ? '#cfe6ff' : '#6d86bd' : hot ? '#8fb4ee' : '#3f5185'); c.beginPath(); c.arc(x + sin(t * 1.6 + x) * 2, y, q + o, 0, TAU); c.fill(); } if (hot) { c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-20, -6); c.lineTo(-6, 3); c.lineTo(2, -7); c.lineTo(20, 4); c.stroke(); } c.restore(); c.globalAlpha = 1;
}

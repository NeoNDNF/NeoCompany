// O que se vê das armas vivas: os 14 poderes na luta e o corpo delas mudando conforme comem.
import * as S from './sprites.js';
import { sfx } from './audio.js';
import { eye, blink, fangs } from './night.js';
import { perch } from './living.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, PI, hypot } = Math, rnd = (a, b) => a + Math.random() * (b - a), cl = v => max(0, min(1, v)), out3 = k => 1 - (1 - k) ** 3, INK = S.INK, n = v => v.toFixed(1);
const at = (c, x, y, r, fn, s = 1) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); fn(c); c.restore(); };
const line = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); }, fill = (c, d, col, w = 1.6) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(p); } };
const glow = (c, x, y, r, col, a = 0.8) => { const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(S.glow(col, 1), x - r, y - r, r * 2, r * 2); c.globalAlpha = o; };
const once = (z, f) => { if (!z.bm) { z.bm = 1; f(); } };
const ring = (c, x, y, r, w, col, q = 1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, max(0, r), max(0, r * q), 0, 0, TAU); c.stroke(); };

// ---------- áreas ----------
export function zone(c, V, z, r) {
  if (z.k !== 'lv' && !z.st?.startsWith?.('lv:')) return false;
  const t = V.t, post = z.t - z.tel, k = z.tel ? cl(z.t / z.tel) : 1, p = r.players.find(q => q.id === z.own), e = z.tg && r.en.find(q => q.id === z.tg);
  c.save(); (z.k === 'lv' ? THING : HIT)[z.st.replace('lv:', '')]?.(c, V, z, { t, post, k, p, e, r }); c.restore(); return true;
}
const THING = {
  // A Insone: um olho aberto no ar, com cílios, seguindo quem ela vai acertar
  watch(c, V, z, { t, post, p, r }) {
    if (!p) return; const [x, y] = perch(z, p), u = out3(cl(post / 0.35)) * cl((z.dur - post) * 4); if (u <= 0) return; once(z, () => { V.ring(x, y, 30, '#b9ccff', 0.35, 5); V.burst(x, y, '#dfe6ff', 8, 120, { k: 'spark' }); sfx('ki:lid', x, y, 0.7); });
    const b = r.en.filter(q => !q.dead).sort((a, b) => hypot(a.x - x, a.y - y) - hypot(b.x - x, b.y - y))[0], a = b ? Math.atan2(b.y - y, b.x - x) : 0, beat = z.sh > 0 ? 1.25 : 1; glow(c, x, y, 34, '#7a90ff', 0.75 * u);
    at(c, x, y, 0, () => { for (let i = -3; i < 4; i++) { const q = -PI / 2 + i * 0.34; line(c, `M${n(cos(q) * 13)} ${n(sin(q) * 8)}L${n(cos(q) * (19 - abs(i)))} ${n(sin(q) * 16)}`, INK, 2.6); line(c, `M${n(cos(q) * 13)} ${n(sin(q) * 8)}L${n(cos(q) * (19 - abs(i)))} ${n(sin(q) * 16)}`, '#8ea2f0', 1.1); } eye(c, 0, 0, 10, z.v === 1 ? '#ff5a7a' : '#7f9aff', { open: max(0.05, u * blink(t, z.v)), lid: '#1d2658', lx: cos(a), ly: sin(a), slit: 0.3, glow: 0.6 }); }, beat * (0.6 + 0.4 * u));
  },
  // Mãe das Raízes: a semente abre numa flor que morde
  flower(c, V, z, { t, post, k }) {
    const u = post < 0 ? 0 : out3(cl(post / 0.4)) * cl((z.dur - post) * 3); if (post < 0) { at(c, z.x, z.y, 0, () => fill(c, `M-6 0C-7 ${n(-7 * k)} -2 ${n(-13 * k)} 0 ${n(-14 * k)}C2 ${n(-13 * k)} 7 ${n(-7 * k)} 6 0C3 3 -3 3 -6 0z`, '#c4e86a')); return; }
    once(z, () => { V.burst(z.x, z.y - 8, '#c4e86a', 9, 130, { k: 'petal', s: 4 }); V.smoke(z.x, z.y, '#3a2a18', 4, { s: 5 }); sfx('ki:root', z.x, z.y, 0.45); }); if (u <= 0) return;
    const q = z.nip > 0 ? z.nip : 0, tx = (z.nx || 0) * q, ty = (z.ny || 0) * q, w = sin(t * 2.4 + z.id) * 3; z.nip = max(0, q - 0.07); glow(c, z.x, z.y - 18, 40, '#ff5a8a', 0.4 * u);
    at(c, z.x, z.y, 0, () => { for (const d of [-1, 1]) fill(c, `M0 0C${d * 8} -8 ${d * 20} -7 ${d * 24} 0C${d * 15} 3 ${d * 7} 4 0 0z`, d > 0 ? '#5c8a3a' : '#79a84a'); const hx = w + tx * 26, hy = -34 + ty * 26; for (const [cc, lw] of [[INK, 6.6], ['#5c8a3a', 3.8]]) line(c, `M0 0C${n(-6 + w)} -12 ${n(hx - 4)} ${n(hy + 18)} ${n(hx)} ${n(hy)}`, cc, lw);
      at(c, hx, hy, tx * 0.6, () => { for (let i = 0; i < 9; i++) at(c, 0, 0, i * TAU / 9 + t * 0.3, () => fill(c, 'M4 -4.6C10 -9 17 -7 19 0C17 7 10 9 4 4.6z', i % 2 ? '#ff5a8a' : '#d8386a', 1.4)); const o = 0.35 + q * 0.65 + 0.12 * sin(t * 5); c.fillStyle = '#3a0818'; c.beginPath(); c.arc(0, 0, 9.4, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); for (let i = 0; i < 9; i++) at(c, 0, 0, i * TAU / 9, () => fill(c, `M9 -2.8L${n(9 - 6.5 * (1.15 - o * 0.6))} 0L9 2.8z`, '#fff6de', 0.9)); }, 0.9); }, u);
  },
  // Língua do Brejo: a língua sai do cabo e gruda em quem está longe
  tongue(c, V, z, { post, p, e }) {
    if (!p) return; const q = e || z, u = post < 0.09 ? post / 0.09 : 1, x0 = p.x + (p.fl || 1) * 9, y0 = p.y - 18, x1 = x0 + (q.x - x0) * u, y1 = y0 + (q.y - 12 - y0) * u, f = cl((z.dur - post) * 8); if (f <= 0) return;
    once(z, () => { sfx('ki:lick', p.x, p.y); V.burst(q.x, q.y - 12, '#ff9ab4', 10, 170); }); const mx = (x0 + x1) / 2 + sin(V.t * 30) * 7, my = (y0 + y1) / 2 - 16, d = `M${n(x0)} ${n(y0)}Q${n(mx)} ${n(my)} ${n(x1)} ${n(y1)}`; c.globalAlpha = f; for (const [cc, w] of [[INK, 15], ['#d9486e', 11], ['#ff7f9e', 7], ['#ffc4d2', 1.8]]) line(c, d, cc, w); at(c, x1, y1, Math.atan2(y1 - my, x1 - mx), () => { fill(c, 'M-8 -7C2 -12 14 -11 17 -3L10 0L17 3C14 11 2 12 -8 7z', '#ff7f9e', 2.2); line(c, 'M-4 0L9 0', '#b03356', 1.8); });
  },
  // Guelra Abissal: preso numa bolha
  bubble(c, V, z, { t, post, e }) {
    const q = e || z, R = (z.r + 8) * out3(cl(post / 0.2)), x = q.x, y = q.y - z.r * 0.55, w = 1 + sin(t * 9) * 0.04; once(z, () => sfx('ki:bub', x, y, 0.8)); glow(c, x, y, R * 1.5, '#4fc8ff', 0.4); const g = c.createRadialGradient(x - R * 0.3, y - R * 0.4, R * 0.1, x, y, R); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(0.7, 'rgba(90,200,255,.16)'); g.addColorStop(1, 'rgba(160,240,255,.62)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, R * w, R / w, 0, 0, TAU); c.fill(); c.strokeStyle = '#e6fbff'; c.lineWidth = 2; c.stroke(); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, R * 0.76, -2.7, -1.9); c.stroke(); c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(x + sin(i * 2.4 + t * 3) * R * 0.5, y + R * (0.7 - 1.3 * u), 2.4, 0, TAU); c.fill(); }
  },
  // Remorso: mãos saem do chão e seguram
  hands(c, V, z, { t, post, k, e }) {
    const x = e?.x ?? z.x, y = (e?.y ?? z.y) + 4, u = post < 0 ? k * 0.5 : out3(cl(0.5 + post * 5)) * cl((z.dur - post) * 5); c.fillStyle = 'rgba(40,4,12,.6)'; c.beginPath(); c.ellipse(x, y, z.r * 1.1 * min(1, k), z.r * 0.5 * min(1, k), 0, 0, TAU); c.fill(); if (post > 0) once(z, () => { sfx('ki:grave', x, y, 0.6); V.smoke(x, y, '#3a0c18', 4, { s: 6 }); V.burst(x, y - 10, '#ff8a7a', 6, 140); });
    if (u <= 0) return; for (let i = 0; i < 5; i++) { const a = PI + (i + 0.5) * PI / 5, X = x - cos(a) * z.r * 0.95, Y = y - sin(a) * z.r * 0.36, d = X < x ? 1 : -1, H = 34 * u * (i % 2 ? 0.85 : 1), s = sin(t * 7 + i) * 2, col = i % 2 ? '#d8a08c' : '#f0c4b0'; for (const [cc, w] of [[INK, 9.4], [col, 6.4]]) line(c, `M${n(X)} ${n(Y)}Q${n(X - d * 5)} ${n(Y - H * 0.6)} ${n(X + d * 3 + s)} ${n(Y - H)}`, cc, w); for (let f = 0; f < 4; f++) for (const [cc, w] of [[INK, 5], [col, 2.9]]) line(c, `M${n(X + d * 3 + s)} ${n(Y - H)}q${d * (2 + f * 2)} ${-8 + f} ${d * (7 + f * 1.4)} ${-7 + f * 4.4}`, cc, w); }
  }
};
const HIT = {
  venom(c, V, z, { post }) { if (post > -0.02) once(z, () => { V.ring(z.x, z.y - 8, z.r, '#b4ee62', 0.4, 10); V.burst(z.x, z.y - 12, '#b4ee62', 16, 260, { s: 5, l: 0.7 }); V.burst(z.x, z.y - 12, '#4a7a1c', 8, 160, { s: 7, l: 0.6 }); V.smoke(z.x, z.y - 8, '#5a8a2a', 8, { s: 11 }); V.shake(3); sfx('ki:venom', z.x, z.y); }); },
  // Mandíbula do Cânion: duas arcadas fecham no alvo
  jaw(c, V, z, { post, k }) {
    const o = post < 0 ? 1 - k * k : 0, a = post < 0 ? min(1, k * 4) : cl(1 - post / 0.3), R = z.r * 0.95; c.globalAlpha = 0.5 * a; c.fillStyle = '#2a0c06'; c.beginPath(); c.ellipse(z.x, z.y, R, R * 0.55, 0, 0, TAU); c.fill(); c.globalAlpha = a; for (const d of [-1, 1]) at(c, z.x, z.y - 10 + d * (6 + o * 46), 0, () => { c.scale(1, d); fill(c, `M${-R} 6C${-R * 0.9} 34 ${R * 0.9} 34 ${R} 6C${R * 0.6} 0 ${-R * 0.6} 0 ${-R} 6z`, d < 0 ? '#e8cfa0' : '#c9a878', 2.4); line(c, `M${n(-R * 0.75)} 18C${n(-R * 0.4)} 27 ${n(R * 0.4)} 27 ${n(R * 0.75)} 18`, '#8a6a42', 2.4); fangs(c, R * 0.92, 7, -R * 0.92, 7, 9, 21, 1, '#fff6de', 1.6); });
    if (post > -0.02) once(z, () => { V.shake(5); V.crack(z.x, z.y, z.r, '#ffb06a'); V.burst(z.x, z.y - 8, '#e8cfa0', 12, 260, { k: 'shard', g: 380, s: 5 }); V.ring(z.x, z.y - 6, z.r * 1.1, '#ffe0b0', 0.3, 8); sfx('ki:jaw', z.x, z.y); });
  },
  // Serafim Cego: um feixe cai do olho que se abre lá em cima
  ray(c, V, z, { post, k, t }) {
    const y0 = z.y - 210, a = post < 0 ? k : cl(1 - post / 0.3); glow(c, z.x, y0, 60, '#ffe08a', a); if (post > 0) { const w = z.r * 0.62 * a; const g = c.createLinearGradient(z.x - w, 0, z.x + w, 0); g.addColorStop(0, 'rgba(255,224,138,0)'); g.addColorStop(0.3, 'rgba(255,240,190,.85)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.7, 'rgba(255,240,190,.85)'); g.addColorStop(1, 'rgba(255,224,138,0)'); c.fillStyle = g; c.fillRect(z.x - w, y0, w * 2, z.y - y0); ring(c, z.x, z.y, z.r * (1.1 - 0.4 * a), 5 * a, '#fff0c0', 0.5); }
    c.globalAlpha = a; for (const d of [-1, 1]) at(c, z.x, y0, 0, () => { c.scale(d, 1); for (let i = 0; i < 3; i++) at(c, 12, 0, -0.75 + i * 0.5 + sin(t * 8) * 0.06, () => fill(c, 'M0 -3C10 -9 26 -9 36 -2C26 3 10 4 0 3z', i % 2 ? '#ffe9b0' : '#fffaf0', 1.4)); }); eye(c, z.x, y0, 13, '#ff9a3a', { open: max(0.05, a), lid: '#f2b84b', ly: 1, slit: 0 });
    if (post > 0) once(z, () => { V.burst(z.x, z.y - 8, '#fff0c0', 12, 240, { k: 'star', s: 4 }); V.ring(z.x, z.y, z.r, '#ffe08a', 0.35, 6); sfx('ki:ray', z.x, z.y, 0.7); });
  },
  // Estômago de Cinzas: arrota tudo o que comeu
  burp(c, V, z, { post, k, p }) {
    const x = p?.x ?? z.x, y = (p?.y ?? z.y) - 14; if (post < 0) { glow(c, x, y, 40 + 60 * k, '#ff7a2a', 0.9); ring(c, x, y, z.r * (1 - k) + 14, 4, '#ffb03a'); return; } once(z, () => { V.flash = max(V.flash, 0.22); V.flashC = '#ff7a2a'; V.shake(9); V.ring(z.x, z.y - 10, z.r * 1.1, '#ff8a3a', 0.5, 18); V.ring(z.x, z.y - 10, z.r * 0.7, '#fff0a0', 0.35, 9); V.burst(z.x, z.y - 12, '#ffb03a', 30, 480, { s: 6, l: 0.7 }); V.burst(z.x, z.y - 12, '#4e4042', 14, 340, { k: 'shard', s: 6, g: 260, l: 0.8 }); V.smoke(z.x, z.y - 10, '#2c1c1e', 14, { s: 16, l: 1 }); V.word(z.x, z.y - 74, 'Arroto', '#ffb03a', 24, 1.1); sfx('ki:burp', z.x, z.y); });
  },
  pop(c, V, z, { post }) { if (post > -0.02) once(z, () => { V.ring(z.x, z.y - 12, z.r, '#dff8ff', 0.35, 9); V.ring(z.x, z.y - 12, z.r * 0.6, '#5ad0ff', 0.45, 5); V.burst(z.x, z.y - 12, '#aef0ff', 18, 280, { s: 4, g: 420, l: 0.6 }); V.shake(3); sfx('ki:pop', z.x, z.y); }); }
};

// ---------- tiros ----------
export function shot(c, V, s) {
  if (!s.st.startsWith('lv:')) return false; const a = Math.atan2(s.vy, s.vx), t = V.t; c.save(); c.translate(s.x, s.y);
  if (s.st === 'lv:tear') { glow(c, 0, 0, 20, '#7a90ff', 0.9); c.rotate(a); fill(c, 'M-22 0C-10 -2 -4 -6 4 -5.4C10 -4.6 12 4.6 4 5.4C-4 6 -10 2 -22 0z', '#dfe8ff', 1.5); c.fillStyle = '#5a78ff'; c.beginPath(); c.arc(4, 0, 2.4, 0, TAU); c.fill(); }
  else { const f = sin(t * 26 + s.id) * 0.5; glow(c, 0, 0, 30, '#ff1f4c', 0.85); c.rotate(a); if (Math.random() < 0.5) V.p({ k: 'smoke', x: s.x, y: s.y, c: '#1a0612', l: 0.4, s: 7 }); for (const d of [-1, 1]) { c.save(); c.scale(1, d); c.rotate(-0.5 + f); fill(c, 'M2 -2C-4 -14 -14 -20 -24 -18C-20 -14 -22 -10 -26 -8C-20 -6 -18 -3 -14 0C-8 2 -2 2 2 -2z', '#1c0a16', 1.5); c.restore(); } fill(c, 'M14 0C10 -9 -4 -9 -14 0C-4 9 10 9 14 0z', '#2a0c1c', 1.7); eye(c, 3, 0, 5.2, '#ff2f5a', { slit: 0.3, glow: 0.5 }); }
  c.restore(); return true;
}

// ---------- acontecimentos ----------
export function event(V, r, e) {
  if (e[0] !== 'lv') return false; const [, m, x, y, a, b, d] = e;
  if (m === 'bite') { V.burst(x, y - 14, '#b4ee62', 3 + a, 110, { s: 3.4, g: 260, l: 0.5 }); }
  else if (m === 'gulp') { const p = r.players.find(q => q.id === a) || { x, y }; for (let i = 0; i < 9; i++) V.p({ k: 'lvsuck', x: x + rnd(-12, 12), y: y - rnd(4, 26), x2: p.x, y2: p.y - 18, own: p, l: rnd(0.22, 0.42), s: rnd(3, 8), c: ['#ffb03a', '#ff6a1a', '#4e4042'][i % 3] }); V.ring(x, y - 12, 34, '#ff7a2a', 0.22, 6); V.word(x, y - 34, 'Nhac', '#ffb03a', 15, 0.7); sfx('ki:gulp', x, y, 0.8); }
  else if (m === 'gaze') { V.gz ||= {}; const g = V.gz[a] ||= {}; if (g.id !== b) { g.id = b; g.u = 0; } g.n = d; g.t = V.t; g.k = 1; if (d === 10 && g.f !== b) { g.f = b; sfx('eyes', x, y, 0.7); V.ring(x, y - 16, 60, '#ffffff', 0.4, 6); } if (d < 10) g.f = 0; }
  else if (m === 'pay') { V.burst(x, y - 16, '#ffd86a', 6, 150, { k: 'spark' }); sfx('ki:pay', x, y, 0.7); }
  else if (m === 'zap') { V.burst(x, y - 12, '#b8fbff', 6, 190, { k: 'spark' }); V.p({ k: 'lveel', x, y: y - 14, l: 0.4, a: rnd(0, 6) }); }
  else if (m === 'tick') { V.p({ k: 'lvgear', x, y: y - 18, l: 0.42, s: 34 }); V.p({ k: 'lvgear', x: x + 16, y: y - 40, l: 0.36, s: 16 }); sfx('ki:clock', x, y, 0.45); }
  else if (m === 'snap') { const z = r.zones.find(q => q.id === a); if (z) { const D = hypot(x - z.x, y - z.y) || 1; z.nip = 1; z.nx = (x - z.x) / D; z.ny = (y - z.y) / D; } V.burst(x, y - 10, '#ff5a8a', 4, 110); sfx('foe:bite', x, y, 0.4); }
  return true;
}
// partículas próprias. Devolve true quando desenhou
export function part(c, V, p, k) {
  if (p.k === 'lvsuck') { const u = k * k, X = p.own?.x ?? p.x2, Y = (p.own?.y ?? p.y2 + 18) - 18, x = p.x + (X - p.x) * u, y = p.y + (Y - p.y) * u - sin(u * PI) * 22; c.globalAlpha = 1 - k * 0.4; c.fillStyle = p.c; c.beginPath(); c.arc(x, y, p.s * (1 - k * 0.6), 0, TAU); c.fill(); return true; }
  if (p.k === 'lvgear') { c.save(); c.globalAlpha = 1 - k; c.translate(p.x, p.y); c.rotate(-k * 1.4); for (const [cc, w] of [[INK, 6], ['#ffd884', 3]]) { ring(c, 0, 0, p.s, w, cc); c.lineWidth = w; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.moveTo(cos(a) * p.s, sin(a) * p.s); c.lineTo(cos(a) * (p.s + (p.s > 20 ? 7 : 4)), sin(a) * (p.s + (p.s > 20 ? 7 : 4))); } c.stroke(); } c.restore(); return true; }
  if (p.k === 'lveel') { c.save(); c.globalAlpha = 1 - k; c.translate(p.x, p.y); c.rotate(p.a + k * 4); for (const [cc, w] of [['#2a90c0', 7], ['#e8ffff', 3]]) { c.strokeStyle = cc; c.lineWidth = w * (1 - k * 0.5); c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 18 + 14 * k, 0, 4.4); c.stroke(); } c.restore(); return true; }
  return false;
}
// A Pupila: o olho em cima de quem ela encara, abrindo golpe a golpe.
export function gaze(c, V, r, dt) {
  for (const p of r.players) { const g = V.gz?.[p.id]; if (!g || p.st.live?.k !== 'pupila') continue; const e = r.en.find(q => q.id === g.id && !q.dead); if (!e || V.t - g.t > 3) { g.id = 0; continue; } g.u += ((g.n || 0) / 10 - g.u) * min(1, dt * 10); g.k = max(0, g.k - dt * 5); const x = e.x, y = e.y - (e.r || 14) * 2.5 - 24 - (e.z || 0), s = 1 + g.k * 0.2, R = 9 + 5 * g.u; c.save(); if (g.u > 0.95) { glow(c, x, y, 46, '#ffffff', 0.6); for (let i = 0; i < 8; i++) at(c, x, y, i * TAU / 8 + V.t, () => line(c, `M${n(R * 1.7)} 0L${n(R * 2.3)} 0`, '#ffffff', 2)); } eye(c, x, y, R * s, '#15151f', { open: max(0.12, g.u), sc: '#ffffff', slit: 0, lid: '#0b0b12', ly: 0.8, glow: 0 }); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y + 2, R * 0.16, 0, TAU); c.fill(); c.restore(); }
}


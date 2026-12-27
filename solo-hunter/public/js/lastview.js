// O que se vê das missões dentro da luta: a pista correndo, quem vem atrás, a sala sem luz, a fogueira, o Colosso
// e o desenho dos golpes do Último Rank e das armas despertas.
import * as D from './data.js';
import * as S from './sprites.js';
import { W, H } from './engine.js';
import { rows } from './quest.js';
import { sfx, buzz } from './audio.js';
import { L, F, el, at, lum, twin } from './ruinlands.js';
import { drawWeapon } from './gear.js';
import { vista } from './lands.js';

const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, PI, floor } = Math, rnd = (a, b) => a + Math.random() * (b - a), out3 = k => 1 - (1 - k) ** 3, cl = v => max(0, min(1, v)), INK = S.INK, n = v => v.toFixed(1), al = S.alpha;
const ring = (c, x, y, r, w, col, sq = 1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, max(0, r), max(0, r * sq), 0, 0, TAU); c.stroke(); };
const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fill(); };
const txt = (c, s, x, y, h, col, font = 'Georgia,serif') => { c.font = `800 ${h}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };

// ---------- Fuga: o chão que corre ----------
export const running = r => r.kind === 'fuga' && r.wave <= r.waves;
const T = 840, M = 90; // a pista se repete a cada T unidades
function build(V, r) {
  const b = D.BIOMES[r.biome], R = S.rng(r.biome * 77 + 9), cv = S.mk(W + M * 2, T), c = cv.getContext('2d'), road = r.biome === 23, f1 = S.lite(b.f1, 0.06), f2 = b.f2; c.translate(M, 0); c.fillStyle = f2; c.fillRect(-M, 0, W + M * 2, T);
  const wrap = (y, h, fn) => { for (const o of [0, T, -T]) if (y + o + h > 0 && y + o - h < T) { c.save(); c.translate(0, y + o); fn(); c.restore(); } }; // o que passa da emenda aparece dos dois lados
  for (let i = 0; i < 80; i++) { const x = R() * W, y = R() * T, s = 24 + R() * 50, a0 = R() * 6, J = [0, 1, 2, 3, 4, 5, 6].map(j => [cos(a0 + j * TAU / 7) * s * (0.75 + R() * 0.4), sin(a0 + j * TAU / 7) * s * 0.66]), k = S.mix(f1, i % 3 ? f2 : S.lite(f1, 0.12), R() * 0.8); wrap(y, s, () => { c.fillStyle = k; c.beginPath(); for (const [u, v] of J) c.lineTo(x + u, v); c.fill(); }); }
  const x0 = W * 0.2, x1 = W * 0.8, lane = road ? '#3a3436' : S.dark(f2, 0.28); c.globalAlpha = road ? 1 : 0.7; c.fillStyle = lane; c.fillRect(x0, 0, x1 - x0, T); c.globalAlpha = 1; for (const x of [x0, x1]) { c.fillStyle = S.dark(f2, 0.5); c.fillRect(x - 6, 0, 12, T); c.fillStyle = road ? '#fff0d8' : al(b.glow, 0.55); c.fillRect(x - 2, 0, 4, T); }
  for (let y = 0; y < T; y += 70) { if (road) { c.fillStyle = '#ffc83a'; c.fillRect(W / 2 - 9, y, 5, 42); c.fillRect(W / 2 + 4, y, 5, 42); c.fillStyle = al('#fff0d8', 0.6); for (const x of [0.35, 0.65]) c.fillRect(W * x - 3, y + 14, 5, 26); } else { for (const x of [0.35, 0.65]) L(c, `M${W * x - 13} ${y + 40}L${W * x} ${y + 24}L${W * x + 13} ${y + 40}`, al(b.glow, 0.34), 4); L(c, `M${W / 2 - 15} ${y + 24}L${W / 2} ${y + 6}L${W / 2 + 15} ${y + 24}`, al(b.glow, 0.5), 5); } }
  for (let i = 0; i < 16; i++) { let x = x0 + R() * (x1 - x0), y = 0, d = `M${n(x)} 0`; for (let j = 0; j < 5; j++) d += `L${n(x += (R() - 0.4) * 34)} ${n(y += (R() - 0.2) * 26)}`; wrap(R() * T, 130, () => { L(c, d, S.dark(f2, 0.6), 4); L(c, d, al(b.glow, 0.7), 1.4); }); }
  const wall = S.mix(b.edge, b.f1, 0.42); for (const s of [0, 1]) for (let y = 0; y < T; y += 42) { const x = s ? W - 8 : 8, d = s ? 1 : -1, w = 22 + R() * 16, k = S.mix(wall, b.edge, 0.3 + R() * 0.35); wrap(y, 60, () => S.S(c, `M${x} -8L${n(x + d * w)} -18L${n(x + d * (w + 74))} 20L${n(x + d * w * 0.7)} 44L${x - d * 2} 38z`, k, { ox: -3, oy: -5, ol: S.dark(b.edge, 0.5) })); }
  return cv;
}
// Troca o chão parado pela pista. Devolve true quando desenhou.
export function floorOf(c, V, r) {
  if (!running(r)) { V.track = null; return false; } const id = r.biome; if (V.track?.id !== id) V.track = { id, cv: build(V, r) };
  const o = ((r.q?.dist || 0) % T + T) % T; for (let y = -M - T + ((o + M) % T); y < H + M + 40; y += T) c.drawImage(V.track.cv, -M, y, W + M * 2, T);
  return true;
}
// A parede que atravessa a pista. A brecha fica acesa.
export function bar(c, V, r, z) {
  const b = D.BIOMES[r.biome], t = V.t, g = z.g, G = 92, y = z.y, near = cl(1 - abs(y - H * 0.6) / 420); lum(c, g, y, 120, b.glow, 0.35 + 0.35 * near); for (const s of [-1, 0, 1]) { const u = y + 12 + s * 16 + (t * 46) % 16; L(c, `M${n(g - 15)} ${n(u - 26)}L${n(g)} ${n(u - 40)}L${n(g + 15)} ${n(u - 26)}`, al(b.glow, 0.75), 3.4); }
  const seg = (x0, x1, dir) => { if (x1 - x0 < 6) return; const m = max(1, Math.round((x1 - x0) / 48)), w = (x1 - x0) / m; c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(x0, y + 3, x1 - x0, 14); for (let i = 0; i < m; i++) { const x = x0 + i * w, h = 34 + ((i * 7 + z.n * 5) % 5) * 3; if (r.biome === 23) { S.S(c, `M${n(x)} ${n(y + 9)}L${n(x + 5)} ${n(y - 22)}L${n(x + w - 5)} ${n(y - 22)}L${n(x + w)} ${n(y + 9)}z`, '#b8b0ac', { ox: -4 }); F(c, `M${n(x + 9)} ${n(y - 6)}L${n(x + w * 0.4)} ${n(y - 6)}L${n(x + w * 0.62)} ${n(y - 18)}L${n(x + w * 0.3)} ${n(y - 18)}z`, '#d83a2a'); } else { S.S(c, `M${n(x)} ${n(y + 9)}L${n(x + 3)} ${n(y - h * 0.62)}L${n(x + w * 0.5)} ${n(y - h)}L${n(x + w - 3)} ${n(y - h * 0.55)}L${n(x + w)} ${n(y + 9)}z`, S.mix(b.edge, b.f1, 0.62), { ox: -5, oy: -3 }); L(c, `M${n(x + w * 0.5)} ${n(y - h + 4)}L${n(x + w * 0.44)} ${n(y + 4)}`, al(b.glow, 0.5), 1.6); } } const e = dir < 0 ? x1 - 5 : x0 + 5; lum(c, e, y - 34, 24, b.glow, 0.95); S.S(c, `M${n(e - 6)} ${n(y + 9)}L${n(e - 4)} ${n(y - 34)}L${n(e + 4)} ${n(y - 34)}L${n(e + 6)} ${n(y + 9)}z`, S.mix(b.edge, '#ffffff', 0.35), { lw: 1.6 }); disc(c, e, y - 38, 6.4, INK); disc(c, e, y - 38, 4.6, b.glow); };
  seg(-20, g - G, -1); seg(g + G, W + 20, 1);
}
// Quem vem atrás: o boss enorme, com o chão se partindo na frente dele.
function maw(c, V, r, dt) {
  const on = running(r) && r.q.v > 0 && r.state === 'fight'; V.mw = (V.mw || 0) + ((on ? 1 : 0) - (V.mw || 0)) * min(1, dt * 2.4); if (V.mw < 0.02 || !r.target) return; const t = V.t, b = D.BIOMES[r.biome], u = V.mw, y0 = H - 92 + (1 - u) * 170, P = r.players.reduce((s, p) => p.down || p.gone ? s : [s[0] + p.x, s[1] + 1], [0, 0]), x = P[1] ? P[0] / P[1] : W / 2; V.mx = (V.mx ?? W / 2) + (x - (V.mx ?? W / 2)) * min(1, dt * 1.4);
  const g = c.createLinearGradient(0, y0 - 60, 0, y0 + 130); g.addColorStop(0, al(S.dark(b.edge, 0.4), 0)); g.addColorStop(0.45, al('#0a0608', 0.75)); g.addColorStop(1, '#050304'); c.fillStyle = g; c.fillRect(-M, y0 - 60, W + M * 2, 260);
  c.fillStyle = '#08050a'; c.beginPath(); c.moveTo(-M, H + 160); for (let i = 0; i <= 24; i++) c.lineTo(-M + i * (W + M * 2) / 24, y0 + (i % 2 ? 26 : 4) + 9 * sin(t * 5 + i * 1.7)); c.lineTo(W + M, H + 160); c.fill(); L(c, 'M' + Array.from({ length: 25 }, (_, i) => `${n(-M + i * (W + M * 2) / 24)} ${n(y0 + (i % 2 ? 26 : 4) + 9 * sin(t * 5 + i * 1.7))}`).join('L'), al(b.glow, 0.85), 3);
  const m = S.def(r.target), sc = 3.4 / max(1, m.s) * m.s, sp = S.sprite(r.target, floor(t * 9) % 8, '', min(sc, 3.4)), hop = abs(sin(t * 6)) * 14, lun = V.roar > 0 ? sin(min(1, (0.9 - V.roar) / 0.9) * PI) * 46 : 0; if (V.roar > 0) V.roar -= dt; c.drawImage(S.glow(b.glow, 0.9), V.mx - 210, y0 - 130, 420, 330); S.blit(c, sp, V.mx, y0 + S.rise(sp) * sp.s * 0.62 - hop - lun, r.players[0]?.x < V.mx ? -1 : 1, 1, 1, sin(t * 3) * 0.05);
  for (let i = 0; i < 3; i++) if (Math.random() < 0.5) V.p({ k: 'shard', x: rnd(0, W), y: y0 + 6, vx: rnd(-60, 60), vy: rnd(-190, -60), g: 420, c: S.mix(b.f1, b.edge, 0.4), l: 0.55, s: rnd(3, 8) }); if (Math.random() < 0.5) V.p({ k: 'smoke', x: rnd(0, W), y: y0 + 12, vy: -40, c: S.mix(b.dust, '#6a5a50', 0.6), l: 0.8, s: rnd(10, 22) }); if (on && Math.random() < dt * 2) V.shake(1.6);
}

// ---------- embaixo de todo mundo ----------
export function ground(c, V, r) {
  if (!r.kind) return; const t = V.t, o = r.obj, b = D.BIOMES[r.biome];
  if (r.room === 'descanso') { lum(c, W / 2, H * 0.44, 300 + 14 * sin(t * 6), '#ff9a4a', 0.75); ring(c, W / 2, H * 0.44 + 6, 58, 3, al('#ffcf8a', 0.4), 0.5); }
  if (o?.k === 20) { const col = o.hot ? S.mix('#6fdcff', '#ff3a22', 0.5 + 0.3 * sin(t * 9)) : '#6fdcff', R = o.r; c.save(); c.translate(o.x, o.y); lum(c, 0, 0, R * 1.9, col, 0.55); disc(c, 0, 0, R, al(col, 0.12)); if (o.p > 0) disc(c, 0, 0, R * o.p ** 0.5, al(col, 0.28)); c.save(); c.rotate(t * 0.4); c.strokeStyle = al(col, 0.7); c.lineWidth = 2; for (const s of [0, 1]) { c.beginPath(); for (let i = 0; i < 3; i++) c.lineTo(cos(s * PI + i * TAU / 3) * (R - 14), sin(s * PI + i * TAU / 3) * (R - 14)); c.closePath(); c.stroke(); } c.restore(); ring(c, 0, 0, R, 6, 'rgba(8,10,14,.6)'); ring(c, 0, 0, R, 2.6, col); for (const [lw, k] of [[8, '#ffffff'], [4, col]]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.arc(0, 0, R, -PI / 2, -PI / 2 + TAU * min(1, o.p)); c.stroke(); } txt(c, Math.round(o.p * 100) + '%', 0, 2, 22, al('#ffffff', 0.85), 'Barlow Condensed,sans-serif'); c.restore(); }
  if (o?.k === 21) { // rastro: gotas e pegadas até a fenda por onde ele saiu
    const p = r.players.find(q => q.id === V.me) || r.players[0], dx = o.x - p.x, dy = o.y - p.y, d = hypot(dx, dy) || 1, a = Math.atan2(dy, dx); for (let i = 0; i < d / 34 - 1; i++) { const s = ((i * 34 + t * 60) % d), x = p.x + dx / d * s + sin(i * 2.1) * 7, y = p.y + dy / d * s + cos(i * 1.7) * 6; at(c, x, y, a, () => { c.globalAlpha = 0.35 + 0.65 * sin(s / d * PI); F(c, 'M7 0L-5 -6L-1 0L-5 6z', b.glow); c.globalAlpha = 1; }); } const k = 0.5 + 0.5 * sin(t * 5); lum(c, o.x, o.y, 120, b.glow, 0.6 + 0.3 * k); ring(c, o.x, o.y, o.r * (0.86 + 0.14 * k), 4, b.glow, 0.62); ring(c, o.x, o.y, o.r * (1.2 - 0.2 * k), 1.6, '#ffffff', 0.62); }
  if (r.kind === 'coliseu' && r.q?.fav > 60 && Math.random() < 0.3) V.p({ k: 'petal', x: rnd(0, W), y: V.cam.y - 260, vy: 60, vx: rnd(-20, 20), c: ['#ff5a72', '#ffd86a', '#ffffff', '#6ff0ff'][floor(rnd(0, 4))], l: 2.2, s: rnd(3, 5) });
}
// Coisas em pé, na mesma fila de quem luta: brechas, fogueira e a fenda da Caçada.
export function things(r) {
  if (!r.kind) return []; const A = []; for (const z of rows(r)) A.push([z.y, 6, { x: V0.x, y: z.y, bar: z }]); if (r.room === 'descanso') A.push([H * 0.44, 6, { x: W / 2, y: H * 0.44, camp: 1 }]); if (r.obj?.k === 21) A.push([r.obj.y, 6, { ...r.obj, rift: 1 }]); return A;
}
const V0 = { x: W / 2 };
export function stand(c, V, o, r) {
  if (o.bar) return bar(c, V, r, o.bar); const t = V.t;
  if (o.camp) return at(c, o.x, o.y, 0, () => { for (let i = 0; i < 9; i++) { const a = i * TAU / 9; S.S(c, el(+n(cos(a) * 34), +n(sin(a) * 15 + 4), 8, 6), i % 2 ? '#6a6468' : '#827c80', { lw: 1.6 }); } for (const [a, k] of [[0.35, '#6a3f24'], [-0.4, '#7a4a2a'], [1.4, '#5a341c']]) at(c, 0, 0, a, () => S.S(c, 'M-25 -4L25 -4L25 5L-25 5z', k, { lw: 1.7 })); lum(c, 0, -26, 84, '#ff9a3a', 0.95); for (const [s, col] of [[1, '#ff5a1a'], [0.72, '#ffb04a'], [0.42, '#fff0b0']]) { const w = sin(t * 9 + s * 4) * 6; F(c, `M${n(-20 * s)} 0C${n(-28 * s)} ${n(-26 * s)} ${n(-8 * s + w)} ${n(-34 * s)} ${n(w)} ${n(-70 * s)}C${n(10 * s + w)} ${n(-38 * s)} ${n(28 * s)} ${n(-26 * s)} ${n(20 * s)} 0z`, col); } if (Math.random() < 0.4) V.p({ k: 'dot', x: o.x + rnd(-14, 14), y: o.y - 40, vy: -70, vx: rnd(-16, 16), c: '#ffb04a', l: 1.1, s: rnd(1.6, 3.2) }); }, 1.15);
  if (o.rift) { const b = D.BIOMES[r.biome]; at(c, o.x, o.y - 6, 0, () => { lum(c, 0, -46, 90, b.glow, 0.9); const w = 15 + 3 * sin(t * 6); for (const [m, k] of [[1.35, INK], [1.1, b.glow], [0.6, '#ffffff']]) F(c, `M0 6C${n(-w * m)} -20 ${n(-w * 0.5 * m)} -34 ${n(-w * m)} -56C${n(-w * 0.4 * m)} -76 ${n(w * 0.2)} -84 2 -104C${n(w * 0.4 * m)} -80 ${n(w * m)} -66 ${n(w * 0.8 * m)} -44C${n(w * 0.5 * m)} -26 ${n(w * m)} -14 0 6z`, k); }); }
}

// ---------- por cima ----------
export function sky(c, V, r, dt) {
  if (!r.kind) return; maw(c, V, r, dt); if (r.room === 'escuro' && r.wave <= r.waves) dark(c, V, r);
  if (r.kind === 'fuga' && r.q?.v) { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 16; i++) { const x = (i * 137.5 + 31) % W, y = (i * 211 + V.t * (520 + i * 30)) % (H + 200) - 100; c.moveTo(x, y); c.lineTo(x, y + 46); } c.stroke(); }
}
function dark(c, V, r) {
  const q = 6, vw = Math.ceil(V.w / V.k / q) + 6, vh = Math.ceil(V.h / V.k / q) + 6, v = V.dk7 ||= S.mk(8, 8); if (v.width !== vw || v.height !== vh) { v.width = vw; v.height = vh; } const d = v.getContext('2d'), x0 = V.cam.x - vw * q / 2, y0 = V.cam.y - vh * q / 2; d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, vw, vh); d.fillStyle = 'rgba(5,4,14,.9)'; d.fillRect(0, 0, vw, vh); d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, R, a = 1) => { const X = (x - x0) / q, Y = (y - y0) / q, g = d.createRadialGradient(X, Y, 0, X, Y, R / q); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.82})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(X - R / q, Y - R / q, R / q * 2, R / q * 2); };
  for (const p of r.players) if (!p.gone) hole(p.x, p.y - 12, 170 + 5 * sin(V.t * 6)); for (const s of r.shots) hole(s.x, s.y, 46, 0.7); for (const z of r.zones) if (z.foe) hole(z.k === 'l' ? z.x + cos(z.a) * min(z.len, 200) * 0.5 : z.x, z.k === 'l' ? z.y + sin(z.a) * min(z.len, 200) * 0.5 : z.y, (z.r || 100) + 60, 0.6); c.imageSmoothingEnabled = true; c.drawImage(v, x0, y0, vw * q, vh * q);
  for (const e of r.en) if (!e.dead && e.born <= 0 && !r.players.some(p => hypot(p.x - e.x, p.y - e.y) < 130)) for (const s of [-1, 1]) { c.drawImage(S.glow('#8f8cff', 1), e.x + s * 4 + e.fl * 3 - 7, e.y - 30 * e.m.s - 7, 14, 14); disc(c, e.x + s * 4 + e.fl * 3, e.y - 30 * e.m.s, 1.9, '#ffffff'); }
}

// ---------- o Colosso ----------
export const giant = (r, e) => r.kind === 'colosso' && e.boss && e === r.boss && r.wave > r.waves;
// Onde e de que tamanho ele aparece: em pé atrás da muralha, ou curvado sobre a arena com o peito aberto.
export function giantPose(V, r, e) { const k = cl((e.y - 150) / 136); return { s: 2.1 / e.m.s * 1.5, y: 74 + k * 262, k }; }
// Céu por trás da muralha, para a câmera poder subir.
export function backdrop(c, V, r) { if (r.kind !== 'colosso' || r.wave <= r.waves) { V.bd = null; return; } const w = W + 200, h = 380; V.bd ||= (() => { const v = S.mk(w, h), d = v.getContext('2d'); vista(d, w, h, r.biome, 2.2, S.rng(r.biome * 7 + 3)); return v; })(); c.drawImage(V.bd, -100, -86 - h + 6, w, h); }
export function heart(c, V, r, e, y, s) { const open = r.q?.open > 0, t = V.t, hy = y - 56 * s; if (open) { const k = 0.6 + 0.4 * sin(t * 12); lum(c, e.x, hy, 74 * s * 0.6, '#ffffff', 0.5 * k); lum(c, e.x, hy, 110 * s * 0.6, '#ffd24a', 0.9 * k); ring(c, e.x, hy, (26 + 6 * k) * s * 0.6, 4, '#ffffff'); } }

// ---------- golpes ----------
const part = (V, f, x, y, l, o) => V.p({ k: 'q7', f, x, y, l, ...o });
const DRAW = {
  // carimbo gigante que cai, prensa e some
  stamp(c, p, k, t) { const u = k < 0.18 ? 0 : cl((k - 0.55) / 0.45), y = -u * 90; c.globalAlpha = 1 - u; const s = p.s / 40; at(c, 0, y, 0, () => { S.S(c, 'M-36 -20L36 -20L36 4L-36 4z', '#d8303a', { ox: -5 }); S.S(c, 'M-32 -20L-26 -40L26 -40L32 -20z', '#8a5a34', { ox: -5 }); L(c, 'M-29 -29L29 -29', '#e0b04a', 3); S.S(c, 'M-9 -40C-9 -54 -22 -58 -20 -74C-18 -90 18 -90 20 -74C22 -58 9 -54 9 -40z', '#a8743e', { ox: -4 }); }, s); c.globalAlpha = (1 - k) * 0.95; at(c, 0, 0, 0.1, () => { ring(c, 0, 0, p.s * 0.92, 6, '#d8303a', 0.8); ring(c, 0, 0, p.s * 0.78, 2, '#d8303a', 0.8); txt(c, p.w || 'Ω', 0, 3, p.s * 0.95, '#d8303a'); }); },
  // rasgo de papel que atravessa o chão
  rip(c, p, k) { const w = p.w * (0.5 - 0.42 * k), l = p.s, m = 22; c.globalAlpha = 1 - k * k; const pt = s => { let d = `M0 ${n(s * w)}`; for (let i = 1; i <= m; i++) d += `L${n(i * l / m)} ${n(s * (w + (i % 2 ? 9 : -5) + (i * 7 % 5)))}`; return d; }; for (const s of [-1, 1]) F(c, pt(s) + `L${l} ${n(s * (w + 20))}L0 ${n(s * (w + 20))}z`, '#fff6e4'); F(c, pt(-1) + pt(1).slice(1).split('L').reverse().map(q => 'L' + q).join('') + 'z', '#0c0608'); L(c, pt(-1), '#d8c8a8', 2); L(c, pt(1), '#d8c8a8', 2); },
  bolt(c, p, k) { c.globalAlpha = 1 - k; const pts = p.pts; for (const [w, col] of [[13, al(p.c, 0.45)], [6, p.c], [2.4, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w * (1 - k * 0.5); c.lineJoin = 'round'; c.beginPath(); for (const [x, y] of pts) c.lineTo(x, y); c.stroke(); } },
  // o braço de quem vem atrás varre a faixa
  arm(c, p, k, t) { const u = sin(min(1, k * 1.25) * PI), y = -p.s * u; c.globalAlpha = min(1, (1 - k) * 4); c.fillStyle = INK; const w = p.w * 0.42; F(c, `M${-w} 60C${-w * 0.7} ${n(y * 0.5)} ${-w} ${n(y * 0.8)} ${n(-w * 0.8)} ${n(y + 30)}L${n(w * 0.8)} ${n(y + 30)}C${w} ${n(y * 0.8)} ${w * 0.7} ${n(y * 0.5)} ${w} 60z`, '#141016'); for (const s of [-1, 1]) L(c, `M${n(s * w * 0.8)} 60C${n(s * w * 0.55)} ${n(y * 0.5)} ${n(s * w * 0.8)} ${n(y * 0.8)} ${n(s * w * 0.64)} ${n(y + 34)}`, p.c, 3); for (let i = -2; i < 3; i++) at(c, i * w * 0.42, y + 34, i * 0.2, () => S.S(c, 'M-10 6L10 6L7 -26L0 -58L-7 -26z', i % 2 ? '#d8dce2' : '#b8bcc6', { lw: 2 })); },
  // cones de rua caindo numa faixa
  cones(c, p, k) { const u = min(1, k * 3); c.globalAlpha = 1 - cl((k - 0.55) / 0.45); for (let i = 0; i < 9; i++) { const y = 60 + i * 104 + (p.s % 40), h = (1 - u) * 150; at(c, 0, y - h, 0, () => { S.S(c, 'M-24 4L-24 -3L24 -3L24 4z', '#c8501c'); S.S(c, 'M-17 -3L-5 -62L5 -62L17 -3z', '#ff7a2a', { ox: -4 }); F(c, 'M-13.4 -21L-10 -37L10 -37L13.4 -21z', '#fff4e4'); F(c, 'M-7.6 -49L-6 -57L6 -57L7.6 -49z', '#fff4e4'); }); } },
  // uma página inteira virando
  page(c, p, k, t) { const u = out3(min(1, k * 1.7)), R = p.s, a = p.w / 2; c.globalAlpha = 1 - cl((k - 0.5) * 2); const a1 = -a + 2 * a * u; c.fillStyle = '#fff6e4'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, -a, a1); c.closePath(); c.fill(); c.save(); c.clip(); for (let i = 1; i < 11; i++) { c.strokeStyle = i % 4 ? al('#a8906c', 0.75) : '#d83a4a'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R * i / 11, -a, a); c.stroke(); } c.restore(); c.save(); c.rotate(a1); const g = c.createLinearGradient(0, -26, 0, 26); g.addColorStop(0, al('#8a7048', 0)); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, al('#8a7048', 0)); c.fillStyle = g; c.fillRect(0, -26, R, 52); c.restore(); },
  // manopla enorme feita de luz
  fist(c, p, k) { const u = out3(min(1, k * 2.2)), x = p.s * u; c.globalAlpha = 1 - cl((k - 0.35) / 0.65); const g = c.createLinearGradient(0, 0, x, 0); g.addColorStop(0, al(p.c, 0)); g.addColorStop(1, al(p.c, 0.75)); c.fillStyle = g; c.beginPath(); c.moveTo(0, -p.w * 0.12); c.lineTo(x, -p.w * 0.46); c.lineTo(x, p.w * 0.46); c.lineTo(0, p.w * 0.12); c.fill(); at(c, x, 0, 0, () => { S.S(c, 'M-22 -18L4 -22C20 -22 26 -16 26 -9C29 -5 29 4 25 7C25 16 17 21 4 21L-22 17z', S.mix(p.c, '#ffffff', 0.35), { ox: -5, lw: 2.2 }); L(c, 'M26 -9L8 -10M27 -1L8 -1M25 8L8 8', INK, 2); }, p.w / 46); },
  // a marca: alvo de caça em ciano
  mark(c, p, k, t) { c.globalAlpha = 1 - k * k; const r = p.s * (1.5 - 0.5 * out3(min(1, k * 3))); c.save(); c.rotate(k * 1.6); for (let i = 0; i < 4; i++) { c.rotate(PI / 2); L(c, `M${n(r)} 0L${n(r * 0.6)} 0M${n(r * 0.72)} -${n(r * 0.42)}A${n(r * 0.84)} ${n(r * 0.84)} 0 0 1 ${n(r * 0.72)} ${n(r * 0.42)}`, INK, 8); L(c, `M${n(r)} 0L${n(r * 0.6)} 0M${n(r * 0.72)} -${n(r * 0.42)}A${n(r * 0.84)} ${n(r * 0.84)} 0 0 1 ${n(r * 0.72)} ${n(r * 0.42)}`, p.c, 4.4); } c.restore(); disc(c, 0, 0, 7, '#ffffff'); },
  // leque de cortes cruzados
  burst(c, p, k) { c.globalAlpha = 1 - k; for (let i = 0; i < 7; i++) at(c, 0, -8, i * TAU / 7 + 0.3, () => { const l = p.s * (0.7 + out3(k) * 0.9), w = p.s * 0.13 * (1 - k); for (const [m, col] of [[1.8, p.c], [0.8, '#ffffff']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-l * 0.3, 0); c.lineTo(l * 0.2, -w * m); c.lineTo(l, 0); c.lineTo(l * 0.2, w * m); c.fill(); } }); },
  // folha enorme que se abre e depois dobra em cima dos inimigos
  sheet(c, p, k, t) { const h = p.w / 2, l = p.s, u = p.fold ? cl((k - 0.1) / 0.35) : 0, o = p.fold ? 1 : out3(min(1, k * 2.4)); c.globalAlpha = 1 - cl((k - 0.7) / 0.3); const half = s => { c.save(); c.scale(1, p.fold ? 1 - u * 0.96 : 1); const y = s * h * o; c.beginPath(); c.moveTo(0, 0); c.lineTo(l, 0); c.lineTo(l - 9, y); for (let i = 1; i < 12; i++) c.lineTo(l - 9 - i * (l - 18) / 12, y + s * (i % 2 ? 5 : -3)); c.lineTo(9, y); c.closePath(); c.fillStyle = s < 0 ? '#fff8e8' : '#f4e4c4'; c.fill(); c.strokeStyle = '#a8906c'; c.lineWidth = 2; c.stroke(); for (let i = 1; i < 7; i++) { const v = y * i / 7; L(c, `M26 ${n(v)}L${n(l - 40 - (i * 37 % 90))} ${n(v)}`, al(i % 3 ? '#8a7048' : '#d83a4a', 0.7), 3); } c.restore(); }; half(-1); half(1); if (p.fold && u > 0) { const w = 26 * (1 - cl((k - 0.4) / 0.6)); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(l * 0.5, -w); c.lineTo(l + 26, 0); c.lineTo(l * 0.5, w); c.fill(); } },
  // o número 1 desce do céu e se crava no chão
  one(c, p, k, t) { const u = k < 0.16 ? out3(k / 0.16) : 1, y = -(1 - u) * 420, z = p.s / 60; c.globalAlpha = 1 - cl((k - 0.62) / 0.38); at(c, 0, y, 0, () => { lum(c, 0, -60, 120, '#ffd24a', 0.95); S.S(c, 'M-34 8L-34 -10L-13 -10L-13 -84L-34 -74L-34 -96L-4 -118L15 -118L15 -10L34 -10L34 8z', '#ffd24a', { ox: -6, lw: 3 }); L(c, 'M-27 -86L-3 -106L7 -106L7 -14', '#fff8d8', 4); F(c, 'M-6 -60L1 -72L8 -60L1 -48z', '#ff4a5a'); }, z); },
  // golpe da arma desperta: a própria lâmina, feita de luz
  spirit(c, p, k) { const u = out3(min(1, k * 1.8)); c.globalAlpha = (1 - k) * 0.95; c.rotate(-1.5 + 3 * u); lum(c, p.s * 0.6, 0, p.s * 0.8, p.c, 0.7); c.translate(p.s * 0.3, 0); c.scale(p.s / 52, p.s / 52); if (p.spr) c.drawImage(p.spr, -S.WX, -S.WY, S.WW, S.WH); },
  arc(c, p, k) { const u = out3(k), R = p.s; c.globalAlpha = 1 - k; for (const [m, col, w] of [[1, p.c, 20], [0.94, '#ffffff', 7]]) { c.strokeStyle = col; c.lineWidth = w * (1 - k); c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R * m, -PI + TAU * u * 0.6, -PI + TAU * min(1, u * 1.4)); c.stroke(); } }
};
export function particle(c, V, p, k) { if (p.k !== 'q7') return false; c.save(); c.translate(p.x, p.y); if (p.a) c.rotate(p.a); DRAW[p.f](c, p, k, V.t); c.restore(); c.globalAlpha = 1; return true; }
const lead = (z, d = 0.5) => [z.x + cos(z.a) * z.len * d, z.y + sin(z.a) * z.len * d];
// Golpes de inimigo mantêm o aviso vermelho de sempre; só a pancada muda.
export function zone(c, V, z, r) {
  const st = z.st; if (!st || st[1] !== ':' && st[2] !== ':') return false; const q = st.startsWith('q:') ? st.slice(2) : '', w = st.startsWith('aw:') ? st.slice(3) : ''; if (!q && !w) return false; const post = z.t - z.tel, hit = post >= 0 && !z.bm, k = z.tel ? cl(z.t / z.tel) : 1;
  if (w) {
    if (w === 'true') { if (post < 0) { ring(c, z.x, z.y, z.r * (1.6 - 0.6 * k), 3, z.col); lum(c, z.x, z.y, z.r * 1.4 * k, z.col, 0.7 * k); } else if (hit) { z.bm = 1; for (const [m, col, l] of [[1.5, z.col, 0.5], [1, '#ffffff', 0.35], [0.6, z.col, 0.3]]) V.ring(z.x, z.y - 6, z.r * m, col, l, 11); part(V, 'burst', z.x, z.y, 0.45, { s: z.r * 1.25, c: z.col }); V.burst(z.x, z.y - 10, '#ffffff', 20, 380, { k: 'spark' }); V.crack(z.x, z.y, z.r * 0.8, z.col); V.stop = max(V.stop, 0.06); V.shake(7); sfx('q:true', z.x, z.y); } return true; }
    if (!hit) return true; z.bm = 1; const p = r.players.find(q => q.id === z.own), wp = p && V.wpn(p), spr = wp && S.weaponSil(wp.wk, S.lite(z.col, 0.4), wp.skin);
    if (z.k === 'l') { const [x, y] = lead(z); V.p({ k: 'cut', x, y: y - 10, a: z.a, s: z.len * 0.55, c: z.col, l: 0.34 }); V.burst(x, y - 10, z.col, 6, 200, { k: 'spark' }); } else { part(V, w === 'foice' || w === 'marreta' ? 'spirit' : 'arc', z.x, z.y - 14, 0.42, { a: z.a || 0, s: z.r * 0.95, c: z.col, spr }); V.ring(z.x, z.y - 8, z.r, z.col, 0.32, 7); if (w === 'marreta') V.crack(z.x, z.y, z.r * 0.7, z.col); if (w === 'manopla') part(V, 'fist', z.x, z.y - 12, 0.36, { a: z.a, s: z.r, w: 62, c: z.col }); } sfx('q:aw', z.x, z.y, 0.7); return true;
  }
  if (z.foe) {
    if (q === 'stamp' && post < 0) { if (k > 0.72) { const u = (k - 0.72) / 0.28; at(c, z.x, z.y - (1 - u * u) * 230, 0, () => { c.globalAlpha = u; const s = z.r / 40; c.scale(s, s); S.S(c, 'M-36 -20L36 -20L36 4L-36 4z', '#d8303a', { ox: -5 }); S.S(c, 'M-32 -20L-26 -40L26 -40L32 -20z', '#8a5a34', { ox: -5 }); S.S(c, 'M-9 -40C-9 -54 -22 -58 -20 -74C-18 -90 18 -90 20 -74C22 -58 9 -54 9 -40z', '#a8743e', { ox: -4 }); }); } return false; }
    if (post < 0 || q === 'ink') return false; if (z.bm) return true; z.bm = 1; V.shake(z.k === 'c' && z.r > 60 ? 6 : 3);
    if (q === 'stamp') { part(V, 'stamp', z.x, z.y, 0.95, { s: z.r }); V.ring(z.x, z.y, z.r * 1.2, '#d8303a', 0.35, 9); V.smoke(z.x, z.y, '#4a3a34', 7); sfx('q:stamp', z.x, z.y); }
    else if (q === 'raio') { const pts = [[z.x + rnd(-40, 40), z.y - 420]]; for (let i = 1; i < 7; i++) pts.push([z.x + rnd(-30, 30) * (1 - i / 7), z.y - 420 + i * 60]); pts.push([z.x, z.y]); V.p({ k: 'q7', f: 'bolt', x: 0, y: 0, pts, c: D.BIOMES[r.biome].glow, l: 0.34 }); V.ring(z.x, z.y, z.r, '#ffffff', 0.25, 5); V.burst(z.x, z.y, D.BIOMES[r.biome].glow, 9, 230, { k: 'spark' }); V.crack(z.x, z.y, z.r * 0.8, D.BIOMES[r.biome].glow); sfx('q:bolt', z.x, z.y); }
    else if (q === 'rip') { part(V, 'rip', z.x, z.y, 0.7, { a: z.a, s: z.len, w: z.w }); for (let i = 0; i < 14; i++) { const [x, y] = lead(z, i / 14); V.p({ k: 'shard', x, y, vx: rnd(-60, 60), vy: rnd(-160, -40), g: 180, c: '#fff6e4', l: 0.9, s: rnd(3, 7) }); } sfx('q:rip', ...lead(z)); }
    else if (q === 'arm') { V.p({ k: 'q7', f: 'arm', x: z.x, y: H + 10, s: z.len, w: z.w, c: D.BIOMES[r.biome].glow, l: 0.62 }); V.smoke(z.x, H - 80, '#3a322e', 10, { s: 14 }); sfx('q:arm', z.x, H - 120); buzz(25); }
    else if (q === 'lane') { part(V, 'cones', z.x, 0, 0.75, { s: z.x }); if (z.x < 80) sfx('q:cones', V.cam.x, V.cam.y); }
    else if (q === 'fan') { part(V, 'page', z.x, z.y - 6, 0.55, { a: z.a, s: z.r, w: z.w }); sfx('q:page', z.x, z.y); }
    else if (q === 'jab') { part(V, 'fist', z.x, z.y - 14, 0.36, { a: z.a, s: z.len - 20, w: z.w, c: '#ffcf6a' }); V.ring(z.x + cos(z.a) * z.len, z.y - 14 + sin(z.a) * z.len, 44, '#ffcf6a', 0.25, 7); sfx('q:jab', z.x, z.y); }
    else V.boom(z, r); return true;
  }
  const col = z.col || '#ffd24a';
  if (post < 0) { if (q === 'one' || q === 'burst') { ring(c, z.x, z.y, z.r * (1.4 - 0.4 * k), 3, al(col, 0.4 + 0.6 * k)); if (q === 'one') { c.globalAlpha = 0.75 * k; txt(c, '1', z.x, z.y + 4, z.r * 1.1, col); c.globalAlpha = 1; lum(c, z.x, z.y, z.r * 1.4, col, 0.7 * k); } } return true; }
  if (!hit) return true; z.bm = 1;
  if (q === 'mark') { part(V, 'mark', z.x, z.y - 14, 0.6, { s: z.r * 0.8, c: col }); V.ring(z.x, z.y - 10, z.r, col, 0.3, 6); V.stop = max(V.stop, 0.05); sfx('q:mark', z.x, z.y); }
  else if (q === 'burst') { part(V, 'burst', z.x, z.y, 0.5, { s: z.r * 1.2, c: col }); V.ring(z.x, z.y - 8, z.r * 1.1, '#ffffff', 0.35, 9); V.burst(z.x, z.y - 10, col, 18, 340, { k: 'spark' }); V.shake(6); V.punch = max(V.punch, 0.05); sfx('q:burst', z.x, z.y); }
  else if (q === 'page' || q === 'fold') { part(V, 'sheet', z.x, z.y - 4, q === 'page' ? 0.68 : 0.62, { a: z.a, s: z.len, w: z.w, fold: q === 'fold' }); if (q === 'fold') { V.shake(7); V.stop = max(V.stop, 0.05); for (let i = 0; i < 22; i++) { const [x, y] = lead(z, i / 22); V.p({ k: 'shard', x, y, vx: rnd(-90, 90), vy: rnd(-240, -60), g: 260, c: i % 4 ? '#fff6e4' : '#d83a4a', l: 0.9, s: rnd(3, 7) }); } } sfx('q:' + q, ...lead(z)); }
  else if (q === 'one') { part(V, 'one', z.x, z.y, 1.05, { s: z.r * 0.72 }); V.flash = 0.45; V.flashC = '#ffe28a'; for (const [m, k2, l] of [[1.6, '#ffd24a', 0.6], [1.1, '#ffffff', 0.45], [0.6, '#ffd24a', 0.35]]) V.ring(z.x, z.y, z.r * m, k2, l, 14); V.crack(z.x, z.y, z.r, '#ffd24a'); V.burst(z.x, z.y - 10, '#ffe28a', 26, 440, { k: 'spark' }); V.stop = max(V.stop, 0.12); V.punch = 0.1; V.shake(12); sfx('q:one', z.x, z.y); buzz([50, 30, 90]); }
  else if (q === 'wave') { V.ring(z.x, z.y, z.r, '#ffd24a', 0.55, 20); V.ring(z.x, z.y, z.r * 0.8, '#ffffff', 0.45, 8); V.shake(5); }
  return true;
}
export function shot(c, V, s) {
  const a = Math.atan2(s.vy, s.vx), t = V.t;
  if (s.st === 'q:letter') { c.save(); c.translate(s.x, s.y); lum(c, 0, 0, 24, '#ff5238', 0.75); c.rotate(a + sin(t * 7 + s.id) * 0.12); S.S(c, 'M-13 -8.5L13 -8.5L13 8.5L-13 8.5z', '#fff4dc', { lw: 1.8 }); L(c, 'M-12 -8L0 1.4L12 -8', '#a89470', 1.5); disc(c, 0, 1.6, 3.5, '#d83a4a'); c.restore(); if (Math.random() < 0.3) V.p({ k: 'dot', x: s.x, y: s.y, c: '#ffb0a0', l: 0.3, s: 2.4 }); return true; }
  if (s.st === 'aw:dart') { c.save(); c.translate(s.x, s.y); lum(c, 0, 0, 22, s.col, 0.95); c.rotate(a); F(c, 'M17 0L-3 -6L-15 0L-3 6z', S.lite(s.col, 0.3)); F(c, 'M13 0L-2 -2.6L-8 0L-2 2.6z', '#ffffff'); c.restore(); if (Math.random() < 0.6) V.p({ k: 'dot', x: s.x, y: s.y, c: s.col, l: 0.3, s: 3 }); return true; }
  return false;
}
// ---------- acontecimentos ----------
export function event(V, r, e, me) {
  const k = e[0];
  if (k === 'arena') { V.floor = null; V.track = null; V.dec = []; V.bd = null; V.flash = 0.9; V.flashC = D.BIOMES[r.biome].glow; const p = r.players.find(q => q.id === me) || r.players[0]; V.cam.x = p.x; V.cam.y = p.y; for (const q of r.players) if (!q.gone) V.smoke(q.x, q.y, D.BIOMES[r.biome].f1, 8); sfx('q:arena'); return true; }
  if (k === 'flee') { const b = r.boss; if (b) V.word(b.x, b.y - 110, 'Fugiu!', '#ffb04a', 28, 1.4); sfx('q:flee', b?.x, b?.y); V.shake(5); return true; }
  if (k === 'roar') { V.roar = 0.9; V.shake(5); sfx('q:roar', e[1], H - 100); buzz(20); return true; }
  if (k === 'bite') { V.roar = 0.9; V.flash = 0.5; V.flashC = '#ff2a1a'; V.shake(12); V.burst(e[1], H - 110, '#ffb0a0', 16, 300, { k: 'shard' }); sfx('q:bite', e[1], H - 100); buzz([60, 30, 60]); return true; }
  if (k === 'crowd') { V.flash = 0.3; V.flashC = '#ffd24a'; for (let i = 0; i < 46; i++) V.p({ k: 'petal', x: V.cam.x + rnd(-330, 330), y: V.cam.y - rnd(120, 420), vy: rnd(40, 120), vx: rnd(-50, 50), c: ['#ff5a72', '#ffd86a', '#ffffff', '#6ff0ff'][i % 4], l: rnd(1.4, 2.6), s: rnd(3, 6) }); const p = r.players.find(q => q.id === me); if (p) V.word(p.x, p.y - 84, 'A plateia vai à loucura!', '#ffd24a', 21, 1.6); sfx('q:crowd'); return true; }
  if (k === 'giant') { const b = r.boss; if (e[1]) { V.flash = 0.6; V.flashC = '#ffd24a'; V.stop = max(V.stop, 0.2); if (b) V.word(W / 2, 330, 'O peito abriu!', '#ffd24a', 30, 1.8); sfx('q:open'); buzz([60, 30, 90]); } else sfx('q:roar', W / 2, 160); V.shake(12); return true; }
  if (k === 'rest') { V.flash = 0.3; V.flashC = '#ffb04a'; for (const p of r.players) if (!p.gone) { V.ring(p.x, p.y - 14, 60, '#8affb0', 0.7, 6); V.burst(p.x, p.y - 14, '#8affb0', 14, 120, { k: 'star' }); } sfx('q:camp'); return true; }
  if (k === 'chest') { for (let i = 0; i < 16; i++) V.p({ k: 'coin', x: e[1], y: e[2] - 14, vx: rnd(-190, 190), vy: rnd(-320, -140), g: 560, l: rnd(0.6, 1.1), s: 3.6, c: '#ffc83d' }); V.ring(e[1], e[2] - 8, 60, '#ffd86a', 0.4, 6); sfx('q:chest', e[1], e[2]); return true; }
  if (k === 'rival') { V.flash = 0.7; V.flashC = '#ff5a72'; V.shake(9); sfx('q:crowd'); return true; }
  if (k === 'path') { sfx('q:path'); return true; }
  if (k === 'q') { if (e[1] === 'letters') { for (const [x, y] of e[2]) { V.ring(x, y, 26, '#fff2d8', 0.4, 3); V.p({ k: 'q7', f: 'wait', x, y, l: e[3] }); } sfx('q:letters'); } else if (e[1] === 'true') { const p = r.players.find(q => q.id === e[2]); if (p) { V.ring(p.x, p.y - 14, 52, p.st.c1, 0.35, 5); V.p({ k: 'cut', x: (p.x + e[3]) / 2, y: (p.y + e[4]) / 2 - 14, a: Math.atan2(e[4] - p.y, e[3] - p.x), s: 120, c: p.st.c1, l: 0.3 }); } } return true; }
  return false;
}
DRAW.wait = (c, p, k, t) => { c.globalAlpha = min(1, k * 5); lum(c, 0, 0, 26, '#fff2d8', 0.7); c.rotate(sin(t * 9 + p.x) * 0.16); c.translate(0, sin(t * 5 + p.y) * 3); S.S(c, 'M-13 -8.5L13 -8.5L13 8.5L-13 8.5z', '#fff4dc', { lw: 1.8 }); L(c, 'M-12 -8L0 1.4L12 -8', '#a89470', 1.5); disc(c, 0, 1.6, 3.5, '#d83a4a'); };

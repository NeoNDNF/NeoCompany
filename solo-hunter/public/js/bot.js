// Quem joga sozinho. drive: a régua dos testes de balanceamento, sem distração. pilot: o AUTO do jogador, que erra, hesita e se empolga como gente.
import { CLASSES } from './data.js';
import { ready, threat } from './aim.js';
import { inZone, startDodge, castSkill, castUlt, choosePath, W, H, PR } from './engine.js';
import { wet } from './ruin.js';
import { rows } from './quest.js';

// Para onde ir agora. h: a cabeça de quem joga; sem ela, lê tudo na hora.
function think(r, p, h) {
  let x = 0, y = 0, danger = false; const hit = o => { if (!h || h.mem.get(o)?.roll !== 0) danger = true; };
  const push = (dx, dy, k) => { const d = Math.hypot(dx, dy) || 1; x += dx / d * k; y += dy / d * k; };
  for (const z of r.zones) {
    if (z.k === 'pull') { push(p.x - z.x, p.y - z.y, 2.5); continue; }
    if (!z.foe && z.k !== 'warn') continue;
    const left = z.tel - z.t; if (h && !sees(h, z, left)) continue; const gap = h ? h.mem.get(z).gap : 10;
    if (z.k === 'wave') { const R = (z.t - z.tel) * z.v, d = Math.hypot(p.x - z.x, p.y - z.y); if (left < 0 && d > R && d - R < 46 && d - R < 26) hit(z); push(z.x + Math.cos(z.a) * d - p.x, z.y + Math.sin(z.a) * d - p.y, 1.6); continue; }
    if (z.k !== 'pool' && z.k !== 'beam' && left < -0.05) continue;
    const Z = z.k === 'warn' ? { ...z, k: 'l' } : z;
    if (!inZone(Z, p.x, p.y, PR + gap)) continue;
    if (Z.k === 'l' || Z.k === 'beam') { const s = Math.sign(-(p.x - z.x) * Math.sin(z.a) + (p.y - z.y) * Math.cos(z.a)) || 1; push(-Math.sin(z.a) * s, Math.cos(z.a) * s, 5); }
    else if (z.k === 'ring') push(z.x - p.x, z.y - p.y, 5);
    else push(p.x - z.x + 0.1, p.y - z.y, 5);
    if (left < 0.2 && inZone(Z, p.x, p.y, PR)) hit(z);
  }
  for (const s of r.shots) if (s.foe && (!h || sees(h, s, 9))) {
    const dx = p.x - s.x, dy = p.y - s.y, sp = Math.hypot(s.vx, s.vy), t = (dx * s.vx + dy * s.vy) / (sp * sp);
    if (t < 0 || t > 0.75) continue; const mx = dx - s.vx * t, my = dy - s.vy * t, d = Math.hypot(mx, my);
    if (d < 34) { push(mx || -s.vy, my || s.vx, 3 * (1 - t)); if (d < 14 && t < 0.13) hit(s); }
  }
  let e = null, bd = 1e9; for (const q of r.en) if (!q.dead && !q.shut && !q.flee && q.born <= 0) { const d = Math.hypot(q.x - p.x, q.y - p.y) - q.r; if (d < bd) { bd = d; e = q; } }
  if (h) { e = pickFoe(r, p, h); bd = e ? Math.hypot(e.x - p.x, e.y - p.y) - e.r : 1e9; }
  const ally = r.players.find(q => q !== p && q.down && !q.gone);
  if (ally) push(ally.x - p.x, ally.y - p.y, Math.hypot(ally.x - p.x, ally.y - p.y) > 30 ? 1.6 : 0);
  else if (h) { if (e) scrap(r, p, h, e, bd, push); else if (!r.obj) stroll(r, p, h, push); }
  else if (e) { const want = CLASSES[p.st.cls].range * 0.72; if (bd > want) push(e.x - p.x, e.y - p.y, 1); else if (bd < want * 0.55) push(p.x - e.x, p.y - e.y, 0.7); else push(-(e.y - p.y), e.x - p.x, 0.35); }
  if (r.wx) { const C = r.fld.filter(q => q.k === 'coin'), n = C.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (n && (r.wx.held || 0) + r.wx.bag < r.wx.need) { push(n.x - p.x, n.y - p.y, 1.6); p.coins = 1; } else p.coins = 0; if (r.wx.sh > 0.02) { const m = Math.hypot(x, y) || 1, k = wet(r, p.x, p.y) ? 6 : wet(r, p.x + x / m * 46, p.y + y / m * 46) ? 3.5 : 0, B = r.fld.find(q => q.k === 'boat' && !q.on && Math.hypot(q.x - p.x, q.y - p.y) < 190); if (k) push((B ? B.x : W / 2) - p.x, (B ? B.y : H / 2) - p.y, k); } }
  if (r.state === 'path') { if (r.paths && r.stT < 12) choosePath(r, r.paths.indexOf('descanso') >= 0 && p.hp < p.max * 0.6 ? r.paths.indexOf('descanso') : Math.floor(Math.random() * 3)); return null; }
  if (r.obj && !p.coins && !(r.kind === 'mina' && r.q.t > 26 && p.hp > p.max * 0.3)) { const o = r.obj, d = Math.hypot(o.x - p.x, o.y - p.y); if (d > o.r * 0.55) push(o.x - p.x, o.y - p.y, d > o.r ? 1.5 : 0.8); }
  for (const o of r.orbs) if (p.hp < p.max * (h ? h.greed : 0.7) && Math.hypot(o.x - p.x, o.y - p.y) < (h?.scared ? 420 : 200)) push(o.x - p.x, o.y - p.y, h?.scared ? 1.7 : 0.9);
  if (r.kind === 'fuga' && r.q.v) { // corre das bocas e mira a brecha da próxima barreira
    if (p.y > H - 260) push(0, -1, p.y > H - 170 ? 5 : 2.2); if (p.y < 240) push(0, 1, 1.5);
    const g = rows(r).filter(z => z.y < p.y + 24 && z.y > p.y - 330).sort((a, b) => b.y - a.y)[0]; if (g && Math.abs(p.x - g.g) > 56) push(g.g - p.x, 0, g.y > p.y - 150 ? 5 : 2.4); if (g && g.y > p.y - 40 && Math.abs(p.x - g.g) > 85) danger = true;
  }
  if (p.x < 60) x += 1; if (p.x > W - 60) x -= 1; if (p.y < 80) y += 1; if (p.y > H - 60) y -= 1;
  return { x, y, danger, e };
}
export function drive(r, p, dt, skill = 1) {
  p.bt = (p.bt || 0) - dt; if (p.bt > 0) return; p.bt = 0.07 / skill; const g = think(r, p); if (!g) return;
  const m = Math.hypot(g.x, g.y); if (m > 0.2) { p.mx = g.x / Math.max(1, m); p.my = g.y / Math.max(1, m); } else p.mx = p.my = 0;
  if (g.danger && Math.random() < 0.55 * skill) startDodge(r, p);
  if (g.e) autoCast(r, p);
}
export function autoCast(r, p, on = [1, 1, 1, 1]) {
  if (r.state !== 'fight') return;
  for (let i = 0; i < 3; i++) if (on[i] && ready(r, p, i)) { castSkill(r, p, i); return; }
  if (on[3] && p.ult >= 100 && r.en.length > (r.boss ? 0 : 3)) castUlt(r, p);
}

// ---------- o AUTO do jogador ----------
const rnd = (a, b) => a + Math.random() * (b - a), odds = k => Math.random() < k, cap = (v, a, b) => Math.max(a, Math.min(b, v));
const mind = p => p.hu ||= { T: 0, nx: 0, mem: new WeakMap(), go: { x: 0, y: 0 }, sx: 0, sy: 0, mood: 'in', till: 0, side: 1, dist: 0.75, hold: 0, foe: null, bored: 0, hp: p.hp, scared: false, greed: 0.6, cast: [0, 0, 0, 0], gapT: 0, walk: null, load: 0 };
// Só enxerga o golpe depois de um instante, e com a tela cheia demora mais. Às vezes nem repara. roll: se vai lembrar de rolar.
function sees(h, z, left) {
  let m = h.mem.get(z); if (!m) { const busy = cap(h.load / 14, 0, 1), miss = odds(0.07 + busy * 0.1 + (h.mood === 'greedy' ? 0.1 : 0)); m = { at: h.T + 0.13 + Math.random() ** 2 * 0.34 + busy * 0.12 + (miss ? rnd(0.4, 0.8) : 0), gap: rnd(3, 24), roll: odds(0.74 - busy * 0.14 - (h.mood === 'greedy' ? 0.2 : 0)) ? 1 : 0 }; h.mem.set(z, m); }
  return h.T >= m.at;
}
// Escolhe um alvo e fica nele, até cair, fugir ou aparecer coisa melhor.
function pickFoe(r, p, h) {
  const ok = q => !q.dead && !q.shut && !q.flee && q.born <= 0, d = q => Math.hypot(q.x - p.x, q.y - p.y) - q.r; if (h.foe && ok(h.foe) && h.T < h.bored && r.en.includes(h.foe) && d(h.foe) < 460) return h.foe;
  let b = null, bs = 1e9; for (const q of r.en) if (ok(q)) { const s = d(q) - threat(q, p) * 45 - (q.hp < q.max * 0.35 ? 55 : 0) + rnd(0, 70); if (s < bs) { bs = s; b = q; } }
  if (b !== h.foe) { h.foe = b; h.side = odds(0.5) ? 1 : -1; } h.bored = h.T + rnd(1.6, 4); return b;
}
// O vaivém da briga: entra, bate, recua, dá a volta. Apanhou, recua; o outro está quase caindo, se empolga.
function scrap(r, p, h, e, bd, push) {
  const R = CLASSES[p.st.cls].range, big = e.boss, low = e.hp < e.max * 0.14;
  if (h.T > h.till) {
    const was = h.mood, back = was === 'out' || was === 'round' ? 0 : (h.scared ? 0.62 : big ? 0.4 : 0.26);
    h.mood = low && big && !h.scared ? 'greedy' : odds(back) ? 'out' : odds(0.24) ? 'round' : 'in'; h.dist = rnd(0.45, 0.92); if (odds(0.4)) h.side *= -1; h.hold = odds(0.42) ? 1 : 0;
    h.till = h.T + (h.mood === 'out' ? rnd(0.3, h.scared ? 1.3 : 0.75) : h.mood === 'round' ? rnd(0.5, 1.1) : rnd(0.9, 2.6));
  }
  const X = e.x - p.x, Y = e.y - p.y, want = R * (h.mood === 'greedy' ? 0.5 : h.dist);
  if (h.mood === 'out') { push(-X, -Y, 1); push(-Y * h.side, X * h.side, 0.55); }
  else if (h.mood === 'round') { push(-Y * h.side, X * h.side, 1); if (bd > R * 0.95) push(X, Y, 0.9); }
  else if (bd > want) push(X, Y, bd > want + 26 ? 1 : 0.6); else if (bd < want * 0.4) push(-X, -Y, 0.6); else if (!h.hold) push(-Y * h.side, X * h.side, 0.4);
}
// Arena vazia: anda sem pressa até algum canto, para, olha em volta.
function stroll(r, p, h, push) {
  if (!h.walk || h.T > h.walk.t) h.walk = { x: rnd(W * 0.25, W * 0.75), y: rnd(H * 0.3, H * 0.75), t: h.T + rnd(0.8, 2.2), k: odds(0.35) ? 0 : rnd(0.45, 0.85) };
  const w = h.walk; if (Math.hypot(w.x - p.x, w.y - p.y) > 24) push(w.x - p.x, w.y - p.y, w.k);
}
// Habilidade pronta não sai no mesmo instante: ele precisa reparar, e aperta uma de cada vez.
function press(r, p, h) {
  if (r.state !== 'fight') return; const hurry = h.scared ? 0.45 : 1;
  for (let i = 0; i < 4; i++) {
    const ok = i < 3 ? ready(r, p, i) : p.ult >= 100 && r.en.length > (r.boss ? 0 : 3); if (!ok) { h.cast[i] = 0; continue; }
    const quick = i < 3 && p.st.skills[i].k === 'contra'; if (!h.cast[i]) { h.cast[i] = h.T + (quick ? rnd(0.06, 0.3) : i > 2 ? rnd(0.4, 1.7) : rnd(0.12, 0.95)) * hurry; continue; }
    if (h.T < h.cast[i] || h.T < h.gapT) continue; h.cast[i] = 0; h.gapT = h.T + rnd(0.22, 0.6); if (i < 3) castSkill(r, p, i); else castUlt(r, p); return;
  }
}
export function pilot(r, p, dt) {
  const h = mind(p); h.T += dt; const f = p.hp / p.max;
  if (h.T >= h.nx) {
    h.nx = h.T + rnd(0.05, 0.11); h.load = r.zones.length + r.shots.length * 0.5 + r.en.length * 0.5;
    if (h.hp - p.hp > p.max * 0.05 && h.mood !== 'greedy' && odds(0.6)) { h.mood = 'out'; h.till = h.T + rnd(0.3, 0.7); } h.hp = p.hp;
    if (!h.scared && f < 0.34) { h.scared = true; h.till = 0; } else if (h.scared && f > 0.55) h.scared = false; h.greed = h.scared ? 1 : 0.6;
    const g = think(r, p, h); if (!g) return; const m = Math.hypot(g.x, g.y); h.go = m > 0.22 ? { x: g.x / Math.max(1, m), y: g.y / Math.max(1, m) } : { x: 0, y: 0 };
    if (g.danger && odds(0.5)) { if (m > 0.22) { p.mx = h.sx = h.go.x; p.my = h.sy = h.go.y; } startDodge(r, p); }
  }
  // o polegar tem peso: a direção vira em curva e treme um pouco
  const k = 1 - Math.exp(-dt * 13), still = !h.go.x && !h.go.y, a = still ? 0 : Math.sin(h.T * 2.3) * 0.09 + Math.sin(h.T * 5.1 + 1) * 0.05, c = Math.cos(a), s = Math.sin(a);
  h.sx += (h.go.x * c - h.go.y * s - h.sx) * k; h.sy += (h.go.x * s + h.go.y * c - h.sy) * k; if (Math.hypot(h.sx, h.sy) < 0.12) p.mx = p.my = 0; else { p.mx = h.sx; p.my = h.sy; }
  press(r, p, h);
}

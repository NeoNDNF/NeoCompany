// Piloto automático: usado no modo AUTO e nos testes de balanceamento.
import { CLASSES } from './data.js';
import { ready } from './aim.js';
import { inZone, startDodge, castSkill, castUlt, choosePath, W, H, PR } from './engine.js';
import { wet } from './ruin.js';
import { rows } from './quest.js';

export function drive(r, p, dt, skill = 1) {
  p.bt = (p.bt || 0) - dt; if (p.bt > 0) return; p.bt = 0.07 / skill;
  let x = 0, y = 0, danger = false;
  const push = (dx, dy, k) => { const d = Math.hypot(dx, dy) || 1; x += dx / d * k; y += dy / d * k; };
  for (const z of r.zones) {
    if (z.k === 'pull') { push(p.x - z.x, p.y - z.y, 2.5); continue; }
    if (!z.foe && z.k !== 'warn') continue;
    const left = z.tel - z.t;
    if (z.k === 'wave') { const R = (z.t - z.tel) * z.v, d = Math.hypot(p.x - z.x, p.y - z.y); if (left < 0 && d > R && d - R < 46) { danger = d - R < 26; } push(z.x + Math.cos(z.a) * d - p.x, z.y + Math.sin(z.a) * d - p.y, 1.6); continue; }
    if (z.k !== 'pool' && z.k !== 'beam' && left < -0.05) continue;
    const Z = z.k === 'warn' ? { ...z, k: 'l' } : z;
    if (!inZone(Z, p.x, p.y, PR + 10)) continue;
    if (Z.k === 'l' || Z.k === 'beam') { const s = Math.sign(-(p.x - z.x) * Math.sin(z.a) + (p.y - z.y) * Math.cos(z.a)) || 1; push(-Math.sin(z.a) * s, Math.cos(z.a) * s, 5); }
    else if (z.k === 'ring') push(z.x - p.x, z.y - p.y, 5);
    else push(p.x - z.x + 0.1, p.y - z.y, 5);
    if (left < 0.2 && inZone(Z, p.x, p.y, PR)) danger = true;
  }
  for (const s of r.shots) if (s.foe) {
    const dx = p.x - s.x, dy = p.y - s.y, sp = Math.hypot(s.vx, s.vy), t = (dx * s.vx + dy * s.vy) / (sp * sp);
    if (t < 0 || t > 0.75) continue; const mx = dx - s.vx * t, my = dy - s.vy * t, d = Math.hypot(mx, my);
    if (d < 34) { push(mx || -s.vy, my || s.vx, 3 * (1 - t)); if (d < 14 && t < 0.13) danger = true; }
  }
  let e = null, bd = 1e9; for (const q of r.en) if (!q.dead && !q.shut && !q.flee && q.born <= 0) { const d = Math.hypot(q.x - p.x, q.y - p.y) - q.r; if (d < bd) { bd = d; e = q; } }
  const ally = r.players.find(q => q !== p && q.down && !q.gone);
  if (ally) push(ally.x - p.x, ally.y - p.y, Math.hypot(ally.x - p.x, ally.y - p.y) > 30 ? 1.6 : 0);
  else if (e) { const want = CLASSES[p.st.cls].range * 0.72; if (bd > want) push(e.x - p.x, e.y - p.y, 1); else if (bd < want * 0.55) push(p.x - e.x, p.y - e.y, 0.7); else push(-(e.y - p.y), e.x - p.x, 0.35); }
  if (r.wx) { const C = r.fld.filter(q => q.k === 'coin'), n = C.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (n && (r.wx.held || 0) + r.wx.bag < r.wx.need) { push(n.x - p.x, n.y - p.y, 1.6); p.coins = 1; } else p.coins = 0; if (r.wx.sh > 0.02) { const m = Math.hypot(x, y) || 1, k = wet(r, p.x, p.y) ? 6 : wet(r, p.x + x / m * 46, p.y + y / m * 46) ? 3.5 : 0, B = r.fld.find(q => q.k === 'boat' && !q.on && Math.hypot(q.x - p.x, q.y - p.y) < 190); if (k) push((B ? B.x : W / 2) - p.x, (B ? B.y : H / 2) - p.y, k); } }
  if (r.state === 'path') { if (r.paths && r.stT < 12) choosePath(r, r.paths.indexOf('descanso') >= 0 && p.hp < p.max * 0.6 ? r.paths.indexOf('descanso') : Math.floor(Math.random() * 3)); return; }
  if (r.obj && !p.coins && !(r.kind === 'mina' && r.q.t > 26 && p.hp > p.max * 0.3)) { const o = r.obj, d = Math.hypot(o.x - p.x, o.y - p.y); if (d > o.r * 0.55) push(o.x - p.x, o.y - p.y, d > o.r ? 1.5 : 0.8); }
  for (const o of r.orbs) if (p.hp < p.max * 0.7 && Math.hypot(o.x - p.x, o.y - p.y) < 200) push(o.x - p.x, o.y - p.y, 0.9);
  if (r.kind === 'fuga' && r.q.v) { // corre das bocas e mira a brecha da próxima barreira
    if (p.y > H - 260) push(0, -1, p.y > H - 170 ? 5 : 2.2); if (p.y < 240) push(0, 1, 1.5);
    const g = rows(r).filter(z => z.y < p.y + 24 && z.y > p.y - 330).sort((a, b) => b.y - a.y)[0]; if (g && Math.abs(p.x - g.g) > 56) push(g.g - p.x, 0, g.y > p.y - 150 ? 5 : 2.4); if (g && g.y > p.y - 40 && Math.abs(p.x - g.g) > 85) danger = true;
  }
  if (p.x < 60) x += 1; if (p.x > W - 60) x -= 1; if (p.y < 80) y += 1; if (p.y > H - 60) y -= 1;
  const m = Math.hypot(x, y); if (m > 0.2) { p.mx = x / Math.max(1, m); p.my = y / Math.max(1, m); } else p.mx = p.my = 0;
  if (danger && Math.random() < 0.55 * skill) startDodge(r, p);
  if (e) autoCast(r, p);
}
export function autoCast(r, p, on = [1, 1, 1, 1]) {
  if (r.state !== 'fight') return;
  for (let i = 0; i < 3; i++) if (on[i] && ready(r, p, i)) { castSkill(r, p, i); return; }
  if (on[3] && p.ult >= 100 && r.en.length > (r.boss ? 0 : 3)) castUlt(r, p);
}

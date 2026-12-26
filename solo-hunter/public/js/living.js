// Armas vivas na luta: o poder de cada uma das 14. O motor avisa quando um golpe pega, quando alguém morre e a cada quadro.
// Conversa com o motor por `f` (as funções de dentro dele). Roda no celular e no servidor.
import { clamp, rnd } from './rules.js';
import { W, H } from './engine.js';

const { hypot: hyp, atan2: atan, cos, sin, min, max, PI } = Math, r1 = v => Math.round(v * 10) / 10, TAU = PI * 2;
const is = (p, k) => p?.st.live?.k === k, st = p => p.lv ||= { n: 0, cd: 0, c2: 0, id: 0, on: 0, t: 0 }, foes = r => r.en.filter(e => !e.dead && e.born <= 0), common = e => !e.boss && !e.thing;
const say = (f, r, k, e, ...a) => f.ev(r, 'lv', k, r1(e.x), r1(e.y), ...a);
const mine = (r, p, s) => r.zones.filter(z => z.k === 'lv' && z.st === s && z.own === p.id);
const grow = (f, r, p, s, z) => f.addZone(r, { k: 'lv', st: s, own: p.id, tel: 0, ...z });
const blast = (f, r, p, s, x, y, R, tel, k, o = {}) => f.addZone(r, { k: 'c', x: clamp(x, 16, W - 16), y: clamp(y, 30, H - 16), r: R, tel, dmg: f.pAtk(r, p) * k * p.st.live.m, own: p.id, col: p.st.c1, st: 'lv:' + s, ...o });
export const SWALLOW = 0.2, FULL = 8, STARE = 10;

// Antes do dano: a Pupila bate mais forte em quem ela está encarando.
export const gaze = (p, e) => is(p, 'pupila') && p.lv?.id === e.id ? 1 + 0.03 * p.lv.n * p.st.live.m : 1;

// Um golpe da arma pegou em alguém. e: o mais perto dos atingidos.
export function onSwing(r, p, a, e, combo, f) {
  const w = p.st.live; if (!w) return; const q = st(p), A = f.pAtk(r, p) * w.m; if (w.k !== 'pupila' && w.k !== 'fornalha') q.n++;
  if (w.k === 'mandibula' && combo % 3 === 0) blast(f, r, p, 'jaw', e.x, e.y, 76, 0.24, 1.1);
  else if (w.k === 'insone' && q.n % 5 === 0) { const L = mine(r, p, 'watch'); if (L.length > 2) f.ev(r, 'zx', L[0].id), L[0].t = 1e3; const s = [0, 1, 2].find(i => !L.slice(-2).some(z => z.v === i)) ?? 0; grow(f, r, p, 'watch', { x: p.x, y: p.y, dur: 6, v: s }); }
  else if (w.k === 'guelra' && q.n % 4 === 0 && !r.zones.some(z => z.st === 'bubble' && z.tg === e.id)) grow(f, r, p, 'bubble', { x: e.x, y: e.y, r: e.r + 16, dur: 1.2, tg: e.id });
  else if (w.k === 'maeraiz' && q.n % 6 === 0) seed(r, p, e, f);
  else if (w.k === 'pupila') { const c = r.en.find(z => z.id === q.id && !z.dead); if (!c || c !== e && r.t - q.on > 1.1) { q.id = e.id; q.n = 0; } if (q.id === e.id) q.on = r.t, q.n < STARE && ++q.n; say(f, r, 'gaze', e, p.id, q.id, q.n); }
  else if (w.k === 'espinha' && q.n % 6 === 0) { say(f, r, 'pay', p, p.id); for (let i = 0; i < 4; i++) f.shoot(r, p.x, p.y - 12, a + (i - 1.5) * 0.6, 420, { r: 8, life: 1.7, dmg: A * 0.42, own: p.id, col: '#ffd86a', st: 'coin', home: 7 }); }
  else if (w.k === 'enguia' && q.n % 4 === 0) { let x = p.x, y = p.y - 12; const pts = [r1(x), r1(y)], seen = []; for (let i = 0; i < 4; i++) { const b = i ? foes(r).filter(z => !seen.includes(z)).sort((u, v) => hyp(u.x - x, u.y - y) - hyp(v.x - x, v.y - y))[0] : e; if (!b || hyp(b.x - x, b.y - y) > 210) break; seen.push(b); x = b.x; y = b.y; pts.push(r1(x), r1(y - 12)); } f.ev(r, 'bolt', pts); say(f, r, 'zap', e); seen.forEach((z, i) => z.dead || f.hitEnemy(r, z, A * 0.7 * 0.85 ** i, { p, kind: 6 })); }
  else if (w.k === 'pesadelo' && e.boss && q.n % 3 === 0) imps(r, p, e, 2, f);
}
function seed(r, p, e, f) { const L = mine(r, p, 'flower'); if (L.length > 3) { L[0].t = 1e3; f.ev(r, 'zx', L[0].id); } const a = rnd(0, TAU), d = e.boss ? e.r + 26 : 8; grow(f, r, p, 'flower', { x: clamp(e.x + cos(a) * d, 40, W - 40), y: clamp(e.y + sin(a) * d, 60, H - 40), dur: 6, tel: 0.3 }); }
function imps(r, p, e, n, f) { if (r.shots.filter(s => s.st === 'lv:imp').length > 14) return; const a = rnd(0, TAU); for (let i = 0; i < n; i++) f.shoot(r, e.x, e.y - 10, a + i * TAU / n, 230, { r: 10, life: 2.4, dmg: f.pAtk(r, p) * 0.7 * p.st.live.m, own: p.id, col: '#ff2f5a', st: 'lv:imp', home: 8 }); }

// Depois do dano. Devolve true quando o Estômago de Cinzas engoliu o alvo.
export function onHit(r, e, p, crit, f) {
  const w = p.st.live; if (!w) return false; const q = st(p);
  if (w.k === 'fornalha' && common(e) && !e.mark && e.hp > 0 && e.hp < e.max * (e.elite ? SWALLOW * 0.6 : SWALLOW)) { say(f, r, 'gulp', e, p.id); e.hp = 0; if (++q.n >= FULL) { q.n = 0; blast(f, r, p, 'burp', p.x, p.y, 165, 0.3, 2.6); } return true; }
  if (w.k === 'fornalha' && e.boss && (q.c2 = (q.c2 || 0) + 1) % 7 === 0 && ++q.n >= FULL / 2) { q.n = 0; blast(f, r, p, 'burp', p.x, p.y, 165, 0.3, 2.6); }
  if (!crit) return false;
  if (w.k === 'mordida' && e.hp > 0) { e.vn = (e.vn || 0) + 1; if (e.vn > 3) { e.vn = 0; blast(f, r, p, 'venom', e.x, e.y, 72, 0.12, 1.6); } else say(f, r, 'bite', e, e.vn); }
  else if (w.k === 'serafim' && !(q.cd > 0)) { q.cd = 0.85; blast(f, r, p, 'ray', e.x, e.y, 64, 0.18, 1.15); }
  else if (w.k === 'decorda' && !(q.cd > 0) && p.cds.some(c => c > 0)) { q.cd = 0.25; for (let i = 0; i < 3; i++) if (p.cds[i] > 0) p.cds[i] = max(0, p.cds[i] - 0.9 * w.m); say(f, r, 'tick', p, p.id); }
  return false;
}
export function onKill(r, e, p, f) { if (is(p, 'maeraiz') && !e.boss && !e.thing && Math.random() < 0.5) seed(r, p, e, f); else if (is(p, 'pesadelo') && !e.thing) imps(r, p, e, 3, f); }
// Apanhou: as mãos do Remorso saem na mesma hora.
export function onHurt(r, p) { if (is(p, 'remorso')) { const q = st(p); if (q.cd < 2.4) q.cd = min(q.cd, 0); } }

// Cada quadro do dono.
export function tick(r, p, dt, f) {
  const w = p.st.live; if (!w) return; const q = st(p); if (q.cd > 0) q.cd -= dt; if (r.state !== 'fight' || p.down || q.cd > 0) return;
  if (w.k === 'lingua') { const L = foes(r).filter(e => !e.thing && hyp(e.x - p.x, e.y - p.y) < 310), e = L.filter(z => !z.boss && hyp(z.x - p.x, z.y - p.y) > 90).sort((a, b) => hyp(b.x - p.x, b.y - p.y) - hyp(a.x - p.x, a.y - p.y))[0] || L.find(z => z.boss); if (!e) return; q.cd = 2.8; grow(f, r, p, 'tongue', { x: e.x, y: e.y, dur: 0.42, tg: e.id }); f.hitEnemy(r, e, f.pAtk(r, p) * 1.1 * w.m, { p }); f.heal(r, p, p.max * 0.02); }
  else if (w.k === 'remorso') { const L = foes(r).filter(e => !e.thing && hyp(e.x - p.x, e.y - p.y) < 250).sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y)).slice(0, 3); if (!L.length) return; q.cd = 5; for (const e of L) grow(f, r, p, 'hands', { x: e.x, y: e.y, r: e.r + 12, tel: 0.22, dur: 1.1, tg: e.id }); }
}
// As coisas que ficam no chão. Devolve true quando a zona é daqui.
export function step(r, z, dt, f) {
  if (z.k !== 'lv') return false; const p = r.players.find(q => q.id === z.own); if (!p || !p.st.live) return true; const A = f.pAtk(r, p) * p.st.live.m, e = z.tg && r.en.find(q => q.id === z.tg && !q.dead), post = z.t - z.tel;
  if (z.st === 'watch') { z.x = p.x; z.y = p.y; if (post < z.dur && (z.tick = (z.tick ?? 0.5) - dt) <= 0) { z.tick = 1.1; const [x, y] = perch(z, p), b = foes(r).filter(q => !q.thing).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0]; if (b && hyp(b.x - x, b.y - y) < 380) f.shoot(r, x, y, atan(b.y - y, b.x - x), 520, { r: 7, life: 1, dmg: A * 0.24, own: p.id, col: '#b9ccff', st: 'lv:tear', home: 5, tg: b.id }); } }
  else if (z.st === 'flower') { if (post > 0 && post < z.dur && (z.tick = (z.tick ?? 0) - dt) <= 0) { z.tick = 0.75; const b = foes(r).filter(q => hyp(q.x - z.x, q.y - z.y) < 74 + q.r).sort((a, b) => hyp(a.x - z.x, a.y - z.y) - hyp(b.x - z.x, b.y - z.y))[0]; if (b) { say(f, r, 'snap', b, z.id); f.hitEnemy(r, b, A * 0.38, { p }); } } }
  else if (z.st === 'tongue') { if (e && common(e) && post < z.dur) { const dx = p.x - e.x, dy = p.y - e.y, d = hyp(dx, dy); if (e.st === 1) { f.hush(r, e); f.rest(e, 0.6); } e.pin = 0.1; e.z = 0; if (d > 48) { const v = min(d - 44, 900 * dt); e.x += dx / d * v; e.y += dy / d * v; } } }
  else if (z.st === 'bubble') { if (e) { z.x = e.x; z.y = e.y; if (common(e)) { if (e.st === 1) { f.hush(r, e); f.rest(e, 0.6); } e.pin = 0.15; e.z = 0; } } if ((!e || post > z.dur) && !z.pop) { z.pop = 1; z.t = 1e3; f.ev(r, 'zx', z.id); blast(f, r, p, 'pop', z.x, z.y, 78, 0.03, 0.95); } }
  else if (z.st === 'hands') { if (e) { z.x = e.x; z.y = e.y; if (post > 0 && post < z.dur && common(e)) { if (e.st === 1) { f.hush(r, e); f.rest(e, 0.6); } e.pin = 0.15; e.z = 0; } if (post > 0 && !z.hit) { z.hit = 1; f.hitEnemy(r, e, A * 0.62, { p }); } } }
  return true;
}
// Onde cada olho d'A Insone flutua em volta do dono.
export const perch = (z, p) => { const a = -PI / 2 + ((z.v || 0) - 1) * 1.15 + sin(z.t * 1.4 + z.v) * 0.12; return [p.x + cos(a) * 44, p.y - 26 + sin(a) * 40]; };

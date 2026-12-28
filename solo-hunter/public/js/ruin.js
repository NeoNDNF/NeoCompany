// O Tempo da Ruína: as regras das oito regiões novas, os golpes que só existem lá, a Forma de Imperador e as Coroas.
// Conversa com o motor por `f` (as funções de dentro dele). Roda no celular e no servidor.
// r.wx: o estado do lugar (chão que afunda, gravidade, relógio, dívida). r.fld: o que está no chão (covas, moedas, braseiros, portas).
import * as D from './data.js';
import { clamp, rnd, pick } from './rules.js';
import { W, H, PR } from './engine.js';

const TAU = Math.PI * 2, { hypot: hyp, atan2: atan, cos, sin, max, min, abs, round } = Math, r1 = v => round(v * 10) / 10;
export const ruled = r => r.biome >= D.RUI && r.biome <= D.ORI_LAST && (r.mode === 'portal' || r.mode === 'lord'); // só onde a regra vale
// A regra em vigor: no Trono em Cinzas, a de outra região volta sem avisar.
export const ruleOf = r => !r.wx ? 0 : r.wx.echo || r.biome;
const has = (r, k) => !!r.wx && (r.biome === k || r.wx.echo === k);
export const world = () => ({ sh: 0, g: 0, gv: 0, fz: 0, bag: 0, need: 0, echo: 0, warn: 0 });
const alive = r => r.players.filter(p => !p.down && !p.gone);
export const doneN = r => (r.fld || []).filter(q => q.on).length;

// ---------- o chão ----------
// O mar engole a borda: 0 (seco) a 1. Dentro de um bote ninguém se molha.
export const wet = (r, x, y) => { const s = r.wx?.sh || 0; if (s < 0.02) return false; if (Math.max(abs(x - W / 2) / (W / 2), abs(y - H * 0.5) / (H / 2)) < 1.02 - s * 0.62) return false; return !r.fld?.some(q => q.k === 'boat' && !q.on && hyp(q.x - x, q.y - y) < q.r + 8); };
// O que o lugar faz com o passo do caçador (também usado na previsão do co-op).
export function drift(r, p, vx, vy) { const w = r.wx; if (!w) return [vx, vy]; if (w.fz > 0) return [0, 0]; if (wet(r, p.x, p.y) && !(p.dashT > 0)) { vx *= 0.72; vy *= 0.72; } if (w.gv && !(p.dashT > 0)) { vx += cos(w.g) * w.gv; vy += sin(w.g) * w.gv; } return [vx, vy]; }

function place(r, gap, L, box = 120) {
  for (let i = 0; i < 80; i++) { const x = rnd(box, W - box), y = rnd(box + 40, H - box), g = i < 50 ? gap : gap * 0.6; if (!L.some(q => hyp(q.x - x, q.y - y) < g) && !r.ob.some(b => hyp(b.x - x, b.y - y) < b.r + 44) && r.players.every(p => hyp(p.x - x, p.y - y) > 90)) return [round(x), round(y)]; }
  return [round(rnd(box, W - box)), round(rnd(box + 40, H - box))];
}
const put = (r, k, n, gap, o = {}) => { for (let i = 0; i < n; i++) { const [x, y] = place(r, gap, r.fld); r.fld.push({ id: r.id++, k, x, y, r: 60, p: 0, on: 0, i, ...o }); } };
export const PRICE = ['−10% de vida máxima', '+12% de dano recebido', 'A dívida cresce 5 moedas'];
// A bênção do Mercado em Dívida vale por duas e cobra na hora.
export const owes = r => has(r, 15) && r.mode === 'portal';
export function charge(r, p, i, f) { if (i === 0) { p.max = round(p.max * 0.9); p.hp = min(p.hp, p.max); } else if (i === 1) p.st.taken *= 1.12; else r.debt = (r.debt || 0) + 5; f.ev(r, 'fx', 'debt', r1(p.x), r1(p.y)); }

// Prepara a onda: o que aparece no chão e o objetivo dela.
export function setWave(r, boss, f) {
  const w = r.wx ||= world(), n = r.wave, k = r.biome; w.fz = 0; w.warn = 0; r.back = []; r.trail = null; r.wt = 0;
  if (k === D.RUI_LAST) { const L = [14, 16, 17].filter(q => q !== w.last); w.echo = w.last = boss ? 17 : pick(L); } else if (k === D.ORI_LAST && boss && r.mode === 'lord') w.echo = 20; else w.echo = 0;
  w.gv = 0; w.g = rnd(0, TAU);
  if (boss) { r.fld = r.fld?.filter(q => q.k === 'fire') || []; for (const q of r.fld) q.on = 1; if (k === D.RUI_LAST && r.fld.length < 3) { r.fld = []; put(r, 'fire', 4, 260, { on: 1 }); } if (k === D.ORI_LAST) doors(r, 1); w.sh = 0; return null; }
  r.fld = []; const co = r.n > 1 ? 1 : 0;
  if (k === 14) put(r, 'grave', 2 + n, 200, { r: 64 });
  else if (k === 15) { const [x, y] = place(r, 0, []); r.fld.push({ id: r.id++, k: 'altar', x, y, r: 66, p: 0, on: 0, i: 0 }); w.bag = 0; w.need = 8 + 3 * n + (r.debt || 0) + 4 * (r.n - 1); r.due = 30; }
  else if (k === 16) put(r, 'boat', 1 + n + co, 260, { r: 70 });
  else if (k === 17) spawnStill(r, 'relogio1', 2 + n, f);
  else if (k === 18) put(r, 'fire', 2 + n, 230, { r: 66 });
  else if (k === 19) spawnStill(r, 'coracao1', 1 + n + co, f);
  else if (k === 20) put(r, 'star', 3 + n, 170, { r: 34 });
  else { doors(r, 2); w.need = 4 + n; w.bag = 0; }
  return aimAt(r, { k: k - D.OUT, x: W / 2, y: H / 2, r: 60, p: 0, n: 0, of: 1 });
}
function spawnStill(r, key, n, f) { const L = []; for (let i = 0; i < n; i++) { const [x, y] = place(r, 210, L); L.push({ x, y }); const e = f.spawn(r, key, { x, y, add: 1 }); e.thing = 1; } r.things = n; }
function doors(r, n) { const T = ['#ffb347', '#7a5af0']; r.fld = r.fld.filter(q => q.k !== 'door'); for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { const [x, y] = place(r, 230, r.fld, 90); r.fld.push({ id: r.id++, k: 'door', x, y, r: 30, p: 0, on: 0, i, s, c: T[i] }); } }

// O objetivo aponta para a peça mais perto que ainda falta.
function aimAt(r, o) {
  const P = alive(r)[0] || r.players[0], near = L => L.sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0], k = r.biome; let q = null;
  if (k === 17 || k === 19) { const L = r.en.filter(e => e.thing && !e.dead); o.of = r.things; o.n = r.things - L.length; const c = L.find(e => e.id === o.at); q = c || near(L); o.at = q?.id; o.r = 54; o.p = q ? 1 - q.hp / q.max : 1; }
  else if (k === 15) { q = r.fld[0]; o.of = r.wx.need; o.n = min(o.of, r.wx.bag); o.r = 66; o.p = o.n / o.of; }
  else if (k === 20) { o.of = r.fld.length; o.n = doneN(r); q = r.fld.find(z => z.i === o.n); o.r = 34; o.p = o.n / o.of; }
  else if (k === 21) { o.of = r.wx.need; o.n = r.wx.bag; const c = r.fld.find(z => z.id === o.at); q = c && !c.cd ? c : near(r.fld.filter(z => z.k === 'door')); o.at = q?.id; o.r = 30; o.p = o.n / o.of; }
  else { o.of = r.fld.length; o.n = doneN(r); const L = r.fld.filter(z => !z.on), c = L.find(z => z.id === o.at); q = c && c.p > 0 ? c : near(L); o.at = q?.id; o.r = q?.r || 60; o.p = q?.p || 0; }
  if (q) { o.x = q.x; o.y = q.y; } return o;
}

// ---------- a regra andando ----------
export function stepWorld(r, dt, f) {
  const w = r.wx, ps = alive(r), t = r.T, atk = D.curve(D.MOB_ATK, t) * r.ease * (1 + 0.08 * (r.n - 1)), boss = !!r.boss; r.wt = (r.wt || 0) + dt; if (!ps.length) return;
  const circ = (x, y, R, tel, o = {}) => f.addZone(r, { k: 'c', x: clamp(x, 10, W - 10), y: clamp(y, 20, H - 10), r: R, tel, dmg: atk * 1.1, foe: 1, col: '#ff5238', st: 'quake', ...o });
  // os mortos levantam
  if (r.back?.length) for (const z of r.back) if ((z.t -= dt) <= 0) { z.done = 1; const e = f.spawn(r, z.key, { x: z.x, y: z.y, add: 1 }); e.hp = e.max *= 0.55; e.risen = 1; e.born = 0.3; f.ev(r, 'fx', 'grave', r1(z.x), r1(z.y)); } if (r.back) r.back = r.back.filter(z => !z.done);
  // o chão afunda
  if (has(r, 16)) {
    w.sh = min(boss ? 0.55 : 1, w.sh + dt / (boss ? 60 : 46)); r.wetT = (r.wetT || 0) - dt;
    if (r.wetT <= 0) { r.wetT = 0.5; for (const p of ps) if (wet(r, p.x, p.y) && !(p.ifr > 0.3)) { const d = max(1, round(p.max * 0.035)); if (p.hp > d) p.hp -= d; else f.hitPlayer(r, p, 1e12, null); f.ev(r, 'hurt', p.id, d, r1(p.x), r1(p.y), 1); } }
  }
  // o tempo trava e volta
  if (has(r, 17)) {
    const T = r.trail ||= { at: 0, L: [] }; if ((T.at -= dt) <= 0) { T.at = 0.25; T.L.push(r.players.map(p => [r1(p.x), r1(p.y)])); if (T.L.length > 14) T.L.shift(); }
    const left = r.en.filter(e => e.thing && !e.dead).length, gap = boss ? 15 : r.biome === 17 ? max(8, 14 - left * 1.6) : 13; r.tick = (r.tick ?? gap * 0.7) - dt;
    if (r.tick <= 1.4 && !w.warn && T.L.length > 11) { w.warn = 1; r.goTo = T.L[2]; r.players.forEach((p, i) => { if (!p.down && !p.gone) { const [x, y] = r.goTo[i]; circ(x, y, 58, 2.75, { st: 'rewind', dmg: atk * 1.2 }); } }); f.ev(r, 'rewind', 1.4); }
    if (r.tick <= 0) { if (w.warn) { w.fz = 0.55; w.warn = 2; } r.tick = gap; }
  }
  // o chão vivo
  if (has(r, 19) && (r.rootT = (r.rootT ?? 2.5) - dt) <= 0) { r.rootT = boss ? 5 : 3; for (const p of ps) { const n = p.still > 0.8 ? 3 : 1; for (let i = 0; i < n; i++) circ(p.x + p.mx * 40 + (i ? rnd(-70, 70) : 0), p.y + p.my * 40 + (i ? rnd(-70, 70) : 0), 42, 0.95 + i * 0.12, { st: 'root' }); } if (!boss) for (const e of r.en) if (e.thing && !e.dead && e.born <= 0) f.addZone(r, { k: 'pool', x: e.x + rnd(-90, 90), y: e.y + rnd(-90, 90), r: 40, tel: 0.9, dur: 4.5, dmg: atk * 0.45, foe: 1, col: '#8dffb0', st: 'thorn' }); }
  for (const p of ps) p.still = hyp(p.mx, p.my) < 0.15 && !(p.dashT > 0) ? (p.still || 0) + dt : 0;
  // a gravidade
  if (has(r, 20)) {
    r.gt = (r.gt ?? 1.5) - dt; if (r.gt <= 0) { r.gt = boss ? 9 : 7; w.g = (w.g + rnd(1.6, 4.6)) % TAU; r.gup = 1.1; w.gv = 0; f.ev(r, 'grav', r1(w.g * 10) / 10); }
    if (r.gup > 0) { if ((r.gup -= dt) <= 0) w.gv = boss ? 50 : 64; } if (w.gv) for (const e of r.en) if (!e.boss && !e.thing && !(e.born > 0)) { e.x += cos(w.g) * w.gv * 0.7 * dt; e.y += sin(w.g) * w.gv * 0.7 * dt; }
  }
  // as portas ligadas
  const DR = r.fld.filter(q => q.k === 'door'); if (DR.length) {
    for (const q of DR) if (q.cd > 0) q.cd = max(0, q.cd - dt);
    const twin = q => DR.find(z => z.i === q.i && z.s !== q.s);
    for (const p of ps) if (!(p.doorT > r.t)) for (const q of DR) if (!q.cd && hyp(p.x - q.x, p.y - q.y) < q.r) {
      const z = twin(q); if (!z) break; p.doorT = r.t + 1.3; q.cd = z.cd = boss ? 1.3 : 4; f.ev(r, 'fx', 'door', r1(q.x), r1(q.y)); p.x = z.x; p.y = z.y + 26; f.bound(r, p, PR); p.ifr = max(p.ifr, 0.5); f.ev(r, 'tp', p.id, r1(p.x), r1(p.y)); f.ev(r, 'fx', 'door', r1(z.x), r1(z.y));
      f.addZone(r, { k: 'c', x: z.x, y: z.y, r: 120, tel: 0.05, dmg: f.pAtk(r, p) * 2.2, own: p.id, col: z.c, st: 'dawnring' }); if (!boss && r.obj) { w.bag++; if (w.bag < w.need && w.bag % 2 === 0) { doors(r, 2); for (const d of r.fld) d.cd = 1.5; } } break;
    }
    for (const s of r.shots) if (s.foe && !s.hop) for (const q of DR) if (hyp(s.x - q.x, s.y - q.y) < q.r * 0.8) { const z = twin(q); if (!z) break; const st = { r: s.r, life: s.life, foe: 1, dmg: s.dmg, col: s.col, st: s.st }; s.life = 0; const v = hyp(s.vx, s.vy), n = f.shoot(r, z.x, z.y, atan(s.vy, s.vx), v, st); if (n) n.hop = 1; break; }
  }
  const o = r.obj; if (!o || boss) return;
  // ---- os objetivos
  const k = r.biome, foeIn = q => r.en.some(e => !e.dead && !e.thing && e.born <= 0 && hyp(e.x - q.x, e.y - q.y) < q.r + e.r * 0.5);
  if (k === 14 || k === 16 || k === 18) {
    const T = k === 14 ? 3.4 : k === 16 ? 4 : 3; o.hot = 0;
    for (const q of r.fld) if (!q.on) { const n = ps.filter(p => hyp(p.x - q.x, p.y - q.y) < q.r).length, hot = n && foeIn(q); if (n) { q.p = min(1, q.p + dt / T * (hot ? 0.55 : 1) * (1 + 0.35 * (n - 1))); if (q.id === o.at) o.hot = hot ? 1 : 0; } else q.p = max(0, q.p - dt / 30); if (q.p >= 1) { q.on = 1; f.ev(r, 'fix', q.k, q.x, q.y, doneN(r), r.fld.length); if (k === 16) w.sh = max(0, w.sh - 0.55); for (const p of ps) f.heal(r, p, p.max * 0.05, true); } }
  } else if (k === 15) {
    for (const q of r.fld) if (q.k === 'coin') { q.t = (q.t || 0) + dt; const p = ps.find(p => hyp(p.x - q.x, p.y - q.y) < 34); if (p) { q.got = 1; r.held = (r.held || 0) + 1; f.ev(r, 'fx', 'coin', r1(q.x), r1(q.y)); } else { const m = ps.find(p => hyp(p.x - q.x, p.y - q.y) < 110); if (m) { const d = hyp(m.x - q.x, m.y - q.y) || 1; q.x += (m.x - q.x) / d * 190 * dt; q.y += (m.y - q.y) / d * 190 * dt; } } } r.fld = r.fld.filter(q => !q.got);
    w.held = r.held || 0; const A = r.fld[0]; if (r.held && ps.some(p => hyp(p.x - A.x, p.y - A.y) < A.r)) { r.payT = (r.payT || 0) - dt; if (r.payT <= 0) { r.payT = 0.12; r.held--; w.bag++; f.ev(r, 'fx', 'pay', A.x, A.y); } }
    r.due -= dt; w.due = max(0, Math.ceil(r.due)); if (r.due <= 0) { r.due = 24; for (const p of ps) { p.hp = max(1, p.hp - round(p.max * 0.14)); f.ev(r, 'hurt', p.id, round(p.max * 0.14), r1(p.x), r1(p.y)); f.ev(r, 'fx', 'debt', r1(p.x), r1(p.y)); } f.spawn(r, '*cobrador1', { add: 1 }); }
  } else if (k === 20) {
    const n = doneN(r); for (const q of r.fld) if (!q.on && ps.some(p => hyp(p.x - q.x, p.y - q.y) < q.r)) { if (q.i === n) { q.on = 1; f.ev(r, 'fix', 'star', q.x, q.y, n + 1, r.fld.length); f.addZone(r, { k: 'c', x: q.x, y: q.y, r: 130, tel: 0.05, dmg: f.pAtk(r, ps[0]) * 2.4, own: ps[0].id, col: '#ffe9a8', st: 'starburst' }); break; } else if (!(q.bad > r.t)) { q.bad = r.t + 2.5; circ(q.x, q.y, 74, 0.7, { st: 'starbad' }); } }
  }
  aimAt(r, o); const all = k === 17 || k === 19 ? !r.en.some(e => e.thing && !e.dead) : o.n >= o.of; if (all) f.done(r, o);
}
// Congelado: ninguém anda. No fim, todo mundo volta para onde estava.
export function thaw(r, dt, f) {
  const w = r.wx; w.fz -= dt; if (w.fz > 0) return true; w.fz = 0; w.warn = 0; const G = r.goTo; r.goTo = null; if (r.trail) r.trail.L = [];
  if (G) r.players.forEach((p, i) => { if (p.down || p.gone || !G[i]) return; f.ev(r, 'fx', 'back', r1(p.x), r1(p.y)); p.x = G[i][0]; p.y = G[i][1]; p.ifr = max(p.ifr, 0.35); f.ev(r, 'tp', p.id, r1(p.x), r1(p.y)); }); return true;
}
// Alguém caiu: a cova chama de volta e a dívida vira moeda.
export function fallen(r, e, f) {
  if (!r.wx || e.boss || e.thing) return; if (r.obj && r.biome === 15) { const n = e.elite ? 3 : 1; for (let i = 0; i < n; i++) r.fld.push({ id: r.id++, k: 'coin', x: r1(clamp(e.x + (i ? rnd(-26, 26) : 0), 34, W - 34)), y: r1(clamp(e.y + (i ? rnd(-26, 26) : 0), 50, H - 34)), r: 10, p: 0, on: 0, i }); }
  if (has(r, 14) && !e.risen && r.state === 'fight' && r.obj && !e.mark && (r.biome !== 14 || r.fld.some(q => q.k === 'grave' && !q.on && hyp(q.x - e.x, q.y - e.y) < 210)) && r.back.length < 7 && Math.random() < (r.biome === 14 ? 0.85 : 0.45)) { r.back.push({ t: 1.7, key: e.key, x: e.x, y: e.y }); f.ev(r, 'fx', 'stir', r1(e.x), r1(e.y)); }
}
// O que vai para o celular de cada um no co-op.
export const pack = r => r.wx ? { w: { sh: round(r.wx.sh * 1000) / 1000, g: round(r.wx.g * 100) / 100, gv: r.wx.gv, fz: r1(r.wx.fz), bag: r.wx.bag, need: r.wx.need, echo: r.wx.echo, warn: r.wx.warn, held: r.wx.held, due: r.wx.due }, f: r.fld.map(q => [q.id, q.k, r1(q.x), r1(q.y), q.r, round(q.p * 100) / 100, q.on, q.i, q.s || 0, q.cd ? 1 : 0, q.c || 0]) } : 0;
export function unpack(r, m) { if (!m) return; r.wx = m.w; r.fld = m.f.map(([id, k, x, y, R, p, on, i, s, cd, c]) => ({ id, k, x, y, r: R, p, on, i, s, cd, c })); }

// ---------- golpes que só existem aqui ----------
const say = (f, r, ...a) => f.ev(r, 'fx', ...a);
export const MORE = {
  // covas se abrem embaixo de quem está perto; de algumas sai gente
  *graves(r, b, n, f) { b.lock = true; yield 0.3; const add = r.en.filter(e => e.add && !e.dead).length; for (let i = 0; i < n; i++) { const t = f.bt(r, b), a = rnd(0, TAU), d = i % 3 ? rnd(60, 190) : 0, x = t.x + cos(a) * d, y = t.y + sin(a) * d; f.Zc(r, b, x, y, 46, 1.05, { st: 'grave' }); if (i % 4 === 3 && add + i / 4 < 4 && r.T < 19) (r.back ||= []).push({ t: 1.2, key: 'desperto', x: clamp(x, 40, W - 40), y: clamp(y, 60, H - 40) }); yield 0.15; } yield 1; },
  // o chão racha a partir do boss e a lava corre pela fenda
  *fissure(r, b, n, f) { b.lock = true; yield 0.15; const A = f.aim(b), K = []; for (let i = 0; i < n; i++) { const a = A + (i - (n - 1) / 2) * min(0.46, 2.6 / n) + rnd(-0.05, 0.05); K.push(a); f.addZone(r, { k: 'l', x: b.x, y: b.y, a, len: 920, w: 40, tel: (0.85 + i * 0.05) / b.fast, dmg: b.atk, foe: 1, src: b, col: f.bcol(b), st: 'crack' }); } yield 0.9 + n * 0.05; f.ev(r, 'shake', 7); if (b.ph > 1) for (const a of K) for (const u of [130, 270]) for (const s of [-1, 1]) f.shoot(r, b.x + cos(a) * u, b.y + sin(a) * u, a + s * Math.PI / 2, 120, { r: 6, foe: 1, dmg: b.atk * 0.55, col: f.bcol(b), st: 'orb', life: 3 }); yield 0.6; },
  // o sino: dentro, fora, dentro. Quem conta o compasso passa
  *toll(r, b, n, f) { b.lock = true; const x = b.x, y = b.y; yield 0.2; let q = Math.random() < 0.5 ? 0 : 1; for (let i = 0; i < n; i++, q ^= 1) { const T = i ? 0.95 : 1.15; if (q) f.addZone(r, { k: 'ring', x, y, r: 560, w: 410, tel: T / b.fast, dmg: b.atk, foe: 1, src: b, col: f.bcol(b), st: 'toll' }); else f.Zc(r, b, x, y, 168, T, { st: 'toll', col: f.bcol(b) }); yield T; f.ev(r, 'shake', 5); say(f, r, 'bell', r1(x), r1(y)); yield 0.12; } yield 0.5; },
  // moedas: uma rajada torta e o resto cai do céu
  *coins(r, b, n, f) { yield 0.4; const a = f.aim(b), m = Math.ceil(n * 0.65); for (let i = 0; i < m; i++) { f.bshot(r, b, a + rnd(-0.75, 0.75), rnd(125, 225), { st: 'coin', col: '#ffd05a', r: 7 }); if (i % 3 === 2) yield 0.06; } f.ev(r, 'esw', b.id); for (let i = m; i < n; i++) { const t = f.bt(r, b); f.Zc(r, b, t.x + rnd(-110, 110), t.y + rnd(-110, 110), 40, 0.95, { st: 'coinfall' }); yield 0.09; } yield 0.9; },
  // corrente: quem é pego vem para perto, e o golpe seguinte já está armado
  *chain(r, b, n, f) { for (let i = 0; i < n; i++) { b.tg = f.bt(r, b); b.lock = false; f.face(b, b.tg); b.lock = true; const a = f.aim(b); f.addZone(r, { k: 'l', x: b.x, y: b.y - 8, a, len: 620, w: 34, tel: (i ? 0.55 : 0.75) / b.fast, dmg: b.atk * 0.7, foe: 1, src: b, col: f.bcol(b), st: 'chain', drag: 1 }); yield i ? 0.55 : 0.75; f.ev(r, 'esw', b.id); yield 0.18; } f.Zc(r, b, b.x, b.y, b.r + 74, 0.75); yield 1.15; },
  // parede que varre a arena com uma passagem que anda
  *surge(r, b, n, f) { b.lock = true; yield 0.2; for (let q = 0; q < n; q++) { const v = Math.random() < 0.5, back = Math.random() < 0.5, S = v ? W : H, Q = v ? H : W, m = v ? 8 : 10, w = S / m; let g = rnd(0.2, 0.8) * Q; const d = rnd(-1, 1) * 34; for (let i = 0; i < m; i++) { const u = (back ? m - 1 - i : i) * w + w / 2, G = 74; g = clamp(g + d, 100, Q - 100); for (const [s, e] of [[0, g - G], [g + G, Q]]) if (e - s > 20) f.addZone(r, { k: 'l', x: v ? u : s, y: v ? s : u, a: v ? Math.PI / 2 : 0, len: e - s, w: w - 4, tel: 0.95 / b.fast, dmg: b.atk * 0.9, foe: 1, src: b, col: f.bcol(b), st: 'surge' }); yield 0.13; } yield 0.75; } yield 0.6; },
  // raízes perseguem: cada passo nasce onde você está
  *roots(r, b, n, f) { yield 0.3; const T = Array.from({ length: n }, (_, i) => { const p = f.bt(r, b), a = f.aim(b) + (i - (n - 1) / 2) * 0.5; return { p, x: b.x + cos(a) * 60, y: b.y + sin(a) * 60 }; }); for (let s = 0; s < 9; s++) { for (const z of T) { const a = atan(z.p.y - z.y, z.p.x - z.x), d = min(66, hyp(z.p.x - z.x, z.p.y - z.y)); z.x += cos(a) * d + rnd(-8, 8); z.y += sin(a) * d + rnd(-8, 8); f.Zc(r, b, z.x, z.y, 33, 0.72, { st: 'root', dmg: b.atk * 0.85 }); } yield 0.2; } yield 0.9; },
  // luas em espiral, metade para cada lado
  *orbit(r, b, n, f) { b.lock = true; yield 0.45; for (let q = 0; q < 2 + (b.ph > 1); q++) { const o = rnd(0, TAU), s = q % 2 ? -1 : 1; for (let i = 0; i < n; i++) f.bshot(r, b, o + i * TAU / n, 150, { spin: 0.85 * s, st: 'moonlet', r: 8, life: 5 }); f.ev(r, 'esw', b.id); yield 0.8; } yield 0.6; },
  // some por uma porta e atravessa a arena saindo de outra
  *doors(r, b, n, f) { for (let i = 0; i < n; i++) { b.tg = f.bt(r, b); const t = b.tg, a = rnd(0, TAU), d = 250, x = clamp(t.x + cos(a) * d, 70, W - 70), y = clamp(t.y + sin(a) * d, 90, H - 70), k = atan(t.y - y, t.x - x), L = min(560, hyp(t.x - x, t.y - y) + 190), T = i ? 0.62 : 0.85; say(f, r, 'gate', r1(b.x), r1(b.y)); say(f, r, 'gate', r1(x), r1(y)); b.x = x; b.y = y; b.lock = false; f.face(b, t); b.lock = true; f.addZone(r, { k: 'l', x, y, a: k, len: L, w: b.r * 1.7, tel: T / b.fast, dmg: b.atk, foe: 1, src: b, col: f.bcol(b), st: 'lance' }); yield T; f.ev(r, 'esw', b.id); const v = L / 0.24; b.mv = dt => { b.x += cos(k) * v * dt; b.y += sin(k) * v * dt; }; yield 0.24; b.mv = null; if (b.ph > 1) for (let q = 0; q < 6; q++) f.bshot(r, b, k + q * TAU / 6, 140); yield 0.2; } yield 0.6; }
};
export const inRing = (z, d, rad) => d < z.r + rad * 0.6 && d > z.r - z.w - rad * 0.2;

// ---------- habilidades novas ----------
export function cast5(r, p, s, f) {
  const { dm, hit, rg, e, a } = s;
  if (s.k === 'covas') { const z = f.Aim.spot(r, p, 150 * rg, hit * 4, { reach: 320, tel: 0.3 }) || e; f.addZone(r, { k: 'pit', x: z.x, y: z.y, r: 150 * rg, tel: 0.25, dur: 3, dmg: dm, own: p.id, col: '#8af0b8', st: 'hands' }); }
  else if (s.k === 'correntes') { const z = f.Aim.spot(r, p, 250, hit, { reach: 300, tel: 0.3 }) || e, x = clamp((z.x + p.x) / 2, 80, W - 80), y = clamp((z.y + p.y) / 2, 100, H - 80), o = f.Aim.live(r)[0], q0 = o ? atan(z.y - y, z.x - x) : 0; for (let i = 0; i < 4; i++) f.addZone(r, { k: 'l', x, y, a: q0 + i * TAU / 4, len: 330, w: 56, tel: 0.14, dmg: dm, own: p.id, col: '#6fdcff', st: 'anchor' }); f.addZone(r, { k: 'drag', x, y, r: 340, tel: 0.3, dur: 0.45, own: p.id, col: '#6fdcff', st: 'drag' }); f.addZone(r, { k: 'c', x, y, r: 135 * rg, tel: 0.85, dmg: dm * 3, own: p.id, col: '#6fdcff', st: 'anchorhit' }); }
  else if (s.k === 'ruinas') { f.addZone(r, { k: 'c', x: p.x, y: p.y, r: 900, tel: 0.35, dmg: dm, own: p.id, col: '#ff5a3a', st: 'skybreak' }); f.addZone(r, { k: 'swords', x: p.x, y: p.y, n: 12, dur: 1.9, dmg: dm, est: hit, own: p.id, st: 'sky', R: 84 }); }
  else if (s.k === 'floresta') { f.addZone(r, { k: 'pool', x: p.x, y: p.y, r: 190 * rg, tel: 0.3, dur: 6, dps: dm * 2.5, heal: 0.035, own: p.id, col: '#8dffb0', st: 'forest', grow: 1 }); f.addZone(r, { k: 'c', x: p.x, y: p.y, r: 190 * rg, tel: 0.3, dmg: dm * 2, own: p.id, col: '#8dffb0', st: 'bloom', fz: 0.7 }); }
  else if (s.k === 'primluz') { const q = f.Aim.ray(r, p, 1100, 190 * rg, hit, { tel: 0.8, back: 420 }), g = q ? q.a : a; f.addZone(r, { k: 'l', x: p.x - cos(g) * 420, y: p.y - sin(g) * 420, a: g, len: 1400, w: 190 * rg, tel: 0.8, dmg: dm, own: p.id, col: '#fff0b0', st: 'dawn' }); p.ifr = max(p.ifr, 1); }
  else return false; return true;
}
// Vala, corrente: zonas que seguram os comuns no lugar.
export function stepNew(r, z, dt, f) {
  if (z.k === 'pit') { if (z.t > z.tel && z.t < z.tel + z.dur) { z.tick = (z.tick || 0) - dt; const go = z.tick <= 0; if (go) z.tick = 0.33; const p = r.players.find(q => q.id === z.own); for (const e of [...r.en]) if (!e.dead && e.born <= 0 && hyp(e.x - z.x, e.y - z.y) < z.r + e.r * 0.5) { if (!e.boss) { if (e.st === 1 || e.st === 4) { f.hush(r, e); f.rest(e, 0.6); } e.pin = 0.2; e.z = 0; const d = hyp(z.x - e.x, z.y - e.y); if (d > 26) { e.x += (z.x - e.x) / d * 26 * dt; e.y += (z.y - e.y) / d * 26 * dt; } } if (go) f.hitEnemy(r, e, z.dmg, { p, nocrit: e.boss ? 0 : 1 }); } } return true; }
  if (z.k === 'drag') { if (z.t > z.tel && z.t < z.tel + z.dur) for (const e of r.en) if (!e.boss && !e.thing && !e.dead) { const d = hyp(z.x - e.x, z.y - e.y); if (d < z.r + 40 && d > 20) { if (e.st === 1) { f.hush(r, e); f.rest(e, 0.8); } e.pin = 0.5; const v = min(d, 760 * dt); e.x += (z.x - e.x) / d * v; e.y += (z.y - e.y) / d * v; } } return true; }
  return false;
}

// ---------- Forma de Imperador e Coroas ----------
export const formTime = n => 7 + (n > 1 ? 2 : 0);
export function moons(r, p, a, combo, f) { const n = combo === 3 ? 3 : 1; for (let i = 0; i < n; i++) f.shoot(r, p.x, p.y - 10, a + (i - (n - 1) / 2) * 0.34, 430, { r: 24, life: 0.95, dmg: f.pAtk(r, p) * 0.8, own: p.id, col: '#ffd86a', st: 'moon', pier: p.st.form > 2 ? 1 : 0 }); }
// Cada quadro da Forma: cura e, no último, o céu caindo.
export function reign(r, p, dt, f) {
  if (!p.reign) return; if (p.ultT > 0) { if (p.st.form > 3) f.heal(r, p, p.max * 0.022 * dt, true); return; }
  p.reign = 0; f.ev(r, 'reign', p.id, 0); if (p.st.form > 5 && r.state === 'fight') { const L = f.Aim.marks(r, p, 7, f.pAtk(r, p) * 5, 900); L.forEach((e, i) => f.addZone(r, { k: 'c', x: e.x + (i % 2 ? 14 : -14) * (i > 1), y: e.y, r: 96, tel: 0.35 + i * 0.13, dmg: f.pAtk(r, p) * 5, own: p.id, col: '#ffd86a', st: 'skyfall' })); }
}
export function onDodge(r, p, f) {
  if (p.reign && p.st.form > 4) { const z = f.Aim.spot(r, p, 90, f.pAtk(r, p) * 4, { reach: 330, tel: 0.35 }); if (z) f.addZone(r, { k: 'c', x: z.x, y: z.y, r: 90, tel: 0.35, dmg: f.pAtk(r, p) * 4, own: p.id, col: '#ffd86a', st: 'skyfall' }); }
  if (p.st.crown === 'lamina') f.addZone(r, { k: 'l', x: p.x, y: p.y, a: atan(p.dy, p.dx), len: 150, w: 74, tel: 0.09, dmg: f.pAtk(r, p) * 1.7, own: p.id, col: '#5fe0ff', st: 'dodgecut' });
}
// A Coroa da Ruína pesa mais quando você está machucado; a da Lâmina, logo depois da esquiva perfeita.
export const crownK = p => p.st.crown === 'ruina' ? 1 + 0.6 * (1 - clamp(p.hp / p.max, 0, 1)) : p.st.crown === 'lamina' && p.dbl > 0 ? 2 : 1;
export function crownHit(r, p, a, combo, range, f) { if (p.st.crown === 'ruina' && combo === 3) f.addZone(r, { k: 'c', x: clamp(p.x + cos(a) * min(range, 90), 20, W - 20), y: clamp(p.y + sin(a) * min(range, 90), 30, H - 20), r: 84, tel: 0.1, dmg: f.pAtk(r, p) * 1.25, own: p.id, col: '#ff6a3a', st: 'crackhit' }); }
export function crownKill(r, e, p, f) { if (p?.st.crown !== 'sombras' || e.boss || e.thing || Math.random() > 0.4) return; if (r.sh.filter(s => s.own === p.id && s.gift).length > 2) return; f.addShadow(r, p, { b: e.key, atk: f.pAtk(r, p) * 0.5, hp: p.max * 0.9, role: ['shoot', 'cast'].includes(e.ai) ? 'ranged' : 'melee' }, 6 + (e.id % 2), { x: e.x, y: e.y, mob: 1, life: 9, gift: 1 }); f.ev(r, 'fx', 'rise', r1(e.x), r1(e.y)); }

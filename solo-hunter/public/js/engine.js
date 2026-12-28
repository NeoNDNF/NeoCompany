// Motor de combate. Não conhece tela nem rede: roda no celular (solo) e no servidor (co-op).
// Tudo que precisa ser mostrado sai em run.ev como [tipo, ...dados].
import * as D from './data.js';
import { clamp, rnd, pick, makeItem } from './rules.js';
import * as Aim from './aim.js';
import { unleash, cdOf, GAP } from './legion.js';
import * as Z from './ruin.js';
import * as LV from './living.js';
import * as Q from './quest.js';
import * as NF from './neofight.js';

export const W = 720, H = 960, PR = 12;
const TAU = Math.PI * 2, { MOBS, BOSSES, CLASSES, SKILLS, curve } = D;
const hyp = Math.hypot, atan = Math.atan2, r1 = v => Math.round(v * 10) / 10;
const angd = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const MOVE = { dashT: 0.2, dashV: 560, dodgeCd: 2.4 };

const ev = (r, ...a) => { if (r.ev.length < 400) r.ev.push(a); };
const alive = r => r.players.filter(p => !p.down && !p.gone);

// ---------- criação ----------
const chOf = s => (SKILLS[s.k].ch || 1) + (s.ev?.ch || 0); // cargas de cada habilidade
const cdFull = (p, i) => { const s = p.st.skills[i]; return SKILLS[s.k].cd * (s.ev?.cd || 1) * (1 - p.st.cdr) * Math.pow(0.86, p.bl.foco || 0); };
// Adianta a recarga de uma habilidade em t segundos. Com cargas, cds só guarda quanto falta quando não sobrou nenhuma.
export function cool(p, i, t) {
  const s = p.st.skills[i]; if (!s) return; const n = chOf(s);
  if (n < 2) { if (p.cds[i] > 0) p.cds[i] = Math.max(0, p.cds[i] - t); return; }
  if (p.lk?.[i] > 0) p.lk[i] -= t; if (p.stk[i] < n && (p.rc[i] -= t) <= 0) { p.stk[i]++; p.rc[i] = p.stk[i] < n ? p.rc[i] + cdFull(p, i) : 0; }
  p.cds[i] = p.stk[i] > 0 ? Math.max(0, p.lk?.[i] || 0) : Math.max(0, p.rc[i]);
}
export function makePlayer(id, name, look, st, slot = 0) {
  return {
    id, name, look, st, slot, x: W / 2 + (slot % 2 ? 34 : -34) * (slot ? 1 : 0), y: H * 0.72 + (slot > 1 ? 30 : 0), mx: 0, my: 0, face: -Math.PI / 2, fl: 1,
    hp: st.hp, max: st.hp, shield: 0, shT: 0, ifr: 0, dashT: 0, dx: 0, dy: 0, dodge: st.dodge, dodgeCd: 0, perf: 0, focus: 0,
    atkCd: 0, ct: null, kCash: 1, kExp: 1, combo: 0, comboT: 0, hits: 0, cds: [0, 0, 0], cdm: [1, 1, 1], stk: st.skills.map(s => s ? chOf(s) : 1), rc: [0, 0, 0], fren: 0, frenD: 1, ult: 0, ultT: 0, bl: { ...st.bl }, down: false, rev: 0, gone: false, orb: 0, offQ: null, guard: 0, guardD: 0, storm: 0, stormT: 0, stormD: 0, hurts: 0, pullX: 0, pullY: 0,
    loot: { cash: 0, exp: 0, ess: 0, gems: 0, items: [], kills: {}, perfect: 0, skills: 0, bosses: [], floors: 0, revives: 0, pots: 1 }, dmg: 0
  };
}

// Duelo: só o boss, sem saque de cash, EXP ou itens (Prova de Rank, senhores das regiões, Guardião, primeira vida e boss da semana).
const duel = r => r.mode === 'exam' || r.mode === 'week' || r.mode === 'lord' || r.mode === 'queda';
const port = r => r.mode === 'portal' || r.mode === 'fuse' || r.mode === 'neo' && r.neo.pl !== 'abismo'; // fuse: portal fundido, da quarta vida em diante
const land = r => r.mode === 'portal' && r.tier >= D.OUT; // expedição numa região do Outro Lado
export function createRun(o) {
  const n = o.players.length, bio = o.mode === 'castle' ? D.CASTLES[o.castle].biome : o.mode === 'abyss' ? 8 : o.mode === 'exam' ? 5 : o.mode === 'week' ? o.bio ?? 3 : o.mode === 'lord' ? o.boss === 'guardiao' ? D.LIMIAR : Math.floor(BOSSES[o.boss].t) : o.mode === 'queda' ? D.LAST : o.tier;
  const r = {
    mode: o.mode, tier: o.tier || 0, castle: o.castle || null, mod: o.mod || null, night: o.night || 0, co: !!o.co, n, biome: bio,
    players: o.players, en: [], sh: [], shots: [], zones: [], orbs: [], ob: [], ev: [], t: 0, ts: 1, slow: 0, id: 1, wave: 0, waves: 5, floor: o.floor || 0,
    state: 'ready', stT: 1.8, queue: [], pulse: 0, boss: null, bossKey: null, offers: {}, ease: o.ease || 1, lag: o.co ? 0.13 : 0, picks: 0
  };
  if (r.mode === 'neo') NF.init(r, NF.askFor(o)); else if (duel(r)) { r.tier = o.mode === 'week' ? D.WEEK_TIER : o.mode === 'lord' ? BOSSES[o.boss].t : o.tier; r.waves = 0; r.foe = o.mode === 'exam' ? 'examinador' : o.boss; }
  if (land(r) || r.mode === 'fuse') r.waves = 3; if (!r.neo) { const q = Q.want({ ...o, mode: r.mode, tier: r.tier }); if (q.kind) Q.init(r, q); } if (r.mode === 'queda') { r.tier = D.LAST; r.waves = 1; } if (Z.ruled(r) && !r.kind) { r.wx = Z.world(); r.fld = []; }
  if (o.mode === 'castle') r.waves = D.CASTLES[o.castle].floors;
  if (o.mode === 'abyss') r.waves = 999;
  for (let i = 0; i < 40 && r.ob.length < 7; i++) {
    const x = rnd(70, W - 70), y = rnd(90, H - 90), rad = rnd(17, 25);
    if (hyp(x - W / 2, y - H * 0.72) < 120 || hyp(x - W / 2, y - H * 0.35) < 110 || r.ob.some(b => hyp(b.x - x, b.y - y) < 150)) continue;
    r.ob.push({ x: Math.round(x), y: Math.round(y), r: Math.round(rad), v: Math.floor(Math.random() * 3) });
  }
  for (const p of r.players) {
    if (p.st.boon) giveBoon(r, p, pick(Object.keys(D.BOONS).filter(k => D.BOONS[k].r === 1)));
    p.st.team.forEach((s, i) => addShadow(r, p, s, i));
  }
  planWave(r);
  return r;
}

// Lugar de cada sombra ao lado do dono: em duas alas, sem cobrir o caçador.
const FORM = [[-58, 6], [58, 6], [-44, 52], [44, 52], [-104, 32], [104, 32], [-86, 74], [86, 74]];
function addShadow(r, p, s, i, extra = {}) {
  const z = { id: r.id++, own: p.id, b: s.b, star: s.star || 0, i, x: p.x + FORM[i % 8][0], y: p.y + FORM[i % 8][1], fl: 1, hp: s.hp, max: s.hp, atk: s.atk, role: s.role, q: s.q || 0, kd: rnd(3, 5) + i * 1.6, cd: rnd(0.3, 1), st: 0, t: 0, down: 0, tg: null, ...extra };
  r.sh.push(z); return z;
}

// tier efetivo de cada momento da partida
function tierNow(r) {
  if (r.neo) return 100 + NF.levelOf(r);
  if (r.mode === 'castle') { const c = D.CASTLES[r.castle]; return c.t0 + (c.t1 - c.t0) * (r.floor - 1) / (c.floors - 1); }
  if (r.mode === 'abyss') return r.floor * 0.2;
  if (r.kind) return r.tier + 0.22 * (r.wave - 1) / r.waves;
  return r.tier + (port(r) ? (r.wave - 1) * (land(r) ? 0.12 : 0.07) : 0) + (r.night ? 0.85 : 0);
}
export const tierAt = tierNow;

function planWave(r) {
  r.wave++;
  if (r.mode === 'castle' || r.mode === 'abyss') r.floor = r.wave === 1 ? Math.max(1, r.floor) : r.floor + 1;
  const t = tierNow(r), w = r.wave;
  r.T = t; r.queue = []; r.bossKey = null; r.obj = null; r.duo = null;
  r.lm = lootMul(r); if (r.kind) { Q.plan(r, F); return; } if (r.neo) { NF.plan(r, F); return; }
  let roster, n, boss = null;
  if (r.mode === 'portal') {
    roster = D.PORTAL_MOBS[r.tier]; n = land(r) ? 9 + 2 * w : 4 + w + Math.min(2, r.tier);
    if (w > r.waves) boss = pick(D.PORTAL_BOSS[r.tier]);
  } else if (r.mode === 'fuse') { // três regiões ao mesmo tempo; no fim, dois bosses de lugares diferentes
    const z = D.FUSE[D.fuseOf(r.tier)]; roster = z.of.flatMap(q => D.PORTAL_MOBS[q].slice(0, 5)); n = 12 + 3 * w;
    if (w > r.waves) { const B = D.FUSE_BOSS[D.fuseOf(r.tier)], a = r.tier % 3, b = (a + 1 + Math.floor(Math.random() * 2)) % 3; boss = pick(B[a]); r.duo = pick(B[b]); }
  } else if (r.mode === 'queda') { roster = ['cinzaviva', 'carbon', 'coroafome']; n = 14; if (w > 1) boss = 'ruina';
  } else if (r.mode === 'castle') {
    const c = D.CASTLES[r.castle]; roster = c.mobs; n = 5 + Math.min(4, Math.floor(r.floor / 8));
    if (r.floor === c.floors) boss = c.boss; else if (r.floor % 10 === 0) boss = c.mids[(r.floor / 10 - 1) % c.mids.length];
  } else if (r.mode === 'abyss') {
    const k = Math.floor(rnd(Math.max(0, Math.min(t - 2, 7)), Math.min(8.99, t + 1))); roster = D.PORTAL_MOBS[k]; n = 6 + Math.min(4, Math.floor(w / 3));
    if (r.floor % 5 === 0) boss = pick(D.PORTAL_BOSS[clamp(Math.floor(t), 0, 8)]);
  } else boss = r.foe;
  if (r.wx) r.obj = Z.setWave(r, boss, F); if (boss) { r.bossKey = boss; r.total = 0; return; }
  if (land(r) && !r.wx) { const [x, y] = markSpot(r); r.obj = { k: r.tier - D.OUT, x, y, r: 78, p: 0, gx: x, gy: y }; }
  fill(r, roster, n);
}
// Monta uma onda com o elenco do lugar, em duas ou três levas.
function fill(r, roster, n) {
  const w = r.neo && !r.kind ? 1 + r.floor : r.wave, coop = 1 + 0.35 * (r.n - 1); if (r.mod === 'enxame') n *= 1.6;
  n = Math.round(n * coop);
  const open = port(r) && !land(r) ? Math.min(roster.length, 1 + Math.ceil(w * 0.75)) : roster.length, list = [];
  while (n > 0) {
    let k = roster[Math.floor(Math.random() * open)];
    if (MOBS[k].hp >= 2 && (n < 2 || list.filter(q => MOBS[q].hp >= 2).length >= 1 + Math.floor(w / 3))) k = roster[0];
    if (MOBS[k].ai === 'cura' && list.filter(q => MOBS[q].ai === 'cura').length >= Math.ceil(w / 2)) k = roster[0];
    list.push(k); n -= MOBS[k].hp >= 2 ? 2 : 1;
  }
  const pulses = list.length > 7 ? 3 : 2, per = Math.ceil(list.length / pulses);
  for (let i = 0; i < list.length; i += per) r.queue.push(list.slice(i, i + per));
  if (r.mod === 'elite' || (r.neo ? !r.kind || w > 1 : r.night ? w > 1 || land(r) : land(r) ? w > 1 : r.mode === 'fuse' ? 1 : r.mode === 'queda' ? 0 : r.mode === 'portal' ? w === 3 || w === 5 : r.floor % 3 === 0)) r.queue[r.queue.length - 1][0] = '*' + r.queue[r.queue.length - 1][0];
  r.total = list.reduce((s, k) => s + MOBS[k].hp, 0);
}

// ---------- marcos das regiões ----------
function markSpot(r) {
  for (let i = 0; i < 40; i++) { const x = rnd(130, W - 130), y = rnd(170, H - 150), c = r.obj || r.players[0]; if (hyp(x - c.x, y - c.y) > 210 && !r.ob.some(b => hyp(b.x - x, b.y - y) < b.r + 40)) return [Math.round(x), Math.round(y)]; }
  return [W / 2, H * 0.4];
}
// Avança com gente dentro do círculo, mais devagar se houver inimigo junto, e escorre quando fica vazio.
function stepMark(r, dt) {
  const o = r.obj, t = r.T, inn = alive(r).filter(p => hyp(p.x - o.x, p.y - o.y) < o.r), foe = r.en.some(e => !e.dead && e.born <= 0 && hyp(e.x - o.x, e.y - o.y) < o.r + e.r * 0.5);
  o.hot = foe ? 1 : 0; if (inn.length) o.p = Math.min(1, o.p + dt / 7.5 * (foe ? 0.45 : 1) * (1 + 0.35 * (inn.length - 1))); else o.p = Math.max(0, o.p - dt / 40);
  if (o.k === 3 && inn.length) { const dx = o.gx - o.x, dy = o.gy - o.y, d = hyp(dx, dy); if (d < 6) [o.gx, o.gy] = markSpot(r); else { o.x += dx / d * 30 * dt; o.y += dy / d * 30 * dt; } }
  if (o.k === 4 && !o.fled && o.p >= 0.5) { o.fled = 1; ev(r, 'fx', 'blink', r1(o.x), r1(o.y)); [o.x, o.y] = markSpot(r); ev(r, 'fx', 'blink', r1(o.x), r1(o.y)); }
  if (o.p >= 1) markDone(r, o);
}
function markDone(r, o) {
  const t = r.T, ps = r.players.filter(p => !p.gone), C = curve(D.RUN_CASH, t) * lootMul(r) / r.waves, X = curve(D.RUN_EXP, t) * lootMul(r) / r.waves, E = 14 * Math.pow(t + 1, 1.4) * lootMul(r) / r.waves;
  for (const p of ps) { p.loot.cash += C * (o.k === 1 ? 0.42 : 0.22) * p.st.cash * (1 + 0.3 * (p.bl.ganancia || 0)) * p.kCash; p.loot.exp += X * 0.25 * p.st.exp * (1 + 0.2 * (p.bl.saber || 0)) * p.kExp; p.loot.ess += E * 0.18; if (!p.down) heal(r, p, p.max * 0.12, true); }
  ev(r, 'mark', o.k, r1(o.x), r1(o.y)); ev(r, 'shake', 8); r.queue = []; if (r.back) r.back = []; for (const e of [...r.en]) if (!e.dead) { e.born = 0; e.mark = 1; kill(r, e, null); } r.en = []; r.obj = null; r.shots = []; r.zones = []; ev(r, 'clr');
  if (o.k === 0) for (const p of ps) if (!p.down) for (const q of [-1, 1]) { const z = addShadow(r, p, { b: q < 0 ? 'escudeiro' : 'perdido', atk: p.st.atk * 0.5 / p.st.shadow, hp: p.max * 1.4, role: 'melee' }, 7 + q, { x: o.x + q * 30, y: o.y, mob: 1, life: 45 }); ev(r, 'fx', 'rise', r1(z.x), r1(z.y)); }
  if (o.k === 2) for (const p of ps) if (!p.down) { p.shield = Math.max(p.shield, p.max * 0.25); p.shT = 40; }
  endWave(r);
}

// Pesadelo: de tempos em tempos o chão abre os olhos. Um embaixo de alguém, os outros em volta, com folga para sair.
function stepNight(r, dt) {
  if ((r.eyeT = (r.eyeT ?? 4.5) - dt) > 0) return; const ps = alive(r); if (!ps.length) return; r.eyeT = r.boss ? 8.5 : 7;
  const t = pick(ps), o = rnd(0, TAU), n = 3 + (r.wave > 2) + (r.n > 2), dmg = curve(D.MOB_ATK, r.T) * r.ease * (1 + 0.08 * (r.n - 1));
  for (let i = 0; i < n; i++) { const a = o + i * TAU / (n - 1), d = i ? rnd(128, 185) : 0, x = t.x + Math.cos(a) * d, y = t.y + Math.sin(a) * d; if (i && (x < 40 || x > W - 40 || y < 60 || y > H - 40)) continue; addZone(r, { k: 'c', x: clamp(x, 10, W - 10), y: clamp(y, 20, H - 10), r: i ? 50 : 58, tel: 1.45 + i * 0.12, dmg, foe: 1, col: '#ff2f5a', st: 'eye' }); }
}

function spot(r, far = 150) {
  const ps = alive(r), c = ps.length ? pick(ps) : r.players[0];
  for (let i = 0; i < 30; i++) {
    const a = rnd(0, TAU), d = rnd(far, far + 130), x = clamp(c.x + Math.cos(a) * d, 40, W - 40), y = clamp(c.y + Math.sin(a) * d, 50, H - 40);
    if (ps.every(p => hyp(p.x - x, p.y - y) > far * 0.8) && !r.ob.some(b => hyp(b.x - x, b.y - y) < b.r + 26)) return [x, y];
  }
  return [rnd(60, W - 60), rnd(60, H - 60)];
}

function spawn(r, key, o = {}) {
  let elite = null;
  if (key[0] === '*') { key = key.slice(1); elite = pick(['veloz', 'blindado', 'explosivo']); }
  const m = MOBS[key], t = r.T, [x, y] = o.x != null ? [o.x, o.y] : spot(r), coHp = 1 + 0.75 * (r.n - 1), coAt = 1 + 0.08 * (r.n - 1);
  let hp = curve(D.MOB_HP, t) * m.hp * coHp * (0.5 + r.ease / 2), atk = curve(D.MOB_ATK, t) * m.atk * coAt * r.ease, spd = m.spd * rnd(0.92, 1.08), fast = 1;
  if (r.mode === 'fuse') { hp *= D.FUSE_HARD[0]; atk *= D.FUSE_HARD[1]; } else if (r.mode === 'portal' && t >= D.RUI && t < 100) hp *= D.FAR_HP;
  if (r.risk) atk *= 1 + 0.15 * r.risk; if (r.mod === 'colossal') hp *= 2; if (r.mod === 'enxame') { hp *= 0.75; atk *= 0.85; } if (r.mod === 'furioso') { spd *= 1.25; fast = 1.25; }
  if (elite) { hp *= 3; atk *= 1.25; if (elite === 'veloz') { spd *= 1.4; fast *= 1.25; } if (elite === 'blindado') hp *= 1.5; }
  const e = { id: r.id++, key, m, x, y, r: m.r * (elite ? 1.3 : 1) * (r.mod === 'colossal' ? 1.2 : 1), sc: (elite ? 1.3 : 1) * (r.mod === 'colossal' ? 1.2 : 1), hp, max: hp, atk, spd, fast, ai: m.ai, elite, st: 0, t: 0, cd: rnd(0.4, 1.4), born: 0.8, fl: 1, kx: 0, ky: 0, fz: 0, burn: 0, burnD: 0, hit: 0, tg: null, tgT: 0, wob: rnd(0, 9), add: !!o.add };
  if (m.ai === 'mimic') { e.st = 5; e.t = 0; }
  r.en.push(e); ev(r, 'sp', r1(x), r1(y), elite ? 1 : 0); return e;
}

function spawnBoss(r, key, two = 0) {
  const b = BOSSES[key], t = r.T, co = 1 + 0.8 * (r.n - 1), solo = r.neo ? NF.bossK(r) : r.mode === 'exam' ? 0.85 : r.kind ? (t >= D.RUI && t < 100 ? D.FAR_HP : 1) * (r.kind === 'caca' ? 1.5 : r.duo ? 0.5 : r.kind === 'coliseu' ? 1.1 : r.kind === 'colosso' ? 0.85 : 1) : r.duo ? 0.62 * D.FUSE_HARD[0] : r.mode === 'lord' && t >= D.RUI ? key === 'origem' ? 1.8 : key === 'numeroum' ? 2 : t >= D.ULT ? 3 : 2.4 : r.mode === 'portal' && t >= D.RUI ? D.FAR_HP : r.mode === 'week' ? 1.15 / b.hp : r.mode === 'castle' && key !== D.CASTLES[r.castle].boss ? 0.75 : 1;
  const hp = curve(D.MOB_HP, t) * 19 * b.hp * co * solo * (0.5 + r.ease / 2) * (r.mod === 'colossal' ? 1.5 : 1);
  const e = { id: r.id++, key, m: b, boss: true, x: W / 2 + (r.duo ? two ? 120 : -120 : 0), y: H * 0.33, r: b.r, sc: 1, hp, max: hp, atk: curve(D.MOB_ATK, t) * 1.55 * (r.mode === 'fuse' ? D.FUSE_HARD[1] : 1) * r.ease * (1 + 0.08 * (r.n - 1)), spd: b.spd, fast: r.mod === 'furioso' ? 1.25 : 1, ai: 'boss', st: 0, t: 0, cd: 0, born: 1.6, fl: 1, kx: 0, ky: 0, fz: 0, burn: 0, burnD: 0, hit: 0, wob: 0, wait: 0.6, mv: null, ph: 1, tg: null };
  if (r.kind) { e.hp = Math.round(e.max * Q.startHp(r)); if (r.kind === 'colosso') { e.y = 150; e.spd = 0; e.giant = 1; } if (r.risk) e.atk *= 1 + 0.15 * r.risk; } e.co = brain(r, e); r.en.push(e); if (r.mode === 'queda') { e.hp = e.max = 1e15; e.atk *= 0.55; r.fallT = 46; } if (two) { r.boss2 = e; e.wait = 1.8; return e; } r.boss = e; r.boss2 = null; ev(r, 'boss', key); if (b.say?.[0]) ev(r, 'say', key, 0); if (r.duo) spawnBoss(r, r.duo, 1); return e;
}

// ---------- movimento do jogador (também usado na previsão local do co-op) ----------
export function movePlayer(r, p, dt) {
  if (p.down) return;
  let vx, vy;
  if (p.dashT > 0) { p.dashT -= dt; vx = p.dx * MOVE.dashV; vy = p.dy * MOVE.dashV; }
  else {
    const m = hyp(p.mx, p.my), s = p.st.spd * (p.fren > 0 ? 1.15 : 1); vx = p.mx * s; vy = p.my * s;
    if (m > 0.15) { p.face = atan(p.my, p.mx); if (Math.abs(p.mx) > 0.2) p.fl = p.mx < 0 ? -1 : 1; }
  }
  if (!(r.still > 0)) for (const z of r.zones) if (z.k === 'pull' && z.t < z.dur) { const dx = z.x - p.x, dy = z.y - p.y, d = hyp(dx, dy) || 1; if (d > 30 && p.dashT <= 0) { vx += dx / d * 62; vy += dy / d * 62; } }
  if (r.wx) [vx, vy] = Z.drift(r, p, vx, vy); if (r.kind) [vx, vy] = Q.drift(r, p, vx, vy);
  p.x += vx * dt; p.y += vy * dt; bound(r, p, PR);
}
function bound(r, p, rad) {
  p.x = clamp(p.x, 22 + rad, W - 22 - rad); p.y = clamp(p.y, 34 + rad, H - 20 - rad);
  for (const b of r.ob) { const dx = p.x - b.x, dy = p.y - b.y, d = hyp(dx, dy) || 1, m = b.r + rad * 0.8; if (d < m) { p.x = b.x + dx / d * m; p.y = b.y + dy / d * m; } }
}
export function startDodge(r, p) {
  if (p.down || p.dodge < 1 || p.dashT > 0 && !p.slip) return false; // o deslize de Giro e Nova pode ser cortado por uma esquiva
  const m = hyp(p.mx, p.my), a = m > 0.2 ? atan(p.my, p.mx) : p.face;
  p.dodge--; p.dx = Math.cos(a); p.dy = Math.sin(a); p.slip = 0; p.dashT = MOVE.dashT; p.ifr = Math.max(p.ifr, 0.32 + (r.co ? 0.12 : 0)); p.perf = 0.3 + (r.co ? 0.12 : 0); p.perfOk = 1;
  if (p.bl.rastro) for (let i = 0; i < 4; i++) addZone(r, { k: 'pool', x: p.x + p.dx * i * 28, y: p.y + p.dy * i * 28, r: 24, tel: 0.05 * i, dur: 2.4, dps: p.st.atk * 0.55 * p.bl.rastro, own: p.id, col: '#ff8a3c', st: 'fire' });
  if (r.pulse != null && !p.mirror) Z.onDodge(r, p, F); ev(r, 'dodge', p.id, r1(p.x), r1(p.y), r1(a)); return true;
}

// ---------- dano ----------
const byId = (r, id) => r.players.find(p => p.id === id);
function pAtk(r, p) { return p.st.atk * (1 + 0.15 * (p.bl.furia || 0)) * (p.ultT > 0 ? 1.3 : 1) * (p.st.crown ? Z.crownK(p) : 1); }
export function hitEnemy(r, e, base, o = {}) {
  if (e.dead || e.born > 0 || r.wx?.fz > 0) return 0; if (e.shut) { if (!(e.shT > r.t)) { e.shT = r.t + 0.5; ev(r, 'fx', 'block', r1(e.x), r1(e.y)); } return 0; } if (e.ifr > 0) { ev(r, 'fx', 'miss', r1(e.x), r1(e.y - e.r * 1.6)); return 0; }
  const p = o.p, T = p && !o.melee && r.tag?.p === p ? r.tag : null, V = T?.v; let d = base * rnd(0.92, 1.08), crit = false;
  if (p) {
    const ch = p.st.crit + 8 * (p.bl.olho || 0) + (o.crit || 0) + (V?.crit || 0); if (V) d *= (e.boss ? V.boss || 1 : V.mob || 1) * (V.exe && e.hp < e.max * 0.35 ? 1 + V.exe : 1);
    if (!o.nocrit && (p.focus > 0 && o.melee || Math.random() * 100 < ch)) { crit = true; d *= 1 + (p.st.critd + 35 * (p.bl.letal || 0)) / 100; if (o.melee) p.focus = 0; }
    if (p.st.neo) d *= e.boss || e.elite ? p.st.bm : p.st.mm; if (p.bl.carrasco && e.hp < e.max * 0.35) d *= 1 + 0.45 * p.bl.carrasco;
    if (p.bl.gigante && (e.boss || e.elite)) d *= 1 + 0.25 * p.bl.gigante;
    if (o.melee && p.bl.chamas) { e.burn = 3; e.burnD = Math.max(e.burnD, pAtk(r, p) * 0.22 * p.bl.chamas); e.burnP = p.id; }
    if (o.melee && p.bl.gelo && !e.boss && Math.random() < 0.14 * p.bl.gelo) freeze(r, e, 1.2);
    if (p.st.live) d *= LV.gaze(p, e); p.dmg += d; if (r.still > 0 && r.stillBy === p.id) e.clk = (e.clk || 0) + d;
    if (!p.ultT) p.ult = Math.min(100, p.ult + (o.melee ? 0.9 : 0.35) * (e.boss ? 1.3 : 1) * (p.st.um || 1));
  }
  if (e.m.armor && !e.fz) d *= 1 - e.m.armor;
  if (e.stag > 0) d *= 1.35;
  d = Math.max(1, Math.round(d)); e.hp -= d; e.hit = 0.12;
  if (!e.boss && !e.thing && o.kn) { const k = o.kn * (e.elite === 'blindado' ? 0.1 : 1) / Math.sqrt(e.m.hp); e.kx += Math.cos(o.a) * k; e.ky += Math.sin(o.a) * k; }
  ev(r, 'dn', r1(e.x), r1(e.y - e.r * 1.6), d, o.kind || (crit ? 1 : 0), e.id);
  if (r.kind) e.hp = Math.max(e.hp, Q.low(r, e)); if (r.mode === 'queda' && e.boss) e.hp = e.max; // desta vez não tem como vencer
  if (p?.st.live && !o.quiet) LV.onHit(r, e, p, crit, F);
  if (V) { if (V.burn) { e.burn = 3; e.burnD = Math.max(e.burnD, pAtk(r, p) * V.burn); e.burnP = p.id; } if (V.ls && !(p.lsT > r.t)) { p.lsT = r.t + 0.12; heal(r, p, p.max * V.ls, true); } if (V.kill && e.hp <= 0) cool(p, T.i, V.kill); }
  if (e.hp <= 0) kill(r, e, p); return d;
}
// Golpe anunciado some junto com quem o preparava.
function hush(r, e) { for (const z of r.zones) if (z.src === e && z.t < z.tel + r.lag) { z.t = 1e3; ev(r, 'zx', z.id); } }
function freeze(r, e, t) { if (e.boss || e.thing) return; if (e.st === 1) { hush(r, e); rest(e, 0.8); e.z = 0; } e.fz = Math.max(e.fz, t); ev(r, 'fx', 'ice', r1(e.x), r1(e.y)); }

function kill(r, e, p) {
  e.dead = true; e.hp = 0; hush(r, e);
  ev(r, 'die', e.id, r1(e.x), r1(e.y), e.key, e.boss ? 2 : e.elite ? 1 : 0);
  if (r.wx) Z.fallen(r, e, F); if (r.kind) Q.fallen(r, e, F);
  if (r.neo) NF.fallen(r, e, F); const mult = r.neo ? 0 : lootMul(r), t = r.T, C = curve(D.RUN_CASH, t) * mult, X = curve(D.RUN_EXP, t) * mult * (r.mode === 'fuse' ? D.fuseK(r.tier) : 1), share = port(r) ? 1 : 0.15;
  let c = 0, x = 0, s = 0;
  const E = 14 * Math.pow(Math.max(0, t) + 1, 1.4) * mult;
  if (e.boss) { c = port(r) ? C * 0.45 : C * 0.3; if (duel(r)) c = 0; x = port(r) ? X * 0.4 : duel(r) ? 0 : X * 0.3; s = duel(r) ? 0 : E * (port(r) ? 0.6 : 0.4); if (r.duo) { c *= 0.5; x *= 0.5; s *= 0.5; } }
  else if (!e.add && !duel(r)) { const f = e.m.hp / (r.total || 1) * (e.elite ? 1.6 : 1); const w = land(r) ? 0.2 : r.mode === 'fuse' ? 1 / 3 : r.mode === 'portal' ? 0.2 : share; c = C * 0.55 * f * w; x = X * 0.6 * f * w; s = E * 0.4 * f * w; }
  const mid = r.kind && (!e.boss || r.wave <= r.waves); if (mid) c = x = s = 0; // nas missões a paga vem por etapa
  for (const q of r.players) if (!q.gone) {
    const L = q.loot, old = r.mode === 'castle' && r.floor <= (q.cas || 0) ? D.CASTLE_AGAIN : 1; L.cash += c * old * q.st.cash * (1 + 0.3 * (q.bl.ganancia || 0)) * q.kCash; L.exp += x * old * q.st.exp * (1 + 0.2 * (q.bl.saber || 0)) * q.kExp; L.ess += s; if (!e.thing) L.kills[e.key] = (L.kills[e.key] || 0) + 1;
    if (e.boss && !duel(r) && !mid) L.bosses.push(e.key); if (r.neo) { /* o saque daqui sai em neofight.js */ } else
    if (!duel(r) && !e.add && !(mid && e.boss && Math.random() < 0.6)) drop(r, q, e);
    if (!q.down) { const ls = q.st.ls + 0.025 * (q.bl.sangue || 0); if (ls && (!p || p === q || r.co)) heal(r, q, q.max * ls * (p === q ? 1 : 0.4), true); if (!q.ultT) q.ult = Math.min(100, q.ult + (e.boss ? 30 : p === q ? 4 : 2)); }
  }
  if (p?.st.live) LV.onKill(r, e, p, F); if (e.boss) return; if (p?.st.crown) Z.crownKill(r, e, p, F);
  if (e.elite === 'explosivo') addZone(r, { k: 'c', x: e.x, y: e.y, r: 72, tel: 0.9, dmg: e.atk * 1.4, foe: 1, col: '#ff5238', st: 'boom' });
  if (p?.bl.explosao) addZone(r, { k: 'c', x: e.x, y: e.y, r: 54, tel: 0.08, dmg: pAtk(r, p) * 0.8 * p.bl.explosao, own: p.id, col: '#ffb04a', st: 'boom' });
  if (p?.bl.eco && (p.eco || 0) < p.bl.eco && Math.random() < 0.35) {
    p.eco = (p.eco || 0) + 1; addShadow(r, p, { b: e.key, atk: pAtk(r, p) * 0.4, hp: p.max * 0.9, role: ['shoot', 'cast'].includes(e.ai) ? 'ranged' : 'melee' }, 6 + p.eco, { x: e.x, y: e.y, mob: 1 }); ev(r, 'fx', 'rise', r1(e.x), r1(e.y));
  }
  if (Math.random() < 0.09) { const o = { id: r.id++, x: r1(e.x), y: r1(e.y), t: 0 }; r.orbs.push(o); ev(r, 'orb', o); }
}
function lootMul(r) { return (r.kind ? Q.mulOf(r) : 1) * (r.mode === 'portal' ? D.LONG_PAY(r.tier) : 1) * (r.mod ? D.UNSTABLE[r.mod][2] : 1) * (r.night ? 1.25 : 1) * (1 + 0.12 * (r.n - 1)); }
function drop(r, q, e) {
  let k = null, aff = 0, star = 0; const luck = (r.mod ? 1.5 : 1) * (r.night ? 1.5 : 1) * (1 + 0.1 * (r.n - 1)), t = clamp(Math.floor(r.T + 0.05), 0, land(r) ? r.tier : D.TOP);
  if (e.boss && port(r)) {
    const l = D.PORTAL_DROPS[r.mode === 'fuse' ? Math.min(D.TOP, Math.floor(e.m.t)) : r.tier], x = Math.random() / luck;
    if (x < 0.1) k = l[0]; else if (x < 0.19) k = l[1]; else if (x < 0.26) k = l[2]; else if (x < 0.31) k = l[3]; else if (x < 0.62) k = tierItem(r.tier); aff = Math.random() < 0.3 ? 3 : 2;
  } else if (e.boss && r.mode === 'castle') {
    const c = D.CASTLES[r.castle], x = Math.random() / luck;
    if (e.key === c.boss) k = x < 0.45 ? pick(c.relics) : c.arm && x < 0.72 ? c.arm : c.wpn; else if (x < 0.3) k = pick(c.relics); else if (x < 0.42) k = c.arm && x < 0.36 ? c.arm : c.wpn; else if (x < 0.8) k = tierItem(t); aff = 2;
  } else if (e.boss) { if (Math.random() < 0.5) k = tierItem(t); aff = 2; }
  else if (e.elite) { if (Math.random() < 0.22 * luck) k = tierItem(t); aff = Math.random() < 0.4 ? 2 : 1; }
  else if (Math.random() < 0.012 * luck) { k = tierItem(t); aff = 1; }
  if (r.night && e.boss && r.mode === 'portal' && (q.owe || Math.random() < D.NIGHT_DROP * (1 + 0.1 * (r.n - 1)))) { const n = D.NIGHT[r.tier], s = Math.random() < D.NIGHT_GOLD ? 1 : 0; q.owe = 0; q.loot.items.push(makeItem(n, Math.random() < 0.3 ? 3 : 2, s)); ev(r, 'drop', q.id, n, r1(e.x), r1(e.y), s); }
  if (r.night && k && Math.random() < D.NIGHT_GOLD) star = 1;
  if (k) { if (D.ITEMS[k].t === 'r') aff = Math.min(aff, 1); const it = makeItem(k, aff, star); q.loot.items.push(it); ev(r, 'drop', q.id, k, r1(e.x), r1(e.y), star); }
}
function tierItem(t) { const l = [...D.SHOP_W, ...D.SHOP_A].filter(k => D.ITEMS[k].r === t); return l.length ? pick(l) : pick(D.PORTAL_DROPS[t].slice(0, 3)); }

function heal(r, p, v, quiet) { if (p.down || p.hp >= p.max) return; v = Math.round(Math.min(v, p.max - p.hp)); if (v < 1) return; p.hp += v; if (!quiet || v > p.max * 0.03) ev(r, 'dn', r1(p.x), r1(p.y - 30), v, 3, p.id); }

function hitPlayer(r, p, dmg, src) {
  if (p.down || p.gone || r.state === 'won') return false;
  if (p.guard > 0 && p.ifr <= 0.1) { counter(r, p, 1); return true; }
  if (p.ifr > 0) {
    if (p.perf > 0 && p.perfOk) { p.perfOk = 0; p.focus = 3; p.dbl = 3; p.ult = Math.min(100, p.ult + 12); p.dodge = Math.min(p.st.dodge + (p.bl.passo || 0), p.dodge + 0.6); p.loot.perfect++; if (!r.co) r.slow = 0.4; ev(r, 'perf', p.id, r1(p.x), r1(p.y)); }
    return false;
  }
  const K = curve(D.DEF_K, r.T); let d = dmg * rnd(0.93, 1.07) * K / (K + p.st.def) * p.st.taken * Math.pow(0.9, p.bl.pele || 0);
  if (p.bl.espinhos && src && !src.dead) hitEnemy(r, src, pAtk(r, p) * 1.5 * p.bl.espinhos, { p, kind: 0, nocrit: 1 });
  d = Math.max(1, Math.round(d));
  if (p.shield > 0) { const a = Math.min(p.shield, d); p.shield -= a; d -= a; if (d <= 0) { ev(r, 'fx', 'block', r1(p.x), r1(p.y)); p.ifr = 0.2; return true; } }
  if (p.st.live) LV.onHurt(r, p); p.hp -= d; p.hurts++; p.ifr = 0.45; ev(r, 'hurt', p.id, d, r1(p.x), r1(p.y));
  if (p.hp <= 0) {
    if (p.bl.fenix && !p.fenixed) { p.fenixed = 1; p.hp = Math.round(p.max * 0.5); p.ifr = 2; ev(r, 'fx', 'fenix', r1(p.x), r1(p.y)); addZone(r, { k: 'c', x: p.x, y: p.y, r: 130, tel: 0.05, dmg: pAtk(r, p) * 3, own: p.id, col: '#ffc24d', st: 'boom' }); }
    else if (r.mode !== 'week' && !p.sold && p.st.skills.some(s => s?.k === 'pacto')) { const s = p.st.skills.find(q => q?.k === 'pacto'); p.sold = 1; p.hp = Math.round(p.max * 0.5); p.ifr = 2.6; ev(r, 'fx', 'pacto', r1(p.x), r1(p.y)); addZone(r, { k: 'c', x: p.x, y: p.y, r: 200, tel: 0.6, dmg: pAtk(r, p) * SKILLS.pacto.m * 1.2 * (s.mul || D.skillMul(s.lv)), own: p.id, col: '#ffb84a', st: 'reap', exe: 1 }); }
    else { p.hp = 0; p.down = true; p.rev = 0; p.mx = p.my = 0; ev(r, 'down', p.id, r1(p.x), r1(p.y)); }
  }
  return true;
}
// Contra-ataque: com o golpe aparado sai inteiro; se ninguém bateu, sai mais fraco.
function counter(r, p, ok) {
  p.guard = 0; p.ifr = Math.max(p.ifr, ok ? 0.7 : 0); if (ok) { p.focus = 3; p.ult = Math.min(100, p.ult + 10); if (!r.co) r.slow = 0.25; }
  r.tag = p.guardK; addZone(r, { k: 'c', x: p.x, y: p.y, r: ok ? 165 : 110, tel: 0.05, dmg: p.guardD * (ok ? 1 : 0.5), own: p.id, col: '#ff8a5a', st: 'counter' }); r.tag = null; ev(r, 'fx', ok ? 'counter' : 'stomp', r1(p.x), r1(p.y));
}
function hitShadow(r, s, dmg) { if (s.down > 0) return; s.hp -= dmg * (s.life ? 0.3 : 0.55); if (s.hp <= 0) { s.down = s.mob ? 999 : 8; ev(r, 'fx', 'shade', r1(s.x), r1(s.y)); } }

// ---------- projéteis e zonas ----------
function shoot(r, x, y, a, sp, o) {
  if (r.shots.length > 220) return; const mk = r.tag && o.own === r.tag.p.id && !o.foe ? r.tag : null; if (mk?.c) o.col = mk.c;
  const s = { id: r.id++, x: r1(x), y: r1(y), vx: r1(Math.cos(a) * sp), vy: r1(Math.sin(a) * sp), r: o.r || 6, life: o.life || 4, foe: o.foe ? 1 : 0, dmg: o.dmg, col: o.col || '#ff5238', st: o.st || 'orb', home: o.home || 0, own: o.own, src: o.src, sh: o.sh || 0, pier: o.pier || 0, hits: null, kind: o.kind, tg: o.tg || 0, spin: o.spin || 0, mk };
  r.shots.push(s); ev(r, 'sh', s.id, s.x, s.y, s.vx, s.vy, s.r, s.life, s.foe, s.col, s.st, s.home, s.tg, s.spin); return s;
}
// Teleguiado: segue o alvo que recebeu; se ele cair, o mais perto.
export function homeOn(s, L) { let b = null, bd = 1e9; for (const e of L) { if (s.tg && e.id === s.tg) return e; const d = hyp(e.x - s.x, e.y - s.y); if (d < bd) { bd = d; b = e; } } return b; }
export function moveShot(s, dt, tx, ty) {
  if (s.home && tx != null) { const sp = hyp(s.vx, s.vy), a = atan(s.vy, s.vx), d = angd(atan(ty - s.y, tx - s.x), a), n = a + clamp(d, -s.home * dt, s.home * dt); s.vx = Math.cos(n) * sp; s.vy = Math.sin(n) * sp; }
  if (s.spin) { const c = Math.cos(s.spin * dt), k = Math.sin(s.spin * dt), v = s.vx; s.vx = v * c - s.vy * k; s.vy = v * k + s.vy * c; }
  s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
}
function addZone(r, z) {
  if (r.tag && z.own === r.tag.p.id && !z.foe && !z.sh) { z.mk = r.tag; if (r.tag.c && z.col) z.col = r.tag.c; }
  z = { id: r.id++, t: 0, tel: 0, dur: 0, a: 0, len: 0, w: 0, r: 0, va: 0, ...z, x: r1(z.x), y: r1(z.y) };
  r.zones.push(z);
  ev(r, 'z', { id: z.id, k: z.k, x: z.x, y: z.y, r: z.r, a: r1(z.a * 100) / 100, len: z.len, w: z.w, tel: z.tel, dur: z.dur, va: z.va, foe: z.foe || 0, col: z.col, st: z.st, f: z.f, v: z.v, gap: z.gap, src: z.srcId, ...(z.k === 'lv' ? { own: z.own, tg: z.tg } : z.st === 'lv:burp' || z.st === 'lv:ray' ? { own: z.own } : null) });
  return z;
}
const inLine = (px, py, z, rad) => { const c = Math.cos(z.a), s = Math.sin(z.a), dx = px - z.x, dy = py - z.y, u = dx * c + dy * s, v = -dx * s + dy * c; return u > -rad && u < z.len + rad && Math.abs(v) < z.w / 2 + rad * 0.7; };
export function inZone(z, x, y, rad) {
  if (z.k === 'l' || z.k === 'beam') return inLine(x, y, z, rad);
  if (z.k === 'cone') { const d = hyp(x - z.x, y - z.y); return d < z.r + rad && Math.abs(angd(atan(y - z.y, x - z.x), z.a)) < z.w / 2 + 0.1; }
  if (z.k === 'ring') return Z.inRing(z, hyp(x - z.x, y - z.y), rad);
  return hyp(x - z.x, y - z.y) < z.r + rad * 0.6;
}
export const TIDE = { v: 520, from: -300, len: 1180, w: 1300 };
export const zoneLife = z => z.k === 'tide' ? z.tel + (TIDE.len - TIDE.from) / TIDE.v : z.k === 'wave' ? z.tel + 1000 / z.v : z.tel + (z.dur || 0) + 0.3;

// Com o tempo parado, o que é do inimigo espera.
export const halts = z => !!z.foe || z.k === 'warn' || z.k === 'pull';
function stepZones(r, dt) {
  for (const z of r.zones) {
    r.tag = z.mk || null; if (r.still > 0 && halts(z)) continue; const was = z.t; z.t += dt;
    if (z.k === 'beam' && z.t > z.tel) { z.a += z.va * dt; }
    if (z.srcId && z.k === 'beam') { const b = r.en.find(e => e.id === z.srcId); if (!b || b.dead) { z.t = 1e3; continue; } z.x = b.x; z.y = b.y; }
    const act = z.tel + (z.foe ? r.lag : 0); if (LV.step(r, z, dt, F) || Z.stepNew(r, z, dt, F)) continue;
    if (z.k === 'c' || z.k === 'l' || z.k === 'cone' || z.k === 'ring') {
      if (was < act && z.t >= act) {
        if (z.foe) { for (const p of r.players) if (inZone(z, p.x, p.y, PR) && hitPlayer(r, p, z.dmg, z.src) && z.drag && !p.down && z.src) { const d = hyp(z.src.x - p.x, z.src.y - p.y), g = clamp(d - z.src.r - 40, 0, 230); p.x += (z.src.x - p.x) / (d || 1) * g; p.y += (z.src.y - p.y) / (d || 1) * g; bound(r, p, PR); ev(r, 'tp', p.id, r1(p.x), r1(p.y)); } for (const s of r.sh) if (!s.down && inZone(z, s.x, s.y, 12)) hitShadow(r, s, z.dmg); }
        else { const p = z.sh ? null : byId(r, z.own); for (const e of r.en) if (inZone(z, e.x, e.y, e.r)) { hitEnemy(r, e, z.dmg * (z.sh ? shPow(r, z, e) : 1) * (z.exe ? (2 - e.hp / e.max) * (e.boss ? 1.3 : 1) : 1), { p, kn: 120, a: atan(e.y - z.y, e.x - z.x), kind: z.kind }); if (z.fz && !e.dead) freeze(r, e, z.fz); } }
      }
    } else if (z.k === 'beam') {
      if (z.t > act && z.t < act + z.dur) for (const p of r.players) if (inLine(p.x, p.y, z, PR)) hitPlayer(r, p, z.dmg, null);
    } else if (z.k === 'pool') {
      if (z.t > act && z.t < act + z.dur) {
        z.tick = (z.tick || 0) - dt; if (z.tick <= 0) {
          z.tick = 0.4;
          if (z.foe) { for (const p of r.players) if (inZone(z, p.x, p.y, 4)) hitPlayer(r, p, z.dmg, null); }
          else { const p = z.sh ? null : byId(r, z.own); for (const e of r.en) if (inZone(z, e.x, e.y, e.r)) hitEnemy(r, e, z.dps * 0.4 * (z.sh ? shPow(r, z, e) : 1), { p, kind: z.sh ? 4 : 5, nocrit: 1 }); if (z.heal) for (const q of alive(r)) if (inZone(z, q.x, q.y, PR)) heal(r, q, q.max * z.heal * 0.4, true); }
        }
      }
    } else if (z.k === 'wave') {
      if (z.t > act) { const R = (z.t - act) * z.v; z.hit ||= new Set(); for (const p of r.players) if (!z.hit.has(p.id) && Math.abs(hyp(p.x - z.x, p.y - z.y) - R) < 11 && Math.abs(angd(atan(p.y - z.y, p.x - z.x), z.a)) > z.gap / 2) { if (p.ifr > 0 && !p.perf) continue; z.hit.add(p.id); hitPlayer(r, p, z.dmg, null); } }
    } else if (z.k === 'tide') { // parede de água: bate uma vez, arrasta os comuns e estoura no fim; o boss apanha três vezes
      const p = byId(r, z.own), C = Math.cos(z.a), Q = Math.sin(z.a), q = TIDE.from + (z.t - z.tel) * TIDE.v; if (z.t < z.tel) continue; z.got ||= new Map();
      for (const s of r.shots) if (s.foe && Math.abs((s.x - z.x) * C + (s.y - z.y) * Q - q) < 40) s.life = 0;
      for (const e of r.en) if (!e.dead && e.born <= 0) {
        const u = (e.x - z.x) * C + (e.y - z.y) * Q; let g = z.got.get(e.id);
        if (!g) { if (u > q || u < q - 60) continue; z.got.set(e.id, g = { n: 1, t: z.t }); hitEnemy(r, e, z.dmg * (e.boss ? 1 : 0.5), { p, a: z.a, kn: 60 }); if (e.dead) continue; if (!e.boss) { hush(r, e); if (e.st) rest(e, 0.9); e.z = 0; } }
        else if (e.boss && g.n < 3 && z.t > g.t + 0.16 * g.n) { g.n++; hitEnemy(r, e, z.dmg, { p }); continue; }
        if (e.boss || g.n > 1) continue; const wall = e.x < 26 + e.r || e.x > W - 26 - e.r || e.y < 40 + e.r || e.y > H - 24 - e.r;
        if (z.t - g.t > 0.75 || wall && z.t - g.t > 0.12) { g.n = 9; hitEnemy(r, e, z.dmg * 0.6, { p }); ev(r, 'fx', 'crash', r1(e.x), r1(e.y)); } else { e.x += C * TIDE.v * 0.62 * dt; e.y += Q * TIDE.v * 0.62 * dt; ebound(r, e); }
      }
    } else if (z.k === 'decree') { // seis investidas das sombras e a espada no fim, sempre atrás do mesmo alvo
      const p = byId(r, z.own); let e = r.en.find(q => q.id === z.tg && !q.dead); if (!e) { e = throned(r, z.x, z.y, 400, z.dmg); z.tg = e?.id; } if (e) { const d = hyp(e.x - z.x, e.y - z.y), v = Math.min(d, 260 * dt); if (d > 1) { z.x += (e.x - z.x) / d * v; z.y += (e.y - z.y) / d * v; } }
      if (z.n < 6 && z.t > z.tel + z.n * 0.13) { const L = r.sh.filter(s => s.own === z.own && !(s.down > 0)), s = L[z.n % (L.length || 1)], a = z.n * 2.4 + 0.6; z.n++; if (s) { s.x = clamp(z.x + Math.cos(a) * 52, 30, W - 30); s.y = clamp(z.y + Math.sin(a) * 40, 44, H - 30); s.cd = 0.5; ev(r, 'sa', s.id); } ev(r, 'fx', 'charge', r1(z.x), r1(z.y), r1(a)); for (const q of r.en) if (!q.dead && hyp(q.x - z.x, q.y - z.y) < 105 + q.r) hitEnemy(r, q, z.dmg * (q.boss ? 0.9 : 0.7), { p, kind: 4 }); }
      if (!z.fell && z.t > z.tel + 0.85) { z.fell = 1; addZone(r, { k: 'c', x: z.x, y: z.y, r: z.r, tel: 0.5, dmg: z.dmg * 4.6, own: z.own, col: '#ff4a62', st: 'verdict' }); }
    } else if (z.k === 'hole') {
      const p = z.sh ? null : byId(r, z.own);
      if (z.t < z.dur) { z.tick = (z.tick || 0) - dt; for (const e of r.en) if (!e.boss && !e.dead) { const dx = z.x - e.x, dy = z.y - e.y, d = hyp(dx, dy); if (d < z.r * 1.7 && d > 8) { e.x += dx / d * 150 * dt; e.y += dy / d * 150 * dt; } } if (z.tick <= 0) { z.tick = 0.3; for (const e of r.en) if (inZone(z, e.x, e.y, e.r)) hitEnemy(r, e, z.dmg * (z.sh ? shPow(r, z, e) : 1), { p, kind: z.kind }); } }
      else if (!z.fell) { z.fell = 1; addZone(r, { k: 'c', x: z.x, y: z.y, r: z.r * 1.5, tel: 0.05, dmg: z.dmg * 5, own: z.own, sh: z.sh, kind: z.kind, f: z.f, col: z.sh ? z.col : '#b58cff', st: z.sh ? 'lg' : 'implode' }); }
    } else if (z.k === 'swords') {
      const p = byId(r, z.own); z.tick = (z.tick || 0) - dt;
      if (z.n > 0 && z.tick <= 0) { z.tick = 0.13; z.n--; const R = z.R || 40, sky = z.st === 'sky', e = rain(r, z, p || z, R, z.est, 0.32, sky ? 900 : 460), x = e ? e.x + rnd(-6, 6) : z.x + rnd(-90, 90), y = e ? e.y + rnd(-6, 6) : z.y + rnd(-90, 90); addZone(r, { k: 'c', x, y, r: R, tel: 0.32, dmg: z.dmg, own: p?.id, col: sky ? '#ff5a3a' : '#fff0c9', st: sky ? 'skyrock' : 'sword' }); }
    }
  }
  r.tag = null; r.zones = r.zones.filter(z => z.t < zoneLife(z) + r.lag);
}

// Golpes que caem do céu em série: cada um vê o que os anteriores já vão fazer e não cai em quem já está condenado.
function rain(r, o, p, R, dm, tel, reach) {
  const T = o.plan = (o.plan || []).filter(q => q.t > r.t), pend = e => T.reduce((s, q) => q.id === e.id ? s + q.d : s, 0), z = Aim.spot(r, p, R, dm, { reach, tel, pend }) || Aim.spot(r, p, R, dm, { reach, tel }); if (!z) return null;
  for (const e of Aim.live(r)) { const [x, y] = Aim.lead(r, e, tel); if (hyp(x - z.x, y - z.y) < R + e.r * 0.6) T.push({ id: e.id, d: dm, t: r.t + tel + 0.05 }); } return z;
}
function stepShots(r, dt) {
  for (const s of r.shots) {
    r.tag = s.mk || null; if (r.still > 0 && s.foe) continue; let tx = null, ty;
    if (s.home) { const e = homeOn(s, s.foe ? alive(r) : Aim.live(r)); if (e) { tx = e.x; ty = e.y; } }
    moveShot(s, dt, tx, ty);
    if (s.x < 0 || s.x > W || s.y < 0 || s.y > H + 20) s.life = 0;
    if (s.st !== 'wave') for (const b of r.ob) if (hyp(b.x - s.x, b.y - s.y) < b.r * 0.8) { s.life = 0; s.dead = 1; }
    if (s.life <= 0) { s.dead = 1; if (s.life > -5) ev(r, 'sx', s.id, r1(s.x), r1(s.y)); continue; }
    if (s.foe) {
      for (const p of r.players) if (!p.down && !p.gone && hyp(p.x - s.x, p.y - s.y) < s.r + PR * 0.75) { const was = p.ifr > 0; hitPlayer(r, p, s.dmg, null); if (!was) { s.dead = 1; ev(r, 'sx', s.id, r1(s.x), r1(s.y)); break; } }
      if (!s.dead) for (const z of r.sh) if (!z.down && hyp(z.x - s.x, z.y - s.y) < s.r + 12) { hitShadow(r, z, s.dmg); s.dead = 1; ev(r, 'sx', s.id, r1(s.x), r1(s.y)); break; }
    } else for (const e of r.en) if (!e.dead && e.born <= 0 && hyp(e.x - s.x, e.y - s.y) < s.r + e.r && !(s.hits && s.hits.has(e.id))) {
      hitEnemy(r, e, s.dmg * (s.sh ? shPow(r, s, e) : 1), { p: s.sh ? null : byId(r, s.own), kn: 90, a: atan(s.vy, s.vx), kind: s.kind });
      if (s.pier) { (s.hits ||= new Set()).add(e.id); } else { s.dead = 1; ev(r, 'sx', s.id, r1(s.x), r1(s.y)); break; }
    }
  }
  r.tag = null; r.shots = r.shots.filter(s => !s.dead);
}

// ---------- jogador ----------
const boonsMax = p => Math.round(p.st.hp * (1 + 0.2 * (p.bl.vigor || 0)));
function stepPlayer(r, p, dt) {
  if (p.gone) return;
  if (p.down) {
    if (r.co) { const h = r.players.find(q => q !== p && !q.down && !q.gone && hyp(q.x - p.x, q.y - p.y) < 46); p.rev = h ? p.rev + dt / 2.6 : Math.max(0, p.rev - dt / 4); if (p.rev >= 1) { p.down = false; p.rev = 0; p.hp = Math.round(p.max * 0.4); p.ifr = 2; h.loot.revives++; ev(r, 'revive', p.id, r1(p.x), r1(p.y)); } }
    return;
  }
  if (!p.remote) movePlayer(r, p, dt); else if (p.dashT > 0) p.dashT -= dt;
  if (p.st.pw) NF.tick(r, p, dt, F); if (p.reign) Z.reign(r, p, dt, F); if (p.st.live) LV.tick(r, p, dt, F);
  for (const k of ['ifr', 'perf', 'focus', 'fren', 'ultT', 'atkCd', 'dbl']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
  if (p.guard > 0 && (p.guard -= dt) <= 0) counter(r, p, 0);
  if (p.storm > 0 && r.state === 'fight') {
    p.storm -= dt; if ((p.stormT -= dt) <= 0) {
      p.stormT = 0.5; const L = [rain(r, p.stormO ||= {}, p, 40, p.stormE, 0.05, 230), rain(r, p.stormO, p, 40, p.stormE, 0.05, 230)].filter((z, i, A) => z && hyp(z.x - p.x, z.y - p.y) < 260 && !(i && A[0] && hyp(z.x - A[0].x, z.y - A[0].y) < 12));
      r.tag = p.stormK; for (const e of L) addZone(r, { k: 'c', x: e.x, y: e.y, r: 40, tel: 0.05, dmg: p.stormD * (L.length > 1 ? 1 : 1.25), own: p.id, col: '#8fd0ff', st: 'storm', kind: 6 }); r.tag = null;
    }
  }
  if (p.shield > 0 && (p.shT -= dt) <= 0) p.shield = 0;
  const md = p.st.dodge + (p.bl.passo || 0); if (p.dodge < md) p.dodge = Math.min(md, p.dodge + dt / MOVE.dodgeCd);
  for (let i = 0; i < 3; i++) cool(p, i, dt);
  if (p.echo?.length && r.state === 'fight') for (const q of p.echo) if ((q.t -= dt) <= 0 && !q.done) { q.done = 1; cast(r, p, q.i, q.k); }
  if (p.echo?.length) p.echo = p.echo.filter(q => !q.done);
  if (p.st.regen) p.hp = Math.min(p.max, p.hp + p.max * p.st.regen * dt);
  if (p.comboT > 0 && (p.comboT -= dt) <= 0) p.combo = 0;
  if (p.bl.orbita) {
    p.orb += dt * 3.4; const n = 2 * p.bl.orbita; p.orbHit ||= {};
    for (let i = 0; i < n; i++) { const a = p.orb + i * TAU / n, x = p.x + Math.cos(a) * 58, y = p.y - 8 + Math.sin(a) * 58; for (const e of r.en) if (!e.dead && hyp(e.x - x, e.y - y) < e.r + 11 && !(p.orbHit[e.id] > r.t)) { p.orbHit[e.id] = r.t + 0.45; hitEnemy(r, e, pAtk(r, p) * 0.45, { p }); } }
  }
  if (r.state !== 'fight') return;
  if (p.offQ && (p.offQ.t -= dt) <= 0) { const q = p.offQ, c = CLASSES[p.st.w2.cls]; p.offQ = null; swing(r, p, q.a, c, c.range * (1 + 0.15 * (p.bl.alcance || 0)), q.m, 6, p.st.w2.c1); }
  autoAttack(r, p);
  for (let i = r.orbs.length - 1; i >= 0; i--) { const o = r.orbs[i]; if (hyp(o.x - p.x, o.y - p.y) < 30) { heal(r, p, p.max * 0.14); r.orbs.splice(i, 1); ev(r, 'orbx', o.id, p.id); } }
}

// own: só vale quem estiver ao alcance dele também
function near(r, x, y, max = 1e9, own = null) { let b = null, bd = max; for (const e of r.en) if (!e.dead && !e.shut && e.born <= 0 && (!own || hyp(e.x - own.x, e.y - own.y) < LEASH)) { const d = hyp(e.x - x, e.y - y) - e.r; if (d < bd) { bd = d; b = e; } } return b; }

function autoAttack(r, p) {
  if (p.atkCd > 0 || p.dashT > 0) return;
  const c = CLASSES[p.st.cls], range = c.range * (1 + 0.15 * (p.bl.alcance || 0)) * (p.st.neo ? 1.22 : 1), e = near(r, p.x, p.y, range * 0.92);
  if (!e) return;
  const sp = p.st.aspd * (1 + 0.12 * (p.bl.pressa || 0)) * (p.fren > 0 ? FREN : 1);
  const c2 = p.st.w2 && CLASSES[p.st.w2.cls], r2 = c2 && c2.range * (1 + 0.15 * (p.bl.alcance || 0)), hand = c2 && hyp(e.x - p.x, e.y - p.y) - e.r < r2 * 0.95; // a outra mão só entra quando alcança
  p.offQ = null; p.atkCd = 1 / (c.rate * sp); p.combo = p.combo % 3 + 1; p.comboT = 1.4;
  const a = atan(e.y - p.y, e.x - p.x); p.face = a; if (Math.abs(Math.cos(a)) > 0.15) p.fl = Math.cos(a) < 0 ? -1 : 1;
  // Duas armas: direita, esquerda e, no 3º golpe, as duas em sequência. A soma do dano é a mesma de antes.
  if (hand && p.combo === 2) swing(r, p, a, c2, r2, (c.mult + 0.55 * c2.mult) / c2.mult, 5, p.st.w2.c1);
  else { swing(r, p, a, c, range, p.combo === 3 ? hand ? 1 : 1.5 : 1, p.combo, p.st.c1, hand && p.combo === 3 ? 1 : 0); if (hand && p.combo === 3) p.offQ = { t: Math.min(0.11, p.atkCd * 0.3), a, m: 0.5 * c.mult / c2.mult }; }
  if (p.bl.duplo && Math.random() < 0.2 * p.bl.duplo) { swing(r, p, a, c, range, 0.8, 4, p.st.c1); }
  if (p.st.aw && p.combo === 3) Q.awHit(r, p, a, e, c, F); if (p.reign) Z.moons(r, p, a, p.combo, F); if (p.st.crown) Z.crownHit(r, p, a, p.combo, range, F);
  if (p.bl.onda && p.combo === 3) shoot(r, p.x, p.y - 6, a, 330, { r: 22, life: 0.9, dmg: pAtk(r, p) * 0.9 * p.bl.onda, own: p.id, col: p.st.c1, st: 'wave', pier: 1 });
}
function swing(r, p, a, c, range, m, combo, col, two = 0) { // combo 5 e 6 são da mão esquerda; two avisa que as duas armas fecham a sequência
  const arc = combo % 3 === 0 && !c.line && !c.knock ? Math.min(6.28, c.arc * 1.75) : c.arc; // o 3º golpe é um giro
  ev(r, 'sw', p.id, r1(a * 100) / 100, combo > 4 ? p.st.w2.cls : p.st.cls, combo, Math.round(range), r1(arc * 10) / 10, col, two);
  let hit = 0, top = null, td = 1e9;
  for (const e of r.en) {
    if (e.dead || e.born > 0) continue;
    const dx = e.x - p.x, dy = e.y - p.y, d = hyp(dx, dy);
    const ok = c.line ? inLine(e.x, e.y, { x: p.x, y: p.y, a, len: range, w: 26 }, e.r) : d < range + e.r && (d < e.r + 16 || Math.abs(angd(atan(dy, dx), a)) < arc / 2 + 0.25);
    if (!ok) continue;
    hit++; if (d - e.r < td) { td = d - e.r; top = e; } hitEnemy(r, e, pAtk(r, p) * c.mult * m * (p.fren > 0 ? p.frenD : 1), { p, melee: 1, kn: 70 * (c.knock || 1) * (combo === 3 ? 2 : 1), a: atan(dy, dx) });
    if (p.fren > 0) heal(r, p, p.max * 0.006, true);
  }
  if (!hit) return; if (p.st.live && combo !== 4) LV.onSwing(r, p, a, top, combo, F);
  if (combo === 3) ev(r, 'shake', 2);
  if (p.bl.raio && (p.hits = (p.hits || 0) + 1) % 5 === 0) {
    let x = p.x, y = p.y; const seen = new Set(), pts = [r1(x), r1(y)];
    for (let i = 0; i < 2 + p.bl.raio; i++) { let b = null, bd = 190; for (const e of r.en) if (!e.dead && e.born <= 0 && !seen.has(e)) { const d = hyp(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } if (!b) break; seen.add(b); x = b.x; y = b.y; pts.push(r1(x), r1(y)); }
    for (const e of seen) hitEnemy(r, e, pAtk(r, p) * 0.75 * p.bl.raio, { p, kind: 6 });
    if (seen.size) ev(r, 'bolt', pts);
  }
}

// O relógio quebra: cada inimigo leva a pancada e metade do que apanhou parado, com teto.
function shatter(r) {
  const p = byId(r, r.stillBy), dm = r.stillD; r.still = 0; ev(r, 'still', 0, p ? r1(p.x) : W / 2, p ? r1(p.y) : H / 2); if (!p) return; r.tag = r.stillK;
  for (const e of [...r.en]) if (!e.dead && e.born <= 0) { const k = e.clk || 0; e.clk = 0; hitEnemy(r, e, dm * (e.boss ? 1.15 : 0.45) + Math.min(k * 0.5, dm), { p, nocrit: 1, kind: 1 }); } r.tag = null;
}
// O alvo do Decreto: o que tem mais ameaça em volta de si, porque as sombras e a espada pegam área.
const throned = (r, x, y, d, dm) => { const L = Aim.live(r), V = L.map(q => [q, Aim.worth(q, dm * 5, null)]); return L.filter(q => q.boss || hyp(q.x - x, q.y - y) < d).map(q => [q, V.reduce((s, [m, v]) => { const D = hyp(m.x - q.x, m.y - q.y); return s + (D < 105 + m.r ? v : D < 185 + m.r * 0.6 ? v * 0.5 : 0); }, 0) + Aim.threat(q)]).sort((a, b) => b[1] - a[1])[0]?.[0]; };
const FREN = 1.8; // velocidade de ataque no Frenesi; o resto do ganho vem em dano
export function castSkill(r, p, i) { return p.cds[i] > 0 ? false : cast(r, p, i, 0); }
// again: a repetição de uma evolução. Não gasta recarga e bate com essa fração da força.
function cast(r, p, i, again) {
  const s = p.st.skills[i]; if (!s || p.down || r.state !== 'fight') return false;
  const v = s.ev || null; r.tag = v ? { p, i, v, c: v.c } : null; const ok = cast0(r, p, i, again, s, v || {}); r.tag = null; return ok;
}
function cast0(r, p, i, again, s, v) {
  const K = SKILLS[s.k], e = near(r, p.x, p.y); let a = e ? atan(e.y - p.y, e.x - p.x) : p.face; const dm = pAtk(r, p) * K.m * (s.mul || D.skillMul(s.lv)) * (s.q || 1) * (v.m || 1) * (again || 1), hit = dm * (1 + Math.min(1, p.st.crit / 100) * p.st.critd / 100), rg = (1 + 0.15 * (p.bl.alcance || 0)) * (v.rg || 1);
  if (!e && s.k !== 'frenesi' && s.k !== 'ecos' || s.k === 'tempo' && r.still > 0) return false;
  // Giro e Nova saem do corpo: se não pegariam ninguém, o caçador desliza até o bando antes.
  let gx = p.x, gy = p.y, late = 0;
  if (s.k === 'giro' || s.k === 'nova') { const Q = (s.k === 'giro' ? 88 : 150) * rg; if (!Aim.live(r).some(q => hyp(q.x - p.x, q.y - p.y) < Q + q.r * 0.6)) { const z = Aim.spot(r, p, Q, hit, { reach: Q + 130 }), d = hyp(z.x - p.x, z.y - p.y), go = Math.min(130, d - Q * 0.45), A = atan(z.y - p.y, z.x - p.x); if (d - Q < 130 && !Aim.danger(r, p.x + Math.cos(A) * go, p.y + Math.sin(A) * go)) { late = go / MOVE.dashV; p.dx = Math.cos(A); p.dy = Math.sin(A); p.dashT = late; p.slip = 1; p.ifr = Math.max(p.ifr, late + 0.1); gx += p.dx * go; gy += p.dy * go; ev(r, 'dash', p.id, r1(A * 100) / 100, r1(late * 100) / 100); } } }
  const line = s.k === 'estocada' ? Aim.ray(r, p, 185, 58, hit, { tel: 0.12, cost: q => Aim.danger(r, p.x + Math.cos(q) * 168, p.y + Math.sin(q) * 168) ? 0.8 : 0 }) : s.k === 'dragao' ? Aim.ray(r, p, 1000, 132 * rg, hit, { tel: 0.42, back: 240 }) : null;
  if (line) a = line.a; else if (s.k === 'mare') a = Aim.push(r, p, hit);
  if (!again) {
    const full = cdFull(p, i); p.cdm[i] = full; p.loot.skills++;
    if (chOf(s) > 1) { if (p.stk[i] >= chOf(s)) p.rc[i] = full; p.stk[i]--; (p.lk ||= [0, 0, 0])[i] = 0.45; cool(p, i, 0); } else p.cds[i] = full;
    if (v.echo) (p.echo ||= []).push({ t: s.k === 'chuva' ? 1.5 : 0.6, i, k: v.echo });
    if (v.heal) heal(r, p, p.max * v.heal); if (v.shield) { p.shield = Math.max(p.shield, p.max * v.shield); p.shT = Math.max(p.shT, 6); }
    if (v.ult && !p.ultT) p.ult = Math.min(100, p.ult + v.ult); if (v.all) for (let q = 0; q < 3; q++) if (q !== i) cool(p, q, v.all);
  }
  ev(r, 'skill', p.id, s.k, r1(p.x), r1(p.y), r1(a * 100) / 100, v.c || 0, again ? 1 : 0);
  if (s.k === 'giro') for (let q = 0; q < 2; q++) addZone(r, { k: 'c', x: gx, y: gy, r: 88 * rg, tel: late + 0.06 + q * 0.2, dmg: dm / 1.6, own: p.id, col: p.st.c1, st: 'spin' });
  else if (s.k === 'estocada') { p.dx = Math.cos(a); p.dy = Math.sin(a); p.slip = 0; p.dashT = 0.3; p.ifr = Math.max(p.ifr, 0.45); addZone(r, { k: 'l', x: p.x, y: p.y, a, len: 185, w: 58, tel: 0.12, dmg: dm, own: p.id, col: '#62f0c4', st: 'thrust' }); ev(r, 'dash', p.id, r1(a * 100) / 100, 0.3); }
  else if (s.k === 'laminas') { const T = Aim.marks(r, p, 6, hit, 360, 1.5), A = T.map(z => atan(z.y - p.y, z.x - p.x)); a = A[0]; const O = T.map((z, q) => [z, angd(A[q], a)]).sort((u, v) => u[1] - v[1]); for (let q = 0; q < 6; q++) shoot(r, p.x, p.y - 10, a + O[q][1] * 0.5 + (q - 2.5) * 0.3, 260, { r: 8, life: 2.2, dmg: dm, own: p.id, col: '#7fd8ff', st: 'blade', home: 8, tg: O[q][0].id }); }
  else if (s.k === 'nova') addZone(r, { k: 'c', x: gx, y: gy, r: 150 * rg, tel: late + 0.1, dmg: dm, own: p.id, col: '#b7ecff', st: 'nova', fz: 1.6 });
  else if (s.k === 'solar') { // o chão sagrado fica, então quem está ferido no grupo também pesa na escolha
    const R = 92 * rg, z = Aim.spot(r, p, R, hit * 1.4, { reach: 300, tel: 0.38, extra: (x, y) => r.players.reduce((q, m) => q + (!m.down && !m.gone && hyp(m.x - x, m.y - y) < R ? 1 - m.hp / m.max : 0), 0) }) || e;
    addZone(r, { k: 'c', x: z.x, y: z.y, r: R, tel: 0.38, dmg: dm, own: p.id, col: '#ffc83d', st: 'solar' });
    addZone(r, { k: 'pool', x: z.x, y: z.y, r: R, tel: 0.45, dur: 4, dps: dm * 0.13, heal: 0.03 * D.skillMul(Math.min(20, s.lv)), own: p.id, col: '#ffc83d', st: 'holy' });
  }
  else if (s.k === 'chuva') addZone(r, { k: 'swords', x: p.x, y: p.y, n: 9, dur: 1.6, dmg: dm, est: hit, own: p.id });
  else if (s.k === 'passo') { // até 4 inimigos, os que mais valem; se faltar gente, o boss leva os cortes que sobram
    const M = [...new Set(Aim.marks(r, p, 12, dm * (1 + p.st.critd / 100), 340))].slice(0, 4), B = M.find(z => z.boss), z = B || M[0], A = atan(z.y - p.y, z.x - p.x); p.ifr = Math.max(p.ifr, 0.7);
    for (const q of B && M.length < 4 ? [B, B, ...M] : M) { ev(r, 'cut', r1(q.x), r1(q.y), r1(rnd(0, TAU))); hitEnemy(r, q, dm, { p, crit: 100 }); }
    const t = Aim.beside(r, z, A, 24); p.x = t.x; p.y = t.y; bound(r, p, PR); ev(r, 'tp', p.id, r1(p.x), r1(p.y));
  }
  else if (s.k === 'buraco') { const z = Aim.spot(r, p, 74 * rg, hit * 12, { reach: 320, tel: 0.3, wide: 74 * rg * 1.6 }) || e; addZone(r, { k: 'hole', x: z.x, y: z.y, r: 74 * rg, dur: 3, dmg: dm, own: p.id, col: '#8a6bff' }); }
  else if (s.k === 'tempestade') { p.storm = 5; p.stormT = 0.1; p.stormD = dm; p.stormE = hit; p.stormK = r.tag; }
  else if (s.k === 'contra') { p.guard = 1.1; p.guardD = dm; p.guardK = r.tag; }
  else if (s.k === 'ecos') { r.sh = r.sh.filter(z => !(z.own === p.id && z.life)); const T = Aim.marks(r, p, 2, hit * 6, 300, 1); for (const q of [-1, 1]) { const g = T[q < 0 ? 0 : 1] || e, n = g && hyp(g.x - p.x, g.y - p.y) < 300 ? Aim.beside(r, g, q < 0 ? Math.PI : 0, 20) : { x: p.x + q * 34, y: p.y + 6 }, z = addShadow(r, p, { b: 'eco1', atk: dm / p.st.shadow, hp: p.max * 1.2, role: 'melee' }, 8 + q, { x: n.x, y: n.y, mob: 1, life: 9, cd: 0.2 }); ev(r, 'fx', 'rise', r1(z.x), r1(z.y)); } }
  else if (s.k === 'dragao') {
    const L = 1000, x = p.x - Math.cos(a) * 240, y = p.y - Math.sin(a) * 240; addZone(r, { k: 'l', x, y, a, len: L, w: 132 * rg, tel: 0.42, dmg: dm, own: p.id, col: '#5affc8', st: 'dragon' });
    for (let q = 1; q < 8; q++) { const X = x + Math.cos(a) * q * 105, Y = y + Math.sin(a) * q * 105; if (X > 20 && X < W - 20 && Y > 30 && Y < H - 15) addZone(r, { k: 'pool', x: X, y: Y, r: 58 * rg, tel: 0.42 + q * 0.03, dur: 3.2, dps: dm * 0.05, own: p.id, col: '#5affc8', st: 'fire' }); }
  }
  else if (s.k === 'almas') {
    const x = p.x, y = p.y, C = Aim.live(r), In = C.filter(q => hyp(q.x - x, q.y - y) < 330), V = C.map(q => [q, Aim.worth(q, hit, p)]), z = (In.length ? In : [e]).map(q => { // o alvo que mais rende somando o corte, o caminho e a explosão de onde você saiu
      const g = atan(q.y - y, q.x - x), l = { k: 'l', x, y, a: g, len: hyp(q.x - x, q.y - y) + q.r + 30, w: 74 * rg }, X = x + Math.cos(g) * l.len, Y = y + Math.sin(g) * l.len; let v = Aim.danger(r, X, Y) ? -1 : 0; for (const [m, k] of V) v += k * ((inZone(l, m.x, m.y, m.r) ? 1 : 0) + (hyp(m.x - q.x, m.y - q.y) < 92 * rg + m.r * 0.6 ? 1 : 0) + (hyp(m.x - x, m.y - y) < 125 * rg + m.r * 0.6 ? 1.15 : 0)); return [q, v];
    }).sort((u, v) => v[1] - u[1])[0][0], A = atan(z.y - y, z.x - x), d = z.r + 30; p.x = clamp(z.x + Math.cos(A) * d, 40, W - 40); p.y = clamp(z.y + Math.sin(A) * d, 50, H - 40); bound(r, p, PR); p.ifr = Math.max(p.ifr, 0.9); p.face = A + Math.PI; p.fl = Math.cos(A) < 0 ? 1 : -1; ev(r, 'tp', p.id, r1(p.x), r1(p.y));
    const len = hyp(p.x - x, p.y - y); addZone(r, { k: 'l', x, y, a: atan(p.y - y, p.x - x), len, w: 74 * rg, tel: 0.16, dmg: dm, own: p.id, col: K.col, st: 'tether' });
    addZone(r, { k: 'c', x, y, r: 125 * rg, tel: 0.62, dmg: dm * 1.15, own: p.id, col: K.col, st: 'soul', src: null }); addZone(r, { k: 'c', x: z.x, y: z.y, r: 92 * rg, tel: 0.36, dmg: dm, own: p.id, col: K.col, st: 'soulcut' });
  }
  else if (s.k === 'pacto') { const z = Aim.spot(r, p, 128 * rg, hit, { reach: 320, tel: 0.6, val: q => Aim.worth(q, hit * (2 - q.hp / q.max) * (q.boss ? 1.3 : 1), p) }) || e; addZone(r, { k: 'c', x: z.x, y: z.y, r: 128 * rg, tel: 0.6, dmg: dm, own: p.id, col: K.col, st: 'reap', exe: 1 }); }
  else if (s.k === 'mare') addZone(r, { k: 'tide', x: p.x, y: p.y, a, w: TIDE.w, tel: 0.25, dmg: dm, own: p.id, col: K.col, st: 'tide' });
  else if (s.k === 'tempo') { r.still = 2.6; r.stillBy = p.id; r.stillK = r.tag; r.stillD = dm; for (const q of r.en) q.clk = 0; ev(r, 'still', 2.6, r1(p.x), r1(p.y)); }
  else if (s.k === 'decreto') { const z = throned(r, p.x, p.y, 420, hit) || e; for (const q of r.sh) if (q.own === p.id && !q.mob) { q.down = 0; q.hp = q.max; q.cd = Math.max(q.cd, 0.9); } addZone(r, { k: 'decree', x: z.x, y: z.y, r: 185 * rg, tel: 0.8, dur: 1.4, dmg: dm, own: p.id, col: K.col, st: 'decree', n: 0, tg: z.id }); }
  else if (Z.cast5(r, p, { k: s.k, dm, hit, rg, e, a }, F)) { /* as da Ruína e da Origem */ }
  else if (s.k === 'frenesi') { p.fren = 8; p.frenD = (1 + K.g * (s.mul || D.skillMul(s.lv)) * (v.m || 1)) / FREN; }
  else if (Q.cast7(r, p, { k: s.k, dm, hit, rg, e, a }, F)) { /* as do Último Rank */ }
  return true;
}
export function castUlt(r, p) {
  if (p.st.neo) return p.ult >= 100 && !p.down && r.state === 'fight' && NF.fury(r, p, F);
  if (p.ult < 100 || p.down || r.state !== 'fight' || !p.st.form && !r.sh.some(s => s.own === p.id)) return false;
  p.ult = 0; p.ultT = Z.formTime(p.st.form); if (p.st.form) { p.reign = 1; p.ifr = Math.max(p.ifr, 0.8); ev(r, 'reign', p.id, p.st.form); } for (const s of r.sh) if (s.own === p.id && !s.mob) { s.down = 0; s.hp = s.max; s.x = p.x + rnd(-50, 50); s.y = p.y + rnd(-50, 50); }
  addZone(r, { k: 'c', x: p.x, y: p.y, r: 250, tel: 0.25, dmg: pAtk(r, p) * (p.st.form ? 5 : 4), own: p.id, col: p.st.form ? '#ffd86a' : '#62f0c4', st: p.st.form ? 'reign' : 'legion', fz: 1 });
  ev(r, 'ult', p.id, r1(p.x), r1(p.y)); return true;
}

// ---------- sombras ----------
// Contra bosses a habilidade da sombra rende menos: a luta continua sendo do caçador. O dano entra na conta do dono.
function shPow(r, z, e) { const k = e.boss ? 0.8 : 1, p = byId(r, z.own); if (p) p.dmg += (z.dps ? z.dps * 0.4 : z.dmg) * k; return p?.st.neo ? k * (e.boss || e.elite ? p.st.bm : p.st.mm) : k; }
const LEASH = 230, BASIC = 0.9; // até onde ela se afasta do dono; e o quanto o golpe comum cedeu para a habilidade entrar
function taunt(s, L) { for (const q of L) if (!q.boss && hyp(q.x - s.x, q.y - s.y) < 170) { q.tg = s; q.tgT = 3; } }
function stepShadow(r, s, dt) {
  const p = byId(r, s.own); if (!p || p.gone) { s.dead = 1; return; }
  if (s.life && ((s.life -= dt) <= 0 || s.down > 0)) { s.dead = 1; ev(r, 'fx', 'shade', r1(s.x), r1(s.y)); return; }
  if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.hp = s.max; s.x = p.x + rnd(-30, 30); s.y = p.y + 20; ev(r, 'fx', 'rise', r1(s.x), r1(s.y)); } return; }
  s.cd -= dt * (p.st.legion || 1); if (s.at > 0) s.at -= dt;
  const boost = p.ultT > 0 ? 1.8 : 1, full = s.atk * p.st.shadow * (1 + 0.35 * (p.bl.legiao || 0)) * boost, pow = full * (s.mob ? 1 : BASIC), away = hyp(p.x - s.x, p.y - s.y);
  if (s.rush) { const u = Math.min(dt, s.rush.t); s.x = clamp(s.x + s.rush.vx * u, 34, W - 34); s.y = clamp(s.y + s.rush.vy * u, 46, H - 32); if ((s.rush.t -= dt) <= 0) s.rush = null; return; }
  if (!s.mob && r.state === 'fight') {
    if (s.kd > 0) s.kd -= dt * (p.st.legion || 1); if (p.shG > r.t || s.kd > 0) { /* ainda recarregando, ou outra acabou de usar */ }
    else if (unleash(r, s, p, full, { zone: z => addZone(r, z), shoot: (x, y, a, v, o) => shoot(r, x, y, a, v, o), ev: (...a) => ev(r, ...a), taunt, heal: (q, v) => heal(r, q, v) })) { s.kd = cdOf(s.q) * rnd(0.92, 1.08); p.shG = r.t + GAP; s.at = 0.4; s.cd = Math.max(s.cd, 0.45); } else s.kd = 0.5;
  }
  // Nunca longe do dono: quem se afasta larga o alvo e volta. Assim ninguém fica preso num canto lutando sozinho.
  if (away > 460) { s.x = clamp(p.x + rnd(-40, 40), 34, W - 34); s.y = clamp(p.y + 24, 46, H - 32); s.tg = null; ev(r, 'fx', 'rise', r1(s.x), r1(s.y)); }
  if (away > LEASH + 40) s.home = 1; else if (away < 130) s.home = 0;
  if (!s.tg || s.tg.dead || s.tg.born > 0 || (s.rt = (s.rt || 0) - dt) <= 0) { s.rt = 0.7; s.tg = r.state === 'fight' && !s.home ? near(r, s.x, s.y, 330, p) : null; }
  if (s.home) s.tg = null;
  const F = FORM[s.i % 8]; let gx = p.x + F[0], gy = p.y + F[1], sp = away > 150 ? 230 : 150;
  const e = s.tg;
  if (e) {
    const dx = e.x - s.x, dy = e.y - s.y, d = hyp(dx, dy) || 1, reach = s.role === 'ranged' ? 200 : e.r + 26; s.fl = dx < 0 ? -1 : 1;
    if (d > reach) { gx = e.x; gy = e.y; sp = 118 * boost ** 0.5; } else { gx = s.x; gy = s.y; if (s.role === 'ranged' && d < 90) { gx = s.x - dx; gy = s.y - dy; sp = 70; } }
    if (d <= reach + 8 && s.cd <= 0) {
      s.at = 0.3; ev(r, 'sa', s.id);
      if (s.role === 'ranged') { s.cd = 1.35 / boost ** 0.5; shoot(r, s.x, s.y - 14, atan(dy, dx), 250, { r: 7, life: 1.4, dmg: pow * 1.3, own: s.own, col: '#62f0c4', st: 'soul', kind: 4 }); }
      else if (s.role === 'tank') { s.cd = 1.9 / boost ** 0.5; for (const q of r.en) if (!q.dead && hyp(q.x - s.x, q.y - s.y) < q.r + 52) { hitEnemy(r, q, pow * 1.5, { kind: 4, kn: 80, a: atan(q.y - s.y, q.x - s.x) }); if (!q.boss) { q.tg = s; q.tgT = 2; } } ev(r, 'fx', 'stomp', r1(s.x), r1(s.y)); }
      else { s.cd = 0.95 / boost ** 0.5; hitEnemy(r, e, pow, { kind: 4, kn: 40, a: atan(dy, dx) }); ev(r, 'cut', r1(e.x), r1(e.y - e.r * 0.6), r1(atan(dy, dx)), 1); }
      p.dmg += pow;
    }
  } else if (Math.abs(p.x - s.x) > 6) s.fl = p.fl;
  const dx = gx - s.x, dy = gy - s.y, d = hyp(dx, dy);
  if (d > 6) { const v = Math.min(sp * dt, d); s.x += dx / d * v; s.y += dy / d * v; }
  for (const q of r.sh) if (q !== s && !q.down) { const ax = s.x - q.x, ay = s.y - q.y, ad = hyp(ax, ay) || 1; if (ad < 24) { s.x += ax / ad * 30 * dt; s.y += ay / ad * 30 * dt; } }
}

// ---------- inimigos ----------
function target(r, e) {
  let b = null, bd = 1e9;
  for (const p of alive(r)) { const d = hyp(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; b = p; } }
  if (!e.boss) for (const s of r.sh) if (!s.down) { const d = hyp(s.x - e.x, s.y - e.y) * (s.role === 'tank' ? 1 : 1.5); if (d < bd) { bd = d; b = s; } }
  return b;
}
function walk(r, e, gx, gy, sp, dt) { const dx = gx - e.x, dy = gy - e.y, d = hyp(dx, dy); if (d < 3) return; const v = Math.min(sp * dt, d); e.x += dx / d * v; e.y += dy / d * v; }
const face = (e, t) => { if (Math.abs(t.x - e.x) > 4) e.fl = t.x < e.x ? -1 : 1; };

function stepEnemy(r, e, dt) {
  if (e.born > 0) { e.born -= dt; return; }
  if (e.hit > 0) e.hit -= dt; if (e.stag > 0) e.stag -= dt;
  if (e.burn > 0) { e.burn -= dt; e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = 0.5; hitEnemy(r, e, e.burnD * 0.5, { p: byId(r, e.burnP), kind: 5, nocrit: 1 }); if (e.dead) return; } if (e.burn <= 0) e.burnD = 0; }
  e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
  if (e.ifr > 0) e.ifr -= dt; if (e.thing) { e.kx = e.ky = 0; return; } if (e.pin > 0) { e.pin -= dt; ebound(r, e); return; }
  if (e.fz > 0) { e.fz -= dt; if (e.fz > 0) { ebound(r, e); return; } }
  if ((e.tgT = (e.tgT || 0) - dt) <= 0 || !e.tg || e.tg.down || e.tg.dead || e.tg.gone) { e.tgT = 0.6; e.tg = target(r, e); }
  const t = e.tg; if (!t) return;
  if (e.boss) { stepBoss(r, e, dt); ebound(r, e); return; }
  e.cd -= dt * e.fast; e.t -= dt * e.fast;
  const dx = t.x - e.x, dy = t.y - e.y, d = hyp(dx, dy) || 1, a = atan(dy, dx), reach = e.r + 20;
  if (e.st === 5) { if (d < 96 || e.hp < e.max || e.t < -7) { e.ai = 'hop'; e.st = 0; e.cd = 0.15; ev(r, 'fx', 'boo', r1(e.x), r1(e.y)); } return; }
  if (e.st === 4) { e.x += Math.cos(e.a) * 330 * dt; e.y += Math.sin(e.a) * 330 * dt; if (e.t <= 0) { e.st = 0; e.cd = Math.min(e.cd, 0.25); } ebound(r, e); return; }
  if (e.st === 0) {
    face(e, t); e.mvd = 1;
    const keep = (lo, hi) => { if (d > hi) walk(r, e, t.x, t.y, e.spd, dt); else if (d < lo) walk(r, e, e.x - dx, e.y - dy, e.spd * 0.8, dt); else { e.wob += dt; const s = Math.sin(e.wob * 0.7) > 0 ? 1 : -1; walk(r, e, e.x - dy * s, e.y + dx * s, e.spd * 0.45, dt); } };
    switch (e.ai) {
      case 'chase': case 'slam': { const R = e.ai === 'slam' ? e.r + 34 : reach; if (d > R) walk(r, e, t.x + Math.sin(e.wob + r.t) * 12, t.y, e.spd, dt); else if (e.cd <= 0) { e.st = 1; e.t = e.ai === 'slam' ? 0.85 : 0.5; e.a = a; if (e.ai === 'slam') tele(r, e, { k: 'c', x: e.x, y: e.y, r: e.r + 46, tel: 0.85 / e.fast, st: 'quake' }); else tele(r, e, { k: 'cone', x: e.x, y: e.y, r: reach + 16, a, w: 1.5, tel: 0.5 / e.fast, st: 'claw' }); } break; }
      case 'charge': if (d > 175) walk(r, e, t.x, t.y, e.spd, dt); else if (e.cd <= 0) { e.st = 1; e.t = 0.65; e.a = a; tele(r, e, { k: 'l', x: e.x, y: e.y, a, len: 215, w: e.r * 2 + 6, tel: 0.65 / e.fast, st: 'charge', nohit: 1 }); } else keep(110, 170); break;
      // caçador inimigo: rola para o lado quando apanha, avança e termina com um corte
      case 'duel': e.rcd = (e.rcd || 0) - dt; if (e.hit > 0 && e.rcd <= 0) { e.rcd = rnd(3, 5); if (Math.random() < 0.6) { e.st = 4; e.t = 0.3; e.ifr = 0.3; e.a = a + (Math.random() < 0.5 ? 1.7 : -1.7); ev(r, 'fx', 'roll', r1(e.x), r1(e.y)); break; } } if (d > 150) walk(r, e, t.x, t.y, e.spd, dt); else if (e.cd <= 0) { e.st = 1; e.t = 0.42; e.a = a; e.cut = 0; tele(r, e, { k: 'l', x: e.x, y: e.y, a, len: 165, w: e.r * 2 + 4, tel: 0.42 / e.fast, st: 'charge', nohit: 1 }); } else keep(90, 145); break;
      // cura quem está ferido por perto; sem ninguém ferido, atira
      case 'cura': keep(150, 240); if (e.cd <= 0 && d < 340) { e.st = 1; e.t = 0.8; e.a = a; e.hl = r.en.some(q => q.ai !== 'cura' && !q.dead && q.born <= 0 && q.hp < q.max * 0.85 && hyp(q.x - e.x, q.y - e.y) < 190); if (e.hl) ev(r, 'fx', 'chant', r1(e.x), r1(e.y)); } break;
      case 'shoot': keep(130, 215); if (e.cd <= 0 && d < 330) { e.st = 1; e.t = 0.45; e.a = a; } break;
      case 'cast': keep(140, 230); if (e.cd <= 0 && d < 300) { e.st = 1; e.t = 0.9; e.a = a; const n = e.elite ? 3 : 1; for (let i = 0; i < n; i++) tele(r, e, { k: 'c', x: t.x + (i ? rnd(-70, 70) : 0), y: t.y + (i ? rnd(-70, 70) : 0), r: 46, tel: 1.05 / e.fast, st: 'cast' }); } break;
      case 'bomb': walk(r, e, t.x, t.y, e.spd, dt); if (d < 46) { e.st = 1; e.t = 0.75; tele(r, e, { k: 'c', x: e.x, y: e.y, r: 66, tel: 0.75 / e.fast, st: 'boom' }); } break;
      case 'hop': if (e.cd <= 0 && d < 260) { e.st = 1; e.t = 0.8; e.jx = e.x; e.jy = e.y; e.gx = clamp(t.x + rnd(-20, 20), 40, W - 40); e.gy = clamp(t.y + rnd(-20, 20), 50, H - 40); tele(r, e, { k: 'c', x: e.gx, y: e.gy, r: 50, tel: 0.8 / e.fast, st: 'hop' }); } else if (d > 120) walk(r, e, t.x, t.y, e.spd, dt); break;
      case 'dive': e.wob += dt; if (e.cd > 0) { const s = e.id % 2 ? 1 : -1; walk(r, e, t.x + Math.cos(e.wob * 1.4 * s) * 120, t.y + Math.sin(e.wob * 1.4 * s) * 120, e.spd, dt); } else if (d < 200) { e.st = 1; e.t = 0.4; e.a = a; tele(r, e, { k: 'l', x: e.x, y: e.y, a, len: Math.min(230, d + 60), w: e.r * 2, tel: 0.4 / e.fast, st: 'charge', nohit: 1 }); } else walk(r, e, t.x, t.y, e.spd, dt); break;
    }
  } else if (e.st === 1) {
    if (e.ai === 'hop') { const k = clamp(1 - e.t / 0.8, 0, 1); e.x = e.jx + (e.gx - e.jx) * k; e.y = e.jy + (e.gy - e.jy) * k; e.z = Math.sin(k * Math.PI) * 46; }
    if (e.t <= 0) {
      e.z = 0;
      if (e.ai === 'duel' && !e.cut) { e.st = 2; e.t = 0.3; e.hitS = new Set(); ev(r, 'esw', e.id); }
      else if (e.ai === 'cura') { if (e.hl) { for (const q of r.en) if (q !== e && q.ai !== 'cura' && !q.dead && q.born <= 0 && hyp(q.x - e.x, q.y - e.y) < 190) { const v = Math.round(Math.min(q.max - q.hp, curve(D.MOB_HP, r.T) * 0.4)); if (v > 0) { q.hp += v; ev(r, 'fx', 'mend', r1(q.x), r1(q.y)); } } } else shoot(r, e.x, e.y - 10, atan(t.y - e.y, t.x - e.x), 150 * e.fast, { r: 7, foe: 1, dmg: e.atk * 0.8, col: e.m.spr.staff || e.m.spr.c2 || '#9affc8', st: 'orb' }); rest(e, 3); }
      else if (e.ai === 'charge' || e.ai === 'dive') { e.st = 2; e.t = e.ai === 'charge' ? 0.42 : 0.5; e.hitS = new Set(); ev(r, 'esw', e.id); }
      else if (e.ai === 'shoot') { const n = e.m.tri ? 3 : 1, A = atan(t.y - e.y, t.x - e.x); for (let i = 0; i < n; i++) shoot(r, e.x, e.y - 10, A + (i - (n - 1) / 2) * 0.3, 165 * e.fast, { r: 6, foe: 1, dmg: e.atk * 0.9, col: e.m.spr.c2 || '#ff7a4a', st: e.m.spr.wpn === 'arco' ? 'arrow' : 'orb' }); ev(r, 'esw', e.id); rest(e, 1.9); }
      else if (e.ai === 'bomb') { e.dead = true; ev(r, 'die', e.id, r1(e.x), r1(e.y), e.key, 0); }
      else { ev(r, 'esw', e.id); rest(e, e.ai === 'slam' ? 1.5 : e.ai === 'duel' ? 1.6 : e.ai === 'cast' ? 2.2 : e.ai === 'hop' ? 1.3 : 0.9); }
    }
  } else if (e.st === 2) {
    const v = e.ai === 'charge' ? 500 : e.ai === 'duel' ? 470 : 400; e.x += Math.cos(e.a) * v * dt; e.y += Math.sin(e.a) * v * dt;
    for (const p of r.players) if (!e.hitS.has(p.id) && hyp(p.x - e.x, p.y - e.y) < e.r + PR) { e.hitS.add(p.id); hitPlayer(r, p, e.atk * 1.1, e); }
    for (const s of r.sh) if (!s.down && !e.hitS.has('s' + s.id) && hyp(s.x - e.x, s.y - e.y) < e.r + 12) { e.hitS.add('s' + s.id); hitShadow(r, s, e.atk); }
    if (e.t <= 0 && e.ai === 'duel') { e.cut = 1; e.st = 1; e.t = 0.4; e.a = a; face(e, t); tele(r, e, { k: 'cone', x: e.x, y: e.y, r: e.r + 40, a, w: 2, tel: 0.4 / e.fast, st: 'claw' }); }
    else if (e.t <= 0) { rest(e, 1.7); e.st = 3; e.t = e.ai === 'charge' ? 0.75 : 0.15; }
  } else if (e.t <= 0) e.st = 0;
  ebound(r, e);
}
function rest(e, cd) { e.st = 3; e.t = 0.35; e.cd = cd * rnd(0.85, 1.25); }
function tele(r, e, z) { return addZone(r, { ...z, dmg: z.nohit ? 0 : e.atk, foe: z.nohit ? 0 : 1, src: e, col: '#ff5238', ...(z.nohit ? { k: 'warn', va: 0 } : {}) }); }
function ebound(r, e) {
  e.x = clamp(e.x, 20 + e.r, W - 20 - e.r); e.y = clamp(e.y, 34 + e.r, H - 18 - e.r * 0.5);
  if (!e.m.fly && !e.boss && !e.z) for (const b of r.ob) { const dx = e.x - b.x, dy = e.y - b.y, d = hyp(dx, dy) || 1, m = b.r + e.r * 0.7; if (d < m) { e.x = b.x + dx / d * m; e.y = b.y + dy / d * m; } }
}

// ---------- bosses ----------
function stepBoss(r, b, dt) {
  const ends = b.m.p3 ? [0.67, 0.34] : [0.5];
  if (b.hp < b.max * (ends[b.ph - 1] || 0)) { b.ph++; b.rage = 1; if (b.m.say?.[b.ph - 1]) ev(r, 'say', b.key, b.ph - 1); b.co = brain(r, b); b.wait = 1.1; b.mv = null; b.dash = null; b.z = 0; ev(r, 'rage', b.key, r1(b.x), r1(b.y)); ev(r, 'shake', 8); for (const s of r.shots) if (s.foe) s.life = 0; }
  const f = b.fast * (1 + 0.18 * Math.min(1.5, b.ph - 1)); b.wait -= dt * f;
  if (b.mv) b.mv(dt, f);
  if (!b.lock) face(b, b.tg);
  while (b.wait <= 0) { const n = b.co.next(); if (n.done) { b.co = brain(r, b); b.wait = 0.2; } else b.wait += n.value; }
}
const bt = (r, b) => { const L = alive(r); return L.length ? (b.tg && !b.tg.down && !b.tg.gone && Math.random() < 0.6 ? b.tg : pick(L)) : b.tg; };
function* brain(r, b) {
  let last = -1;
  while (true) {
    b.tg = bt(r, b); b.lock = false;
    // anda até perto, com pausa para o jogador respirar
    b.mv = (dt, f) => { const t = b.tg, d = hyp(t.x - b.x, t.y - b.y); if (d > (b.m.role === 'ranged' ? 170 : 74)) walk(r, b, t.x, t.y, b.spd * f, dt); else if (b.m.role === 'ranged' && d < 100) walk(r, b, 2 * b.x - t.x, 2 * b.y - t.y, b.spd * 0.7, dt); };
    b.stag = 0; yield rnd(0.9, 1.5) * (b.ph > 1 ? 0.75 : 1); b.mv = null;
    const L = b.ph === 3 ? [...b.m.p2, ...b.m.p3, ...b.m.p3] : b.ph === 2 ? [...b.m.p1, ...b.m.p2, ...b.m.p2] : b.m.p1; let i; do i = Math.floor(Math.random() * L.length); while (L.length > 1 && L[i] === last); last = L[i];
    ev(r, 'esw', b.id); yield* ATK[last[0]] ? ATK[last[0]](r, b, ...last.slice(1)) : (Z.MORE[last[0]] || Q.MOVES[last[0]])(r, b, last[1] || 1, F);
    if (Math.random() < 0.35) { b.stag = 1.3; b.lock = true; ev(r, 'fx', 'tired', b.id); yield 1.3; }
  }
}
const Zc = (r, b, x, y, R, tel, o = {}) => addZone(r, { k: 'c', x: clamp(x, 10, W - 10), y: clamp(y, 20, H - 10), r: R, tel: tel / b.fast, dmg: b.atk, foe: 1, src: b, col: '#ff5238', st: 'quake', ...o });
const bcol = b => b.m.spr.c2 || b.m.spr.halo || '#ff7a4a';
const bshot = (r, b, a, sp, o = {}) => shoot(r, b.x, b.y - b.r * 0.5, a, sp * (b.ph > 1 ? 1.1 : 1), { r: 7, foe: 1, dmg: b.atk * 0.65, col: bcol(b), st: 'orb', life: 6, ...o });
const aim = b => atan(b.tg.y - b.y, b.tg.x - b.x);
const ATK = {
  *slam(r, b) { b.lock = true; Zc(r, b, b.x, b.y, b.r + 72, 0.95); yield 0.95; ev(r, 'shake', 7); if (b.ph > 1) { const o = rnd(0, 1); for (let i = 0; i < 12; i++) bshot(r, b, o + i * TAU / 12, 140); } yield 0.45; },
  *leap(r, b, n = 1) { for (let q = 0; q < n; q++) { b.tg = bt(r, b); const x0 = b.x, y0 = b.y, x = clamp(b.tg.x, 60, W - 60), y = clamp(b.tg.y, 70, H - 60), T = 0.95; Zc(r, b, x, y, b.r + 50, T); let k = 0; b.mv = (dt, f) => { k = Math.min(1, k + dt * f / T); b.x = x0 + (x - x0) * k; b.y = y0 + (y - y0) * k; b.z = Math.sin(k * Math.PI) * 110; }; yield T; b.z = 0; b.mv = null; ev(r, 'shake', 8); yield 0.35; } },
  *dash(r, b, n = 1) {
    for (let q = 0; q < n; q++) {
      b.tg = bt(r, b); const a = aim(b), tel = q ? 0.48 : 0.7, len = 330; b.lock = false; face(b, b.tg); b.lock = true;
      addZone(r, { k: 'warn', x: b.x, y: b.y, a, len, w: b.r * 2, tel: tel / b.fast, col: '#ff5238', st: 'charge' }); yield tel;
      const hit = new Set(); b.mv = (dt, f) => { b.x += Math.cos(a) * 640 * dt * f; b.y += Math.sin(a) * 640 * dt * f; for (const p of r.players) if (!hit.has(p.id) && hyp(p.x - b.x, p.y - b.y) < b.r + PR) { hit.add(p.id); hitPlayer(r, p, b.atk, b); } }; ev(r, 'esw', b.id);
      yield 0.5; b.mv = null; yield 0.22;
    } yield 0.4;
  },
  *fan(r, b, n = 5, k = 1) { yield 0.45; for (let q = 0; q < k; q++) { const a = aim(b); for (let i = 0; i < n; i++) bshot(r, b, a + (i - (n - 1) / 2) * 0.24, 175); ev(r, 'esw', b.id); yield 0.42; } yield 0.3; },
  *ring(r, b, n = 14, k = 1) { yield 0.5; for (let q = 0; q < k; q++) { const o = q * Math.PI / n + rnd(0, 0.3); for (let i = 0; i < n; i++) bshot(r, b, o + i * TAU / n, 135); ev(r, 'esw', b.id); yield 0.65; } yield 0.2; },
  *spiral(r, b, n = 30) { b.lock = true; yield 0.5; let a = rnd(0, TAU); const s = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) { bshot(r, b, a, 130); bshot(r, b, a + Math.PI, 130); a += 0.31 * s; yield 0.085; } yield 0.4; },
  *homing(r, b, n = 4) { yield 0.4; for (let i = 0; i < n; i++) { bshot(r, b, aim(b) + rnd(-1.2, 1.2), 118, { home: 1.35, life: 4.2, r: 9, st: 'home' }); yield 0.22; } yield 0.6; },
  *rain(r, b, n = 6) { b.lock = true; yield 0.3; for (let i = 0; i < n; i++) { const t = bt(r, b), on = i % 2 === 0; Zc(r, b, t.x + (on ? rnd(-12, 12) : rnd(-140, 140)), t.y + (on ? rnd(-12, 12) : rnd(-140, 140)), 50, 1.0, { st: 'rain' }); yield 0.2; } yield 0.9; },
  *pools(r, b, n = 4) { yield 0.3; for (let i = 0; i < n; i++) { const t = bt(r, b); addZone(r, { k: 'pool', x: clamp(t.x + rnd(-110, 110), 50, W - 50), y: clamp(t.y + rnd(-110, 110), 60, H - 50), r: 44, tel: 0.9, dur: 5, dmg: b.atk * 0.4, foe: 1, col: bcol(b), st: 'pool' }); yield 0.16; } yield 0.6; },
  *summon(r, b, key, n = 2) { yield 0.5; const have = r.en.filter(e => e.add && !e.dead).length; n = Math.min(Math.round(n * (1 + 0.3 * (r.n - 1))), 6 - have); for (let i = 0; i < n; i++) { const e = spawn(r, key, { add: 1 }); e.hp = e.max *= 0.6; } yield 0.6; },
  *laser(r, b, n = 2) { b.lock = true; const s = Math.random() < 0.5 ? 1 : -1, a = aim(b) + 0.7 * -s; for (let i = 0; i < n; i++) addZone(r, { k: 'beam', x: b.x, y: b.y, a: a + i * TAU / n, len: 900, w: 24, tel: 1, dur: 2.2, va: 0.62 * s * (b.ph > 1 ? 1.15 : 1), dmg: b.atk * 0.8, foe: 1, srcId: b.id, col: bcol(b), st: 'beam' }); yield 3.4 * b.fast; yield 0.3; },
  *gap(r, b, n = 1) { b.lock = true; yield 0.2; for (let i = 0; i < n; i++) { addZone(r, { k: 'wave', x: b.x, y: b.y, a: aim(b) + rnd(-1.1, 1.1), gap: 1.05, tel: 0.75, v: 190, dmg: b.atk * 0.9, foe: 1, col: bcol(b), st: 'wave' }); yield 0.95; } yield 0.9; },
  *cross(r, b, n = 4) { yield 0.2; for (let i = 0; i < n; i++) { const t = bt(r, b), v = i % 2; addZone(r, { k: 'l', x: v ? t.x : 0, y: v ? 0 : t.y, a: v ? Math.PI / 2 : 0, len: v ? H : W, w: 52, tel: 0.95 / b.fast, dmg: b.atk * 0.9, foe: 1, src: null, col: '#ff5238', st: 'slash' }); yield 0.36; } yield 0.9; },
  *blink(r, b, n = 1) { for (let q = 0; q < n; q++) { b.tg = bt(r, b); ev(r, 'fx', 'blink', r1(b.x), r1(b.y)); const a = rnd(0, TAU), d = b.r + 48; b.x = clamp(b.tg.x + Math.cos(a) * d, 60, W - 60); b.y = clamp(b.tg.y + Math.sin(a) * d, 70, H - 60); ev(r, 'fx', 'blink', r1(b.x), r1(b.y)); b.lock = false; face(b, b.tg); b.lock = true; addZone(r, { k: 'cone', x: b.x, y: b.y, r: b.r + 78, a: aim(b), w: 2.2, tel: 0.62 / b.fast, dmg: b.atk, foe: 1, src: b, col: '#ff5238', st: 'claw' }); yield 0.62; ev(r, 'esw', b.id); yield 0.3; } yield 0.3; },
  // corredores: metade das faixas explode, depois a outra metade
  *grid(r, b, n = 1) { b.lock = true; yield 0.2; for (let i = 0; i < n; i++) { const v = Math.random() < 0.5, S = v ? W : H, w = 90, o = rnd(0, w); for (let q = 0; q < 2; q++) { for (let u = o - w * 2 + q * w; u < S + w; u += w * 2) addZone(r, { k: 'l', x: v ? u + w / 2 : 0, y: v ? 0 : u + w / 2, a: v ? Math.PI / 2 : 0, len: v ? H : W, w: w - 8, tel: (1.05 + q * 0.8) / b.fast, dmg: b.atk * 0.85, foe: 1, src: null, col: '#ff5238', st: 'slash' }); } yield 2 * b.fast; } yield 0.5; },
  // jaula: um anel fecha em volta do alvo, com uma saída, e o centro explode depois
  *cage(r, b, n = 9) { const t = bt(r, b), x = t.x, y = t.y, o = rnd(0, TAU), m = n + 2; yield 0.15; for (let i = 0; i < n; i++) { const a = o + i * TAU / m; Zc(r, b, x + Math.cos(a) * 128, y + Math.sin(a) * 128, 40, 0.95 + i * 0.03, { st: 'rain' }); } Zc(r, b, x, y, 104, 1.75); yield 1.75; ev(r, 'shake', 6); yield 0.6; },
  // rajada em estrela que gira a cada disparo
  *burst(r, b, n = 3) { yield 0.45; const o = rnd(0, TAU); for (let i = 0; i < n; i++) { for (let q = 0; q < 6; q++) for (const v of [115, 160, 205]) bshot(r, b, o + i * 0.3 + q * TAU / 6, v); ev(r, 'esw', b.id); yield 0.75; } yield 0.4; },
  // golpe largo de lâmina gigante, um lado e depois o outro
  *sweep(r, b, n = 2) { for (let q = 0; q < n; q++) { b.tg = bt(r, b); b.lock = false; face(b, b.tg); b.lock = true; const a = aim(b) + (q % 2 ? 0.35 : -0.35), T = q ? 0.62 : 0.85; addZone(r, { k: 'cone', x: b.x, y: b.y, r: b.r + 145, a, w: 2.5, tel: T / b.fast, dmg: b.atk * 1.1, foe: 1, src: b, col: '#ff5238', st: 'claw' }); yield T; ev(r, 'esw', b.id); ev(r, 'shake', 5); const x0 = Math.cos(a), y0 = Math.sin(a); b.mv = dt => { b.x += x0 * 150 * dt; b.y += y0 * 150 * dt; }; yield 0.25; b.mv = null; } yield 0.45; },
  // portais se abrem em volta e cada um solta uma lança reta
  *gates(r, b, n = 5) { b.lock = true; yield 0.35; for (let i = 0; i < n; i++) { const t = bt(r, b), a = rnd(0, TAU), d = rnd(210, 290), x = clamp(t.x + Math.cos(a) * d, 30, W - 30), y = clamp(t.y + Math.sin(a) * d, 50, H - 30), k = atan(t.y - y, t.x - x) + (i % 3 ? 0 : rnd(-0.25, 0.25)); ev(r, 'fx', 'gate', r1(x), r1(y)); addZone(r, { k: 'l', x, y, a: k, len: 700, w: 34, tel: 0.95 / b.fast, dmg: b.atk * 0.9, foe: 1, src: b, col: bcol(b), st: 'lance' }); yield 0.24; } yield 0.95; },
  // metade da arena some, depois a outra metade
  *halves(r, b, n = 1) { b.lock = true; yield 0.25; for (let i = 0; i < n; i++) { const v = i % 2 === 0, f = Math.random() < 0.5 ? 1 : 0; for (let q = 0; q < 2; q++) { const u = (f + q) % 2; addZone(r, { k: 'l', x: v ? 0 : W * (0.25 + u * 0.5), y: v ? H * (0.25 + u * 0.5) : 0, a: v ? 0 : Math.PI / 2, len: v ? W : H, w: (v ? H : W) / 2 - 6, tel: (1.75 + q * 1.15) / b.fast, dmg: b.atk * 1.15, foe: 1, src: b, col: bcol(b), st: 'half' }); } yield 1.75; ev(r, 'shake', 6); yield 1.15; ev(r, 'shake', 6); yield 0.45; } yield 0.3; },
  // fileira de flechas que varre a arena de um lado ao outro
  *volley(r, b, n = 7) { yield 0.35; const v = Math.random() < 0.5, s = Math.random() < 0.5, S = v ? W : H, w = S / n; for (let i = 0; i < n; i++) { const u = (s ? i : n - 1 - i) * w + w / 2; addZone(r, { k: 'l', x: v ? u : 0, y: v ? 0 : u, a: v ? Math.PI / 2 : 0, len: v ? H : W, w: w - 6, tel: 0.9 / b.fast, dmg: b.atk * 0.85, foe: 1, src: null, col: '#ff5238', st: 'arrows' }); yield 0.2; } yield 1; },
  // espadas se fincam em volta do alvo e depois voam para o meio
  *blades(r, b, n = 9) { const t = bt(r, b), x = t.x, y = t.y, o = rnd(0, TAU), P = []; yield 0.3; for (let i = 0; i < n; i++) { const a = o + i * TAU / n, R = 150 + (i % 2) * 34, X = clamp(x + Math.cos(a) * R, 26, W - 26), Y = clamp(y + Math.sin(a) * R, 40, H - 26); P.push([X, Y]); Zc(r, b, X, Y, 27, 0.55 + i * 0.03, { st: 'sword', dmg: b.atk * 0.7 }); } yield 1.05 + n * 0.03; for (const [X, Y] of P) { const q = bt(r, b); shoot(r, X, Y - 8, atan(q.y - Y, q.x - X) + rnd(-0.12, 0.12), 215, { r: 7, foe: 1, dmg: b.atk * 0.6, col: bcol(b), st: 'blade', life: 4 }); yield 0.05; } ev(r, 'esw', b.id); yield 0.8; },
  // cópias cercam o alvo e atacam uma depois da outra
  *mirror(r, b, n = 4) { b.tg = bt(r, b); const t = b.tg, o = rnd(0, TAU), x = t.x, y = t.y; ev(r, 'fx', 'blink', r1(b.x), r1(b.y)); for (let i = 0; i < n; i++) { const a = o + i * TAU / n, X = clamp(x + Math.cos(a) * 185, 40, W - 40), Y = clamp(y + Math.sin(a) * 185, 60, H - 40), T = 0.85 + i * 0.16; if (i) ev(r, 'ghost', b.key, r1(X), r1(Y), r1(T / b.fast), X > x ? -1 : 1); else { b.x = X; b.y = Y; b.fl = X > x ? -1 : 1; b.lock = true; } addZone(r, { k: 'l', x: X, y: Y, a: atan(y - Y, x - X), len: 370, w: 40, tel: T / b.fast, dmg: b.atk * 0.9, foe: 1, src: b, col: bcol(b), st: 'slash' }); } yield 0.9 + n * 0.16; ev(r, 'esw', b.id); yield 0.4; },
  // dois ponteiros giram a partir do centro da arena
  *clock(r, b, n = 1) { b.lock = true; const s = Math.random() < 0.5 ? 1 : -1, a = aim(b); for (let i = 0; i < n; i++) for (const [len, va, w] of [[900, 0.42, 22], [300, 0.95, 26]]) addZone(r, { k: 'beam', x: W / 2, y: H / 2, a: a + Math.PI / 2 + i * Math.PI + (len < 500 ? 1.6 : 0), len, w, tel: 1.15, dur: 4.6, va: va * s, dmg: b.atk * 0.75, foe: 1, col: bcol(b), st: 'beam' }); yield 1.4; for (let q = 0; q < 3; q++) { for (let i = -1; i < 2; i++) bshot(r, b, aim(b) + i * 0.3, 150); ev(r, 'esw', b.id); yield 1.3; } yield 0.6; },
  *pull(r, b) { b.lock = true; addZone(r, { k: 'pull', x: b.x, y: b.y, r: 210, tel: 0, dur: 1.7, col: bcol(b), st: 'pull' }); Zc(r, b, b.x, b.y, 118, 1.95); yield 1.95 * b.fast; ev(r, 'shake', 9); const o = rnd(0, 1); for (let i = 0; i < 10; i++) bshot(r, b, o + i * TAU / 10, 130); yield 0.5; }
};

// ---------- bênçãos ----------
export function rollBoons(r, p) {
  const out = [], rare = !!r.rare, pool = Object.keys(D.BOONS).filter(k => (p.bl[k] || 0) < D.BOONS[k].max && !(k === 'cura' && p.hp > p.max * 0.8) && !(k === 'legiao' && !p.st.team.length) && !(k === 'eco' && p.st.neo) && !(k === 'fenix' && p.bl.fenix));
  while (out.length < Math.min(3, pool.length)) { const x = Math.random(), rar = rare ? x < 0.25 ? 2 : 1 : x < 0.07 ? 2 : x < 0.36 ? 1 : 0, L = pool.filter(k => D.BOONS[k].r === rar && !out.includes(k)); if (L.length) out.push(pick(L)); else if (rare && !pool.some(k => D.BOONS[k].r && !out.includes(k))) break; }
  return out;
}
export function giveBoon(r, p, k) {
  if (!D.BOONS[k]) return; p.bl[k] = (p.bl[k] || 0) + 1;
  if (k === 'cura') { delete p.bl.cura; heal(r, p, p.max * 0.45); }
  if (k === 'vigor') { const o = p.max; p.max = boonsMax(p); p.hp += p.max - o; }
  if (k === 'passo') p.dodge++;
}
export function chooseBoon(r, pid, i) {
  const o = r.offers[pid], p = byId(r, pid); if (!o || !p || !o[i]) return;
  giveBoon(r, p, o[i]); if (r.wx && Z.owes(r)) { if ((p.bl[o[i]] || 0) < D.BOONS[o[i]].max || o[i] === 'cura') { giveBoon(r, p, o[i]); ev(r, 'boon2', pid, o[i]); } Z.charge(r, p, i, F); } delete r.offers[pid]; ev(r, 'boon', pid, o[i]);
}
function boonDue(r) { if (r.neo?.pl === 'velho') return false; if (r.kind) return Q.boon(r); if (port(r)) return true; if (r.mode === 'queda' || r.neo?.pl === 'rito') return false; return r.wave % 2 === 0; }

// ---------- fluxo ----------
function fightStart(r) {
  r.state = 'fight'; r.pulse = 0; r.t0 ??= r.t;
  for (const p of r.players) if (p.bl.escudo && !p.down) { p.shield = p.max * 0.18 * p.bl.escudo; p.shT = 999; }
}
// Boss da semana: tempo de luta mais 2 s por golpe levado, em milissegundos.
export const weekScore = (r, p) => Math.round(((r.t1 ?? r.t) - (r.t0 || 0) + 2 * p.hurts) * 1000);
export function step(r, dt) {
  if (r.slow > 0) { r.slow -= dt; dt *= 0.3; }
  r.t += dt; r.stT -= dt;
  if (r.wx?.fz > 0 && r.state === 'fight') { Z.thaw(r, dt, F); return; }
  for (const p of r.players) stepPlayer(r, p, dt);
  for (const s of r.sh) stepShadow(r, s, dt); if (r.sh.some(s => s.dead)) r.sh = r.sh.filter(s => !s.dead);
  if (r.state === 'fight' || r.state === 'bossin') {
    if (r.still > 0 && (r.still -= dt) <= 0) shatter(r);
    for (const e of r.en) if (r.still > 0 && e.born <= 0) { if (e.hit > 0) e.hit -= dt; } else { const x = e.x, y = e.y; stepEnemy(r, e, dt); const k = Math.min(1, dt * 9); e.vx = (e.vx || 0) * (1 - k) + (e.x - x) / dt * k; e.vy = (e.vy || 0) * (1 - k) + (e.y - y) / dt * k; } // velocidade média, para a mira antecipar
    if (!(r.still > 0)) for (let i = 0; i < r.en.length; i++) for (let j = i + 1; j < r.en.length; j++) { const a = r.en[i], b = r.en[j]; if (a.boss || b.boss) continue; const dx = a.x - b.x, dy = a.y - b.y, d = hyp(dx, dy) || 1, m = (a.r + b.r) * 0.9; if (d < m) { const k = (m - d) * 0.5 * Math.min(1, dt * 10); a.x += dx / d * k; a.y += dy / d * k; b.x -= dx / d * k; b.y -= dy / d * k; } }
    if (r.night && r.state === 'fight' && !(r.still > 0)) stepNight(r, dt);
    if (r.wx && r.state === 'fight' && !(r.still > 0)) Z.stepWorld(r, dt, F); if (r.kind && r.state === 'fight' && !(r.still > 0)) Q.world(r, dt, F);
    stepShots(r, dt); stepZones(r, dt);
    if (r.en.some(e => e.dead)) r.en = r.en.filter(e => !e.dead);
  } else if (r.still > 0) { r.still = 0; ev(r, 'still', 0, 0, 0, 1); } else if (r.shots.length || r.zones.length) { if (r.state !== 'bossout') { r.shots = []; r.zones = []; ev(r, 'clr'); } }

  // Na festa, cair cedo não encerra nada: o caçador se levanta e a Ruína chega.
  if (r.mode === 'queda' && r.state === 'fight' && !r.boss && r.players.every(p => p.down || p.gone)) { for (const p of r.players) if (!p.gone) { p.down = false; p.hp = Math.round(p.max * 0.6); p.ifr = 2; } for (const e of [...r.en]) kill(r, e, null); r.queue = []; }
  if (r.mode === 'queda' && r.state === 'fight' && r.boss && ((r.fallT -= dt) <= 0 || r.players.every(p => p.down))) { if (r.fallT <= 0) for (const p of r.players) if (!p.down) { p.hp = 0; p.down = true; ev(r, 'down', p.id, r1(p.x), r1(p.y)); } r.state = 'won'; r.fell = 1; ev(r, 'fell'); return; }
  if (r.state !== 'won' && r.state !== 'lost' && r.players.every(p => p.down || p.gone)) { if (r.neo) NF.lost(r); r.state = 'lost'; r.stT = 1.6; ev(r, 'lost'); return; }
  switch (r.state) {
    case 'ready': if (r.stT <= 0) { if (r.bossKey) { r.state = 'bossin'; r.stT = 2; spawnBoss(r, r.bossKey); } else { fightStart(r); ev(r, 'wave', r.wave, r.floor); } } break;
    case 'bossin': if (r.stT <= 0) fightStart(r); break;
    case 'fight': {
      if (r.kind && Q.fight(r, dt, F)) break;
      if (r.boss) { if (r.mode === 'queda' && r.fallT < 30 && r.boss.ph < 2) { r.boss.ph = 2; r.boss.rage = 1; ev(r, 'say', 'ruina', 1); ev(r, 'rage', 'ruina', r1(r.boss.x), r1(r.boss.y)); r.boss.atk *= 2; }
        if (r.boss2 && (r.boss.dead || r.boss2.dead)) { const L = r.boss.dead ? r.boss2.dead ? null : r.boss2 : r.boss; if (L) { (r.felled ||= []).push(L === r.boss ? r.boss2.key : r.boss.key); r.boss = L; r.boss2 = null; L.fast *= 1.15; L.atk *= 1.1; hush(r, L); L.co = brain(r, L); L.wait = 1.2; L.mv = null; L.z = 0; ev(r, 'rage', L.key, r1(L.x), r1(L.y)); ev(r, 'mourn', L.key); ev(r, 'shake', 8); } else r.boss2 = null; }
        if (r.boss.dead) { r.t1 = r.t; const b = r.boss; r.boss = null; r.lastBoss = b.key; if (r.back) r.back = []; if (r.wx) { r.wx.gv = 0; r.wx.sh = 0; r.wx.warn = 0; } for (const e of r.en) if (!e.dead) { e.dead = true; ev(r, 'die', e.id, r1(e.x), r1(e.y), e.key, 0); } r.en = []; r.shots = []; r.zones = []; ev(r, 'clr'); r.state = 'bossout'; r.stT = 2.2; if (!r.co) r.slow = 0.5; } break; }
      r.pulse -= dt; const live = r.things ? r.en.filter(e => !e.thing).length : r.en.length;
      if (r.obj) {
        if (r.queue.length && (live <= 2 || r.pulse <= 0)) { for (const k of r.queue.shift()) spawn(r, k); r.pulse = 8; }
        else if (!r.queue.length && live < 3 && r.pulse <= 0) { const L = r.ros || D.PORTAL_MOBS[r.tier]; for (let i = 0; i < 2 + r.n; i++) spawn(r, L[i % 2], { add: 1 }); r.pulse = 6; }
        if (!r.wx) stepMark(r, dt); break;
      }
      if (r.mode === 'queda' && r.t - r.t0 > 38 && live) { for (const e of [...r.en]) kill(r, e, null); r.queue = []; break; } // a Ruína não espera
      if (r.queue.length && (live === 0 || (live <= 2 && r.pulse <= 5) || r.pulse <= 0)) { for (const k of r.queue.shift()) spawn(r, k); r.pulse = 8; }
      else if (!r.queue.length && live === 0) endWave(r);
      break;
    }
    case 'bossout': if (r.stT <= 0) { if ((port(r) || duel(r)) && !(r.kind && r.wave <= r.waves)) { r.state = 'won'; ev(r, 'won', r.lastBoss); } else endWave(r); } break;
    case 'clear': if (r.stT <= 0) { if (boonDue(r)) { r.state = 'bless'; r.stT = 16; for (const p of r.players) if (!p.gone) { if (p.down) { p.down = false; p.hp = Math.round(p.max * 0.3); } const o = rollBoons(r, p); if (o.length) r.offers[p.id] = o; } ev(r, 'bless'); } else next(r); } break;
    case 'path': if (!r.paths) go(r); else if (r.co && r.stT <= 0) { Q.choose(r, 0, F); go(r); } break;
    case 'bless': if (r.co && r.stT <= 0) for (const id in r.offers) chooseBoon(r, r.players.find(p => String(p.id) === id).id, 0); if (!Object.keys(r.offers).length) next(r); break;
  }
}
function endWave(r) {
  r.state = 'clear'; r.stT = 0.9; if (r.neo) r.kind ? NF.pay(r) : NF.floorDone(r); else if (r.kind) Q.pay(r); ev(r, 'clear', r.wave, r.floor);
  for (const p of r.players) if (!p.gone) { if (!p.down) heal(r, p, p.max * (port(r) ? 0.1 : 0.07), true); if (!port(r) && r.mode !== 'queda') p.loot.floors++; if (p.shT > 500) p.shield = 0; }
  if (r.neo?.pl === 'velho' && r.wave >= r.waves) { r.state = 'won'; ev(r, 'won', null); }
  if (r.mode === 'castle' && r.floor >= D.CASTLES[r.castle].floors) { r.state = 'won'; ev(r, 'won', r.lastBoss); }
}
const POT_FLOORS = 10;
function sip(r, p) {
  p.loot.pots++; for (const k in p.pot) if (p.pot[k][1] < p.loot.pots) { if (k === 'forca') p.st.atk /= p.pot[k][0]; else p[k === 'exp' ? 'kExp' : 'kCash'] = 1; delete p.pot[k]; ev(r, 'pot', p.id, k); }
}
function next(r) { for (const p of r.players) if (!p.gone && !r.neo && p.loot.floors && p.loot.floors % POT_FLOORS === 0) sip(r, p); if (r.kind && Q.fork(r)) { r.state = 'path'; r.stT = 14; ev(r, 'fork'); return; } go(r); }
export function choosePath(r, i) { if (r.state === 'path') Q.choose(r, i, F); }
function go(r) { for (const o of r.orbs) ev(r, 'orbx', o.id, r.players[0].id); r.orbs = []; planWave(r); r.state = 'ready'; r.stT = r.bossKey ? 0.9 : 1.1; ev(r, 'next', r.wave, r.floor, r.bossKey); }
// O que o motor empresta para as regiões da Ruína e da Origem.
const F = { ev, cool, fill, kill, endWave, brain: (r, b) => brain(r, b), spawnBoss: (r, k, t) => { const a = r.duo; r.duo = null; const b = r.boss; spawnBoss(r, k, t); r.duo = a; r.boss = b; r.boss2.hp = r.boss2.max *= 0.45; ev(r, 'boss', k); }, addZone, shoot, spawn: (r, k, o) => spawn(r, k, o), hitEnemy, hitPlayer, heal, bound, pAtk, hush, rest, bt, Zc, aim, bcol, bshot, face, addShadow, Aim, done: markDone };

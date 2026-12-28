// As missões: jeitos diferentes de fechar um portal. Caçada, Fuga, Expedição, Coliseu e Colosso.
// Roda no celular e no servidor. Conversa com o motor por `f`, como ruin.js.
// r.kind: qual delas. r.q: o que ela precisa lembrar. r.mi: a missão da história, quando é uma. r.tw: o que muda no lugar.
import * as D from './data.js';
import { clamp, rnd, pick } from './rules.js';
import { W, H, PR } from './engine.js';
import * as NF from './neofight.js';

const TAU = Math.PI * 2, { hypot: hyp, atan2: atan, cos, sin, max, min, abs, round, floor } = Math, r1 = v => round(v * 10) / 10;
const alive = r => r.players.filter(p => !p.down && !p.gone);
const hash = (a, b = 0) => { let x = Math.imul(a + 17, 374761393) + Math.imul(b + 5, 668265263); x = Math.imul(x ^ x >>> 13, 1274126177); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
export const KIND = {
  onda: { n: 'Portal', d: 'Ondas de inimigos e um boss no fim.', s: 'Lute até o fim', c: '#62f0c4' },
  caca: { n: 'Caçada', d: 'O boss foge ferido. Siga o rastro por três lugares e encurrale ele.', s: 'Persiga o boss', c: '#ff8a5a' },
  fuga: { n: 'Fuga', d: 'O chão anda e o boss vem atrás. Corra, passe pelas brechas e vire para lutar no fim.', s: 'Corra sem parar', c: '#ffd24a' },
  exped: { n: 'Expedição', d: 'Cinco salas. A cada uma você escolhe a próxima: luta, tesouro, risco ou descanso.', s: 'Escolha o caminho', c: '#b58cff' },
  coliseu: { n: 'Coliseu', d: 'Três duelos seguidos na frente da plateia. Lute bonito e ela joga presentes.', s: 'Duelos', c: '#ff5a72' },
  colosso: { n: 'Colosso', d: 'Grande demais para cair de uma vez. Quebre as mãos e acerte o peito quando ele abrir.', s: 'Quebre por partes', c: '#6fdcff' }
};
export const ROOMS = {
  luta: { n: 'Emboscada', d: 'Luta comum. Ganha uma bênção.', i: 'sword', c: '#ff8a5a' },
  elite: { n: 'Guarda de elite', d: 'Poucos e fortes. A bênção vem rara.', i: 'crown', c: '#ffd24a' },
  tesouro: { n: 'Sala do tesouro', d: 'Quebre os baús antes do tempo acabar. Sem bênção.', i: 'bag', c: '#ffb347' },
  risco: { n: 'Pacto', d: 'Os inimigos ficam 15% mais fortes até o fim. O saque sobe 30%.', i: 'skull', c: '#ff4a6a' },
  descanso: { n: 'Fogueira', d: 'Recupera metade da vida. Sem luta e sem bênção.', i: 'camp', c: '#8affb0' },
  selo: { n: 'Selo aberto', d: 'Segure o círculo enquanto eles não param de chegar.', i: 'portal', c: '#6fdcff' },
  escuro: { n: 'Sala sem luz', d: 'Você só enxerga em volta de si. O saque sobe 15%.', i: 'lua', c: '#8f8cff' },
  covil: { n: 'Covil', d: 'O boss.', i: 'skull', c: '#ff5238' }
};
const PAY = { onda: 1.05, caca: 1.2, fuga: 1.2, exped: 1.5, coliseu: 1.4, colosso: 1.25 };
export const isRun = r => !!r.kind;
export const mission = r => r.mi == null ? null : D.MIS[r.tier]?.[r.mi] || null;
// O que já dá para escolher num portal comum.
export const open = (S, q) => q > D.ORI_LAST ? [] : q === 0 && (S.portals[0]?.c || 0) < 2 ? ['onda'] : ['onda', 'caca', 'fuga', 'exped'];

// O que foi pedido, já conferido: nas regiões do Último Rank vale a missão; nas outras, só os jeitos que existem lá. {} é o portal de sempre.
export function want(o) { if (o.mode && o.mode !== 'portal' || o.night) return {}; const L = D.MIS[o.tier]; if (L) { const mi = clamp(floor(+o.mi || 0), 0, L.length - 1); return { kind: L[mi].k, mi }; } return ['caca', 'fuga', 'exped'].includes(o.kind) ? { kind: o.kind } : {}; }
// ---------- começo ----------
export function init(r, o) {
  const k = o.kind; r.kind = k; r.mi = o.mi ?? null; const M = mission(r); r.tw = M?.tw || ''; r.q = {}; r.obj = null;
  r.target = M?.boss || r.neo && 'golem' || pick(D.PORTAL_BOSS[r.tier]); r.waves = { onda: 3, caca: 2, fuga: 2, exped: 5, coliseu: 2, colosso: 1 }[k]; r.room = k === 'exped' ? 'luta' : ''; r.risk = 0; r.trod = ['luta'];
}
const ros = r => r.ros || D.PORTAL_MOBS[r.tier];
export const mulOf = r => (PAY[r.kind] || 1) * (1 + 0.3 * (r.risk || 0)) * (r.room === 'escuro' ? 1.15 : 1);
// Um lugar novo: pedras e cantos mudam de posição.
export function scene(r, f) {
  const L = [], n = 4 + floor(rnd(0, 4)); for (let i = 0; i < 40 && L.length < n; i++) { const x = rnd(80, W - 80), y = rnd(110, H - 110), R = rnd(17, 25); if (hyp(x - W / 2, y - H * 0.72) < 130 || hyp(x - W / 2, y - H * 0.35) < 120 || L.some(b => hyp(b.x - x, b.y - y) < 160)) continue; L.push({ x: round(x), y: round(y), r: round(R), v: floor(rnd(0, 3)) }); }
  r.ob = L; r.base = null; r.arena = (r.arena || 0) + 1; for (const p of r.players) if (!p.gone) { p.x = W / 2 + (p.slot % 2 ? 34 : -34) * (p.slot ? 1 : 0); p.y = H * 0.74 + (p.slot > 1 ? 28 : 0); p.ifr = max(p.ifr, 1.2); f.ev(r, 'tp', p.id, r1(p.x), r1(p.y)); } for (const s of r.sh) { const p = r.players.find(q => q.id === s.own); if (p) { s.x = p.x + rnd(-50, 50); s.y = p.y + rnd(20, 50); } }
  r.en = []; r.shots = []; r.zones = []; f.ev(r, 'clr'); f.ev(r, 'arena', L, r.arena);
}

// ---------- cada etapa ----------
export function plan(r, f) {
  const w = r.wave, last = w > r.waves, q = r.q, k = r.kind, M = mission(r), roster = ros(r); r.things = 0; if (k === 'mina') return NF.planMina(r, f); // o relógio da mina já está contando
  q.trail = 0; q.v = 0; q.t = 0; if (r.risk) r.T += 0; const boss = b => { r.bossKey = b; r.total = 0; };
  if (k === 'caca') { if (w > 1) scene(r, f); q.pk = 5; boss(r.target); }
  else if (k === 'fuga') { if (last) { scene(r, f); return boss(r.target); } q.dist = q.dist || 0; q.from = q.dist; q.need = 2700 + 600 * (w - 1); q.v = 84 + 14 * w; q.sp = 1; q.sl = 3; r.total = 16; r.base ||= r.ob.map(b => ({ ...b })); }
  else if (k === 'exped') { if (w > 1) scene(r, f); if (last) { r.room = 'covil'; return boss(r.target); } room(r, f, roster); }
  else if (k === 'coliseu') { const C = M?.duels || r.duels || ['campfogo', 'camplanca', 'campsombra', 'campcoroa']; if (w === 1) boss(C[0]); else if (w === 2) { boss(C[1]); r.duo = C[2]; } else boss(r.target || C[3]); q.fav ??= 20; }
  else if (k === 'colosso') { if (last) { scene(r, f); return boss(r.target); } f.fill(r, roster, 12); }
  else { if (last) return boss(r.target); f.fill(r, roster, 9 + 2 * w); }
}
function room(r, f, roster) {
  const k = r.room, w = r.wave; r.rare = k === 'elite' || k === 'risco' ? 1 : 0;
  if (k === 'risco') r.risk++;
  if (k === 'tesouro') { r.q.t = 13; const L = []; for (let i = 0; i < 6 + r.n; i++) { let x, y, n = 0; do { x = rnd(90, W - 90); y = rnd(140, H - 160); } while (++n < 40 && (L.some(z => hyp(z[0] - x, z[1] - y) < 120) || r.ob.some(b => hyp(b.x - x, b.y - y) < b.r + 40))); L.push([x, y]); const e = f.spawn(r, 'bau', { x, y, add: 1 }); e.thing = 1; } r.things = L.length; r.total = 0; }
  else if (k === 'descanso') { r.q.t = 2.6; r.total = 0; }
  else if (k === 'selo') { const x = rnd(180, W - 180), y = rnd(260, H - 300); r.obj = { k: 20, x: round(x), y: round(y), r: 84, p: 0 }; f.fill(r, roster, 8 + w); }
  else { f.fill(r, roster, k === 'elite' ? 6 : 8 + w); if (k === 'elite') r.queue = r.queue.map(L => L.map((z, i) => i < 2 && z[0] !== '*' && D.MOBS[z].hp < 2 ? '*' + z : z)); }
}
export const boon = r => r.kind !== 'exped' || !['tesouro', 'descanso'].includes(r.room);
// Depois de cada sala da Expedição: para onde agora?
export function fork(r) {
  if (r.kind !== 'exped' || r.wave >= r.waves) return false; const pool = ['luta', 'elite', 'tesouro', 'risco', 'selo', 'escuro'], hurt = alive(r).some(p => p.hp < p.max * 0.75), out = [];
  if (hurt || Math.random() < 0.35) if (r.room !== 'descanso') out.push('descanso'); while (out.length < 3) { const k = pick(pool); if (!out.includes(k) && k !== r.room && !(k === 'tesouro' && r.trod.filter(z => z === k).length > 1)) out.push(k); }
  r.paths = out.sort(() => Math.random() - 0.5); return true;
}
export function choose(r, i, f) { const k = r.paths?.[i]; if (!k) return false; r.room = k; r.trod.push(k); r.paths = null; f?.ev(r, 'path', k); return true; }

// ---------- o que passa a cada instante ----------
const EDGE = 96; // a boca de quem vem atrás começa aqui, contando de baixo
export const rowAt = (r, n) => ({ y: r.q.dist - n * 560 + 40, g: 130 + hash(n, r.tier) * (W - 260) });
export const rows = r => { const L = []; if (r.kind === 'fuga' && r.q.v) for (let n = max(1, floor((r.q.dist - H) / 560)); n <= floor(r.q.dist / 560) + 1; n++) { if (n * 560 < r.q.from + 300) continue; const z = rowAt(r, n); if (z.y > -40 && z.y < H + 30) L.push({ ...z, n }); } return L; };
// O chão andando: a mesma conta no celular e no servidor.
export function scroll(r, dt) {
  const q = r.q; if (!q?.v || r.state !== 'fight') return; const d = q.v * dt; q.dist += d;
  if (r.base) r.ob.forEach((b, i) => { const z = r.base[i], s = z.y + q.dist, n = floor((s + 80) / (H + 160)); b.y = s - n * (H + 160); b.x = n ? 70 + hash(i, n) * (W - 140) : z.x; });
  for (const z of r.zones) if (!z.srcId && z.k !== 'tide') z.y += d; for (const o of r.orbs) o.y += d; for (const s of r.shots) s.y += d * 0.5;
}
export function drift(r, p, vx, vy) { return r.q?.v && r.state === 'fight' && !(p.dashT > 0) ? [vx, vy + r.q.v * 0.62] : [vx, vy]; }
const atkOf = r => D.curve(D.MOB_ATK, r.T) * r.ease * (1 + 0.08 * (r.n - 1)) * (1 + 0.15 * (r.risk || 0));

export function world(r, dt, f) {
  const ps = alive(r), q = r.q; if (!ps.length) return;
  if (r.tw === 'raio' && (q.ry = (q.ry ?? 3) - dt) <= 0) { q.ry = r.boss ? 3.4 : 2.4; const p = pick(ps); for (let i = 0; i < 3; i++) f.addZone(r, { k: 'c', x: clamp(p.x + (i ? rnd(-170, 170) : p.mx * 40), 20, W - 20), y: clamp(p.y + (i ? rnd(-170, 170) : p.my * 40), 40, H - 20), r: 46, tel: 1.05 + i * 0.14, dmg: atkOf(r) * 1.1, foe: 1, col: '#ff5238', st: 'q:raio' }); }
  if (r.tw === 'papel' && (q.pp = (q.pp ?? 4) - dt) <= 0) { q.pp = 5.5; const v = Math.random() < 0.5, p = pick(ps); f.addZone(r, { k: 'l', x: v ? p.x : 0, y: v ? 0 : p.y, a: v ? Math.PI / 2 : 0, len: v ? H : W, w: 96, tel: 1.35, dmg: atkOf(r) * 1.1, foe: 1, col: '#ff5238', st: 'q:rip' }); }
  if (r.kind === 'coliseu') { // a plateia
    const seen = ps.reduce((s, p) => s + p.loot.perfect, 0), hurt = r.players.reduce((s, p) => s + p.hurts, 0), hit = r.boss ? 1 - r.boss.hp / r.boss.max : 0; if (q.b !== r.boss?.id) { q.b = r.boss?.id; q.h0 = hit; }
    q.fav = clamp(q.fav + (seen - (q.s0 ?? seen)) * 16 - (hurt - (q.u0 ?? hurt)) * 7 + max(0, hit - q.h0) * 170, 0, 100); q.s0 = seen; q.u0 = hurt; q.h0 = max(q.h0, hit);
    if (q.fav >= 100) { q.fav = 0; f.ev(r, 'crowd', 1); for (const p of ps) { p.ult = min(100, p.ult + 35); for (let i = 0; i < 2; i++) { const o = { id: r.id++, x: r1(clamp(p.x + rnd(-90, 90), 40, W - 40)), y: r1(clamp(p.y + rnd(-90, 90), 60, H - 40)), t: 0 }; r.orbs.push(o); f.ev(r, 'orb', o); } } }
  }
  if (r.kind === 'fuga' && q.v) runner(r, dt, f, ps);
}
function runner(r, dt, f, ps) {
  const q = r.q; scroll(r, dt); const R = rows(r), atk = atkOf(r);
  for (const e of r.en) if (!e.boss) { e.y += q.v * 0.5 * dt; if (e.y > H - 60) { e.dead = true; f.ev(r, 'die', e.id, r1(e.x), r1(e.y), e.key, 0); } }
  for (const p of ps) {
    if (p.y > H - EDGE && !(p.ifr > 0)) { f.hitPlayer(r, p, atk * 1.35, null); f.ev(r, 'bite', r1(p.x)); if (!p.down) { p.y = H - 250; p.ifr = max(p.ifr, 1.1); f.ev(r, 'tp', p.id, r1(p.x), r1(p.y)); } continue; }
    for (const z of R) if (abs(p.y - z.y) < 20 && abs(p.x - z.g) > 92 && !(p.dashT > 0) && !(p.ifr > 0)) { f.hitPlayer(r, p, atk * 0.85, null); p.ifr = max(p.ifr, 0.8); break; }
  }
  if ((q.sp -= dt) <= 0) { q.sp = 3; const L = ros(r); if (r.en.length < 9 + r.n) for (let i = 0; i < 3 + (r.n > 1 ? 1 : 0); i++) f.spawn(r, i === 0 && r.wave > 1 && Math.random() < 0.3 ? '*' + L[0] : pick(L.slice(0, 5)), { x: rnd(80, W - 80), y: rnd(60, 150) }); }
  if ((q.sl -= dt) <= 0) {
    q.sl = rnd(2.4, 3.6) - 0.3 * r.wave; const p = pick(ps); f.ev(r, 'roar', r1(p.x));
    if (Math.random() < 0.55) f.addZone(r, { k: 'l', x: p.x, y: H + 60, a: -Math.PI / 2, len: 470, w: 104, tel: 1.05, dmg: atk * 1.2, foe: 1, col: '#ff5238', st: 'q:arm' });
    else for (let i = 0; i < 3; i++) f.addZone(r, { k: 'c', x: clamp(p.x + rnd(-150, 150) * (i ? 1 : 0.15), 40, W - 40), y: clamp(p.y - 30 + rnd(-120, 60) * (i ? 1 : 0), 60, H - 60), r: 52, tel: 1.1 + i * 0.12, dmg: atk, foe: 1, col: '#ff5238', st: 'quake' });
  }
}

// Devolve true quando a missão cuida do passo sozinha.
export function fight(r, dt, f) {
  if (r.kind === 'mina') return NF.mina(r, dt, f);
  const q = r.q, b = r.boss, ps = alive(r);
  if (r.tw === 'rival' && b && !q.rival && b.hp < b.max * 0.55 && !r.boss2 && r.wave > r.waves && r.kind !== 'colosso') { q.rival = 1; f.ev(r, 'rival'); f.spawnBoss(r, mission(r)?.rival || 'campsombra', 1); }
  if (r.kind === 'caca') {
    if (q.trail) { const o = r.obj; if (o && ps.some(p => hyp(p.x - o.x, p.y - o.y) < o.r)) { r.obj = null; q.trail = 0; done(r, f); } return true; }
    if (!b) return false;
    if (r.wave <= r.waves && !b.flee && b.hp <= b.max * THR[r.wave] + 1) flee(r, b, f);
    if (b.flee) {
      b.ifr = 9; b.fz = 0; b.stag = 0; const [x, y] = q.ex, d = hyp(x - b.x, y - b.y), v = min(d, 430 * dt); b.fl = x < b.x ? -1 : 1; if (d > 1) { b.x += (x - b.x) / d * v; b.y += (y - b.y) / d * v; }
      if (d < 34 || (q.ft -= dt) <= 0) { q.hp = b.hp / b.max; f.ev(r, 'fx', 'gate', r1(b.x), r1(b.y)); r.boss = null; for (const e of r.en) if (e !== b) f.ev(r, 'die', e.id, r1(e.x), r1(e.y), e.key, 0); r.en = []; r.shots = []; r.zones = []; f.ev(r, 'clr'); q.trail = 1; r.obj = { k: 21, x: round(clamp(x, 60, W - 60)), y: round(clamp(y, 80, H - 60)), r: 54, p: 0 }; }
      return true;
    }
    if ((q.pk -= dt) <= 0) { q.pk = 10; if (r.en.length < 3 + r.n) for (let i = 0; i < 2 + r.n; i++) f.spawn(r, ros(r)[i % 3], { add: 1 }); }
    return false;
  }
  if (r.kind === 'fuga' && q.v) { if (q.dist - q.from >= q.need) { q.v = 0; for (const e of r.en) f.ev(r, 'die', e.id, r1(e.x), r1(e.y), e.key, 0); r.en = []; r.shots = []; r.zones = []; f.ev(r, 'clr'); done(r, f); } return true; }
  if (r.kind === 'exped' && !b) {
    if (r.room === 'tesouro') { q.t -= dt; const L = r.en.filter(e => e.thing && !e.dead); if (q.t <= 0 || !L.length) { for (const e of L) f.ev(r, 'die', e.id, r1(e.x), r1(e.y), e.key, 0); r.en = []; done(r, f); } return true; }
    if (r.room === 'descanso') { if (!q.lit) { q.lit = 1; for (const p of ps) f.heal(r, p, p.max * 0.5); for (const p of ps) p.dodge = p.st.dodge + (p.bl.passo || 0); f.ev(r, 'rest'); } if ((q.t -= dt) <= 0) { q.lit = 0; done(r, f); } return true; }
    if (r.room === 'selo' && r.obj) {
      const o = r.obj, inn = ps.filter(p => hyp(p.x - o.x, p.y - o.y) < o.r).length, live = r.en.length; o.hot = r.en.some(e => hyp(e.x - o.x, e.y - o.y) < o.r) ? 1 : 0; o.p = clamp(o.p + (inn ? dt / 13 * (o.hot ? 0.7 : 1) * (1 + 0.35 * (inn - 1)) : -dt / 40), 0, 1);
      if (o.p >= 1) { r.obj = null; r.queue = []; for (const e of [...r.en]) f.kill(r, e, null); r.en = []; r.shots = []; r.zones = []; f.ev(r, 'clr'); f.ev(r, 'shake', 8); done(r, f); return true; }
      r.pulse -= dt; if (r.queue.length ? live < 3 || r.pulse <= 0 : live < 3 && r.pulse <= 0) { const L = r.queue.shift() || ros(r).slice(0, 3); for (const k of L) f.spawn(r, k); r.pulse = 6; } return true;
    }
  }
  if (r.kind === 'colosso' && b) giant(r, b, dt, f);
  return false;
}
const THR = [1, 0.66, 0.33];
// O boss da Caçada nunca cai antes da última parada.
export const low = (r, e) => r.kind === 'caca' && e.boss && r.wave <= r.waves ? e.max * (THR[r.wave] - 0.03) : 0;
function flee(r, b, f) { b.flee = 1; f.hush(r, b); b.mv = null; b.dash = null; b.z = 0; b.lock = true; b.co = (function* () { while (true) yield 1; })(); b.wait = 1; for (const s of r.shots) if (s.foe) s.life = 0; const E = [[40, b.y], [W - 40, b.y], [b.x, 60]].sort((u, v) => hyp(u[0] - b.x, u[1] - b.y) - hyp(v[0] - b.x, v[1] - b.y)); r.q.ex = E[0]; r.q.ft = 1.8; f.ev(r, 'flee', b.key); f.ev(r, 'fx', 'tired', b.id); }
export const startHp = r => r.kind === 'caca' && r.wave > 1 ? r.q.hp || 1 : 1;
// Etapa vencida: a paga dela sai aqui, não em cada abate.
function done(r, f) { f.endWave(r); }
export function pay(r) {
  const n = r.kind === 'caca' ? 3 : r.kind === 'coliseu' ? 3 : r.waves, t = r.T, C = D.curve(D.RUN_CASH, t) * r.lm, X = D.curve(D.RUN_EXP, t) * r.lm, E = 14 * Math.pow(t + 1, 1.4) * r.lm;
  for (const p of r.players) if (!p.gone) { const L = p.loot; L.cash += C * 0.55 / n * p.st.cash * (1 + 0.3 * (p.bl.ganancia || 0)) * p.kCash; L.exp += X * 0.6 / n * p.st.exp * (1 + 0.2 * (p.bl.saber || 0)) * p.kExp; L.ess += E * 0.4 / n; }
}
// Um baú aberto: cash na hora.
export function fallen(r, e, f) { if (e.key !== 'bau' || !r.kind) return; const C = D.curve(D.RUN_CASH, r.T) * (r.neo ? NF.pl(r)[1] : r.lm); for (const p of r.players) if (!p.gone) p.loot.cash += C * 0.05 * p.st.cash * p.kCash; f.ev(r, 'fx', 'coin', r1(e.x), r1(e.y)); f.ev(r, 'chest', r1(e.x), r1(e.y)); }

// ---------- o Colosso ----------
// Duas mãos que batem no chão. Quebradas as duas, ele se curva e o peito abre por alguns segundos.
function giant(r, b, dt, f) {
  const q = r.q; if (b.born > 0) return; q.hs ||= [];
  if (!q.set) { q.set = 1; q.open = 0; b.shut = 1; hands(r, b, f); }
  if (q.open > 0) { q.open -= dt; b.y += (286 - b.y) * min(1, dt * 5); b.stag = 0.5; if (q.open <= 0) { b.shut = 1; b.lock = false; b.co = f.brain(r, b); b.wait = 1.2; hands(r, b, f); f.ev(r, 'giant', 0); f.ev(r, 'shake', 6); } return; }
  b.y += (150 - b.y) * min(1, dt * 3); b.x += (W / 2 - b.x) * min(1, dt * 3); const L = q.hs.filter(e => !e.dead && e.hp > 0);
  if (!L.length) { q.open = r.neo?.part === 'm' ? 3.2 : r.neo?.part === 'e' ? 7 : 9; if (r.neo?.part === 'm') { b.shut = 0; f.hitEnemy(r, b, b.max * 0.3, {}); if (b.dead) return; } f.hush(r, b); b.shut = 0; b.lock = true; b.mv = null; b.co = (function* () { while (true) yield 1; })(); b.wait = 1; for (const s of r.shots) if (s.foe) s.life = 0; f.ev(r, 'giant', 1); f.ev(r, 'shake', 10); return; }
  for (const e of L) {
    e.ht = (e.ht || 0) - dt; const t = alive(r)[e.side < 0 ? 0 : alive(r).length - 1]; if (!t) return;
    if (e.hs === 0) { const gx = clamp(t.x + e.side * 34, 60, W - 60), gy = clamp(t.y - 6, 190, H - 60), k = min(1, dt * 3.4); e.x += (gx - e.x) * k; e.y += (gy - e.y) * k; e.z = 78; if (e.ht <= 0) { e.hs = 1; e.ht = 0.85; f.addZone(r, { k: 'c', x: e.x, y: e.y, r: 84, tel: 0.85, dmg: atkOf(r) * 1.5, foe: 1, src: e, col: '#ff5238', st: 'quake' }); } }
    else if (e.hs === 1) { e.z = 78 * max(0, min(1, e.ht / 0.18)); if (e.ht <= 0) { e.hs = 2; e.ht = 2.3; e.z = 0; f.ev(r, 'shake', 6); if (b.ph > 1) for (let i = 0; i < 8; i++) f.shoot(r, e.x, e.y, i * TAU / 8, 140, { r: 7, foe: 1, dmg: b.atk * 0.5, col: f.bcol(b), st: 'orb', life: 3 }); } }
    else if (e.ht <= 0) { e.hs = 0; e.ht = rnd(1.1, 1.8); }
  }
}
function hands(r, b, f) { const L = []; for (const s of [-1, 1]) { const e = f.spawn(r, 'mao', { x: W / 2 + s * 170, y: 250, add: 1 }); e.thing = 1; e.side = s; e.hs = 0; e.ht = 1.2 + (s > 0 ? 0.9 : 0); e.hp = e.max = round(b.max * 0.085); L.push(e); } r.q.hs = L; r.things = 2; }

// ---------- na tela ----------
export function hud(r) {
  if (!r.kind || r.state === 'bless') return null; if (r.kind === 'mina') return NF.hud(r); const q = r.q || {}, K = KIND[r.kind];
  if (r.kind === 'caca') return q.trail ? { n: 'Siga o rastro', s: 'Ele fugiu ferido. Corra até a marca', p: r.wave / 3 } : null;
  if (r.kind === 'fuga' && q.v) { const d = clamp((q.dist - q.from) / q.need, 0, 1); return { n: 'Corra!', s: `Faltam <b>${Math.ceil((1 - d) * q.need / 10)}</b> m`, p: d }; }
  if (r.kind === 'coliseu' && r.boss) return { n: 'Plateia', s: q.fav > 70 ? 'Eles estão de pé!' : 'Esquive no tempo certo para animar', p: (q.fav || 0) / 100, low: 1 };
  if (r.kind === 'exped' && !r.boss) { if (r.room === 'tesouro') return { n: 'Quebre os baús', s: `<b>${max(0, Math.ceil(q.t || 0))}</b> s`, p: clamp((q.t || 0) / 13, 0, 1) }; if (r.room === 'selo' && r.obj) return { n: 'Segure o círculo', s: r.obj.hot ? 'Tire os inimigos de dentro' : 'Fique dentro até fechar', p: r.obj.p, hot: r.obj.hot }; if (r.room === 'descanso') return { n: 'Fogueira', s: 'Respire', p: 1 }; }
  if (r.kind === 'colosso' && r.boss) return q.open > 0 ? { n: 'O peito abriu!', s: 'Bata nele agora', p: q.open / 9, low: 1, hot: 0 } : { n: 'Quebre as mãos', s: 'O corpo dele não sente nada', p: 0, low: 1 };
  return null;
}
export const pack = r => { if (!r.kind) return 0; const q = r.q; return { k: r.kind, mi: r.mi, tw: r.tw, rm: r.room, tr: r.trod.length, pt: r.state === 'path' ? r.paths : 0, tg: r.target, v: q.v || 0, d: r1(q.dist || 0), fr: r1(q.from || 0), nd: q.need || 0, t: r1(q.t || 0), tl: q.trail ? 1 : 0, fv: round(q.fav || 0), op: r1(q.open || 0), ...(r.kind === 'mina' ? { m: q.m, al: q.all } : 0) }; };
export function unpack(r, m) { if (!m) return; r.kind = m.k; r.mi = m.mi; r.tw = m.tw; r.room = m.rm; r.trod = { length: m.tr }; r.target = m.tg; r.paths = m.pt || null; const q = r.q ||= { dist: m.d }; q.v = m.v; if (abs((q.dist || 0) - m.d) > 30) q.dist = m.d; else q.dist += (m.d - q.dist) * 0.2; q.from = m.fr; q.need = m.nd; q.t = m.t; q.trail = m.tl; q.fav = m.fv; q.open = m.op; if (m.m) { q.m = m.m; q.all = m.al; } if (m.v && !r.base) r.base = r.ob.map(b => ({ ...b })); }

// ---------- as três habilidades do Último Rank ----------
export function cast7(r, p, s, f) {
  const { dm, hit, rg, e, a } = s;
  if (s.k === 'marca') { const z = f.Aim.marks(r, p, 1, hit * 2, 340, 0.6)[0] || e, A = atan(z.y - p.y, z.x - p.x), t = f.Aim.beside(r, z, A + Math.PI, 16); f.ev(r, 'fx', 'blink', r1(p.x), r1(p.y)); p.ifr = max(p.ifr, 0.55); p.x = t.x; p.y = t.y; f.bound(r, p, PR); f.ev(r, 'tp', p.id, r1(p.x), r1(p.y)); f.addZone(r, { k: 'c', x: z.x, y: z.y, r: 78 * rg, tel: 0.07, dmg: dm, own: p.id, col: '#6ff0ff', st: 'q:mark' }); f.addZone(r, { k: 'c', x: z.x, y: z.y, r: 108 * rg, tel: 0.55, dmg: dm * 1.3, own: p.id, col: '#6ff0ff', st: 'q:burst' }); }
  else if (s.k === 'pagina') { const q = f.Aim.ray(r, p, 460, 230 * rg, hit * 2, { tel: 0.3, back: 60 }), g = q ? q.a : a, x = p.x - cos(g) * 60, y = p.y - sin(g) * 60; f.addZone(r, { k: 'l', x, y, a: g, len: 460, w: 230 * rg, tel: 0.3, dmg: dm, own: p.id, col: '#ffe6b0', st: 'q:page', fz: 0.8 }); f.addZone(r, { k: 'l', x, y, a: g, len: 460, w: 230 * rg, tel: 0.95, dmg: dm * 1.6, own: p.id, col: '#ffe6b0', st: 'q:fold' }); }
  else if (s.k === 'posto') { const z = f.Aim.spot(r, p, 160 * rg, hit * 1.5, { reach: 420, tel: 0.7 }) || e; p.ifr = max(p.ifr, 0.8); f.addZone(r, { k: 'c', x: z.x, y: z.y, r: 160 * rg, tel: 0.7, dmg: dm, own: p.id, col: '#ffd24a', st: 'q:one' }); f.addZone(r, { k: 'c', x: z.x, y: z.y, r: 330 * rg, tel: 1, dmg: dm * 0.8, own: p.id, col: '#ffd24a', st: 'q:wave' }); }
  else return false; return true;
}

// ---------- golpes dos bosses do Último Rank ----------
export const MOVES = {
  // cartas param no ar em volta e disparam uma por uma
  *letters(r, b, n, f) { b.lock = true; yield 0.25; const t = f.bt(r, b), o = rnd(0, TAU), P = []; for (let i = 0; i < n; i++) { const a = o + i * TAU / n, R = 150 + (i % 3) * 38; P.push([clamp(t.x + cos(a) * R, 24, W - 24), clamp(t.y + sin(a) * R, 44, H - 24)]); } f.ev(r, 'q', 'letters', P.map(p => p.map(round)), r1(0.8 + n * 0.09)); yield 0.75; for (const [x, y] of P) { const q = f.bt(r, b); f.shoot(r, x, y, atan(q.y - y, q.x - x) + rnd(-0.08, 0.08), 250, { r: 8, foe: 1, dmg: b.atk * 0.6, col: '#fff2d8', st: 'q:letter', life: 3 }); yield 0.09; } f.ev(r, 'esw', b.id); yield 0.8; },
  // carimbo: esmaga, e a tinta espirra em anel. Perto depois da batida é seguro
  *stamp(r, b, n, f) { b.lock = true; yield 0.2; for (let i = 0; i < n; i++) { const t = f.bt(r, b), x = t.x, y = t.y, T = i ? 0.68 : 0.9; f.Zc(r, b, x, y, 78, T, { st: 'q:stamp', col: '#ff5238' }); f.addZone(r, { k: 'ring', x, y, r: 176, w: 84, tel: (T + 0.5) / b.fast, dmg: b.atk * 0.85, foe: 1, src: b, col: f.bcol(b), st: 'q:ink' }); yield T; f.ev(r, 'shake', 6); yield 0.28; } yield 0.7; },
  // cones fecham as faixas da pista; uma fica livre
  *cones(r, b, n, f) { yield 0.25; const m = 6, w = W / m; let free = Math.floor(rnd(0, m)); for (let i = 0; i < n; i++) { for (let u = 0; u < m; u++) if (u !== free) f.addZone(r, { k: 'l', x: (u + 0.5) * w, y: 0, a: Math.PI / 2, len: H, w: w - 6, tel: (i ? 0.82 : 1.15) / b.fast, dmg: b.atk * 0.85, foe: 1, src: b, col: '#ff5238', st: 'q:lane' }); yield i ? 0.82 : 1.15; f.ev(r, 'shake', 4); { const g = pick([-1, 1]); free = free + g < 0 || free + g >= m ? free - g : free + g; } yield 0.12; } yield 0.6; },
  // páginas viram em leque a partir do boss
  *pages(r, b, n, f) { b.lock = true; yield 0.2; const s = Math.random() < 0.5 ? 1 : -1, a = f.aim(b) - s * (n - 1) * 0.36; for (let i = 0; i < n; i++) f.addZone(r, { k: 'cone', x: b.x, y: b.y, r: 470, a: a + s * i * 0.72, w: 0.68, tel: (0.85 + i * 0.3) / b.fast, dmg: b.atk, foe: 1, src: b, col: '#ff5238', st: 'q:fan' }); yield 0.85; for (let i = 0; i < n; i++) { f.ev(r, 'esw', b.id); yield 0.3; } yield 0.4; },
  // sequência de socos: curtos, rápidos, sempre um passo à frente
  *jabs(r, b, n, f) { for (let i = 0; i < n; i++) { b.tg = f.bt(r, b); b.lock = false; f.face(b, b.tg); b.lock = true; const a = f.aim(b), T = i ? 0.36 : 0.65, d = min(130, max(0, hyp(b.tg.x - b.x, b.tg.y - b.y) - b.r - 26)), x0 = cos(a), y0 = sin(a); f.addZone(r, { k: 'l', x: b.x, y: b.y, a, len: d + b.r + 92, w: 66, tel: T / b.fast, dmg: b.atk * (i === n - 1 ? 1.2 : 0.7), foe: 1, src: b, col: '#ff5238', st: 'q:jab' }); yield T; f.ev(r, 'esw', b.id); b.mv = dt => { b.x += x0 * d / 0.12 * dt; b.y += y0 * d / 0.12 * dt; }; yield 0.12; b.mv = null; } yield 0.75; }
};

// ---------- armas despertas ----------
// No 3º estágio o golpe que fecha a sequência ganha um segundo corte, do jeito da arma. No 5º, a forma verdadeira aparece.
export function awHit(r, p, a, top, c, f) {
  const n = p.st.aw; if (n < 3) return; const cls = p.st.cls, col = p.st.c1, dm = f.pAtk(r, p) * c.mult * [0.7, 0.85, 1][n - 3], own = p.id, o = { own, col, dmg: dm, st: 'aw:' + cls }; p.awN = (p.awN || 0) + 1;
  const x = top ? top.x : p.x + cos(a) * 70, y = top ? top.y : p.y + sin(a) * 70;
  if (cls === 'espada') f.shoot(r, p.x, p.y - 6, a, 380, { r: 26, life: 0.75, dmg: dm, own, col, st: 'wave', pier: 1 });
  else if (cls === 'adaga') for (let i = -1; i < 2; i++) f.shoot(r, p.x, p.y - 8, a + i * 0.5, 320, { r: 8, life: 1.4, dmg: dm * 0.55, own, col, st: 'aw:dart', home: 6 });
  else if (cls === 'katana') f.addZone(r, { ...o, k: 'l', x: x - cos(a + 0.7) * 150, y: y - sin(a + 0.7) * 150, a: a + 0.7, len: 300, w: 44, tel: 0.12 });
  else if (cls === 'lanca') f.addZone(r, { ...o, k: 'l', x: p.x, y: p.y, a, len: 360, w: 38, tel: 0.1 });
  else if (cls === 'foice') f.addZone(r, { ...o, k: 'c', x: p.x, y: p.y, r: 132, tel: 0.12 });
  else if (cls === 'marreta') f.addZone(r, { ...o, k: 'c', x, y, r: 96, tel: 0.14 });
  else f.addZone(r, { ...o, k: 'cone', x: p.x, y: p.y, a, r: 150, w: 1.5, tel: 0.08 });
  if (n > 4 && p.awN % Math.max(3, round(3.6 * c.rate)) === 0) { f.ev(r, 'q', 'true', p.id, r1(x), r1(y)); f.addZone(r, { k: 'c', x, y, r: 126, tel: 0.42, dmg: f.pAtk(r, p) * 3.4, own, col, st: 'aw:true' }); }
}

// As lutas do mundo novo: o que cada lugar pede, os poderes devorados e o saque. Conversa com o motor por `f`, como quest.js.
// r.neo: { pl: lugar, k: reino, L: ameaça, part, b: procurado, heat, kn: reinos abertos, v: jeito do portal }
import * as D from './data.js';
import * as N from './neo.js';
import { lootOf } from './neorules.js';
import { clamp, rnd, pick } from './rules.js';
import { POWER } from './power.js';
import { unleash } from './legion.js';
import { W, H } from './engine.js';
import * as Q from './quest.js';

const { hypot: hyp, atan2: atan, cos, sin, max, min, round, floor, PI } = Math, TAU = PI * 2, r1 = v => round(v * 10) / 10;
const alive = r => r.players.filter(p => !p.down && !p.gone);
export const LOYAL = ['reisombrio', 'monarca', 'guardiao']; // as três que não traíram
const TW = { portal: ['', '', 'raio'], castelo: [''] };

// Confere o pedido: tudo que vem de fora passa por aqui antes de virar luta.
export function askFor(o) {
  const pl = Object.hasOwn(N.PLACES, o.pl) || o.pl === 'rito' || o.pl === 'velho' ? o.pl : 'portal', kn = clamp(floor(+o.kn || 1), 1, 6), k = clamp(floor(+o.k || 0), 0, 5), L = pl === 'rito' ? N.RITE[k] : clamp(floor(+o.L || 1), 1, 1e6);
  return { pl, kn, k, L, part: Object.hasOwn(N.PARTS, o.part) ? o.part : 'p', b: Object.hasOwn(D.BOSSES, o.b) && POWER[o.b] ? o.b : 'golem', heat: clamp(floor(+o.heat || 0), 0, 4), v: ['onda', 'fuga', 'coliseu'].includes(o.v) ? o.v : Math.random() < 0.7 ? 'onda' : 'fuga' };
}
export const biomeOf = o => N.LAND[o.pl] ?? (o.pl === 'velho' ? D.LAST : o.pl === 'abismo' ? 8 : o.pl === 'caca' ? clamp(floor(D.BOSSES[o.b]?.t || 0), 0, D.BIOMES.length - 1) : N.NB + o.k);
export function init(r, o) {
  r.neo = o; r.biome = biomeOf(o); r.tier = r.biome; const K = N.KING[o.k], pl = o.pl; r.ros = K.mobs; r.night = pl === 'pesadelo' ? 1 : 0; r.waves = 0; r.stage = 0;
  if (pl === 'caca') { const t = clamp(floor(D.BOSSES[o.b].t), 0, 26); r.ros = D.PORTAL_MOBS[t] || K.mobs; }
  const kind = { portal: o.v, caca: 'caca', castelo: 'exped', colosso: 'colosso', pesadelo: 'onda', tumulo: 'coliseu', mina: 'mina' }[pl];
  if (kind === 'mina') { r.kind = 'mina'; r.mi = null; r.tw = ''; r.q = { t: 84, all: 84, m: 1, sp: 2.5, vs: 0, rk: 4, in: 0 }; r.waves = 1; r.ros = ['mineiro', 'carrinho', ...K.mobs.slice(0, 3)]; r.trod = []; return; }
  if (kind) { Q.init(r, { kind }); r.target = pl === 'caca' ? o.b : pl === 'castelo' ? K.cap : pl === 'colosso' ? pick(N.TITANS.slice(0, 3 + min(4, o.kn))) : pl === 'tumulo' ? LOYAL[2] : pick([K.cap, ...N.HUNT.slice(0, 12 + min(60, floor(o.L / 4)))]); if (pl === 'pesadelo') r.target = pick([K.cap, K.cap, ...N.HUNT.slice(0, 40)]); if (pl === 'tumulo') r.duels = LOYAL; return; }
  if (pl === 'velho') { r.ros = ['perdido', 'perdido', 'escudeiro']; r.waves = 3; r.slow7 = 1; return; } // a última luta do rei: só gente, e ele mal aguenta
  if (pl === 'rito') { r.foe = K.b; return; } r.waves = 9999; // abismo
}
export const stepOf = L => max(1, L * 0.035); // quanto cada andar do Abismo piora
export const levelOf = r => r.neo.pl === 'abismo' ? r.neo.L + (max(1, r.floor) - 1) * stepOf(r.neo.L) : r.neo.L * (r.kind && r.wave > 1 ? 1 + 0.012 * min(4, r.wave - 1) : 1);
// Ondas do que não é missão: o Abismo e o rito do traidor.
export function plan(r, f) {
  if (r.neo.pl === 'rito') { r.bossKey = r.foe; r.total = 0; return; }
  if (r.neo.pl === 'velho') return f.fill(r, r.wave > 2 ? r.ros : r.ros.slice(0, r.wave + 1), [4, 5, 6][min(2, r.wave - 1)] || 4);
  r.floor = r.floor ? r.floor + 1 : 1; r.T = N.T0 + levelOf(r); if (r.floor % 4 === 0) { r.bossKey = pick(N.HUNT.slice(0, 16 + min(60, floor(levelOf(r) / 3)))); r.total = 0; return; }
  const k = pick(N.KING.slice(0, r.neo.kn)); f.fill(r, k.mobs, 8 + min(6, floor(r.floor / 3)));
}
export const pl = r => N.PLACES[r.neo.pl]?.pay || [1.2, 1, 1]; // o rito paga como um portal caprichado
const boost = r => (1 + N.heatPay[r.neo.heat]) * (1 + 0.12 * (r.n - 1)) * (1 + 0.3 * (r.risk || 0));
const give = (r, k) => { const P = pl(r), L = r.T - N.T0, C = D.RUN_CASH.neo(L) * P[1] * k * boost(r), X = D.RUN_EXP.neo(L) * P[0] * k * boost(r), E = N.essRun(L) * P[2] * k * boost(r); for (const p of r.players) if (!p.gone) { const l = p.loot; l.cash += C * p.st.cash * (1 + 0.3 * (p.bl.ganancia || 0)) * p.kCash; l.exp += X * p.st.exp * (1 + 0.2 * (p.bl.saber || 0)) * p.kExp; l.ess += E; } };
export const pay = r => give(r, 0.6 / (r.kind === 'caca' || r.kind === 'coliseu' ? 3 : r.waves)); // etapa vencida
// Um inimigo caiu. O boss do fim paga 40% da partida e solta o que o lugar promete.
export function fallen(r, e, f) {
  const o = r.neo, last = e.boss && (o.pl === 'rito' || o.pl === 'abismo' || r.kind && r.wave > r.waves) && !(r.duo && r.boss2 && !r.boss2.dead);
  if (e.elite) for (const p of r.players) p.loot.elites = (p.loot.elites || 0) + 1;
  if (last && r.kind !== 'mina') { give(r, o.pl === 'abismo' ? 0.28 : 0.4); treasure(r, e, f, 1); } else if (e.boss && r.kind === 'mina') { give(r, 0.5); if (Math.random() < 0.6) devour(r, e, f); } else if (!e.boss && !e.add && !e.thing) treasure(r, e, f, 0);
  if (r.kind === 'mina' && e.m.ai === 'still') vein(r, e, f);
}
const CHANCE = { caca: 1, castelo: 0.45, portal: 0.18, colosso: 0.4, pesadelo: 0.25, abismo: 0.35, tumulo: 0.5 };
function devour(r, e, f) { if (!POWER[e.key] || !D.BOSSES[e.key].aura || D.BOSSES[e.key].own) return; for (const p of r.players) if (!p.gone) (p.loot.pw ||= []).push(e.key); f.ev(r, 'devour', e.key, r1(e.x), r1(e.y)); }
function treasure(r, e, f, big) {
  if (!big && Math.random() > (e.elite ? 0.4 : 0.09)) return; const L = r.T - N.T0;
  for (const p of r.players) if (!p.gone) for (const i of lootOf({ ...r.neo, L }, p, big)) { p.loot.items.push(i); f.ev(r, 'drop', p.id, i.k, r1(e.x), r1(e.y), i.q); }
  if (big && Math.random() < (CHANCE[r.neo.pl] || 0) * (r.neo.pl === 'caca' ? 1 : 1 + N.heatPay[r.neo.heat])) devour(r, e, f);
}
export function floorDone(r) { const L = r.T - N.T0, k = r.bossKey ? 1.6 : 1; give(r, 0.11 * k); for (const p of r.players) if (!p.gone) { p.loot.eter = (p.loot.eter || 0) + (0.9 + min(3, r.floor * 0.09)) * k * boost(r); p.loot.deep = floor(L); } }

// ---------- as Minas ----------
export const EXIT = 1.7;
function spots(r, R) { for (let i = 0; i < 40; i++) { const x = rnd(80, W - 80), y = rnd(120, H - 130); if (!r.ob.some(b => hyp(b.x - x, b.y - y) < b.r + R + 14) && !r.en.some(e => e.thing && hyp(e.x - x, e.y - y) < 110) && !(r.obj && hyp(r.obj.x - x, r.obj.y - y) < 120)) return [round(x), round(y)]; } return [W / 2, H / 2]; }
export function planMina(r, f) { r.obj = { k: 22, x: W / 2, y: 120, r: 58, p: 0 }; f.fill(r, r.ros, 8); r.things = 0; }
function vein(r, e, f) { const q = r.q, rich = e.key === 'veiorico'; const L = r.T - N.T0, C = D.RUN_CASH.neo(L) * pl(r)[1] * boost(r) * (rich ? 0.13 : 0.036) * q.m; for (const p of r.players) if (!p.gone) { p.loot.cash += C * p.st.cash * (1 + 0.3 * (p.bl.ganancia || 0)) * p.kCash; p.loot.veins = (p.loot.veins || 0) + 1; } f.ev(r, 'fx', 'coin', r1(e.x), r1(e.y)); f.ev(r, 'chest', r1(e.x), r1(e.y)); q.br = (q.br || 0) + 1; }
export function mina(r, dt, f) {
  const q = r.q, ps = alive(r), at = N.T0 && D.MOB_ATK.neo(r.T - N.T0) * r.ease; q.t -= dt; const gone = 1 - q.t / q.all, lv = min(3, floor(gone * 4)); if (lv > (q.lv || 0)) { q.lv = lv; q.m = 1 + lv * 0.5; f.ev(r, 'deep', lv); f.ev(r, 'shake', 7); }
  if (r.boss?.dead) { r.boss = null; } if (lv > 1 && !q.cap) { q.cap = 1; f.spawnBoss(r, 'capataz', 1); r.boss = r.boss2; r.boss2 = null; }
  const V = r.en.filter(e => e.m.ai === 'still' && !e.dead).length; if ((q.vs -= dt) <= 0 && V < 5 + r.n) { q.vs = V < 3 ? 0.5 : 2.1; const rich = Math.random() < 0.08 + lv * 0.07, [x, y] = spots(r, 26), e = f.spawn(r, rich ? 'veiorico' : 'veio', { x, y, add: 1 }); e.thing = 1; e.elite = null; e.hp = e.max = D.MOB_HP.neo(r.neo.L) * (rich ? 3.4 : 1.5); }
  const foes = r.en.filter(e => !e.thing && !e.boss).length; if ((q.sp -= dt) <= 0 || r.queue.length && foes < 2) { q.sp = 7 - lv; const L = r.queue.shift() || Array.from({ length: 3 + r.n + lv }, () => pick(r.ros)); if (foes < 12) for (const k of L) f.spawn(r, k); }
  if ((q.rk -= dt) <= 0 && ps.length) { q.rk = q.t > 0 ? max(0.7, 3.4 - gone * 2.6) : 0.34; const p = pick(ps), n = q.t > 0 ? 1 + lv : 5; for (let i = 0; i < n; i++) f.addZone(r, { k: 'c', x: clamp(p.x + (i ? rnd(-190, 190) : rnd(-24, 24)), 26, W - 26), y: clamp(p.y + (i ? rnd(-190, 190) : rnd(-24, 24)), 50, H - 26), r: 44, tel: q.t > 0 ? 1.15 : 0.7, dmg: at * (q.t > 0 ? 1.2 : 2.4), foe: 1, col: '#ff5238', st: 'skyrock' }); }
  const o = r.obj; if (o) { const inn = ps.filter(p => hyp(p.x - o.x, p.y - o.y) < o.r).length; o.hot = inn > 0 && inn < ps.length ? 1 : 0; o.p = clamp(o.p + (inn && inn === ps.length ? dt / EXIT : -dt / 2), 0, 1); if (o.p >= 1) { give(r, 0.6 * min(1, gone * 1.5)); for (const p of r.players) if (!p.gone) for (const i of lootOf({ ...r.neo }, p, gone > 0.45)) { p.loot.items.push(i); f.ev(r, 'drop', p.id, i.k, r1(p.x), r1(p.y), i.q); } r.state = 'won'; r.obj = null; r.en = []; r.zones = []; r.shots = []; f.ev(r, 'clr'); f.ev(r, 'won', ''); } }
  return true;
}
export const lost = r => { if (r.neo.pl === 'mina') for (const p of r.players) p.loot.cash *= 0.5; };

// ---------- poderes devorados ----------
// O caçador é quem solta. Cada um tem a própria recarga; os acesos nunca saem todos juntos.
export const PCD = { slam: 7.5, ring: 8, rain: 8, fan: 7, seek: 7.5, dash: 6.5, beam: 8, cross: 7, spikes: 7.5, pool: 9, hole: 11, cuts: 7, guard: 10, mend: 9 };
const FORCE = 0.95;
const loan = (r, f) => ({ zone: z => f.addZone(r, z), shoot: (x, y, a, v, o) => f.shoot(r, x, y, a, v, o), ev: (...a) => f.ev(r, ...a), taunt() {}, heal: (q, v) => f.heal(r, q, v) });
function let7(r, p, w, k, f) { const s = { id: 0, own: p.id, b: w.b, star: w.star, q: 0, x: p.x, y: p.y }; if (!unleash(r, s, p, f.pAtk(r, p) * FORCE * w.k * p.st.pot * k, loan(r, f))) return false; f.ev(r, 'pow', p.id, w.b, r1(p.x), r1(p.y)); return true; }
export function tick(r, p, dt, f) {
  const L = p.st.pw; if (!L?.length || r.state !== 'fight' || p.down) return; const c = p.pwc ||= L.map((_, i) => 1.5 + i * 1.3); p.pwg = (p.pwg || 0) - dt;
  for (let i = 0; i < L.length; i++) if (c[i] > 0) c[i] -= dt; if (p.pwg > 0) return;
  for (let i = 0; i < L.length; i++) if (!(c[i] > 0)) { if (let7(r, p, L[i], 1, f)) { c[i] = PCD[POWER[L[i].b].k] * (1 - p.st.pcd) * rnd(0.94, 1.06); p.pwg = 0.7; return; } c[i] = 0.4; }
  if (p.st.mix?.length && (p.mxt = (p.mxt ?? 6) - dt) <= 0) { const m = p.st.mix[p.mxi = ((p.mxi ?? -1) + 1) % p.st.mix.length], z = { n: m[1], k: m[2], f: MIXF[m[0].split('+')[0]] || 'fire', col: m[3] }, s = { id: 0, own: p.id, b: L[0].b, star: 3, q: 0, x: p.x, y: p.y }; if (unleash(r, s, p, f.pAtk(r, p) * FORCE * 1.7 * p.st.pot * p.st.pw.reduce((a, w) => max(a, w.k), 1), loan(r, f), z)) { p.mxt = 10 * (1 - p.st.pcd); p.pwg = 0.8; f.ev(r, 'mix', p.id, m[0], r1(p.x), r1(p.y)); } else p.mxt = 0.5; }
}
const MIXF = { fogo: 'fire', gelo: 'ice', raio: 'bolt', vento: 'feather', terra: 'rock', mar: 'water', sangue: 'rose', alma: 'soul', luz: 'holy' };
// A fúria: tudo o que ele já engoliu sai de uma vez.
export function fury(r, p, f) {
  p.ult = 0; p.ultT = 6; p.ifr = max(p.ifr, 0.8); f.addZone(r, { k: 'c', x: p.x, y: p.y, r: 240, tel: 0.25, dmg: f.pAtk(r, p) * 5, own: p.id, col: p.st.rc, st: 'fury', fz: 1.2 }); f.ev(r, 'fury', p.id, r1(p.x), r1(p.y)); for (const w of p.st.pw) let7(r, p, w, 1.8, f); if (p.pwc) p.pwc = p.pwc.map(c => c * 0.3); return true;
}
export function hud(r) { const q = r.q; if (r.kind !== 'mina' || r.state !== 'fight') return null; return { n: q.t > 0 ? 'O teto aguenta' : 'O teto está caindo!', s: q.t > 0 ? `<b>${Math.ceil(q.t)}</b> s · saco ×${q.m}` : 'Corra para a saída', p: clamp(q.t / q.all, 0, 1), hot: q.t < 14 ? 1 : 0, low: 1 }; }

// Quanto cada lugar engorda o próprio boss, para a luta durar o que tem que durar.
export const bossK = r => ({ rito: 5.5, abismo: 0.9, caca: 3.4, castelo: 1.4, colosso: 2.2, pesadelo: 1.5, tumulo: r.duo ? 0.9 : 1.6, mina: 1 }[r.neo.pl] || 1.3) * (r.neo.v === 'coliseu' && r.neo.pl === 'portal' ? 0.8 : 1);

// os desenhos que a luta vai pedir, preparados enquanto a porta abre
export const roster7 = r => r.neo.pl === 'velho' ? r.ros : r.neo.pl === 'rito' ? [] : r.neo.pl === 'abismo' ? N.KING.slice(0, r.neo.kn).flatMap(k => k.mobs.slice(0, 2)) : r.ros;

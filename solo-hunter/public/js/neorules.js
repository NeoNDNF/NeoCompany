// Regras do mundo novo. Tudo o que é dele fica em S.neo; o que veio antes fica guardado no save, intocado, dentro do Túmulo.
import * as D from './data.js';
import * as N from './neo.js';
import { newId, clamp, rnd, pick } from './rules.js';
import { evoOf } from './evolve.js';

const { ITEMS, BOSSES, SKILLS, CLASSES } = D, { min, max, floor, round, pow } = Math;
export const BIG = 1e60, INV = 160;
export const isNeo = S => !!S?.neo;
export const canFall = S => !S.neo && S.re > 2 && !!S.flags.lista; // a reencarnação só abre depois do fim da história antiga
const NST = { kills: 0, bosses: 0, perfect: 0, runs: 0, wins: 0, mina: 0, veins: 0, floors: 0, eaten: 0, melted: 0, up: 0, roll: 0, coop: 0, jobs: 0, time: 0, spared: 0 };
export function newNeo() {
  return {
    v: 1, lvl: 1, exp: 0, rk: 0, cash: 0, ess: 0, eter: 0, frag: 0, pts: 0, sp: 0, at: { str: 0, vit: 0, def: 0, agi: 0, dom: 0 },
    inv: [{ id: 'g0', k: 'galho', L: 1, q: 0, plus: 0, a: [] }, { id: 'g1', k: 'trapo7', L: 1, q: 0, plus: 0, a: [] }],
    eq: { w: 'g0', s: null, e: null, p: 'g1', m: null, r: [null, null, null] }, rs: 3, // rs: vagas de relíquia abertas
    pw: {}, act: [], sk: { giro: 1 }, slots: ['giro', null, null], evo: {},
    best: {}, king: 0, ct: null, tomb: {}, jobs: [], col: {}, st: { ...NST }, fl: {}, heat: 0, sets: [null, null, null]
  };
}
const num = (v, a, b, d = a) => Number.isFinite(+v) ? clamp(+v, a, b) : d, int = (v, a, b, d = a) => Math.round(num(v, a, b, d));
export const okItem = k => Object.hasOwn(ITEMS, k) && (ITEMS[k].neo || ['w', 'a'].includes(ITEMS[k].t));
export const typeOf = k => ITEMS[k].t === 'a' ? 'p' : ITEMS[k].t;
const cleanItem = i => ({ id: i.id, k: i.k, L: int(i.L, 1, 1e6), q: int(i.q, 0, 6, 0), plus: int(i.plus, 0, 9999, 0), a: Array.isArray(i.a) ? i.a.filter(a => Array.isArray(a) && Object.hasOwn(N.AFX, a[0]) && N.AFX[a[0]][4].includes(typeOf(i.k))).slice(0, N.LINES[int(i.q, 0, 6, 0)]).map(a => [a[0], int(a[1], 0, 1000)]) : [], ...(i.fv ? { fv: 1 } : {}), ...(int(i.rr, 0, 999, 0) ? { rr: int(i.rr, 0, 999, 0) } : {}) });
// Aceita qualquer coisa e devolve um mundo novo válido. O servidor também passa por aqui.
export function cleanNeo(raw, S) {
  if (!raw || typeof raw !== 'object' || S.re < 3) return null; const Z = newNeo(); Z.lvl = int(raw.lvl, 1, 1e6); Z.exp = num(raw.exp, 0, N.expNeed(Z.lvl), 0); Z.rk = int(raw.rk, 0, 1e4, 0); Z.king = int(raw.king, 0, 6, 0);
  while (Z.rk > 0 && (Z.lvl < N.rankLvl(Z.rk) || Z.king < min(6, floor(Z.rk / 5)))) Z.rk--; for (const k of ['cash', 'ess', 'eter', 'frag']) Z[k] = Math.round(num(raw[k], 0, BIG, 0));
  let left = 3 * (Z.lvl - 1); for (const k in Z.at) { Z.at[k] = int(raw.at?.[k], 0, left, 0); left -= Z.at[k]; } Z.pts = left;
  if (Array.isArray(raw.inv)) { const seen = new Set(); Z.inv = raw.inv.filter(i => i && okItem(i.k) && typeof i.id === 'string' && i.id.length < 24 && !seen.has(i.id) && seen.add(i.id)).slice(0, INV).map(cleanItem); }
  if (!Z.inv.some(i => typeOf(i.k) === 'w')) Z.inv.push(newNeo().inv[0]); if (!Z.inv.some(i => typeOf(i.k) === 'p')) Z.inv.push(newNeo().inv[1]);
  const own = (id, t) => Z.inv.find(i => i.id === id && typeOf(i.k) === t)?.id || null, any = t => Z.inv.find(i => typeOf(i.k) === t).id, E = raw.eq || {};
  Z.rs = int(raw.rs, 3, 5, 3); Z.eq = { w: own(E.w, 'w') || any('w'), s: own(E.s, 'w'), e: own(E.e, 'e'), p: own(E.p, 'p') || any('p'), m: own(E.m, 'm'), r: [] }; if (Z.eq.s === Z.eq.w || Z.lvl < DUAL) Z.eq.s = null; hands(Z);
  for (let i = 0; i < Z.rs; i++) { const id = own(E.r?.[i], 'r'); Z.eq.r.push(id && !Z.eq.r.includes(id) && !Z.eq.r.some(o => o && ITEMS[gear(Z, o).k].k === gear(Z, id).k) ? id : null); }
  for (const k in raw.pw || {}) if (Object.hasOwn(BOSSES, k) && BOSSES[k].aura) Z.pw[k] = { n: int(raw.pw[k]?.n, 1, 1e6), lv: int(raw.pw[k]?.lv, 1, 1e5) };
  Z.act = (Array.isArray(raw.act) ? [...new Set(raw.act)] : []).filter(b => Object.hasOwn(Z.pw, b)).slice(0, N.slotsAt(Z.rk));
  let sp = Z.lvl - 1; Z.sk = {}; for (const k of openSkills(Z.lvl)) { const lv = clamp(int(raw.sk?.[k], 1, 1e5, 1), 1, 1 + max(0, sp)); Z.sk[k] = lv; sp -= lv - 1; } Z.sp = max(0, sp);
  const used = new Set(); Z.slots = [0, 1, 2].map(i => { const k = raw.slots?.[i]; return Object.hasOwn(Z.sk, k) && !used.has(k) && used.add(k) ? k : null; }); if (!Z.slots.some(Boolean)) Z.slots[0] = 'giro';
  for (const k in raw.evo || {}) if (Z.sk[k] >= EVO_AT && [1, 2].includes(raw.evo[k])) Z.evo[k] = raw.evo[k];
  for (const p of N.PK) Z.best[p] = int(raw.best?.[p], 0, 1e6, 0); for (const k of ['rito']) Z.best[k] = Z.king ? N.RITE[Z.king - 1] : 0;
  if (raw.ct && okItem(raw.ct.k)) Z.ct = { k: raw.ct.k, n: int(raw.ct.n, 0, N.CT.n, 0) }; if (!Z.ct?.n) Z.ct = null;
  for (const id in raw.tomb || {}) if (S.inv.some(i => i.id === id)) Z.tomb[id] = 1;
  if (Array.isArray(raw.jobs)) Z.jobs = raw.jobs.filter(j => j && Object.hasOwn(JOBS, j.k)).slice(0, 3).map(j => ({ k: j.k, n: num(j.n, 0, BIG, 0), g: num(j.g, 1, BIG), L: int(j.L, 1, 1e6), r: ['gems', 'eter', 'frag', 'ess'].includes(j.r) ? j.r : 'gems', v: int(j.v, 1, 1e9) }));
  for (const k in raw.col || {}) if (okItem(k)) Z.col[k] = int(raw.col[k], 0, 7, 0); for (const i of Z.inv) Z.col[i.k] = max(Z.col[i.k] || 0, i.q + 1);
  for (const k in NST) Z.st[k] = num(raw.st?.[k], 0, 1e15, 0); for (const k in raw.fl || {}) if (/^\w{1,12}$/.test(k)) Z.fl[k] = 1; Z.heat = int(raw.heat, 0, 1e6, 0);
  Z.sets = [0, 1, 2].map(i => { const z = raw.sets?.[i], id = v => typeof v === 'string' && v.length < 24 ? v : null; return z && typeof z === 'object' ? { n: String(z.n || '').replace(/[<>&"']/g, '').slice(0, 14), eq: { ...Object.fromEntries(['w', 's', 'e', 'p', 'm'].map(k => [k, id(z.eq?.[k])])), r: [0, 1, 2, 3, 4].map(j => id(z.eq?.r?.[j])) }, act: (Array.isArray(z.act) ? z.act : []).filter(b => Object.hasOwn(BOSSES, b)).slice(0, 5), slots: [0, 1, 2].map(j => Object.hasOwn(SKILLS, z.slots?.[j]) ? z.slots[j] : null) } : null; });
  return Z;
}

// ---------- reencarnar ----------
// Cash, essência, nível e armas do mundo antigo ficam no save, congelados: é deles que o Túmulo do Rei tira o que devolve.
export function reincarnate(S) {
  if (!canFall(S)) return false; S.neo = cleanNeo({}, S); S.team = []; S.shadows = []; S.souls = []; S.prof.fav = null; if (S.crown === 'sombras') S.crown = 'lamina';
  for (const z of S.sets) if (z) z.team = []; S.look = { ...S.look, tw: '', ta: '', hood: 0, cape: 0, fit: 0, ws: 0, au: 0, gate: 0 }; S.flags.neo = 1; fillJobs(S.neo); return true;
}

// ---------- habilidades ----------
// Arma viva ocupa as duas mãos, como no mundo antigo.
const isLive = (Z, id) => { const i = id && gear(Z, id); return !!i && !!ITEMS[i.k].live; };
export const alone = Z => isLive(Z, Z.eq.w); const hands = (Z, e = Z.eq) => { if (e.s && (isLive(Z, e.w) || isLive(Z, e.s))) { if (isLive(Z, e.s) && !isLive(Z, e.w)) e.w = e.s; e.s = null; } return e; };
const LIVE7 = 1.15;
export const DUAL = 40, EVO_AT = 10;
const SKO = Object.keys(SKILLS).filter(k => k !== 'decreto'); // a ordem em que voltam: uma nova a cada poucos níveis
export const skillAt = k => { const i = SKO.indexOf(k); return i < 1 ? 1 : i < 3 ? 1 + i * 3 : 7 + (i - 2) * 5; };
export const openSkills = l => SKO.filter(k => skillAt(k) <= l);
export function learn7(Z) { const out = []; for (const k of openSkills(Z.lvl)) if (!Z.sk[k]) { Z.sk[k] = 1; out.push(k); const f = Z.slots.indexOf(null); if (f >= 0) Z.slots[f] = k; } return out; }
export const skMul = lv => lv <= 10 ? 1 + 0.13 * (lv - 1) : 2.17 + 0.34 * pow(lv - 10, 0.62); // depois do 10 continua subindo, mais devagar
export const skCost = lv => lv < 10 ? 1 : 1 + floor((lv - 10) / 5);
export function upSkill7(Z, k) { const c = 1; if (!Z.sk[k] || Z.sp < c) return false; Z.sk[k]++; Z.sp -= c; return true; }
export function setSlot7(Z, i, k) { const j = Z.slots.indexOf(k), q = Z.slots[i]; if (j >= 0) Z.slots[j] = q; Z.slots[i] = k; if (j < 0 && q && Z.sk[q] > Z.sk[k]) [Z.sk[q], Z.sk[k]] = [Z.sk[k], Z.sk[q]]; }
export function evolve7(Z, k, n) { if (!(Z.sk[k] >= EVO_AT)) return false; Z.evo[k] = Z.evo[k] === n ? 0 : n; if (!Z.evo[k]) delete Z.evo[k]; return true; }
export const evoZ = (Z, k) => Z.evo[k] ? evoOf({ evo: { [k]: [Z.evo[k], 3] } }, k) : null;

// ---------- itens ----------
export const gear = (Z, id) => Z.inv.find(i => i.id === id);
export const worn = (Z, id) => !!id && (['w', 's', 'e', 'p', 'm'].some(k => Z.eq[k] === id) || Z.eq.r.includes(id));
export const nameOf = i => ITEMS[i.k].n + (i.plus ? ` +${i.plus}` : '');
const roll = () => round(1000 * pow(Math.random(), 1.35)); // o perfeito é raro
const linesFor = (k, n, have = []) => { const t = typeOf(k), L = Object.keys(N.AFX).filter(a => N.AFX[a][4].includes(t) && !have.includes(a)), out = []; while (out.length < n && L.length) out.push([L.splice(floor(Math.random() * L.length), 1)[0], roll()]); return out; };
export const forge = (k, L, q) => ({ id: newId(), k, L: max(1, round(L)), q, plus: 0, a: linesFor(k, N.LINES[q]) });
export const itemK = i => pow(N.grow(i.L), 0.5) * N.QM[i.q] * N.plusK(i);
export const PART = { e: [0.3, 0.32], p: [0.5, 0.48], m: [0.2, 0.2] };
export const statsOf = i => { const t = typeOf(i.k), K = itemK(i); return t === 'w' ? { atk: 9 * K } : t === 'r' ? {} : { hp: 330 * PART[t][0] * K, def: 26 * PART[t][1] * K }; };
// O que uma relíquia faz: os números crescem com a raridade e o aprimoramento; a bênção sobe de degrau no Lendário e no Divino.
export const relFx = i => { const o = {}, F = ITEMS[i.k].fx || {}; for (const k in F) o[k] = F[k] * (N.AFX[k]?.[3] || k === 'regen' ? N.QS[i.q] : N.QF[i.q] * (1 + 0.03 * min(60, i.plus))); return o; };
export const blOf = i => { const o = {}, B = ITEMS[i.k].bl || {}, n = i.q > 4 ? 3 : i.q > 2 ? 2 : 1; for (const k in B) o[k] = min(D.BOONS[k].max || 5, n); return o; };
export const setsOn = (Z, eq = Z.eq) => { const c = {}; for (const id of [eq.w, eq.s, eq.e, eq.p, eq.m, ...eq.r]) { const i = id && gear(Z, id), g = i && ITEMS[i.k].kg; if (i && g >= 0) (c[g] ||= new Set()).add(i.k); } return Object.entries(c).map(([g, s]) => ({ g: +g, z: N.SETS7[g], c: s.size, on: [2, 4, 6].filter(n => s.size >= n) })).filter(z => z.c > 1); };

// Tudo o que a luta precisa saber: o mesmo formato de derive(), para o motor não perceber a diferença.
export function derive7(S, Z = S.neo, eq = Z.eq, act = Z.act) {
  if (eq.s && (isLive(Z, eq.w) || isLive(Z, eq.s))) eq = { ...eq, s: null };
  const G = id => id && gear(Z, id), w = G(eq.w), s = G(eq.s), P = ['e', 'p', 'm'].map(k => G(eq[k])).filter(Boolean), R = eq.r.map(G).filter(Boolean), L = Z.lvl, t = Z.at;
  const x = { atk: 0, crit: 0, critd: 0, aspd: 0, hp: 0, cdr: 0, spd: 0, cash: 0, exp: 0, ls: 0, def: 0, taken: 0, regen: 0, dodge: 0, boss: 0, multi: 0, pot: 0, pcd: 0, ult: 0, luck: 0, shadow: 0, boon: 0 }, bl = {};
  const put = o => { for (const k in o) x[k] = (x[k] || 0) + o[k]; };
  for (const i of [w, s, ...P, ...R]) if (i) { const h = i === s ? 0.5 : i === w && ITEMS[w.k].live ? 1.6 : 1; // a viva faz sozinha o papel das duas
     for (const [k, v] of i.a) x[k] += N.affVal(k, v, i.q) * h; if (i !== s) for (const [k, v] of Object.entries(blOf(i))) bl[k] = min(5, (bl[k] || 0) + v); }
  for (const i of R) put(relFx(i)); if (w && ITEMS[w.k].live) put(Object.fromEntries(Object.entries(ITEMS[w.k].fx || {}).map(([k, v]) => [k, v * N.QS[w.q] * 0.5])));
  const sets = setsOn(Z, eq); for (const z of sets) for (const n of z.on) put(z.z[n]);
  const live = act.filter(b => Z.pw[b]); for (const b of live) { const [k, v] = BOSSES[b].aura; if (k in x) x[k] += (k === 'shadow' ? 0 : v * (k === 'ls' || k === 'cdr' || k === 'crit' || k === 'aspd' ? 0.4 : 0.55) * (1 + 0.12 * N.starOf(Z.pw[b].n))); if (k === 'shadow') x.pot += v * 0.5; }
  const mix = N.mixes(live); for (const m of mix) put(m[2]);
  const eaten = Object.keys(Z.pw).length; x.pot += eaten * 2; // cada poder diferente que já devorou deixa todos mais fortes
  const cw = ITEMS[w.k], cls = CLASSES[cw.cls], rk = N.rankK(Z.rk), lf = pow(N.grow(L), 0.5), soft = v => 60 * v / (v + 140), agi = soft(t.agi);
  const atk = 9 * (itemK(w) + (s ? itemK(s) * 0.16 : 0)) * lf * (1 + 0.007 * t.str) * (1 + x.atk / 100) * rk;
  const body = P.reduce((a, i) => { const q = statsOf(i); a.hp += q.hp; a.def += q.def; return a; }, { hp: 70, def: 5 });
  const hp = body.hp * lf * (1 + 0.007 * t.vit) * (1 + x.hp / 100) * pow(rk, 0.6), def = body.def * lf * (1 + 0.008 * t.def) * (1 + x.def / 100) * pow(rk, 0.6);
  let crit = 5 + (cls.crit || 0) + agi * 0.35 + x.crit, critd = 60 + (cls.critd || 0) + x.critd; if (crit > 100) { critd += (crit - 100) * 1.5; crit = 100; }
  const st = {
    neo: 1, lvl: L, rank: min(D.RANKS.length - 1, Z.rk), rk: Z.rk, atk, def: Math.round(def), hp: Math.round(hp), crit, critd, aspd: 1 + agi * 0.008 + min(90, x.aspd) / 100, spd: 132 * (1 + agi * 0.0035 + min(40, x.spd) / 100), cdr: min(50, x.cdr) / 100, shadow: 1,
    cash: 1 + x.cash / 100, exp: 1 + x.exp / 100, ls: min(8, x.ls) / 100, taken: max(0.4, 1 + x.taken / 100), regen: min(4, x.regen) / 100, dodge: 1 + min(4, x.dodge), boon: 0, cls: cw.cls, wk: w.k, ak: G(eq.p).k, c1: cw.c1, c2: cw.c2, wstar: lookOf(w), w2: s ? { k: s.k, star: lookOf(s), cls: ITEMS[s.k].cls, c1: ITEMS[s.k].c1, c2: ITEMS[s.k].c2 } : null,
    ac1: ITEMS[G(eq.p).k].c1, ac2: ITEMS[G(eq.p).k].c2, skills: Z.slots.map(k => { if (!k) return null; const e = evoZ(Z, k); return { k, lv: Z.sk[k] || 1, mul: skMul(Z.sk[k] || 1), ...(e ? { ev: { ...e.z, c: e.c } } : {}) }; }), aw: awOf(w), lv: L, team: [], bl,
    bm: 1 + x.boss / 100, mm: 1 + x.multi / 100, pot: 1 + x.pot / 100 + 0.006 * t.dom, pcd: min(45, x.pcd) / 100, um: 1 + min(150, x.ult) / 100, luck: 1 + min(400, x.luck) / 100, form: 0,
    pw: live.map(b => ({ b, k: N.pwK(Z.pw[b]), star: min(5, N.starOf(Z.pw[b].n)), el: N.elemOf(b) })), mix: mix.map(m => [m[0], m[1], m[3], m[4]]), rc: N.rankCol(Z.rk), hk: G(eq.e)?.k || '', gk: G(eq.m)?.k || ''
  };
  if (cw.live) { const g = D.gripOf(w.k); st.live = { k: w.k, m: 1 + 0.12 * w.q }; st.atk *= g.atk * LIVE7; st.aspd *= g.aspd; st.dodge += g.dodge; }
  const cr = 1 + st.crit * st.critd / 1e4, bv = 1 + Object.values(bl).reduce((a, b) => a + b, 0) * 0.05, more = st.cdr * 0.8 + (x.spd + (st.dodge - 1) * 3) * 1e-2 * 0.4 + st.ls * 1.5 + st.regen * 3;
  const pw = st.pw.reduce((a, p) => a + 0.22 * p.k, 0) * st.pot * (1 + st.pcd) * (1 + 0.1 * st.mix.length);
  // ataque e resistência pesam juntos: quem só bate forte cai antes de terminar a luta
  st.off = st.atk * cr * st.aspd * 7 * bv * (1 + more) * (1 + (st.bm - 1) * 0.5 + (st.mm - 1) * 0.4) * (1 + pw) * (st.live ? 1 + 0.12 * st.live.m : 1);
  st.surv = 8 * pow(st.hp, 0.62) * pow(st.def * 12, 0.38) / st.taken * (1 + st.ls * 6 + st.regen * 8 + (st.dodge - 1) * 0.06 + (bl.escudo || 0) * 0.1 + (bl.pele || 0) * 0.1 + (bl.fenix ? 0.2 : 0) + (bl.vigor || 0) * 0.12);
  st.power = Math.round(pow(st.off, 0.55) * pow(st.surv, 0.45)); return st;
}
export const awOf = i => max(0, i.q - 1), lookOf = i => min(2, floor(i.plus / 10)) + 100 * awOf(i); // estrela pelo aprimoramento e forma desperta pela raridade
export const power7 = S => derive7(S).power;
// A ameaça que casa com a força dele agora.
export function fairOf(S, st = derive7(S)) { const v = st.power; let a = 1, b = 4; while (N.powAt(b) < v && b < 1e7) b *= 2; while (b - a > 0.5) { const m = (a + b) / 2; if (N.powAt(m) < v) a = m; else b = m; } return max(1, floor(a)); }
// Luta automática: venceu uma vez naquele lugar, vale lá em qualquer ameaça (a sugerida sobe a cada vitória). O traidor pede a mão dele.
// O corpo do rei velho: a cara é a de quem ele foi, a força é a do primeiro dia.
export function old7(S) { const st = derive7({ ...S, neo: newNeo() }); st.spd *= 0.56; st.aspd *= 0.62; st.atk *= 1.4; st.hp *= 0.7; st.skills = []; return st; }
export const auto7 = (Z, o) => !!Z && !!o && o.pl !== 'rito' && (Z.best[o.pl] || 0) > 0;
export const topOf = Z => max(0, ...N.PK.map(p => Z.best[p] || 0), Z.king ? N.RITE[Z.king - 1] : 0);
export const reach7 = Z => N.reachOf(topOf(Z));

// O que vale uma peça: quanto o poder sobe com ela no lugar da que está em uso.
export const whereT = t => ({ w: 'portal', r: 'castelo' })[t] || 'colosso';
export const slotOf = i => typeOf(i.k);
const withIt = (Z, i, at) => { const t = slotOf(i), eq = { ...Z.eq, r: [...Z.eq.r] }; if (t === 'r') { const same = eq.r.findIndex(id => id && gear(Z, id)?.k === i.k), j = at ?? (same >= 0 ? same : eq.r.indexOf(null) >= 0 ? eq.r.indexOf(null) : -1); if (j < 0) return null; eq.r[j] = i.id; } else { const k = at || t; if (k === 's' && (eq.w === i.id || isLive(Z, i.id) || isLive(Z, eq.w))) return null; if (ITEMS[i.k].live) eq.s = null; if (k === 'w' && eq.s === i.id) eq.s = null; eq[k] = i.id; } return eq; };
export function gainOf(S, i) {
  const Z = S.neo, P = derive7(S).power; if (worn(Z, i.id)) return 0; const t = slotOf(i), tries = t === 'r' ? (Z.eq.r.some(id => id && gear(Z, id)?.k === i.k) ? [undefined] : Z.eq.r.map((_, j) => j)) : t === 'w' ? Z.lvl >= DUAL ? ['w', 's'] : ['w'] : [t];
  let b = -Infinity; for (const a of tries) { const e = withIt(Z, i, a); if (e) b = max(b, derive7(S, Z, e).power - P); } return b;
}
export function wear(Z, id, at) {
  const i = gear(Z, id); if (!i) return false; const t = slotOf(i);
  if (t === 'r') { const j = Z.eq.r.indexOf(id); if (j >= 0) { Z.eq.r[j] = null; return true; } let k = Z.eq.r.findIndex(q => q && gear(Z, q)?.k === i.k); if (k < 0) k = at ?? Z.eq.r.indexOf(null); if (k < 0) return 'full'; Z.eq.r[k] = id; return true; }
  if (at === 's' && ITEMS[i.k].live) at = undefined; else if (at === 's' && alone(Z)) return false;
  if (at === 's') { if (Z.lvl < DUAL) return false; if (Z.eq.s === id) { Z.eq.s = null; return true; } if (Z.eq.w === id) { if (!Z.eq.s) return false; Z.eq.w = Z.eq.s; } Z.eq.s = id; return true; }
  if (Z.eq[t] === id) { if (t === 'e' || t === 'm') { Z.eq[t] = null; return true; } return false; } if (t === 'w' && Z.eq.s === id) Z.eq.s = Z.eq.w; Z.eq[t] = id; hands(Z); return true;
}
// Troca uma peça por vez pelo que mais sobe o poder, até nada melhorar.
export function wearBest(S, dry) {
  const Z = dry ? structuredClone(S.neo) : S.neo; let P = derive7(S, Z).power, ch = 0; const P0 = P, C = {};
  for (const t of ['w', 'e', 'p', 'm', 'r']) C[t] = Z.inv.filter(i => slotOf(i) === t).sort((a, b) => itemK(b) * (1 + b.a.length * 0.12) - itemK(a) * (1 + a.a.length * 0.12)).slice(0, 14);
  const climb = no => {
    for (let g = 0; g < 14; g++) { let b = null, bp = P * 1.0005; for (const t of ['w', 'e', 'p', 'm', 'r']) for (const i of C[t]) { if (t === 'w' && no?.(i)) continue; if (worn(Z, i.id) && !(t === 'w' && Z.eq.s === i.id)) continue; const at = t === 'r' ? (Z.eq.r.some(id => id && gear(Z, id)?.k === i.k) ? [undefined] : Z.eq.r.map((_, j) => j)) : t === 'w' ? Z.lvl >= DUAL ? ['w', 's'] : ['w'] : [t]; for (const a of at) { if (a === 's' && Z.eq.s === i.id) continue; const e = withIt(Z, i, a); if (!e) continue; const p = derive7(S, Z, e).power; if (p > bp) { bp = p; b = e; } } } if (!b) break; Z.eq = b; P = bp; ch++; }
  };
  climb();
  // Com arma viva na bolsa há dois caminhos, ela sozinha ou duas comuns, e um não se chega pelo outro trocando peça por peça.
  const V = C.w.filter(i => ITEMS[i.k].live), M = C.w.filter(i => !ITEMS[i.k].live); if (V.length && M.length) { const keep = structuredClone(Z.eq), kp = P, kc = ch, live = alone(Z); Z.eq = { ...Z.eq, w: (live ? M : V)[0].id, s: null }; P = derive7(S, Z).power; climb(i => !!ITEMS[i.k].live === live); if (P > kp * 1.0005) ch = kc + 1; else { Z.eq = keep; P = kp; ch = kc; } }
  return dry ? P / P0 : ch;
}
export const pay7 = (S, c) => { const Z = S.neo; for (const k in c) if ((k === 'gems' ? S.gems : Z[k]) < c[k]) return false; for (const k in c) if (k === 'gems') S.gems -= c[k]; else Z[k] -= c[k]; return true; };
export const can7 = (S, c) => Object.keys(c).every(k => (k === 'gems' ? S.gems : S.neo[k]) >= c[k]);
export function enhance7(S, id) { const i = gear(S.neo, id); if (!i || !pay7(S, N.upCost(i))) return false; i.plus++; S.neo.st.up++; job(S, 'up', 1); return true; }
// Traz a peça antiga para a maior ameaça que ele já venceu.
export const liftTo = Z => max(1, topOf(Z)); export function lift(S, id) { const i = gear(S.neo, id), T = liftTo(S.neo); if (!i || i.L >= T || !pay7(S, N.liftCost(i, T))) return false; i.L = T; return true; }
export function rise7(S, id) { const i = gear(S.neo, id); if (!i || i.q > 5 || i.q + 1 > N.QCAP(max(i.L, liftTo(S.neo))) || !pay7(S, N.riseCost(i))) return false; i.q++; i.a.push(...linesFor(i.k, N.LINES[i.q] - i.a.length, i.a.map(a => a[0]))); S.neo.col[i.k] = max(S.neo.col[i.k] || 0, i.q + 1); return true; }
// Troca um atributo por outro. O novo nunca é igual ao que saiu, e a força nunca vem abaixo de 35%.
export function reroll(S, id, n) { const i = gear(S.neo, id); if (!i?.a[n] || !pay7(S, N.rollCost(i))) return null; const old = i.a[n]; i.a[n] = linesFor(i.k, 1, i.a.map(a => a[0]))[0] || [old[0], roll()]; i.a[n][1] = max(350, i.a[n][1]); i.rr = (i.rr || 0) + 1; S.neo.st.roll++; return i.a[n]; }
export function meltOne(S, id) { const Z = S.neo, i = gear(Z, id); if (!i || i.fv || worn(Z, id)) return null; const g = N.melt(i); Z.frag += g.frag; Z.cash += g.cash; Z.inv = Z.inv.filter(q => q !== i); Z.st.melted++; job(S, 'melt', 1); return g; }
// O que dá para derreter sem pensar: nada em uso, nada favorito, e só o que é mais fraco que o que está no corpo.
export const trash = (S, qmax = 6) => { const Z = S.neo, K = i => itemK(i) * (1 + i.a.length * 0.1), base = t => { const L = t === 'r' ? Z.eq.r.filter(Boolean).map(id => gear(Z, id)) : [gear(Z, Z.eq[t])].filter(Boolean); return L.length ? min(...L.map(K)) : 0; }, keep = new Set(Z.sets.flatMap(z => z ? [z.eq.w, z.eq.s, z.eq.e, z.eq.p, z.eq.m, ...z.eq.r] : [])), one = {}; for (const i of Z.inv) if (typeOf(i.k) === 'r' && (!one[i.k] || K(i) > K(one[i.k]))) one[i.k] = i; return Z.inv.filter(i => !i.fv && !worn(Z, i.id) && !keep.has(i.id) && i.q <= qmax && (typeOf(i.k) === 'r' ? one[i.k] !== i : K(i) < base(typeOf(i.k)) * 0.92)); };
export const meltAll = (S, qmax) => { const L = trash(S, qmax); let f = 0, c = 0; for (const i of L) { const g = meltOne(S, i.id); f += g.frag; c += g.cash; } return { n: L.length, frag: f, cash: c }; };
export function take(Z, i) { Z.inv.push(i); const first = !Z.col[i.k]; Z.col[i.k] = max(Z.col[i.k] || 0, i.q + 1); return first; }
export function contract(S, k) { if (!okItem(k) || !N.whereOf(k) || !pay7(S, { gems: N.CT.gems })) return false; S.neo.ct = { k, n: N.CT.n }; return true; }
export function openSlot(S) { const Z = S.neo; if (Z.rs > 4 || !pay7(S, { gems: N.SLOT[Z.rs] })) return false; Z.rs++; Z.eq.r.push(null); return true; }

// ---------- poderes ----------
export function eat(S, b) { const Z = S.neo, p = Z.pw[b]; if (p) p.n++; else { Z.pw[b] = { n: 1, lv: 1 }; if (Z.act.length < N.slotsAt(Z.rk)) Z.act.push(b); } Z.st.eaten++; job(S, 'eat', 1); return !p; }
export function lit(Z, b) { const j = Z.act.indexOf(b); if (j >= 0) { Z.act.splice(j, 1); return true; } if (!Z.pw[b] || Z.act.length >= N.slotsAt(Z.rk)) return false; Z.act.push(b); return true; }
export function feed(S, b, n = 1) { const p = S.neo.pw[b]; let k = 0; while (p && k < n && pay7(S, { ess: N.pwCost(p) })) { p.lv++; k++; } return k; }
export function feedAll(S) { let n = 0; for (;;) { const b = [...S.neo.act].sort((x, y) => N.pwCost(S.neo.pw[x]) - N.pwCost(S.neo.pw[y]))[0]; if (!b || !feed(S, b)) return n; n++; } }
export const pwScore = (Z, b) => N.pwK(Z.pw[b]);
export function bestAct(S) { const Z = S.neo, n = N.slotsAt(Z.rk), L = Object.keys(Z.pw).sort((a, b) => pwScore(Z, b) - pwScore(Z, a)).slice(0, 16); let A = L.slice(0, n), P = derive7(S, Z, Z.eq, A).power; for (let g = 0; g < 12; g++) { let ok = 0; for (let i = 0; i < A.length; i++) for (const b of L) if (!A.includes(b)) { const T = [...A]; T[i] = b; const p = derive7(S, Z, Z.eq, T).power; if (p > P * 1.0005) { P = p; A = T; ok = 1; } } if (!ok) break; } return A; }

// ---------- nível e rank ----------
export function exp7(S, n) { const Z = S.neo; let up = 0; Z.exp += max(0, n); while (Z.exp >= N.expNeed(Z.lvl) && up < 5000) { Z.exp -= N.expNeed(Z.lvl); Z.lvl++; Z.pts += 3; Z.sp++; S.gems += Z.lvl <= 60 ? 1 : 2; up++; } return { up, skills: up ? learn7(Z) : [] }; }
export const featNow = (Z, k) => k === 'poderes' ? Object.keys(Z.pw).length : k === 'q' ? max(0, ...Object.values(Z.col)) - 1 : k === 'rito' ? Z.king - 1 : Z.best[k] || 0;
export const featText = f => !f ? '' : f[0] === 'poderes' ? `Devore ${f[1]} poderes diferentes` : f[0] === 'q' ? `Tenha um item ${N.RAR[f[1]].n}` : f[0] === 'rito' ? `Derrube ${BOSSES[N.KING[f[1]].b].n}` : `${N.PLACES[f[0]].n}: vença a ameaça ${f[1]}`;
export function nextRank(Z) { const i = Z.rk + 1, l = N.rankLvl(i), f = N.featOf(i), v = f ? featNow(Z, f[0]) : 0, okL = Z.lvl >= l, okF = !f || v >= f[1]; return { i, l, f, v, okL, okF, ok: okL && okF }; }
export function ascend(S) { const Z = S.neo, z = nextRank(Z); if (!z.ok) return null; Z.rk = z.i; const g = N.rankGems(z.i); S.gems += g; return { i: z.i, g }; }
export const placeOpen = (Z, p) => Z.lvl >= N.PLACES[p].at;
export const slotsNow = Z => N.slotsAt(Z.rk);
export const kingsOpen = Z => min(6, Z.king + 1);
export const riteReady = Z => Z.king < 6 && Z.rk === Z.king * 5 + 4 && Z.lvl >= N.rankLvl(Z.rk + 1); // o traidor só aparece quando você já é grande o bastante para incomodar
export function kingDown(S, i) { const Z = S.neo; if (i !== Z.king) return false; Z.king++; Z.best.rito = N.RITE[i]; Z.fl['rei' + i] = 1; eat(S, N.KING[i].b); return true; }

// ---------- encomendas ----------
// Três pedidos sempre abertos. Entregou um, outro aparece na hora: não vencem e não dependem do dia.
export const JOBS = {
  portal: ['Vença {n} Portais', 3], caca: ['Vença {n} Caçadas', 2], mina: ['Volte vivo de {n} Minas', 2], castelo: ['Tome {n} Castelos', 2], colosso: ['Quebre {n} Colossos', 2], abismo: ['Desça {n} andares do Abismo', 12], pesadelo: ['Vença {n} Pesadelos', 2], tumulo: ['Vença o Túmulo {n} vezes', 1],
  elite: ['Derrube {n} elites', 14], perf: ['Faça {n} esquivas perfeitas', 15], kill: ['Derrube {n} inimigos', 160], veio: ['Quebre {n} veios de ouro', 30], eat: ['Devore {n} poderes', 3], melt: ['Derreta {n} peças', 20], up: ['Aprimore {n} vezes', 8], hard: ['Vença {n} lutas brutais', 2]
};
export const jobText = j => JOBS[j.k][0].replace('{n}', j.g);
export function newJob(Z) { const L = Object.keys(JOBS).filter(k => !Z.jobs.some(j => j.k === k) && (!N.PLACES[k] || placeOpen(Z, k)) && !(k === 'eat' && Z.lvl < 5) && !(k === 'veio' && Z.lvl < 10)), k = pick(L), m = pick([1, 1, 1.5, 2]), g = max(1, round(JOBS[k][1] * m)), r = pick(Z.lvl < 35 ? ['gems', 'gems', 'frag', 'ess'] : ['gems', 'gems', 'frag', 'eter', 'eter', 'ess']); return { k, n: 0, g, L: Z.lvl, r, v: round({ gems: 14, eter: 14 + Z.lvl * 0.02, frag: 8 * pow(1 + Z.lvl / 60, 1.5), ess: N.essRun(Z.lvl) * 1.4 }[r] * m) }; }
export function fillJobs(Z) { while (Z.jobs.length < 3) Z.jobs.push(newJob(Z)); return Z.jobs; }
export function job(S, k, n) { for (const j of S.neo?.jobs || []) if (j.k === k) j.n = min(j.g, j.n + n); }
export function handIn(S, i) { const Z = S.neo, j = Z.jobs[i]; if (!j || j.n < j.g) return null; if (j.r === 'gems') S.gems += j.v; else Z[j.r] += j.v; Z.st.jobs++; Z.jobs.splice(i, 1); Z.jobs.splice(i, 0, newJob(Z)); return j; }
export function swapJob(S, i) { if (!S.neo.jobs[i] || !pay7(S, { gems: 5 })) return false; S.neo.jobs.splice(i, 1, newJob({ ...S.neo, jobs: S.neo.jobs })); return true; }

// ---------- o que uma partida entrega ----------
// Chance de cada queda. Roda no motor (celular ou servidor), com o que o caçador levou: sorte e contrato.
export function lootOf(o, p, big) { // o: {pl, k, L, part, b}; big: o fim da partida, não um inimigo qualquer
  const L = o.L, hot = 1 + N.heatPay[o.heat || 0], luck = (p.st.luck || 1) * hot, ct = p.ct && N.whereOf(p.ct)?.[0] === o.pl ? p.ct : null, out = [], K = o.k ?? 0, add = (L0, n) => { while (n > 0) { if (n < 1 && Math.random() > n) break; n--; const pool = L0.filter(k => okItem(k)), W = pool.map(k => k === ct ? N.CT.k * max(1, pool.length / 3) : 1), s = W.reduce((a, b) => a + b, 0); let u = Math.random() * s, j = 0; while (j < W.length - 1 && (u -= W[j]) > 0) j++; out.push(forge(pool[j], L * rnd(0.97, 1.03), N.rarity(L, luck * (big ? 1.5 : 1)))); } };
  const every = f => N.KING.slice(0, max(1, o.kn || 1)).flatMap((_, i) => f(i)), wp = [...N.WEAPONS[K], ...(ct ? [ct] : [])];
  switch (o.pl) {
    case 'portal': add(wp, big ? 1.5 * hot : 0.05); break;
    case 'castelo': add([...N.RELICS[K], ...(ct ? [ct] : [])], big ? 1.35 * hot : 0.02); break;
    case 'colosso': if (big) { const t = o.part || 'p'; add(every(i => N.PIECES[t].filter(k => ITEMS[k].kg === i)), 1.6 * hot); if (Math.random() < 0.05 * luck || ct === 'calo' && Math.random() < 0.4) add(['calo'], 1); } break;
    case 'pesadelo': if (big) add(N.LIVES, 0.9 * hot); break;
    case 'mina': if (big && (Math.random() < 0.05 * luck || ct && Math.random() < 0.35)) add(['pepita'], 1); break;
    case 'abismo': if (big && (Math.random() < 0.035 * luck || ct && Math.random() < 0.2)) add(['gotafundo'], 1); break;
    case 'tumulo': if (big && (Math.random() < 0.1 * luck || ct && Math.random() < 0.5)) add(['moedaolho'], 1); break;
    case 'rito': add([...N.WEAPONS[K], ...N.RELICS[K]], 2); out.forEach(i => { if (i.q < 3) { i.q = min(3, N.QCAP(L)); i.a.push(...linesFor(i.k, N.LINES[i.q] - i.a.length, i.a.map(a => a[0]))); } }); break;
  }
  return out;
}
// Depois da luta: o saque entra no save. won: chegou ao fim. Devolve o que mudou, para a tela contar.
export function bank7(S, o, won, L) {
  const Z = S.neo, g = { cash: round(L.cash), exp: L.exp, ess: round(L.ess), eter: round(L.eter || 0), items: [], pw: [], melted: 0, frag: 0 }; const pw0 = derive7(S).power, l0 = Z.lvl, abi = o.pl === 'abismo';
  Z.cash += g.cash; Z.ess += g.ess; Z.eter += g.eter; for (const i of L.items) { if (Z.inv.length >= INV) { const w = trash(S)[0]; if (w) { const q = meltOne(S, w.id); g.melted++; g.frag += q.frag; } else { Z.frag += N.SHARD[i.q]; g.frag += N.SHARD[i.q]; g.melted++; continue; } } g.items.push({ ...i, first: take(Z, i) }); }
  for (const b of L.pw || []) g.pw.push({ b, first: eat(S, b) }); g.lv = exp7(S, g.exp); const deep = abi ? L.deep || 0 : won ? o.L : 0; if (deep && o.pl !== 'rito') Z.best[o.pl] = max(Z.best[o.pl] || 0, deep);
  const t = Z.st; t.runs++; if (won || abi) t.wins++; for (const k in L.kills) t.kills += L.kills[k]; t.bosses += L.bosses.length; t.perfect += L.perfect; t.floors += abi ? L.floors : 0; t.veins += L.veins || 0; if (o.pl === 'mina' && won) t.mina += g.cash;
  if (abi) job(S, 'abismo', L.floors); else if (won) { job(S, o.pl, 1); if ((o.heat || 0) > 2) job(S, 'hard', 1); } job(S, 'elite', L.elites || 0); job(S, 'perf', L.perfect); job(S, 'kill', Object.values(L.kills).reduce((a, b) => a + b, 0)); job(S, 'veio', L.veins || 0);
  if (Z.ct && (won || abi) && N.whereOf(Z.ct.k)?.[0] === o.pl) { if (g.items.some(i => i.k === Z.ct.k)) g.ct = Z.ct.k; if (--Z.ct.n < 1) Z.ct = null; }
  if (won && o.pl === 'rito') { g.king = kingDown(S, o.k); } if (won && o.pl === 'tumulo') g.old = exhume(S, o.L, o.heat); g.up = Z.lvl - l0; g.p0 = pw0; g.p1 = derive7(S).power; return g;
}
// O Túmulo devolve uma peça do rei por vitória, a melhor que ainda está lá. Depois da última, o que sair é cópia.
export const buried = S => S.inv.filter(i => ITEMS[i.k].t !== 'r' && !S.neo.tomb[i.id]).sort((a, b) => (ITEMS[b.k].r - ITEMS[a.k].r) || b.plus - a.plus);
export function exhume(S, L, heat = 0) { const Z = S.neo, all = S.inv.filter(i => ITEMS[i.k].t !== 'r'), left = buried(S), o = left[0] || pick(all); if (!o) return null; if (left[0]) Z.tomb[o.id] = 1; const i = forge(o.k, L, max(min(3, N.QCAP(L)), N.rarity(L, 3 * (1 + N.heatPay[heat])))); i.plus = left[0] ? o.plus : 0; if (Z.inv.length >= INV) { const w = trash(S)[0]; if (w) meltOne(S, w.id); } take(Z, i); return { ...i, king: !!left[0] }; }
export const wanted = Z => { const n = Z.st.bosses + Z.st.eaten, R = [], pool = N.HUNT.filter((_, i) => i < 14 + Z.lvl * 0.5); for (let i = 0; R.length < 3 && i < 60; i++) { const h = Math.imul(n * 7 + i * 31 + 11, 2654435761) >>> 0, b = pool[h % pool.length]; if (!R.includes(b)) R.push(b); } return R; }; // três procurados por vez; muda a cada caçada
// O cartão que os outros veem. `z` diz que ele vive no mundo novo; o resto tem o mesmo formato de publicCard.
// o corpo mostra o que ele veste e o que ele já devorou
export const look7 = (S, st = derive7(S)) => ({ ...S.look, hk: S.neo.fl.semelmo ? '' : st.hk, gk: st.gk, pw: S.neo.fl.sempoder ? [] : [...new Set(st.pw.map(p => p.el))] });
export const card7 = S => { const Z = S.neo, st = derive7(S), w = gear(Z, Z.eq.w); return { name: S.name, lvl: Z.lvl, rank: S.rank, re: S.re, power: st.power, look: look7(S, st), prof: { ...S.prof, fav: undefined }, w: nameOf(w), a: nameOf(gear(Z, Z.eq.p)), wk: st.wk, wstar: st.wstar, w2: st.w2 && { k: st.w2.k, star: st.w2.star }, ak: st.ak, hk: st.hk, gk: st.gk, wcls: st.cls, fav: null, stats: { kills: S.stats.kills, bosses: S.stats.bosses, awake: S.stats.awake, coop: S.stats.coop }, abyss: Z.best.abismo || 0, z: { rk: Z.rk, king: Z.king, top: topOf(Z), pw: st.pw.map(p => p.b), els: st.pw.map(p => p.el) } }; };
export const spend7 = (Z, k, n = 1) => { n = min(n, Z.pts); if (n < 1) return false; Z.at[k] += n; Z.pts -= n; return true; };
export function autoPts(Z) { while (Z.pts > 0) for (const [k, w] of [['str', 3], ['vit', 2], ['def', 1], ['agi', 1], ['dom', 2]]) { const n = min(w, Z.pts); Z.at[k] += n; Z.pts -= n; } }
export const respec7 = S => { if (!pay7(S, { gems: 40 })) return false; const Z = S.neo; Z.pts = 3 * (Z.lvl - 1); for (const k in Z.at) Z.at[k] = 0; Z.sp = Z.lvl - 1; for (const k in Z.sk) Z.sk[k] = 1; Z.evo = {}; return true; };
export const saveSet7 = (Z, i, n) => { Z.sets[i] = { n: n || Z.sets[i]?.n || 'Conjunto ' + (i + 1), eq: structuredClone(Z.eq), act: [...Z.act], slots: [...Z.slots] }; };
export function useSet7(Z, i) { const z = Z.sets[i]; if (!z) return false; for (const k of ['w', 's', 'e', 'p', 'm']) if (z.eq[k] === null && k !== 'w' && k !== 'p') Z.eq[k] = null; else if (gear(Z, z.eq[k])) Z.eq[k] = z.eq[k]; if (Z.eq.s === Z.eq.w) Z.eq.s = null; hands(Z); Z.eq.r = Z.eq.r.map((o, j) => z.eq.r[j] && gear(Z, z.eq.r[j]) ? z.eq.r[j] : null); Z.act = z.act.filter(b => Z.pw[b]).slice(0, N.slotsAt(Z.rk)); z.slots.forEach((k, j) => { if (k && Z.sk[k]) setSlot7(Z, j, k); }); return true; }
export const todo7 = S => { const Z = S.neo; return (Z.jobs.some(j => j.n >= j.g) ? 1 : 0) + (nextRank(Z).ok ? 1 : 0); };

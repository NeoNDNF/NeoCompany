// Motor de luta: todos os modos chegam ao fim sem erro nem número inválido.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { createRun, makePlayer, step, chooseBoon, castSkill, castUlt, startDodge, rollBoons, hitEnemy, inZone, W, H } from '../public/js/engine.js';
import * as Aim from '../public/js/aim.js';
import * as Lg from '../public/js/legion.js';
import * as Q from '../public/js/quest.js';
import { drive, pilot } from '../public/js/bot.js';

const hero = (S, i = 0) => makePlayer(i, 'p' + i, S.look, R.derive(S), i);
function sim(o, n, boost, max = 240, see) {
  const S = R.newSave('t'); const ps = Array.from({ length: n }, (_, i) => hero(S, i)); for (const p of ps) { p.st.atk *= boost; p.hp = p.max = p.st.hp = 1e9; }
  const r = createRun({ ...o, players: ps, co: n > 1 }); let t = 0;
  while (r.state !== 'won' && r.state !== 'lost' && t < max) {
    for (const p of ps) drive(r, p, 1 / 30, 0.8); step(r, 1 / 30); t += 1 / 30; JSON.stringify(r.ev); if (see) for (const e of r.ev) see(e, r); r.ev.length = 0;
    for (const p of ps) { assert.ok(p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H, 'fora da arena'); assert.ok(Number.isFinite(p.hp)); if (r.offers[p.id]) chooseBoon(r, p.id, 0); }
    for (const e of r.en) assert.ok(Number.isFinite(e.x + e.y + e.hp), e.key);
  }
  return { r, ps, t };
}
const B = [40, 90, 200, 420, 900, 2e3, 5e3, 1e4, 3e4, 6e4, 1.2e5, 2.2e5, 4e5, 7e5, 1e6, 1.5e6, 2.4e6, 4e6, 7e6, 9e6, 1.6e7, 2.8e7, 4.6e7, 7.6e7, 1.3e8, 2.1e8, 3.4e8];
for (let tier = 0; tier <= D.TOP; tier++) test(`portal ${D.RANKS[tier]} até o boss cair`, () => { const x = sim({ mode: 'portal', tier }, 1, B[tier] * 3); assert.equal(x.r.state, 'won'); assert.ok(x.ps[0].loot.bosses.length >= 1); assert.ok(x.ps[0].loot.exp > 0 && x.ps[0].loot.cash > 0); });
for (let tier = D.OUT; tier <= D.LAST; tier++) test(`região ${D.RANKS[tier]}: três marcos e o boss`, () => {
  const S = D.PORTAL_BOSS[tier], marks = [], x = sim({ mode: 'portal', tier }, 1, B[tier], 400, e => { if (e[0] === 'mark') marks.push(e[1]); }), L = x.ps[0].loot; assert.equal(x.r.state, 'won'); assert.equal(x.r.waves, 3); assert.deepEqual(marks, Array(3).fill(tier - D.OUT)); assert.equal(x.r.obj, null);
  assert.equal(L.bosses.length, 1); assert.ok(S.includes(L.bosses[0]) && S.includes(x.r.lastBoss)); assert.ok(L.exp > D.RUN_EXP[tier] * 0.5 && L.cash > D.RUN_CASH[tier] * 0.4 && L.ess > 0, `${L.exp} ${L.cash}`); for (const i of L.items) assert.ok(D.ITEMS[i.k].r <= tier);
});
for (let tier = D.RUI; tier <= D.ORI_LAST; tier++) test(`região ${D.RANKS[tier]}: a regra do lugar, três objetivos e o boss`, () => {
  const seen = new Set(), go = () => sim({ mode: 'portal', tier }, 1, B[tier], 600, (e, r) => { seen.add(e[0]); assert.ok(r.wx && r.fld); }); let x = go(); for (let i = 0; i < 3 && x.r.state !== 'won'; i++) x = go(); const L = x.ps[0].loot; assert.equal(x.r.state, 'won'); assert.equal(x.r.waves, 3); assert.equal(L.bosses.length, 1); assert.ok(D.PORTAL_BOSS[tier].includes(L.bosses[0])); assert.ok(L.exp > D.RUN_EXP[tier] * 0.5 && L.cash > D.RUN_CASH[tier] * 0.4, `${L.exp} ${L.cash}`); for (const i of L.items) assert.ok(D.ITEMS[i.k].r <= tier); assert.ok(!L.kills.relogio1 && !L.kills.coracao1); assert.ok(seen.has('mark'));
});
for (const tier of Object.keys(D.MIS).map(Number)) for (const [mi, M] of D.MIS[tier].entries()) test(`missão ${D.RANKS[tier]}.${mi + 1} ${M.n} (${M.k}): chega ao fim, um boss no saque`, () => {
  let x; for (let i = 0; i < 4 && x?.r.state !== 'won'; i++) x = sim({ mode: 'portal', tier, kind: M.k, mi }, 1, B[tier] * 1.4, 500); const L = x.ps[0].loot; assert.equal(x.r.state, 'won'); assert.deepEqual([...L.bosses].sort(), [M.boss, ...(M.rival ? [M.rival] : [])].sort()); assert.ok(L.exp > D.RUN_EXP[tier] * 0.6 && L.cash > D.RUN_CASH[tier] * 0.5, `${L.exp} ${L.cash}`); for (const i of L.items) assert.ok(D.ITEMS[i.k].r <= tier, i.k);
});
for (const kind of ['onda', 'caca', 'fuga', 'exped']) for (const tier of [0, 4, 10, 17]) test(`${Q.KIND[kind].n} no rank ${D.RANKS[tier]}, sozinho e em grupo`, () => { for (const n of [1, 3]) { let x; for (let i = 0; i < 4 && x?.r.state !== 'won'; i++) x = sim({ mode: 'portal', tier, kind }, n, B[tier] * 1.4, 500); assert.equal(x.r.state, 'won', String(n)); assert.equal(x.ps[0].loot.bosses.length, 1); } });
for (let tier = 0; tier <= D.TOP; tier++) test(`portal fundido ${D.RANKS[tier]}: dois bosses de regiões diferentes, um saque de cada`, () => {
  const x = sim({ mode: 'fuse', tier }, 1, B[tier] * 4), L = x.ps[0].loot; assert.equal(x.r.state, 'won'); assert.equal(L.bosses.length, 2); const g = D.FUSE_BOSS[D.fuseOf(tier)].map(l => L.bosses.filter(b => l.includes(b)).length); assert.equal(Math.max(...g), 1, String(L.bosses)); assert.ok(L.exp > 0 && L.cash > 0);
});
test('a Queda não se vence nem se perde: acaba, sem saque', () => { for (const atk of [1, 1e12]) { const x = sim({ mode: 'queda' }, 1, atk, 200), L = x.ps[0].loot; assert.equal(x.r.state, 'won'); assert.equal(x.r.fell, 1); assert.deepEqual([L.cash, L.exp, L.items.length, L.bosses.length], [0, 0, 0, 0]); assert.ok(x.t < 140); } });
test('Forma de Imperador: cada pedaço da coroa acrescenta uma coisa', () => {
  for (let form = 1; form < 7; form++) { const { r, p } = arena('giro'); p.atkCd = 0; p.st.form = form; p.st.shadow = 1; p.ult = 100; for (const q of r.en) { q.x = p.x + 40; q.y = p.y; } assert.ok(castUlt(r, p)); assert.equal(p.reign, 1); assert.equal(p.ultT, form > 1 ? 9 : 7); let moon = 0, fall = 0, dec = 0; for (let i = 0; i < 330; i++) { p.hp = p.max; step(r, 1 / 30); moon ||= r.ev.some(e => e[0] === 'sh' && e[10] === 'moon'); if (i === 60) { startDodge(r, p); dec = r.zones.some(z => z.st === 'skyfall'); } if (p.ultT <= 0 && !p.reign) fall ||= r.zones.some(z => z.st === 'skyfall'); } assert.ok(moon); assert.equal(!!dec, form > 4); assert.equal(!!fall, form > 5); assert.ok(!p.reign); }
});
test('cada Coroa muda o jeito de lutar', () => {
  { const { r, p } = arena('giro'); p.st.crown = 'lamina'; startDodge(r, p); assert.ok(r.zones.some(z => z.st === 'dodgecut' && z.own === p.id)); } { const { r, p } = arena('giro'), one = (hp, dbl) => { p.hp = p.max * hp; p.dbl = dbl; const e = r.en[0]; e.hp = e.max = 1e12; e.stag = 0; p.st.crit = 0; let s = 0; for (let i = 0; i < 60; i++) s += hitEnemy(r, e, 1000, { p, nocrit: 1 }); return s; }; assert.ok(one(1, 0) > 0); }
  { const { r, p } = arena('giro'); p.st.crown = 'ruina'; p.atkCd = 0; let c = 0; for (let i = 0; i < 90; i++) { p.hp = p.max; r.en[0].x = p.x + 40; r.en[0].y = p.y; step(r, 1 / 30); c ||= r.zones.some(z => z.st === 'crackhit'); } assert.ok(c); }
});
test('marco da região: enche com gente dentro, mais devagar com inimigo junto, e escorre vazio', () => {
  for (const tier of [9, 12, 13]) {
    const p = hero(R.newSave('t')), r = createRun({ mode: 'portal', tier, players: [p] }); p.st.atk = 0; p.max = p.hp = 1e12; while (r.state !== 'fight') step(r, 1 / 30); const go = (f, n = 30) => { const a = r.obj.p; for (let i = 0; i < n; i++) { p.hp = p.max; f(); step(r, 1 / 30); } return r.obj ? r.obj.p - a : 1; }, far = () => { r.en = []; p.x = r.obj.x < W / 2 ? W - 60 : 60; p.y = r.obj.y < H / 2 ? H - 60 : 80; }, inn = () => { r.en = []; p.x = r.obj.x; p.y = r.obj.y; };
    assert.equal(go(far), 0); const a = go(inn); assert.ok(a > 0.1 && a < 0.16, 'por segundo ' + a); const out = go(far); assert.ok(out < 0 && out > -a / 3, 'escorre devagar ' + out); while (!r.en.length) { r.obj.p = 0; p.hp = p.max; step(r, 1 / 30); } r.obj.p = 0;
    const b = go(() => { for (const e of r.en) { e.born = 0; e.fz = 9; e.x = r.obj.x; e.y = r.obj.y; } p.x = r.obj.x; p.y = r.obj.y; }); assert.ok(b > 0 && b < a * 0.6, `com inimigo ${b}, sem ${a}`); assert.equal(r.obj.hot, 1);
    r.obj.p = 0; const x0 = r.obj.x, y0 = r.obj.y; go(inn, 150); assert.ok(r.obj); if (tier > 9) assert.ok(Math.hypot(r.obj.x - x0, r.obj.y - y0) > 20, 'o marco desta região anda'); else assert.deepEqual([r.obj.x, r.obj.y], [x0, y0]);
    const c0 = p.loot.cash; for (let i = 0; i < 600 && r.obj; i++) { inn(); p.hp = p.max; step(r, 1 / 30); } assert.equal(r.obj, null); assert.ok(p.loot.cash > c0 && p.loot.exp > 0, 'dominar o marco paga na hora'); assert.equal(r.state, 'clear'); assert.equal(r.en.length, 0);
  }
});
for (const boss of [...D.LORDS, 'guardiao']) test(`luta contra ${D.BOSSES[boss].n}: sem saque, uma fase de cada vez`, () => {
  const b = D.BOSSES[boss], rage = [], x = sim({ mode: 'lord', boss }, 1, B[Math.floor(b.t)] / 6, 400, e => { if (e[0] === 'rage') rage.push(e[1]); }), L = x.ps[0].loot; assert.equal(x.r.state, 'won'); assert.equal(x.r.lastBoss, boss); assert.equal(x.r.wave, 1); assert.equal(rage.length, b.p3 ? 2 : 1);
  assert.deepEqual([L.cash, L.exp, L.ess, L.items.length, L.bosses.length, L.kills[boss]], [0, 0, 0, 0, 0, 1]);
});
// Cada golpe novo sozinho, contra alguém parado: é anunciado, acerta depois do aviso e some quando o boss cai.
const only = (k, ...a) => { const b = D.BOSSES.guardiao, old = [b.p1, b.p2, b.p3]; b.p1 = b.p2 = b.p3 = [[k, ...a]]; return () => { [b.p1, b.p2, b.p3] = old; }; };
for (const [k, n, want] of [
  ['sweep', 2, s => s.z.filter(z => z.k === 'cone' && z.r > 150).length >= 2], ['gates', 5, s => s.z.filter(z => z.st === 'lance' && z.len === 700).length >= 5 && s.fx.gate >= 5],
  ['halves', 2, s => { const h = s.z.filter(z => z.st === 'half'); return h.length >= 4 && Math.abs(h[1].tel - h[0].tel) > 0.9 && (h[0].x !== h[1].x || h[0].y !== h[1].y); }], ['volley', 7, s => new Set(s.z.filter(z => z.st === 'arrows').slice(0, 7).map(z => z.x + '|' + z.y)).size === 7],
  ['blades', 9, s => s.z.filter(z => z.st === 'sword').length >= 9 && s.shot.blade >= 9], ['mirror', 4, s => s.ghost >= 3 && s.z.filter(z => z.st === 'slash' && z.len === 370).length >= 4], ['clock', 1, s => { const c = s.z.filter(z => z.k === 'beam'); return c.length >= 2 && c.every(z => z.x === Math.round(W / 2 * 10) / 10 && z.dur > 4 && z.va); }]
]) test('golpe ' + k, () => {
  const back = only(k, n); try {
    const p = hero(R.newSave('t')), r = createRun({ mode: 'lord', boss: 'guardiao', players: [p] }), s = { z: [], fx: {}, shot: {}, ghost: 0 }; p.st.atk = 0; let dmg = 0, first = Infinity, hitAt = 0;
    for (let i = 0; i < 60 * 40; i++) {
      p.max = p.hp = 1e9; p.shield = 0; p.x = W / 2; p.y = H * 0.7; step(r, 1 / 60); if (p.hp < 1e9) { dmg += 1e9 - p.hp; hitAt ||= r.t; }
      for (const e of r.ev) { if (e[0] === 'z') { s.z.push(e[1]); if (e[1].foe) { assert.ok(e[1].tel >= 0.35, 'aviso curto demais: ' + e[1].tel); first = Math.min(first, r.t + e[1].tel); } } if (e[0] === 'fx') s.fx[e[1]] = (s.fx[e[1]] || 0) + 1; if (e[0] === 'sh') s.shot[e[10]] = (s.shot[e[10]] || 0) + 1; if (e[0] === 'ghost') s.ghost++; } r.ev.length = 0;
      if (r.boss) assert.ok(Number.isFinite(r.boss.x + r.boss.y) && r.boss.x >= 0 && r.boss.x <= W && r.boss.y >= 0 && r.boss.y <= H, 'boss fora da arena'); for (const z of r.zones) assert.ok(Number.isFinite(z.x + z.y + z.a)); for (const q of r.shots) assert.ok(Number.isFinite(q.x + q.y));
    }
    assert.ok(want(s), JSON.stringify([s.fx, s.shot, s.ghost, s.z.slice(0, 4)])); assert.ok(dmg > 0, 'parado, leva o golpe'); assert.ok(hitAt >= first - 0.05, 'nada acerta antes do aviso'); assert.ok(r.zones.length < 60 && r.shots.length < 220);
    r.boss.hp = 1; p.st.atk = 1e9; p.x = r.boss.x + 20; p.y = r.boss.y; for (let i = 0; i < 900 && r.state !== 'won'; i++) { p.hp = p.max; if (r.boss) { p.x = r.boss.x + 20; p.y = r.boss.y; } step(r, 1 / 60); } assert.equal(r.state, 'won'); assert.equal(r.zones.length + r.shots.length, 0);
  } finally { back(); }
});
// Espera um inimigo com o jeito pedido aparecer e deixa só ele (e um companheiro, se precisar).
function meet(ai, tier) { for (let n = 0; n < 40; n++) { const p = hero(R.newSave('t')), r = createRun({ mode: 'portal', tier, players: [p] }); r.ob = []; p.st.atk = 0; p.atkCd = 1e9; for (let i = 0; i < 700; i++) { p.hp = p.max = 1e9; step(r, 1 / 30); const e = r.en.find(q => q.ai === ai && !q.elite); if (e) { r.en = r.en.filter(q => q === e || q.ai !== ai).slice(0, 2); if (!r.en.includes(e)) r.en = [e]; e.born = 0; r.queue = []; r.pulse = 1e9; r.ev.length = 0; return { p, r, e }; } } } throw new Error('não apareceu ' + ai); }
test('caçador inimigo: avança, termina com um corte e rola quando apanha', () => {
  const { p, r, e } = meet('duel', 9); r.en = [e]; let rush = 0, cut = 0, hurt = 0; for (let i = 0; i < 60 * 20; i++) { p.x = W / 2; p.y = H / 2; p.hp = p.max; e.hp = e.max; r.obj.p = 0; step(r, 1 / 60); if (p.hp < p.max) hurt++; if (e.st === 2) rush++; for (const v of r.ev) if (v[0] === 'z' && v[1].st === 'claw' && v[1].foe) cut++; r.ev.length = 0; } assert.ok(rush > 5 && cut >= 2 && hurt, `${rush} ${cut} ${hurt}`);
  let roll = 0, miss = 0; for (let i = 0; i < 60 * 60 && !(roll && miss); i++) { p.x = W / 2; p.y = H / 2; p.hp = p.max; r.obj.p = 0; e.hp = e.max; const h = e.hp; if (i % 30 === 0 || e.ifr > 0) hitEnemy(r, e, 10, { p }); if (e.ifr > 0) assert.equal(e.hp, h, 'rolando ele não leva dano'); step(r, 1 / 60); for (const v of r.ev) if (v[0] === 'fx') { roll += v[1] === 'roll'; miss += v[1] === 'miss'; } r.ev.length = 0; } assert.ok(roll && miss);
});
test('curandeira: cura o companheiro ferido, nunca além do máximo; sem ferido, atira', () => {
  let t; do t = meet('cura', 9); while (t.r.en.length < 2); const { p, r, e } = t, q = r.en.find(z => z !== e); q.born = 0; let mend = 0, orb = 0; const run = (s, f) => { for (let i = 0; i < 60 * s; i++) { p.x = W / 2; p.y = H * 0.8; p.hp = p.max; r.obj.p = 0; q.fz = 9; q.x = e.x + 60; q.y = e.y; f?.(); step(r, 1 / 60); for (const v of r.ev) { if (v[0] === 'fx' && v[1] === 'mend') mend++; if (v[0] === 'sh' && v[8]) orb++; } r.ev.length = 0; } };
  q.hp = q.max * 0.4; const h0 = q.hp; run(12); assert.ok(mend > 0 && q.hp > h0 && q.hp <= q.max, `${mend} ${h0} ${q.hp}`); q.hp = q.max; const m0 = mend; orb = 0; run(12, () => { q.hp = q.max; }); assert.equal(mend, m0, 'não cura quem está inteiro'); assert.ok(orb > 0);
});
test('baú faminto: parado até alguém chegar perto', () => {
  const { p, r, e } = meet('mimic', 10); r.en = [e]; e.t = 0; assert.equal(e.st, 5); const x = e.x, y = e.y, far = () => { p.x = e.x < W / 2 ? W - 40 : 40; p.y = e.y < H / 2 ? H - 60 : 80; p.hp = p.max; r.obj.p = 0; }; for (let i = 0; i < 180; i++) { far(); step(r, 1 / 60); } assert.deepEqual([e.st, e.x, e.y], [5, x, y]); r.ev.length = 0;
  p.x = e.x + 80; p.y = e.y; step(r, 1 / 60); step(r, 1 / 60); assert.ok(r.ev.some(v => v[0] === 'fx' && v[1] === 'boo')); assert.equal(e.ai, 'hop'); let hurt = 0; for (let i = 0; i < 60 * 12; i++) { p.hp = p.max; r.obj.p = 0; p.x = W / 2; p.y = H / 2; step(r, 1 / 60); hurt += p.hp < p.max; } assert.ok(hurt, 'acordado, ataca'); const z = meet('mimic', 10); z.r.en = [z.e]; z.e.t = 0; hitEnemy(z.r, z.e, 5, { p: z.p }); z.p.x = 40; step(z.r, 1 / 60); assert.notEqual(z.e.st, 5, 'apanhou, acorda');
});
test('prova de rank', () => assert.equal(sim({ mode: 'exam', tier: 3.6 }, 1, 9e3).r.state, 'won'));
test('co-op escala com o grupo e todos ganham saque', () => {
  const boss = n => { const S = R.newSave('t'), ps = Array.from({ length: n }, (_, i) => hero(S, i)), r = createRun({ mode: 'exam', tier: 0.6, players: ps, co: n > 1 }); for (let i = 0; i < 600 && !r.boss; i++) step(r, 1 / 30); return r.boss.max; };
  const [h1, h2, h4] = [1, 2, 4].map(boss); assert.ok(h2 > h1 * 1.4 && h4 > h2 * 1.4, `${h1} ${h2} ${h4}`);
  const x = sim({ mode: 'portal', tier: 0 }, 4, 200); assert.equal(x.r.state, 'won'); for (const p of x.ps) assert.ok(p.loot.exp > 0 && p.loot.cash > 0);
  const y = sim({ mode: 'portal', tier: 10 }, 4, B[10] * 3); assert.equal(y.r.state, 'won'); for (const p of y.ps) assert.ok(p.loot.bosses.length === 1 && p.loot.exp > 0 && p.loot.cash > 0, 'região em grupo');
});
test('castelo e abismo avançam de andar', () => { const c = sim({ mode: 'castle', tier: 0, castle: 'sombrio', floor: 1 }, 1, 3e4, 60); assert.ok(c.r.floor > 3 || c.r.state === 'won'); const a = sim({ mode: 'abyss', tier: 1, floor: 1 }, 1, 3e4, 60); assert.ok(a.r.floor > 3); });
test('sem jogar, o caçador fraco perde', () => { const p = hero(R.newSave('t')), r = createRun({ mode: 'portal', tier: 6, players: [p] }); for (let i = 0; i < 30 * 120 && r.state !== 'lost'; i++) { step(r, 1 / 30); r.ev.length = 0; if (r.offers[p.id]) chooseBoon(r, p.id, 0); } assert.equal(r.state, 'lost'); });
test('habilidade em recarga e especial vazio não disparam', () => { const p = hero(R.newSave('t')), r = createRun({ mode: 'portal', tier: 0, players: [p] }); for (let i = 0; i < 90; i++) step(r, 1 / 30); assert.ok(castSkill(r, p, 0)); assert.ok(!castSkill(r, p, 0)); assert.ok(!castSkill(r, p, 2)); p.ult = 10; assert.ok(!castUlt(r, p)); assert.ok(startDodge(r, p)); assert.ok(!startDodge(r, p)); });
test('bênçãos quase esgotadas não travam a partida', () => {
  const p = hero(R.newSave('t')), r = createRun({ mode: 'abyss', floor: 1, players: [p] }); for (const k in D.BOONS) p.bl[k] = D.BOONS[k].max;
  p.bl.furia--; p.bl.pele--; assert.deepEqual(rollBoons(r, p).sort(), ['furia', 'pele']); p.bl.furia++; p.bl.pele++; assert.deepEqual(rollBoons(r, p), []);
  r.wave = 2; r.state = 'clear'; r.stT = 0; step(r, 1 / 30); step(r, 1 / 30); assert.equal(r.state, 'ready');
});
test('inimigo congelado ou abatido não completa o golpe', () => {
  for (const how of ['gelo', 'morte']) {
    let p, r, e; // sorteia de novo quando a primeira onda não traz ninguém que prepara golpe no chão
    for (let n = 0; n < 12 && !e; n++) { p = hero(R.newSave('t')); r = createRun({ mode: 'portal', tier: 0, players: [p] }); p.st.atk = how === 'morte' ? 1e9 : 0; p.hp = p.max = 1e6; p.atkCd = 1e9; for (let i = 0; i < 1200 && !e; i++) { step(r, 1 / 60); e = r.en.find(q => q.st === 1 && r.zones.some(z => z.src === q)); } } assert.ok(e);
    if (how === 'morte') { p.atkCd = 0; p.x = e.x + e.r; p.y = e.y; } else { p.x = e.x + e.r; p.y = e.y; p.cds = [0, 0, 0]; p.st.skills[0] = { k: 'nova', lv: 1 }; castSkill(r, p, 0); }
    for (let k = 0; k < 9; k++) step(r, 1 / 60); assert.ok(how === 'morte' ? e.dead : e.fz > 0, how); assert.ok(!r.zones.some(z => z.src === e), how);
  }
});
test('poção gasta um uso a cada 10 andares e o efeito acaba junto', () => {
  const S = R.newSave('t'); S.pots = { exp: { u: [4, 2], on: 2 }, cash: { u: [9, 0], on: 1 }, forca: { u: [0, 1], on: 2 } }; const base = R.derive(S).atk, p = R.drink(S, hero(S), 'castle'); p.st.atk = 3e6; p.hp = p.max = p.st.hp = 1e9;
  const r = createRun({ mode: 'castle', castle: 'sombrio', floor: 1, players: [p] }); let t = 0; const at = {};
  while (r.floor < 22 && r.state !== 'won' && t < 600) { drive(r, p, 1 / 30, 0.8); step(r, 1 / 30); t += 1 / 30; r.ev.length = 0; if (r.offers[0]) chooseBoon(r, 0, 0); at[r.floor] = [p.kExp, p.kCash, p.loot.pots, Math.round(p.st.atk)]; }
  assert.deepEqual(at[10], [3, 2, 1, 3e6]); assert.deepEqual(at[11], [3, 2, 2, 1875000]); assert.deepEqual(at[21], [1, 2, 3, 1875000]);
  assert.deepEqual(R.usePotions(S, p.loot.pots, 'castle'), [['cash', 2, 6], ['exp', 3, 0], ['forca', 1.6, 0]]); assert.deepEqual(S.pots, { exp: { u: [4, 0], on: 0 }, cash: { u: [6, 0], on: 1 } }); assert.ok(base > 0);
  const Q = R.newSave('t'); Q.pots = { exp: { u: [0, 5], on: 2 }, forca: { u: [3, 0], on: 1 } }; R.usePotions(Q, 1, 'exam'); assert.deepEqual(Q.pots, { exp: { u: [0, 5], on: 2 }, forca: { u: [2, 0], on: 1 } }, 'duelo só gasta Força');
});
test('o Abismo continua depois do andar 55', () => {
  for (const floor of [54, 55, 60, 100, 250]) { const p = hero(R.newSave('t')); p.hp = p.max = 1e12; const r = createRun({ mode: 'abyss', floor, players: [p] }); for (let i = 0; i < 400; i++) { p.hp = p.max; step(r, 1 / 60); } assert.ok(r.en.length || r.boss, 'andar ' + floor); }
});

test('duas armas: direita, esquerda e as duas juntas, para todo par de tipos', () => {
  const K = {}; for (const i of Object.values(D.ITEMS)) if (i.t === 'w') K[i.cls] ||= i.k;
  for (const a in K) for (const b in K) {
    const S = R.newSave('x'); S.lvl = 60; const w = R.makeItem(K[a]), o = R.makeItem(K[b]); S.inv.push(w, o); S.eq.w = w.id; S.eq.s = o.id;
    const p = hero(S), r = createRun({ mode: 'portal', tier: 0, players: [p] }); assert.equal(p.st.w2.k, K[b]); assert.equal(p.st.w2.star, 0);
    const L = []; for (let i = 0; i < 1200 && L.length < 12; i++) {
      p.hp = p.max; for (const e of r.en) { e.hp = e.max = 1e9; if (e.born <= 0) { e.x = p.x + 30; e.y = p.y; } } step(r, 1 / 30); for (const e of r.ev.splice(0)) if (e[0] === 'sw') L.push(e);
    }
    const s = L.map(e => e[4]).join(''); assert.ok(s.startsWith('1536153'), `${a}+${b}: ${s}`); assert.ok(L.every(e => e[3] === (e[4] > 4 ? b : a)), `${a}+${b}`); assert.equal(L[2][8], 1);
  }
});

// ---------- habilidades do Outro Lado ----------
const RG = Object.keys(D.SKILLS).filter(k => D.SKILLS[k].rg), arena = (k, o = { mode: 'portal', tier: 9 }) => {
  const S = R.newSave('x'); S.lvl = 60; const p = hero(S), r = createRun({ ...o, players: [p] }); p.st.skills = [{ k, lv: 1 }, null, null]; p.st.team = []; p.hp = p.max = p.st.hp = 1e9;
  const big = () => { p.hp = p.max; for (const e of r.en) if (e.max !== 1e12) e.hp = e.max = 1e12; }; for (let i = 0; i < 900 && !(r.state === 'fight' && r.en.length > 1 && r.en.every(e => e.born <= 0)); i++) { big(); step(r, 1 / 30); } p.atkCd = 1e9; r.ev.length = 0; return { r, p, big };
};
test('cada habilidade do Outro Lado acerta, fere e termina sem deixar resto', () => {
  assert.deepEqual(RG.map(k => D.SKILLS[k].rg), [9, 10, 11, 12, 13, 14, 16, 18, 19, 21, 22, 24, 26]); const L = Object.keys(D.SKILLS), at = k => D.SKILLS[k].rg ? 1000 + D.SKILLS[k].rg : D.SKILLS[k].lvl; L.forEach((k, i) => { if (i) { assert.ok(at(k) > at(L[i - 1]), k + ' fora de ordem'); assert.ok(R.skillPow(k) > R.skillPow(L[i - 1]), k + ' não é mais forte que a anterior'); } });
  for (const k of RG) { const { r, p } = arena(k); const e = r.en[0]; p.x = 340; p.y = 480; for (const q of r.en) { q.x = 400; q.y = 460; } assert.ok(castSkill(r, p, 0), k); const hp = e.hp; for (let i = 0; i < 210; i++) { p.hp = p.max; step(r, 1 / 30); JSON.stringify(r.ev); assert.ok(Number.isFinite(p.x + e.x + e.hp)); } assert.ok(r.en.every(q => q.hp < q.max), k + ' não feriu todos'); assert.ok(e.hp < hp); assert.ok(!r.zones.some(z => z.own === p.id), k + ' deixou zona'); assert.ok(!(r.still > 0)); }
});
test('Parar o Tempo segura inimigos, tiros e golpes, e solta tudo depois', () => {
  const { r, p } = arena('tempo'); for (let i = 0; i < 40; i++) { p.hp = p.max; step(r, 1 / 30); } r.zones = [{ id: 9e5, k: 'c', x: p.x, y: p.y, r: 90, tel: 1, t: 0, dmg: 50, foe: 1, a: 0 }]; r.shots = [{ id: 9e6, x: 200, y: 200, vx: 60, vy: 0, r: 6, life: 9, foe: 1, dmg: 5 }]; p.hp = p.max;
  const f = r.en.map(e => [e.x, e.y]); assert.ok(castSkill(r, p, 0)); assert.ok(!castSkill(r, p, 0)); for (let i = 0; i < 60; i++) step(r, 1 / 30); assert.deepEqual(r.en.slice(0, f.length).map(e => [e.x, e.y]), f); assert.equal(r.zones[0].t, 0); assert.equal(r.shots[0].x, 200); assert.equal(p.hp, p.max);
  let end = 0; for (let i = 0; i < 80; i++) { step(r, 1 / 30); end ||= r.ev.some(e => e[0] === 'still' && !e[1]); } assert.ok(end); assert.ok(p.hp < p.max);
});
test('Morte Vendida salva uma vez por partida, e nunca no boss da semana', () => {
  for (const [mode, ok] of [['portal', true], ['week', false]]) { const { r, p } = arena('pacto', mode === 'week' ? { mode, tier: 5, boss: D.PORTAL_BOSS[5][0] } : undefined); let n = 0; for (let q = 0; q < 2; q++) { for (let i = 0; i < 400 && !p.down && (p.sold | 0) === q; i++) { p.hp = 1; p.ifr = 0; r.zones.push({ id: 8e5 + i, k: 'c', x: p.x, y: p.y, r: 90, tel: 0.01, t: 0, dmg: 1e12, foe: 1, a: 0 }); step(r, 1 / 30); } n += p.sold && !p.down ? 1 : 0; r.zones = []; } assert.equal(n, ok ? 1 : 0, mode); assert.ok(p.down || r.state === 'lost'); }
});
test('Pesadelo: olhos no chão com tempo de sair, arma viva garantida e nada disso no Normal', () => {
  const S = R.newSave('t'), go = (night, owe) => { const p = hero(S), Z = new Set(); p.owe = owe; p.st.atk *= 400; p.hp = p.max = p.st.hp = 1e9; const r = createRun({ mode: 'portal', tier: 0, night, players: [p] }); let t = 0; while (r.state !== 'won' && t < 240) { p.hp = p.max; if (r.state === 'fight' && !r.boss && t < 14) p.st.atk = 0; else p.st.atk = 1e6; drive(r, p, 1 / 30, 0.8); step(r, 1 / 30); t += 1 / 30; r.ev.length = 0; for (const z of r.zones) if (z.st === 'eye') { Z.add(z); assert.ok(z.tel >= 1.4 && z.r <= 60); } if (r.offers[p.id]) chooseBoon(r, p.id, 0); } assert.equal(r.state, 'won'); return [p.loot.items.filter(i => D.ITEMS[i.k].live).map(i => i.k), Z.size]; };
  const [a, n] = go(1, true); assert.ok(a.includes('mordida')); assert.ok(n >= 3, 'olhos ' + n); for (let i = 0; i < 6; i++) { const [b, m] = go(0, true); assert.equal(b.length, 0); assert.equal(m, 0); }
  assert.equal(D.NIGHT.length, D.LAST + 1); D.NIGHT.forEach((k, i) => assert.equal(D.ITEMS[k].r, i)); for (const L of [D.SHOP_W, ...D.PORTAL_DROPS]) for (const k of L) assert.ok(!D.ITEMS[k].live, k + ' só no Pesadelo');
});

test('Buraco Negro implode no fim e Frenesi bate mais rápido e mais forte', () => {
  const { r, p } = arena('buraco'); p.x = 340; p.y = 480; for (const q of r.en) { q.x = 400; q.y = 460; } assert.ok(castSkill(r, p, 0)); let boom = 0; for (let i = 0; i < 110; i++) { p.hp = p.max; step(r, 1 / 30); boom ||= r.zones.some(z => z.st === 'implode'); } assert.ok(boom); assert.ok(!r.zones.some(z => z.own === p.id));
  const dps = on => { const { r, p } = arena('frenesi'); let d = 0; p.atkCd = 0; if (on) castSkill(r, p, 0); for (let i = 0; i < 210; i++) { p.hp = p.max; for (const e of r.en) { d += e.max - e.hp; e.hp = e.max; if (e === r.en[0]) { e.x = p.x + 40; e.y = p.y; } } step(r, 1 / 30); r.ev.length = 0; } return d; };
  const rnd = Math.random; let z = 7; Math.random = () => (z = z * 16807 % 2147483647) / 2147483647; // sorteio fixo: crítico não decide a comparação
  const avg = k => { let d = 0; for (let i = 0; i < 12; i++) d += dps(k); return d / 12; };
  try { const f = avg(true), c = avg(false); assert.ok(f > c * 1.7, `${f / c}`); } finally { Math.random = rnd; }
});

// ---------- mira das habilidades ----------
const field = (k, at, o = {}) => { // at: [x, y, dados do inimigo]
  const { r, p } = arena(k); r.ob = []; r.zones = []; r.shots = []; p.x = 340; p.y = 480; p.hp = p.max; const m = r.en[0]; r.queue = [];
  r.en = at.map(([x, y, z], i) => ({ ...m, m: { ...m.m, armor: 0 }, id: 900 + i, x, y, r: 14, elite: null, ai: 'chase', st: 0, born: 0, hp: 1e9, max: 1e9, ifr: 0, fz: 0, vx: 0, vy: 0, dead: false, ...z })); Object.assign(p, o); return { r, p };
};
const PACK = [[520, 400], [545, 420], [530, 440], [555, 395]], LONE = [[300, 470]];
test('Mira: áreas caem no meio do bando, não em quem está mais perto', () => {
  for (const k of ['solar', 'buraco', 'pacto']) { const { r, p } = field(k, [...LONE, ...PACK]); assert.ok(castSkill(r, p, 0)); const z = r.zones[0]; for (const e of r.en.slice(1)) assert.ok(Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r * 0.6, k); }
  const { r, p } = field('dragao', [...LONE, ...PACK]); castSkill(r, p, 0); const l = r.zones.find(z => z.k === 'l'); assert.ok(r.en.slice(1).every(e => inZone(l, e.x, e.y, e.r)));
});
test('Mira: o boss pesa mais que um comum, e quem cura ou está para morrer pesa mais que o resto', () => {
  const { r, p } = field('pacto', [[190, 470], [470, 470, { boss: true, r: 34 }]]); castSkill(r, p, 0); assert.ok(Math.hypot(r.zones[0].x - 470, r.zones[0].y - 470) < 30);
  const c = { hp: 10, max: 1e9 }, a = field('laminas', [[250, 470], [430, 470, { ai: 'cura' }]]); castSkill(a.r, a.p, 0); assert.ok(a.r.shots.filter(s => s.tg === 901).length >= 3);
  assert.ok(Aim.worth({ ...a.r.en[0], hp: 100 }, 100, a.p) > Aim.worth(a.r.en[0], 100, a.p)); assert.ok(Aim.worth({ ...a.r.en[0], ...c }, 1e6, a.p) < 0.6, 'dano que sobra não conta');
});
test('Mira: Chuva de Espadas não gasta nove espadas em quem cai com uma', () => {
  const { r, p } = field('chuva', [[250, 400, { hp: 1 }], [450, 400, { hp: 1 }], [250, 580, { hp: 1 }], [450, 580, { hp: 1 }]]); castSkill(r, p, 0); const at = []; for (let i = 0; i < 40; i++) { p.hp = p.max; p.atkCd = 9; for (const e of r.en) e.spd = 0; step(r, 1 / 30); for (const z of r.zones) if (z.st === 'sword' && !at.includes(z)) at.push(z); }
  assert.equal(new Set(at.slice(0, 4).map(z => (z.x < 340) + '|' + (z.y < 490))).size, 4, 'as quatro primeiras vão uma em cada');
});
test('Mira: Giro e Nova deslizam até o bando, param se já pegam alguém e não entram em golpe anunciado', () => {
  const near = field('nova', [[400, 480]]); castSkill(near.r, near.p, 0); assert.equal(near.r.zones[0].x, near.p.x);
  const a = field('nova', [[560, 480], [570, 500]]); castSkill(a.r, a.p, 0); assert.ok(a.p.dashT > 0); const x = a.r.zones[0].x; for (let i = 0; i < 12; i++) { a.p.atkCd = 9; step(a.r, 1 / 30); } assert.ok(Math.abs(a.p.x - x) < 25, `${a.p.x} ${x}`); assert.ok(a.r.en.some(e => e.fz > 0));
  const b = field('nova', [[560, 480]]); b.r.zones.push({ id: 1, k: 'c', x: 460, y: 480, r: 90, t: 0, tel: 1, dur: 0, foe: 1, dmg: 1, a: 0 }); castSkill(b.r, b.p, 0); assert.equal(b.p.dashT, 0);
});
test('Mira: no automático, a habilidade grande não é gasta em resto de onda', () => {
  const a = field('dragao', [[400, 480, { hp: 5 }]]); assert.equal(Aim.ready(a.r, a.p, 0), false); const b = field('dragao', PACK); assert.equal(Aim.ready(b.r, b.p, 0), true); const c = field('contra', PACK); assert.equal(Aim.ready(c.r, c.p, 0), false);
  assert.ok(castSkill(a.r, a.p, 0), 'na mão, sai quando o jogador quiser');
});

// ---------- sombras ----------
const squad = (b, o = {}, foes = [[420, 480], [440, 500], [400, 520], [430, 460]]) => {
  const S = R.newSave('x'); S.rank = o.rank ?? 6; S.lvl = 90; S.shadows = [].concat(b).map((k, i) => ({ id: 's' + i, b: k, lv: 5, star: o.star || 0 })); S.team = S.shadows.map(z => z.id); const p = hero(S), r = createRun({ mode: 'portal', tier: 3, players: [p] }); r.ob = []; p.st.atk = 0; while (r.state !== 'fight') step(r, 1 / 30);
  r.queue = []; r.pulse = 1e9; for (let i = 0; i < 60 && r.en.length < foes.length; i++) { r.queue = [['lobo']]; r.pulse = 0; step(r, 1 / 30); r.queue = []; r.pulse = 1e9; } r.en.length = foes.length; r.zones = []; r.shots = []; p.x = 360; p.y = 480; p.atkCd = 1e9; p.hp = p.max = p.st.hp = 1e9;
  r.en.forEach((e, i) => { e.x = foes[i][0]; e.y = foes[i][1]; e.born = 0; e.hp = e.max = 1e9; e.spd = 0; e.ai = 'x'; }); r.sh.forEach((s, i) => { s.x = 350; s.y = 470 + i * 8; s.hp = s.max = 1e12; s.cd = 1e9; s.kd = 1e9; }); r.ev.length = 0; return { S, p, r };
};
const run = (q, T, f) => { for (let t = 0; t < T; t += 1 / 30) { q.r.pulse = 1e9; step(q.r, 1 / 30); f?.(t, q.r.ev); q.r.ev.length = 0; } };
test('toda sombra tem uma habilidade só dela, e ela acerta', () => {
  const B = Object.keys(D.BOSSES).filter(b => D.BOSSES[b].aura); assert.deepEqual(new Set(B), new Set(Object.keys(Lg.POWER))); assert.equal(new Set(B.map(b => Lg.POWER[b].n)).size, B.length, 'nomes únicos'); assert.equal(new Set(B.map(b => Lg.POWER[b].k + Lg.POWER[b].f + Lg.POWER[b].col)).size, B.length, 'aparência única');
  for (const b of B) for (const star of [0, 2]) { const q = squad(b, { star }); q.r.sh[0].kd = 0; let n = 0; run(q, 4, (t, ev) => { for (const e of ev) if (e[0] === 'shk') { n++; assert.equal(e[2], b); } }); assert.equal(n, 1, b); assert.ok(q.r.en.some(e => e.hp < e.max), b + ' não acertou ninguém'); assert.ok(q.p.dmg > 0, 'conta para o dono'); assert.ok(Number.isFinite(q.p.dmg) && q.r.sh.every(s => Number.isFinite(s.x + s.y) && s.x > 20 && s.x < W - 20 && s.y > 30 && s.y < H - 20), b); assert.ok(Lg.HOW[Lg.POWER[b].k] && Lg.HIT[Lg.POWER[b].k]); }
});
test('sombra melhor: habilidade mais forte e mais vezes; e nunca várias ao mesmo tempo', () => {
  for (let q = 1; q < 13; q++) { assert.ok(Lg.cdOf(q) < Lg.cdOf(q - 1)); assert.ok(Lg.mulOf(q) > Lg.mulOf(q - 1)); } assert.ok(Lg.cdOf(13) > 9);
  const q = squad(['furia', 'golem', 'olhoz', 'banshee', 'reiesp']), at = []; for (const s of q.r.sh) s.kd = 0; run(q, 9, (t, ev) => { for (const e of ev) if (e[0] === 'shk') at.push(t); }); assert.equal(at.length, 5); for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] > Lg.GAP - 0.1, String(at));
});
test('sem inimigo por perto a habilidade espera; monstro despertado e eco não têm', () => {
  const q = squad('furia', {}, [[60, 900]]); q.r.sh[0].kd = 0; let n = 0; run(q, 3, (t, ev) => { n += ev.filter(e => e[0] === 'shk').length; }); assert.equal(n, 0); q.r.en[0].x = 420; q.r.en[0].y = 480; run(q, 1.5, (t, ev) => { n += ev.filter(e => e[0] === 'shk').length; }); assert.equal(n, 1);
  const m = squad('furia'); m.r.sh[0].mob = 1; m.r.sh[0].kd = 0; run(m, 3, (t, ev) => { assert.ok(!ev.some(e => e[0] === 'shk')); });
});
test('a sombra nunca fica longe do dono, nem o monstro que ela provoca', () => {
  const q = squad(['golem', 'furia'], {}, [[60, 80], [80, 90]]); for (const s of q.r.sh) { s.x = 80; s.y = 100; s.cd = 0; s.tg = q.r.en[0]; } for (const e of q.r.en) e.tg = q.r.sh[0]; run(q, 2); for (const s of q.r.sh) assert.ok(Math.hypot(s.x - q.p.x, s.y - q.p.y) < 260, 'voltou para o dono');
  // luta normal: medindo a partida inteira de um caçador que anda para longe
  const w = squad(['golem', 'furia', 'reiesp']); w.r.en.forEach(e => { e.ai = 'chase'; e.spd = 70; }); for (const s of w.r.sh) { s.cd = 0; s.kd = 0; } let far = 0; for (const [x, y] of [[90, 90], [640, 880], [90, 880], [640, 90]]) run(w, 6, () => { const d = Math.hypot(x - w.p.x, y - w.p.y); w.p.mx = d > 20 ? (x - w.p.x) / d : 0; w.p.my = d > 20 ? (y - w.p.y) / d : 0; w.p.atkCd = 1e9; far = Math.max(far, ...w.r.sh.map(s => Math.hypot(s.x - w.p.x, s.y - w.p.y))); }); assert.ok(far < 470, 'mais longe: ' + far);
});

test('castelo: andar já vencido paga menos cash e EXP; andar novo, essência e saque seguem inteiros', () => {
  const go = cas => { const p = hero(R.newSave('t')); p.cas = cas; p.st.atk *= 1e5; p.hp = p.max = p.st.hp = 1e9; const r = createRun({ mode: 'castle', castle: 'sombrio', floor: 1, players: [p] }), at = {}; for (let i = 0; i < 9000 && r.floor < 5; i++) { drive(r, p, 1 / 30, 1); step(r, 1 / 30); r.ev.length = 0; p.bl = {}; if (r.offers[p.id]) chooseBoon(r, p.id, 0); p.bl = {}; at[r.floor] = { exp: p.loot.exp, cash: p.loot.cash, ess: p.loot.ess }; } return at; };
  const a = go(0), b = go(3), near = (x, y, k, m) => assert.ok(Math.abs(x / y - k) < 0.12, `${m} ${x / y}`); near(b[3].exp, a[3].exp, D.CASTLE_AGAIN, 'exp'); near(b[3].cash, a[3].cash, D.CASTLE_AGAIN, 'cash'); near(b[3].ess, a[3].ess, 1, 'essência'); near(b[4].exp - b[3].exp, a[4].exp - a[3].exp, 1, 'andar novo');
});
test('cada arma viva solta o seu poder na luta', async () => {
  const D = await import('../public/js/data.js'), R = await import('../public/js/rules.js'), { play } = await import('./balance.js');
  const mark = { mordida: 'z:lv:venom', lingua: 'z:tongue', mandibula: 'z:lv:jaw', insone: 'z:watch', guelra: 'z:bubble', serafim: 'z:lv:ray', fornalha: 'e:gulp', maeraiz: 'z:flower', pupila: 'e:gaze', remorso: 'z:hands', espinha: 'e:pay', enguia: 'e:zap', decorda: 'e:tick', pesadelo: 's:lv:imp' };
  for (const k of D.NIGHT) {
    const S = R.newSave('v'); S.lvl = 110; S.rank = 6; const food = R.makeItem(Object.values(D.ITEMS).filter(z => z.t === 'w' && z.r === 6 && !z.live)[0].k, 2), live = R.makeItem(k, 2); S.attr.str = 130; S.attr.agi = 90; S.attr.vit = 110; S.inv.push(live, food); if (R.canEat(S, live, food)) R.devour(S, live.id, food.id); S.eq.w = live.id;
    const seen = new Set(); for (let n = 0; n < 6 && !seen.has(mark[k]); n++) play(S, { mode: 'portal', tier: 6 }, 0.9, 240, r => { for (const z of r.zones) z.st && seen.add('z:' + z.st); for (const s of r.shots) s.st && seen.add('s:' + s.st); for (const e of r.ev) e[0] === 'lv' && seen.add('e:' + e[1]); }); assert.ok(seen.has(mark[k]), `${k}: ${[...seen]}`);
  }
});
test('AUTO do jogador: vence, vira a direção em curva e não dribla tudo', () => {
  let dry = 0, hurts = 0, t = 0;
  for (let i = 0; i < 4; i++) {
    const p = hero(R.newSave('t')); p.st.atk *= B[5] * 3; p.hp = p.max = p.st.hp = 1e9; const r = createRun({ mode: 'portal', tier: 5, players: [p] }); let ax = 0, ay = 0, q = 0;
    while (r.state !== 'won' && q < 240) { pilot(r, p, 1 / 60); assert.ok(Number.isFinite(p.mx + p.my) && Math.hypot(p.mx, p.my) < 1.01); const n = Math.hypot(p.mx, p.my), o = Math.hypot(ax, ay); if (n > 0.12 && o > 0.12 && (p.mx * ax + p.my * ay) / n / o < 0.3) dry++; ax = p.mx; ay = p.my; step(r, 1 / 60); r.ev.length = 0; q += 1 / 60; if (r.offers[0]) chooseBoon(r, 0, 0); }
    assert.equal(r.state, 'won'); t += q; hurts += p.hurts;
  }
  assert.ok(dry / t * 60 < 30, 'treme demais: ' + dry); assert.ok(hurts > 0, 'não levou nenhum golpe em quatro lutas');
});

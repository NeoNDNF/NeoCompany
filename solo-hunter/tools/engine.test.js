// Motor de luta: todos os modos chegam ao fim sem erro nem número inválido.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { createRun, makePlayer, step, chooseBoon, castSkill, castUlt, startDodge, rollBoons, W, H } from '../public/js/engine.js';
import { drive } from '../public/js/bot.js';

const hero = (S, i = 0) => makePlayer(i, 'p' + i, S.look, R.derive(S), i);
function sim(o, n, boost, max = 240) {
  const S = R.newSave('t'); const ps = Array.from({ length: n }, (_, i) => hero(S, i)); for (const p of ps) { p.st.atk *= boost; p.hp = p.max = p.st.hp = 1e9; }
  const r = createRun({ ...o, players: ps, co: n > 1 }); let t = 0;
  while (r.state !== 'won' && r.state !== 'lost' && t < max) {
    for (const p of ps) drive(r, p, 1 / 30, 0.8); step(r, 1 / 30); t += 1 / 30; JSON.stringify(r.ev); r.ev.length = 0;
    for (const p of ps) { assert.ok(p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H, 'fora da arena'); assert.ok(Number.isFinite(p.hp)); if (r.offers[p.id]) chooseBoon(r, p.id, 0); }
    for (const e of r.en) assert.ok(Number.isFinite(e.x + e.y + e.hp), e.key);
  }
  return { r, ps, t };
}
const B = [40, 90, 200, 420, 900, 2e3, 5e3, 1e4, 3e4];
for (let tier = 0; tier < 9; tier++) test(`portal ${D.RANKS[tier]} até o boss cair`, () => { const x = sim({ mode: 'portal', tier }, 1, B[tier] * 3); assert.equal(x.r.state, 'won'); assert.ok(x.ps[0].loot.bosses.length >= 1); assert.ok(x.ps[0].loot.exp > 0 && x.ps[0].loot.cash > 0); });
test('prova de rank', () => assert.equal(sim({ mode: 'exam', tier: 3.6 }, 1, 9e3).r.state, 'won'));
test('co-op escala com o grupo e todos ganham saque', () => {
  const boss = n => { const S = R.newSave('t'), ps = Array.from({ length: n }, (_, i) => hero(S, i)), r = createRun({ mode: 'exam', tier: 0.6, players: ps, co: n > 1 }); for (let i = 0; i < 600 && !r.boss; i++) step(r, 1 / 30); return r.boss.max; };
  const [h1, h2, h4] = [1, 2, 4].map(boss); assert.ok(h2 > h1 * 1.4 && h4 > h2 * 1.4, `${h1} ${h2} ${h4}`);
  const x = sim({ mode: 'portal', tier: 0 }, 4, 200); assert.equal(x.r.state, 'won'); for (const p of x.ps) assert.ok(p.loot.exp > 0 && p.loot.cash > 0);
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
  const S = R.newSave('t'); S.pots = { exp: [3, 2], cash: [2, 9], forca: [1.6, 1] }; const base = R.derive(S).atk, p = R.drink(S, hero(S)); p.st.atk = 3e6; p.hp = p.max = p.st.hp = 1e9;
  const r = createRun({ mode: 'castle', castle: 'sombrio', floor: 1, players: [p] }); let t = 0; const at = {};
  while (r.floor < 22 && r.state !== 'won' && t < 600) { drive(r, p, 1 / 30, 0.8); step(r, 1 / 30); t += 1 / 30; r.ev.length = 0; if (r.offers[0]) chooseBoon(r, 0, 0); at[r.floor] = [p.kExp, p.kCash, p.loot.pots, Math.round(p.st.atk)]; }
  assert.deepEqual(at[10], [3, 2, 1, 3e6]); assert.deepEqual(at[11], [3, 2, 2, 1875000]); assert.deepEqual(at[21], [1, 2, 3, 1875000]);
  R.usePotions(S, p.loot.pots); assert.deepEqual(S.pots, { cash: [2, 6] }); assert.ok(base > 0);
  const Q = R.newSave('t'); Q.pots = { exp: [3, 5] }; R.usePotions(Q); assert.deepEqual(Q.pots, { exp: [3, 4] });
});
test('o Abismo continua depois do andar 55', () => {
  for (const floor of [54, 55, 60, 100, 250]) { const p = hero(R.newSave('t')); p.hp = p.max = 1e12; const r = createRun({ mode: 'abyss', floor, players: [p] }); for (let i = 0; i < 400; i++) { p.hp = p.max; step(r, 1 / 60); } assert.ok(r.en.length || r.boss, 'andar ' + floor); }
});

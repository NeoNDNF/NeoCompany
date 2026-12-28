// O mundo novo: contas, save, conferência do servidor e as lutas dos lugares.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as N from '../public/js/neo.js';
import * as R from '../public/js/rules.js';
import * as X from '../public/js/neorules.js';
import { guard, coSum } from '../public/js/guard.js';
import { createRun, makePlayer, step } from '../public/js/engine.js';
import { fight, live, manage } from './neosim.js';

const old = () => { const S = R.newSave('Rei'); Object.assign(S, { re: 3, lvl: D.ULT_LVL, rank: D.ULT_LAST, crown: 'sombras' }); S.flags = { lista: 1, origem: 1 }; S.inv.push({ id: 'velha', k: Object.keys(D.ITEMS).find(k => D.ITEMS[k].t === 'w' && D.ITEMS[k].r === 26), star: 2, plus: 10, aff: [] }); return R.cleanSave(S, 'Rei'); };
const born = () => { const S = old(); assert.ok(X.reincarnate(S)); return S; };
const same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));

test('neo: só quem terminou a história pode reencarnar, e o mundo antigo fica guardado', () => {
  assert.equal(X.reincarnate(R.newSave('x')), false); const a = old(), inv = structuredClone(a.inv), S = born(); same(S.inv.map(i => i.k), inv.map(i => i.k)); assert.equal(S.shadows.length, 0); assert.notEqual(S.crown, 'sombras'); assert.equal(X.reincarnate(S), false);
  const C = R.cleanSave(JSON.parse(JSON.stringify(S)), 'Rei'); same(C.neo, S.neo); same(R.cleanSave(C, 'Rei'), C); assert.equal(R.cleanSave({ ...S, flags: {} }, 'x').neo, undefined);
});
test('neo: save estragado vira um save válido', () => {
  const S = born(); S.neo = { lvl: 1e99, rk: 99, king: 'a', cash: -5, ess: NaN, inv: [{ id: 'a', k: 'faca', L: 1e99, q: 99, plus: -3, a: [['nada', 3], ['atk', 5000]] }, null, 3], eq: { w: 'zz', r: 'x' }, pw: { voce: { n: 1 }, golem: { n: -4, lv: 1e9 } }, act: ['golem', 'golem', 'x'], sk: { giro: 1e9 }, jobs: [{ k: 'xx' }], best: { portal: 1e99 } };
  const C = R.cleanSave(JSON.parse(JSON.stringify(S)), 'x'), st = X.derive7(C); assert.ok(Number.isFinite(st.power) && st.power > 0); same(R.cleanSave(C, 'x'), C); for (const v of [null, 5, [], 'a', {}]) { const Q = R.cleanSave({ ...S, neo: v }, 'x'); if (Q.neo) assert.ok(X.derive7(Q).power > 0); }
});
test('neo: item do mundo novo não entra na mochila antiga', () => { const S = born(); S.inv.push({ id: 'zz', k: N.WEAPONS[0][0], star: 0, plus: 0, aff: [] }); assert.ok(!R.cleanSave(S, 'x').inv.some(i => i.id === 'zz')); });
test('neo: raridade, reforja, elevação e contrato', () => {
  const S = born(), Z = S.neo; Object.assign(Z, { cash: 1e12, eter: 1e6, frag: 1e6, ess: 1e9 }); S.gems = 1e4; const i = X.forge(N.WEAPONS[0][0], 5, 1); X.take(Z, i); assert.ok(X.gainOf(S, i) > 0); X.wear(Z, i.id); const p = X.power7(S); assert.ok(X.enhance7(S, i.id) && X.power7(S) > p);
  const a = i.a.map(q => q[0]); assert.ok(X.reroll(S, i.id, 0)); assert.ok(!a.slice(1).includes(i.a[0][0])); Z.best.portal = 40; assert.ok(X.lift(S, i.id)); assert.equal(i.L, 40); assert.ok(X.rise7(S, i.id)); assert.equal(i.a.length, N.LINES[2]);
  assert.ok(X.contract(S, N.WEAPONS[1][0])); assert.equal(S.neo.ct.n, N.CT.n); assert.equal(X.contract(S, 'galho'), false); let hit = 0, all = 0; const st = X.derive7(S); for (let n = 0; n < 300; n++) for (const q of X.lootOf({ pl: 'portal', k: 0, L: 40, heat: 1 }, { st, ct: N.WEAPONS[1][0] }, 1)) { all++; hit += q.k === N.WEAPONS[1][0]; } assert.ok(hit / all > 0.35, `contrato ${hit}/${all}`);
});
test('neo: derreter não leva nada em uso nem favorito', () => { const S = born(), Z = S.neo; for (let n = 0; n < 30; n++) X.take(Z, X.forge(N.WEAPONS[0][n % N.WEAPONS[0].length], 10 + n, n % 3)); Z.inv[4].fv = 1; X.wearBest(S); const w = Z.eq.w; X.meltAll(S); assert.ok(X.gear(Z, w)); assert.ok(Z.inv.some(i => i.fv)); });
test('neo: o AUTO abre no lugar depois da primeira vitória, menos no traidor', () => { const Z = born().neo; assert.equal(X.auto7(Z, { pl: 'portal', L: 1 }), false); Z.best.portal = 1; assert.ok(X.auto7(Z, { pl: 'portal', L: 9 })); assert.equal(X.auto7(Z, { pl: 'mina', L: 1 }), false); Z.best.rito = 30; assert.equal(X.auto7(Z, { pl: 'rito', L: 30 }), false); });
test('neo: o Túmulo devolve o que era do rei, uma peça por vitória', () => { const S = born(), n = X.buried(S).length; const i = X.exhume(S, 150, 1); assert.equal(i.id !== 'velha', true); assert.ok(i.king); assert.equal(X.buried(S).length, n - 1); });
test('neo: todo lugar, titã, procurado e traidor roda até o fim sem erro', () => {
  const S = born(), Z = S.neo; Z.lvl = 120; for (let n = 0; n < 5; n++) X.eat(S, N.HUNT[n * 3]); Z.rk = 8; Z.act = Object.keys(Z.pw).slice(0, 3); const L = X.fairOf(S);
  const run = o => { const q = fight(S, { L: max(1, floor(L * 0.4)), k: 0, ...o }, 0.7, 40); assert.ok(q.t > 1); for (const k of ['cash', 'exp', 'ess']) assert.ok(Number.isFinite(q.p.loot[k]), k); return q; }, { max, floor } = Math;
  for (const pl of N.PK) for (let k = 0; k < 6; k += 5) run({ pl, k, part: 'm', b: N.HUNT[k * 5] }); for (const v of ['onda', 'fuga', 'coliseu']) run({ pl: 'portal', v }); for (const part of ['e', 'p', 'm']) run({ pl: 'colosso', part }); for (let k = 0; k < 6; k++) run({ pl: 'rito', k });
});
test('neo: os bosses novos e os poderes de todos os bosses funcionam', () => {
  const S = born(); for (const b of N.HUNT) S.neo.pw[b] = { n: 1, lv: 1 }; S.neo.rk = 20; for (let i = 0; i < N.HUNT.length; i += 5) { S.neo.act = N.HUNT.slice(i, i + 5); const q = fight(S, { pl: 'caca', b: N.HUNT[i], L: 60, k: 0 }, 0.7, 14); assert.ok(q.t > 1); }
});
test('neo: a conferência aceita jogo honesto e corta o inventado', () => {
  const S = born(), at = 1.78e12; let P = R.cleanSave(JSON.parse(JSON.stringify(S)), 'Rei'); live(S, 25, 0.8, 1e9, () => {}); let N1 = R.cleanSave(JSON.parse(JSON.stringify(S)), 'Rei'), g = guard(P, N1, 25 * 60, { now: at, at: at - 25 * 6e4 }); assert.deepEqual(g.notes, []); assert.equal(g.touched, false);
  for (const f of [Z => { Z.lvl = 900; }, Z => { Z.cash = 1e40; }, Z => { Z.king = 6; }, Z => { Z.best.portal = 9e5; }, Z => { Z.inv[0].q = 6; Z.inv[0].L = 9e5; }, Z => { Z.inv.reduce((a, b) => (b.L > a.L ? b : a)).plus = 900; }, Z => { Z.pw.golem = { n: 1, lv: 900 }; }, Z => { Z.eter = 1e9; }]) { const Q = structuredClone(N1); f(Q.neo); g = guard(N1, R.cleanSave(Q, 'Rei'), 60, { now: at, at: at - 6e4 }); assert.ok(g.notes.length, f.toString()); assert.ok(X.power7(g.S) < X.power7(N1) * 30, f.toString()); }
  const Q = structuredClone(N1); Q.gems += 5000; g = guard(N1, Q, 60, { now: at, at: at - 6e4 }); assert.ok(g.notes.includes('gems')); const V = structuredClone(N1); delete V.neo; assert.ok(guard(N1, V, 60, { now: at, at: at - 6e4 }).S.neo);
  const o = structuredClone(old()); o.flags.lista = 0; o.neo = N1.neo; assert.ok(!R.cleanSave(o, 'x').neo); const E = coSum([{ n7: { L: 500, exp: 5, cash: 5, ess: 5 } }]); assert.equal(E.n, 0); assert.equal(E.n7.L, 500);
});
test('neo: o número cabe na tela por maior que seja', () => { for (let e = 0; e < 60; e++) assert.ok(R.fmt(1.5 * 10 ** e).length < 10, R.fmt(1.5 * 10 ** e)); });

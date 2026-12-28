// Regras do jogo: save, loja, fusão, missões e recompensas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';

const rich = () => { const S = R.newSave('Teste'); R.addExp(S, 5e5); S.rank = 6; S.cash = 5e7; S.gems = 5e4; S.ess = 5e5; return S; };
const strip = S => { const c = JSON.parse(JSON.stringify(S)); delete c.saved; return c; };

test('save válido atravessa a limpeza sem perder nada', () => {
  const S = rich(); for (const k of [...D.SHOP_W, ...D.SHOP_A]) if (D.ITEMS[k].r <= S.rank) R.buy(S, k);
  for (const b of Object.keys(D.BOSSES).filter(b => D.BOSSES[b].aura).slice(0, 8)) R.awaken(S, b);
  while (S.pts > 0) { S.attr.str++; S.pts--; } R.upSkill(S, 'giro'); R.upSkill(S, 'giro'); R.buyPotion(S, 'exp', 0); R.rollDaily(S); R.buyLook(S, 'hood', 3); S.portals[2] = { c: 4, n: 1, best: 93 }; S.stats.night = 1; S.castles.sombrio = 12; S.flags.tut = 1; S.codex.goblin = 40;
  const once = R.cleanSave(JSON.parse(JSON.stringify(S)), 'Teste');
  assert.deepEqual(strip(once), strip(S)); assert.deepEqual(strip(R.cleanSave(once, 'Teste')), strip(once));
});
test('lixo e valores absurdos viram um save jogável', () => {
  for (const raw of [null, 5, 'x', [], {}, { inv: 'a', eq: 3, shadows: {}, skills: [], look: null, prof: 7, daily: { d: 1 }, slots: 'zz' }, { lvl: 1e99, rank: 99, cash: Infinity, gems: -5, attr: { str: 1e9, vit: 1e9 }, inv: [{ k: '__proto__', id: 'q' }, { k: 'constructor', id: 'z' }], team: ['nada'], codex: { __proto__: 1, toString: 9 }, pots: { exp: [99, 99] } }]) {
    const S = R.cleanSave(raw, 'Nome'), d = R.derive(S);
    assert.equal(S.name, 'Nome'); assert.ok(S.lvl >= 1 && S.lvl <= D.MAX_LVL); assert.ok(S.gems >= 0 && Number.isFinite(S.cash));
    assert.ok(S.attr.str + S.attr.vit <= 3 * (S.lvl - 1)); assert.ok(R.item(S, S.eq.w) && R.item(S, S.eq.a)); assert.ok(Object.values(d).every(v => typeof v !== 'number' || Number.isFinite(v)), 'número inválido em derive');
    assert.equal(S.codex.toString === 9, false); R.publicCard(S);
  }
});
test('nível baixo não segura rank alto', () => { const S = R.cleanSave({ lvl: 5, rank: 8 }, 'x'); assert.equal(S.rank, 0); });
test('comprar, vender e fundir nunca dá lucro', () => {
  for (const k of [...D.SHOP_W, ...D.SHOP_A]) {
    const S = rich(); S.rank = Math.max(8, D.ITEMS[k].r); S.cash = D.ITEMS[k].price * 3; const c0 = S.cash, had = new Set(S.inv.map(i => i.id));
    for (let i = 0; i < 3; i++) assert.equal(R.buy(S, k), null); const f = R.fuse(S, 'gear', k + '|0'); assert.equal(f.star, 1, k); assert.ok(R.sell(S, f.id) >= 0);
    for (const i of [...S.inv]) if (!had.has(i.id)) R.sell(S, i.id); assert.ok(S.cash <= c0, `${k}: ${c0} -> ${S.cash}`);
  }
});
test('não gasta o que não tem e não vende o que veste', () => {
  const S = R.newSave('x'); S.gems = 0; assert.notEqual(R.buy(S, D.SHOP_W.find(k => D.ITEMS[k].price > 0)), null); assert.equal(R.sell(S, 'w0'), 0); assert.equal(R.enhance(S, 'w0'), false); assert.equal(R.respec(S), false); assert.ok(R.buyPotion(S, 'exp', 0)); assert.equal(S.cash + S.gems + S.ess, 0); assert.equal(S.inv.length, 2);
});
test('fusão preserva o item equipado e o melhor aprimoramento', () => {
  const S = rich(), k = D.SHOP_W[1]; for (let i = 0; i < 3; i++) R.buy(S, k); const a = S.inv.filter(i => i.k === k); a[2].plus = 5; R.equip(S, a[0].id); const f = R.fuse(S, 'gear', k + '|0');
  assert.equal(f.id, a[0].id); assert.equal(f.plus, 5); assert.equal(S.eq.w, f.id); assert.equal(S.inv.filter(i => i.k === k).length, 1);
});
test('missões e conquistas pagam uma vez só', () => {
  const S = R.newSave('x'); R.rollDaily(S); for (const q of S.daily.q) q.n = 1e5; const g0 = S.gems; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) R.claimQuest(S, i); const g1 = S.gems; assert.ok(g1 > g0); R.claimQuest(S, 0); R.rollDaily(S); R.claimQuest(S, 0); assert.equal(S.gems, g1);
  S.stats.kills = 1e6; const a = D.ACHS.find(z => z[3] === 'kills'); assert.ok(R.claimAch(S, a[0]) > 0); assert.equal(R.claimAch(S, a[0]), 0);
});
test('redistribuir devolve exatamente os pontos do nível', () => { const S = rich(); R.upSkill(S, 'giro'); S.attr.str = S.pts; S.pts = 0; R.respec(S); assert.equal(S.pts, 3 * (S.lvl - 1)); assert.equal(S.sp, S.lvl - 1); });
test('com o inventário cheio a loja recusa em vez de perder o item', () => { const S = R.newSave('t'); while (S.inv.length < 200) S.inv.push(R.makeItem('faca')); S.cash = 1e6; assert.match(R.buy(S, 'ferro'), /cheio/); assert.equal(S.cash, 1e6); assert.equal(S.inv.length, 200); });
test('a Égide vira Pilar Solar no mesmo nível e no mesmo espaço', () => {
  const old = { lvl: 30, skills: { giro: 3, estocada: 2, laminas: 1, nova: 1, egide: 6, chuva: 1 }, slots: ['giro', 'egide', 'nova'] }, S = R.cleanSave(old, 'x');
  assert.equal(S.skills.solar, 6); assert.equal(S.skills.egide, undefined); assert.deepEqual(S.slots, ['giro', 'solar', 'nova']); assert.equal(S.sp, 29 - 2 - 1 - 5, 'os pontos gastos continuam contados');
  const T = R.cleanSave({ ...old, skills: { ...old.skills, solar: 4 }, slots: ['solar', 'egide', null] }, 'x'); assert.equal(T.skills.solar, 6); assert.deepEqual(T.slots, ['solar', null, null]);
  assert.deepEqual(strip(R.cleanSave(S, 'x')), strip(S));
});
test('usar as melhores: habilidades e sombras nunca pioram', () => {
  const S = rich(); for (const k in S.skills) S.skills[k] = 1; S.skills.giro = 10; S.slots = ['nova', null, 'estocada'];
  const B = R.bestSkills(S); R.equipBestSkills(S); assert.deepEqual([...S.slots].sort(), [...B].sort()); assert.equal(R.rankSkills(S)[0], B[0]);
  S.sp = 7; assert.equal(R.spendSkill(S), 7); assert.equal(S.sp, 0);
  const N = R.newSave('t'); N.lvl = 30; R.learn(N); N.skills.giro = 9; N.slots = ['giro', 'estocada', null]; const sum = Object.values(N.skills).reduce((a, b) => a + b, 0); R.setSlot(N, 0, 'chuva'); assert.deepEqual([N.skills.chuva, N.skills.giro, N.slots[0]], [9, 1, 'chuva'], 'o nível vai para quem entra'); R.setSlot(N, 0, 'nova'); assert.equal(N.skills.nova, 9); assert.equal(Object.values(N.skills).reduce((a, b) => a + b, 0), sum); N.skills.estocada = 1; N.skills.solar = 5; R.setSlot(N, 1, 'solar'); assert.equal(N.skills.solar, 5, 'nunca perde nível ao entrar');
  const Bs = Object.keys(D.BOSSES).filter(b => D.BOSSES[b].aura); for (let i = 0; i < 30; i++) R.awaken(S, Bs[i * 7 % Bs.length]); S.shadows.forEach((z, i) => { z.lv = 1 + i * 5 % 19; });
  S.team = S.shadows.slice(0, 2).map(z => z.id); const p0 = R.derive(S).power, T = R.bestTeam(S); S.team = T; const p1 = R.derive(S).power; assert.ok(p1 > p0); assert.equal(T.length, D.TEAM_SLOTS[S.rank]); assert.equal(new Set(T).size, T.length);
  for (let i = 0; i < 60; i++) { const L = [...S.shadows].sort(() => Math.random() - 0.5).slice(0, T.length).map(z => z.id); assert.ok(R.derive({ ...S, team: L }).power <= p1, 'achou equipe melhor ao acaso'); }
  const out = T[0], inn = S.shadows.find(z => !T.includes(z.id)).id; assert.ok(R.swapTeam(S, out, inn)); assert.equal(S.team[0], inn); assert.equal(R.swapTeam(S, out, inn), false);
});
test('almas esperando sobrevivem a fechar o jogo, e lixo não entra', () => {
  const S = R.newSave('t'); S.souls = [{ b: 'golem', n: 2 }, { b: 'nada', n: 3 }, { b: 'cobra', n: 99 }]; const Z = R.cleanSave(JSON.parse(JSON.stringify(S)), 't');
  assert.deepEqual(Z.souls, [{ b: 'golem', n: 2 }, { b: 'cobra', n: 3 }]);
});
// Caçador no topo de uma vida, com um pouco de tudo.
const peak = (re = 0) => {
  const S = rich(); S.re = re; S.lvl = D.MAX_LVL; S.exp = 0; S.rank = D.TOP; if (re > 1) S.shadows.push({ id: 'guard', b: 'guardiao', lv: 1, star: 0 }); const w = R.makeItem('nulidade'); w.star = 1; S.inv.push(w); S.col.nulidade = 1; R.equip(S, w.id); for (const b of ['golem', 'arquiteto', 'primeiro']) R.awaken(S, b); S.shadows.forEach(z => { if (!D.BOSSES[z.b].own) { z.lv = 30; z.star = 1; } });
  S.pots = { exp: { u: [0, 7], on: 2 } }; S.looks.fit5 = 1; S.look.fit = 5; S.ach.k1 = 1; S.codex.goblin = 400; S.stats.kills = 9e3; S.abyss = 61; S.portals[8] = { c: 12, n: 3, best: 70 }; S.castles.nada = 60; S.souls = [{ b: 'golem', n: 2 }]; R.rollDaily(S); R.rollWeek(S); R.saveSet(S, 0); S.attr.str = 100; S.pts -= 0; return S;
};
const KEEP = ['gems', 'pots', 'looks', 'ach', 'codex', 'col', 'stats', 'abyss', 'daily', 'wk', 'souls', 'ran', 'name'];
test('primeiro Renascer: zera a vida, guarda o que é do jogador e a foto de quem ele era', () => {
  const S = peak(), old = structuredClone(S), N = R.newSave('t'); assert.ok(R.canRe(S)); assert.ok(R.reborn(S)); assert.equal(S.re, 1);
  assert.deepEqual([S.lvl, S.exp, S.rank, S.cash, S.ess, S.pts, S.sp], [1, 0, 0, 0, 0, 0, 0]); assert.deepEqual(S.inv.map(i => i.k), ['faca', 'trapos']); for (const k of ['attr', 'skills', 'evo', 'slots', 'portals', 'castles']) assert.deepEqual(S[k], N[k], k); for (const k of KEEP) assert.deepEqual(S[k], old[k], k);
  assert.deepEqual(S.shadows.map(z => [z.b, z.lv, z.star]), [['golem', 1, 1], ['arquiteto', 1, 1], ['primeiro', 1, 1]]); assert.equal(S.team.length, D.TEAM_SLOTS[0]); assert.deepEqual(S.past, { look: old.look, wk: 'nulidade', ak: R.item(old, old.eq.a).k, wstar: 1 }); assert.equal(S.sets[0].eq.w, null);
  for (const [k, i] of D.RE_GIFT[1]) { assert.equal(R.lookLock(S, k, i), null, k); assert.equal((k in S.look ? S.look : S.prof)[k], i, k); } const d = R.derive(S); assert.deepEqual([d.exp, d.cash], [2, 1.5]); assert.equal(R.achVal(S, D.ACHS.find(a => a[0] === 'r3')), D.TOP, 'o rank já alcançado continua valendo');
  const Z = R.cleanSave(JSON.parse(JSON.stringify(S)), 'Teste'); assert.deepEqual(strip(Z), strip(S)); assert.equal(R.derive(Z).power, d.power); assert.equal(R.reborn(S), false); assert.equal(S.re, 1);
});
test('segundo Renascer: só depois do Guardião, que vem junto; não existe terceiro', () => {
  const S = peak(1); S.past = { look: S.look, wk: 'mestre', ak: 'guardiao', wstar: 2 }; assert.equal(R.canRe(S), false); assert.equal(R.reborn(S), false); assert.equal(R.nextStep(S).k, 'porta'); S.flags.limiar = 1; assert.ok(R.reborn(S)); assert.equal(S.re, 2); assert.equal(S.past.wk, 'mestre', 'a foto é a da primeira vida');
  const g = S.shadows.filter(z => z.b === 'guardiao'); assert.deepEqual(g.map(z => [z.lv, z.star]), [[1, 0]]); assert.deepEqual(S.team, [g[0].id]); assert.equal(R.releaseShadow(S, g[0].id), null); S.team = []; assert.equal(R.releaseShadow(S, g[0].id), null, 'sombra única não é solta'); const d = R.derive(S); assert.deepEqual([d.exp, d.cash], [3, 2]); assert.deepEqual(strip(R.cleanSave(JSON.parse(JSON.stringify(S)), 'Teste')), strip(S));
  R.addExp(S, 1e9); assert.equal(S.lvl, D.OUT_LVL); assert.equal(S.pts, R.ptsMax(S)); S.rank = D.TOP; assert.equal(R.canRe(S), false); assert.equal(R.reborn(S), false); for (const re of [0, 1]) { const Q = R.newSave('x'); Q.re = re; R.addExp(Q, 1e9); assert.equal(Q.lvl, D.MAX_LVL); assert.equal(Q.exp, 0); }
});
test('sombras de quem renasceu acompanham o rank dele até voltar ao que eram', () => {
  const S = peak(), z = S.shadows.find(z => z.b === 'arquiteto'), full = R.shadowStats(S, z).atk; R.reborn(S); const at = q => { S.rank = q; z.lv = 30; return R.shadowStats(S, z).atk; }; const L = [0, 2, 4, 6, 8].map(at); for (let i = 1; i < L.length; i++) assert.ok(L[i] > L[i - 1]); assert.ok(L[0] < full / 20); S.attr = { ...S.attr, dom: 0 }; assert.equal(R.shadowTier(S, 'arquiteto'), D.BOSSES.arquiteto.t); S.rank = 2; assert.ok(R.shadowTier(S, 'guardiao') > R.shadowTier(S, 'arquiteto') + 1);
});
test('o próximo passo muda em cada ponto das três vidas', () => {
  const S = R.newSave('x'), at = o => { Object.assign(S, o); const z = R.nextStep(S); return z && [z.k, z.lvl, z.ok, z.b]; }; assert.deepEqual(at({}), ['exam', 8, false, undefined]); assert.deepEqual(at({ lvl: 8 }), ['exam', 8, false, undefined], 'só nível não basta'); S.portals = { 0: { c: 1, n: 1, best: 9 } }; assert.equal(at({})[2], false); assert.equal(R.canRank(S), false); S.portals[0].n = 2; assert.deepEqual(at({}), ['exam', 8, true, undefined], 'o Pesadelo também conta'); assert.equal(at({ rank: 1, lvl: 40 })[2], false, 'cada rank pede o seu portal'); at({ rank: 0, lvl: 8 }); assert.ok(R.canRank(S)); assert.deepEqual(at({ lvl: 124, rank: 8 }), ['re', 125, false, undefined]); assert.deepEqual(at({ lvl: 125 }), ['re', 125, true, undefined]); assert.equal(R.canRank(S), false);
  assert.equal(R.canRe(Object.assign(R.newSave('x'), { re: 1, lvl: 129, rank: 8, flags: { limiar: 1 } })), false, 'o segundo continua no 130'); assert.deepEqual(at({ re: 1, lvl: 130 }), ['porta', 130, true, undefined]); S.flags.limiar = 1; assert.deepEqual(at({}), ['re', 130, true, undefined]); assert.deepEqual(at({ re: 2, lvl: 100 }), ['cross', 130, false, undefined]); assert.deepEqual(at({ lvl: 130 }), ['cross', 130, true, undefined]);
  for (let q = D.OUT; q < D.LAST; q++) { const lvl = D.RANK_LVL[q + 1], b = D.LORDS[q - D.OUT]; S.portals = { [q]: { c: D.CONQ_N(q) - 1, n: 50, best: 1 } }; assert.deepEqual(at({ rank: q, lvl }), ['lord', lvl, false, b], 'à noite não conta'); assert.equal(R.canRank(S), false); S.portals[q].c = D.CONQ_N(q); assert.deepEqual(at({}), ['lord', lvl, true, b]); assert.ok(R.canRank(S)); assert.deepEqual(at({ lvl: lvl - 1 }), ['lord', lvl, false, b]); }
  S.portals = { 13: { c: 30, n: 0, best: 1 } }; assert.deepEqual(at({ rank: 13, lvl: 199 }), ['throne', 200, false, 'voce']); assert.deepEqual(at({ lvl: 200 }), ['throne', 200, true, 'voce']); assert.equal(R.nextStep(S).n, D.CONQ_N(13)); assert.ok(R.crown(S)); assert.deepEqual(at({}), ['coroa', 200, true, undefined]); assert.equal(R.canRank(S), false);
});
test('Coroação, Queda, cinco generais, a Ruína, o terceiro Renascer e a Origem', () => {
  const S = Object.assign(R.newSave('x'), { re: 2, lvl: 200, rank: 13, flags: { lado: 1, limiar: 1 } }), k = () => R.nextStep(S)?.k; assert.equal(R.coronate(S), false); assert.equal(R.fall(S), null); assert.equal(R.maxLvl(S), 200); R.crown(S); assert.equal(R.formOf(S), 0); assert.ok(R.coronate(S)); assert.equal(R.maxLvl(S), 250); assert.equal(R.formOf(S), 6); assert.deepEqual([S.look.fit, S.look.cape, S.look.hood], [9, 12, 7]); for (const [a, b] of [['fit', 9], ['cape', 12], ['hood', 7]]) assert.equal(R.lookLock(S, a, b), null); assert.equal(R.claimAch(S, 'e1'), 800);
  const v = S.shadows.find(z => z.b === 'voce'); v.lv = 5; S.team = [v.id]; const back = [1, 2, 3, 4].reduce((a, lv) => a + R.shadowCost({ b: 'voce', lv }), 0), f = R.fall(S); assert.equal(f.ess, back); assert.equal(S.ess, back); assert.ok(!S.shadows.some(z => z.b === 'voce')); assert.equal(S.rank, 14); assert.equal(S.look.fit, 10); assert.ok(S.inv.some(i => i.k === 'luva')); assert.ok(R.lookLock(S, 'fit', 9)); assert.equal(R.formOf(S), 1); assert.equal(R.fall(S), null);
  assert.deepEqual(JSON.parse(JSON.stringify(R.cleanSave({ ...S, shadows: [...S.shadows, { id: 'q', b: 'voce', lv: 1, star: 0 }] }, 'x'))).shadows, S.shadows, 'a sombra perdida não volta');
  for (let q = 14; q < 18; q++) { const b = D.LORDS[q - D.OUT]; S.lvl = D.RANK_LVL[q + 1]; S.portals[q] = { c: 4, n: 9, best: 1 }; assert.equal(R.nextStep(S).ok, false); S.portals[q].c = 5; assert.deepEqual([k(), R.nextStep(S).b, R.nextStep(S).ok], ['lord', b, true]); assert.ok(R.lordWin(S, b)); assert.equal(R.lordWin(S, b), false); assert.equal(S.rank, q + 1); assert.equal(R.pieces(S), q - 13); }
  S.lvl = 249; S.portals[18] = { c: 5, n: 0, best: 1 }; assert.equal(R.nextStep(S).b, 'regente'); assert.equal(R.lordWin(S, 'ruina'), false); assert.ok(R.lordWin(S, 'regente')); assert.equal(R.pieces(S), 5); assert.equal(R.lookLock(S, 'fit', 9), null); assert.deepEqual([k(), R.nextStep(S).ok], ['ruina', false]); S.lvl = 250; assert.equal(R.canRe(S), false); assert.ok(R.lordWin(S, 'ruina')); assert.equal(S.shadows.filter(z => z.b === 'ruina').length, 1); assert.ok(R.canRe(S)); assert.equal(R.claimAch(S, 'e4'), 2500);
  const w = R.gain(S, R.makeItem('coroacaida')), a = R.gain(S, R.makeItem('cinzaa')), r = R.gain(S, R.makeItem('luva')); R.gain(S, R.makeItem('cetro')); for (const i of [w, a, r]) R.equip(S, i.id); assert.ok(R.reborn(S, 'lamina')); assert.deepEqual([S.re, S.rank, S.lvl, S.crown], [3, 0, 1, 'lamina']); assert.deepEqual([S.eq.w, S.eq.a, S.eq.r], [w.id, a.id, r.id]); assert.equal(S.inv.length, 5, 'só o que estava no corpo'); assert.ok(S.skills.decreto && S.skills.ruinas); assert.deepEqual(R.cleanSave(JSON.parse(JSON.stringify(S)), 'x').inv.map(i => i.k), S.inv.map(i => i.k));
  assert.ok(R.sealed(S, w) && R.powOf(S, w) < 200); let last = 0; for (let q = 0; q < 9; q++) { S.lvl = Math.max(S.lvl, D.RANK_LVL[q]); assert.equal(S.rank, q); assert.equal(k(), q < 8 ? 'fuse' : 'cross'); const p = R.powOf(S, w); assert.ok(p > last); last = p; for (let i = 0; i < D.FUSE_WINS(q) - (q === 8 ? 1 : 0); i++) assert.equal(R.fuseWin(S), 0); if (q < 8) { S.lvl = D.RANK_LVL[q + 1]; assert.equal(R.fuseUp(S), 1); } } assert.equal(R.cross(S), false); R.fuseWin(S); S.lvl = 130; assert.ok(R.cross(S)); assert.equal(S.rank, 19); assert.equal(R.powOf(S, w), R.itemPow(w));
  for (const q of [19, 20]) { S.lvl = D.RANK_LVL[q + 1]; S.portals[q] = { c: 7, n: 0, best: 1 }; assert.ok(R.lordWin(S, D.LORDS[q - D.OUT])); } S.lvl = 300; S.portals[21] = { c: 7, n: 0, best: 1 }; assert.deepEqual([k(), R.nextStep(S).ok], ['origem', true]); assert.ok(R.lordWin(S, 'origem')); assert.deepEqual([k(), R.nextStep(S).ok], ['bate', true]); assert.equal(R.maxLvl(S), 300); assert.deepEqual(R.cleanSave(JSON.parse(JSON.stringify(S)), 'x').flags, S.flags);
  assert.ok(R.answer(S)); assert.equal(R.answer(S), false); assert.equal(S.rank, 22); assert.equal(R.maxLvl(S), 400); for (let q = 22; q < 26; q++) { const b = D.LORDS[q - D.OUT]; S.lvl = D.RANK_LVL[q + 1]; S.portals[q] = { c: 5, n: 9, best: 1 }; assert.equal(R.nextStep(S).ok, false); S.portals[q].c = 6; assert.deepEqual([k(), R.nextStep(S).b, R.nextStep(S).ok], ['lord', b, true]); assert.ok(R.lordWin(S, b)); assert.equal(S.rank, q + 1); }
  S.lvl = 400; S.portals[26] = { c: 6, n: 0, best: 1 }; assert.deepEqual([k(), R.nextStep(S).b, R.nextStep(S).ok], ['lord', 'numeroum', true]); assert.ok(R.lordWin(S, 'numeroum')); assert.equal(R.lordWin(S, 'numeroum'), false); assert.equal(k(), undefined); assert.ok(S.inv.some(i => i.k === 'ultimorank') && S.shadows.some(z => z.b === 'numeroum') && S.flags.lista); { const Z = R.cleanSave(JSON.parse(JSON.stringify(S)), 'x'); assert.deepEqual([Z.lvl, Z.rank, Z.flags], [400, 26, S.flags]); }
  S.gems = 499; assert.equal(R.swapCrown(S, 'sombras'), false); S.gems = 500; assert.ok(R.swapCrown(S, 'sombras')); assert.equal(R.slotsOf(S), 8); assert.equal(S.gems, 0);
});
test('atravessar e tomar o trono: uma vez, na hora certa', () => {
  for (const o of [{ re: 1, lvl: 130, rank: 8 }, { re: 2, lvl: 129, rank: 8 }, { re: 2, lvl: 130, rank: 7 }, { re: 2, lvl: 150, rank: 9 }]) { const S = Object.assign(R.newSave('x'), o); assert.equal(R.cross(S), false); assert.equal(S.rank, o.rank); assert.ok(!S.flags.lado); }
  const S = Object.assign(R.newSave('x'), { re: 2, lvl: 130, rank: 8 }); assert.ok(R.cross(S)); assert.deepEqual([S.rank, S.flags.lado], [9, 1]); assert.equal(R.cross(S), false); assert.equal(R.crown(S), false); assert.equal(R.claimAch(S, 'o1'), 600); assert.equal(R.claimAch(S, 'o2'), 0);
  S.rank = 13; S.lvl = 200; assert.equal(R.claimAch(S, 'o3'), 0); assert.deepEqual(R.lookLock(S, 'hood', 6) !== null, true); assert.ok(R.crown(S)); assert.equal(R.crown(S), false); assert.equal(S.shadows.filter(z => z.b === 'voce').length, 1); assert.equal(R.claimAch(S, 'o3'), 2000); assert.equal(R.lookLock(S, 'hood', 6), null); assert.deepEqual(strip(R.cleanSave(JSON.parse(JSON.stringify(S)), 'x')).shadows, S.shadows);
});
test('limpeza do save não aceita vida, domínio nem sombra única que não existem', () => {
  const c = o => R.cleanSave({ ...R.newSave('x'), ...o }, 'x'), sh = (...b) => b.map((b, i) => ({ id: 'z' + i, b, lv: 99, star: 2 })), own = S => S.shadows.filter(z => D.BOSSES[z.b].own).map(z => z.b); let S = c({ re: 99, lvl: 999, rank: 99 }); assert.deepEqual([S.re, S.lvl, S.rank], [3, 400, 26]); S = c({ re: 2, lvl: 999, rank: 99 }); assert.deepEqual([S.re, S.lvl, S.rank], [2, 200, 13]); for (const re of [-3, NaN, '1x', null, {}]) assert.equal(c({ re }).re, 0, String(re));
  for (const re of [0, 1]) { S = c({ re, lvl: 200, rank: 13, flags: { trono: 1, lado: 1, limiar: 1 }, shadows: sh('guardiao', 'voce', 'golem') }); assert.deepEqual([S.lvl, S.rank], [130, 8]); assert.deepEqual(own(S), []); assert.equal(S.shadows.length, 1); assert.deepEqual(S.flags, re ? { limiar: 1 } : {}); }
  S = c({ re: 2, lvl: 189, rank: 13, flags: { trono: 1, lado: 1 }, shadows: sh('guardiao', 'guardiao', 'voce') }); assert.equal(S.rank, 12, 'domínio V só do nível 190'); assert.deepEqual(own(S), ['guardiao'], 'uma de cada e sem trono não há a segunda'); assert.equal(S.shadows[0].star, 0); assert.ok(!S.flags.trono && S.flags.lado); S = c({ re: 2, lvl: 200, rank: 13, shadows: sh('voce') }); assert.deepEqual(own(S), []); S = c({ re: 2, lvl: 200, rank: 13, flags: { trono: 1 }, shadows: sh('voce', 'voce') }); assert.deepEqual(own(S), ['voce']);
  assert.deepEqual(c({ re: 2, souls: [{ b: 'guardiao', n: 3 }, { b: 'voce', n: 3 }, { b: 'capita', n: 3 }] }).souls, [{ b: 'capita', n: 3 }], 'sombra única não desperta de alma'); assert.deepEqual(Object.keys(c({ portals: { 13: { c: 1 }, 27: { c: 1 }, '-1': { c: 1 } } }).portals), ['13']);
  // mochila de sombras cheia não engole a única que acabou de chegar
  const F = peak(1); F.shadows = Array.from({ length: 200 }, (_, i) => ({ id: 'f' + i, b: 'golem', lv: 1, star: 0 })); F.flags.limiar = 1; assert.ok(R.reborn(F)); S = R.cleanSave(JSON.parse(JSON.stringify(F)), 'x'); assert.equal(S.shadows.length, 201); assert.deepEqual(own(S), ['guardiao']); assert.equal(c({ shadows: Array.from({ length: 300 }, (_, i) => ({ id: 'f' + i, b: 'golem' })) }).shadows.length, 200);
  assert.ok(!c({ past: { wk: 'mestre' } }).past); S = c({ re: 1, past: { look: { hood: 99 }, wk: 'trapos', ak: '__proto__', wstar: 9 } }); assert.deepEqual([S.past.wk, S.past.ak, S.past.wstar], ['faca', 'trapos', 2]); assert.ok(S.past.look.hood < D.LOOK.hood.length);
});
test('conjunto salvo volta igual, e item vendido não quebra nada', () => {
  const S = rich(); S.lvl = 60; S.rank = 5; const a = R.makeItem('espectral'), b = R.makeItem('ferro'); S.inv.push(a, b); R.equip(S, a.id); R.saveSet(S, 0); R.equip(S, b.id); assert.ok(R.useSet(S, 0)); assert.equal(S.eq.w, a.id);
  R.equip(S, b.id); S.inv = S.inv.filter(i => i !== a); assert.ok(R.useSet(S, 0)); assert.equal(S.eq.w, b.id); assert.equal(R.useSet(S, 2), false);
});
test('favorito não é vendido, e o boss da semana paga uma vez só', () => {
  const S = rich(), i = R.makeItem('ferro'); i.fv = 1; S.inv.push(i); assert.equal(R.sell(S, i.id), 0); const g = S.gems;
  assert.ok(R.weekWin(S, 50000).first); const x = R.weekWin(S, 40000); assert.ok(!x.first && x.best); assert.equal(S.wk.ms, 40000); assert.equal(S.gems, g + D.WEEK_PAY.boss); assert.equal(R.weekWin(S, 60000).best, false);
});
test('vitrine é igual para todos, dá desconto e visual não muda a força', () => {
  const S = rich(); S.gems = 5000; const L = R.shopWeek(100); assert.deepEqual(L, R.shopWeek(100)); assert.equal(new Set(L.map(String)).size, 4); for (const [k, i] of L) assert.ok(R.lookPrice(k, i, 100) < D.LOOK_REQ[k][i].g);
  const pw = R.derive(S).power; assert.ok(R.buyLook(S, 'fit', 5)); S.look.fit = 5; S.look.ws = 3; S.look.au = 2; assert.equal(R.derive(S).power, pw); assert.equal(R.buyLook(S, 'fit', 7), false);
});
test('Pesadelo: abre depois do Normal, a quinta vitória deve a arma e o efeito dela conta', () => {
  const S = rich(); assert.equal(R.canNight(S, 0), false); assert.deepEqual(R.nights(S), []); S.portals[0] = { c: 1, n: 0, best: 60 }; S.portals[2] = { c: 0, n: 0, best: 0 }; assert.deepEqual(R.nights(S), [0]); assert.equal(R.nightLeft(S, 0), 5); assert.equal(R.nightOwe(S, 0), false);
  S.portals[0].n = 4; assert.equal(R.nightLeft(S, 0), 1); assert.equal(R.nightOwe(S, 0), true); const i = R.makeItem('insone'), m = R.makeItem('mordida'); S.inv.push(i, m); assert.equal(R.nightOwe(S, 0), false, 'já tem'); S.portals[0].n = 5; assert.equal(R.nightLeft(S, 0), 5);
  i.aff = []; S.eq.w = i.id; const a = R.derive(S).crit; S.inv.push({ id: 'zz', k: D.SHOP_W[0], star: 0, plus: 0, aff: [] }); S.eq.w = 'zz'; assert.ok(a > R.derive(S).crit); assert.ok(R.cleanSave(JSON.parse(JSON.stringify(S))).inv.some(q => q.k === 'insone'));
});

test('Perfil: cada título de conquista é único e cabe numa raridade', async () => {
  const T = D.ACHS.map(a => a[6]).filter(Boolean); assert.equal(new Set([...T, ...D.TITLES]).size, T.length + D.TITLES.length);
  const S = R.newSave('t'); S.ach.k1 = 1; assert.deepEqual(R.titles(S), ['Novato']); assert.equal(R.claimAch(S, 'k2'), 0, 'não dá para receber antes da hora');
});

test('Vender fracos: dois ranks abaixo de tudo o que está em uso; equipar melhores enche as duas mãos', () => {
  const S = R.newSave('t'), of = (t, r) => Object.values(D.ITEMS).find(i => i.t === t && i.r === r && !i.live).k, add = (id, k, o = {}) => S.inv.push({ id, k, star: 0, plus: 0, aff: [], ...o });
  S.lvl = 80; S.rank = 5; add('s5', of('w', 5)); add('s4', of('w', 4)); add('s3', of('w', 3)); add('s2', of('w', 2)); add('d2', of('w', 2), { plus: 2 }); add('f2', of('w', 2), { fv: 1 }); add('c2', of('w', 2)); add('g2', of('w', 2), { star: 6 }); add('a5', of('a', 5)); add('a4', of('a', 4)); add('a3', of('a', 3));
  assert.ok(R.canBetter(S)); R.equipBest(S); assert.equal(S.eq.a, 'a5'); assert.equal(S.eq.w, 'g2', 'a dourada forte ganha do rank'); assert.equal(S.eq.s, 's5'); assert.equal(R.canBetter(S), false);
  S.eq = { w: 's5', s: 's4', a: 'a5', r: null }; S.sets[0] = { n: 'x', eq: { w: 'c2', a: 'a5' }, team: [], slots: [], look: {} };
  assert.deepEqual(R.weakGear(S).map(i => i.id).sort(), ['a0', 'a3', 'd2', 's2', 'w0']);
  S.lvl = R.SECOND_LVL - 1; assert.equal(R.bestGear(S).s, null);
});

test('Luta automática: só no que já foi vencido, nunca no Pesadelo nem no portal instável', () => {
  const S = R.newSave('t'), P = { mode: 'portal', tier: 0 }; assert.equal(R.canAuto(S, P), false); S.portals[0] = { c: 1, n: 5, best: 0 };
  assert.equal(R.canAuto(S, P), true); assert.equal(R.canAuto(S, { ...P, night: 1 }), false); assert.equal(R.canAuto({ ...S, re: 1 }, { ...P, night: 1 }), true, 'renascido usa no Pesadelo'); assert.equal(R.canAuto({ ...S, re: 1 }, { mode: 'portal', tier: 5, night: 1 }), false); assert.equal(R.canAuto(S, { ...P, mod: 'x' }), false); assert.equal(R.canAuto(S, { mode: 'portal', tier: 1 }), false);
  const k = Object.keys(D.CASTLES)[0], C = { mode: 'castle', castle: k }; S.castles[k] = D.CASTLES[k].floors - 1; assert.equal(R.canAuto(S, C), false); S.castles[k]++; assert.equal(R.canAuto(S, C), true); assert.equal(R.canAuto(S, { mode: 'abyss', tier: 0 }), true); for (const mode of ['exam', 'week', 'lord']) assert.equal(R.canAuto(S, { mode, tier: 0 }), false);
});

const horde = (seed, rank, n) => { let q = seed; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, S = R.newSave('x'); S.rank = rank; S.lvl = D.RANK_LVL[rank] + 5; S.ess = 2e4; for (const k in S.attr) S.attr[k] = Math.floor(rnd() * 60); const B = Object.keys(D.BOSSES).filter(b => D.BOSSES[b].aura && !D.BOSSES[b].own && D.BOSSES[b].t <= rank + 1); for (let i = 0; i < n; i++) S.shadows.push({ id: 'h' + i, b: B[Math.floor(rnd() * B.length)], lv: 1 + Math.floor(rnd() * 30), star: rnd() < 0.2 ? 1 : 0 }); S.team = S.shadows.slice(0, Math.min(2, D.TEAM_SLOTS[rank])).map(z => z.id); return S; };
test('equipar as melhores sombras: enche as vagas, não repete, nenhuma troca daria mais poder e apertar de novo não muda nada', () => {
  for (let i = 1; i < 60; i++) {
    const S = horde(i * 7919, i % 9, 3 + i % 25), p0 = R.teamValue(S, S.team), T = R.bestTeam(S), v = R.teamValue(S, T); assert.equal(new Set(T).size, T.length); assert.equal(T.length, Math.min(R.slotsOf(S), S.shadows.length)); assert.ok(v >= p0 || S.shadows.length <= R.slotsOf(S));
    if (S.shadows.length > T.length) for (let j = 0; j < T.length; j++) for (const z of S.shadows) if (!T.includes(z.id)) assert.ok(R.teamValue(S, T.map((t, q) => q === j ? z.id : t)) <= v * 1.0001, `${z.b} deixaria a equipe mais forte`);
    S.team = T; assert.deepEqual(R.bestTeam(S), T); const W = R.teamWorth(S), low = Math.min(...T.map(t => W[t])); if (T.length === R.slotsOf(S)) for (const z of S.shadows) assert.ok(T.includes(z.id) || W[z.id] <= low * 1.001 + v * 1e-3 + 1, 'o número da carta concorda com o botão');
  }
});
test('relíquias do Último Rank: cada uma dá mais poder que a anterior, e a primeira nova passa até a antiga no +10', () => {
  const S = R.newSave('x'); S.rank = 26; S.re = 3; S.lvl = 380; S.attr.str = 500; S.attr.agi = 200; const at = (k, plus = 0) => { const i = R.makeItem(k); i.plus = plus; return R.derive({ ...S, inv: [...S.inv, i], eq: { ...S.eq, r: i.id } }).power; };
  const N = ['bilhete', 'hodometro', 'carimboz', 'louro', 'zero']; N.reduce((p, k) => { const v = at(k); assert.ok(v > p, k); return v; }, 0); for (const k in D.ITEMS) if (D.ITEMS[k].t === 'r' && D.ITEMS[k].r < 22) assert.ok(at(k, 10) < at('bilhete'), k);
  for (const k in D.ITEMS) if (D.ITEMS[k].t === 'r') { const i = R.makeItem(k), r = D.ITEMS[k].r; assert.ok(R.enhanceCost(i).cash >= D.PRICE[r] * 0.6 - 1, k); }
});
test('arma viva: conta pela força real, tem teto e o Equipar melhores sabe disso', () => {
  const S = R.newSave('x'); S.rank = 10; S.lvl = R.SECOND_LVL; const k = Object.keys(D.ITEMS).find(q => D.ITEMS[q].live), f = Object.keys(D.ITEMS).filter(q => D.ITEMS[q].t === 'w' && !D.ITEMS[q].live && D.ITEMS[q].r <= 10).sort((a, b) => D.ITEMS[b].atk - D.ITEMS[a].atk)[0];
  const v = R.gain(S, R.makeItem(k)), o = R.gain(S, R.makeItem(f)); R.devour(S, v.id, o.id); const n = R.gain(S, R.makeItem(f)); assert.ok(R.mainPow(S, v) > R.mainPow(S, n)); assert.equal(R.bestGear(S).w, v.id); assert.equal(R.bestGear(S).s, null);
  assert.ok(R.liveCap(S, v) > R.itemPow(v)); Object.assign(v, { f: [f, 2], plus: 10, tw: R.TWIN_MAX, aw: R.awMax(S) }); assert.equal(R.liveCap(S, v), R.itemPow(v)); assert.equal(R.canEat(S, v, n), false);
});
test('das repetidas, entra a de nível mais alto; dourada ganha da comum', () => {
  const S = horde(5, 5, 0); S.shadows = [{ id: 'a', b: 'furia', lv: 3, star: 0 }, { id: 'b', b: 'furia', lv: 9, star: 0 }, { id: 'c', b: 'furia', lv: 9, star: 1 }, { id: 'd', b: 'golem', lv: 1, star: 0 }]; S.team = ['a']; const T = R.bestTeam(S); assert.equal(T[0], 'c', 'a de mais dano na frente'); assert.ok(T.includes('b'));
});
test('fundir não deixa vaga aberta, e evoluir a equipe gasta só o que tem', () => {
  const S = horde(9, 5, 0); S.shadows = [1, 2, 3].map(i => ({ id: 'g' + i, b: 'golem', lv: i, star: 0 })).concat([4, 5].map(i => ({ id: 'f' + i, b: 'furia', lv: i, star: 0 }))); S.team = ['g1', 'g2', 'g3']; assert.ok(R.fuse(S, 'shadow', 'golem|0')); assert.equal(S.team.length, 3); assert.equal(new Set(S.team).size, 3); assert.ok(S.team.every(id => S.shadows.some(z => z.id === id)));
  S.ess = 900; const q = R.levelTeam(S, true), l0 = S.shadows.reduce((a, z) => a + z.lv, 0); assert.equal(S.ess, 900, 'só contou'); assert.deepEqual(R.levelTeam(S), q); assert.equal(S.ess, 900 - q.cost); assert.ok(q.n > 0 && S.ess >= 0); assert.equal(S.shadows.reduce((a, z) => a + z.lv, 0), l0 + q.n); S.ess = 1e9; R.levelTeam(S); assert.ok(S.team.every(id => S.shadows.find(z => z.id === id).lv <= R.shadowMax(S)));
});
test('absorver as repetidas nunca leva quem luta, a melhor nem as únicas', () => {
  const S = horde(9, 5, 0); S.shadows = [1, 2, 3, 4].map(i => ({ id: 'g' + i, b: 'golem', lv: i, star: 0 })); S.team = ['g1', 'g2']; assert.deepEqual(R.spares(S, 'golem', 0).map(z => z.id), ['g4', 'g3']); S.team = []; assert.deepEqual(R.spares(S, 'golem', 0).map(z => z.id), ['g3', 'g2', 'g1']); S.shadows = [{ id: 'q', b: 'guardiao', lv: 1, star: 0 }]; assert.deepEqual(R.spares(S, 'guardiao', 0), []);
});
test('arma viva devora: força da comida com 15%, aprimoramento e fusão junto, e o corpo cresce', () => {
  const S = R.newSave('v'), live = R.makeItem('insone', 1), food = { ...R.makeItem('odisseia' in D.ITEMS ? 'odisseia' : D.SHOP_W.at(-1), 2, 1), plus: 7 }, twin = R.makeItem('insone', 2); S.inv.push(live, food, twin); S.eq.w = food.id;
  const p = R.itemPow(food), seen = R.ate(live, food); assert.equal(R.item(S, live.id), live); assert.equal(live.f, undefined, 'a prévia não mexe em nada');
  assert.ok(R.canEat(S, live, food)); const z = R.devour(S, live.id, food.id); assert.ok(z); assert.ok(!R.item(S, food.id), 'a comida some'); assert.equal(S.eq.w, live.id, 'vai para a mão no lugar da comida');
  assert.ok(Math.abs(R.itemPow(z) / p - R.LIVE_UP) < 0.02, `${R.itemPow(z)} de ${p}`); assert.equal(R.itemPow(z), R.itemPow(seen)); assert.equal(z.plus, 7); assert.equal(R.itemRank(z), D.ITEMS[food.k].r); assert.equal(R.growth(z), 1);
  const b = R.itemPow(z); assert.ok(R.canEat(S, z, twin)); R.devour(S, live.id, twin.id); assert.equal(R.item(S, live.id).tw, 1); assert.ok(R.itemPow(R.item(S, live.id)) > b); assert.ok(R.derive(S).live.m > 1);
  const c = R.cleanSave(JSON.parse(JSON.stringify(S))); assert.deepEqual(R.item(c, live.id), R.item(S, live.id), 'o save guarda tudo'); assert.equal(c.eq.w, live.id);
});
test('arma viva recusa favorita, arma fraca, armadura e outra arma viva', () => {
  const S = R.newSave('v'), live = R.makeItem('insone', 1), bad = [{ ...R.makeItem(D.SHOP_W.at(-1), 2), fv: 1 }, R.makeItem(D.SHOP_W[0], 2), R.makeItem(D.SHOP_A.at(-1), 2), R.makeItem('pesadelo', 2)]; S.inv.push(live, ...bad);
  for (const o of bad) { assert.ok(!R.canEat(S, live, o), o.k); assert.equal(R.devour(S, live.id, o.id), null); assert.ok(R.item(S, o.id)); }
  assert.equal(R.devour(S, live.id, live.id), null); assert.ok(!R.weakGear(S).includes(live)); assert.equal(Object.keys(D.LIVE_POW).length, D.NIGHT.length); for (const k of D.NIGHT) assert.ok(D.LIVE_POW[k]);
});
test('save com arma viva adulterada volta ao possível', () => {
  const S = R.newSave('v'); S.inv.push({ ...R.makeItem('insone', 1), f: ['nada', 9], n: 1e9, tw: 99 }, { ...R.makeItem(D.SHOP_W[0], 1), f: [D.SHOP_W.at(-1), 2], tw: 5, n: 3 });
  const [a, b] = R.cleanSave(S).inv.slice(-2); assert.ok(!a.f); assert.ok((a.tw || 0) <= R.TWIN_MAX); assert.ok(Number.isFinite(R.itemPow(a))); assert.ok(!b.f && !b.tw && !b.n, 'arma comum não come');
});
test('quem já tinha 5 vitórias ou mais no Pesadelo sem a arma leva na próxima', () => {
  const S = R.newSave('v'), k = D.NIGHT[2]; for (const [n, l] of [[0, 5], [4, 1], [5, 1], [8, 1]]) { S.portals[2] = { c: 9, n, best: 50 }; assert.equal(R.nightLeft(S, 2), l); } S.col[k] = 1; assert.equal(R.nightLeft(S, 2), 2);
});
test('poções: guardadas, ligadas só quando o jogador quer, e o save antigo vira o novo', () => {
  const S = rich(); S.gems = 1e4; assert.equal(R.buyPotion(S, 'exp', 3), null); assert.equal(R.buyPotion(S, 'exp', 0), null); assert.deepEqual(S.pots.exp, { u: [5, 15], on: 0 }, 'comprar a fraca não perde a forte'); assert.equal(R.potion(S, 'exp'), 1);
  assert.ok(R.usePot(S, 'exp', 1)); assert.equal(R.potion(S, 'exp'), 2); assert.ok(R.usePot(S, 'exp', 2)); assert.equal(R.potion(S, 'exp'), 3); R.usePotions(S, 1, 'lord'); assert.equal(S.pots.exp.u[1], 15); R.usePotions(S, 1, 'portal'); assert.equal(S.pots.exp.u[1], 14); assert.ok(R.usePot(S, 'exp', 2)); assert.equal(S.pots.exp.on, 0); assert.equal(R.usePot(S, 'cash', 1), false);
  const old = R.cleanSave({ ...S, pots: { exp: [3, 7], cash: [2, 4], forca: [9, 9] } }, 'x'); assert.deepEqual(old.pots, { exp: { u: [0, 7], on: 2 }, cash: { u: [4, 0], on: 1 } }); assert.deepEqual(R.cleanSave(JSON.parse(JSON.stringify(old)), 'x').pots, old.pots);
});
test('evolução: abre no nível 10, custa 30 pontos, troca de graça e volta na redistribuição', () => {
  const S = rich(); S.lvl = 130; S.sp = 129; S.skills = { giro: 1 }; S.slots = ['giro', null, null]; assert.equal(R.skillTodo(S), 'lv'); assert.equal(R.evolve(S, 'giro', 1), false); while (R.upSkill(S, 'giro')); assert.equal(S.sp, 120); assert.equal(R.skillTodo(S), 'evo'); assert.ok(R.evolve(S, 'giro', 1)); assert.equal(R.skillTodo(S), ''); assert.equal(S.sp, 90); assert.ok(R.derive(S).skills[0].ev.echo);
  assert.ok(R.evolve(S, 'giro', 2)); assert.equal(S.sp, 60); assert.ok(R.evolve(S, 'giro', 1)); assert.deepEqual([S.sp, ...S.evo.giro], [60, 1, 3]); assert.ok(R.evolve(S, 'giro', 1)); assert.equal(S.evo.giro[0], 0); R.evolve(S, 'giro', 2); const Z = R.cleanSave(JSON.parse(JSON.stringify(S)), 'x'); assert.deepEqual(Z.evo.giro, [2, 3]); assert.equal(R.cleanSave({ ...S, lvl: 20 }, 'x').evo.giro, undefined, 'sem ponto não há evolução'); S.gems = 50; assert.ok(R.respec(S)); assert.deepEqual([S.evo, S.sp], [{}, 129]);
});
test('despertar: abre com a história, custa caro, dá força e passa para outra arma', () => {
  const S = rich(), w = R.gain(S, R.makeItem('ferro')), o = R.gain(S, R.makeItem('espectral')); S.cash = 1e15; S.ess = 1e12; S.rank = 3; assert.equal(R.rouse(S, w.id), false); S.rank = 8; const p = R.itemPow(w); assert.ok(R.rouse(S, w.id)); assert.ok(R.itemPow(w) >= Math.floor(p * 1.08)); assert.equal(R.rouse(S, w.id), false); S.re = 3; for (let i = 0; i < 3; i++) assert.ok(R.rouse(S, w.id)); assert.equal(R.rouse(S, w.id), false); S.rank = 22; assert.ok(R.rouse(S, w.id)); assert.equal(w.aw, 5); assert.equal(R.itemLook(w), 500); assert.ok(R.passAw(S, w.id, o.id)); assert.deepEqual([w.aw, o.aw], [undefined, 5]); assert.equal(R.passAw(S, w.id, o.id), false);
  R.equip(S, o.id); assert.equal(R.derive(S).aw, 5); assert.equal(R.cleanSave(JSON.parse(JSON.stringify({ ...S, lvl: 400 })), 'x').inv.find(i => i.id === o.id).aw, 5);
});
test('o texto de cada relíquia diz os mesmos números do efeito', () => {
  for (const k in D.ITEMS) { const i = D.ITEMS[k]; if (i.t === 'r') for (const f in i.fx) if (f !== 'boon') assert.ok(i.desc.includes(String(i.fx[f]).replace('.', ',')), `${k}: ${f} ${i.fx[f]}`); }
});

test('arma viva: ocupa as duas mãos, não come arma dos últimos ranks e cresce com o rank', () => {
  const S = R.newSave('x'); S.re = 3; S.rank = 26; S.lvl = 300; const v = R.gain(S, R.makeItem('pesadelo')), a = R.gain(S, R.makeItem('primeiraluz')), b = R.gain(S, R.makeItem('ultimorank')), n = R.gain(S, R.makeItem('convite'));
  assert.equal(R.canEat(S, v, b), false); assert.equal(R.canEat(S, v, n), false); assert.ok(R.canEat(S, v, a)); assert.equal(R.devour(S, v.id, b.id), null);
  S.eq.w = a.id; S.eq.s = b.id; R.equip(S, v.id); assert.deepEqual([S.eq.w, S.eq.s], [v.id, null]); R.equip(S, a.id, 's'); assert.equal(S.eq.s, null, 'nada entra ao lado dela'); assert.equal(R.derive(S).w2, null);
  R.equip(S, a.id); R.equip(S, b.id, 's'); assert.equal(S.eq.s, b.id); R.equip(S, v.id, 's'); assert.deepEqual([S.eq.w, S.eq.s], [v.id, null], 'ela sempre vai para a mão principal');
  S.eq.s = a.id; assert.equal(R.derive(S).w2, null, 'save torto não soma a segunda'); assert.equal(R.cleanSave(S, 'x').eq.s, null); assert.ok(R.powOf(S, v) > R.itemPow(v)); S.rank = 21; assert.equal(R.powOf(S, v), R.itemPow(v));
});
test('arma viva que já tinha comido uma das novas: a comida volta e nada se perde ao salvar de novo', () => {
  const S = R.newSave('x'); S.re = 3; S.rank = 26; S.lvl = 300; S.inv.push({ id: 'v1', k: 'pesadelo', star: 1, plus: 10, aff: [], f: ['ultimorank', 2], n: 4, tw: 3, aw: 5 }); S.eq.w = 'v1';
  const c = R.cleanSave(S, 'x'), v = R.item(c, 'v1'), z = c.inv.find(i => i.k === 'ultimorank'); assert.equal(D.ITEMS[v.f[0]].r, D.ULT - 1); assert.deepEqual([v.f[1], v.tw, v.plus, v.aw], [2, 3, 10, 5]); assert.equal(z.star, 2); assert.deepEqual(R.cleanSave(c, 'x'), c); assert.deepEqual(R.cleanSave(S, 'x'), c, 'sempre igual, no aparelho e no servidor');
});

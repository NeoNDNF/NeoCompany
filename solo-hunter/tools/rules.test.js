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
  while (S.pts > 0) { S.attr.str++; S.pts--; } R.upSkill(S, 'giro'); R.upSkill(S, 'giro'); R.buyPotion(S, 'exp', 0); R.rollDaily(S); R.buyLook(S, 'hood', 3); S.portals[2] = { c: 4, n: 1, best: 93 }; S.castles.sombrio = 12; S.flags.tut = 1; S.codex.goblin = 40;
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
    const S = rich(); S.rank = 8; S.cash = D.ITEMS[k].price * 3; const c0 = S.cash, had = new Set(S.inv.map(i => i.id));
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
  const B = R.bestSkills(S); R.equipBestSkills(S); assert.deepEqual([...S.slots].sort(), [...B].sort()); assert.equal(R.rankSkills(S)[0], B[0]); assert.ok(R.skillNote('solar', 6).all > R.skillNote('solar', 5).all);
  S.sp = 7; assert.equal(R.spendSkill(S), 7); assert.equal(S.sp, 0);
  const Bs = Object.keys(D.BOSSES).filter(b => D.BOSSES[b].aura); for (let i = 0; i < 30; i++) R.awaken(S, Bs[i * 7 % Bs.length]); S.shadows.forEach((z, i) => { z.lv = 1 + i * 5 % 19; });
  S.team = S.shadows.slice(0, 2).map(z => z.id); const p0 = R.derive(S).power, T = R.bestTeam(S); S.team = T; const p1 = R.derive(S).power; assert.ok(p1 > p0); assert.equal(T.length, D.TEAM_SLOTS[S.rank]); assert.equal(new Set(T).size, T.length);
  for (let i = 0; i < 60; i++) { const L = [...S.shadows].sort(() => Math.random() - 0.5).slice(0, T.length).map(z => z.id); assert.ok(R.derive({ ...S, team: L }).power <= p1, 'achou equipe melhor ao acaso'); }
  const out = T[0], inn = S.shadows.find(z => !T.includes(z.id)).id; assert.ok(R.swapTeam(S, out, inn)); assert.equal(S.team[0], inn); assert.equal(R.swapTeam(S, out, inn), false);
});
test('almas esperando sobrevivem a fechar o jogo, e lixo não entra', () => {
  const S = R.newSave('t'); S.souls = [{ b: 'golem', n: 2 }, { b: 'nada', n: 3 }, { b: 'cobra', n: 99 }]; const Z = R.cleanSave(JSON.parse(JSON.stringify(S)), 't');
  assert.deepEqual(Z.souls, [{ b: 'golem', n: 2 }, { b: 'cobra', n: 3 }]);
});
test('Renascer guarda o que é do jogador, sela o que é forte demais e soma o bônus', () => {
  const S = rich(); S.lvl = D.MAX_LVL; S.rank = 8; assert.ok(R.canRe(S)); const w = R.makeItem('nulidade'); S.inv.push(w); R.equip(S, w.id); const n = S.inv.length, cash = S.cash; assert.ok(R.reborn(S));
  assert.deepEqual([S.lvl, S.rank, S.re, S.pts, S.cash], [1, 0, 1, D.RE_BONUS.pts, cash]); assert.ok(S.inv.length >= n && S.inv.includes(w)); assert.ok(R.sealed(S, w)); R.equip(S, w.id); assert.notEqual(S.eq.w, w.id);
  const Z = R.cleanSave(JSON.parse(JSON.stringify(S)), 't'); assert.equal(Z.eq.w, S.eq.w); assert.equal(R.derive(Z).power, R.derive(S).power); assert.equal(R.reborn(S), false);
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

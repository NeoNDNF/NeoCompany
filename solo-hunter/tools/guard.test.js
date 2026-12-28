// Conferência do progresso: quem joga de verdade nunca é cortado; valores inventados são.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { guard, rewind, progress, fights, dayN, noteText, WEEK_MIN, BURST, LIM } from '../public/js/guard.js';
import { play } from './balance.js';
import { Player, modes, climb, info, champ, copy, T0, HOUR, DAY } from './player.js';

test('honesto do rank E ao N, envio a cada passo', () => { for (const o of [{ skill: 0.7 }, { skill: 1, pot: 1 }]) { const p = new Player(undefined, o); climb(p, s => s.rank === 8); assert.equal(p.S.rank, 8); info(o.pot ? 'com poção' : 'sem poção', p); assert.ok(p.used < p.real * 0.6, 'folga'); } });
test('conta nova: as primeiras partidas, mais fáceis, cabem no saldo inicial', () => { for (let i = 0; i < 6; i++) { const p = new Player(undefined, { pot: i % 2 }); p.S.gems = p.db.save.gems = i % 2 ? 500 : 30; for (let n = 0; n < 8; n++) { p.run({ mode: 'portal', tier: 0 }); p.town(); p.exam(); } if (i < 2) info('conta nova', p); } });
test('horas sem internet e um envio só no fim', () => { for (let i = 0; i < 2; i++) { const p = new Player(undefined, { auto: false, pot: i }); climb(p, s => s.lvl >= 130 && s.rank === 8); p.send(); info('envio único', p); } });
test('caçador forte ao extremo farmando com poção 3x', () => { for (const [r, re] of [[0, 0], [1, 1], [3, 2], [5, 0], [7, 1], [8, 2], [9, 2], [11, 2], [13, 2], [16, 2], [20, 3], [22, 3], [24, 3], [26, 3]]) { const p = new Player(champ(r, re), { pot: 1 }); for (const o of [...modes(p.S), { mode: 'portal', tier: r, mod: 'elite' }]) { for (const k of ['exp', 'cash', 'forca']) { R.buyPotion(p.S, k, 3); if (!p.S.pots[k]?.on) R.usePot(p.S, k, 2); } p.run(o); p.claim(); p.save(); } info('forte ' + D.RANKS[r], p); } });
test('o mesmo caçador com arma viva bem alimentada também passa', () => { for (const [r, re, k] of [[5, 0, 'fornalha'], [8, 2, 'pesadelo'], [11, 2, 'pesadelo'], [13, 2, 'lingua']]) { const S = champ(r, re), f = R.item(S, S.eq.w), i = { ...R.makeItem(k, 2), tw: 5 }; S.inv.push(i); if (R.canEat(S, i, f)) R.devour(S, i.id, f.id); S.eq.w = i.id; if (S.eq.s === i.id) S.eq.s = null; const p = new Player(R.cleanSave(S), { pot: 1 }); for (const o of modes(p.S)) p.run(o); p.send(); info('arma viva ' + k + ' rank ' + r, p); } });
test('os zeros do Renascer passam, e a vida nova pode repetir castelos e portais', () => {
  for (const re of [0, 1]) {
    const S = champ(8, re), top = D.RE_LVL[re]; S.lvl = top - 1; S.cash = 3e6; S.ess = 4e4; S.castles = { sombrio: 30, infernal: 40, nada: 60 }; S.portals = { 0: { c: 9, n: 2, best: 40 }, 8: { c: 5, n: 1, best: 70 } }; S.abyss = 48; const p = new Player(R.cleanSave(S), { pot: 1, lives: re + 1 });
    climb(p, s => s.lvl >= top); p.lives = 3; if (re) { for (let i = 0; i < 9 && !p.S.flags.limiar; i++) p.exam(); assert.ok(p.S.flags.limiar, 'venceu o Guardião'); } const e = progress(p.S), f = fights(p.S); p.top = p.S.lvl - top + 1; assert.ok(R.reborn(p.S)); { const o = progress({ ...p.S, re, lvl: top, exp: 0 }); assert.equal(progress(p.S), o, 'a vida nova começa no total exigido'); assert.ok(o <= e && e - o < D.expNeed(top + p.top) * p.top + 1, 'a sobra do último nível não passa'); } assert.equal(fights(p.S), f, 'nem as lutas somadas'); p.send();
    assert.equal(p.S.re, re + 1); assert.deepEqual([p.S.lvl, p.S.rank, p.S.cash, p.S.ess, p.S.inv.length], [1, 0, 0, 0, 2]); assert.deepEqual(p.S.castles, {}); assert.ok(p.S.abyss >= 48); p.claim(); p.send(); climb(p, s => s.rank === 3); for (let i = 0; i < 3; i++) p.run({ mode: 'castle', castle: 'sombrio', floor: 1 }); assert.equal(p.S.castles.sombrio, 30); info('vida ' + (re + 2), p);
    // sair do N e já estar caçando na vida seguinte, tudo num envio só
    const q = new Player(R.cleanSave(copy(S)), { auto: false, pot: 1, lives: 3 }); climb(q, s => s.re === re + 1 && s.rank === 2); q.send(); info('num envio só', q);
  }
});
test('castelo com poção 3x e mochila cheia de compras, fusões e vendas', () => {
  const p = new Player(undefined, { pot: 1 }); climb(p, s => s.rank === 1); const l = p.S.lvl; for (let i = 0; i < 4; i++) { for (const z of [p.S, p.db.save]) z.pots.exp = { u: [0, 99], on: 2 }; p.run({ mode: 'castle', castle: 'sombrio', floor: 1 }); p.town(); } console.log(`castelo com poção: +${p.S.lvl - l} níveis`);
  const s = p.S; for (let q = 0; q < 6; q++) { for (let i = 0; i < 60; i++) { const k = R.pick([...D.SHOP_W, ...D.SHOP_A].filter(k => D.ITEMS[k].r <= s.rank)); R.buy(s, k); const g = R.fuseGroups(s, 'gear')[0]; if (g?.length > 2) R.fuse(s, 'gear', g[0].k + '|' + g[0].star); const e = R.pick(s.inv); R.enhance(s, e.id); if (i % 4 === 0) R.sell(s, R.pick(s.inv).id); } p.pass(120); if (q % 2) p.send(); p.run({ mode: 'portal', tier: s.rank }); }
});
test('co-op: carregado por amigos fortes, o saque confirmado pelo servidor vale inteiro', () => {
  const S = R.newSave('fraco'); S.lvl = 9; S.rank = 1; const p = new Player(R.cleanSave(S)), strong = champ(8, 2), ps = play(strong, { mode: 'abyss', floor: 1, n: 4 }, 1, 900); p.pass(ps.t + 5); const L = ps.p.loot;
  p.S.abyss = 0; const l0 = p.S.lvl, rec = { exp: L.exp, cash: L.cash, ess: L.ess, items: L.items.reduce((a, i) => a + 3 ** i.star, 0), kills: Object.values(L.kills).reduce((a, b) => a + b, 0), bosses: L.bosses, floors: L.floors, depth: ps.r.floor, perfect: L.perfect, revives: L.revives, secs: ps.t + 2 }; const bk = p.save; p.save = function () { this.co = this.n || this.done ? [] : [rec]; this.done = 1; bk.call(this); }; p.bank(ps, { mode: 'abyss' }, true); assert.ok(p.S.lvl > l0 + 10, 'subiu ' + (p.S.lvl - l0)); console.log(`carregado até o andar ${ps.r.floor}: nível ${l0} -> ${p.S.lvl}`);
});

// ---------- trapaça ----------
const now = T0, put = (f, secs = 3600, S = R.newSave('x'), o = {}) => { R.clock.off = now - Date.now(); const a = R.cleanSave(copy(S)), q = copy(a); f(q); return guard(a, R.cleanSave(q), secs, { now, at: now - secs * 1000, ...o }); };
const has = (g, ...k) => { for (const x of k) assert.ok(g.notes.includes(x), `faltou "${x}" em [${g.notes}]`); };
test('nível, rank e renascer inventados', () => {
  let g = put(q => { q.lvl = 130; q.rank = 8; }); has(g, 'nivel'); assert.equal(g.S.lvl, 1); assert.equal(g.S.rank, 0);
  g = put(q => { q.lvl = 130; q.rank = 8; q.stats.time = 36e3; q.stats.kills = 1e6; q.stats.bosses = 1e4; }, 60); has(g, 'nivel', 'conta'); assert.ok(g.S.lvl < 20, 'nível ' + g.S.lvl);
  g = put(q => { q.re = 5; }); has(g, 'nivel'); assert.equal(g.S.re, 0); assert.equal(g.S.pts, 0); g = put(q => { q.re = 1; }, 3600, champ(5)); assert.equal(g.S.re, 0); assert.ok(g.S.lvl >= champ(5).lvl);
  g = put(q => { q.exp = 1e9; }); has(g, 'nivel'); assert.ok(progress(g.S) <= 1);
  const S = champ(4); S.lvl = 120; g = put(q => { q.rank = 8; }, 3600, S); has(g, 'rank'); assert.equal(g.S.rank, 4); assert.equal(g.S.lvl, 120);
});
const N = (re, f) => { const S = champ(8, re); S.lvl = 130; S.cash = 5e6; S.ess = 5e4; f?.(S); return R.cleanSave(S); }, dom = (r, f) => { const S = champ(r, 2); S.lvl = Math.min(200, D.RANK_LVL[r + 1] || 200); S.portals[r] = { c: 8, n: 0, best: 60 }; f?.(S); return R.cleanSave(S); }, busy = (q, o = {}) => { q.stats.time += o.time ?? 3e3; q.stats.kills += o.kills ?? 2e3; q.stats.bosses += o.bosses ?? 60; q.stats.runs += 60; };
test('Renascer sem ter chegado ao 130 no rank N não vale, e devolve tudo o que o caçador tinha', () => {
  { const S = champ(8); S.lvl = 124; let g = put(q => { q.lvl = 125; R.reborn(q); }, 1, S); assert.equal(g.S.re, 0, '124 não basta'); S.lvl = 128; g = put(q => { assert.ok(R.reborn(q)); }, 0, R.cleanSave(S)); assert.deepEqual(g.notes, [], 'quem passou do 125 também renasce'); assert.equal(g.S.re, 1); g = put(q => { q.lvl += 3; }, 5, g.S); assert.ok(g.S.lvl < 4, 'a sobra da vida anterior não vira nível'); }
  const S = champ(6); S.cash = 9e5; S.ess = 7e3; S.castles = { sombrio: 30 }; let g = put(q => { q.lvl = 130; q.rank = 8; R.reborn(q); }, 3600, S); has(g, 'nivel'); assert.equal(g.S.re, 0); assert.equal(g.S.lvl, S.lvl); assert.equal(g.S.rank, 6); assert.equal(g.S.cash, 9e5); assert.equal(g.S.inv.length, S.inv.length); assert.equal(g.S.castles.sombrio, 30); assert.deepEqual(g.S.shadows.map(z => z.lv), S.shadows.map(z => z.lv)); assert.ok(!g.S.ach.x1);
  // no 130, mas ainda no G: falta a prova
  const G = champ(7); G.lvl = 130; g = put(q => { q.rank = 8; R.reborn(q); }, 3600, G); has(g, 'rank'); assert.equal(g.S.re, 0); assert.equal(g.S.rank, 7);
  g = put(q => { assert.ok(R.reborn(q)); }, 0, N(0)); assert.deepEqual(g.notes, [], 'quem chegou lá renasce sem esperar'); assert.equal(g.used, 0); assert.equal(g.S.re, 1); g = put(q => { q.re = 2; }, 3600, N(0)); assert.ok(g.S.re < 2);
  g = put(q => { q.ach.x1 = q.ach.x2 = 1; q.gems += 1500; }, 3600, N(0)); has(g, 'conquistas', 'gems'); assert.ok(!g.S.ach.x1);
});
test('a conquista de renascer resgatada no mesmo save e as histórias já vistas passam', () => {
  const seen = q => { for (const k of ['s_re1', 's_limiar', 's_re2', ...[9, 10, 11, 12, 13].map(i => 's_o' + i), 's_fim']) q.flags[k] = 1; };
  let g = put(q => { assert.ok(R.reborn(q)); assert.equal(R.claimAch(q, 'x1'), 500); seen(q); }, 0, N(0)); assert.deepEqual(g.notes, []); assert.equal(g.touched, false); assert.equal(g.S.gems, N(0).gems + 500); assert.ok(g.S.ach.x1);
  g = put(q => { q.stats.bosses++; q.stats.kills++; q.codex.guardiao = 1; q.stats.runs++; q.stats.time += 30; q.flags.limiar = 1; assert.ok(R.reborn(q)); R.claimAch(q, 'x1'); assert.equal(R.claimAch(q, 'x2'), 1000); }, 40, N(1)); assert.deepEqual(g.notes, []); assert.equal(g.S.re, 2);
  // ver a história não é prova de nada
  g = put(q => { seen(q); q.rank = 13; q.lvl = 200; q.flags.trono = 1; }, 3600, N(2)); has(g, 'nivel'); assert.equal(g.S.rank, D.OUT); assert.ok(!g.S.flags.trono); /* a travessia é de graça para quem já está no 130 da terceira vida */ const h = put(seen, 0, N(0)); assert.deepEqual(h.notes, []);
});
test('o que o Renascer zera não volta no save seguinte', () => {
  const P = N(0), g = put(q => { const old = copy(q); assert.ok(R.reborn(q)); q.inv = old.inv; q.eq = old.eq; q.cash = old.cash; q.ess = old.ess; for (const [i, z] of q.shadows.entries()) z.lv = old.shadows[i].lv; q.castles = { nada: 60 }; q.portals = { 5: { c: 9, n: 0, best: 40 } }; }, 60, P); has(g, 'itens', 'cash', 'ess', 'castelos', 'conta');
  assert.equal(g.S.re, 1); assert.ok(g.S.cash < 5e4, 'cash ' + g.S.cash); assert.ok(g.S.ess < 3e3, 'essência ' + g.S.ess); assert.deepEqual(g.S.inv.map(i => i.k).sort(), ['faca', 'trapos']); assert.ok(g.S.shadows.every(z => z.lv === 1)); assert.equal(g.S.shadows.length, P.shadows.length); assert.deepEqual(g.S.castles, {}); assert.deepEqual(g.S.portals, {});
});
test('Guardião: a flag, o segundo Renascer e a sombra dele só com a luta vencida', () => {
  let g = put(q => { q.flags.limiar = 1; }, 3600, N(1)); has(g, 'rank'); assert.ok(!g.S.flags.limiar, 'sem boss vencido'); g = put(q => { q.flags.limiar = 1; busy(q); }, 3600, champ(5, 1)); has(g, 'rank'); assert.ok(!g.S.flags.limiar, 'fora do 130 no rank N');
  g = put(q => { q.flags.limiar = 1; busy(q, { bosses: 1, kills: 1, time: 20 }); }, 3, N(1)); has(g, 'rank'); assert.ok(!g.S.flags.limiar, 'em 3 segundos');
  g = put(q => { q.flags.limiar = 1; assert.ok(R.reborn(q)); }, 3600, N(1)); has(g, 'rank'); assert.equal(g.S.re, 1); assert.equal(g.S.lvl, 130); assert.equal(g.S.cash, 5e6); assert.ok(!g.S.shadows.some(z => z.b === 'guardiao'));
  g = put(q => { q.flags.limiar = 1; q.stats.bosses++; q.stats.kills++; q.stats.time += 35; assert.ok(R.reborn(q)); }, 60, N(1)); assert.deepEqual(g.notes, []); assert.equal(g.S.re, 2); assert.equal(g.S.shadows.filter(z => z.b === 'guardiao').length, 1);
  for (const b of ['guardiao', 'voce']) { g = put(q => { q.shadows.push({ id: 'u1', b, lv: 1, star: 2 }, { id: 'u2', b, lv: 1, star: 2 }); q.souls = [{ b, n: 3 }]; busy(q); }, 3600, N(1)); assert.ok(!g.S.shadows.some(z => D.BOSSES[z.b].own) && !g.S.souls.length, b); }
  g = put(q => { q.shadows.push({ id: 'u1', b: 'guardiao', lv: 1, star: 2 }); }, 3600, N(2)); assert.equal(g.S.shadows.filter(z => z.b === 'guardiao').length, 1); assert.equal(g.S.shadows.find(z => z.b === 'guardiao').star, 0);
});
test('Outro Lado: atravessar é livre no 130 da terceira vida; cada domínio pede nível, oito vitórias e o senhor', () => {
  let g = put(q => assert.ok(R.cross(q)), 0, N(2)); assert.deepEqual(g.notes, []); assert.equal(g.used, 0); assert.equal(g.S.rank, 9); g = put(q => { q.rank = 9; }, 3600, N(1)); assert.equal(g.S.rank, 8);
  g = put(q => { q.rank = 13; q.lvl = 200; }, 3600, dom(9)); has(g, 'nivel', 'rank'); assert.equal(g.S.rank, 9); assert.ok(g.S.lvl < 147, 'nível ' + g.S.lvl);
  const few = dom(9, S => { S.portals[9].c = 3; }); g = put(q => { q.rank = 10; q.stats.bosses++; q.stats.kills++; q.stats.time += 60; }, 3600, few); has(g, 'rank'); assert.equal(g.S.rank, 9, 'três vitórias não bastam'); g = put(q => { q.rank = 10; }, 3600, dom(9)); has(g, 'rank'); assert.equal(g.S.rank, 9, 'sem vencer o senhor'); g = put(q => { q.rank = 10; q.stats.kills++; q.stats.time += 30; q.codex.capita = 1; }, 60, dom(9)); assert.deepEqual(g.notes, [], 'o bestiário também prova'); assert.equal(g.S.rank, 10);
  g = put(q => { q.rank = 10; q.stats.bosses++; q.stats.kills++; q.stats.time += 30; }, 60, dom(9)); assert.deepEqual(g.notes, []); assert.equal(g.S.rank, 10); g = put(q => { for (let i = 9; i < 13; i++) q.portals[i] = { c: 99, n: 9, best: 5 }; q.rank = 13; q.lvl = 200; busy(q, { bosses: 0 }); }, 3600, dom(9)); has(g, 'conta', 'rank'); assert.equal(g.S.portals[9].c, 8); assert.equal(g.S.rank, 9, 'vitória sem boss vencido');
  g = put(q => { q.portals[9].c = 500; busy(q, { bosses: 1e4, kills: 1e5, time: 1e5 }); }, 600, dom(9)); has(g, 'conta'); assert.ok(g.S.portals[9].c <= 8 + 10 * LIM.regions, 'vitórias ' + g.S.portals[9].c); g = put(q => { q.portals[11] = { c: 3, n: 0, best: 60 }; busy(q); }, 3600, dom(9)); has(g, 'conta'); assert.ok(!g.S.portals[11]);
  g = put(q => { q.ach.o1 = q.ach.o2 = q.ach.o3 = 1; q.gems += 3500; }, 3600, N(2)); has(g, 'conquistas', 'gems'); assert.ok(!g.S.ach.o1 && !g.S.ach.o3);
});
test('trono: nível 200, as vitórias da região e a primeira vida vencida', () => {
  const win = q => { q.stats.bosses++; q.stats.kills++; q.stats.time += 40; }; let g = put(q => { win(q); assert.ok(R.crown(q)); q.ach.o3 = 1; q.gems += 2000; q.look.hood = 6; }, 60, dom(13)); assert.deepEqual(g.notes, []); assert.equal(g.S.flags.trono, 1); assert.equal(g.S.look.hood, 6); assert.equal(g.S.shadows.filter(z => z.b === 'voce').length, 1);
  for (const [n, P, f] of [['sem lutar', dom(13), () => {}], ['no nível 195', dom(13, S => { S.lvl = 195; }), win], ['com uma vitória a menos', dom(13, S => { S.portals[13].c = D.CONQ_N(13) - 1; }), win]]) { g = put(q => { f(q); assert.ok(R.crown(q)); q.ach.o3 = 1; q.gems += 2000; q.look.hood = 6; }, 60, P); has(g, 'rank', 'conquistas', 'gems', 'visual'); assert.ok(!g.S.flags.trono, n); assert.ok(!g.S.shadows.some(z => z.b === 'voce'), n); assert.ok(!g.S.ach.o3 && g.S.look.hood !== 6, n); }
  g = put(q => { q.flags.trono = 1; q.shadows.push({ id: 'v', b: 'voce', lv: 1, star: 0 }); busy(q); }, 3600, N(2)); assert.ok(!g.S.flags.trono && !g.S.shadows.some(z => z.b === 'voce'));
});
test('itens, sombras e cash das regiões só para quem está nelas e com tempo', () => {
  let g = put(q => { for (const k of ['juramento', 'primeiram', 'regalia', 'primeirov']) q.inv.push({ id: k, k, star: 0, plus: 0, aff: [] }); busy(q); }, 3600, N(2)); has(g, 'itens'); assert.ok(!g.S.inv.some(i => D.ITEMS[i.k].r > 8)); assert.ok(!g.S.col.primeiram);
  g = put(q => { for (const k of ['juramento', 'primeiram']) q.inv.push({ id: k, k, star: 0, plus: 0, aff: [] }); busy(q); }, 3600, dom(9)); assert.deepEqual(g.S.inv.filter(i => ['juramento', 'primeiram'].includes(i.k)).map(i => i.id), ['w', 'juramento']);
  g = put(q => { for (const b of ['capita', 'arqverd']) q.shadows.push({ id: b, b, lv: 1, star: 0 }); q.stats.awake += 2; busy(q); }, 3600, dom(10)); has(g, 'sombras'); assert.ok(g.S.shadows.some(z => z.id === 'capita') && !g.S.shadows.some(z => z.id === 'arqverd'));
  g = put(q => { q.cash = 1e12; busy(q, { time: 60, kills: 40, bosses: 1 }); }, 60, dom(9)); has(g, 'cash'); assert.ok(g.S.cash < 1.5e9, 'cash ' + g.S.cash); g = put(q => { q.cash += 1e7; }, 3600, dom(9)); has(g, 'cash');
});
test('cash, gems, essência e contadores', () => {
  let g = put(q => { q.cash = 1e12; q.gems = 1e12; q.ess = 1e12; }); has(g, 'cash', 'gems', 'ess'); assert.ok(g.S.cash <= 200 && g.S.gems < 1200 && g.S.ess < 3000, `${g.S.cash} ${g.S.gems} ${g.S.ess}`);
  const S = champ(5); S.cash = 777; g = put(q => { q.cash = 1e12; }, 60, S); assert.ok(g.S.cash >= 777, 'nunca abaixo do que já tinha'); g = put(q => { q.stats.kills = 1e6; q.stats.perfect = 1e5; q.ach = { k1: 1, k2: 1, k3: 1, k4: 1, p3: 1, r3: 1, x1: 1 }; q.gems = 5000; }, 60); has(g, 'conta', 'conquistas', 'gems'); assert.ok(!g.S.ach.k2 && !g.S.ach.x1 && !g.S.ach.r3);
  g = put(q => { q.looks.cape6 = 1; q.looks.fit5 = 1; q.look.cape = 6; }); has(g, 'gems'); assert.ok(!g.S.looks.cape6 && !g.S.looks.fit5); g = put(q => { q.look.fit = 7; q.prof.banner = 7; }); has(g, 'visual'); assert.equal(g.S.look.fit, 0); assert.equal(g.S.prof.banner, 0); g = put(q => { q.pots = { exp: [3, 99], cash: [3, 99], forca: [1.6, 99] }; }, 600); assert.deepEqual(g.S.pots, {});
});
test('itens, sombras, castelos e Abismo fora do alcance', () => {
  let g = put(q => { for (const k of ['nulidade', 'vazioa', 'mascara']) q.inv.push({ id: k, k, star: 2, plus: 10, aff: [['atk', 10]] }); q.eq = { w: 'nulidade', a: 'vazioa', r: 'mascara', s: null }; }); has(g, 'itens'); assert.equal(g.S.inv.length, 2); assert.equal(g.S.eq.w, 'w0');
  g = put(q => { for (let i = 0; i < 150; i++) q.inv.push({ id: 'z' + i, k: 'mestre', star: 2, plus: 0, aff: [] }); q.stats.kills = 30; q.stats.bosses = 1; q.stats.time = 60; }); has(g, 'itens'); assert.ok(g.S.inv.length <= 25, 'itens ' + g.S.inv.length);
  g = put(q => { q.inv[0].plus = 10; q.inv[0].star = 2; q.inv[1].aff = [['atk', 15], ['crit', 10], ['hp', 16]]; }); has(g, 'itens'); assert.deepEqual(g.S.inv.map(i => i.aff.length), [0, 0]);
  g = put(q => { for (let i = 0; i < 60; i++) q.shadows.push({ id: 'q' + i, b: 'arquiteto', lv: 10, star: 2 }); q.stats.awake = 60; }); has(g, 'sombras', 'conta'); assert.equal(g.S.shadows.length, 0);
  const S = champ(1); g = put(q => { q.abyss = 999; q.castles = { sombrio: 30, nada: 60 }; }, 3600, S); has(g, 'abismo', 'castelos'); assert.equal(g.S.abyss, 0); assert.ok(!g.S.castles.nada);
  g = put(q => { q.abyss = 999; q.stats.time = 9e4; q.stats.kills = 1e5; q.stats.bosses = 1e4; }, 86400, S); has(g, 'abismo'); assert.ok(g.S.abyss < 70, 'Abismo ' + g.S.abyss); const C = champ(1); C.cash = 9000; C.ess = 9e4; C.shadows[0].lv = 1; g = put(q => { while (R.levelShadow(q, q.shadows[0].id) && q.shadows[0].lv < 9); assert.equal(R.buy(q, 'ferro'), null); }, 0, C); assert.deepEqual(g.notes, [], 'gastar não precisa de tempo'); g = put(q => { q.shadows[0].lv = 9; }, 3600, { ...C, ess: 0 }); has(g, 'ess'); assert.equal(g.S.shadows[0].lv, 1);
});
test('dias falsos de missão e semana paga duas vezes', () => {
  // o truque antigo: adiantar o relógio do aparelho dez dias e receber tudo
  R.clock.off = now - Date.now(); const S = R.newSave('d'); S.stats.runs = 5; R.rollDaily(S); R.rollWeek(S); const q = copy(S); let gems = 0; for (let i = 1; i <= 10; i++) { R.clock.off = now + i * DAY - Date.now(); R.rollDaily(q); R.rollWeek(q); for (const z of q.daily.q) z.n = 1e5; for (const z of q.wk.q) z.n = 1e6; for (let k = 0; k < 3; k++) { gems += R.claimQuest(q, k); R.claimWeek(q, k); } } assert.ok(q.gems - 30 > 700);
  R.clock.off = now - Date.now(); let g = guard(S, R.cleanSave(copy(q)), 3600, { now, at: now - HOUR }); has(g, 'gems', 'data'); assert.ok(g.S.gems <= 30 + 115 + 380 + 28 * 4, 'gems ' + g.S.gems); assert.equal(g.S.daily.d, R.today()); assert.equal(g.S.wk.w, R.week()); assert.ok(g.S.daily.q.every(z => z.done), 'não recebe de novo hoje');
  // mesma semana e mesmo dia, "desmarcados" para receber outra vez
  const P = R.cleanSave(copy(S)); for (const z of P.wk.q) z.n = 1e6; for (const z of P.daily.q) z.n = 1e5; for (let k = 0; k < 3; k++) { R.claimWeek(P, k); R.claimQuest(P, k); } R.weekWin(P, 40000); const w = copy(P); for (const L of [w.wk, w.daily]) { L.bonus = 0; for (const z of L.q) z.done = 0; } w.wk.pay = 0; g = guard(P, R.cleanSave(copy(w)), 3600, { now, at: now - 60000 }); assert.ok(g.touched); assert.ok(g.S.wk.pay && g.S.wk.bonus && g.S.wk.q.every(z => z.done) && g.S.daily.bonus && g.S.daily.q.every(z => z.done)); assert.deepEqual(g.notes, []);
  R.claimWeek(w, 0); R.claimWeek(w, 1); R.claimWeek(w, 2); R.weekWin(w, 40000); g = guard(P, R.cleanSave(copy(w)), 3600, { now, at: now - 60000 }); has(g, 'gems', 'conta'); assert.ok(g.S.gems <= P.gems + 28 * 4); assert.equal(g.S.stats.weeks, 1);
  const a = R.cleanSave(copy(P)); a.stats.kills = 60; a.ach = { k1: 1 }; const b = copy(a); b.ach = {}; g = guard(a, R.cleanSave(b), 60, { now }); assert.ok(g.S.ach.k1, 'conquista paga não volta a pagar');
});
test('um abate só já pode soltar um item', () => { const g = put(q => { R.gain(q, R.makeItem('ferro')); q.stats.kills++; q.stats.time += 10; q.stats.runs++; }, 450, champ(1)); assert.deepEqual(g.notes, []); });
test('conta nova com save colado', () => { const Z = champ(6); Z.lvl = 80; const g = guard(R.newSave('n'), Z, BURST, { now, at: now - 6e5, days: 1, loose: true }); has(g, 'nivel', 'itens'); assert.ok(g.S.lvl <= 26, 'nível ' + g.S.lvl); assert.ok(g.S.inv.length <= 4); });
test('o corte é estável: o save corrigido passa inteiro na conferência seguinte', () => { for (const secs of [0, 30, 900, 86400]) { const f = q => { q.lvl = 90; q.rank = 7; q.re = 2; q.cash = 1e10; q.gems = 1e6; q.ess = 1e6; q.abyss = 200; q.castles = { sombrio: 30, infernal: 40, eter: 50 }; Object.assign(q.stats, { kills: 1e5, bosses: 5e3, time: 1e6, floors: 900, awake: 200, fuses: 1e5 }); for (let i = 0; i < 100; i++) { q.inv.push({ id: 'z' + i, k: R.pick(Object.keys(D.ITEMS)), star: i % 3, plus: i % 11, aff: [] }); q.shadows.push({ id: 'q' + i, b: R.pick(Object.keys(D.BOSSES)), lv: 30, star: i % 3 }); } for (const k in D.LOOK_REQ) for (const i in D.LOOK_REQ[k]) q.looks[k + i] = 1; for (const a of D.ACHS) q.ach[a[0]] = 1; }; const P = R.newSave('x'), g = put(f, secs), z = guard(P, g.S, secs, { now, at: now - secs * 1000 }); assert.deepEqual(z.notes, [], 'crédito ' + secs); assert.ok(g.used <= secs); } });
test('voltar para uma cópia não devolve recompensa do dia nem da semana', () => { R.clock.off = now - Date.now(); const old = champ(3), cur = champ(4); R.rollDaily(cur); R.rollWeek(cur); cur.daily.q[0].done = 1; cur.wk.pay = 1; cur.stats.weeks = 3; cur.ran = ['so-1']; const S = rewind(cur, copy(old)); assert.equal(S.rank, 3); assert.ok(S.wk.pay && S.daily.q[0].done && S.stats.weeks === 3); assert.deepEqual(S.ran, ['so-1']); });
test('textos e datas', () => { assert.equal(dayN('2027-3-3') - dayN('2027-2-28'), 3); assert.equal(noteText([]), ''); assert.match(noteText(['cash']), /tempo de jogo: cash$/); assert.ok(WEEK_MIN > 0); R.clock.off = 0; });
test('almas pendentes viram sombra ou recompensa sem tempo novo', () => {
  const S = champ(4); S.souls = ['golem', 'golem', 'espectro', 'arquiteto', 'primeiro'].filter(b => D.BOSSES[b]?.aura).map(b => ({ b, n: 3 })); while (S.souls.length < 5) S.souls.push({ b: 'golem', n: 2 }); const n = S.souls.length;
  for (const secs of [0, 5, 3600]) for (const mode of ['chamar', 'absorver', 'misto']) { let i = 0; const g = put(q => { for (const { b } of q.souls) if (mode === 'chamar' || mode === 'misto' && i++ % 2) R.awaken(q, b); else R.absorb(q, b); q.souls = []; }, secs, S); assert.deepEqual(g.notes, [], mode + ' ' + secs); assert.equal(g.touched, false); assert.equal(g.used, 0); assert.equal(g.S.shadows.length + (mode === 'absorver' ? n : 0) >= S.shadows.length, true); }
  // uma por save, como no jogo; e soltar a sombra logo depois
  let p = R.cleanSave(copy(S)); for (let k = 0; k < n; k++) { const q = copy(p), { b } = q.souls.shift(); k % 2 ? R.absorb(q, b) : R.awaken(q, b); const g = guard(p, R.cleanSave(q), 0, { now, at: now }); assert.deepEqual(g.notes, []); p = g.S; } const w = put(q => { const { b } = q.souls.shift(); R.releaseShadow(q, R.awaken(q, b).id); }, 0, S); assert.deepEqual(w.notes, []);
  // a mesma alma não paga as duas coisas, nem fica na fila depois de paga
  has(put(q => { const { b } = q.souls.shift(); R.awaken(q, b); R.absorb(q, b); q.gems += 5; }, 0, S), 'gems'); const d = put(q => { for (const { b } of q.souls) R.awaken(q, b); }, 0, S); has(d, 'sombras'); assert.equal(d.S.shadows.length, S.shadows.length); assert.equal(d.S.souls.length, n);
});
test('almas novas contam no teto de bosses por tempo', () => {
  const S = champ(4), five = q => { q.souls = Array.from({ length: 5 }, () => ({ b: 'golem', n: 3 })); }; let g = put(five, 0, S); has(g, 'sombras'); assert.equal(g.S.souls.length, 0); g = put(q => { five(q); q.stats.bosses += 5; }, 30, S); has(g, 'sombras', 'conta'); assert.equal(g.S.souls.length, 2);
  g = put(q => { five(q); q.stats.bosses += 5; }, 120, S); assert.deepEqual(g.notes, []); assert.ok(g.used >= 74, 'gastou ' + g.used); // sombras e almas dividem o mesmo teto
  g = put(q => { five(q); for (let i = 0; i < 5; i++) R.awaken(q, 'golem'); q.stats.bosses += 10; }, 80, S); has(g, 'sombras'); assert.equal(g.S.souls.length + g.S.shadows.length - S.shadows.length, 5); g = put(q => { q.souls = [{ b: 'arquiteto', n: 3 }]; q.stats.bosses++; }, 3600, champ(0)); has(g, 'sombras'); assert.equal(g.S.souls.length, 0);
  // a fila cheia e esvaziada a cada save não rende mais que o teto de bosses: 40 voltas em 10 min
  let p = R.cleanSave(copy(S)), cred = BURST; for (let i = 0; i < 40; i++) { cred += 15; const q = copy(p); for (const { b } of q.souls) R.absorb(q, b); five(q); q.stats.bosses += 5; const z = guard(p, R.cleanSave(q), cred, { now, at: now - 15000 }); cred -= z.used; p = z.S; } const gems = p.gems - S.gems, max = LIM.bosses * (10 + BURST / 60) * R.absorbGain('arcanjoz').gems; assert.ok(gems <= max, `gems ${gems} de ${max}`);
});
test('arma viva: comer o que é seu passa inteiro; comida inventada é cortada', () => {
  const top = Object.values(D.ITEMS).filter(z => z.t === 'w' && !z.live && D.SHOP_W.includes(z.k) && z.r <= 7).sort((a, b) => b.atk - a.atk)[0].k, S = champ(7), live = R.makeItem('insone', 1), food = { ...R.makeItem(top, 2, 1), plus: 6 }; S.inv.push(live, food, R.makeItem('insone', 1));
  let g = put(q => { R.devour(q, live.id, food.id); }, 5, S); assert.deepEqual(g.notes, []); assert.deepEqual(R.item(g.S, live.id).f, [top, 1]); assert.equal(R.item(g.S, live.id).plus, 6);
  g = put(q => { R.devour(q, live.id, food.id); R.devour(q, live.id, q.inv.find(i => i.k === 'insone' && i.id !== live.id).id); }, 5, S); assert.deepEqual(g.notes, []); assert.equal(R.item(g.S, live.id).tw, 1);
  g = put(q => { q.cash = 1e8; R.buy(q, top); }, 5, S); // compra e come no mesmo envio
  const rich = copy(S); rich.cash = 1e8; g = put(q => { assert.equal(R.buy(q, top), null); assert.ok(R.devour(q, live.id, q.inv.at(-1).id)); }, 5, rich); assert.deepEqual(g.notes, []); assert.deepEqual(R.item(g.S, live.id).f, [top, 0]);
  const pw = s => R.itemPow(R.item(s, live.id) || { k: 'faca', star: 0, plus: 0 });
  const poor = R.newSave('p'); poor.inv.push(R.makeItem('insone', 1)); const id = poor.inv.at(-1).id; g = put(q => { const i = R.item(q, id); i.f = [D.SHOP_W.at(-1), 2]; i.n = 1; i.plus = 10; }, 60, poor); assert.ok(g.notes.length, 'comida inventada'); assert.ok(!R.item(g.S, id)?.f || D.ITEMS[R.item(g.S, id).f[0]].r < 3);
  g = put(q => { R.item(q, live.id).tw = 5; }, 60, S); assert.ok(g.notes.length, 'gêmeas inventadas'); assert.ok((R.item(g.S, live.id)?.tw || 0) < 5); assert.ok(pw(g.S) >= 0);
});

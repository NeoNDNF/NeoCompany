// Conferência do progresso: quem joga de verdade nunca é cortado; valores inventados são.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { guard, rewind, coSum, progress, dayN, noteText, WEEK_MIN, CREDIT_MAX, BURST, LIM } from '../public/js/guard.js';
import { play, autoSpend } from './balance.js';

// O motor sorteia inimigos de um tier que não existe depois do andar 55 do Abismo.
for (let i = 9; i < 40; i++) D.PORTAL_MOBS[i] ||= D.PORTAL_MOBS[8];

const T0 = Date.UTC(2027, 2, 3, 15), HOUR = 36e5, DAY = 864e5, copy = o => JSON.parse(JSON.stringify(o));
// Um jogador com o próprio relógio e a conta dele no servidor.
class Player {
  constructor(S = R.newSave('h'), o = {}) { this.S = S; this.t = T0; this.auto = o.auto ?? true; this.skill = o.skill ?? 1; this.pot = o.pot ?? 0; this.db = { save: copy(S), at: T0, cred: o.cred ?? BURST }; this.peak = 0; this.low = Infinity; this.n = 0; this.co = []; this.pass(0); this.db.save = copy(R.cleanSave(S)); }
  pass(s) { this.t += s * 1000; R.clock.off = this.t - Date.now(); if (this.S) { R.rollDaily(this.S); R.rollWeek(this.S); } }
  send() {
    const now = this.t, prev = R.cleanSave(this.db.save), next = R.cleanSave(copy(this.S)), cred = Math.min(CREDIT_MAX, this.db.cred + (now - this.db.at) / 1000), g = guard(prev, next, cred, { now, at: this.db.at, co: this.co.length ? coSum(this.co) : undefined });
    assert.deepEqual(g.notes, [], `cortou jogo honesto (${g.notes}) nível ${prev.lvl}->${next.lvl} rank ${prev.rank}->${next.rank} em ${((now - this.db.at) / 1000).toFixed(0)}s, saldo ${cred.toFixed(0)}s, cash ${prev.cash}->${next.cash}, última ${this.last}`); assert.equal(g.touched, false);
    const real = (now - this.db.at) / 1000; this.used = (this.used || 0) + g.used; this.real = (this.real || 0) + real; if (real > 30) this.peak = Math.max(this.peak, g.used / real); this.db = { save: copy(next), at: now, cred: cred - g.used }; this.low = Math.min(this.low, this.db.cred); this.n++; this.co = [];
  }
  save() { if (this.auto) this.send(); }
  // mesma conta de play.js: saque, contadores, missões e recordes
  bank(res, o, co) {
    const s = this.S, L = res.p.loot, won = res.won, secs = res.t, sum = Object.values(L.kills).reduce((a, b) => a + b, 0); this.last = JSON.stringify(o) + (won ? ' venceu' : ' perdeu');
    s.cash += Math.round(L.cash * R.potion(s, 'cash')); s.ess += Math.round(L.ess); R.addExp(s, L.exp * R.potion(s, 'exp')); for (const i of L.items) if (s.inv.length < 200) R.gain(s, i); else s.cash += R.sellPrice(i);
    for (const k in L.kills) s.codex[k] = (s.codex[k] || 0) + L.kills[k]; delete s.codex.examinador; s.stats.kills += sum; s.stats.bosses += L.bosses.length + (won && o.mode === 'exam' ? 1 : 0); s.stats.perfect += L.perfect; s.stats.floors += o.mode === 'castle' ? L.floors : 0; s.stats.revives += L.revives; s.stats.runs++; s.stats.time += Math.round(secs); if (co && won) s.stats.coop++;
    for (const [k, n] of [['kill', sum], ['skill', L.skills], ['perfect', L.perfect], ['floor', o.mode === 'castle' ? L.floors : 0], ['portal', won && o.mode === 'portal' ? 1 : 0], ['coop', won && co ? 1 : 0], ['boss', L.bosses.length]]) if (n) R.track(s, k, n);
    if (o.mode === 'portal' && won) { const p = s.portals[o.tier] ||= { c: 0, n: 0, best: 0 }; o.night ? p.n++ : p.c++; p.best = Math.round(secs); }
    if (o.mode === 'castle') { const f = won ? D.CASTLES[o.castle].floors : Math.max(0, res.r.floor - 1); if (f > (s.castles[o.castle] || 0) && L.floors) s.castles[o.castle] = f; } if (o.mode === 'abyss') s.abyss = Math.max(s.abyss, res.r.floor - 1);
    if (o.mode === 'exam' && won) s.rank++; R.usePotions(s, L.pots);
    const B = L.bosses.filter(b => D.BOSSES[b].aura), live = B.splice(-5); for (const b of B) R.absorb(s, b); s.souls = live.map(b => ({ b, n: 3 })); this.save(); // como em play.js: até 5 almas esperam, uma chamada por save
    while (s.souls.length) { this.pass(1); const { b } = s.souls[0]; if (Math.random() < 0.7 && s.shadows.length < 200) R.awaken(s, b); else R.absorb(s, b); s.souls.shift(); this.save(); }
  }
  run(o) { if (o.mode === 'portal' && !o.tier && !o.night && !o.mod) o = { ...o, ease: [0.45, 0.65, 0.85][this.S.portals[0]?.c || 0] || 1 }; const res = play(this.S, o, this.skill, 900); this.pass(res.t + 5); this.bank(res, o, o.n > 1); return res; }
  claim() { const s = this.S; for (let i = 0; i < 3; i++) { R.claimQuest(s, i); R.claimWeek(s, i); } for (const a of D.ACHS) R.claimAch(s, a[0]); }
  town() { // loja, forja, poções, visuais e missões
    const s = this.S; this.claim(); if (this.pot) for (const k of ['exp', 'cash', 'forca']) if (!s.pots[k]) { if (R.buyPotion(s, k, 3)) R.buyPotion(s, k, 2); }
    autoSpend(s); for (let i = 0; i < 9; i++) { const g = s.inv.find(z => R.equipped(s, z.id) && z.plus < 10); if (!g || !R.enhance(s, g.id)) break; } if (Math.random() < 0.1) R.respec(s); autoSpend(s); this.pass(8); this.save();
  }
  exam() { if (!R.canRank(this.S)) return false; const o = { mode: 'exam', tier: this.S.rank + 0.6 }, res = this.run(o); return res.won; }
}
const modes = s => { const L = [{ mode: 'portal', tier: s.rank }, { mode: 'portal', tier: s.rank, night: 1 }, { mode: 'portal', tier: s.rank, mod: ['elite', 'enxame', 'colossal', 'furioso'][s.stats.runs % 4] }]; if (s.rank) L.push({ mode: 'abyss', floor: 1 }); for (const k in D.CASTLES) if (D.CASTLES[k].rank <= s.rank && D.CASTLES[k].rank >= s.rank - 2) L.push({ mode: 'castle', castle: k, floor: 1 }); return L; };
function climb(p, end, cap = 400) { for (let n = 0; n < cap && !end(p.S); n++) { const L = modes(p.S); p.run(L[n % 7 < 4 ? 1 : n % L.length]); p.town(); if (p.exam()) p.town(); } }
const info = (n, p) => console.log(`${n}: nível ${p.S.lvl} rank ${D.RANKS[p.S.rank]} renasceu ${p.S.re} em ${((p.t - T0) / HOUR).toFixed(1)} h, ${p.n} envios, gastou ${(p.used / p.real * 100).toFixed(0)}% do tempo real, pico ${(p.peak * 100).toFixed(0)}% num envio, menor saldo ${p.low.toFixed(0)} s`);

test('honesto do rank E ao N, envio a cada passo', () => { for (const o of [{ skill: 0.7 }, { skill: 1, pot: 1 }]) { const p = new Player(undefined, o); climb(p, s => s.rank === 8); assert.equal(p.S.rank, 8); info(o.pot ? 'com poção' : 'sem poção', p); assert.ok(p.used < p.real * 0.6, 'folga'); } });
test('conta nova: as primeiras partidas, mais fáceis, cabem no saldo inicial', () => { for (let i = 0; i < 6; i++) { const p = new Player(undefined, { pot: i % 2 }); p.S.gems = p.db.save.gems = i % 2 ? 500 : 30; for (let n = 0; n < 8; n++) { p.run({ mode: 'portal', tier: 0 }); p.town(); p.exam(); } if (i < 2) info('conta nova', p); } });
test('horas sem internet e um envio só no fim', () => { for (let i = 0; i < 2; i++) { const p = new Player(undefined, { auto: false, pot: i }); climb(p, s => s.lvl >= 130 && s.rank === 8); p.send(); info('envio único', p); } });
// O caçador mais forte que cabe no rank: tudo prismático +10 de um rank acima, equipe cheia.
function champ(r, re = 0) {
  const S = R.newSave('c'), g = Math.min(8, r + 1), best = t => Object.values(D.ITEMS).filter(i => i.t === t && i.r <= g).sort((a, b) => (b.atk || b.def) - (a.atk || a.def))[0].k; S.rank = r; S.re = re; S.lvl = Math.min(125, (D.RANK_LVL[r + 1] || 130) - 1); S.attr = { str: S.lvl * 2, vit: S.lvl / 2 | 0, def: 0, agi: S.lvl / 2 | 0, dom: 0 };
  S.inv = [{ id: 'w', k: best('w'), star: 2, plus: 10, aff: [['atk', 10], ['crit', 7], ['cash', 15]] }, { id: 'a', k: best('a'), star: 2, plus: 10, aff: [['atk', 10], ['hp', 11], ['cash', 15]] }, { id: 'r', k: r > 6 ? 'polen' : r > 1 ? 'moeda' : 'dente', star: 0, plus: 10, aff: [['cash', 15]] }]; S.eq = { w: 'w', a: 'a', s: null, r: 'r' };
  const bs = Object.keys(D.BOSSES).filter(b => D.BOSSES[b].aura && D.BOSSES[b].t <= r).sort((a, b) => (D.BOSSES[b].aura[0] === 'exp') - (D.BOSSES[a].aura[0] === 'exp') || D.BOSSES[b].t - D.BOSSES[a].t).slice(0, 6); S.shadows = bs.map((b, i) => ({ id: 's' + i, b, lv: R.shadowMax(S), star: 2 })); S.team = S.shadows.slice(0, D.TEAM_SLOTS[r]).map(s => s.id);
  S.gems = 5000; S.stats.bosses = 50; S.stats.awake = 40; return R.cleanSave(S);
}
test('caçador forte ao extremo farmando com poção 3x', () => { for (const [r, re] of [[0, 0], [1, 1], [3, 3], [5, 0], [7, 10], [8, 10]]) { const p = new Player(champ(r, re), { pot: 1 }); for (const o of [...modes(p.S), { mode: 'portal', tier: r, mod: 'elite' }]) { for (const k of ['exp', 'cash', 'forca']) R.buyPotion(p.S, k, 3); p.run(o); p.claim(); p.save(); } info('forte ' + D.RANKS[r], p); } });
test('renascer três vezes sem perder nem ganhar nada por engano', () => {
  const S = champ(8); S.lvl = 129; S.cash = 3e6; const p = new Player(S, { pot: 1 }); for (let i = 0; i < 3; i++) { climb(p, s => R.canRe(s)); assert.ok(R.canRe(p.S)); const inv = p.S.inv.length, e = progress(p.S); assert.ok(R.reborn(p.S)); assert.equal(progress(p.S), e, 'renascer não muda a EXP somada'); p.claim(); p.send(); assert.equal(p.S.re, i + 1); assert.ok(p.S.inv.length >= inv); p.town(); }
  info('renascer', p); p.auto = false; climb(p, s => R.canRe(s)); R.reborn(p.S); p.claim(); climb(p, s => s.rank === 2); p.send(); // a vida inteira num envio só
});
test('castelo com poção 3x e mochila cheia de compras, fusões e vendas', () => {
  const p = new Player(undefined, { pot: 1 }); climb(p, s => s.rank === 1); const l = p.S.lvl; for (let i = 0; i < 4; i++) { p.S.pots.exp = [3, 99]; p.db.save.pots.exp = [3, 99]; p.run({ mode: 'castle', castle: 'sombrio', floor: 1 }); p.town(); } console.log(`castelo com poção: +${p.S.lvl - l} níveis`);
  const s = p.S; for (let q = 0; q < 6; q++) { for (let i = 0; i < 60; i++) { const k = R.pick([...D.SHOP_W, ...D.SHOP_A].filter(k => D.ITEMS[k].r <= s.rank)); R.buy(s, k); const g = R.fuseGroups(s, 'gear')[0]; if (g?.length > 2) R.fuse(s, 'gear', g[0].k + '|' + g[0].star); const e = R.pick(s.inv); R.enhance(s, e.id); if (i % 4 === 0) R.sell(s, R.pick(s.inv).id); } p.pass(120); if (q % 2) p.send(); p.run({ mode: 'portal', tier: s.rank }); }
});
test('co-op: carregado por amigos fortes, o saque confirmado pelo servidor vale inteiro', () => {
  const S = R.newSave('fraco'); S.lvl = 9; S.rank = 1; const p = new Player(R.cleanSave(S)), strong = champ(8, 5), ps = play(strong, { mode: 'abyss', floor: 1, n: 4 }, 1, 900); p.pass(ps.t + 5); const L = ps.p.loot;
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
test('conta nova com save colado', () => { const N = champ(6); N.lvl = 80; const g = guard(R.newSave('n'), N, BURST, { now, at: now - 6e5, days: 1, loose: true }); has(g, 'nivel', 'itens'); assert.ok(g.S.lvl <= 20, 'nível ' + g.S.lvl); assert.ok(g.S.inv.length <= 4); });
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

// Um caçador de mentira para os testes: joga com o motor de verdade, gasta como um jogador e manda o save para a conferência do servidor.
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { guard, coSum, CREDIT_MAX, BURST } from '../public/js/guard.js';
import { play, autoSpend } from './balance.js';

export const T0 = Date.UTC(2027, 2, 3, 15), HOUR = 36e5, DAY = 864e5, copy = o => JSON.parse(JSON.stringify(o));
// Um jogador com o próprio relógio e a conta dele no servidor.
export class Player {
  constructor(S = R.newSave('h'), o = {}) { this.S = S; this.t = T0; this.auto = o.auto ?? true; this.skill = o.skill ?? 1; this.pot = o.pot ?? 0; this.lives = o.lives ?? 1; this.db = { save: copy(S), at: T0, cred: o.cred ?? BURST }; this.peak = 0; this.low = Infinity; this.n = 0; this.co = []; this.pass(0); this.db.save = copy(R.cleanSave(S)); }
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
    const pt = k => R.potKinds(o.mode).includes(k) ? R.potion(s, k) : 1; s.cash += Math.round(L.cash * pt('cash')); s.ess += Math.round(L.ess); R.addExp(s, L.exp * pt('exp')); for (const i of L.items) if (s.inv.length < 200) R.gain(s, i); else s.cash += R.sellPrice(i);
    for (const k in L.kills) s.codex[k] = (s.codex[k] || 0) + L.kills[k]; delete s.codex.examinador; s.stats.kills += sum; s.stats.bosses += L.bosses.length + (won && (o.mode === 'exam' || o.mode === 'lord') ? 1 : 0); s.stats.perfect += L.perfect; s.stats.floors += o.mode === 'castle' ? L.floors : 0; s.stats.revives += L.revives; s.stats.runs++; s.stats.time += Math.round(secs); if (co && won) s.stats.coop++;
    for (const [k, n] of [['kill', sum], ['skill', L.skills], ['perfect', L.perfect], ['floor', o.mode === 'castle' ? L.floors : 0], ['portal', won && ['portal', 'fuse'].includes(o.mode) ? 1 : 0], ['coop', won && co ? 1 : 0], ['boss', L.bosses.length]]) if (n) R.track(s, k, n);
    if (o.mode === 'portal' && won) { const p = s.portals[o.tier] ||= { c: 0, n: 0, best: 0 }; o.night ? (p.n++, s.stats.night++) : p.c++; p.best = Math.round(secs); }
    if (o.mode === 'castle') { const f = won ? D.CASTLES[o.castle].floors : Math.max(0, res.r.floor - 1); if (f > (s.castles[o.castle] || 0) && L.floors) s.castles[o.castle] = f; } if (o.mode === 'abyss') s.abyss = Math.max(s.abyss, res.r.floor - 1);
    if (o.mode === 'exam' && won) s.rank++; if (o.mode === 'lord' && won) R.lordWin(s, o.boss); if (o.mode === 'fuse' && won) R.fuseWin(s); if (o.mode === 'queda') R.fall(s); R.usePotions(s, L.pots, o.mode);
    const B = L.bosses.filter(b => D.BOSSES[b].aura), live = B.splice(-5); for (const b of B) R.absorb(s, b); s.souls = live.map(b => ({ b, n: 3 })); this.save(); // como em play.js: até 5 almas esperam, uma chamada por save
    while (s.souls.length) { this.pass(1); const { b } = s.souls[0]; if (Math.random() < 0.7 && s.shadows.length < 200) R.awaken(s, b); else R.absorb(s, b); s.souls.shift(); this.save(); }
  }
  run(o) { if (o.mode === 'portal' && !o.tier && !o.night && !o.mod) o = { ...o, ease: [0.45, 0.65, 0.85][this.S.portals[0]?.c || 0] || 1 }; const res = play(this.S, o, this.skill, 900); this.pass(res.t + 5); this.bank(res, o, o.n > 1); return res; }
  claim() { const s = this.S; for (let i = 0; i < 3; i++) { R.claimQuest(s, i); R.claimWeek(s, i); } for (const a of D.ACHS) R.claimAch(s, a[0]); }
  town() { // loja, forja, poções, visuais e missões
    const s = this.S; this.claim(); if (this.pot) for (const k of ['exp', 'cash', 'forca']) if (!s.pots[k]?.on) { if (!s.pots[k]?.u[1] && R.buyPotion(s, k, 3)) R.buyPotion(s, k, 2); R.usePot(s, k, 2); }
    autoSpend(s); for (let i = 0; i < 9; i++) { const g = s.inv.find(z => R.equipped(s, z.id) && z.plus < 10); if (!g || !R.enhance(s, g.id)) break; } if (Math.random() < 0.1) R.respec(s); autoSpend(s); this.pass(8); this.save();
  }
  // o próximo grande passo, se já der: prova, senhor, Guardião, trono, travessia ou Renascer (este só até a vida `lives`)
  exam() {
    const s = this.S, z = R.nextStep(s); if (!z?.ok) return false;
    if (z.k === 'cross') { assert.ok(R.cross(s)); this.pass(5); this.save(); return true; }
    if (z.k === 'fuse') { assert.ok(R.fuseUp(s)); this.save(); return true; } if (z.k === 'coroa') { assert.ok(R.coronate(s)); this.pass(60); this.save(); return true; } if (z.k === 'queda') { this.run({ mode: 'queda' }); return true; }
    if (z.k === 're') { if (s.re + 1 >= this.lives) return false; assert.ok(R.reborn(s)); this.pass(20); this.save(); this.claim(); this.save(); return true; }
    return this.run(z.k === 'exam' ? { mode: 'exam', tier: s.rank + 0.6 } : { mode: 'lord', boss: z.b || 'guardiao' }).won;
  }
}
export const modes = s => { if (s.rank >= D.ULT) return D.MIS[s.rank].map((_, mi) => ({ mode: 'portal', tier: s.rank, mi })); if (s.rank >= D.RUI) return [{ mode: 'portal', tier: s.rank }, { mode: 'portal', tier: s.rank, kind: ['caca', 'fuga', 'exped'][s.stats.runs % 3] }]; if (s.re > 2) return [{ mode: 'fuse', tier: s.rank }]; const L = [{ mode: 'portal', tier: s.rank }, { mode: 'portal', tier: s.rank, night: 1 }, { mode: 'portal', tier: s.rank, mod: ['elite', 'enxame', 'colossal', 'furioso'][s.stats.runs % 4] }]; if (s.rank) L.push({ mode: 'abyss', floor: 1 }, { mode: 'portal', tier: s.rank, kind: ['exped', 'caca', 'fuga'][s.stats.runs % 3] }); for (const k in D.CASTLES) if (D.CASTLES[k].rank <= s.rank && D.CASTLES[k].rank >= s.rank - 2) L.push({ mode: 'castle', castle: k, floor: 1 }); return L; };
export function climb(p, end, cap = 400) { for (let n = 0; n < cap && !end(p.S); n++) { const L = modes(p.S); p.run(L[n % 7 < 4 ? 1 : n % L.length]); p.town(); if (p.exam()) p.town(); } }
export const info = (n, p) => console.log(`${n}: nível ${p.S.lvl} rank ${D.RANKS[p.S.rank]} renasceu ${p.S.re} em ${((p.t - T0) / HOUR).toFixed(1)} h, ${p.n} envios, gastou ${(p.used / p.real * 100).toFixed(0)}% do tempo real, pico ${(p.peak * 100).toFixed(0)}% num envio, menor saldo ${p.low.toFixed(0)} s`);

// O caçador mais forte que cabe no rank: tudo prismático +10 de um rank acima, equipe cheia.
export function champ(r, re = 0) {
  const S = R.newSave('c'), g = r > 8 ? r : Math.min(8, r + 1), best = t => Object.values(D.ITEMS).filter(i => i.t === t && i.r <= g && !i.live).sort((a, b) => (b.atk || b.def) - (a.atk || a.def))[0].k; S.rank = r; S.re = re; S.lvl = Math.min(r > 18 ? 399 : r > 13 ? 249 : r > 8 ? 199 : 125, (D.RANK_LVL[r + 1] || 400) - 1); S.attr = { str: S.lvl * 2, vit: S.lvl / 2 | 0, def: 0, agi: S.lvl / 2 | 0, dom: 0 };
  S.inv = [{ id: 'w', k: best('w'), star: 2, plus: 10, ...(r > 8 ? { aw: R.awMax(S) } : {}), aff: [['atk', 10], ['crit', 7], ['cash', 15]] }, { id: 'a', k: best('a'), star: 2, plus: 10, aff: [['atk', 10], ['hp', 11], ['cash', 15]] }, { id: 'r', k: r > 9 ? 'dado' : r > 6 ? 'polen' : r > 1 ? 'moeda' : 'dente', star: 0, plus: 10, aff: [['cash', 15]] }]; S.eq = { w: 'w', a: 'a', s: null, r: 'r' };
  const bs = Object.keys(D.BOSSES).filter(b => D.BOSSES[b].aura && !D.BOSSES[b].own && D.BOSSES[b].t <= r + (r > 8 ? 0.5 : 0)).sort((a, b) => (D.BOSSES[b].aura[0] === 'exp') - (D.BOSSES[a].aura[0] === 'exp') || D.BOSSES[b].t - D.BOSSES[a].t).slice(0, 6); S.shadows = bs.map((b, i) => ({ id: 's' + i, b, lv: R.shadowMax(S), star: 2 })); if (re > 1) S.shadows.unshift({ id: 'g', b: 'guardiao', lv: R.shadowMax(S), star: 0 }); for (let q = D.OUT; q < r; q++) S.portals[q] = { c: D.CONQ, n: 0, best: 60 }; if (r > 18) S.crown = 'lamina'; if (r > 13 && re < 3) Object.assign(S.flags, { trono: 1, coroa: 1, queda: 1 }); S.team = S.shadows.slice(0, R.slotsOf(S)).map(s => s.id);
  S.gems = 5000; S.stats.bosses = 50; S.stats.awake = 40; return R.cleanSave(S);
}

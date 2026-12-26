// Joga o jogo inteiro sozinho e mostra o ritmo da progressão.  node tools/balance.js [habilidade 0-1] [semente]
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { createRun, makePlayer, step, chooseBoon } from '../public/js/engine.js';
import { drive } from '../public/js/bot.js';

export function play(S, o, skill = 0.7, max = 600) {
  const n = o.n || 1, ps = [];
  for (let i = 0; i < n; i++) { const st = R.derive(S); st.atk *= R.potion(S, 'forca'); const p = makePlayer(i, 'b' + i, S.look, st, i); p.kCash = 1; p.kExp = 1; if (o.night) p.owe = R.nightOwe(S, o.tier); if (o.mode === 'castle') p.cas = S.castles[o.castle] || 0; ps.push(p); }
  const r = createRun({ ...o, players: ps, co: n > 1 }); let t = 0;
  while (r.state !== 'won' && r.state !== 'lost' && t < max) {
    for (const p of ps) if (!p.down) drive(r, p, 1 / 30, skill);
    step(r, 1 / 30); r.ev.length = 0; t += 1 / 30;
    if (r.state === 'bless') for (const p of ps) if (r.offers[p.id]) { const of = r.offers[p.id]; let b = 0; of.forEach((k, i) => { if (D.BOONS[k].r > D.BOONS[of[b]].r) b = i; }); chooseBoon(r, p.id, b); }
  }
  return { r, p: ps[0], t, won: r.state === 'won' };
}
export function bank(S, res) { const L = res.p.loot; S.cash += Math.round(L.cash); S.ess += Math.round(L.ess); R.addExp(S, L.exp); S.inv.push(...L.items); for (const b of L.bosses) if (D.BOSSES[b].aura) { if (Math.random() < 0.75 && S.shadows.filter(s => s.b === b).length < 3) R.awaken(S, b); else R.absorb(S, b); } }
export function autoSpend(S) {
  while (S.pts > 0) { for (const [k, w] of [['str', 2], ['vit', 2], ['def', 1], ['agi', 1], ['dom', 1]]) for (let i = 0; i < w && S.pts > 0; i++) { S.attr[k]++; S.pts--; } }
  while (S.sp > 0) { const k = S.slots.filter(Boolean).sort((a, b) => S.skills[a] - S.skills[b])[0]; if (!k || !R.upSkill(S, k)) break; }
  const best = t => S.inv.filter(i => D.ITEMS[i.k].t === t).sort((a, b) => R.itemPow(b) - R.itemPow(a))[0];
  const wear = () => { for (const t of ['w', 'a', 'r']) { const b = best(t); if (b && S.eq[t] !== b.id) R.equip(S, b.id); } }; wear();
  for (const g of R.fuseGroups(S, 'gear')) if (g.length >= 3) R.fuse(S, 'gear', g[0].k + '|' + g[0].star);
  for (const g of R.fuseGroups(S, 'shadow')) if (g.length >= 3) R.fuse(S, 'shadow', g[0].b + '|' + g[0].star); wear();
  for (const [t, L] of [['w', D.SHOP_W], ['a', D.SHOP_A]]) for (const k of [...L].reverse()) { const it = D.ITEMS[k]; if (it.r <= S.rank && (it.atk || it.def) > R.itemPow(best(t)) * 1.12) { if (S.cash >= it.price) { R.buy(S, k); wear(); } break; } }
  for (let g = 0; g < 9; g++) for (const t of ['w', 'a']) { const i = R.item(S, S.eq[t]); if (i.plus < 6 && R.enhanceCost(i).cash < S.cash * 0.3) R.enhance(S, i.id); }
  for (const i of [...S.inv]) if (!R.equipped(S, i.id) && best(D.ITEMS[i.k].t) && R.itemPow(i) < R.itemPow(best(D.ITEMS[i.k].t)) && S.inv.filter(z => z.k === i.k).length < 2) R.sell(S, i.id);
  S.team = [...S.shadows].sort((a, b) => R.shadowStats(S, b).atk - R.shadowStats(S, a).atk).slice(0, D.TEAM_SLOTS[S.rank]).map(s => s.id);
  for (let g = 0; g < 20; g++) for (const id of S.team) { const s = S.shadows.find(z => z.id === id); if (R.shadowCost(s) < S.ess * 0.5) R.levelShadow(S, id); }
}
// Uma vida inteira do bot: do rank em que está até `end`, passando pelas provas e pelos senhores das regiões.
export function live(S, skill, end, log = () => {}) {
  let total = 0;
  while (S.rank <= end) {
    const tier = S.rank, last = tier === end, pw0 = R.derive(S).power, l0 = S.lvl; let runs = 0, wins = 0, time = 0, lost = [];
    while (runs < 90) {
      const res = play(S, { mode: 'portal', tier }, skill); runs++; time += res.t; if (res.won) { wins++; const p = S.portals[tier] ||= { c: 0, n: 0, best: 0 }; p.c++; } else lost.push(res.r.wave); bank(S, res); autoSpend(S);
      const z = R.nextStep(S); if (!z?.ok) continue; if (last && !z.b) break; if (R.cross(S)) break;
      const ex = play(S, z.b ? { mode: 'lord', boss: z.b } : { mode: 'exam', tier: tier + 0.6 }, skill); time += ex.t; if (!ex.won) { lost.push('prova'); continue; }
      if (z.k === 'throne') { R.crown(S); R.learn(S); break; } S.rank++; R.learn(S); if (S.rank > D.OUT) R.equipBestSkills(S); break;
    }
    total += time; const d = R.derive(S);
    log(`${D.rankName(tier).padEnd(11)} lvl ${l0}->${S.lvl}  partidas ${runs}  vitórias ${wins}  média ${(time / runs / 60).toFixed(1)}min  total ${(time / 60).toFixed(0)}min  poder ${pw0}->${d.power}  atk ${Math.round(d.atk)} def ${d.def} hp ${d.hp}  cash ${R.fmt(S.cash)}  ess ${R.fmt(S.ess)}  perdeu em ${lost.join(',') || '-'}`);
    if (runs >= 90) { log('PAROU'); break; } if (last) break;
  }
  return total / 3600;
}
if (process.argv[1]?.endsWith('balance.js')) {
  const skill = +(process.argv[2] || 0.7), lives = +(process.argv[3] || 1), S = R.newSave('bot');
  for (let v = 1; v <= lives; v++) {
    const h = live(S, skill, v === 3 ? D.LAST : D.TOP, console.log); console.log(`vida ${v}: ${h.toFixed(1)} h`); if (S.lvl < (D.RE_LVL[v - 1] ?? D.MAX_LVL)) break;
    if (v === 2) { const g = play(S, { mode: 'lord', boss: 'guardiao' }, skill); console.log('Guardião:', g.won ? 'venceu' : 'perdeu', g.t.toFixed(0) + 's'); S.flags.limiar = 1; } if (v < lives) R.reborn(S);
  }
}

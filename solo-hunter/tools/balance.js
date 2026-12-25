// Joga o jogo inteiro sozinho e mostra o ritmo da progressão.  node tools/balance.js [habilidade 0-1] [semente]
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { createRun, makePlayer, step, chooseBoon } from '../public/js/engine.js';
import { drive } from '../public/js/bot.js';

export function play(S, o, skill = 0.7, max = 600) {
  const n = o.n || 1, ps = [];
  for (let i = 0; i < n; i++) { const st = R.derive(S); st.atk *= R.potion(S, 'forca'); const p = makePlayer(i, 'b' + i, S.look, st, i); p.kCash = 1; p.kExp = 1; ps.push(p); }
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
  const best = t => S.inv.filter(i => D.ITEMS[i.k].t === t && !R.sealed(S, i)).sort((a, b) => R.itemPow(b) - R.itemPow(a))[0];
  const wear = () => { for (const t of ['w', 'a', 'r']) { const b = best(t); if (b && S.eq[t] !== b.id) R.equip(S, b.id); } }; wear();
  for (const g of R.fuseGroups(S, 'gear')) if (g.length >= 3) R.fuse(S, 'gear', g[0].k + '|' + g[0].star);
  for (const g of R.fuseGroups(S, 'shadow')) if (g.length >= 3) R.fuse(S, 'shadow', g[0].b + '|' + g[0].star); wear();
  for (const [t, L] of [['w', D.SHOP_W], ['a', D.SHOP_A]]) for (const k of [...L].reverse()) { const it = D.ITEMS[k]; if (it.r <= S.rank && (it.atk || it.def) > R.itemPow(best(t)) * 1.12) { if (S.cash >= it.price) { R.buy(S, k); wear(); } break; } }
  for (let g = 0; g < 9; g++) for (const t of ['w', 'a']) { const i = R.item(S, S.eq[t]); if (i.plus < 6 && R.enhanceCost(i).cash < S.cash * 0.3) R.enhance(S, i.id); }
  for (const i of [...S.inv]) if (!R.equipped(S, i.id) && !R.sealed(S, i) && best(D.ITEMS[i.k].t) && R.itemPow(i) < R.itemPow(best(D.ITEMS[i.k].t)) && S.inv.filter(z => z.k === i.k).length < 2) R.sell(S, i.id);
  S.team = S.shadows.filter(z => !R.sealedZ(S, z)).sort((a, b) => R.shadowStats(S, b).atk - R.shadowStats(S, a).atk).slice(0, D.TEAM_SLOTS[S.rank]).map(s => s.id);
  for (let g = 0; g < 20; g++) for (const id of S.team) { const s = S.shadows.find(z => z.id === id); if (R.shadowCost(s) < S.ess * 0.5) R.levelShadow(S, id); }
}
if (process.argv[1]?.endsWith('balance.js')) {
  const skill = +(process.argv[2] || 0.7), S = R.newSave('bot'); let total = 0, tier = 0;
  for (; tier < 9; tier++) {
    let runs = 0, wins = 0, time = 0, bossT = 0, lost = []; const pw0 = R.derive(S).power, l0 = S.lvl;
    while (runs < 80) {
      const res = play(S, { mode: 'portal', tier }, skill); runs++; time += res.t; if (res.won) { wins++; } else lost.push(res.r.wave); bank(S, res); autoSpend(S);
      if (tier === 8 ? wins >= 3 : R.canRank(S)) { if (tier === 8) break; const ex = play(S, { mode: 'exam', tier: tier + 0.6 }, skill); time += ex.t; if (ex.won) { S.rank++; break; } lost.push('exame'); }
    }
    total += time; const d = R.derive(S);
    console.log(`Rank ${D.RANKS[tier].padEnd(2)} lvl ${l0}->${S.lvl}  partidas ${runs}  vitórias ${wins}  média ${(time / runs / 60).toFixed(1)}min  poder ${pw0}->${d.power}  atk ${Math.round(d.atk)} hp ${d.hp}  cash ${R.fmt(S.cash)}  perdeu em ${lost.join(',') || '-'}`);
    if (runs >= 80) break;
  }
  console.log('total (h):', (total / 3600).toFixed(1));
}

// Joga o jogo inteiro sozinho e mostra o ritmo da progressão.  node tools/balance.js [habilidade 0-1] [semente]
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { createRun, makePlayer, step, chooseBoon } from '../public/js/engine.js';
import { drive } from '../public/js/bot.js';

export function play(S, o, skill = 0.7, max = 600, see) {
  const n = o.n || 1, ps = [];
  for (let i = 0; i < n; i++) { const st = R.derive(S); if (!['week'].includes(o.mode)) st.atk *= R.potion(S, 'forca'); const p = makePlayer(i, 'b' + i, S.look, st, i); p.kCash = 1; p.kExp = 1; if (o.night) p.owe = R.nightOwe(S, o.tier); if (o.mode === 'castle') p.cas = S.castles[o.castle] || 0; ps.push(p); }
  const r = createRun({ ...o, players: ps, co: n > 1 }); let t = 0;
  while (r.state !== 'won' && r.state !== 'lost' && t < max) {
    for (const p of ps) if (!p.down) drive(r, p, 1 / 30, skill);
    step(r, 1 / 30); see?.(r); r.ev.length = 0; t += 1 / 30;
    if (r.state === 'bless') for (const p of ps) if (r.offers[p.id]) { const of = r.offers[p.id]; let b = 0; of.forEach((k, i) => { if (D.BOONS[k].r > D.BOONS[of[b]].r) b = i; }); chooseBoon(r, p.id, b); }
  }
  return { r, p: ps[0], t, won: r.state === 'won' };
}
export function bank(S, res) { const L = res.p.loot; S.cash += Math.round(L.cash); S.ess += Math.round(L.ess); R.addExp(S, L.exp); S.inv.push(...L.items); for (const b of L.bosses) if (D.BOSSES[b].aura) { if (Math.random() < 0.75 && S.shadows.filter(s => s.b === b).length < 3) R.awaken(S, b); else R.absorb(S, b); } }
export function autoSpend(S) {
  while (S.pts > 0) { for (const [k, w] of [['str', 2], ['vit', 2], ['def', 1], ['agi', 1], ['dom', 1]]) for (let i = 0; i < w && S.pts > 0; i++) { S.attr[k]++; S.pts--; } }
  while (S.sp > 0) { const k = S.slots.filter(Boolean).sort((a, b) => S.skills[a] - S.skills[b])[0]; if (!k || !R.upSkill(S, k)) break; }
  while (S.sp >= 30) { const k = S.slots.find(k => k && R.canEvo(S, k) && !S.evo[k]?.[1]); if (!k || !R.evolve(S, k, 1)) break; }
  const best = t => S.inv.filter(i => D.ITEMS[i.k].t === t).sort((a, b) => R.powOf(S, b) - R.powOf(S, a))[0];
  const wear = () => { for (const t of ['w', 'a', 'r']) { const b = best(t); if (b && S.eq[t] !== b.id) R.equip(S, b.id); } }; wear();
  for (const g of R.fuseGroups(S, 'gear')) if (g.length >= 3) R.fuse(S, 'gear', g[0].k + '|' + g[0].star);
  for (const g of R.fuseGroups(S, 'shadow')) if (g.length >= 3) R.fuse(S, 'shadow', g[0].b + '|' + g[0].star); wear();
  for (const [t, L] of [['w', D.SHOP_W], ['a', D.SHOP_A]]) for (const k of [...L].reverse()) { const it = D.ITEMS[k]; if (it.r <= S.rank && (it.atk || it.def) > R.powOf(S, best(t)) * 1.12) { if (S.cash >= it.price) { R.buy(S, k); wear(); } break; } }
  for (let g = 0; g < 9; g++) for (const t of ['w', 'a']) { const i = R.item(S, S.eq[t]); if (i.plus < 6 && R.enhanceCost(i).cash < S.cash * 0.3) R.enhance(S, i.id); }
  { const w = R.item(S, S.eq.w), o = S.inv.filter(i => i.aw && i !== w).sort((a, b) => b.aw - a.aw)[0]; if (o && o.aw > (w.aw || 0) && R.passCost(o, w).cash < S.cash * 0.6) R.passAw(S, o.id, w.id); if ((w.aw || 0) < R.awMax(S) && R.awCost(w).cash < S.cash * 0.5) R.rouse(S, w.id); }
  for (const i of [...S.inv]) if (!i.aw && !R.equipped(S, i.id) && !R.sealed(S, i) && best(D.ITEMS[i.k].t) && R.powOf(S, i) < R.powOf(S, best(D.ITEMS[i.k].t)) && S.inv.filter(z => z.k === i.k).length < 2) R.sell(S, i.id);
  S.team = [...S.shadows].sort((a, b) => R.shadowStats(S, b).atk - R.shadowStats(S, a).atk).slice(0, R.slotsOf(S)).map(s => s.id);
  for (let g = 0; g < 20; g++) for (const id of S.team) { const s = S.shadows.find(z => z.id === id); if (R.shadowCost(s) < S.ess * 0.5) R.levelShadow(S, id); }
}
// Onde ele caça agora: a região do rank ou, na quarta vida, o portal fundido.
export const field = S => ({ mode: S.re > 2 && S.rank <= D.TOP ? 'fuse' : 'portal', tier: S.rank, ...(S.rank >= D.ULT ? { mi: Math.min(D.MIS[S.rank].length - 1, S.portals[S.rank]?.c || 0) } : S.rank && ((S.portals[S.rank]?.c || 0) % 4) ? { kind: ['caca', 'fuga', 'exped'][(S.portals[S.rank].c % 4) - 1] } : {}) });
export const won = (S, o) => { if (o.mode === 'fuse') return void R.fuseWin(S); const p = S.portals[o.tier] ||= { c: 0, n: 0, best: 0 }; p.c++; };
// Uma vida inteira do bot: do rank em que está até o próximo Renascer (ou o fim da história), com provas, senhores, Coroação e Queda.
export function live(S, skill, stop = z => !z || z.k === 're' || z.k === 'porta', log = () => {}) {
  let total = 0, z = R.nextStep(S);
  while (!(stop(z) && (!z || z.ok))) {
    const tier = S.rank, f0 = JSON.stringify(S.flags), pw0 = R.derive(S).power, l0 = S.lvl; let runs = 0, wins = 0, time = 0, duel = 0, lost = [];
    while (runs < 90 && S.rank === tier && JSON.stringify(S.flags) === f0) {
      z = R.nextStep(S); if (stop(z) && (!z || z.ok)) break;
      if (z?.ok && z.k !== 'fuse') {
        if (R.cross(S) || R.coronate(S) || R.answer(S)) break; if (z.k === 'queda') { const q = play(S, { mode: 'queda' }, skill); time += q.t; R.fall(S); break; }
        const o = z.b ? { mode: 'lord', boss: z.b } : { mode: 'exam', tier: tier + 0.6 }, ex = play(S, o, skill); time += ex.t; duel = ex.t; if (!ex.won) lost.push('prova'); else { if (z.b) R.lordWin(S, z.b); else S.rank++; R.learn(S); if (S.rank > D.OUT) R.equipBestSkills(S); break; }
      }
      if (S.re > 2 && R.fuseUp(S)) break; const o = field(S), res = play(S, o, skill); runs++; time += res.t; if (res.won) { wins++; won(S, o); } else lost.push(res.r.wave); bank(S, res); autoSpend(S); if (S.re > 2) R.fuseUp(S);
    }
    total += time; const d = R.derive(S); z = R.nextStep(S);
    log(`${D.rankName(tier).padEnd(11)} lvl ${l0}->${S.lvl}  partidas ${runs}  vitórias ${wins}  média ${((time - duel) / Math.max(1, runs) / 60).toFixed(1)}min  duelo ${duel.toFixed(0)}s  total ${(time / 60).toFixed(0)}min  poder ${pw0}->${d.power}  atk ${Math.round(d.atk)} def ${d.def} hp ${d.hp}  cash ${R.fmt(S.cash)}  ess ${R.fmt(S.ess)}  perdeu em ${lost.join(',') || '-'}`);
    if (runs >= 90) { log('PAROU'); break; }
  }
  return total / 3600;
}
if (process.argv[1]?.endsWith('balance.js')) {
  const skill = +(process.argv[2] || 0.7), lives = +(process.argv[3] || 1), S = R.newSave('bot'); let T = 0;
  for (let v = 1; v <= lives; v++) {
    const h = live(S, skill, undefined, console.log); T += h; console.log(`vida ${v}: ${h.toFixed(1)} h, no total ${T.toFixed(1)} h`); if (R.nextStep(S)?.k === 'porta') { const g = play(S, { mode: 'lord', boss: 'guardiao' }, skill); console.log('Guardião:', g.won ? 'venceu' : 'perdeu', g.t.toFixed(0) + 's'); R.lordWin(S, 'guardiao'); live(S, skill); }
    if (v < lives && !R.reborn(S)) { console.log('não renasceu', R.nextStep(S)); break; }
  }
}

// Joga o mundo novo sozinho e mostra o ritmo.  node tools/neosim.js [minutos de jogo] [habilidade 0-1] [passo dos relatos em minutos]
import * as D from '../public/js/data.js';
import * as N from '../public/js/neo.js';
import * as R from '../public/js/rules.js';
import * as X from '../public/js/neorules.js';
import { createRun, makePlayer, step, chooseBoon } from '../public/js/engine.js';
import { drive } from '../public/js/bot.js';

export function fight(S, o, skill = 0.7, max = 260, see) {
  const st = X.derive7(S), p = makePlayer(0, 'b', S.look, st, 0); p.ct = S.neo.ct?.k; const r = createRun({ ...o, mode: 'neo', kn: X.kingsOpen(S.neo), players: [p] }); let t = 0;
  while (r.state !== 'won' && r.state !== 'lost' && t < max) { if (!p.down) drive(r, p, 1 / 30, skill); step(r, 1 / 30); see?.(r); r.ev.length = 0; t += 1 / 30; if (r.state === 'bless' && r.offers[0]) { const of = r.offers[0]; let b = 0; of.forEach((k, i) => { if (D.BOONS[k].r > D.BOONS[of[b]].r) b = i; }); chooseBoon(r, 0, b); } }
  return { r, p, t, won: r.state === 'won' };
}
export function manage(S) {
  const Z = S.neo; X.autoPts(Z); for (let g = 0; Z.sp > 0 && g < 4000; g++) { const k = Z.slots.filter(Boolean).sort((a, b) => Z.sk[a] - Z.sk[b])[0]; if (!X.upSkill7(Z, k)) break; }
  while (X.ascend(S)); Z.act = X.bestAct(S); X.wearBest(S); if (Z.inv.length > 60) X.meltAll(S); X.feedAll(S);
  const on = [Z.eq.w, Z.eq.s, Z.eq.e, Z.eq.p, Z.eq.m, ...Z.eq.r].filter(Boolean); for (let g = 0; g < 40; g++) { const i = on.map(id => X.gear(Z, id)).sort((a, b) => N.upCost(a).cash - N.upCost(b).cash)[0]; if (!X.enhance7(S, i.id)) break; }
  for (const id of on) { const i = X.gear(Z, id), T = X.liftTo(Z); if (T > i.L * 1.25 + 4) X.lift(S, id); if (i.q >= 2 || Z.lvl > 60) X.rise7(S, id); } for (let i = 0; i < 3; i++) X.handIn(S, i);
}
export function choose(S, n) { // reveza os lugares abertos, como quem quer um pouco de tudo; o traidor assim que dá
  const Z = S.neo; if (X.riteReady(Z) && X.fairOf(S) > N.RITE[Z.king] * 0.93) return { pl: 'rito', k: Z.king, L: N.RITE[Z.king] };
  const open = N.PK.filter(p => X.placeOpen(Z, p)), nr = X.nextRank(Z); let pl = open[n % open.length]; if (nr.f && !nr.okF && open.includes(nr.f[0]) && n % 2) pl = nr.f[0]; else if (n % 3 === 0) pl = 'portal';
  const fair = X.fairOf(S), top = X.reach7(Z), L = Math.max(1, Math.min(top, Math.round(fair * (pl === 'abismo' ? 0.75 : 1)))); return { pl, k: (n * 5) % X.kingsOpen(Z), L, b: X.wanted(Z)[0], part: ['e', 'p', 'm'][n % 3], heat: N.heatOf(L, fair) };
}
export function live(S, mins, skill, every, log) {
  let T = 0, n = 0, next = every, C = {}; while (T < mins * 60) { const o = choose(S, n++), q = fight(S, o, skill), g = X.bank7(S, o, q.won || o.pl === 'abismo' && false, q.p.loot); T += q.t + 9; const c = C[o.pl] ||= [0, 0, 0]; c[0]++; c[1] += q.won; c[2] += q.t; manage(S); if (T >= next * 60) { const Z = S.neo, d = X.derive7(S); log(`${(T / 60).toFixed(0)}min lvl ${Z.lvl} ${N.rankName(Z.rk)} rei ${Z.king} poder ${R.fmt(d.power)} justo ${X.fairOf(S, d)} topo ${X.topOf(Z)} q ${[Z.eq.w, Z.eq.e, Z.eq.p, Z.eq.m, ...Z.eq.r].map(i => i ? X.gear(Z, i).q + '+' + X.gear(Z, i).plus : '-').join(' ')} pw ${Object.keys(Z.pw).length} eter ${Math.round(Z.eter)} frag ${Z.frag} gems ${S.gems} | ${Object.entries(C).map(([k, v]) => `${k} ${v[1]}/${v[0]} ${(v[2] / v[0]).toFixed(0)}s`).join(' ')}`); C = {}; while (next * 60 <= T) next += every; } }
}
export function born() { const S = R.newSave('bot'); S.re = 3; S.flags.lista = 1; S.rank = D.END; S.lvl = 400; X.reincarnate(S); return S; }
if (process.argv[1]?.endsWith('neosim.js')) live(born(), +(process.argv[2] || 35), +(process.argv[3] || 0.7), +(process.argv[4] || 5), console.log);

// Conferência do mundo novo: o que cabe em `t` segundos de jogo. Mesmo espírito de guard.js: só corta o que ninguém honesto alcança.
import * as D from './data.js';
import * as N from './neo.js';
import * as X from './neorules.js';

const { min, max, floor, round } = Math;
// Por minuto, em partidas cheias da maior ameaça possível. Folga de 4 a 6 vezes sobre o melhor ritmo medido (tools/neo.test.js).
export const LIM7 = { exp: 12, cash: 60, ess: 60, eter: 90, items: 16, pw: 8, gems: 32, frag: 260, run: 18 };
const cost = (n, from, to, f, cap) => { let s = 0; for (let v = from; v < to && s <= cap; v++) s += f(v); return s; };
const QPS = { wins: 4, veins: 90, jobs: 8, bosses: 60, floors: 30 }; // contadores que valem conquista, por minuto
const quests = (P, S) => { const d = (a, b) => max(0, (b?.q.filter(q => q.done).length || 0) - (a && (a.d ?? a.w) === (b?.d ?? b?.w) ? a.q.filter(q => q.done).length : 0)), E = D.NEO_ETER; return d(P.daily, S.daily) * E.daily * 2 + d(P.wk, S.wk) * E.quest + (S.wk?.pay && !(P.wk?.w === S.wk.w && P.wk.pay) ? E.boss : 0); };
// Devolve quantas gems o mundo novo pode ter dado nesse tempo.
export function limits7(P, S, t, x, cut) {
  if (!S.neo && !P.neo) return 0; if (!S.neo) { cut('neo'); S.neo = structuredClone(P.neo); return 0; }
  if (!S.flags.lista) { cut('neo'); delete S.neo; return 0; }
  const m = t / 60, Z = S.neo, B = P.neo || X.newNeo(), C = x.co?.n7 || { n: 0, L: 0, exp: 0, cash: 0, ess: 0, king: 0 };
  let top = X.topOf(B); for (let i = floor(t / LIM7.run) + 1; i > 0 && top < 1e6; i--) top = N.reachOf(top); top = max(top, C.L); if (Z.king > B.king) top = max(top, N.RITE[Z.king - 1]);
  for (const p in Z.best) if (Z.best[p] > max(top, B.best[p] || 0)) { cut('neo'); Z.best[p] = max(top, B.best[p] || 0); }
  for (const k in QPS) { const v = (B.st[k] || 0) + (QPS[k] * m + 8) * (1 + C.n); if (Z.st[k] > v) { cut('neo'); Z.st[k] = floor(v); } }
  const kg = floor(t / 15) + C.king; if (Z.king > B.king + kg) { cut('neo'); Z.king = B.king + kg; Z.rk = min(Z.rk, Z.king * 5 + 4); }
  // EXP: níveis somados desde o save anterior
  const T = max(top, 6), cap = D.RUN_EXP.neo(T) * (LIM7.exp * m + 3) + C.exp * 1.02; let got = Z.lvl > B.lvl ? -B.exp : Z.exp - B.exp, l = B.lvl; while (l < Z.lvl && got <= cap) got += N.expNeed(l++); if (Z.lvl > B.lvl) got += got <= cap ? Z.exp : 0;
  if (got > cap) { cut('nivel'); let left = cap + B.exp; l = B.lvl; while (left >= N.expNeed(l)) left -= N.expNeed(l++); Z.lvl = l; Z.exp = floor(left); while (Z.rk && N.rankLvl(Z.rk) > l) Z.rk--; }
  // itens: ninguém ganha mais do que cai, nem acima do que já alcançou
  const was = new Map(B.inv.map(i => [i.id, i])), fresh = Z.inv.filter(i => !was.has(i.id)), room = floor(LIM7.items * m) + 8 + C.n * 6; if (fresh.length > room) { cut('itens'); const out = new Set(fresh.slice(room).map(i => i.id)); Z.inv = Z.inv.filter(i => !out.has(i.id)); }
  const Lc = round(T * 1.12 + 6), old = new Map(S.inv.map(i => [i.k, i])); for (const i of Z.inv) { const w = was.get(i.id), Lm = max(Lc, w?.L || 0), qm = max(N.QCAP(Lm), w?.q || 0); if (i.L > Lm) { cut('itens'); i.L = Lm; } if (i.q > qm) { cut('itens'); i.q = qm; } }
  const melted = B.inv.filter(i => !Z.inv.some(q => q.id === i.id)).reduce((s, i) => { const g = N.melt(i); s.cash += g.cash; s.frag += g.frag; return s; }, { cash: 0, frag: 0 });
  // moedas: as que tem mais as que viraram aprimoramento
  const cash = B.cash + D.RUN_CASH.neo(T) * (LIM7.cash * m + 8) + C.cash * 1.02 + melted.cash; let used = 0; for (const i of Z.inv) { const w = was.get(i.id), from = w ? w.plus : max(0, ...S.inv.filter(o => o.k === i.k).map(o => o.plus)), L = min(i.L, w?.L ?? i.L); if (i.plus <= from) continue; const c = cost(0, from, i.plus, v => N.upCost({ ...i, L, plus: v }).cash, cash); if (used + c > cash) { cut('cash'); i.plus = from; } else used += c; }
  if (Z.cash + used > cash) { cut('cash'); Z.cash = max(0, floor(cash - used)); }
  // poderes: um por boss, e a força deles sai da essência
  const ess = B.ess + N.essRun(T) * (LIM7.ess * m + 8) + C.ess * 1.02; let eat = floor(LIM7.pw * m) + 3 + 3 * max(0, Z.king - B.king) + C.n * 3, ue = 0;
  for (const b in Z.pw) { const w = B.pw[b], g = Z.pw[b].n - (w?.n || 0); if (g > eat) { cut('poderes'); if (!w && eat < 1) { delete Z.pw[b]; continue; } Z.pw[b].n = (w?.n || 0) + max(0, eat); } eat -= max(0, min(g, eat)); const c = cost(0, w?.lv || 1, Z.pw[b].lv, v => N.pwCost({ n: Z.pw[b].n, lv: v }), ess); if (ue + c > ess) { cut('ess'); Z.pw[b].lv = w?.lv || 1; } else ue += c; }
  Z.act = Z.act.filter(b => Z.pw[b]); if (Z.ess + ue > ess) { cut('ess'); Z.ess = max(0, floor(ess - ue)); }
  const et = B.eter + (LIM7.eter + T * 0.4) * m + 60 + T * 0.1 + C.n * 60 + 240 * max(0, Z.king - B.king) + quests(P, S), fr = B.frag + melted.frag + (LIM7.frag * m + 200) * Math.pow(1 + T / 60, 1.5); if (Z.eter > et) { cut('eter'); Z.eter = floor(et); } if (Z.frag > fr) { cut('eter'); Z.frag = floor(fr); }
  let gems = LIM7.gems * m + 20 + 2 * max(0, Z.lvl - B.lvl); for (let i = B.rk + 1; i <= Z.rk; i++) gems += N.rankGems(i); gems += 60 * max(0, Z.king - B.king); return floor(gems);
}

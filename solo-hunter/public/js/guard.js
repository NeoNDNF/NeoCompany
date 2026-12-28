// Conferência do progresso: compara o save novo com o último aceito e com o tempo que passou no relógio do servidor.
// Só corta o que nenhuma partida honesta alcança. Função pura: roda no servidor e nos testes.
import * as D from './data.js';
import * as R from './rules.js';
import { limits7 } from './neoguard.js';

const { ITEMS, BOSSES, CASTLES, curve } = D, { clamp } = R, MIN = 60, DAY = 864e5;
export const WEEK_MIN = 12000;        // ms: abaixo disto ninguém vence o boss da semana
export const CREDIT_MAX = 24 * 3600;  // s: teto do tempo acumulado sem salvar
export const BURST = 120;             // s: saldo de quem acabou de criar a conta
export const LOOSE_MAX = 6 * 3600;    // s: teto de quem traz progresso sem certificado de visitante
// Limites por minuto. À direita, o melhor ritmo medido com o motor de luta (tools/guard.test.js repete a medição).
export const LIM = {
  exp0: 5.5,    // partidas do rank por minuto na 1ª vida; o melhor caçador com poção 3x fez de 1,0 a 1,8 na média e 4,4 na melhor partida
  exp: 6,       // depois de renascer, fora o bônus do Renascer: o melhor caçador que existe, só em portal noturno e com poção 3x, sustenta 5,4
  cash: 9,      // idem com cash e Ganância: 2,2 x 3
  abExp: 1.8, abExp0: 1.2, abCash: 0.9, // Abismo: 0,38 x 3 e 0,18 x 3; abExp0 vale na 1ª vida até o rank B: 0,22 x 3
  ess: 7,       // 2,8
  items: 9,     // 3,7 de média em portal com sorte de pesadelo; 7,6 no portal instável
  kills: 200,   // 85 sozinho, 125 em grupo
  bosses: 4,    // 1,65
  floors: 25,   // 10,4
  // esquiva perfeita: 49 numa prova contra golpes em série
  time: 3 * MIN, runs: 20, perfect: 150, revives: 12, coop: 4, fuses: 90, portals: 4,
  regions: 2,   // vitórias no Outro Lado: o caçador mais forte que existe leva 35 s em cada uma
  duel: 10,     // s de uma prova ou de um senhor: o mais forte vence em 7,5 s e ainda passa pela tela de resultado
  deep: 40      // Abismo: vida do inimigo do andar por ponto de poder; o melhor chegou a 16
};
const CUM = [0, 0]; for (let l = 1; l < D.ULT_LVL; l++) CUM[l + 1] = CUM[l] + D.expNeed(l);
// OFF: EXP somada com que cada vida começa. Quem passa do nível exigido na primeira vida não leva a sobra para a segunda.
const OFF = [0]; for (const l of D.RE_LVL) OFF.push(OFF.at(-1) + CUM[l]);
const lifeOf = (e, top) => { let re = top; while (re && e < OFF[re]) re--; return re; }, lvlAt = v => CUM.findLastIndex(c => c <= v);
const RANKS_OF = [0, 1, 2, 3].map(re => D.RANK_LVL.map((v, q) => [q, v]).filter(([q]) => q <= D.TOP || (re === 2 ? q < D.ORI : re > 2 && q >= D.ORI))), rankOf = (l, re) => RANKS_OF[re].findLast(z => l >= z[1])[0];
const LVS = [0]; for (const l of D.RE_LVL) LVS.push(LVS.at(-1) + Math.max(l, D.MAX_LVL) - 1); // níveis somados com que cada vida começa
// EXP somada de todas as vidas. As duas primeiras vão até o nível 130, a terceira até o 200 (250 depois da Coroação) e a quarta até o 300. Quem renasce no nível exigido fica com o mesmo total.
export const progress = S => { const top = R.maxLvl(S); return OFF[S.re] + Math.min(CUM[top], CUM[S.lvl] + (S.lvl >= top ? 0 : S.exp)); };
// Lutas vencidas para chegar até aqui: provas de rank (ou portais fundidos), Guardião, senhores das regiões, o trono, os generais, a Ruína e a Origem. Renascer e atravessar não têm luta.
export const fights = S => { const f = S.flags, on = k => f[k] ? 1 : 0; return S.re * D.TOP + Math.min(S.rank, D.TOP) + (S.re > 1 || f.limiar ? 1 : 0)
  + (S.re === 2 ? Math.max(0, Math.min(S.rank, D.LAST) - D.OUT) + on('trono') + Math.max(0, S.rank - D.RUI) + on('regente') + on('ruina') : S.re > 2 ? 11 + Math.max(0, S.rank - D.ORI - (S.rank >= D.ULT)) + on('origem') + on('lista') : 0); };
const wins = p => p ? p.c + p.n : 0;
// O que o caçador tinha, visto da vida nova: o Renascer zera cash, essência, mochila, portais e castelos, e as sombras voltam ao nível 1.
const fresh = P => ({ ...P, cash: 0, ess: 0, inv: [...R.newSave().inv, ...(P.re === 2 ? P.inv.filter(i => R.equipped(P, i.id)) : [])], castles: {}, portals: {}, shadows: P.shadows.map(z => ({ ...z, lv: 1 })) });
const LIFE = ['re', 'lvl', 'exp', 'rank', 'cash', 'ess', 'attr', 'inv', 'eq', 'skills', 'evo', 'slots', 'portals', 'castles', 'shadows', 'team', 'souls', 'sets', 'look', 'prof', 'past', 'crown', 'fw'];
export const dayN = d => { const m = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(d || ''); return m ? Math.floor(Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY) : null; };
export const NOTE = { nivel: 'nível', rank: 'rank', cash: 'cash', gems: 'gems', ess: 'essência', itens: 'itens', sombras: 'sombras', abismo: 'Abismo', castelos: 'castelos', conta: 'contadores', conquistas: 'conquistas', visual: 'visuais', data: 'data das missões', neo: 'mundo novo', eter: 'éter', poderes: 'poderes' };
export const noteText = n => n?.length ? 'Ajustamos um valor que não bateu com o tempo de jogo: ' + n.map(k => NOTE[k] || k).join(', ') : '';

// Teto do bônus de EXP ou cash que este caçador consegue vestir, fora o do Renascer.
function bonus(S, k) {
  const top = (a, n) => a.sort((x, y) => y - x).slice(0, n).reduce((x, y) => x + y, 0), aff = t => S.inv.filter(i => ITEMS[i.k].t === t).map(i => i.aff.reduce((s, a) => s + (a[0] === k ? a[1] : 0), 0));
  return 1 + (top(S.inv.filter(i => ITEMS[i.k].t === 'r').map(i => (ITEMS[i.k].fx[k] || 0) * (1 + 0.06 * i.plus)), 1) + top(S.inv.map(i => ITEMS[i.k].live && ITEMS[i.k].fx[k] || 0), 1) + top(aff('w'), 2) + top(aff('a'), 1) + top(aff('r'), 1)
    + top(S.shadows.filter(z => BOSSES[z.b].aura?.[0] === k).map(R.auraVal), 6) + Math.max(0, ...D.SETS.map(z => (z.b2[k] || 0) + (z.b3[k] || 0)))) / 100;
}
const many = L => { const o = {}; for (const z of L || []) o[z.b] = (o[z.b] || 0) + 1; return o; };
const three = n => Math.pow(3, n), units = (L, k) => { const o = {}; for (const i of L) o[i[k]] = (o[i[k]] || 0) + three(i.star) + (i.tw || 0); return o; };
const QMAX = Object.values(D.QUESTS).map(q => q[2] + 5 * (q[1].length - 1)).sort((a, b) => b - a);
const WEEK = D.WEEK_PAY.quest * 3 + D.WEEK_PAY.bonus + D.WEEK_PAY.boss, SOON = 72e5; // o dia seguinte já vale 2 h antes: relógio de celular adianta um pouco

// O que uma lista de missões (do dia ou da semana) já pagou e o que ela pagaria inteira.
const dDone = L => { const n = L.q.filter(q => q.done).length; return { gems: n * QMAX[0] + (L.bonus ? 30 : 0), ess: n * 20, pays: 0 }; }, wDone = L => { const n = L.q.filter(q => q.done).length; return { gems: n * D.WEEK_PAY.quest + (L.bonus ? D.WEEK_PAY.bonus : 0) + (L.pay ? D.WEEK_PAY.boss : 0), ess: n * 80 + (L.pay ? 150 : 0), pays: L.pay ? 1 : 0 }; };
const dAll = { gems: QMAX[0] * 3 + 30, ess: 60, pays: 0 }, wAll = { gems: WEEK, ess: 390, pays: 1 };
// Datas e recompensas únicas: nada volta a ficar "por receber". Devolve quanto as missões recebidas entre os dois saves pagam.
function dates(P, S, now, at, o) {
  const T = R.today(now + SOON), t = dayN(T), W = R.week(now + SOON); let same = true, late = false; const pay = { gems: 0, ess: 0, pays: 0 }, add = (a, n = 1) => { for (const k in pay) pay[k] += a[k] * n; };
  const pd = P.daily && dayN(P.daily.d) != null ? { ...P.daily, d: dayN(P.daily.d) > t ? T : P.daily.d } : null, first = o.days ? t - o.days : dayN(R.today(at)) - 1;
  if (S.daily && dayN(S.daily.d) == null) { S.daily = null; same = false; }
  if (S.daily && dayN(S.daily.d) > t) { late = dayN(S.daily.d) > dayN(P.daily?.d); S.daily.d = T; same = false; }
  if (pd && (!S.daily || dayN(S.daily.d) < dayN(pd.d))) { S.daily = structuredClone(pd); same = false; }
  if (S.daily) {
    if (pd?.d === S.daily.d) for (const [i, q] of pd.q.entries()) if (q.done) { const z = S.daily.q.find(z => z.k === q.k); if (!z) { S.daily.q[Math.max(0, S.daily.q.findIndex(z => !z.done && !pd.q.some(w => w.k === z.k)))] = { ...q }; same = false; } else if (!z.done) { z.done = 1; same = false; } if (pd.bonus && !S.daily.bonus) { S.daily.bonus = 1; same = false; } }
    const n = dayN(S.daily.d) - (pd ? dayN(pd.d) : first); add(dDone(S.daily)); if (n > 0) add(dAll, n - 1); if (pd) { if (n > 0) add(dAll); add(dDone(pd), -1); }
  } else if (o.days) add(dAll, o.days);
  const pw = P.wk && { ...P.wk, w: Math.min(P.wk.w, W) }, w0 = o.days ? W - Math.ceil(o.days / 7) : R.week(at) - 1;
  if (S.wk && S.wk.w > W) { late ||= S.wk.w > (P.wk?.w ?? W); S.wk.w = W; same = false; }
  if (pw && (!S.wk || S.wk.w < pw.w)) { S.wk = structuredClone(pw); same = false; }
  if (S.wk) {
    if (pw?.w === S.wk.w) { if (pw.pay && !S.wk.pay) { S.wk.pay = 1; same = false; } if (pw.bonus && !S.wk.bonus) { S.wk.bonus = 1; same = false; } for (const q of pw.q) if (q.done) { const z = S.wk.q.find(z => z.k === q.k); if (!z) { S.wk.q = structuredClone(pw.q); same = false; break; } if (!z.done) { z.done = 1; same = false; } } }
    const n = S.wk.w - (pw ? pw.w : w0); add(wDone(S.wk)); if (n > 0) add(wAll, n - 1); if (pw) { if (n > 0) add(wAll); add(wDone(pw), -1); }
    if (S.wk.ms && S.wk.ms < WEEK_MIN) { S.wk.ms = 0; same = false; }
  }
  for (const k in P.ach) if (!S.ach[k]) { S.ach[k] = 1; same = false; }
  for (const k in pay) pay[k] = Math.max(0, pay[k]); return { same, late, ...pay };
}

const STOP = Symbol('corte');
// Confere (e corta) tudo contra `t` segundos. `cut(motivo)` é chamado sempre antes de mexer em S.
function limits(P, S, t, x, cut) {
  const { co, dt } = x, m = t / MIN, st = S.stats, p0 = P.stats, over = (o, k, max, n) => { if (o[k] > max) { cut(n); o[k] = Math.max(0, max); } };
  const g7 = limits7(P, S, t, x, cut);
  // contadores: só sobem dentro do tempo
  for (const [k, c] of [['kills', co.kills], ['bosses', co.bosses.length + (co.won || 0)], ['floors', co.floors], ['perfect', co.perfect], ['revives', co.revives], ['time', co.secs], ['runs', co.n], ['coop', co.n], ['fuses', 0]]) if (k !== 'time' || !x.loose) over(st, k, p0[k] + Math.floor(LIM[k] * m) + c, 'conta');
  over(st, 'night', p0.night + Math.floor(LIM.portals * m) + co.n, 'conta'); over(st, 'weeks', p0.weeks + dt.pays, 'conta');
  over(st, 'aw', Math.max(p0.aw, ...S.inv.map(i => i.aw || 0)), 'conta'); over(st, 'evo', p0.evo + (Math.max(0, S.re - P.re) + 1) * 2 * Object.keys(D.SKILLS).length, 'conta'); over(st, 'miss', p0.miss + Math.floor(LIM.runs * m) + co.n, 'conta');
  const dK = Math.max(0, st.kills - p0.kills), dB = Math.max(0, st.bosses - p0.bosses), 
    // almas: as que já esperavam no save anterior viram sombra ou recompensa sem tempo novo; as novas dividem com as sombras o teto de bosses
    sN = many(P.souls), sS = many(S.souls), freed = {}; for (const b in sN) freed[b] = Math.max(0, sN[b] - (sS[b] || 0));
  const nFree = Object.values(freed).reduce((a, b) => a + b, 0), bossN = Math.min(LIM.bosses * m + co.bosses.length, dB + 5); // + 5: chamadas da versão 2, que não guardava as almas
  // tempo de caça comprovado: sem inimigo abatido e sem tempo de partida não existe saque
  const h = Math.min(t, x.loose ? t : Math.max(0, st.time - p0.time) * 1.25 + 60, dK * 6 + dB * 60), hm = h / MIN;
  over(st, 'awake', p0.awake + Math.floor(bossN) + nFree, 'conta');
  const codex = Object.keys(S.codex).filter(k => S.codex[k] > (P.codex[k] || 0)); if (codex.reduce((s, k) => s + S.codex[k] - (P.codex[k] || 0), 0) > LIM.kills * m + co.kills + LIM.bosses * m + co.bosses.length) { cut('conta'); for (const k of codex) if (P.codex[k]) S.codex[k] = P.codex[k]; else delete S.codex[k]; }

  // regiões: cada vitória tem um boss no chão e leva tempo. O senhor só aceita o desafio depois de CONQ_N vitórias.
  const P9 = S.re > P.re ? {} : P.portals; let rw = Math.floor(Math.min(LIM.regions * m + co.n, dB));
  for (let i = D.OUT; i <= D.END; i++) { const z = S.portals[i], a = P9[i], d = wins(z) - wins(a); if (d > rw) { cut('conta'); S.portals[i] = { ...z, c: (a?.c || 0) + rw, n: a?.n || 0 }; if (!wins(S.portals[i])) delete S.portals[i]; } rw -= clamp(d, 0, rw); }
  const conq = q => (S.portals[q]?.c || 0) >= D.CONQ_N(q);

  // rank: uma luta por vez, cada uma com alguém vencido: no contador de bosses ou, para quem tem nome, no bestiário
  const q0 = fights(P), steps = Math.floor(Math.min(t / LIM.duel, dB + ['guardiao', 'ruina', ...D.LORDS].filter(b => S.codex[b] > (P.codex[b] || 0)).length)); let capped = false;
  const drop = (...L) => { for (const k of L) delete S.flags[k]; }, fit = () => { R.fitRank(S); if (S.re < 3) { if (S.rank < D.RUI_LAST) drop('regente', 'ruina'); if (S.rank < D.RUI) drop('queda'); if (S.rank < D.LAST) drop('trono', 'coroa'); } else { if (S.rank < D.ORI_LAST) drop('origem'); if (S.rank < D.ULT_LAST) drop('lista'); } S.lvl = Math.min(S.lvl, R.maxLvl(S)); };
  // nível: soma nível a nível, no ritmo do rank daquele nível
  const e0 = S.re > P.re ? Math.min(progress(P), OFF[P.re + 1]) : progress(P); let e = e0, left = h, need = progress(S);
  if (need > e0) {
    const G = Math.max(bonus(P, 'exp'), bonus(S, 'exp')) + (S.re > P.re ? 0.4 : 0), deep = 0.2 * Math.max(P.abyss, S.abyss); // + 0,4: a relíquia de EXP da vida passada não aparece mais em lugar nenhum
    const rate = (re, l) => { let q = rankOf(l, re); if (q > D.TOP) q = Math.max(D.TOP, Math.min(q, re < S.re ? D.RUI_LAST : S.rank)); const a = re ? LIM.exp * curve(D.RUN_EXP, q > D.TOP ? q : Math.min(q + 1.3, 9.3)) * (re > 2 && q <= D.TOP ? Math.max(1, D.fuseK(q)) : 1) : LIM.exp0 * D.RUN_EXP[q], low = !re && q < 4, b = q ? (low ? LIM.abExp0 : LIM.abExp) * curve(D.RUN_EXP, Math.min(deep, q + (low ? 4 : 5))) : 0; return Math.max(a, b) * G * D.RE[re].exp / MIN; };
    while (left > 0 && e < need) { const re = lifeOf(e, S.re), into = e - OFF[re], l = Math.min(lvlAt(into), D.ULT_LVL - 1), v = rate(re, l), g = Math.min(CUM[l + 1] - into, need - e); if (g <= 0) break; const s = g / v; if (s >= left) { e += v * left; left = 0; } else { e += g; left -= s; } }
    e += co.exp * 1.02 + (co.exp ? 2 : 0);
    if (need > Math.ceil(e)) { cut('nivel'); capped = true; const re = lifeOf(e, S.re); if (re < S.re) S.rank = re === 2 ? D.RUI_LAST : D.TOP; S.re = re; const top = R.maxLvl(S), into = Math.min(e - OFF[re], CUM[top]); S.lvl = Math.min(top, lvlAt(into)); S.exp = S.lvl < top ? Math.max(0, Math.floor(into - CUM[S.lvl])) : 0; const q9 = S.rank; fit(); if (S.rank < q9) cut('rank'); }
  }
  // o que não tem como ter vindo antes da hora: trono sem o nível e as vitórias, senhor sem as vitórias, Guardião sem ter chegado ao N
  const F0 = P.flags, F1 = S.flags, bad = (...L) => { cut('rank'); drop(...L); }, L3 = S.re === 2;
  if (L3 && F1.trono && !F0.trono && !(S.lvl >= D.OUT_LVL && conq(D.LAST))) { bad('trono', 'coroa', 'queda', 'regente', 'ruina'); S.rank = Math.min(S.rank, D.LAST); fit(); }
  if (L3 && F1.regente && !F0.regente && !(S.lvl >= 245 && conq(D.RUI_LAST))) bad('regente', 'ruina');
  if (L3 && F1.ruina && !F0.ruina && S.lvl < D.RUI_LVL) bad('ruina');
  if (F1.origem && !F0.origem && !(S.lvl >= D.ORI_LVL && conq(D.ORI_LAST))) { bad('origem', 'lista'); S.rank = Math.min(S.rank, D.ORI_LAST); fit(); }
  if (F1.lista && !F0.lista && !(S.lvl >= D.ULT_LVL && conq(D.ULT_LAST))) bad('lista');
  if (S.flags.limiar && !P.flags.limiar && S.re === 1 && !(S.rank === D.TOP && S.lvl >= D.MAX_LVL)) { cut('rank'); delete S.flags.limiar; }
  for (let q = S.re > 2 ? D.ORI : D.OUT; q < S.rank; q++) if (!conq(q) && !(P.re === S.re && P.rank > q)) { cut('rank'); capped = true; S.rank = q; fit(); }
  if (fights(S) > q0 + steps) {
    cut('rank'); capped = true;
    while (fights(S) > q0 + steps) { const g = ['lista', 'origem', 'ruina', 'regente'].find(k => S.flags[k] && (k === 'lista' || (k === 'origem' ? S.rank < D.ULT : S.re < 3))); if (g) drop(g); else if (S.re === 2 && S.rank === D.LAST && S.flags.trono) drop('trono', 'coroa', 'queda'); else if (S.rank) { S.rank = S.rank === D.ORI ? D.TOP : S.rank - 1; if (S.re === 2 && S.rank === D.LAST) drop('queda'); } else if (S.re) { S.re--; S.lvl = D.RE_LVL[S.re]; S.exp = 0; S.rank = S.re === 2 ? D.RUI_LAST : D.TOP; if (S.re === 2) S.flags.regente = 1; if (S.re < 2 && !P.flags.limiar) drop('limiar'); } else break; }
    fit();
  }
  if (x.re > P.re && S.re <= P.re) { cut('nivel'); x.re = P.re; for (const k of LIFE) S[k] = structuredClone(P[k]); } // Renascer que não aconteceu: volta tudo ao que era
  // RM: o rank desta vida, que decide loja, saque e lugares. RA: o maior rank por onde passou neste intervalo.
  const born = S.re > P.re, RM = born ? S.rank : Math.max(P.rank, S.rank), RA = born ? Math.max(S.re > 2 ? D.RUI_LAST : D.TOP, S.rank) : RM, up = Math.max(0, LVS[S.re] + S.lvl - LVS[P.re] - P.lvl), gain = D.RE[Math.max(P.re, S.re)];
  const B = born ? x.new ||= fresh(P) : P;

  // lugares: castelos e Abismo
  let fl = LIM.floors * hm + co.floors; for (const k in S.castles) { const a = B.castles[k] || 0, d = S.castles[k] - a; if (d <= 0) continue; const max = CASTLES[k].rank > RM ? 0 : Math.floor(fl); if (d > max) { cut('castelos'); S.castles[k] = a + max; if (!S.castles[k]) delete S.castles[k]; } fl -= Math.min(d, max); }
  for (const i in S.portals) { const a = B.portals[i]; if (+i > RM && !a) { cut('conta'); delete S.portals[i]; } else if (wins(S.portals[i]) > wins(a) + Math.floor(LIM.portals * m) + co.n) { cut('conta'); if (a) S.portals[i] = { ...a }; else delete S.portals[i]; } }
  const tierOf = ab => Math.floor(Math.max(clamp(Math.max(RM + 1, ...Object.keys(CASTLES).filter(k => CASTLES[k].rank <= RM).map(k => { const c = CASTLES[k], f = Math.min(c.floors, (S.castles[k] || 0) + 2); return c.t0 + (c.t1 - c.t0) * (f - 1) / (c.floors - 1) + 0.05; }), RM > 0 ? 0.2 * (ab + 2) + 0.05 : 0, 0.2 * co.depth + 0.05), 0, D.TOP), RM > D.TOP ? RM : 0));
  if (S.abyss > P.abyss) {
    const T = tierOf(P.abyss), Q = capped || S.inv.some(i => R.itemRank(i) > T) ? R.cleanSave({ ...S, inv: S.inv.filter(i => R.itemRank(i) <= T || B.inv.some(z => z.id === i.id && z.k === i.k && R.itemRank(z) >= R.itemRank(i))) }, S.name) : S, pow = Math.max(born ? 3e5 : 0, x.pow ||= R.derive(P).power, R.derive(Q).power); // no Renascer a força que ele tinha some do save
    let deep = 0; while (deep < 999 && curve(D.MOB_HP, 0.2 * (deep + 1)) <= LIM.deep * pow) deep++; // onde a vida do inimigo passa do que este poder derruba
    over(S, 'abyss', RA < 1 ? P.abyss : Math.max(P.abyss, co.depth, Math.min(deep, P.abyss + Math.floor(LIM.floors * hm))), 'abismo');
  }
  const TI = tierOf(Math.max(P.abyss, S.abyss)), reach = new Set(co.bosses.filter(b => !BOSSES[b].own)); for (let p = 0; p <= D.END; p++) if (p <= RA || p <= D.TOP && RA > 0 && p <= 0.2 * (Math.max(P.abyss, S.abyss) + 5)) { for (const b of D.PORTAL_BOSS[p]) reach.add(b); for (const M of D.MIS[p] || []) for (const b of [M.boss, M.rival, ...(M.duels || [])]) if (b && !BOSSES[b].own) reach.add(b); } for (const c of Object.values(CASTLES)) if (c.rank <= RA) for (const b of [c.boss, ...c.mids]) reach.add(b);
  const TB = Math.max(0, ...[...reach].map(b => Math.floor(BOSSES[b].t)));

  // itens: cada peça veio de saque (tempo) ou da loja (cash). Estrela conta como as cópias fundidas.
  const old = new Map(B.inv.map(i => [i.id, i])), own = i => { const z = old.get(i.id); return z?.k === i.k ? z : null; }, here = new Set(S.inv.map(i => i.id)), gone = B.inv.filter(i => !here.has(i.id)), U0 = born ? {} : x.u0 ||= units(P.inv, 'k'), free = k => ITEMS[k].src === 'Início' || k === 'luva' && !!S.flags.queda || k === 'coroacaida' && !!S.flags.ruina || k === 'primeiraluz' && !!S.flags.origem || k === 'ultimorank' && !!S.flags.lista, shop = k => !ITEMS[k].src && ITEMS[k].r <= RM;
  // O que a arma viva comeu desde o último save entra na conta como se ainda estivesse na mochila (V): precisa ter saído de lá, do saque ou da loja.
  const V = [], feed = i => i.f ? i.f.join() : '', meal = i => V.find(v => v.of === i), unfeed = i => { const z = own(i), v = meal(i); if (v) V.splice(V.indexOf(v), 1); i.plus = z?.plus || 0; for (const k of ['f', 'n', 'tw']) if (z?.[k]) i[k] = k === 'f' ? [...z.f] : z[k]; else delete i[k]; };
  for (const i of S.inv) if (i.f && feed(i) !== feed(own(i) || {})) V.push({ id: 'f:' + i.id, k: i.f[0], star: i.f[1], plus: i.plus, aff: [], of: i });
  for (const v of [...V]) if (ITEMS[v.k].r > TI && !free(v.k) && !gone.some(g => g.k === v.k)) { cut('itens'); unfeed(v.of); }
  const all = () => [...S.inv, ...V];
  const back = i => { if (i.of) return unfeed(i.of); const z = own(i); if (z && ITEMS[i.k].live) { unfeed(i); if (z.aw) i.aw = z.aw; else delete i.aw; i.star = z.star; i.aff = z.aff.map(a => [...a]); return; } const v = meal(i); if (v) V.splice(V.indexOf(v), 1); if (z) { i.star = z.star; i.plus = z.plus; if (z.aw) i.aw = z.aw; else delete i.aw; i.aff = z.aff.map(a => [...a]); } else S.inv.splice(S.inv.indexOf(i), 1); };
  for (const i of [...S.inv]) {
    const z = own(i); if (!z && ITEMS[i.k].r > TI && !free(i.k)) { cut('itens'); back(i); continue; }
    if (z?.aff.length ? JSON.stringify(z.aff) !== JSON.stringify(i.aff) : i.aff.length && z && z.star >= i.star) { cut('itens'); i.aff = z.aff.map(a => [...a]); }
    if (i.aff.some(a => a[1] > D.AFFIX[a[0]][2]) && !z?.aff.length && !gone.some(g => JSON.stringify(g.aff) === JSON.stringify(i.aff))) { cut('itens'); i.aff = i.aff.map(a => [a[0], Math.min(a[1], D.AFFIX[a[0]][2])]); }
    if (new Set(i.aff.map(a => a[0])).size < i.aff.length && !z) { cut('itens'); i.aff = i.aff.slice(0, 1); }
  }
  const base = i => { const z = own(i), g = !z || i.star > z.star ? gone.filter(q => q.k === i.k).map(q => q.plus) : []; return Math.min(i.plus, Math.max(z?.plus || 0, ...g)); };
  const baseAw = i => Math.min(i.aw || 0, Math.max(own(i)?.aw || 0, ...gone.map(q => q.aw || 0))), awake = i => { const c = { cash: 0, ess: 0 }; if (i.of) return c; for (let n = baseAw(i) + 1; n <= (i.aw || 0); n++) { const z = R.awCost(i, n); c.cash += z.cash * 0.4; c.ess += z.ess * 0.4; } return c; };
  const forge = i => { let { cash, ess } = awake(i); if (meal(i)) return { cash, ess }; const star = own(i)?.star || 0; for (let p = base(i); p < i.plus; p++) { const c = R.enhanceCost({ k: i.k, star, plus: p, f: i.f }); cash += c.cash; ess += c.ess; } return { cash, ess }; };
  const hi = Math.min(t, x.loose ? t : Math.max(0, st.time - p0.time) * 1.25 + 60, dK * 20 + dB * 60) / MIN, drops = Math.floor(LIM.items * hi) + co.items; // um abate só já pode soltar um item
  // quanto custou, no mínimo, o que apareceu na mochila (Infinity: não há de onde ter vindo)
  const bag = () => { const U = units(all(), 'k'), L = []; for (const k in U) if (!free(k)) { const n = U[k] - (U0[k] || 0); if (n > 0) L.push([shop(k) ? ITEMS[k].price : Infinity, n]); } L.sort((a, b) => b[0] - a[0]); let d = drops, c = 0; for (const [v, n] of L) { const u = Math.min(d, n); d -= u; if (n > u) c += v * (n - u); } return c; };
  const wealth = LIM.cash * curve(D.RUN_CASH, RM + 1.3), abCash = RM > 0 ? LIM.abCash * curve(D.RUN_CASH, 0.2 * Math.max(P.abyss, S.abyss)) : 0, best = x.best?.[TI] ?? ((x.best ||= [])[TI] = Math.max(...Object.values(ITEMS).filter(i => i.r <= TI && i.t !== 'r').map(i => i.price)));
  const cash = B.cash + Math.max(wealth, abCash) * hm * Math.max(bonus(B, 'cash'), bonus(S, 'cash')) * gain.cash + LIM.items * hm * best * 0.25 + co.cash * 1.02 + co.items * best * 0.75 + gone.reduce((s, i) => s + R.sellPrice(i), 0) + 5;
  const costs = () => bag() + all().reduce((s, i) => s + forge(i).cash, 0); let spent = costs();
  if (S.cash + spent > cash) {
    const news = all().filter(i => { const z = own(i); return !meal(i) && (!free(i.k) || i.of) && (!z || z.star < i.star || z.plus < i.plus || (z.aw || 0) < (i.aw || 0) || (z.tw || 0) < (i.tw || 0)); }).sort((a, b) => shop(a.k) - shop(b.k) || R.itemPrice(b) * (1 + b.plus) - R.itemPrice(a) * (1 + a.plus));
    while (S.cash + spent > cash) { if (spent < Infinity && S.cash > 0) { cut('cash'); S.cash = Math.max(0, Math.floor(cash - spent)); continue; } if (!news.length) break; cut('itens'); back(news.shift()); spent = costs(); }
  }

  // sombras: cada uma precisa de um boss vencido que ela conseguia alcançar
  const oz = new Map(B.shadows.map(z => [z.id, z])), Z0 = units(P.shadows, 'b'), was = z => { const q = oz.get(z.id); return q?.b === z.b ? q : null; }, bz = z => { const q = was(z); if (q) z.star = q.star; else S.shadows.splice(S.shadows.indexOf(z), 1); };
  for (const z of [...S.shadows]) if (!BOSSES[z.b].own && !was(z) && !Z0[z.b] && !sN[z.b] && !reach.has(z.b)) { cut('sombras'); bz(z); }
  const extra = () => { const Z = units(S.shadows, 'b'); let n = 0; for (const b in Z) if (!BOSSES[b].own) n += Math.max(0, Z[b] - (Z0[b] || 0) - (freed[b] || 0)); return n; }, room = Math.floor(bossN), more = b => many(S.souls)[b] - (sN[b] || 0) > 0, wait = () => { const o = many(S.souls); let n = 0; for (const b in o) n += Math.max(0, o[b] - (sN[b] || 0)); return n; };
  while (extra() + wait() > room && wait() || S.souls.some(z => more(z.b) && !reach.has(z.b))) { cut('sombras'); const i = S.souls.findLastIndex(z => more(z.b) && (!reach.has(z.b) || extra() + wait() > room)); S.souls.splice(i, 1); }
  if (extra() > room) { cut('sombras'); for (const z of S.shadows.filter(z => !BOSSES[z.b].own && (!was(z) || was(z).star < z.star)).sort((a, b) => b.star - a.star)) { if (extra() <= room) break; bz(z); } }

  // alma que não virou sombra virou recompensa
  const Z1 = units(S.shadows, 'b'), soulPay = k => Object.keys(freed).reduce((s, b) => s + R.absorbGain(b)[k] * Math.max(0, freed[b] - Math.max(0, (Z1[b] || 0) - (Z0[b] || 0))), 0), bossF = Math.max(0, bossN - wait());
  // essência
  const absorb = R.absorbGain([...reach].find(b => Math.floor(BOSSES[b].t) === TB) || 'golem'), kept = new Set(S.shadows.map(z => z.id)), lost = B.shadows.filter(z => !kept.has(z.id) && !BOSSES[z.b].own), TE = Math.max(RM + 1.3, 0.2 * Math.max(P.abyss, S.abyss));
  const ess = B.ess + LIM.ess * hm * 14 * Math.pow(Math.min(TE, RM + 6) + 1, 1.4) + co.ess * 1.02 + bossF * absorb.ess + soulPay('ess') + lost.reduce((s, z) => s + R.absorbGain(z.b).ess, 0) + dt.ess * (RM + 1) + (S.flags.queda && !P.flags.queda ? (v => { let c = 0; for (let l = 1; l < (v?.lv || 1); l++) c += R.shadowCost({ b: 'voce', lv: l }); return c; })(S.re === P.re && P.shadows.find(z => z.b === 'voce')) : 0) + 5;
  const lv0 = z => { const q = was(z); return Math.min(z.lv, Math.max(q?.lv || 1, ...(!q || q.star < z.star ? lost.filter(w => w.b === z.b).map(w => w.lv) : []))); }, train = z => { let s = 0; for (let l = lv0(z); l < z.lv; l++) s += R.shadowCost({ b: z.b, lv: l }); return s; };
  const used = () => S.shadows.reduce((s, z) => s + train(z), 0) + all().reduce((s, i) => s + forge(i).ess, 0); let ue = used();
  if (S.ess + ue > ess) { cut('ess'); S.ess = Math.max(0, Math.min(S.ess, Math.floor(ess - ue))); if (S.ess + ue > ess) for (const z of [...S.shadows].sort((a, b) => train(b) - train(a))) { if (S.ess + ue <= ess) break; z.lv = lv0(z); ue = used(); } if (S.ess + ue > ess) for (const i of all()) { if (forge(i).ess) { i.plus = base(i); if (baseAw(i)) i.aw = baseAw(i); else delete i.aw; if (i.of) i.of.plus = i.plus; } } }

  for (const k in S.col) if (!P.col[k] && ITEMS[k].r > (born ? Math.max(S.re > 2 ? D.RUI_LAST : D.TOP, TI) : TI) && !free(k) && !S.inv.some(i => i.k === k)) { cut('itens'); delete S.col[k]; }
  // conquistas: só com o contador batido
  let ach = 0; for (const a of D.ACHS) if (S.ach[a[0]] && !P.ach[a[0]]) { const v = a[3] === 'rank' ? Math.max(S.re > 2 ? D.LAST : S.re || P.re ? D.TOP : 0, RM) : R.achVal(S, a); if (v < a[4]) { cut('conquistas'); delete S.ach[a[0]]; } else ach += a[5]; }

  // gems: entradas conhecidas menos o que dá para ver que foi gasto
  let gems = P.gems + up * 3 + dt.gems + ach + Math.floor(bossF * absorb.gems) + soulPay('gems') + co.gems + g7, looks = 0;
  for (const k in S.looks) if (!P.looks[k]) { const [, a, b] = /^([a-z]+)(\d+)$/.exec(k), q = D.LOOK_REQ[a][b]; if (q.g) looks += q.g >= 200 ? Math.round(q.g * 0.07) * 10 : q.g; else if (!(q.x && x.xmas) && R.lookLock({ ...S, looks: {} }, a, +b)) { cut('visual'); delete S.looks[k]; } }
  let pots = 0; for (const k in S.pots) for (const j of [0, 1]) { const d = S.pots[k].u[j] - (P.pots[k]?.u[j] || 0); if (d > 0) pots += Math.floor(d * Math.min(...D.POTIONS[k].opts.slice(j * 2, j * 2 + 2).map(q => q[2] / q[1]))); }
  if (S.gems + looks + pots > gems) {
    cut('gems'); S.gems = Math.max(0, Math.min(S.gems, gems - looks - pots));
    if (looks + pots > gems) { for (const k in S.looks) if (!P.looks[k] && D.LOOK_REQ[/^[a-z]+/.exec(k)[0]][/\d+$/.exec(k)[0]].g) delete S.looks[k]; for (const k in S.pots) if (P.pots[k]) S.pots[k] = structuredClone(P.pots[k]); else delete S.pots[k]; S.gems = Math.min(S.gems, gems); }
  }
  // visual em uso sem ter sido liberado volta ao que era
  const wear = (o, z, k) => { const l = o[k] !== z[k] && R.lookLock(S, k, o[k]); if (l && l.g !== 0) { cut('visual'); o[k] = z[k]; } };
  for (const k in D.LOOK_REQ) if (k in S.look) wear(S.look, P.look, k); else if (k in S.prof) wear(S.prof, P.prof, k);
  return S;
}

const EMPTY = { n: 0, exp: 0, cash: 0, ess: 0, gems: 0, items: 0, kills: 0, bosses: [], floors: 0, depth: 0, perfect: 0, revives: 0, secs: 0, won: 0 };
const sum7 = (a, z) => ({ n: a.n + 1, L: Math.max(a.L, z.L), exp: a.exp + z.exp, cash: a.cash + z.cash, ess: a.ess + z.ess, king: a.king + (z.king || 0) });
// Soma o saque que o próprio servidor entregou no co-op: vale por inteiro, qualquer que seja o rank.
export function coSum(L) { const o = structuredClone(EMPTY); for (const z of L) { if (z.n7) { o.n7 = sum7(o.n7 || { n: 0, L: 0, exp: 0, cash: 0, ess: 0, king: 0 }, z.n7); continue; } o.n++; for (const k in EMPTY) if (k === 'bosses') o.bosses.push(...z.bosses || []); else if (k === 'depth') o.depth = Math.max(o.depth, z.depth || 0); else if (k !== 'n') o[k] += z[k] || 0; } return o; }

// prev: último save aceito. next: save novo, já limpo. secs: crédito de tempo.
// o.now/o.at: hora do servidor agora e no save anterior. o.co: saques de co-op (coSum). o.days: dias de visitante sem certificado. o.loose: sem conferir o tempo de jogo declarado.
// Devolve { S, notes, used, touched }: used = segundos do crédito que este save consumiu.
export function guard(prev, next, secs, o = {}) {
  const now = o.now ?? R.now(), at = o.at ?? now - secs * 1000, t = clamp(+secs || 0, 0, CREDIT_MAX), notes = new Set();
  let S = structuredClone(next); const dt = dates(prev, S, now, at, o), x = { co: o.co || EMPTY, dt, re: next.re, loose: o.loose, xmas: R.xmas(now) || R.xmas(at) };
  // tirar uma coisa pode derrubar outra que dependia dela: repete até nada mais sobrar
  let hit = !dt.same; if (hit) S = R.cleanSave(S, next.name);
  // recorde inventado no Abismo não pode servir de prova para a EXP: refaz a conta a partir do save original com o recorde já corrigido
  for (let i = 0; i < 4; i++) { const Q = structuredClone(S), n = new Set(); limits(prev, Q, t, { ...x }, k => n.add(k)); if (!n.has('abismo') || Q.abyss >= S.abyss) break; S.abyss = Q.abyss; hit = true; notes.add('abismo'); }
  for (let i = 0, more = true; more && i < 6; i++) { more = false; S = limits(prev, S, t, x, n => { notes.add(n); more = true; }); if (more) { hit = true; S = R.cleanSave(S, next.name); } }
  if (dt.late && notes.has('gems')) notes.add('data'); const touched = hit; if (!hit) S = next;
  // o menor tempo em que este save já caberia é o que ele gasta do saldo
  const fits = s => { try { limits(prev, S, s, x, () => { throw STOP; }); return true; } catch (e) { if (e === STOP) return false; throw e; } };
  let a = 0, b = t; if (fits(0)) b = 0; else for (let i = 0; i < 18 && b - a > Math.max(1, b * 0.02); i++) { const c = (a + b) / 2; if (fits(c)) b = c; else a = c; }
  return { S, notes: [...notes], used: b, touched };
}

// Voltar para uma cópia antiga: recompensas do dia e da semana e partidas pagas continuam como estão.
export function rewind(cur, old) {
  const S = R.cleanSave(old, cur.name); S.daily = cur.daily; S.wk = cur.wk; S.ran = [...cur.ran]; S.stats.weeks = Math.max(S.stats.weeks, cur.stats.weeks); return R.cleanSave({ ...S, saved: cur.saved }, cur.name);
}

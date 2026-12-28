// As telas do mundo novo: acampamento, mapa, a ficha de cada lugar, a escada dos ranks e o resultado da luta.
import * as D from './data.js';
import * as R from './rules.js';
import * as K from './kit.js';
import * as S from './sprites.js';
import * as N from './neo.js';
import * as X from './neorules.js';
import { POWER } from './power.js';
import * as App from './app.js';
import * as Lv from './lives.js';
import * as M7 from './neomap.js';
import { A, card } from './app.js';
import { sfx, buzz } from './audio.js';
import { play } from './play.js';
import { net } from './coop.js';
import { go, ui, save, draw, skin, nav, upd } from './screens.js';
import { tile7, bagScr, bestBtn } from './neobag.js';
import { n7 } from './neofilm.js';

const { ic, btn, bar, chip, cv, who, sheet, shut, toast, actions, $ } = K, { fmt } = R, { seal7 } = M7, { floor, max, min, round } = Math;
const B = k => D.BOSSES[k], Zz = () => A.S.neo, wide = () => $('#stage').classList.contains('land');
export { seal7 };
export const vir = (v, n = 1) => String(round(v * 10 ** n) / 10 ** n).replace('.', ',');

// ---------- cor da tela: a da família do rank ----------
let themed = '';
export function theme() {
  const Z = A.S?.neo, on = !!Z && ui.name !== 'title', e = $('#stage'); e.classList.toggle('neo', on); const id = on ? 'f' + N.famOf(Z.rk) : ''; if (id === themed) return; themed = id; const V = { panel: 0, deep: 0, slab: 0, slab2: 0, on: 0 }, set = (k, v) => v ? e.style.setProperty(k, v) : e.style.removeProperty(k);
  if (!on) { for (const k of [...Object.keys(V).map(k => '--f-' + k), '--b-dark', '--b-mint', '--mint', '--fam', '--fam2']) set(k); return; }
  const F = N.FAM[N.famOf(Z.rk)], c = F.c, d = F.c2, { panel, slab, button } = K.frames7, m = (a, b, t) => S.mix(a, b, t);
  set('--fam', c); set('--fam2', d); set('--mint', S.lite(c, 0.12)); set('--f-panel', panel(m('#232830', d, 0.14), m('#12151a', d, 0.05), m('#454c58', d, 0.3), c)); set('--f-deep', panel('#171a20', '#0c0e12', '#30353e', m('#5b626e', c, 0.3)));
  set('--f-slab', slab(m('#1a1e25', d, 0.08), m('#434a56', d, 0.3))); set('--f-slab2', slab(m('#2a303a', d, 0.16), m('#5f6876', c, 0.24))); set('--f-on', slab(m('#20242c', d, 0.55), c)); set('--b-dark', button(m('#39414e', d, 0.2), '#14171d', m('#7c8696', c, 0.2))); set('--b-mint', button(S.lite(c, 0.06), d, S.lite(c, 0.6)));
}

// ---------- nomes dos lugares ----------
const EYE = o => o.pl === 'rito' ? '#ff4a5a' : N.PLACES[o.pl].c;
export const placeName = o => o.pl === 'velho' ? 'A última luta do rei' : o.pl === 'rito' ? B(N.KING[o.k].b).n : o.pl === 'portal' ? N.KING[o.k].n : o.pl === 'castelo' ? `Castelo de ${B(N.KING[o.k].b).n}` : o.pl === 'pesadelo' ? `Pesadelo de ${B(N.KING[o.k].b).n}` : o.pl === 'caca' ? B(o.b).n : o.pl === 'colosso' || o.pl === 'mina' ? N.PLACES[o.pl].n : o.pl === 'tumulo' ? 'O Túmulo do Rei' : 'O Abismo';
export const biomeName = o => N.PLACES[o.pl]?.n || 'O traidor';
export const openText = r => { const o = r.neo, h = N.HEAT[o.heat || 0]; return o.pl === 'velho' ? 'Uns jovens vieram buscar a coroa' : o.pl === 'rito' ? B(N.KING[o.k].b).ttl : `Ameaça ${fmt(o.L)} <b style="color:${h.c}">${h.n}</b>`; };
export const wonText = r => ({ mina: 'Você saiu vivo', castelo: 'Castelo tomado', colosso: 'O gigante caiu', caca: 'Presa abatida', rito: 'De joelhos', pesadelo: 'Você acordou', tumulo: 'A tampa se abriu' })[r.neo.pl] || 'Vitória';
export const bioOf = o => ({ mina: N.LAND.mina, colosso: N.LAND.colosso, tumulo: N.LAND.tumulo, abismo: 8 })[o.pl] ?? (o.pl === 'caca' ? B(o.b)?.t ?? 0 : N.NB + (o.k || 0));
const bossOf = o => o.pl === 'castelo' ? N.KING[o.k].cap : o.pl === 'caca' ? o.b : o.pl === 'mina' ? 'capataz' : o.pl === 'colosso' ? 'titanico' : o.pl === 'rito' ? N.KING[o.k].b : o.pl === 'abismo' ? 'primeiro' : o.pl === 'tumulo' ? '' : N.KING[o.k].cap;

// ---------- escolha do lugar ----------
export const pk = { pl: 'portal', k: null, part: 'p', b: null, L: {} }; // L: o que ele escolheu na mão; sem nada, vale a ameaça justa
const fair = () => X.fairOf(A.S), reach = () => X.reach7(Zz()), Lof = pl => { const L = pk.L[pl] ?? fair(); return max(1, min(reach(), L)); };
const kOf = () => min(pk.k ?? X.kingsOpen(Zz()) - 1, X.kingsOpen(Zz()) - 1);
export const makeO = (pl = pk.pl) => ({ mode: 'neo', pl, k: ['portal', 'castelo', 'pesadelo'].includes(pl) ? kOf() : 0, L: Lof(pl), part: pk.part, b: pl === 'caca' ? X.wanted(Zz()).includes(pk.b) ? pk.b : X.wanted(Zz())[0] : undefined });
// O próximo passo que mais ajuda agora, com o motivo.
export function suggest(Z = Zz()) {
  const z = X.nextRank(Z), f = z.f, lim = reach(), J = fair(); if (X.riteReady(Z)) return { pl: 'rito', k: Z.king, L: N.RITE[Z.king], why: 'Ele sabe que você voltou' };
  if (f && !z.okF && N.PLACES[f[0]] && X.placeOpen(Z, f[0]) && f[1] <= lim && N.heatOf(f[1], J) < 3) return { pl: f[0], L: f[1], why: `Falta para ${N.rankName(z.i)}` };
  for (const [t, n] of [['e', 'elmo'], ['m', 'manoplas']]) if (!Z.eq[t] && X.placeOpen(Z, 'colosso')) return { pl: 'colosso', part: t, L: min(lim, J), why: `Você ainda está sem ${n}` };
  if (Z.eq.r.filter(Boolean).length < 3 && X.placeOpen(Z, 'castelo')) return { pl: 'castelo', L: min(lim, J), why: 'Tem lugar para mais uma relíquia' };
  if (Z.act.length < N.slotsAt(Z.rk) && X.placeOpen(Z, 'caca')) return { pl: 'caca', L: min(lim, J), why: 'Tem lugar para mais um poder' };
  return { pl: 'portal', L: min(lim, J), why: z.okL ? 'Fique mais forte' : `Falta nível para ${N.rankName(z.i)}` };
}

// ---------- acampamento ----------
const reqs = z => `<ul class="rq">${`<li class="${z.okL ? 'ok' : ''}">${ic(z.okL ? 'check' : 'up')}Nível ${fmt(z.l)}</li>`}${z.f ? `<li class="${z.okF ? 'ok' : ''}">${ic(z.okF ? 'check' : N.PLACES[z.f[0]]?.i || (z.f[0] === 'rito' ? 'skull' : z.f[0] === 'q' ? 'star' : 'claw'))}${X.featText(z.f)}</li>` : ''}</ul>`;
const JI = { gems: 'gems', eter: 'eter', frag: 'frag', ess: 'ess' };
const jobs = Z => `<div class="jb7">${X.fillJobs(Z).map((j, i) => { const ok = j.n >= j.g; return `<button class="${ok ? 'ok' : ''}" data-a="${ok ? 'n7job' : 'n7jobI'}" data-v="${i}"><b>${X.jobText(j)}</b>${ok ? `<em>Receber</em>` : bar(j.n, j.g, '', `${fmt(floor(j.n))}/${fmt(j.g)}`)}<small>${ic(JI[j.r])}${fmt(j.v)}</small></button>`; }).join('')}</div>`;
function hub() {
  const s = A.S, Z = s.neo, st = X.derive7(s), z = X.nextRank(Z), q = suggest(Z), rite = q.pl === 'rito';
  return `<header class="top"><button class="ava" data-a="go" data-v="profile" aria-label="Seu perfil">${cv('face:me')}</button><div class="who"><b class="cut">${who(s.name)}</b><small>Nv. ${fmt(Z.lvl)} · ${ic('ult')} ${fmt(st.power)}</small>${bar(Z.exp, N.expNeed(Z.lvl))}</div><button class="sl7" data-a="go" data-v="ranks" aria-label="Ranks">${seal7(Z.rk, 2.7)}</button><div class="wallet"><div>${chip('cash', fmt(Z.cash))}${chip('gems', fmt(s.gems))}</div><div>${chip('ess', fmt(Z.ess))}${chip('eter', fmt(Z.eter))}</div></div></header>
  <div class="side"><button data-a="go" data-v="quests">${ic('quest')}Missões${R.pending(s) ? '<i class="dot"></i>' : ''}</button><button data-a="go" data-v="look">${ic('edit')}Visual</button><button data-a="news">${ic('notes')}Notas</button><button data-a="go" data-v="conf">${ic('gear')}Ajustes</button></div>
  <div class="goal g7">${upd()}${z.ok ? `<button class="rk7 ok" data-a="n7rank">${seal7(z.i, 3.1)}<span class="grow"><small>Está pronto</small><b>${N.rankName(z.i)}</b><small>${N.FAM[N.famOf(z.i)].d}</small></span><em>Subir</em></button>` : `<button class="rk7" data-a="go" data-v="ranks">${seal7(z.i, 3.1)}<span class="grow"><small>Próximo rank</small><b>${N.rankName(z.i)}</b>${reqs(z)}</span></button>`}
  ${jobs(Z)}
  <button class="go7 ${rite ? 'rite' : ''}" data-a="${rite ? 'n7rite' : 'n7sug'}" style="--c:${rite ? '#ff4a5a' : N.PLACES[q.pl].c}">${cv(`land:${bioOf({ ...q, k: q.k ?? X.kingsOpen(Z) - 1, b: X.wanted(Z)[0] })}:${rite ? N.KING[q.k].b : ''}`)}<span><small>${q.why}</small><b>${rite ? B(N.KING[q.k].b).n : N.PLACES[q.pl].n}</b><i>${rite ? B(N.KING[q.k].b).ttl : `Ameaça ${fmt(q.L)} · ${N.PLACES[q.pl].g}`}</i></span><em>${ic('sword')}</em></button></div>${nav('hub')}`;
}
actions.n7sug = () => { const q = suggest(); pk.L[q.pl] = q.L === min(reach(), fair()) ? undefined : q.L; if (q.part) pk.part = q.part; pk.k = null; actions.place(q.pl); };
actions.n7job = i => { const j = X.handIn(A.S, +i); if (j) { save('claim'); toast(`+${fmt(j.v)} ${{ gems: 'gems', eter: 'de éter', frag: 'fragmentos', ess: 'de essência' }[j.r]}`, 'gold'); } };
actions.n7jobI = i => { const j = Zz().jobs[i], p = N.PLACES[j.k] ? j.k : j.k === 'veio' ? 'mina' : j.k === 'eat' ? 'caca' : null; sheet(`<h2>Encomenda</h2><p class="lead">${X.jobText(j)}</p><div style="margin:.7rem 0">${bar(j.n, j.g, 't gold', `${fmt(floor(j.n))} de ${fmt(j.g)}`)}</div><p class="lead">Paga ${ic(JI[j.r])} <b class="gold">${fmt(j.v)}</b>. Não tem prazo: ela espera por você.</p><div class="row" style="margin-top:.8rem">${btn(`Trocar <span class="price">${ic('gems')}5</span>`, 'n7swap', { v: i, off: A.S.gems < 5 })}${p ? btn('Ir', 'place', { v: p, c: 'red', i: 'sword' }) : ''}</div>`, { c: 'small' }); };
actions.n7swap = i => { if (X.swapJob(A.S, +i)) { shut(true); save('coin'); } };

// ---------- ranks ----------
function ranks() {
  const Z = Zz(), z = X.nextRank(Z), F = N.famOf(Z.rk), L = [...Array(31).keys()]; if (Z.rk > 29) L.splice(30, 1, ...Array.from({ length: 4 }, (_, i) => max(30, Z.rk - 1) + i));
  const row = i => { const f = N.featOf(i), own = i <= Z.rk, nx = i === z.i, up = N.slotsAt(i) > N.slotsAt(i - 1); return `<div class="rkr ${own ? 'own' : ''} ${i === Z.rk ? 'me' : ''} ${nx ? 'nx' : ''}" style="--c:${N.rankCol(i)}">${seal7(i, 2.5)}<span class="grow"><b>${N.rankName(i)}</b>${own ? `<small>${i === Z.rk ? 'Você está aqui' : 'Conquistado'}</small>` : nx ? reqs(z) : `<small>Nível ${fmt(N.rankLvl(i))}${f ? ` · ${X.featText(f)}` : ''}</small>`}</span><span class="pz7">${ic('gems')}${N.rankGems(i)}${up ? `<small>${ic('claw')}+1 poder</small>` : ''}</span></div>`; };
  const G = {}; for (const i of L) (G[N.famOf(i)] ||= []).push(i);
  return `${skin}<header class="head"><button class="rnd" data-a="back" aria-label="Voltar">${ic('back')}</button><h1 class="cut">Ranks</h1></header><div class="body rks"><div class="rkh" style="--c:${N.rankCol(Z.rk)}">${seal7(Z.rk, 6.4)}<div><h2>${N.rankName(Z.rk)}</h2><p>${N.FAM[F].d}</p><small>+${vir((N.rankK(Z.rk) - 1) * 100, 0)}% de ataque pelo rank</small></div>${z.ok ? btn(`Subir para ${N.rankName(z.i)}`, 'n7rank', { c: 'gold big', k: 'w100' }) : ''}</div><p class="lead rkt">Os ranks antigos morreram com o rei. Estes foram inventados por quem tem medo de você. Depois do Divino vem o Eterno, e o Eterno não termina.</p>${Object.entries(G).map(([f, l]) => `<section style="--c:${N.FAM[f].c}"><h3><i></i>${N.FAM[f].n}<small>${N.FAM[f].d}</small></h3>${l.map(row).join('')}</section>`).join('')}</div>`;
}
actions.n7rank = () => {
  const o = N.famOf(Zz().rk), r = X.ascend(A.S); if (!r) return; const fam = N.famOf(r.i) !== o, c = N.rankCol(r.i), z = X.nextRank(Zz()), up = N.slotsAt(r.i) > N.slotsAt(r.i - 1); App.commit(); theme(); draw(true); net.card?.(); sfx('rank'); buzz([60, 60, 160]);
  sheet(`<div class="asc7 ${fam ? 'fam' : ''}" style="--c:${c}"><i></i>${seal7(r.i, 8.4)}<h2>${N.rankName(r.i)}</h2><p>${N.FAM[N.famOf(r.i)].d}</p><ul><li>${ic('gems')}+${r.g} gems</li><li>${ic('sword')}+6% de ataque</li>${up ? `<li>${ic('claw')}Mais um poder aceso</li>` : ''}</ul></div>${z.ok ? btn(`Subir para ${N.rankName(z.i)}`, 'n7rank', { c: 'gold big', k: 'w100' }) : btn('Continuar', 'shut', { c: 'mint big', k: 'w100' })}`, { c: 'small', w: 'mid' });
};

// ---------- mapa ----------
K.painters.w7 = (c, w, h) => { const Z = Zz(); M7.worldMap(c, w, h, openOf(Z), Z.king); };
K.painters.mk7 = (c, w, h, k, t, on) => { const q = min(w / 124, h / 112); c.save(); c.translate(w / 2, h - 17 * q); c.scale(q, q); if (on === '0') c.filter = 'none'; M7.landmark(c, k, t, { want: X.wanted(Zz()) }); c.restore(); if (on === '0') { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(28,36,43,.8)'; c.fillRect(0, 0, w, h); c.restore(); } };
const openOf = Z => [...Array(X.kingsOpen(Z)).keys(), ...N.PK.filter(p => X.placeOpen(Z, p))].join(',');
function map7() {
  const Z = Zz(), wd = wide(), ks = X.kingsOpen(Z), rite = X.riteReady(Z);
  const node = n => { const [x, y] = M7.spot(n, wd), k = n[0], king = typeof k === 'number', ok = king ? k < ks : X.placeOpen(Z, k), P = !king && N.PLACES[k], down = king && k < Z.king, hot = king && rite && k === Z.king, C = king ? N.KING[k].c : P.c; return `<button class="nd7 ${ok ? '' : 'off'} ${hot ? 'hot' : ''} ${king ? 'kg' : ''}" style="left:${x * 100}%;top:${y * 100}%;--c:${C}" data-a="${king ? 'n7king' : 'place'}" data-v="${k}">${cv(`mk7:${k}:${ok ? 1 : 0}`, '', ok)}<span><b>${king ? N.KING[k].n : P.n}</b><small>${!ok ? `${ic('lock')}${king ? `Depois de ${B(N.KING[k - 1].b).n}` : `Nível ${P.at}`}` : king ? down ? `${ic('check')}${B(N.KING[k].b).n} caiu` : hot ? `${B(N.KING[k].b).n} espera você` : `Reino de ${B(N.KING[k].b).n}` : P.g}</small></span></button>`; };
  return `<header class="head hd7"><button class="rnd" data-a="back" aria-label="Voltar">${ic('back')}</button><h1 class="cut">Mapa</h1><div class="wallet">${chip('eter', fmt(Z.eter))}${chip('gems', fmt(A.S.gems))}</div></header><div class="body map7 ${wd ? 'wd' : ''}"><div class="in7">${cv('w7')}${M7.NODES.map(node).join('')}<button class="wk7" data-a="go" data-v="week">${cv(`boss:${R.weekBoss()}:-`)}<span><b>Boss da semana</b><small>${A.S.wk?.pay ? `${ic('check')}Prêmio recebido` : `${ic('gems')}${D.WEEK_PAY.boss} de prêmio`}</small></span></button></div></div>${nav('gates')}`;
}
let lastSpot = null;
export function after() { // o mapa abre onde ele parou da última vez
  if (ui.name !== 'gates') return; const b = $('#screen .map7'); if (!b) return; const wd = wide(), n = M7.NODES.find(n => String(n[0]) === String(lastSpot ?? X.kingsOpen(Zz()) - 1)) || M7.NODES[1], [x, y] = M7.spot(n, wd), I = b.firstElementChild; if (wd) b.scrollLeft = x * I.clientWidth - b.clientWidth / 2; else b.scrollTop = y * I.clientHeight - b.clientHeight * 0.55;
}
actions.n7king = k => { k = +k; const Z = Zz(); if (k >= X.kingsOpen(Z)) return toast(`${B(N.KING[k - 1].b).n} ainda está de pé`, 'bad'); lastSpot = k; pk.k = k; if (!['portal', 'castelo', 'pesadelo'].includes(pk.pl)) pk.pl = 'portal'; if (!X.placeOpen(Z, pk.pl)) pk.pl = 'portal'; placeSheet(); };
actions.place = v => { const Z = Zz(); if (!X.placeOpen(Z, v)) return toast(`Abre no nível ${N.PLACES[v].at}`, 'bad'); pk.pl = v; if (!['portal', 'castelo', 'pesadelo'].includes(v)) lastSpot = v; placeSheet(); };

// ---------- ficha do lugar ----------
const pool = o => o.pl === 'portal' ? N.WEAPONS[o.k] : o.pl === 'castelo' ? N.RELICS[o.k] : o.pl === 'pesadelo' ? N.LIVES : o.pl === 'colosso' ? [...N.PIECES[o.part].filter(k => D.ITEMS[k].kg < X.kingsOpen(Zz())), 'calo'] : N.ODD[o.pl] ? [N.ODD[o.pl]] : [];
const zones = (a, b, J) => { const P = [], at = h => { let lo = a, hi = b; if (N.heatOf(b, J) < h) return b; while (hi - lo > 1) { const m = floor((lo + hi) / 2); if (N.heatOf(m, J) < h) lo = m; else hi = m; } return hi; }; let p = 0; for (let h = 0; h < 5; h++) { const e = h < 4 ? (at(h + 1) - a) / max(1, b - a) * 100 : 100; if (e > p) P.push(`${N.HEAT[h].c} ${p}% ${e}%`); p = max(p, e); } return `linear-gradient(90deg,${P.join(',')})`; };
const span = () => { const r = reach(), J = fair(); return [r > 30 ? max(1, floor(min(J, r) * 0.5)) : 1, r, J]; };
function threat(o) { // o miolo muda enquanto o dedo arrasta; o resto da ficha fica parado
  const s = A.S, J = fair(), h = N.heatOf(o.L, J), H = N.HEAT[h], pw = X.power7(s), need = N.powAt(o.L), luck = X.derive7(s).luck * (1 + N.heatPay[h]), W = N.rarOdds(o.L, luck), best = Zz().best[o.pl] || 0, gear7 = !['mina', 'caca', 'abismo'].includes(o.pl);
  return `<div class="th7" style="--c:${H.c}"><button data-a="n7L" data-v="-1" aria-label="Menos">−</button><div><small>${o.pl === 'abismo' ? 'Começar na ameaça' : 'Ameaça'}</small><b>${fmt(o.L)}</b><em>${H.n}</em></div><button data-a="n7L" data-v="1" aria-label="Mais">+</button></div>
  <p class="nd">O mundo espera <b>${fmt(need)}</b> de poder. Você tem <b class="${pw >= need * 0.8 ? 'mint' : 'bad'}">${fmt(pw)}</b>.${h > 1 ? ` <span class="gold">+${N.heatPay[h] * 100}% de prêmio e sorte pelo risco.</span>` : ''}${best ? ` <span class="dim">Seu recorde aqui: ${fmt(best)}.</span>` : ''}</p>
  ${gear7 ? `<div class="od7">${N.RAR.map((r, i) => W[i] > 0.0004 ? `<i style="--c:${r.c};flex:${max(0.06, Math.sqrt(W[i]))}"><b>${W[i] >= 0.1 ? round(W[i] * 100) : vir(W[i] * 100)}%</b><small>${r.n}</small></i>` : '').join('')}</div>` : ''}`;
}
function placeSheet(keep) {
  const s = A.S, Z = s.neo, pl = pk.pl, o = makeO(), P = N.PLACES[pl], kg = ['portal', 'castelo', 'pesadelo'].includes(pl), Kg = N.KING[o.k], [a, b, J] = span(), rite = kg && o.k === Z.king && Z.king < 6, au = X.auto7(Z, o), y = keep ? $('#sheet .card')?.scrollTop : 0;
  const seg = kg ? `<div class="seg s7g">${['portal', 'castelo', 'pesadelo'].map(p => `<button class="${p === pl ? 'on' : ''}" data-a="n7pl" data-v="${p}" ${X.placeOpen(Z, p) ? '' : 'disabled'}>${ic(N.PLACES[p].i)}${X.placeOpen(Z, p) ? N.PLACES[p].n : `Nível ${N.PLACES[p].at}`}</button>`).join('')}</div>` : '';
  const pick = pl === 'caca' ? `<div class="wn7">${X.wanted(Z).map(k => { const p = Z.pw[k], E = N.ELEM[N.elemOf(k)]; return `<button class="${k === o.b ? 'on' : ''}" data-a="n7b" data-v="${k}" style="--c:${E[1]}"><small>Procurado</small>${cv(`boss:${k}:-`)}<b>${B(k).n}</b><em>${E[0]}</em><i>${p ? `Você tem ${p.n}` : 'Poder novo'}</i></button>`; }).join('')}</div>` : pl === 'colosso' ? `<div class="pt7">${Object.entries(N.PARTS).map(([k, q]) => { const w = X.gear(Z, Z.eq[k]); return `<button class="${k === o.part ? 'on' : ''}" data-a="n7part" data-v="${k}">${cv(`item:${N.PIECES[k][0]}:0`)}<span><b>${q.n}</b><small>${q.g}${w ? ` · a sua é nível ${fmt(w.L)}` : ' · você não tem'}</small></span></button>`; }).join('')}</div>` : '';
  const L = pool(o), tomb = pl === 'tumulo' ? `<p class="lead">${X.buried(s).length ? `Ainda há <b class="gold">${fmt(X.buried(s).length)}</b> peças suas enterradas aqui. Cada vitória devolve uma, já na força da ameaça que você venceu.` : 'Você já levou tudo o que era seu. Agora ele devolve cópias mais fortes.'}</p>` : '';
  sheet(`<div class="hero-land h7" style="--c:${P.c}">${pl === 'pesadelo' ? cv(`nland:${bioOf(o)}:${bossOf(o)}`, '', 1) : cv(`land:${bioOf(o)}:${bossOf(o)}`, '', 1)}<h2>${kg ? Kg.n : pl === 'caca' ? P.n : placeName(o)}</h2><span class="gv7">${ic(P.i)}${P.g}</span></div>${seg}<p class="lead">${P.d}</p>${tomb}
  ${rite ? riteRow(Z) : ''}${pick}<div id="th7">${threat(o)}</div><input class="rg7" type="range" min="${a}" max="${b}" value="${o.L}" style="--z:${zones(a, b, J)}" data-rg7 aria-label="Ameaça"><div class="row qk7"><button data-a="n7fair">Justo <b>${fmt(min(J, b))}</b></button><button data-a="n7max">Máximo <b>${fmt(b)}</b></button></div>
  ${L.length ? `<div class="sec">${L.length > 1 ? 'Pode cair' : 'Relíquia rara daqui'}</div><div class="grid dr7">${L.map(k => tile7({ k, q: (Z.col[k] || 1) - 1 }, { cat: 1, ct: Z.ct?.k === k, off: !Z.col[k] })).join('')}</div>` : ''}
  ${au ? `<div class="aut-row">${ic('auto')}<span class="grow"><b>Luta automática liberada</b><small>Você já venceu esta ameaça. Toque em AUTO na luta.</small></span></div>` : `<p class="hint">${ic('auto')} O automático libera aqui depois que você vencer esta ameaça uma vez.</p>`}
  <div class="row">${btn('Grupo', 'n7coop', { i: 'people' })}${btn('Entrar', 'n7go', { c: 'red', i: 'sword' })}</div>`, { c: 'pl7' }); if (y) $('#sheet .card').scrollTop = y;
  $('#sheet [data-rg7]').oninput = e => { pk.L[pl] = +e.target.value; $('#th7').innerHTML = threat(makeO()); };
}
const riteRow = Z => { const k = Z.king, b = N.KING[k].b, rdy = X.riteReady(Z), i = k * 5 + 5; return `<div class="lrow rt7"><span class="pic">${cv(`boss:${b}:-`)}</span><span class="grow"><b>${B(b).n}</b><small>${rdy ? N.KING[k].was : `Aparece quando você for ${N.rankName(i - 1)} no nível ${fmt(N.rankLvl(i))}`}</small></span>${rdy ? btn('Enfrentar', 'n7rite', { c: 'red', k: 'sm' }) : ic('lock')}</div>`; };
actions.n7pl = v => { pk.pl = v; placeSheet(); }; actions.n7b = v => { pk.b = v; placeSheet(1); }; actions.n7part = v => { pk.part = v; placeSheet(1); };
const setL = L => { const b = reach(); pk.L[pk.pl] = L == null ? undefined : max(1, min(b, L)); const e = $('#sheet [data-rg7]'), o = makeO(); if (e) { if (o.L < +e.min) e.min = o.L; e.value = o.L; } $('#th7').innerHTML = threat(o); sfx('tick'); };
actions.n7L = v => { const L = Lof(pk.pl); setL(L + +v * max(1, floor(L * 0.02))); }; actions.n7fair = () => setL(null); actions.n7max = () => setL(reach());
actions.n7go = () => { const o = makeO(); shut(true); play.start(o); };
actions.n7coop = () => { const o = makeO(); actions.coopGo({ mode: 'neo', z: { pl: o.pl, k: o.k, L: o.L, part: o.part, b: o.b } }); };
actions.n7rite = () => {
  const Z = Zz(), k = Z.king, b = N.KING[k].b, L = N.RITE[k], h = N.heatOf(L, fair()), H = N.HEAT[h]; if (!X.riteReady(Z)) return;
  sheet(`<div class="hero-land h7 rit">${cv(`land:${N.NB + k}:${b}`, '', 1)}<h2>${B(b).n}</h2><span class="gv7">${B(b).ttl}</span></div><p class="was7">${N.KING[k].was}</p><p class="now7">${N.KING[k].now}</p><p class="nd">Ameaça ${fmt(L)} <b style="color:${H.c}">${H.n}</b>. O mundo espera <b>${fmt(N.powAt(L))}</b> de poder. Você tem <b class="${h < 3 ? 'mint' : 'bad'}">${fmt(X.power7(A.S))}</b>.</p><ul class="pz8"><li>${ic('claw')}O poder dele: ${N.ELEM[N.elemOf(b)][0]}</li><li>${ic('star')}Duas peças Lendárias ou melhores</li>${k < 5 ? `<li>${ic('map')}A estrada para ${N.KING[k + 1].n}</li>` : `<li>${ic('crown')}O que ficou na sua cadeira</li>`}<li>${ic('up')}Os ranks da família ${N.FAM[k + 1].n}</li></ul><p class="dim" style="font-weight:600">Só você contra ele. Ninguém mais luta esta.</p><div class="row" style="margin-top:.7rem">${btn('Ainda não', 'shut')}${btn('Enfrentar', 'n7riteGo', { c: 'red', i: 'sword' })}</div>`, { c: 'pl7' });
};
actions.n7riteGo = () => { const k = Zz().king; shut(true); play.start({ mode: 'neo', pl: 'rito', k, L: N.RITE[k] }); };

// ---------- depois da luta ----------
const own = k => D.MOBS.propertyIsEnumerable(k) || D.BOSSES.propertyIsEnumerable(k);
export function bank(won, x, o) {
  const s = A.S, Z = s.neo, L = x.loot, t = s.stats; R.rollDaily(s, !!A.acc); R.rollWeek(s, !!A.acc); const rid = x.run?.rid; if (rid) { if (App.markPaid) App.markPaid(rid); else s.ran = [...s.ran, rid].slice(-20); }
  const before = { lvl: Z.lvl, exp: Z.exp, best: Z.best[o.pl] || 0 }, sum = Object.values(L.kills).reduce((a, b) => a + b, 0), g = X.bank7(s, o, won, L), abi = o.pl === 'abismo';
  t.kills += sum; t.bosses += L.bosses.length; t.perfect += L.perfect; t.revives += L.revives || 0; t.runs++; t.time += round(x.secs); if (x.n > 1 && won) { t.coop++; Z.st.coop++; } Z.st.time += round(x.secs); for (const k in L.kills) if (own(k)) s.codex[k] = (s.codex[k] || 0) + L.kills[k];
  for (const [k, n] of [['kill', sum], ['skill', L.skills], ['perfect', L.perfect], ['floor', abi ? L.floors : won && o.pl === 'castelo' ? 5 : 0], ['portal', won && o.pl !== 'rito' ? 1 : 0], ['boss', L.bosses.length], ['shadow', g.pw.length], ['coop', won && x.n > 1 ? 1 : 0]]) if (n) R.track(s, k, n);
  if (won) s.flags.tut = 1; X.fillJobs(Z); App.commit(); return { ...g, before, kills: sum, rec: (Z.best[o.pl] || 0) > before.best && o.pl !== 'rito' ? Z.best[o.pl] : 0 };
}
export const finale = (won, o, g, next) => won && o.pl === 'rito' && g.king && n7.king?.(o.k, next) || next();
const clock = s => `${floor(s / 60)}:${String(floor(s % 60)).padStart(2, '0')}`;
let last = null; // a tela de resultado que está aberta
export function results(f, q) {
  const { won, x, g, o, co } = q, s = A.S, Z = s.neo, L = x.loot, abi = o.pl === 'abismo', ok = won || abi, z = X.nextRank(Z), up = Z.inv.length && X.wearBest(s, 1), lift = up > 1.004; last = q;
  const T = o.pl === 'rito' ? won ? B(N.KING[o.k].b).n : 'Outra vez não' : abi ? `Andar ${L.floors || 0}` : won ? wonText({ neo: o }) : x.note ? 'Retirada' : 'Você caiu', r7 = [...g.items].sort((a, b) => b.q - a.q || X.itemK(b) - X.itemK(a)), nx = min(reach(), max(o.L + 1, round(o.L * 1.04)));
  f.className = 'full res r7'; f.innerHTML = `${cv(`${o.pl === 'pesadelo' ? 'nland' : 'land'}:${bioOf(o)}:${x.run.lastBoss && B(x.run.lastBoss) ? x.run.lastBoss : bossOf(o)}`, 'rl', o.pl === 'pesadelo')}<div class="rs"></div><div class="in"><div style="flex:1;min-height:1rem"></div><h1 class="${ok ? 'gold' : ''} ${T.length > 11 ? 'long' : ''}">${T}</h1><p class="sub">${[o.pl === 'rito' ? won ? 'Ele não vai se levantar de novo' : N.KING[o.k].now : `${biomeName(o)} · ameaça ${fmt(o.L)}`, clock(x.secs), `${fmt(g.kills)} ${g.kills === 1 ? 'abate' : 'abates'}`, x.n > 1 ? `${x.n} caçadores` : ''].filter(Boolean).join(' · ')}${g.rec ? `<br><b class="mint">${abi ? 'Mais fundo do que nunca' : 'Sua maior ameaça aqui'}: ${fmt(g.rec)}</b>` : ''}</p>
  <div class="loot l7">${[['cash', g.cash, 'moedas'], ['up', round(g.exp), 'EXP'], ['ess', g.ess, 'essência'], ['eter', g.eter, 'éter']].filter(q => q[1] > 0).map(([k, v, n]) => `<div>${ic(k)}<b data-n="${v}">0</b><small>${n}</small></div>`).join('')}</div>
  <div class="box deep"><div class="row"><b class="grow">Nível <span id="rl">${fmt(g.before.lvl)}</span></b>${g.up ? `<span class="tag gold">${ic('up')} +${g.up} ${g.up > 1 ? 'níveis' : 'nível'}</span>` : ''}${g.p1 > g.p0 ? `<span class="tag mint">+${fmt(g.p1 - g.p0)} de poder</span>` : ''}</div><div class="bar t" style="margin-top:.35rem"><i id="rx"></i></div>${g.lv.skills.length ? `<p class="ns7">${ic(g.lv.skills.at(-1))}${g.lv.skills.length > 1 ? `${g.lv.skills.length} habilidades voltaram à sua memória: ` : 'Voltou à sua memória: '}<b>${g.lv.skills.slice(-3).map(k => D.SKILLS[k].n).join(', ')}</b></p>` : ''}</div>
  ${z.ok ? `<button class="rk7 ok" data-a="n7rank">${seal7(z.i, 3)}<span class="grow"><small>Está pronto</small><b>${N.rankName(z.i)}</b></span><em>Subir</em></button>` : ''}
  ${g.old ? `<div class="old7">${tile7(g.old, {})}<span class="grow"><small>${g.old.king ? 'Isto era seu' : 'O túmulo devolveu'}</small><b>${X.nameOf(g.old)}</b><small style="color:${N.RAR[g.old.q].c}">${N.RAR[g.old.q].n} · nível ${fmt(g.old.L)}</small></span></div>` : ''}
  ${g.pw.length ? `<div class="sec">Devorado</div><div class="ea7">${g.pw.slice(0, 6).map(p => { const E = N.ELEM[N.elemOf(p.b)], w = Z.pw[p.b]; return `<button data-a="pw7" data-v="${p.b}" style="--c:${E[1]}">${cv(`boss:${p.b}:-`)}<span><b>${N7P(p.b)}</b><small>${p.first ? 'Poder novo' : `Cópia ${w?.n || 1}, a próxima estrela pede ${N.nextStar(w?.n || 1)}`}</small></span></button>`; }).join('')}</div>` : ''}
  ${r7.length ? `<div class="sec">Encontrado</div><div class="grid rv7">${r7.slice(0, 20).map((i, n) => tile7(i, { up: X.gear(Z, i.id) && X.gainOf(s, i) > 0, nw: i.first, d: min(n, 9) * 0.07 })).join('')}</div>` : ''}${g.melted ? `<p class="dim">Bolsa cheia: ${g.melted} ${g.melted > 1 ? 'peças viraram' : 'peça virou'} ${fmt(g.frag)} fragmentos.</p>` : ''}
  ${g.ct ? `<div class="aut-row new">${ic('check')}<span class="grow"><b>O contrato rendeu</b><small>${D.ITEMS[g.ct].n}</small></span></div>` : Z.ct && N.whereOf(Z.ct.k)?.[0] === o.pl ? `<p class="hint">Contrato por ${D.ITEMS[Z.ct.k].n}: faltam ${Z.ct.n} ${Z.ct.n > 1 ? 'lutas' : 'luta'}.</p>` : ''}
  ${lift ? `<div id="b7">${bestBtn(up)}</div>` : ''}
  ${x.table && x.n > 1 ? `<div class="sec">Grupo</div>${x.table.map((t, i) => `<div class="seat"><b style="width:1.4rem" class="${i ? 'dim' : 'gold'}">${i + 1}</b><span class="grow"><b>${who(t.name)}</b><small>${t.kills} abates${t.rev ? ` · levantou ${t.rev}` : ''}</small></span><b class="num">${fmt(t.dmg)}</b></div>`).join('')}` : ''}
  <div class="acts">${won && !co && o.pl !== 'rito' && nx > o.L ? btn(`Ameaça ${fmt(nx)} <small style="color:inherit">${N.HEAT[N.heatOf(nx, fair())].n}</small>`, 'n7nx', { v: nx, c: 'gold', i: 'up' }) : ''}<div class="row">${btn(co ? 'Voltar' : 'Mapa', 'n7out', { i: co ? 'back' : 'map' })}${co || o.pl === 'rito' && won ? '' : btn(ok ? 'De novo' : 'Tentar de novo', 'n7again', { c: 'red', i: 'sword' })}</div></div></div>`;
  K.paint(f); $('.in', f).scrollTop = 0; sfx(ok ? 'claim' : 'back'); if (g.up) setTimeout(() => sfx('level'), 700); if (r7[0]?.q > 2) setTimeout(() => { sfx('loot' + min(4, r7[0].q)); buzz([40, 40, 90]); }, 450); count(g, Z);
}
const N7P = b => POWER[b].n;
function count(g, Z) {
  const E = [...document.querySelectorAll('#full [data-n]')], t1 = performance.now(), q0 = g.before.exp / N.expNeed(g.before.lvl), q1 = Z.lvl - g.before.lvl + Z.exp / N.expNeed(Z.lvl); let last = -1;
  const f = () => { const k = min(1, (performance.now() - t1) / 1100), u = 1 - (1 - k) ** 3; for (const e of E) e.textContent = fmt(+e.dataset.n * u); const q = q0 + (q1 - q0) * u, b = $('#rx'), l = $('#rl'); if (!b) return; b.style.transition = 'none'; b.style.width = (q % 1) * 100 + '%'; l.textContent = fmt(g.before.lvl + floor(q + 1e-6)); const n = floor(k * 10); if (n !== last && k < 1) { last = n; sfx('tick'); } if (k < 1) requestAnimationFrame(f); }; f();
}
actions.n7wear = () => { const n = X.wearBest(A.S); App.commit(); sfx('eqw'); const e = $('#b7'); if (e) e.innerHTML = `<p class="best">${ic('check')}Você está com o melhor que tem</p>`; else draw(); toast(n ? `${n} ${n > 1 ? 'peças trocadas' : 'peça trocada'}: ${fmt(X.power7(A.S))} de poder` : 'Você já usa o melhor'); };
actions.n7out = () => { const { o, co, close } = last; close(); if (co) return go(A.acc ? 'coop' : 'hub'); if (o.pl !== 'rito') lastSpot = ['portal', 'castelo', 'pesadelo'].includes(o.pl) ? o.k : o.pl; go('gates'); };
actions.n7again = () => { const { o, close } = last; close(); play.start({ mode: 'neo', pl: o.pl, k: o.k, L: o.L, part: o.part, b: o.pl === 'caca' ? X.wanted(Zz())[0] : o.b }); };
actions.n7nx = v => { const { o, close } = last; close(); pk.L[o.pl] = +v; play.start({ mode: 'neo', pl: o.pl, k: o.k, L: +v, part: o.part, b: o.pl === 'caca' ? X.wanted(Zz())[0] : o.b }); };

// ---------- em grupo ----------
export const coopName = r => placeName(r.z), coopKind = r => { const h = N.HEAT[N.heatOf(r.z.L, fair())]; return `<span class="tag" style="color:${h.c}">Ameaça ${fmt(r.z.L)}</span>`; };
export const coopCan = z => !z ? 'Só para quem não reencarnou' : !X.placeOpen(Zz(), z.pl) ? `Abre no nível ${N.PLACES[z.pl].at}` : z.L > X.reach7(Zz()) ? 'Ameaça alta demais para você' : z.k > Zz().king ? 'Esse reino ainda está fechado para você' : '';
export const coopRow = r => { const no = coopCan(r.z); return `<button class="li ${no ? 'off' : ''}" data-a="joinR" data-v="${r.code}" ${r.z ? `style="--c:${N.PLACES[r.z.pl].c}"` : ''}><span class="cp7">${ic(r.z ? N.PLACES[r.z.pl].i : 'lock')}</span><span class="grow"><b class="t">${r.z ? placeName(r.z) : 'Mundo antigo'}</b><small>${r.z ? N.PLACES[r.z.pl].n + ' · ' : ''}${no || 'de ' + who(r.host)}</small></span>${r.z ? coopKind(r) : ''}<b class="num">${r.n}/${r.max}</b></button>`; };
export const scr = { hub, gates: map7, map: map7, ranks, ...bagScr };
K.painters.camp7 = (c, w, h, a, t) => M7.soloCamp(c, w, h, t, card(), Zz().king, Zz().fl.fim, $('#screen .g7')?.offsetTop || 0);

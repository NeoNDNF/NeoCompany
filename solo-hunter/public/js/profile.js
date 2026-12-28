// Perfil do caçador: o cartão que os outros veem, os títulos em ordem de raridade e a carreira.
import * as N7 from './neo.js';
import { sealOf } from './neomap.js';
import * as D from './data.js';
import * as R from './rules.js';
import * as K from './kit.js';
import { A, card } from './app.js';
import { net } from './coop.js';
import { cards, titleTag, frm, ui, draw, save } from './screens.js';

const { ic, btn, bar, seal, cv, esc, who, toast, actions } = K, { fmt } = R;
const land = () => document.querySelector('#stage').classList.contains('land');

// ---------- o cartão ----------
export function licence(c, id, small) {
  const me = id === 'me'; if (!me) cards.set(id, c); const Z = me && A.S.neo, xp = Z ? Z.exp : A.S.exp, nx = me && (Z ? N7.expNeed(Z.lvl) : D.expNeed(A.S.lvl)), T = titleTag(c.prof.title) || '<span class="dim">Sem título</span>';
  return `<div class="lic ${small ? 'sm' : ''} ${c.re ? 're' + c.re : ''}${frm(c)}"><div><div class="pt">${cv(`body:${id}`, '', 1)}<span class="em">${ic(D.EMBLEMS[c.prof.emblem])}</span>${sealOf(c, small ? 2.6 : 3.8)}${c.z ? `<span class="rbp rbp4" style="--c:${N7.rankCol(c.z.rk)}">${ic('claw')}<b>${N7.rankName(c.z.rk)}</b></span>` : c.re ? `<span class="rbp rbp${c.re}">${ic('phoenix')}<b>Renascido</b><i>${'I'.repeat(c.re)}</i></span>` : ''}</div><div class="nm"><h2 class="cut">${who(c.name)}</h2><span class="ttl">${T}</span><q>${esc(R.QUOTES[c.prof.quote] || '')}</q>${small ? '' : `${me ? `<div class="xp"><b>Nível ${c.lvl}</b>${bar(xp, nx, 't')}<small>${Math.min(100, Math.floor(xp / nx * 100))}%</small></div>` : ''}<div class="g4">${me ? '' : `<span><b>${c.lvl}</b><small>nível</small></span>`}<span><b>${fmt(c.power)}</b><small>poder</small></span><span><b>${fmt(c.stats.bosses)}</b><small>bosses</small></span><span><b>${c.abyss || 0}</b><small>abismo</small></span></div>`}</div></div></div>`;
}

// ---------- títulos: sempre do mais raro ao mais comum ----------
const RAR = [['Lendários', '#ffb84a', 500], ['Épicos', '#c08cff', 250], ['Raros', '#6fc3ff', 120], ['Comuns', '#b9c9bd', 0]];
const LADDER = RAR.map(([n, g, min], i) => [n, g, D.ACHS.filter(a => a[6] && RAR.findIndex(q => a[5] >= q[2]) === i).sort((a, b) => b[5] - a[5])]);
const done = (s, a) => R.achVal(s, a) >= a[4];
export const titlesDue = s => D.ACHS.some(a => a[6] && !s.ach[a[0]] && done(s, a));
function titles(s) {
  const own = R.titles(s), now = s.prof.title, all = D.ACHS.filter(a => a[6] && R.achOn(s, a)).length + D.TITLES.length;
  const meas = a => !['rank', 're', 'trono'].includes(a[3]), G = new Map(LADDER.flatMap(([, g, L]) => L.map(a => [a, g]))), mine = LADDER.flatMap(q => q[2]).filter(a => s.ach[a[0]] || done(s, a));
  const row = a => {
    const t = a[6], has = s.ach[a[0]], v = R.achVal(s, a), ok = done(s, a), on = has && now === t;
    if (ok && !has) return `<div class="tr due" style="--g:${G.get(a)}"><span class="grow"><b>${titleTag(t)}</b><small>${a[2]}</small></span>${btn('Receber', 'achv', { v: a[0], c: 'gold', k: 'sm' })}</div>`;
    return `<button class="tr ${has ? '' : 'off'} ${on ? 'on' : ''}" data-a="${has ? 'ttUse' : 'ttHow'}" data-v="${has ? esc(t) : a[0]}" style="--g:${G.get(a)}"><span class="grow"><b>${titleTag(t)}</b><small>${a[2]}</small>${has || !meas(a) ? '' : bar(v, a[4], 't')}</span>${on ? `<em>${ic('check')}Em uso</em>` : has ? '<em class="use">Usar</em>' : `<em class="lk">${ic('lock')}${a[4] > 1 && meas(a) ? `${Math.floor(Math.min(99, v / a[4] * 100))}%` : ''}</em>`}</button>`;
  };
  const shop = D.TITLES.map((t, i) => { const l = R.lookLock(s, 'title', i), on = now === t; return `<button class="tr ${on ? 'on' : ''}" data-a="${l ? 'buyP' : 'ttUse'}" data-v="${l ? `title:${i}` : esc(t)}"><span class="grow"><b>${titleTag(t)}</b><small>${l ? 'À venda' : 'Comprado'}</small></span>${l ? `<em class="gm">${ic('gems')}${l.g}</em>` : on ? `<em>${ic('check')}Em uso</em>` : '<em class="use">Usar</em>'}</button>`; }).join('');
  return `<div class="tcount"><b>${own.length}</b><span>de ${all} títulos</span>${bar(own.length, all, 't gold')}${now ? btn('Tirar título', 'ttUse', { v: '', k: 'sm' }) : ''}</div>${mine.length ? `<section class="tsec" style="--g:#ffd98a"><h3><i></i>Seus títulos<i></i></h3>${mine.map(row).join('')}</section>` : ''}${LADDER.map(([n, g, L]) => { const M = L.filter(a => !mine.includes(a) && R.achOn(s, a)); return M.length ? `<section class="tsec" style="--g:${g}"><h3><i></i>${n}<small>${M.length > 1 ? `faltam ${M.length}` : 'falta 1'}</small><i></i></h3>${M.map(row).join('')}</section>` : ''; }).join('')}<section class="tsec" style="--g:#62f0c4"><h3><i></i>Da vitrine<i></i></h3>${shop}</section>`;
}
actions.ttUse = t => { A.S.prof.title = t; save('look'); net.card(); toast(t ? 'Título em uso' : 'Título retirado'); };
actions.ttHow = k => { const a = D.ACHS.find(q => q[0] === k), v = R.achVal(A.S, a); toast(a[4] > 1 && !['rank', 're', 'time'].includes(a[3]) ? `${a[2]}: ${fmt(v)} de ${fmt(a[4])}` : a[2]); };

// ---------- montar o cartão: uma escolha por vez ----------
const PARTS = [['frame', 'Moldura'], ['banner', 'Faixa'], ['emblem', 'Emblema'], ['quote', 'Frase']];
actions.pfP = k => { ui.part.pf = k; draw(); };
function edit(s) {
  const k = ui.part.pf || 'frame', on = s.prof[k], lock = l => l ? `<small>${ic(l.g != null ? 'gems' : 'lock')}${l.g != null ? l.g : l.t}</small>` : '';
  const order = n => Array.from({ length: n }, (_, i) => [i, R.lookLock(s, k, i)]).sort((a, b) => (a[1] ? a[1].g != null ? 1 : 2 : 0) - (b[1] ? b[1].g != null ? 1 : 2 : 0) || a[0] - b[0]);
  const G = k === 'frame' ? `<div class="pgrid">${order(D.FRAMES.length).map(([i, l]) => `<button class="${on === i ? 'on' : ''} ${l ? 'off' : ''}" data-a="${l ? 'buyP' : 'pf'}" data-v="frame:${i}"><i class="frs fr fr${i}"></i><b>${D.FRAMES[i]}</b>${lock(l)}</button>`).join('')}</div>`
    : k === 'banner' ? `<div class="pgrid bn">${order(D.BANNERS.length).map(([i, l]) => { const b = D.BANNERS[i]; return `<button class="${on === i ? 'on' : ''} ${l ? 'off' : ''}" data-a="ban" data-v="${i}"><i style="background:radial-gradient(circle at 50% 40%,${b[1]},${b[2]});--c:${b[3]}"></i><b>${b[0]}</b>${lock(l)}</button>`; }).join('')}</div>`
      : k === 'emblem' ? `<div class="pgrid em5">${D.EMBLEMS.map((e, i) => `<button class="${on === i ? 'on' : ''}" data-a="pf" data-v="emblem:${i}" aria-label="${e}">${ic(e)}</button>`).join('')}</div>`
        : `<div class="qts">${R.QUOTES.map((q, i) => `<button class="${on === i ? 'on' : ''}" data-a="pf" data-v="quote:${i}">“${esc(q)}”${on === i ? ic('check') : ''}</button>`).join('')}</div>`;
  return `<div class="seg pseg">${PARTS.map(([q, n]) => `<button class="${q === k ? 'on' : ''}" data-a="pfP" data-v="${q}">${n}</button>`).join('')}</div>${G}`;
}

// ---------- carreira ----------
function career(s) {
  const h = Math.floor(s.stats.time / 3600), m = Math.floor(s.stats.time / 60) % 60, t = s.stats, tl = (i, v, n) => `<div>${ic(i)}<b>${typeof v === 'number' ? fmt(v) : v}</b><small>${n}</small></div>`;
  const li = (v, i, n, d, on) => `<button class="li ${on ? 'on' : ''}" data-a="go" data-v="${v}">${ic(i)}<span class="grow"><b class="t">${n}</b><small>${d}</small></span>${ic('next')}</button>`;
  return `<div class="row pfgo">${btn('Vestiário', 'go', { v: 'look', i: 'edit' })}${btn('Ranking', 'go', { v: 'rank', i: 'trophy' })}</div>
  <div class="sec">Carreira</div><div class="recs">${tl('skull', t.kills, 'inimigos abatidos')}${tl('crown', t.bosses, 'bosses derrotados')}${tl('shadow', t.awake, 'sombras despertadas')}${tl('dodge', t.perfect, 'esquivas perfeitas')}${tl('castle', t.floors, 'andares de castelo')}${tl('gear', Object.keys(s.col).length, 'equipamentos achados')}${tl('people', t.coop, 'partidas em grupo')}${tl('heart', t.revives, 'aliados levantados')}${tl('clock', `${h ? h + ' h ' : ''}${m} min`, 'tempo de caça')}</div>
  <div class="sec">Vidas</div>${li('reborn', 'phoenix', s.re ? `Renascido ${s.re} ${s.re > 1 ? 'vezes' : 'vez'}` : 'Volte ao começo, mais forte', s.re ? `${s.crown ? D.CROWNS[s.crown].n + ' · ' : ''}Cash ${String(D.RE[s.re].cash).replace('.', ',')}× e EXP ${D.RE[s.re].exp}×` : `Libera no nível ${D.MAX_LVL}, com o rank N`, R.canRe(s))}${s.re ? li('tales', 'book', 'Memórias', 'Reveja a sua história') : ''}`;
}
export function profile(tab) {
  const s = A.S, small = tab !== 'me' && !land();
  return `<div class="body pfb ${tab !== 'me' ? 'ed' : ''}"><div class="pfl">${licence(card(), 'me', small)}</div><div class="pfr">${tab === 't' ? titles(s) : tab === 'c' ? edit(s) : career(s)}</div></div>`;
}

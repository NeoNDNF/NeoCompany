// O painel de habilidades: a escada de força, a ficha de cada uma e a demonstração ao vivo.
import * as D from './data.js';
import * as R from './rules.js';
import * as K from './kit.js';
import * as S from './sprites.js';
import { A, card } from './app.js';
import { hush } from './audio.js';
import { lang } from './i18n.js';
import { View } from './view.js';
import { createRun, makePlayer, step, castSkill } from './engine.js';
import { save } from './screens.js';
import { PIECE } from './ruinstyle.js';
import { derive7, evoZ } from './neorules.js';
import { EVO, EVO_COST, PACE, paceOf } from './evolve.js';

const { ic, btn, sheet, shut, toast, ask, actions } = K, { fmt } = R;
const ORDER = Object.keys(D.SKILLS), TOP = R.skillPow(ORDER.at(-1)), seen = s => ORDER.filter(k => s.skills[k] || !D.SKILLS[k].rg || s.flags.lado);
const medal = (k, c = '') => { const g = k ? D.school(k) : 0; return `<span class="mdl g${g} ${c}" style="--k:${k ? D.SKILLS[k].col : '#35555f'};--g:${k ? D.SCHOOLS[g][1] : '#4a6068'}"><i></i>${ic(k || 'plus')}</span>`; };
const pips = lv => `<span class="skpp" role="img" aria-label="nível ${lv} de ${D.SKILL_MAX}">${Array.from({ length: D.SKILL_MAX }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>`;
const when = k => { const z = D.SKILLS[k]; return z.rg ? `Vença ${D.BOSSES[D.LORDS[z.rg - D.OUT]].n}` : `Libera no nível ${z.lvl}`; };

const pace = k => { const [n, c] = PACE[paceOf(D.SKILLS[k].cd)]; return `<span class="pace" style="--c:${c}">${ic('clock')}${n}</span>`; };
const charges = k => D.SKILLS[k].ch > 1 ? ` · ${D.SKILLS[k].ch} cargas` : '';
// Quantos pontos existem e o que dá para fazer com eles, sempre à vista.
function pointsBox(s) {
  const td = R.skillTodo(s), L = s.slots.filter(Boolean), low = L.filter(k => s.skills[k] < D.SKILL_MAX), top = Object.keys(s.skills).filter(k => s.skills[k] >= D.SKILL_MAX), evoK = L.find(k => R.canEvo(s, k) && !s.evo[k]?.[1]), n = s.sp;
  const [t, d] = td === 'lv' ? ['Dá para subir de nível', `${low.length > 1 ? `${low.length} das que você usa ainda sobem` : `${D.SKILLS[low[0]].n} ainda sobe`}. Cada ponto vale um nível.`] : td === 'evo' ? [`${D.SKILLS[evoK].n} pode evoluir`, `Toque nela e escolha um dos dois caminhos. Custa ${EVO_COST} pontos.`] : low.length ? ['Nenhum ponto agora', 'Você ganha 1 ponto a cada nível do caçador.'] : top.length && n < EVO_COST ? [`Faltam ${EVO_COST - n} para evoluir`, `As que você usa estão no nível máximo. Com ${EVO_COST} pontos, uma delas muda de forma.`] : ['Tudo pronto', 'As que você usa já evoluíram. Os pontos ficam guardados para as outras.'];
  return `<div class="spb ${n ? '' : 'zero'}"><span class="n">${n}<small>${n === 1 ? 'ponto' : 'pontos'}</small></span><p class="grow"><b>${t}</b>${d}</p>${td === 'lv' ? btn('Usar', 'autoSk', { c: 'mint', k: 'sm' }) : td === 'evo' ? btn('Evoluir', 'skill', { v: evoK, c: 'gold', k: 'sm' }) : ''}</div>`;
}
export function skillsTab(s) {
  const L = seen(s), B = R.bestSkills(s), ok = B.every(k => s.slots.includes(k)), next = L.find(k => !s.skills[k])  , z = next && D.SKILLS[next];
  const rung = k => {
    const q = D.SKILLS[k], own = s.skills[k], on = s.slots.includes(k), p = R.skillPow(k), g = D.school(k), e = own && R.evoOf(s, k);
    return `<button class="rung ${own ? '' : 'off'} ${on ? 'on' : ''} ${k === next ? 'nxt' : ''}" data-a="skill" data-v="${k}" style="--k:${q.col};--g:${D.SCHOOLS[g][1]};--w:${Math.round(p / TOP * 100)}%"><span class="pw"><b>${p}</b><small>força</small></span>${medal(k, own ? '' : 'shd')}<span class="grow"><b class="t">${q.n}${e ? `<span class="evs" style="--e:${e.c}">${e.n}</span>` : ''}</b><small>${own ? `${pace(k)}${q.tag}` : when(k)}</small>${own ? pips(own) : ''}</span>${on ? `<em>${ic('check')}Na luta</em>` : own ? ic('next', 'go') : ic('lock', 'go')}</button>`;
  };
  const fm = R.formOf(s), F = D.FORM, emp = fm ? `<button class="frmb" data-a="formInfo"><span class="skl big arc" style="--k:#ffc24d">${ic('crown')}</span><span class="grow"><small>Golpe final</small><b>Forma de Imperador</b>${s.flags.queda || fm < 6 ? `<span class="cgems">${Array.from({ length: 5 }, (_, i) => `<i class="${i < fm - 1 ? 'on' : ''}" style="--k:${PIECE[i]}"></i>`).join('')}</span>` : ''}<small>${fm > 5 ? 'Coroa inteira' : `${fm - 1} de 5 pedaços da coroa`}</small></span>${ic('next', 'go')}</button>` : '';
  return `<div class="skt"><div class="skl2">${pointsBox(s)}<div class="arm">${s.slots.map((k, i) => `<button data-a="${k ? 'skill' : 'skFree'}" data-v="${k || i}">${medal(k, 'xl')}<b>${k ? D.SKILLS[k].n : 'Espaço livre'}</b>${k ? `${pips(s.skills[k])}<span class="fz">${R.evoOf(s, k) ? `<b style="color:${R.evoOf(s, k).c}">${R.evoOf(s, k).n}</b>` : pace(k)}</span>` : ''}</button>`).join('')}</div>
  ${emp}<div class="row skb">${ok ? `<p class="best">${ic('check')}Você já leva as mais fortes</p>` : btn('Usar as mais fortes', 'bestSk', { c: 'gold', i: 'up' })}</div>
  ${next ? `<button class="nextsk" data-a="skill" data-v="${next}" style="--k:${z.col}">${medal(next, 'shd')}<span class="grow"><small>Próxima habilidade</small><b>${z.n}</b><i class="bar t"><i style="width:${z.rg ? Math.min(100, s.rank / z.rg * 100) : Math.round(s.lvl / z.lvl * 100)}%"></i></i><small>${z.rg ? when(next) : `nível ${s.lvl} de ${z.lvl}`}</small></span></button>` : ''}</div>
  <div><div class="sec">Da mais forte à mais fraca</div><p class="lead skl1">Força é o dano que ela rende numa luta, já contando a recarga. Rápidas voltam em poucos segundos; supremas batem forte de uma vez. Ao trocar, o nível vai junto.</p>
  <div class="ladder">${D.SCHOOLS.map((q, g) => [q, L.filter(k => D.school(k) === g).reverse()]).reverse().filter(q => q[1].length).map(([q, N]) => `<section style="--g:${q[1]}"><h3><i></i>${q[0]}<i></i></h3>${N.map(rung).join('')}</section>`).join('')}</div></div></div>`;
}

actions.formInfo = () => { const n = R.formOf(A.S); sheet(`<h2>Forma de Imperador</h2><p class="lead" style="margin:.3rem 0 .7rem">Encha a barra do golpe final e toque na coroa. A Legião vem junto.</p><div class="fml6">${D.FORM.map(([a, b], i) => `<div class="${i < n ? 'on' : ''}" style="--k:${i ? PIECE[i - 1] : '#ffc24d'}"><i></i><span><b>${a}</b><small>${b}</small></span>${i < n ? ic('check', 'mint') : ic('lock')}</div>`).join('')}</div>`); };
// ---------- ficha ----------
actions.skill = k => {
  const s = A.S, z = D.SKILLS[k], own = s.skills[k], lv = own || 1, mx = lv >= D.SKILL_MAX, st = R.derive(s), on = s.slots.includes(k), p = R.skillPow(k), L = seen(s), d0 = R.skillDmg(st, k, lv), d1 = mx ? d0 : R.skillDmg(st, k, lv + 1), g = D.school(k), pl = L.length - L.indexOf(k), [mob, boss] = z.rt, ev = R.evoOf(s, k), cd = String(Math.round(z.cd * (ev?.z.cd || 1) * (1 - st.cdr) * 10) / 10).replace('.', ',');
  sheet(`<div class="dojo" style="--k:${z.col}"><canvas></canvas><span class="dt" style="--g:${D.SCHOOLS[g][1]}">${D.SCHOOLS[g][0]}</span><div class="dn"><h2>${z.n}</h2><small>${z.tag}</small></div></div><p class="lead">${z.d}</p>
  <div class="tri"><div class="f"><b>${p}</b><small>força</small></div><div><b>${lang === 'en' ? `#${pl}` : `${pl}ª`}</b><small>de ${L.length} em força</small></div><div><b>${cd} s</b><small>${PACE[paceOf(z.cd)][0].toLowerCase()}${charges(k)}</small></div></div>
  <p class="goodat">${boss > mob * 1.45 ? 'Brilha contra boss' : mob > boss ? 'Brilha contra grupos' : 'Boa contra grupos e boss'}</p>
  ${own ? `<div class="box deep lvb"><div class="row"><b class="grow">Nível ${lv} de ${D.SKILL_MAX}</b>${d0 ? `<span>${fmt(d0)} de dano${mx ? '' : ` <em class="mint">+${fmt(d1 - d0)}</em>`}</span>` : `<span>+${Math.round(z.g * D.skillMul(lv) * 100)}% de ataque${mx ? '' : ` <em class="mint">+${Math.round(z.g * 13)}%</em>`}</span>`}</div>${pips(lv)}</div>
  ${evoBox(s, k)}
  ${on ? '' : `<div class="sec">Usar no lugar de</div><div class="arm sm">${s.slots.map((q, i) => { const d = q && p - R.skillPow(q); return `<button data-a="useS" data-v="${i}:${k}">${medal(q)}<b>${q ? D.SKILLS[q].n : 'Espaço livre'}</b>${q ? `<span class="dl ${d > 0 ? 'up' : 'dw'}">${d > 0 ? '+' : ''}${d} de força</span>` : ''}</button>`; }).join('')}</div>`}<div class="row">${on ? btn('Tirar', 'offS', { v: k }) : ''}${mx ? '' : btn(s.sp ? `Subir de nível <small>${s.sp} ${s.sp > 1 ? 'pontos' : 'ponto'}</small>` : 'Sem pontos', 'upS2', { v: k, c: 'mint', off: !s.sp })}</div>` : `<p class="need">${ic('lock')}${when(k)}</p>`}`, { c: 'skc2' });
  demo(document.querySelector('#sheet .dojo canvas'), k);
};
// Os dois caminhos de cada habilidade.
function evoBox(s, k) {
  const z = s.evo[k] || [0, 0], full = s.skills[k] >= D.SKILL_MAX; return `<div class="sec">Evolução <small>${full ? `você tem ${s.sp} ${s.sp === 1 ? 'ponto' : 'pontos'}` : `abre no nível ${D.SKILL_MAX}`}</small></div><div class="evo">${EVO[k].map((e, i) => { const n = i + 1, on = z[0] === n, own = z[1] & n, can = own || full && s.sp >= EVO_COST; return `<button class="ev ${on ? 'on' : ''}" data-a="evoGo" data-v="${k}:${n}" style="--e:${e.c}" ${can ? '' : 'disabled'}><b>${e.n}</b><p>${e.d}</p><em>${on ? `${ic('check')}Em uso` : own ? 'Tocar para usar' : `${ic(full ? 'up' : 'lock')}${EVO_COST} pontos`}</em></button>`; }).join('')}</div>`;
}
actions.evoGo = v => {
  const [k, n] = v.split(':'), s = A.S, own = (s.evo[k]?.[1] || 0) & +n, e = EVO[k][n - 1], go = () => { if (!R.evolve(s, k, +n)) return; save(own ? 'skill' : 'rank'); const y = document.querySelector('#sheet .card')?.scrollTop; actions.skill(k); const c = document.querySelector('#sheet .card'); if (c) c.scrollTop = y || 0; toast(s.evo[k][0] ? `${D.SKILLS[k].n}: ${e.n}` : 'Voltou à forma comum', 'gold'); };
  if (own) go(); else ask(`Seguir o caminho ${e.n}?`, `Custa ${EVO_COST} pontos. O outro caminho continua lá: quando tiver mais pontos, dá para comprar os dois e trocar de graça.`, 'Evoluir', go, { c: 'gold' });
};
actions.skNew = k => { const s = A.S; if (s.slots.includes(k) || !s.skills[k]) return; R.setSlot(s, R.weakSlot(s), k); save('skill'); toast(`${D.SKILLS[k].n} pronta para a luta`); document.querySelector('[data-a=skNew]')?.remove(); };
actions.skFree = () => toast('Toque numa habilidade da lista para pôr aqui');
actions.bestSk = () => { R.equipBestSkills(A.S); save('skill'); toast('As três mais fortes estão com você'); };
actions.autoSk = () => { if (R.spendSkill(A.S)) { save('skill'); toast('Pontos gastos nas que você usa'); } };
actions.useS = v => { const [i, k] = v.split(':'); R.setSlot(A.S, +i, k); shut(true); save('skill'); toast(`${D.SKILLS[k].n} pronta para a luta`); };
actions.offS = k => { A.S.slots = A.S.slots.map(q => q === k ? null : q); shut(true); save('skill'); };
actions.upS2 = k => { if (R.upSkill(A.S, k)) { save('skill'); const y = document.querySelector('#sheet .card')?.scrollTop; actions.skill(k); const c = document.querySelector('#sheet .card'); if (c) c.scrollTop = y; } };

// No resultado da luta: a habilidade que acabou de liberar, já com o botão para levar.
export function newSkill(L) {
  const s = A.S, k = L.at(-1); if (!k) return ''; const z = D.SKILLS[k], on = s.slots.includes(k), w = !on && s.slots[R.weakSlot(s)];
  return `<div class="nsk" style="--k:${z.col}">${medal(k)}<span class="grow"><small>Nova habilidade</small><b>${z.n}</b><small>força ${R.skillPow(k)}${on ? ' · já está com você' : w ? ` · ${D.SKILLS[w].n} tem ${R.skillPow(w)}` : ''}</small></span></div>${on ? '' : btn('Levar para a luta', 'skNew', { v: k, c: 'mint', k: 'w100' })}`;
}

// ---------- demonstração: o próprio motor do jogo, com alvos que não revidam ----------
const LAP = { ecos: 6, frenesi: 6, buraco: 4.6, tempestade: 5.6, tempo: 5.4, decreto: 4.6, mare: 4.2, solar: 4.4, dragao: 4.2, chuva: 3.6 }, FOES = [[74, -52], [112, 6], [58, 44], [-84, -30]];
let view = null;
K.hooks.demo = demo;
function demo(cv, k) {
  if (!cv) return; const s = A.S, Z = s.neo, st = Z ? derive7(s) : R.derive(s); const E = Z ? evoZ(Z, k) : R.evoOf(s, k); st.pw = []; st.mix = []; st.skills = [{ k, lv: Z ? 5 : s.skills[k] || 1, ...(E ? { ev: { ...E.z, c: E.c } } : {}) }, null, null]; if (k !== 'decreto') st.team = []; st.boon = 0; st.w2 = null;
  const p = makePlayer('eu', '', { ...card().look, gate: 0 }, st, 0); let r = null, t = 0, last = 0, hit = 0, fresh = true; const LAPT = LAP[k] || 3.2;
  try { r = createRun({ mode: 'portal', tier: Math.min(s.rank, 5), players: [p] }); } catch { return; }
  r.ob = []; r.t = 3; const home = () => { p.x = 340; p.y = 480; p.ifr = p.dashT = p.guard = p.storm = p.fren = 0; p.cds = [0, 0, 0]; r.zones = []; r.shots = []; r.still = 0; r.sh = r.sh.filter(z => !z.life); r.en.forEach((e, i) => { [e.x, e.y] = [p.x + FOES[i][0], p.y + FOES[i][1]]; e.kx = e.ky = e.fz = e.burn = 0; }); };
  for (let i = 0; i < 400 && !(r.state === 'fight' && r.en.length >= 1 && r.en.every(e => e.born <= 0)); i++) { p.hp = p.max; p.atkCd = 9; step(r, 1 / 30); r.ev.length = 0; }
  if (!r.en.length) return; r.queue = []; const kind = r.en.find(e => !e.elite) || r.en[0]; r.en = FOES.map((q, i) => ({ ...kind, id: 7e5 + i, elite: 0, ai: 'chase', hp: 1e15, max: 1e15, born: 0, st: 0 })); r.pulse = 1e9; r.obj = null; home();
  view = new View(cv); const V = view, size = () => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || w === V.w && h === V.h) return; V.w = w; V.h = h; V.d = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); V.k = Math.max(w / 330, h / 250); V.vigId = null; };
  const f = now => {
    if (!cv.isConnected || view !== V) { if (view === V) view = null; return; } requestAnimationFrame(f); if (last && now - last < 24) return; const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; size(); if (!V.w) return;
    t += dt; hush.on = 1; try {
      if (fresh && t > 0.55) { fresh = false; castSkill(r, p, 0); hit = k === 'contra' ? 1 : 0; } if (hit && t > 1.05) { hit = 0; r.zones.push({ id: 9e5, k: 'c', x: p.x, y: p.y, r: 60, tel: 0.01, t: 0, dmg: 1, foe: 1, a: 0, st: 'claw' }); }
      if (t > LAPT) { t = 0; fresh = true; home(); V.still = null; V.seat = null; }
      p.hp = p.max; p.ult = 0; if (!(p.fren > 0)) p.atkCd = 9; else if (p.atkCd > 2) p.atkCd = 0; for (const e of r.en) { e.cd = 9; e.st = 0; e.hp = e.max; e.spd = 0; } r.state = 'fight'; r.stT = 9;
      step(r, dt); const ev = r.ev; r.ev = []; V.consume(r, ev, 'eu'); r.slow = 0; if (V.stop > 0) V.stop -= dt; V.draw(r, dt, 'eu');
    } catch (e) { cv.remove(); console.error(e); } finally { hush.on = 0; }
  }; requestAnimationFrame(f);
}

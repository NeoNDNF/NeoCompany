// As três vidas: cartas da história, Renascer, travessia, senhores das regiões e o mapa do Outro Lado.
import * as D from './data.js';
import * as R from './rules.js';
import * as K from './kit.js';
import * as S from './sprites.js';
import * as App from './app.js';
import * as T from './throne.js';
import { sfx, buzz, music } from './audio.js';
import { hunterBig } from './scenes.js';
import { play } from './play.js';
import { go, titleTag, head, nav, skin } from './screens.js';

const { ic, btn, bar, seal, cv, tile, sheet, shut, toast, ask, actions, $ } = K, { A, card, commit } = App, { fmt } = R;
export const scr = {};
const pend = (o, of = D.CONQ) => `<span class="dompip">${Array.from({ length: of }, (_, i) => `<i class="${i < o ? 'on' : ''}"></i>`).join('')}</span>`;
const lvlT = n => `nível ${n}`;

// ---------- palco das cenas ----------
export const telling = () => !!$('#tale');
let onEnd = null;
function reel(html, paint, cls = '') {
  $('#tale')?.remove(); const e = document.createElement('div'); e.id = 'tale'; e.className = cls; e.innerHTML = `<canvas></canvas>${html}`; $('#stage').append(e); const q = e.firstChild, c = q.getContext('2d'), t0 = performance.now(); let W = 0, H = 0, odd = 0;
  const f = () => { if (!e.isConnected) return; requestAnimationFrame(f); if (odd ^= 1) return; const w = q.clientWidth, h = q.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (w !== W || h !== H) { W = w; H = h; q.width = w * d; q.height = h * d; } c.setTransform(d, 0, 0, d, 0, 0); paint(c, w, h, (performance.now() - t0) / 1000, e); }; f(); return e;
}
// Um filme curto. Um toque pula para o fim.
function film(paint, dur, done, cues = []) {
  let over = false, n = 0; const fin = () => { if (over) return; over = true; onEnd = null; done(); }; onEnd = fin;
  reel('<div class="tap" data-a="taleEnd"></div>', (c, w, h, t) => { while (cues[n] && t >= cues[n][0]) cues[n++][1](); paint(c, w, h, Math.min(t, dur)); if (t >= dur) fin(); }, 'film');
}
actions.taleEnd = () => onEnd?.();
const fade = () => { const e = $('#tale'); if (!e) return; e.id = ''; e.classList.add('tout'); setTimeout(() => e.remove(), 460); };

// ---------- cartas da história ----------
export const seen = k => !!A.S?.flags['s_' + k];
let tale = null;
export function tell(k, done) {
  const z = D.STORY[k]; if (A.S && !seen(k)) { A.S.flags['s_' + k] = 1; commit(); } const me = card(); shut(true); music('throne'); tale = { z, i: 0, done };
  reel(`<div class="tap" data-a="taleNext"></div><div class="tx"><h1>${z.t}</h1><div class="ls"></div><div class="tf"><button class="link" data-a="taleSkip">Pular</button><span></span></div></div>`, (c, w, h, t) => { const q = w > h ? h : h * 0.72; T.storyArt(c, w, q, t, z.art[0], z.art[1], me); if (q < h) { c.fillStyle = '#070407'; c.fillRect(0, q, w, h - q); } }); actions.taleNext();
}
actions.taleNext = () => {
  if (!tale) return; const { z } = tale, e = $('#tale'); if (tale.i >= z.L.length) return; const p = document.createElement('p'); p.textContent = z.L[tale.i++]; $('.ls', e).append(p); sfx('page');
  $('.tf', e).innerHTML = tale.i < z.L.length ? `<button class="link" data-a="taleSkip">Pular</button><span class="dim">Toque para continuar</span>` : btn('Continuar', 'taleSkip', { c: 'red', k: 'w100' });
};
actions.taleSkip = () => { const q = tale; if (!q) return; tale = null; q.done?.(); fade(); };
// A próxima história que o caçador já viveu e ainda não viu.
const lived = { re1: s => s.re > 0, limiar: s => s.flags.limiar, re2: s => s.re > 1, o9: s => s.flags.lado, o10: s => s.rank > 9, o11: s => s.rank > 10, o12: s => s.rank > 11, o13: s => s.rank > 12, fim: s => s.flags.trono };
export function nextTale() { const k = Object.keys(lived).find(q => lived[q](A.S) && !seen(q)); if (!k) return false; tell(k, () => go('hub', null, true)); return true; }
scr.tales = () => `${skin}${head('Memórias')}<div class="body"><div class="cols">${Object.entries(D.STORY).map(([k, z]) => { const on = seen(k); return `<button class="gate ${on ? '' : 'lock'}" ${on ? `data-a="retell" data-v="${k}"` : 'disabled'}>${cv(`land:${z.art[0]}${on && z.art[1] !== 'hero' ? ':' + z.art[1] : ''}`)}<div><h3>${on ? z.t : 'Ainda não vivida'}</h3><p>${on ? z.L[0] : `${ic('lock')} Continue a sua história`}</p></div></button>`; }).join('')}</div></div>`;
actions.retell = k => tell(k, () => go('tales', null, true));

// ---------- próximo passo ----------
export const lordName = b => D.BOSSES[b].n;
export const stepName = z => ({ exam: 'Prova de Rank liberada', re: 'Renascer liberado', porta: 'O Guardião espera você', cross: 'O último portal mudou', lord: 'Desafio de domínio', throne: 'A última luta' })[z.k];
actions.step = () => { const z = R.nextStep(A.S); if (!z?.ok) return; if (z.k === 'exam') actions.examInfo(); else if (z.k === 're' || z.k === 'porta') go('reborn'); else if (z.k === 'cross') actions.crossInfo(); else actions.lordInfo(z.b); };
const nextT = z => ({ exam: z.n >= z.of ? `Nível ${z.lvl} libera a prova do rank ${D.RANKS[A.S.rank + 1]}` : A.S.lvl >= z.lvl ? `${z.of - z.n > 1 ? `Faltam ${z.of - z.n} vitórias` : 'Falta 1 vitória'} aqui para a prova do rank ${D.RANKS[A.S.rank + 1]}` : `Nível ${z.lvl} e ${z.of} vitórias aqui liberam a prova do rank ${D.RANKS[A.S.rank + 1]}`, re: `Nível ${z.lvl} libera o Renascer`, porta: `Nível ${z.lvl} acorda o Guardião do Limiar`, cross: `Nível ${z.lvl}: este portal não vai fechar` })[z.k];
// O cartão e os botões grandes da Base, dos dois lados.
export function goal(upd) {
  const s = A.S, far = App.beyond(), z = R.nextStep(s), t = far ? s.rank : Math.min(s.rank, D.TOP), here = z && (far ? ['lord', 'throne'].includes(z.k) : !['lord', 'throne'].includes(z.k)), dom = s.portals[t]?.c || 0;
  const big = { exam: ['Prova de Rank', 'crown', 'gold'], re: ['Renascer', 'phoenix', 'gold'], porta: ['Enfrentar o Guardião', 'phoenix', 'gold'], cross: ['Atravessar o portal', 'portal', 'red'], lord: ['Desafio de domínio', 'crown', 'gold'], throne: ['A última luta', 'crown', 'gold'] }[z?.k];
  const cardB = `<button class="next" data-a="gate" data-v="${t}">${cv(`land:${t}:${D.PORTAL_BOSS[t][0]}`)}<span class="grow"><small>${far ? `Região ${D.RANKS[t]}` : 'Próximo alvo'}</small><b class="cut">${D.BIOMES[t].n}</b>${far && here ? pend(dom) : here && z.k === 'exam' ? pend(z.n, z.of) : ''}<small>${here ? far ? `Nível ${z.lvl} e ${D.CONQ} vitórias abrem o desafio` : nextT(z) : far ? 'O trono é seu. Cace à vontade' : 'O último portal'}</small></span>${ic('next')}</button>`;
  return `<div class="goal">${upd}${here && z.ok ? btn(big[0], 'step', { c: big[2] + ' big', k: 'exam', i: big[1] }) : cardB}<div class="row">${btn('Jogar em grupo', 'coop', { c: 'mint', i: 'people' })}${btn('Caçar', 'gate', { c: 'red', v: t, i: 'sword' })}</div></div>`;
}

// ---------- senhores e o Guardião ----------
const LORD_T = { guardiao: 'Ele guarda a ponte entre as vidas. Vença e ele deixa você renascer pela segunda vez, e vem junto como sombra.', voce: 'Ele usa o que você usava quando renasceu pela primeira vez. Conhece cada golpe seu.' };
actions.lordInfo = b => {
  const z = D.BOSSES[b], q = D.LORDS.indexOf(b), nx = q >= 0 && q < 4 ? D.OUT + q + 1 : 0, bio = b === 'guardiao' ? D.LIMIAR : D.OUT + q;
  sheet(`<div class="hero-land wkh">${cv(`land:${bio}`, '', 1)}<span class="wkb">${cv(`boss:${b}:-`, '', 1)}</span><h2>${z.n}</h2></div><p class="saying">“${z.say[0] || z.say[1]}”</p><p class="lead">${LORD_T[b] || 'O senhor desta região. Quem vence fica com o domínio.'} A luta é um duelo em ${z.p3 ? 'três' : 'duas'} fases: só você e as suas sombras.</p><div class="box gold" style="margin:.8rem 0"><b>${b === 'guardiao' ? 'A vitória abre o segundo Renascer' : b === 'voce' ? 'A vitória termina a história' : `A vitória abre a região ${D.RANKS[nx]}`}</b><p>${b === 'guardiao' ? 'O Guardião vira a sombra mais forte do jogo.' : b === 'voce' ? `Ele vira sua sombra. Você ganha a Coroa do trono e o título ${titleTag('Dono do Trono')}.` : `${D.BIOMES[nx].n} · sombras até o nível ${10 + 5 * nx} · equipamentos novos na forja`}</p></div>${lordSkill(b) ? lesson(lordSkill(b)) : ''}${btn('Enfrentar', 'lordGo', { v: b, c: 'red big', k: 'w100', i: 'sword' })}`);
};
actions.lordGo = b => { const f = () => play.start({ mode: 'lord', tier: Math.min(D.LAST, Math.floor(D.BOSSES[b].t)), boss: b }); if (b === 'guardiao' && !seen('limiar')) tell('limiar', f); else f(); };
const lordSkill = b => Object.keys(D.SKILLS).find(k => D.SKILLS[k].rg === D.OUT + D.LORDS.indexOf(b));
const lesson = (k, won) => { const z = D.SKILLS[k], s = A.S; return `<div class="lesson ${won ? 'won' : ''}" style="--k:${z.col}"><span class="skl big arc" style="--k:${z.col}">${ic(k)}</span><span class="grow"><small>${won ? 'Nova habilidade' : 'Ensina ao ser vencido'}</small><b>${z.n}</b><p>${z.d}</p></span></div>${won && !s.slots.includes(k) ? btn('Levar para a luta', 'skNew', { v: k, c: 'gold', k: 'w100' }) : ''}`; };
export function lordBox(b, won) {
  const s = A.S; if (!won) return `<div class="box"><p class="lead">${b === 'voce' ? 'Ele limpa a lâmina e senta de novo. Você sabe como ele pensa: pensa igual a você.' : 'Cada fase tem golpes próprios. Decore o aviso no chão, guarde a esquiva e volte.'}</p></div>`;
  if (b === 'guardiao') return `<div class="box gold" style="text-align:center"><h2>A porta está aberta</h2><p class="lead">Renasça pela segunda vez quando quiser. O Guardião vai com você.</p></div>`;
  if (b === 'voce') return `<div class="box gold" style="text-align:center"><h2>Rei dos dois lados</h2><p class="lead">A sua primeira vida agora anda com você, como sombra. A Coroa do trono está no Vestiário.</p></div>${lesson('decreto', 1)}`;
  return `<div class="box gold" style="text-align:center"><div style="display:grid;place-items:center">${seal(s.rank, 7)}</div><h2>Domínio ${D.RANKS[s.rank]}</h2><p class="lead">O caminho para ${D.BIOMES[s.rank].n} está aberto.</p></div>${lesson(lordSkill(b), 1)}`;
}

// ---------- travessia ----------
const flip = (to, then) => { App.A.set.side = to; App.applySet(); then?.(); };
actions.crossInfo = () => sheet(`<div class="hero-land">${cv('land:8:primeiro')}<h2>O último portal</h2></div><p class="lead">Você venceu o Nada, e o portal não fechou. Do lado de lá há uma luz acesa.</p><div class="box gold" style="margin:.8rem 0"><b>O Outro Lado</b><p>Cinco regiões, inimigos, armas e armaduras novos, e nível até ${D.OUT_LVL}. Dá para voltar ao mundo antigo quando quiser.</p></div>${btn('Atravessar', 'crossGo', { c: 'red big', k: 'w100', i: 'portal' })}`);
actions.crossGo = () => { const me = card(); if (!R.cross(A.S)) return; flip(1); commit(); shut(true); music(null); film((c, w, h, t) => T.crossArt(c, w, h, t, me), T.CROSS_T, () => tell('o9', () => go('hub', null, true)), [[0.1, () => sfx('bell')], [1.5, () => { sfx('tear'); buzz([40, 60, 40]); }], [2.8, () => sfx('tear')], [3.9, () => { sfx('ki:implode'); buzz(120); }]]); };
// Ida e volta entre os dois mundos: o rasgo se abre até cobrir a tela.
actions.side = () => { const to = App.beyond() ? 0 : 1, col = to ? '#ff3a58' : '#62f0c4'; sfx('tear'); buzz(25); film((c, w, h, t) => { c.clearRect(0, 0, w, h); const k = Math.min(1, t / 0.8), e = k * k * k; c.fillStyle = `rgba(6,8,12,${0.55 * k})`; c.fillRect(0, 0, w, h); T.tear(c, w / 2, h / 2, h * (0.35 + 1.5 * e), t * 3, col, 0.25 + 9 * e); }, 0.8, () => { flip(to); go('hub', null, true); fade(); }); };

// ---------- Renascer ----------
const KEEP = ['Sombras, de volta ao nível 1', 'Gems e poções', 'Visuais, títulos e molduras', 'Conquistas, coleção e recordes'], LOSE = ['Nível, rank e atributos', 'Habilidades', 'Armas, armaduras e relíquias', 'Cash, essência e castelos'];
const dressed = n => { const c = structuredClone(card()); for (const [k, i] of D.RE_GIFT[n]) if (['frame', 'banner'].includes(k)) c.prof[k] = i; else c.look[k] = i; c.look.tw = c.look.ta = ''; return c; };
K.painters.gift = (c, w, h, n, t) => { const q = dressed(+n), col = +n > 1 ? ['#5a4ab8', '#1a1a44', '#0a0b1c'] : ['#b8501c', '#3a1610', '#0e0708'], g = c.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, Math.max(w * 0.6, h)); g.addColorStop(0, col[0]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.fillRect(0, 0, w, h); if (+n === 1) T.deadSun(c, w / 2, h * 0.34, h * 0.19, t, 1); else for (const [r, s] of [[0.46, 0.1], [0.38, -0.16]]) { c.save(); c.translate(w / 2, h * 0.46); c.rotate(t * s); c.strokeStyle = 'rgba(230,220,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, h * r, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.strokeRect(h * r - 5, -5, 10, 10); } c.restore(); } const z = Math.min(h / 122, w / 150); hunterBig(c, w / 2 - 8, h * 0.72, z, q, t); const f = c.createLinearGradient(0, h * 0.68, 0, h); f.addColorStop(0, 'rgba(8,5,8,0)'); f.addColorStop(0.45, 'rgba(8,5,8,.82)'); f.addColorStop(1, 'rgba(8,5,8,.95)'); c.fillStyle = f; c.fillRect(0, h * 0.66, w, h * 0.34); };
const giftName = (k, i) => k === 'frame' ? D.FRAMES[i] : k === 'banner' ? D.BANNERS[i][0] : D.LOOK[k][i], GK = { fit: 'Traje', cape: 'Asas', ws: 'Tema de arma', au: 'Presença', gate: 'Entrada', frame: 'Moldura', banner: 'Faixa', shc: 'Sombras' };
const gift = ([k, i]) => `<span>${k === 'frame' ? `<i class="gb"><i class="frs fr fr${i}"></i></i>` : k === 'banner' ? `<i class="gb"><i class="bnr" style="background:linear-gradient(135deg,${D.BANNERS[i][1]},${D.BANNERS[i][2]});border-color:${D.BANNERS[i][3]}"></i></i>` : cv(`lk:${k}:${i}`)}<b>${giftName(k, i)}</b><small>${GK[k]}</small></span>`;
const mulT = x => String(x).replace('.', ',');
scr.reborn = () => {
  const s = A.S, done = s.re >= D.RE_MAX, n = Math.min(D.RE_MAX, s.re + 1), m = D.RE[n], was = D.RE[s.re], ready = R.reReady(s), can = R.canRe(s), tt = n > 1 ? 'Senhor do Limiar' : 'Renascido';
  const foot = done ? `<p class="need gold">${ic('phoenix')}Você vive a terceira vida</p>` : can ? btn('Renascer', 'reAsk', { c: 'gold big', k: 'w100', i: 'phoenix' }) : ready ? btn('Enfrentar o Guardião', 'lordInfo', { v: 'guardiao', c: 'red big', k: 'w100', i: 'sword' }) : `<p class="need">${ic('lock')}Exige nível ${D.RE_LVL[s.re]} e rank N</p>`;
  return `${skin}${head('Renascer')}<div class="body rbb"><div class="rbs"><div class="doll rbd">${cv('gift:' + n, '', 1)}<div class="rbt"><small>${n > 1 ? 'Segundo Renascer' : 'Primeiro Renascer'}</small>${titleTag(tt)}</div></div><div class="rbc"><div class="muls"><div>${ic('cash')}<b>${mulT(m.cash)}×</b><small>cash para sempre${was.cash > 1 && !done ? `<br>hoje: ${mulT(was.cash)}×` : ''}</small></div><div>${ic('star', 'mint')}<b>${mulT(m.exp)}×</b><small>EXP para sempre${was.exp > 1 && !done ? `<br>hoje: ${mulT(was.exp)}×` : ''}</small></div></div>
  ${n === 1 ? `<div class="box gold"><b>${ic('auto')} Luta automática no Pesadelo</b><p>Nos portais que você já venceu, o caçador passa a lutar sozinho também no Pesadelo.</p></div>` : ''}${n > 1 ? `<div class="box gold grd"><span class="pic">${cv('boss:guardiao:0', '', 1)}</span><span><b>Guardião do Limiar</b><p>${done ? 'Luta ao seu lado desde que você renasceu.' : 'Vença-o e comece a terceira vida com ele: a sombra mais forte do jogo.'}</p></span></div>` : ''}
  <div class="sec">${done ? 'Você ganhou' : 'Você ganha'}</div><div class="lk big gifts">${D.RE_GIFT[n].map(gift).join('')}</div>
  <div class="kl"><div class="box"><b class="mint">Fica com você</b><ul>${KEEP.map(x => `<li>${ic('check', 'mint')}${x}</li>`).join('')}</ul></div><div class="box deep"><b>Volta ao começo</b><ul class="dim">${LOSE.map(x => `<li>${ic('auto')}${x}</li>`).join('')}</ul></div></div>
  ${n === 1 && !done ? '<p class="lead">Você passa por tudo de novo, bem mais rápido e com o exército ao seu lado.</p>' : done ? '' : '<p class="lead">Na terceira vida o nível vai além do 130, e o último portal leva a outro mundo.</p>'}</div></div></div><div class="foot">${foot}</div>`;
};
actions.reInfo = () => go('reborn');
actions.reAsk = () => ask(A.S.re ? 'Renascer pela segunda vez?' : 'Renascer?', 'Nível, rank, equipamentos, cash, essência e castelos voltam ao começo. Não dá para desfazer.', 'Renascer agora', () => {
  const a = card(); if (!R.reborn(A.S)) return; const n = A.S.re, g = R.claimAch(A.S, 'x' + n); A.S.prof.title = n > 1 ? 'Senhor do Limiar' : 'Renascido'; commit(); const b = card(); music(null);
  film((c, w, h, t) => T.bornArt(c, w, h, t, a, b, n), T.BORN_T, () => tell(n > 1 ? 're2' : 're1', () => { go('hub', null, true); if (g) toast(`+${g} gems pela conquista`, 'gold'); }), [[0.2, () => sfx('chant')], [1, () => sfx('soulup')], [2.2, () => { sfx('awake'); buzz([40, 60, 160]); }], [3.6, () => sfx('rank')]]);
}, { c: 'gold' });

// ---------- mapa ----------
K.painters.map = (c, w, h, a, t) => T.mapArt(c, w, h, t, A.S);
scr.map = () => {
  const s = A.S, z = R.nextStep(s), wide = $('#stage').classList.contains('land'), P = wide ? T.MAP_L : T.MAP_P;
  return `<header class="head"><button class="rnd" data-a="back" aria-label="Voltar">${ic('back')}</button><h1 class="cut">O Outro Lado</h1>${btn('Mundo antigo', 'side', { k: 'sm' })}</header><div class="body map"><div class="mp">${cv('map', '', 1)}${P.map(([x, y], i) => { const q = D.OUT + i, open = s.rank >= q, now = s.rank === q && !!z, n = Math.min(D.CONQ, s.portals[q]?.c || 0); return `<button class="isl ${open ? now ? 'now' : 'own' : 'shutd'}" style="left:${x * 100}%;top:${y * 100}%" data-a="gate" data-v="${q}"><b>${open ? D.BIOMES[q].n : `Região ${D.RANKS[q]}`}</b>${open ? now ? n >= D.CONQ && s.lvl < z.lvl ? `<small>Desafio no nível ${z.lvl}</small>` : z.ok ? '<small class="go">Desafio aberto</small>' : pend(n) : `<small class="mint">${ic('check')}Seu domínio</small>` : `<small>${ic('lock')}Após a região ${D.RANKS[q - 1]}</small>`}</button>`; }).join('')}<button class="mwk" data-a="go" data-v="week">${cv(`boss:${R.weekBoss()}:-`)}<span><b>Boss da semana</b><small>${s.wk?.pay ? `${ic('check')}Prêmio recebido` : `${ic('gems')}${D.WEEK_PAY.boss} de prêmio`}</small></span>${s.wk?.pay ? '' : '<i class="dot"></i>'}</button></div></div>${nav('gates')}`;
};
// Bloco do senhor dentro da ficha da região.
export function lordRow(q) {
  const s = A.S, b = D.LORDS[q - D.OUT], z = R.nextStep(s), n = Math.min(D.CONQ, s.portals[q]?.c || 0); if (q < D.OUT) return '';
  if (s.rank > q || s.flags.trono) return `<div class="lrow own"><span class="pic">${cv(`boss:${b}:-`)}</span><span class="grow"><b>${D.BOSSES[b].n}</b><small class="mint">${ic('check')} Vencido. Esta região é sua</small></span></div>`;
  return `<div class="lrow"><span class="pic">${cv(`boss:${b}:-`)}</span><span class="grow"><b>${D.BOSSES[b].n}</b>${pend(n)}<small>${z.ok ? 'O desafio está aberto' : `${n < D.CONQ ? `Faltam ${D.CONQ - n} ${D.CONQ - n > 1 ? 'vitórias' : 'vitória'}` : ''}${n < D.CONQ && s.lvl < z.lvl ? ' e ' : ''}${s.lvl < z.lvl ? `${n < D.CONQ ? '' : 'Falta '}chegar ao ${lvlT(z.lvl)}` : ''}`}</small></span>${z.ok ? btn('Desafiar', 'lordInfo', { v: b, c: 'gold', k: 'sm' }) : ''}</div>`;
}

// ---------- Pesadelo: a arma viva de cada região ----------
// Dez olhos: abrem um a cada vitória no Pesadelo. No décimo, a arma vem com certeza.
export const owedRow = i => { const n = R.nightLeft(App.A.S, i), k = D.NIGHT_SURE - n; return `<div class="owed">${Array.from({ length: D.NIGHT_SURE }, (_, j) => cv(`nmeye:#ff2f5a:${j < k ? 1 : 0}:${j}`)).join('')}</div><small>${n > 1 ? `Garantida em ${n} vitórias` : 'Garantida na próxima vitória'}</small>`; };
export const liveCard = (i, own = R.hasLive(App.A.S, i), id = 0) => { const k = D.NIGHT[i], it = D.ITEMS[k]; return `<button class="livew ${id ? 'new' : ''}" data-a="${id ? 'peekI' : 'peek'}" data-v="${id || k}"><div class="lvp">${cv(`item:${k}:0`, '', 1)}</div><div class="lvt"><span class="lvk">${id ? 'Uma arma viva acordou' : 'Arma viva'}</span><h3>${it.n}</h3><p class="lvs">“${it.say}”</p><p><b>${D.CLASSES[it.cls].n}</b> · ${it.desc}</p>${own && !id ? `<p class="lvo">${ic('check')} Já é sua</p>` : ''}</div>${own ? '' : `<div class="lvb"><b>${Math.round(D.NIGHT_DROP * 100)}%<small>por vitória</small></b><div>${owedRow(i)}</div></div>`}</button>`; };

// As três vidas: cartas da história, Renascer, travessia, senhores das regiões e o mapa do Outro Lado.
import * as X from './neorules.js';
import { n7, fallen7 } from './neofilm.js';
import * as D from './data.js';
import * as R from './rules.js';
import * as K from './kit.js';
import * as S from './sprites.js';
import * as App from './app.js';
import * as T from './throne.js';
import * as U from './ruintale.js';
import { FILM } from './ruinfilm.js';
import './lastfilm.js';
import { mapArt, MAP4_P, MAP4_L, potRow } from './lastui.js';
import { sfx, buzz, music } from './audio.js';
import { hunterBig } from './scenes.js';
import { play } from './play.js';
import { PIECE } from './ruinstyle.js';
import { go, titleTag, head, nav, skin } from './screens.js';

const { ic, btn, bar, seal, cv, tile, sheet, shut, toast, ask, actions, $ } = K, { A, card, commit } = App, { fmt } = R;
export const scr = {};
export const pend = (o, of = D.CONQ_N(A.S.rank)) => `<span class="dompip">${Array.from({ length: of }, (_, i) => `<i class="${i < o ? 'on' : ''}"></i>`).join('')}</span>`;
const lvlT = n => `nível ${n}`;

// ---------- palco das cenas ----------
export const telling = () => !!$('#tale');
let onEnd = null;
function reel(html, paint, cls = '') {
  $('#tale')?.remove(); const e = document.createElement('div'); e.id = 'tale'; e.className = cls; e.innerHTML = `<canvas></canvas>${html}`; $('#stage').append(e); const q = e.firstChild, c = q.getContext('2d'), t0 = performance.now(); let W = 0, H = 0, odd = 0;
  const f = () => { if (!e.isConnected) return; requestAnimationFrame(f); if (odd ^= 1) return; const w = q.clientWidth, h = q.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (w !== W || h !== H) { W = w; H = h; q.width = w * d; q.height = h * d; } c.setTransform(d, 0, 0, d, 0, 0); paint(c, w, h, (performance.now() - t0) / 1000, e); }; f(); return e;
}
// Um filme curto. Um toque pula para o fim, menos quando cine é 2: esse só acaba no fim.
function film(paint, dur, done, cues = [], cine) {
  let over = false, n = 0; const fin = () => { if (over) return; over = true; onEnd = null; done(); }; onEnd = cine === 2 ? null : fin;
  reel(cine === 2 ? '' : cine ? '<button class="link skipf" data-a="taleEnd">Pular</button>' : '<div class="tap" data-a="taleEnd"></div>', (c, w, h, t) => { while (cues[n] && t >= cues[n][0]) cues[n++][1](); paint(c, w, h, Math.min(t, dur)); if (t >= dur) fin(); }, cine ? 'film cine' : 'film');
}
actions.taleEnd = () => onEnd?.();
export const fade = () => { const e = $('#tale'); if (!e) return; e.id = ''; e.classList.add('tout'); setTimeout(() => e.remove(), 460); };

// ---------- cartas da história ----------
export const seen = k => !!A.S?.flags['s_' + k];
let tale = null;
export function tell(k, done) {
  if (D.STORY[k].film) return FILMS[k](done);
  const z = D.STORY[k]; if (A.S && !seen(k)) { A.S.flags['s_' + k] = 1; commit(); } const me = card(); shut(true); music('throne'); tale = { z, i: 0, done };
  reel(`<div class="tap" data-a="taleNext"></div><div class="tx"><h1>${z.t}</h1><div class="ls"></div><div class="tf"><button class="link" data-a="taleSkip">Pular</button><span></span></div></div>`, (c, w, h, t) => { const q = w > h ? h : h * 0.72; T.storyArt(c, w, q, t, z.art[0], z.art[1], me); if (q < h) { c.fillStyle = '#070407'; c.fillRect(0, q, w, h - q); } }); actions.taleNext();
}
actions.taleNext = () => {
  if (!tale) return; const { z } = tale, e = $('#tale'); if (tale.i >= z.L.length) return; const p = document.createElement('p'); p.textContent = z.L[tale.i++]; $('.ls', e).append(p); sfx('page');
  $('.tf', e).innerHTML = tale.i < z.L.length ? `<button class="link" data-a="taleSkip">Pular</button><span class="dim">Toque para continuar</span>` : btn('Continuar', 'taleSkip', { c: 'red', k: 'w100' });
};
actions.taleSkip = () => { const q = tale; if (!q) return; tale = null; q.done?.(); fade(); };
// A próxima história que o caçador já viveu e ainda não viu.
const lived = { re1: s => s.re > 0, limiar: s => s.flags.limiar, re2: s => s.re > 1, o9: s => s.flags.lado, o10: s => s.rank > 9, o11: s => s.rank > 10, o12: s => s.rank > 11, o13: s => s.rank > 12, o23: s => s.rank > 22, o24: s => s.rank > 23, o25: s => s.rank > 24, o26: s => s.rank > 25, fim: s => s.flags.trono };
export const mark = k => { if (A.S && !seen(k)) { A.S.flags['s_' + k] = 1; commit(); } };
export function nextTale() { if (X.canFall(A.S) && A.S.flags.rei7) { fallen7(); return true; } const k = Object.keys(lived).find(q => lived[q](A.S) && !seen(q)); if (!k) return false; tell(k, () => go('hub', null, true)); return true; }
scr.tales = () => `${skin}${head('Memórias')}<div class="body"><div class="cols">${Object.entries(D.STORY).map(([k, z]) => { const on = seen(k); return `<button class="gate ${on ? '' : 'lock'}" ${on ? `data-a="retell" data-v="${k}"` : 'disabled'}>${cv(`land:${z.art[0]}${on && z.art[1] !== 'hero' ? ':' + z.art[1] : ''}`)}<div><h3>${on ? z.t : 'Ainda não vivida'}</h3><p>${on ? z.L[0] || z.sub : `${ic('lock')} Continue a sua história`}</p></div></button>`; }).join('')}</div></div>`;
actions.retell = k => tell(k, () => go('tales', null, true));

// ---------- próximo passo ----------
export const lordName = b => D.BOSSES[b].n;
export const stepName = z => ({ exam: 'Prova de Rank liberada', re: 'Renascer liberado', porta: 'O Guardião espera você', cross: A.S.re > 2 ? 'A Origem se abriu' : 'O último portal mudou', lord: 'Desafio de domínio', throne: 'A última luta', coroa: 'O trono é seu', queda: 'A festa vai começar', ruina: 'A Ruína está de pé', origem: 'A última porta', fuse: 'Rank novo', bate: 'Alguém está batendo' })[z.k];
actions.step = () => { const z = R.nextStep(A.S); if (!z?.ok) return; if (z.k === 'bate') actions.knockInfo(); else if (z.k === 'exam') actions.examInfo(); else if (z.k === 're' || z.k === 'porta') go('reborn'); else if (z.k === 'cross') actions.crossInfo(); else if (z.k === 'coroa') actions.coronaInfo(); else if (z.k === 'queda') actions.festaInfo(); else if (z.k === 'fuse') { R.fuseUp(A.S); commit(); go('hub', null, true); } else actions.lordInfo(z.b); };
const nextT = z => ({ exam: z.n >= z.of ? `Nível ${z.lvl} libera a prova do rank ${D.RANKS[A.S.rank + 1]}` : A.S.lvl >= z.lvl ? `${z.of - z.n > 1 ? `Faltam ${z.of - z.n} vitórias` : 'Falta 1 vitória'} aqui para a prova do rank ${D.RANKS[A.S.rank + 1]}` : `Nível ${z.lvl} e ${z.of} vitórias aqui liberam a prova do rank ${D.RANKS[A.S.rank + 1]}`, re: `Nível ${z.lvl} libera o Renascer`, porta: `Nível ${z.lvl} acorda o Guardião do Limiar`, cross: A.S.re > 2 ? `Nível ${z.lvl} e ${z.of} vitórias aqui abrem a Origem` : `Nível ${z.lvl}: este portal não vai fechar`, fuse: `Nível ${z.lvl} e ${z.of} vitórias aqui: rank ${D.RANKS[A.S.rank + 1]}`, ruina: `Nível ${z.lvl} para enfrentar a Ruína`, origem: `Nível ${z.lvl} e ${z.of} vitórias abrem a última porta`, lord: `Nível ${z.lvl} e ${z.of} vitórias abrem o desafio`, throne: `Nível ${z.lvl} e ${z.of} vitórias abrem a última luta`, coroa: '', queda: '', bate: `Nível ${z.lvl}: alguma coisa se mexe atrás da porta` })[z.k];
const FAR = ['lord', 'throne', 'coroa', 'queda', 'ruina', 'origem', 'bate'], isFar = z => FAR.includes(z.k) || z.k === 're' && A.S.re === 2;
// O cartão e os botões grandes da Base, dos dois lados.
export function goal(upd) {
  const s = A.S, far = App.beyond(), z = R.nextStep(s), t = far ? s.rank : Math.min(s.rank, D.TOP), here = z && far === isFar(z), fz = !far && s.re > 2, g = D.fuseOf(t);
  const big = { exam: ['Prova de Rank', 'crown', 'gold'], re: ['Renascer', 'phoenix', 'gold'], porta: ['Enfrentar o Guardião', 'phoenix', 'gold'], cross: s.re > 2 ? ['Entrar na Origem', 'portal', 'gold'] : ['Atravessar o portal', 'portal', 'red'], lord: ['Desafio de domínio', 'crown', 'gold'], throne: ['A última luta', 'crown', 'gold'], coroa: ['Coroação', 'crown', 'gold'], queda: ['Começar a festa', 'crown', 'gold'], ruina: ['Enfrentar a Ruína', 'flame', 'red'], origem: ['A última porta', 'crown', 'gold'], fuse: ['Subir de rank', 'crown', 'gold'], bate: ['Alguém está batendo', 'portal', 'gold'] }[z?.k];
  const idle = far ? s.flags.lista ? 'A porta ficou aberta. Cace à vontade' : s.re > 2 ? 'A Origem está em paz. Cace à vontade' : 'O trono é seu. Cace à vontade' : fz ? 'Os portais são seus' : 'O último portal';
  const cardB = `<button class="next" data-a="${fz ? 'fgate' : 'gate'}" data-v="${fz ? g : t}">${fz ? cv(`fuse:${g}`) : cv(`land:${t}:${D.PORTAL_BOSS[t][0]}`)}<span class="grow"><small>${far ? t >= D.ULT ? 'O Último Rank' : `Região ${D.RANKS[t]}` : 'Próximo alvo'}</small><b class="cut">${fz ? D.FUSE[g].n : D.BIOMES[t].n}</b>${here && z.n != null ? pend(z.n, z.of) : ''}<small>${here ? nextT(z) : idle}</small></span>${ic('next')}</button>`;
  if (X.canFall(s)) return `<div class="goal">${upd}<button class="fall7" data-a="fallInfo">${cv('hall')}<span><small>Um mundo inteiro novo</small><b>O tempo passa</b><i>Nível sem limite, ranks novos, seis reinos</i></span></button><div class="row">${btn('Jogar em grupo', 'coop', { c: 'mint', i: 'people' })}${btn('Caçar', 'gate', { c: 'red', v: t, i: 'sword' })}</div></div>`;
  return `<div class="goal">${upd}${here && z.ok ? btn(big[0], 'step', { c: big[2] + ' big', k: 'exam', i: big[1] }) : cardB}<div class="row">${btn('Jogar em grupo', 'coop', { c: 'mint', i: 'people' })}${btn('Caçar', fz ? 'fgate' : 'gate', { c: 'red', v: fz ? g : t, i: 'sword' })}</div></div>`;
}

// ---------- senhores e o Guardião ----------
const LORD_T = { guardiao: 'Ele guarda a ponte entre as vidas. Vença e ele deixa você renascer pela segunda vez, e vem junto como sombra.', voce: 'Ele usa o que você usava quando renasceu pela primeira vez. Conhece cada golpe seu.', ruina: 'Ela derrubou o seu império numa noite. Desta vez você sabe o nome dela, e ela sabe o seu.', origem: 'Todo portal nasceu aqui. Ela não ataca: ela defende a única porta que nunca se fechou.', regente: 'Ficou com o trono enquanto você estava no chão. Usa a sua cadeira e a sua luz.', recrutador: 'Foi ele quem bateu na sua porta. Leva o mais forte de cada mundo, e nunca voltou de mãos vazias.', fomeestrada: 'A estrada inteira cabe na boca dela. Quem anda por aqui já está sendo engolido.', arquivista: 'Escreveu a ficha de todo caçador que já existiu. Sabe de cor tudo que você errou.', campeaz: 'Mil lutas, nenhuma derrota. Está aqui há tanto tempo que esqueceu o próprio mundo.', numeroum: 'O primeiro caçador que existiu. Inventou os ranks para achar alguém do tamanho dele.' };
const RUIN = b => D.BOSSES[b].t >= D.RUI && D.BOSSES[b].t < D.ORI && b !== 'ruina';
// O que muda quando ele cai
function prize(b) {
  const q = D.LORDS.indexOf(b) + D.OUT, nx = q + 1, s = A.S;
  if (b === 'guardiao') return ['A vitória abre o segundo Renascer', 'O Guardião vira a sombra mais forte do jogo.'];
  if (b === 'voce') return ['A vitória termina a espera', `Ele vira sua sombra. Você ganha a Coroa do trono e o título ${titleTag('Dono do Trono')}.`];
  if (b === 'ruina') return ['A vitória devolve o império', `A Ruína vira sua sombra. Você ganha a espada ${D.ITEMS.coroacaida.n} e o título ${titleTag('Fim da Ruína')}.`];
  if (b === 'origem') return ['Atrás dela está a última porta', `A Origem vira sua sombra. Você ganha ${D.ITEMS.primeiraluz.n} e o título ${titleTag('O Começo')}.`];
  if (b === 'numeroum') return ['Depois dele não sobra nenhum rank', `O Número Um vira sua sombra. Você ganha ${D.ITEMS.ultimorank.n} e o título ${titleTag('Sem Rank')}.`];
  if (D.BOSSES[b].t >= D.ULT) return [`A vitória abre ${D.BIOMES[nx].n}`, `Mais gente volta para a sua Base · sombras até o nível ${10 + 5 * nx} · equipamentos novos na forja`];
  if (RUIN(b)) return [`Ele guarda o ${['primeiro', 'segundo', 'terceiro', 'quarto', 'último'][q - D.RUI]} pedaço da coroa`, `${D.FORM[q - D.RUI + 1][1]} na Forma de Imperador${q < D.RUI_LAST ? ` · ${D.BIOMES[nx].n} se abre` : ' · a Ruína vai aparecer'}`];
  return [`A vitória abre a região ${D.RANKS[nx]}`, `${D.BIOMES[nx].n} · sombras até o nível ${10 + 5 * nx} · equipamentos novos na forja`];
}
actions.lordInfo = b => {
  const z = D.BOSSES[b], q = D.LORDS.indexOf(b), bio = b === 'guardiao' ? D.LIMIAR : b === 'ruina' ? D.RUI_LAST : Math.floor(D.BOSSES[b].t), W = prize(b), rule = D.RULES[bio];
  sheet(`<div class="hero-land wkh">${cv(`land:${bio}`, '', 1)}<span class="wkb">${cv(`boss:${b}:-`, '', 1)}</span><h2>${z.n}</h2></div><p class="saying">“${z.say.find(Boolean)}”</p><p class="lead">${LORD_T[b] || (RUIN(b) ? 'Um general da Ruína. Tomou esta região quando a sua coroa quebrou.' : 'O senhor desta região. Quem vence fica com o domínio.')} A luta é um duelo em ${z.p3 ? 'três' : 'duas'} fases: só você e as suas sombras.</p>${rule ? `<p class="lead rul">${ic('warn')}<span><b>${rule.n}.</b> A regra da região continua valendo aqui dentro.</span></p>` : ''}<div class="box gold" style="margin:.8rem 0"><b>${W[0]}</b><p>${W[1]}</p></div>${lordSkill(b) ? lesson(lordSkill(b)) : ''}${potRow('lord')}${btn('Enfrentar', 'lordGo', { v: b, c: 'red big', k: 'w100', i: 'sword' })}`);
};
actions.lordGo = b => { const f = () => play.start({ mode: 'lord', tier: Math.min(D.END, Math.floor(D.BOSSES[b].t)), boss: b }); if (b === 'guardiao' && !seen('limiar')) tell('limiar', f); else f(); };
const lordSkill = b => Object.keys(D.SKILLS).find(k => D.SKILLS[k].rg === D.OUT + D.LORDS.indexOf(b));
const lesson = (k, won) => { const z = D.SKILLS[k], s = A.S; return `<div class="lesson ${won ? 'won' : ''}" style="--k:${z.col}"><span class="skl big arc" style="--k:${z.col}">${ic(k)}</span><span class="grow"><small>${won ? 'Nova habilidade' : 'Ensina ao ser vencido'}</small><b>${z.n}</b><p>${z.d}</p></span></div>${won && !s.slots.includes(k) ? btn('Levar para a luta', 'skNew', { v: k, c: 'gold', k: 'w100' }) : ''}`; };
export function lordBox(b, won) {
  const s = A.S; if (!won) return `<div class="box"><p class="lead">${b === 'voce' ? 'Ele limpa a lâmina e senta de novo. Você sabe como ele pensa: pensa igual a você.' : 'Cada fase tem golpes próprios. Decore o aviso no chão, guarde a esquiva e volte.'}</p></div>`;
  if (b === 'guardiao') return `<div class="box gold" style="text-align:center"><h2>A porta está aberta</h2><p class="lead">Renasça pela segunda vez quando quiser. O Guardião vai com você.</p></div>`;
  if (b === 'voce') return `<div class="box gold" style="text-align:center"><h2>Rei dos dois lados</h2><p class="lead">A sua primeira vida agora anda com você, como sombra. A Coroa do trono está no Vestiário.</p></div>${lesson('decreto', 1)}`;
  const sword = k => `<div class="lesson won" style="--k:${D.ITEMS[k].c2}"><span class="swp">${cv(`item:${k}:0`, '', 1)}</span><span class="grow"><small>Arma única</small><b>${D.ITEMS[k].n}</b><p>${k === 'ultimorank' ? 'Era a caneta que escrevia a lista. Agora só risca.' : k === 'coroacaida' ? 'A coroa que caiu virou lâmina. O seu nome continua gravado nela.' : 'O primeiro corte do mundo foi feito de luz. Este é o segundo.'}</p></span></div>`;
  if (b === 'ruina') return `<div class="box gold" style="text-align:center">${crownRow(5)}<h2>O império está de pé</h2><p class="lead">A Ruína caiu, mas ela era só a raiz. O que a plantou continua vivo, atrás de uma porta que só se abre para quem renasce como Imperador.</p></div>${sword('coroacaida')}`;
  if (b === 'origem') return `<div class="box gold" style="text-align:center"><h2>O Começo</h2><p class="lead">Não existe mais portal que você não possa fechar, nem abrir. A Origem agora anda com você.</p></div>${sword('primeiraluz')}`;
  if (b === 'numeroum') return `<div class="box gold" style="text-align:center"><h2>Sem Rank</h2><p class="lead">Ninguém mais pode medir você. O Número Um agora anda ao seu lado, e está aprendendo a ser o segundo.</p></div>${sword('ultimorank')}`;
  if (D.BOSSES[b].t >= D.ULT) return `<div class="box gold" style="text-align:center"><h2>${D.BIOMES[s.rank].n}</h2><p class="lead">O caminho está aberto. Mais gente que foi levada chegou à sua Base.</p></div>${lordSkill(b) ? lesson(lordSkill(b), 1) : ''}`;
  if (RUIN(b)) { const n = R.pieces(s), F = D.FORM[n]; return `<div class="box gold" style="text-align:center">${crownRow(n)}<h2>${F[0]}</h2><p class="lead"><b class="gold">Forma de Imperador:</b> ${F[1].toLowerCase()}. ${n < 5 ? `O caminho para ${D.BIOMES[s.rank].n} está aberto.` : 'A coroa está inteira. No salão do trono, alguma coisa acordou.'}</p></div>${lordSkill(b) ? lesson(lordSkill(b), 1) : ''}`; }
  return `<div class="box gold" style="text-align:center"><div style="display:grid;place-items:center">${seal(s.rank, 7)}</div><h2>Domínio ${D.RANKS[s.rank]}</h2><p class="lead">O caminho para ${D.BIOMES[s.rank].n} está aberto.</p></div>${lordSkill(b) ? lesson(lordSkill(b), 1) : ''}`;
}
// Os cinco pedaços da coroa: os que já voltaram brilham
export const crownRow = n => `<div class="crw">${cv(`crown:${n}`, '', 1)}<div>${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="--k:${PIECE[i]}"></i>`).join('')}</div></div>`;
K.painters.hall = (c, w, h, a, t) => T.storyArt(c, w, h, t, D.LAST, 'hero', card());
K.painters.crown = (c, w, h, n, t) => U.crownArt(c, w, h, +n, t);
K.painters.fuse = (c, w, h, g, t) => U.fuseArt(c, w, h, +g, t);

// ---------- travessia ----------
const flip = (to, then) => { App.A.set.side = to; App.applySet(); then?.(); };
actions.crossInfo = () => A.S.re > 2 ? sheet(`<div class="hero-land">${cv('land:19:maeraiz')}<h2>A Origem</h2></div><p class="lead">Os três portais se fecharam. No lugar deles ficou uma raiz, e ela desce até um lugar mais velho que o primeiro portal.</p><div class="box gold" style="margin:.8rem 0"><b>Três regiões que ninguém nunca viu</b><p>Inimigos, armas e armaduras novos, e nível até ${D.ORI_LVL}. ${R.heirs(A.S).some(i => R.sealed(A.S, i)) ? 'As peças da vida passada quebram o selo e acordam.' : ''}</p></div>${btn('Descer', 'crossGo', { c: 'gold big', k: 'w100', i: 'portal' })}`) : sheet(`<div class="hero-land">${cv('land:8:primeiro')}<h2>O último portal</h2></div><p class="lead">Você venceu o Nada, e o portal não fechou. Do lado de lá há uma luz acesa.</p><div class="box gold" style="margin:.8rem 0"><b>O Outro Lado</b><p>Cinco regiões, inimigos, armas e armaduras novos, e nível até ${D.OUT_LVL}. Dá para voltar ao mundo antigo quando quiser.</p></div>${btn('Atravessar', 'crossGo', { c: 'red big', k: 'w100', i: 'portal' })}`);
actions.crossGo = () => { const me = card(); if (!R.cross(A.S)) return; flip(1); commit(); shut(true); music(null); const o = A.S.re > 2; film((c, w, h, t) => o ? U.downArt(c, w, h, t, me) : T.crossArt(c, w, h, t, me), T.CROSS_T, () => o ? (go('hub', null, true), fade()) : tell('o9', () => go('hub', null, true)), o ? [[0.1, () => sfx('gate6')], [0.9, () => sfx('comet')], [3.2, () => sfx('comet')], [4.5, () => { sfx('ki:dawn'); buzz(120); }]] : [[0.1, () => sfx('bell')], [1.5, () => { sfx('tear'); buzz([40, 60, 40]); }], [2.8, () => sfx('tear')], [3.9, () => { sfx('ki:implode'); buzz(120); }]]); };
// Ida e volta entre os dois mundos: o rasgo se abre até cobrir a tela.
actions.side = () => { const to = App.beyond() ? 0 : 1, col = to ? '#ff3a58' : '#62f0c4'; sfx('tear'); buzz(25); film((c, w, h, t) => { c.clearRect(0, 0, w, h); const k = Math.min(1, t / 0.8), e = k * k * k; c.fillStyle = `rgba(6,8,12,${0.55 * k})`; c.fillRect(0, 0, w, h); T.tear(c, w / 2, h / 2, h * (0.35 + 1.5 * e), t * 3, col, 0.25 + 9 * e); }, 0.8, () => { flip(to); go('hub', null, true); fade(); }); };

// ---------- Renascer ----------
const KEEP = ['Sombras, de volta ao nível 1', 'Gems e poções', 'Visuais, títulos e molduras', 'Conquistas, coleção e recordes'], KEEP3 = ['Uma arma, uma armadura e uma relíquia', 'Sombras e habilidades do Outro Lado, de volta ao nível 1', 'A Forma de Imperador completa', 'Gems, visuais, títulos e recordes'], LOSE3 = ['Nível, rank e atributos', 'Habilidades dos portais', 'O resto dos equipamentos', 'Cash, essência e castelos'], LOSE = ['Nível, rank e atributos', 'Habilidades', 'Armas, armaduras e relíquias', 'Cash, essência e castelos'];
const dressed = n => { const c = structuredClone(card()); for (const [k, i] of D.RE_GIFT[n]) if (['frame', 'banner'].includes(k)) c.prof[k] = i; else c.look[k] = i; c.look.tw = c.look.ta = ''; return c; };
K.painters.gift = (c, w, h, n, t) => { const q = dressed(+n), col = +n > 1 ? ['#5a4ab8', '#1a1a44', '#0a0b1c'] : ['#b8501c', '#3a1610', '#0e0708'], g = c.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, Math.max(w * 0.6, h)); g.addColorStop(0, col[0]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.fillRect(0, 0, w, h); if (+n === 1) T.deadSun(c, w / 2, h * 0.34, h * 0.19, t, 1); else for (const [r, s] of [[0.46, 0.1], [0.38, -0.16]]) { c.save(); c.translate(w / 2, h * 0.46); c.rotate(t * s); c.strokeStyle = 'rgba(230,220,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, h * r, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.strokeRect(h * r - 5, -5, 10, 10); } c.restore(); } const z = Math.min(h / 122, w / 150); hunterBig(c, w / 2 - 8, h * 0.72, z, q, t); const f = c.createLinearGradient(0, h * 0.68, 0, h); f.addColorStop(0, 'rgba(8,5,8,0)'); f.addColorStop(0.45, 'rgba(8,5,8,.82)'); f.addColorStop(1, 'rgba(8,5,8,.95)'); c.fillStyle = f; c.fillRect(0, h * 0.66, w, h * 0.34); };
K.painters.gift3 = (c, w, h, n, t) => U.gift3(c, w, h, t, dressed(3), pickC || A.S.crown);
const giftName = (k, i) => k === 'frame' ? D.FRAMES[i] : k === 'banner' ? D.BANNERS[i][0] : D.LOOK[k][i], GK = { fit: 'Traje', cape: 'Asas', ws: 'Tema de arma', au: 'Presença', gate: 'Entrada', frame: 'Moldura', banner: 'Faixa', shc: 'Sombras' };
const gift = ([k, i]) => `<span>${k === 'frame' ? `<i class="gb"><i class="frs fr fr${i}"></i></i>` : k === 'banner' ? `<i class="gb"><i class="bnr" style="background:linear-gradient(135deg,${D.BANNERS[i][1]},${D.BANNERS[i][2]});border-color:${D.BANNERS[i][3]}"></i></i>` : cv(`lk:${k}:${i}`)}<b>${giftName(k, i)}</b><small>${GK[k]}</small></span>`;
const mulT = x => String(x).replace('.', ',');
let pickC = '';
const RT = [, 'Renascido', 'Senhor do Limiar', 'Três Vezes Nascido'], RO = [, 'Primeiro Renascer', 'Segundo Renascer', 'Terceiro Renascer'];
// As três Coroas: uma escolha que muda a vida inteira
const crowns = done => { const s = A.S, on = done ? s.crown : pickC; return `<div class="sec">${done ? 'Sua Coroa' : 'Escolha uma Coroa'} <small>${done ? `trocar custa ${D.CROWN_SWAP} gems` : 'troca depois por gems'}</small></div><div class="crs">${Object.entries(D.CROWNS).map(([k, z]) => `<button class="cro ${on === k ? 'on' : ''}" data-a="${done ? 'croSwap' : 'croPick'}" data-v="${k}" style="--k:${z.c}">${cv(`crw:${k}`, '', 1)}<b>${z.n}</b><em>${z.q}</em><ul>${z.d.map(x => `<li>${x}</li>`).join('')}</ul>${on === k ? `<span class="crk">${ic('check')}${done ? 'Em uso' : 'Escolhida'}</span>` : ''}</button>`).join('')}</div>`; };
K.painters.crw = (c, w, h, k, t) => U.crownPick(c, w, h, k, t);
actions.croPick = k => { pickC = k; sfx('ki:crown'); buzz(20); const y = $('.rbc')?.scrollTop, b = $('.rbb')?.scrollTop; go('reborn', null, true); if ($('.rbc')) $('.rbc').scrollTop = y; if ($('.rbb')) $('.rbb').scrollTop = b; };
actions.croSwap = k => { const s = A.S; if (k === s.crown) return; if (s.gems < D.CROWN_SWAP) return toast(`Faltam ${fmt(D.CROWN_SWAP - s.gems)} gems`, 'bad'); ask(`Trocar para a ${D.CROWNS[k].n}?`, D.CROWNS[k].d.join('. ') + '.', `Trocar por ${D.CROWN_SWAP}`, () => { if (R.swapCrown(s, k)) { commit(); sfx('ki:crown'); go('reborn', null, true); } }, { c: 'gold' }); };
const heirBox = () => { const s = A.S, L = R.heirs(s); return `<div class="box gold her"><b>O que atravessa com você</b><div class="grid">${L.map(i => tile(i)).join('')}</div><p>${s.re > 2 ? 'Vieram da vida passada. Seladas, elas crescem com o seu rank e acordam de vez na Origem.' : 'O que estiver no corpo agora vai junto, selado. Cresce com você e acorda de vez na Origem. Quer levar outra peça? Equipe antes.'}</p></div>`; };
scr.reborn = () => {
  const s = A.S, done = s.re >= D.RE_MAX, n = Math.min(D.RE_MAX, s.re + 1), m = D.RE[n], was = D.RE[s.re], ready = R.reReady(s), can = R.canRe(s), tt = RT[n];
  const foot = done ? `<p class="need gold">${ic('phoenix')}Você vive a quarta vida</p>` : can && n > 2 && !pickC ? btn('Escolha uma Coroa', 'reAsk', { c: 'gold big', k: 'w100', i: 'crown', off: true }) : can ? btn('Renascer', 'reAsk', { c: 'gold big', k: 'w100', i: 'phoenix' }) : ready ? btn(n > 2 ? 'Enfrentar a Ruína' : 'Enfrentar o Guardião', 'lordInfo', { v: n > 2 ? 'ruina' : 'guardiao', c: 'red big', k: 'w100', i: 'sword' }) : `<p class="need">${ic('lock')}Exige nível ${D.RE_LVL[s.re]} ${n > 2 ? 'e o fim da Ruína' : 'e rank N'}</p>`;
  return `${skin}${head('Renascer')}<div class="body rbb"><div class="rbs"><div class="doll rbd">${cv((n > 2 ? 'gift3:' : 'gift:') + n, '', 1)}<div class="rbt"><small>${RO[n]}</small>${titleTag(tt)}</div></div><div class="rbc"><div class="muls"><div>${ic('cash')}<b>${mulT(m.cash)}×</b><small>cash para sempre${was.cash > 1 && !done ? `<br>hoje: ${mulT(was.cash)}×` : ''}</small></div><div>${ic('star', 'mint')}<b>${mulT(m.exp)}×</b><small>EXP para sempre${was.exp > 1 && !done ? `<br>hoje: ${mulT(was.exp)}×` : ''}</small></div></div>
  ${n === 1 ? `<div class="box gold"><b>${ic('auto')} Luta automática no Pesadelo</b><p>Nos portais que você já venceu, o caçador passa a lutar sozinho também no Pesadelo.</p></div>` : ''}${n > 2 ? crowns(done) + heirBox() + `<div class="box fus">${cv('fuse:1', '', 1)}<span><b>Os nove portais viram três</b><p>Cada um mistura três regiões na mesma arena, com dois bosses juntos no fim. Sem prova de rank: vença e suba.</p></span></div>` : ''}${n === 2 ? `<div class="box gold grd"><span class="pic">${cv('boss:guardiao:0', '', 1)}</span><span><b>Guardião do Limiar</b><p>${done ? 'Luta ao seu lado desde que você renasceu.' : 'Vença-o e comece a terceira vida com ele: a sombra mais forte do jogo.'}</p></span></div>` : ''}
  <div class="sec">${done ? 'Você ganhou' : 'Você ganha'}</div><div class="lk big gifts">${D.RE_GIFT[n].map(gift).join('')}</div>
  <div class="kl"><div class="box"><b class="mint">Fica com você</b><ul>${(n > 2 ? KEEP3 : KEEP).map(x => `<li>${ic('check', 'mint')}${x}</li>`).join('')}</ul></div><div class="box deep"><b>Volta ao começo</b><ul class="dim">${(n > 2 ? LOSE3 : LOSE).map(x => `<li>${ic('auto')}${x}</li>`).join('')}</ul></div></div>
  ${n === 1 && !done ? '<p class="lead">Você passa por tudo de novo, bem mais rápido e com o exército ao seu lado.</p>' : done ? '' : n > 2 ? `<p class="lead">O nível vai até ${D.ORI_LVL}. Depois do último portal fundido, a Origem se abre: três regiões novas e o fim de verdade.</p>` : '<p class="lead">Na terceira vida o nível vai além do 130, e o último portal leva a outro mundo.</p>'}</div></div></div><div class="foot">${foot}</div>`;
};
actions.reInfo = () => go('reborn');
actions.reAsk = () => ask(['Renascer?', 'Renascer pela segunda vez?', 'Renascer pela terceira vez?'][A.S.re], A.S.re > 1 ? `${D.CROWNS[pickC]?.n}. Vão com você: ${R.heirs(A.S).map(i => R.itemName(i)).join(', ')}. O resto volta ao começo, e não dá para desfazer.` : 'Nível, rank, equipamentos, cash, essência e castelos voltam ao começo. Não dá para desfazer.', 'Renascer agora', () => {
  const a = card(); if (A.S.re > 1 && !pickC || !R.reborn(A.S, pickC || undefined)) return; const n = A.S.re, g = R.claimAch(A.S, 'x' + n); A.S.prof.title = RT[n]; if (n > 2) { mark('re3'); flip(0); } commit(); const b = card(); music(null);
  if (n > 2) return cine('re3', { me: b, was: a, crown: A.S.crown }, () => { go('hub', null, true); fade(); if (g) toast(`+${g} gems pela conquista`, 'gold'); });
  film((c, w, h, t) => T.bornArt(c, w, h, t, a, b, n), T.BORN_T, () => tell(n > 1 ? 're2' : 're1', () => { go('hub', null, true); if (g) toast(`+${g} gems pela conquista`, 'gold'); }), [[0.2, () => sfx('chant')], [1, () => sfx('soulup')], [2.2, () => { sfx('awake'); buzz([40, 60, 160]); }], [3.6, () => sfx('rank')]]);
}, { c: 'gold' });

// ---------- mapa ----------
// Três mapas: o Outro Lado, o que a Ruína deixou dele, e a Origem.
let old = 0;
const mapKind = () => { const s = A.S; return s.re > 2 ? s.rank >= D.ULT && !old ? 3 : 2 : s.rank >= D.RUI && !old ? 1 : 0; };
K.painters.map = (c, w, h, a, t) => +a > 2 ? mapArt(c, w, h, t, A.S) : +a ? U.mapArt(c, w, h, t, A.S, +a) : T.mapArt(c, w, h, t, A.S);
actions.mapOld = v => { old = +v; sfx('page'); go('gates', null, true); };
scr.map = () => {
  const s = A.S, z = R.nextStep(s), wide = $('#stage').classList.contains('land'), M = mapKind(), P = M === 3 ? wide ? MAP4_L : MAP4_P : M === 2 ? wide ? U.MAP3_L : U.MAP3_P : wide ? T.MAP_L : T.MAP_P, q0 = [D.OUT, D.RUI, D.ORI, D.ULT][M];
  const isl = ([x, y], i) => {
    const q = q0 + i, open = s.rank >= q, own = s.rank > q || q === D.RUI_LAST && s.flags.ruina || q === D.ORI_LAST && s.flags.origem || q === D.ULT_LAST && s.flags.lista || q === D.LAST && s.flags.trono, now = s.rank === q && !own, of = D.CONQ_N(q), n = Math.min(of, s.portals[q]?.c || 0);
    return `<button class="isl m${M} ${open ? now ? 'now' : 'own' : 'shutd'}" style="left:${x * 100}%;top:${y * 100}%" data-a="gate" data-v="${q}"><b>${open ? D.BIOMES[q].n : M === 3 ? 'Ainda trancado' : `Região ${D.RANKS[q]}`}</b>${open ? now ? z.ok ? `<small class="go">${z.k === 'ruina' ? 'A Ruína está aqui' : z.k === 'origem' ? 'A última porta' : 'Desafio aberto'}</small>` : n >= of || z.k === 'ruina' ? `<small>Desafio no nível ${z.lvl}</small>` : pend(n, of) : `<small class="mint">${ic('check')}${['Seu domínio', 'Reconquistada', 'Seu domínio', 'Livre'][M]}</small>` : `<small>${ic('lock')}${M === 3 ? `Depois de ${lordName(D.LORDS[q - D.OUT - 1])}` : `Após a região ${D.RANKS[q - 1]}`}</small>`}</button>`;
  };
  return `<header class="head"><button class="rnd" data-a="back" aria-label="Voltar">${ic('back')}</button><h1 class="cut">${['O Outro Lado', 'A Ruína', 'A Origem', 'O Último Rank'][M]}</h1>${btn(M > 1 ? 'Portais' : 'Mundo antigo', 'side', { k: 'sm' })}</header><div class="body map"><div class="mp">${cv('map:' + M, '', 1)}${P.map(isl).join('')}${s.re < 3 && s.rank >= D.RUI || s.rank >= D.ULT ? `<button class="mol" data-a="mapOld" data-v="${old ? 0 : 1}">${ic(old ? s.re > 2 ? 'portal' : 'flame' : 'clock')}${s.re > 2 ? old ? 'O Último Rank' : 'A Origem' : old ? 'Agora' : 'Antes'}</button>` : ''}<button class="mwk" data-a="go" data-v="week">${cv(`boss:${R.weekBoss()}:-`)}<span><b>Boss da semana</b><small>${s.wk?.pay ? `${ic('check')}Prêmio recebido` : `${ic('gems')}${D.WEEK_PAY.boss} de prêmio`}</small></span>${s.wk?.pay ? '' : '<i class="dot"></i>'}</button></div></div>${nav('gates')}`;
};
// Bloco do senhor dentro da ficha da região.
export function lordRow(q) {
  if (q < D.OUT) return ''; const s = A.S, b = D.lordOf(q, s), z = R.nextStep(s), of = D.CONQ_N(q), n = Math.min(of, s.portals[q]?.c || 0), own = s.rank > q || q === D.LAST && s.flags.trono || b === 'ruina' && s.flags.ruina || b === 'origem' && s.flags.origem || b === 'numeroum' && s.flags.lista;
  if (own) return `<div class="lrow own"><span class="pic">${cv(`boss:${b}:-`)}</span><span class="grow"><b>${D.BOSSES[b].n}</b><small class="mint">${ic('check')} Vencido. Esta região é sua</small></span></div>`;
  return `<div class="lrow"><span class="pic">${cv(`boss:${b}:-`)}</span><span class="grow"><b>${D.BOSSES[b].n}</b>${b === 'ruina' ? '' : pend(n, of)}<small>${z.ok ? 'O desafio está aberto' : b === 'ruina' ? `Falta chegar ao ${lvlT(z.lvl)}` : `${n < of ? `Faltam ${of - n} ${of - n > 1 ? 'vitórias' : 'vitória'}` : ''}${n < of && s.lvl < z.lvl ? ' e ' : ''}${s.lvl < z.lvl ? `${n < of ? '' : 'Falta '}chegar ao ${lvlT(z.lvl)}` : ''}`}</small></span>${z.ok ? btn('Desafiar', 'lordInfo', { v: b, c: 'gold', k: 'sm' }) : ''}</div>`;
}

// ---------- As quatro cenas ----------
// o = quem aparece: me (agora), was (antes), past (a primeira vida), team (sombras em campo)
// Dois botões por cima da última imagem do filme
export function choice(L, fn) { const e = $('#tale'), d = document.createElement('div'); if (!e) return fn(L[0][0]); $('.skipf', e)?.remove(); d.className = 'pick7'; d.innerHTML = L.map(([k, n, s, i]) => `<button data-a="pick7" data-v="${k}">${ic(i)}<b>${n}</b><small>${s}</small></button>`).join(''); e.append(d); actions.pick7 = k => { actions.pick7 = null; sfx('tap'); fn(k); }; }
export function cine(k, o, done) {
  const s = A.S, F = FILM[k], team = o.team || s.team.map(id => s.shadows.find(z => z.id === id)?.b).filter(Boolean); shut(true); music(F.music || null);
  film((c, w, h, t) => F.paint(c, w, h, t, { ...o, team }), F.T, done, F.cues.map(([at, f, b]) => [at, () => { if (f) sfx(f); if (b) buzz(b); }]), o.lock ? 2 : 1);
}
export const emperor = () => { const c = structuredClone(card()); Object.assign(c.look, { fit: 9, cape: 12, hood: 7, ta: '' }); return c; };
const ragged = () => { const c = structuredClone(card()); Object.assign(c.look, { fit: 10, cape: 1, hood: 0, ta: '' }); return c; };
// Rever nas Memórias
const FILMS = {
  coroa: d => cine('coroa', { was: card(), me: emperor() }, () => { d?.(); fade(); }),
  queda: d => cine('queda', { me: emperor() }, () => cine('caiu', { me: emperor(), rag: ragged(), past: A.S.past }, () => { d?.(); fade(); })),
  re3: d => cine('re3', { me: card(), was: emperor(), crown: A.S.crown || 'sombras' }, () => { d?.(); fade(); }),
  final: d => cine('final', { me: card() }, () => { d?.(); fade(); }),
  batida: d => cine('batida', { me: card() }, () => { d?.(); fade(); }),
  lista: d => cine('lista', { me: card() }, () => { d?.(); fade(); }),
  velho: d => n7.film('velho', d), traicao: d => n7.film('traicao', d), trono7: d => n7.film('trono7', d)
};
actions.coronaInfo = () => sheet(`<div class="hero-land">${cv('hall', '', 1)}<h2>A Coroação</h2></div><p class="lead">O trono está vazio e todo mundo está olhando para você. As sombras já se ajoelharam.</p><div class="box gold" style="margin:.8rem 0"><b>Quem senta aqui vira ${titleTag('Imperador')}</b><p>Traje, manto e coroa de Imperador · a Forma de Imperador na luta · nível até ${D.RUI_LVL}</p></div>${btn('Subir ao trono', 'coronaGo', { c: 'gold big', k: 'w100', i: 'crown' })}`);
actions.coronaGo = () => {
  const was = card(); if (!R.coronate(A.S)) return; R.claimAch(A.S, 'coroado'); A.S.prof.title = 'Imperador'; mark('coroa'); commit();
  cine('coroa', { was, me: card() }, () => { go('hub', null, true); fade(); sheet(`<div class="doll rbd corb">${cv('body:me', '', 1)}<div class="rbt"><small>O povo grita o seu nome</small>${titleTag('Imperador')}</div></div><div class="box gold frmb"><span class="skl big arc" style="--k:#ffc24d">${ic('crown')}</span><span class="grow"><b>Forma de Imperador</b><p>Encha a barra do ult e toque na coroa. Você se transforma por alguns segundos: os golpes lançam luas douradas e a Legião vem junto.</p></span></div><p class="lead" style="margin:.6rem 0 .8rem">O traje, o manto e a coroa já estão no corpo. O nível agora vai até ${D.RUI_LVL}.</p>${btn('Viva o Imperador', 'shut', { c: 'gold big', k: 'w100', i: 'crown' })}`); sfx('wlord'); });
};
actions.festaInfo = () => sheet(`<div class="hero-land">${cv('hall', '', 1)}<h2>A festa da coroa</h2></div><p class="lead">A cidade inteira acendeu as luzes. Só falta você.</p><div class="box" style="margin:.8rem 0"><b>${ic('warn')} Depois desta noite não tem volta</b><p>É um momento grande da história e muda o seu império para sempre. Você não perde nível, equipamento nem gems.</p></div><div class="row">${btn('Ainda não', 'shut')}${btn('Começar', 'festaGo', { c: 'gold', i: 'crown' })}</div>`);
actions.festaGo = () => { if (R.nextStep(A.S)?.k !== 'queda') return; const me = card(); shut(true); cine('queda', { me }, () => { fade(); play.start({ mode: 'queda', tier: D.LAST }); }); };
// Volta da luta que não dava para vencer
export function afterFall(won, r) {
  if (!won || !r) return go('hub', null, true); const me = emperor(), rag = card(); mark('queda'); const g = R.claimAch(A.S, 'caido'); A.S.prof.title = 'O Que Restou'; commit();
  cine('caiu', { me, rag, past: A.S.past }, () => { go('hub', null, true); fade(); const l = A.S.inv.find(i => i.k === 'luva'); sheet(`<div class="stand r5">${cv('item:luva:0', '', 1)}</div><h2 style="text-align:center">${D.ITEMS.luva.n}</h2><p class="saying">“Foi o que sobrou dele.”</p>${crownRow(0)}<p class="lead">A coroa quebrou em cinco pedaços, e cada general da Ruína levou um. As cinco regiões do Outro Lado mudaram: inimigos, regras e donos novos. Cada pedaço que voltar levanta a sua Base e deixa a Forma de Imperador mais forte.</p>${r.ess ? `<p class="hint">A essência gasta nele voltou para você: ${ic('ess')} <b>${fmt(r.ess)}</b></p>` : ''}${l ? btn('Levantar', 'shut', { c: 'red big', k: 'w100', i: 'flame' }) : ''}`); });
}
// O fim da lista: a segunda cena do Último Rank
export const ending2 = done => { mark('lista'); cine('lista', { me: card() }, () => { done(); fade(); }); };
// Alguém bate na última porta
actions.knockInfo = () => sheet(`<div class="hero-land">${cv(`land:22:recrutador`, '', 1)}<h2>Alguém está batendo</h2></div><p class="lead">A última porta está fechada desde a Origem. E tem alguém do outro lado dela.</p><div class="box gold" style="margin:.8rem 0"><b>Um capítulo novo começa aqui</b><p>Cinco lugares, cada um jogado de um jeito. O nível vai até ${D.ULT_LVL}. Você não perde nada: nível, armas e sombras vão junto.</p></div><div class="row">${btn('Deixar bater', 'shut')}${btn('Abrir', 'knockGo', { c: 'gold', i: 'portal' })}</div>`);
actions.knockGo = () => { const me = card(); if (!R.answer(A.S)) return; mark('batida'); old = 0; flip(1); commit(); cine('batida', { me }, () => { go('hub', null, true); fade(); }); };
export const ending = done => { mark('final'); cine('final', { me: card() }, () => { done(); fade(); }); };

// ---------- Pesadelo: a arma viva de cada região ----------
// Cinco olhos: abrem um a cada vitória no Pesadelo. No quinto, a arma vem com certeza.
export const owedRow = i => { const n = R.nightLeft(App.A.S, i), k = D.NIGHT_SURE - n; return `<div class="owed">${Array.from({ length: D.NIGHT_SURE }, (_, j) => cv(`nmeye:#ff2f5a:${j < k ? 1 : 0}:${j}`)).join('')}</div><small>${n > 1 ? `Garantida em ${n} vitórias` : 'Garantida na próxima vitória'}</small>`; };
export const liveCard = (i, own = R.hasLive(App.A.S, i), id = 0) => { const k = D.NIGHT[i], it = D.ITEMS[k]; return `<button class="livew ${id ? 'new' : ''}" data-a="${id ? 'peekI' : 'peek'}" data-v="${id || k}"><div class="lvp">${cv(`item:${k}:0`, '', 1)}</div><div class="lvt"><span class="lvk">${id ? own > 1 ? 'Outra igual à sua' : 'Uma arma viva acordou' : 'Arma viva'}</span><h3>${it.n}</h3><p class="lvs">“${it.say}”</p><p><b>${D.LIVE_POW[k][0]}.</b> ${D.LIVE_POW[k][1]}</p>${own && !id ? `<p class="lvo">${ic('check')} Já é sua. Se vier outra, ela engole e fica mais forte.</p>` : id ? `<p class="lvo">${own > 1 ? 'Toque na sua e dê esta para ela comer.' : 'Está com fome. Toque nela e dê uma arma sua: ela fica com a força, e mais 15%.'}</p>` : ''}</div>${own ? '' : `<div class="lvb"><b>${Math.round(D.NIGHT_DROP * 100)}%<small>por vitória</small></b><div>${owedRow(i)}</div></div>`}</button>`; };

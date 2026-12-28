// A partida na tela: controles, HUD, bênçãos, extração de sombra e resultado.
import * as D from './data.js';
import * as R from './rules.js';
import * as K from './kit.js';
import * as S from './sprites.js';
import * as App from './app.js';
import { createRun, makePlayer, step, startDodge, castSkill, castUlt, chooseBoon, choosePath, weekScore } from './engine.js';
import { drive, autoCast } from './bot.js';
import { ready } from './aim.js';
import { View, opts } from './view.js';
import { sfx, buzz, music, place as ambient } from './audio.js';
import { net } from './coop.js';
import * as Lv from './lives.js';
import { newSkill } from './skills.js';
import { seatSay } from './scenes.js';
import { t as tx } from './i18n.js';
import { input, desk, keyOf, keyName } from './input.js';
import { place, editHud } from './hud.js';
import { owes, PRICE } from './ruin.js';
import * as Q from './quest.js';
import * as N from './neo.js';
import * as X from './neorules.js';
import { roster7 } from './neofight.js';
import * as NU from './neoui.js';
import * as NF7 from './neofilm.js';

const { ic, btn, bar, seal, cv, tile, esc, sheet, shut, ask, actions, $ } = K, { fmt } = R, clamp = R.clamp, { A, applySet, commit, keepRun } = App;
export const play = { run: null, co: false, me: null, paused: false, after: null, auto: false, o: null };
let view = null, hud = {}, cache = {}, keys = new Set(), joy = null, over = 0, t0 = 0, rez = null, ext = null, tut = null, wake = null, hold = 0, offered = false, uiGo = () => {};
export const setGo = f => { uiGo = f; };
play.rebuild = () => { if (play.run) { joy = null; cache = {}; build(); } };
const root = () => $('#hud'), stage = () => $('#stage');

// ---------- começo ----------
const pick4 = q => ({ wk: q.wk, ak: q.ak, wstar: q.wstar, w2: q.w2 && { k: q.w2.k, star: q.w2.star } });
play.start = o => {
  if (o.mode === 'neo') return start7(o);
  const s = A.S, wk = o.mode === 'week', p = makePlayer('me', s.name, s.look, wk ? R.weekStats(s) : R.derive(s), 0); if (!wk) R.drink(s, p, o.mode); if (o.night) p.owe = R.nightOwe(s, o.tier); if (o.mode === 'castle') p.cas = s.castles[o.castle] || 0;
  if (!wk) S.setSelf({ look: s.look, ...pick4(p.st) }, s.past); play.o = o; // as três primeiras vitórias ensinam o jogo com inimigos mais brandos
  const ease = o.mode === 'portal' && o.tier === 0 && !o.night && !o.mod ? [0.45, 0.65, 0.85][s.portals[0]?.c || 0] || 1 : 1;
  const run = createRun({ ...o, ease, bio: wk ? Math.min(8, Math.floor(D.BOSSES[o.boss].t)) : undefined, players: [p] }); run.rid = R.newId(); begin(run, 'me', false);
};
// No mundo novo, a ficha, o corpo e o contrato vêm do save novo.
function start7(o) {
  if (o.pl === 'velho') { const me = NF7.oldCard(), p = makePlayer('me', A.S.name, me.look, X.old7(A.S), 0); p.ult = 100; Object.assign(p.st, pick4(me)); p.st.cls = me.wcls || p.st.cls; S.setSelf({ look: me.look, ...pick4(me) }, A.S.past); play.o = o; const run = createRun({ ...o, L: 1, players: [p] }); run.rid = R.newId(); NF7.old7.begin(run); return begin(run, 'me', false); }
  const s = A.S, Z = s.neo; if (!Z) return; const st = X.derive7(s), p = makePlayer('me', s.name, X.look7(s, st), st, 0); p.ct = Z.ct?.k || null; S.setSelf({ look: p.look, ...pick4(st) }, s.past);
  play.o = { ...o, kn: X.kingsOpen(Z), heat: o.pl === 'rito' ? 0 : N.heatOf(o.L, X.fairOf(s, st)) }; const run = createRun({ ...play.o, players: [p] }); run.rid = R.newId(); begin(run, 'me', false);
}
net.on.run = (run, id) => { const again = play.run && play.co; play.o = { mode: run.mode, tier: run.tier, castle: run.castle, night: run.night, kind: run.kind, mi: run.mi, ...(run.neo || {}) }; const s7 = A.S.neo ? X.derive7(A.S) : R.derive(A.S); S.setSelf({ look: A.S.neo ? X.look7(A.S, s7) : A.S.look, ...pick4(s7) }, A.S.past); if (again) run.t = 9; begin(run, id, true, again); };
net.on.end = (m, r) => { if (!play.run && !r) return; const run = play.run || r; run.lastBoss = m.boss; run.rid = m.rid || run.rid; if (play.run) play.me.loot = m.l; end(m.won, { loot: m.l, secs: m.secs, floor: m.floor, table: m.table, n: m.n, note: m.note, run, me: play.me }); };
net.on.abort = m => { if (!play.run) return; const run = play.run, me = play.me; end(false, { loot: me.loot, secs: run.t, floor: run.floor, n: run.n, run, me, note: m || 'Você saiu da partida' }); };
net.on.say = (id, i) => { if (play.run && view) { const v = view.vis[id] ||= {}; v.say = 2.5; v.sayS = tx(i); sfx('tap'); } else { const m = net.room?.m.find(q => q.id === id); if (m) { seatSay(id, tx(i)); sfx('tap'); } } };

function begin(run, id, co, again) {
  shut(true); play.run = run; play.co = co; play.me = run.players.find(p => p.id === id); play.paused = false; play.auto = !co && !!A.set.auto && canAuto(); play.pots = run.neo ? [] : R.potOn(A.S, run.mode).map(k => [k, R.potion(A.S, k), A.S.pots[k].u[A.S.pots[k].on - 1]]); paths = false; over = 0; t0 = performance.now(); offered = false; keys.clear(); joy = null; cache = {};
  const cvs = $('#game'); view ||= new View(cvs); view.reset(); S.trimCache(24); stage().classList.add('play'); build(); play.layout(true); hold = again ? 0 : performance.now() + (co ? 700 : 1500); if (hold) opening(run); else iris(); view.warm(run, roster(run), id); tut = !co && !A.S.flags.tut && run.mode === 'portal' ? { i: -1, walk: 0, x: play.me.x, y: play.me.y } : null; if (tut) nextTip();
  song(run, run.mode === 'lord' || run.neo?.pl === 'rito'); try { navigator.wakeLock?.request('screen').then(w => { wake = w; }, () => {}); } catch { /* sem suporte */ }
}
const song = (r, boss) => { ambient(r.biome); music(r.neo ? r.neo.pl === 'velho' ? 'oldking' : r.neo.pl === 'rito' ? 'traitor' : boss ? 'boss' : r.night ? 'night' : 'neo' : r.mode === 'lord' || r.mode === 'queda' && boss ? 'final' : boss ? 'boss' : r.night ? 'night' : r.biome >= D.ULT && r.biome <= D.ULT_LAST ? 'last' : r.biome >= D.ORI && r.biome <= D.ORI_LAST ? 'origin' : r.biome >= D.RUI && r.biome <= D.RUI_LAST ? 'ruin' : r.biome >= D.OUT && r.biome <= D.LAST ? 'beyond' : 'battle', Math.round((r.biome || 0) % 5) - 2); };
// Enquanto o portal abre, os desenhos da partida são preparados. Assim a luta começa sem engasgar.
const roster = r => r.neo ? roster7(r) : r.mode === 'castle' ? D.CASTLES[r.castle].mobs : r.mode === 'portal' ? D.PORTAL_MOBS[r.tier] : r.mode === 'fuse' ? D.FUSE[D.fuseOf(r.tier)].of.flatMap(q => D.PORTAL_MOBS[q].slice(0, 5)) : r.mode === 'queda' ? ['cinzaviva', 'carbon', 'coroafome', 'ruina'] : [];
const placeName = r => r.neo ? NU.placeName(r.neo) : r.mode === 'fuse' ? D.FUSE[D.fuseOf(r.tier)].n : r.mode === 'queda' ? 'O Trono' : D.BIOMES[r.biome].n;
function opening(r) { const e = document.createElement('div'), nm = r.night; e.className = 'opening' + (nm ? ' nmo' : ''); e.style.setProperty('--k', r.mode === 'castle' ? D.CASTLES[r.castle].tint : D.BIOMES[r.biome].glow); e.innerHTML = `${nm ? cv(`nmeye:${r.biome}:1`, 'ey', 1) : '<i></i>'}${nm ? '<small>Pesadelo</small>' : ''}<b>${r.neo ? placeName(r) : r.mode === 'castle' ? D.CASTLES[r.castle].n : r.mode === 'abyss' ? 'O Abismo' : r.mode === 'week' || r.mode === 'lord' ? D.BOSSES[r.foe].n : placeName(r)}</b>${r.neo ? `<em>${NU.openText(r)}</em>` : r.wx && r.mode === 'portal' ? `<em>${D.RULES[r.biome].n}</em>` : r.kind ? `<em style="color:${Q.KIND[r.kind].c}">${Q.mission(r) ? `<b>${Q.KIND[r.kind].n}</b> · ${Q.mission(r).n}` : `<b>${Q.KIND[r.kind].n}</b> · ${Q.KIND[r.kind].s}`}</em>` : r.mode === 'fuse' ? '<em>Três lugares num só. Dois bosses no fim</em>' : ''}`; stage().append(e); if (nm) { K.paint(e); sfx('lid'); } }
function iris() { const e = document.createElement('div'); e.className = 'iris' + (play.run?.night ? ' nmi' : ''); stage().append(e); const t = performance.now(); const f = () => { const k = (performance.now() - t) / 480; e.style.setProperty('--r', (k * k * 95).toFixed(1) + '%'); if (k < 1.1 && e.isConnected) requestAnimationFrame(f); else e.remove(); }; sfx('blink'); f(); }

play.layout = q => { const e = $('#stage'); e.classList.toggle('left', A.set.left); if (view && play.run) { opts.fix = A.set.aq === false; if (opts.fix) opts.cut = 1; view.resize(e.clientWidth, e.clientHeight); if (q) view.floor = null; place(root()); joyFixed(); marks(); } };
const joyFixed = () => { const j = hud.joy; if (!j || joy) return; j.style.display = A.set.move === 'flut' || desk() ? 'none' : 'block'; j.firstChild.style.transform = ''; j.dataset.v = ''; place(root()); };

const canAuto = () => !play.co && (play.o?.mode === 'neo' ? play.o.pl !== 'velho' && X.auto7(A.S.neo, play.o) : R.canAuto(A.S, play.o));
const cap = a => desk() ? `<kbd>${keyName(keyOf(a))}</kbd>` : '';
// O mesmo desenho serve à luta e à tela de arrumar os botões.
function hudHTML(sk, ul, demo, kg = A.S && !A.S.neo && R.formOf(A.S) && play.o?.mode !== 'week', fu = demo ? !!A.S?.neo : play.me?.st.neo && play.o?.pl !== 'velho') {
  const arrows = A.set.move === 'setas', all = demo && !desk();
  return `<div class="hp"><span class="ava">${cv('face:me')}</span><div class="grow"><div class="bar red"><i class="lag"></i><i></i><i class="sd"></i><span></span></div><div class="bar x"><i></i></div></div></div>
  <div class="pz">${demo || canAuto() ? `<button class="rnd aut ${play.auto && !demo ? 'on' : ''}" data-a="auto" aria-label="Luta automática" aria-pressed="${!!play.auto && !demo}">${ic('auto')}<b>AUTO</b>${cap('auto')}</button>` : ''}${play.co && !demo ? `<button class="rnd" data-a="talk" aria-label="Falar com o grupo">${ic('people')}</button>` : ''}<button class="rnd" data-a="pause" aria-label="Pausar">${ic('pause')}</button></div>
  ${all || !demo ? `<div class="joy ${arrows ? 'dp' : ''}" ${demo ? '' : 'style="display:none"'}><i></i>${arrows ? '<svg viewBox="0 0 100 100" aria-hidden="true">' + ['u', 'r', 'd', 'l'].map((k, n) => `<g class="${k}" transform="rotate(${n * 90} 50 50)"><path d="M33 4h34v28L50 47 33 32z"/><path class="t" d="M50 11l10 13H40z"/></g>`).join('') + '</svg>' : ''}</div>` : ''}<div class="act">${[0, 1, 2].map(i => sk[i] ? `<button class="sk s${i}" data-k="${i}" style="--k:${sk[i].ev?.c || D.SKILLS[sk[i].k].col}" aria-label="${D.SKILLS[sk[i].k].n}">${ic(sk[i].k)}<em>auto</em>${cap('s' + i)}<b></b></button>` : '').join('')}<button class="ul" data-k="u" aria-label="${fu ? 'Fúria' : kg ? 'Forma de Imperador' : 'Legião'}" ${ul || kg || fu ? '' : 'hidden'}>${ic(fu ? 'claw' : kg ? 'crown' : 'ult')}<em>auto</em>${cap('ul')}</button><button class="dg" data-k="d" aria-label="Esquivar">${ic('dodge')}<span class="pips">${demo ? '<i class="on"></i><i class="on"></i>' : ''}</span>${cap('dg')}</button></div>`;
}
actions.hudEdit = () => { const s = A.S; if (!s) return; editHud(hudHTML([0, 1, 2].map(i => ({ k: (s.neo || s).slots[i] || ['giro', 'nova', 'chuva'][i] })), true, true), () => play.layout()); };
function build() {
  const me = play.me, e = root();
  e.classList.toggle('lit', play.run.biome === D.ORI_LAST); // chão branco: sombra atrás dos textos do alto
  e.innerHTML = `<div class="pad"></div>${hudHTML(me.st.skills, me.st.team.length)}<div class="wv"></div><div class="pots"></div><div class="mates"></div><div class="bossb" hidden></div><div class="bossb markb" hidden></div>`;
  K.paint(e); hud = { hp: $('.hp .bar.red', e), x: $('.hp .x i', e), wv: $('.wv', e), pots: $('.pots', e), mates: $('.mates', e), boss: $('.bossb', e), mark: $('.markb', e), joy: $('.joy', e), act: $('.act', e), sk: [0, 1, 2].map(i => $('.s' + i, e)), ul: $('.ul', e), dg: $('.dg', e), pips: $('.pips', e) }; bindPad($('.pad', e));
  for (const b of e.querySelectorAll('.act button')) {
    const k = b.dataset.k; let hold = 0; b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); press(k); clearTimeout(hold); if (k !== 'd') hold = setTimeout(() => autoSlot(k === 'u' ? 3 : +k), 550); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => clearTimeout(hold));
  }
  joyFixed(); marks();
  if (canAuto() && !play.auto && !A.S.flags.auto) { const b = document.createElement('div'); b.className = 'tipa'; b.innerHTML = `<b>${play.o.mode === 'abyss' || play.o.pl === 'abismo' ? 'Luta automática' : 'Você já venceu aqui'}</b><span>Toque em AUTO e o caçador anda, luta e desvia sozinho.</span>`; e.append(b); setTimeout(() => { if (b.isConnected) { A.S.flags.auto = 1; b.remove(); } }, 11000); }
}
// Segurar o botão liga e desliga o uso automático daquele poder.
function autoSlot(i) { if (!play.run || play.paused) return; A.set.autos[i] = A.set.autos[i] ? 0 : 1; applySet(); buzz(30); sfx(A.set.autos[i] ? 'equip' : 'back'); marks(); const n = i === 3 ? play.me.st.neo ? 'Fúria' : play.me.st.form ? 'Forma de Imperador' : 'Legião' : D.SKILLS[play.me.st.skills[i].k].n; ban(A.set.autos[i] ? 'Automático' : 'Manual', n, 'small'); }
function marks() { [...(hud.sk || []), hud.ul].forEach((b, i) => b?.classList.toggle('aut', !!A.set.autos[i])); }

// ---------- entrada ----------
function bindPad(pad) {
  const here = e => { const b = root().getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  pad.addEventListener('pointerdown', e => {
    if (joy) return; const [px, py] = here(e), mouse = e.pointerType === 'mouse'; if (mouse && (e.button || !A.set.mouse)) return; if (!mouse) e.preventDefault();
    const hold = () => { try { pad.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ } };
    if (mouse && desk()) { hold(); joy = { id: e.pointerId, mouse: 1, px, py }; return; }
    const m = A.set.move, j = hud.joy; let x = px, y = py;
    if (m !== 'flut') { x = parseFloat(j.style.left); y = parseFloat(j.style.top); if (m === 'setas' && Math.hypot(px - x, py - y) > j.getBoundingClientRect().width * 0.85) return; }
    hold(); joy = { id: e.pointerId, x, y, dx: 0, dy: 0, R: 44, dp: m === 'setas' }; j.style.display = 'block'; j.style.left = x + 'px'; j.style.top = y + 'px'; joy.R = j.getBoundingClientRect().width * 0.36; moveJoy(px, py);
  });
  pad.addEventListener('pointermove', e => { pad.at = here(e); if (joy?.id !== e.pointerId) return; if (joy.mouse) [joy.px, joy.py] = pad.at; else moveJoy(...pad.at); });
  const up = e => { if (joy?.id === e.pointerId) { joy = null; joyFixed(); } }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
  // botão direito do mouse: esquiva na direção do cursor (funciona mesmo com o esquerdo apertado)
  pad.addEventListener('mousedown', e => { if (e.button === 2 && desk()) press('d', toward(...here(e))); });
}
const toward = (x, y) => { const k = view.sk / view.d, p = play.me, dx = x - (view.ox / view.d + p.x * k), dy = y - (view.oy / view.d + (p.y - 14) * k), m = Math.hypot(dx, dy); return m < 12 * k ? [0, 0] : [dx / m, dy / m]; };
function moveJoy(x, y) {
  let dx = x - joy.x, dy = y - joy.y; const d = Math.hypot(dx, dy), m = joy.R, j = hud.joy;
  if (joy.dp) { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, on = d > m * 0.28; joy.dx = on ? Math.cos(a) : 0; joy.dy = on ? Math.sin(a) : 0; const v = (joy.dy < -0.5 ? 'u' : joy.dy > 0.5 ? 'd' : '') + (joy.dx < -0.5 ? 'l' : joy.dx > 0.5 ? 'r' : ''); if (v !== j.dataset.v) { j.dataset.v = v; if (v) buzz(8); } return; }
  if (d > m) { if (A.set.move === 'flut' && d > m * 1.5) { const q = (d - m * 1.5) / d; joy.x += dx * q; joy.y += dy * q; j.style.left = joy.x + 'px'; j.style.top = joy.y + 'px'; } dx *= m / d; dy *= m / d; } joy.dx = dx / m; joy.dy = dy / m; const z = j.offsetWidth * 0.36 / m; j.firstChild.style.transform = `translate(${dx * z}px,${dy * z}px)`;
}
const over1 = () => $('#sheet').className || $('#hued');
input.busy = () => !!play.run && !play.paused && !ext && !over1();
input.down = a => { if ('udlr'.includes(a)) keys.add(a); else if (a === 'pause') play.pause(); else if (a === 'auto') $('.pz [data-a=auto]', root())?.click(); else press({ dg: 'd', ul: 'u' }[a] || a[1]); };
input.up = a => keys.delete(a);
input.choose = i => { const o = play.run?.offers[play.me.id]; if (!o || !$('.boons') || !o[i]) return false; actions.boon(i); return true; };
input.resume = () => { if (!play.run || !play.paused || $('#hued')) return false; actions.resume(); return true; };
function press(k, dir) {
  const r = play.run, p = play.me; if (!r || play.paused || over) return; const moving = aim(); if (dir && !moving && (dir[0] || dir[1])) [p.mx, p.my] = dir;
  if (k === 'd') { if (play.co ? net.dodge(r) : startDodge(r, p)) { if (tut?.i === 2) nextTip(); } else if (p.dodge < 1) sfx('deny'); return; }
  if (k === 'u' && r.neo?.pl === 'velho') { if (p.ult < 100) return; p.ult = 0; ban('Levantem-se!'); sfx('hush'); setTimeout(() => play.run === r && ban('Nenhuma se moveu', 'As suas sombras só olham'), 2100); return; }
  if (k === 'u') { if (play.co) { if (p.ult >= 100) net.send({ t: 'ult' }); } else castUlt(r, p); return; }
  if (!p.st.skills[+k]) return; if (play.co) { if (p.cds[+k] <= 0) net.send({ t: 'sk', i: +k }); } else if (castSkill(r, p, +k) && tut?.i === 3) nextTip();
}
function aim() {
  const p = play.me; let x = 0, y = 0;
  if (joy?.mouse) [x, y] = toward(joy.px, joy.py); else if (joy) { x = joy.dx; y = joy.dy; const m = Math.hypot(x, y); if (m < 0.16) x = y = 0; else if (m > 0.75) { x /= m; y /= m; } }
  if (input.x || input.y) { x = input.x; y = input.y; }
  if (keys.size) { x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0); y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0); const m = Math.hypot(x, y) || 1; x /= m; y /= m; } if (x || y || !play.auto) { p.mx = x; p.my = y; } return x || y;
}

// ---------- quadro ----------
// far: o jogo está em outra aba. A luta anda, mas nada é desenhado.
play.frame = (dt, far) => {
  if (ext) return far ? 0 : extFrame(dt); const r = play.run; if (!r) return; const me = play.me;
  if (hold) { K.tickLive(performance.now() / 1000); if (play.co) net.step(r, dt); if (view.work(22) && performance.now() < hold) return; hold = 0; $('.opening')?.remove(); iris(); }
  view.ahead(r); if (view.jobs.length) view.work(r.state === 'fight' ? 3 : 9); if (!play.paused && !far) view.pace(dt); if (far) view.stop = 0;
  if (!play.paused) {
    const hand = aim(); let d = dt; if (view.stop > 0) { view.stop -= dt; if (!play.co) d = dt * 0.08; }
    if (play.co) { if (me.down) me.mx = me.my = 0; net.step(r, dt); if (A.set.autos.some(Boolean) && r.state === 'fight') autoNet(r, me); }
    else {
      const n = Math.max(1, Math.ceil(d / 0.02)); for (let i = 0; i < n; i++) { if (play.auto && !hand) drive(r, me, d / n, 0.8); else if (A.set.autos.some(Boolean)) autoCast(r, me, A.set.autos); step(r, d / n); }
    }
    if (r.wit) NF7.old7.tick(r, view, me, dt); flow(r, me, dt); if (play.run !== r) return;
  }
  const ev = r.ev; r.ev = []; for (const e of ev) hear(r, e); if (far) return view.skip(ev); view.paint(r, ev, play.paused && !play.co ? 0 : dt, me.id); tick(r, me);
};
let autoT = 0;
const near = (r, me) => r.en.some(q => !(q.born > 0) && Math.hypot(q.x - me.x, q.y - me.y) < 140);
function autoNet(r, me) { const t = performance.now(), on = A.set.autos; if (t < autoT || me.down) return; for (let i = 0; i < 3; i++) if (on[i] && ready(r, me, i)) { net.send({ t: 'sk', i }); autoT = t + 400; return; } if (on[3] && near(r, me) && (me.st.team.length || me.st.form || me.st.neo) && me.ult >= 100 && r.en.length > (r.boss ? 0 : 3)) { net.send({ t: 'ult' }); autoT = t + 900; } }
function flow(r, me, dt) {
  if (r.offers[me.id]) { if (!offered) { offered = true; boonSheet(r, me); } else if (play.co) { const c = $('#bt'); if (c) c.textContent = Math.max(0, Math.ceil(r.stT)); } } else if (offered) { offered = false; if ($('.boons')) shut(true); }
  if (r.state === 'path' && r.paths) { if (!paths) { paths = true; pathSheet(r, me); } else if (play.co) { const c = $('#pt'); if (c) c.textContent = Math.max(0, Math.ceil(r.stT)); } } else if (paths) { paths = false; if ($('.ways')) shut(true); }
  if (tut) tutStep(r, me);
  if (!play.co && (r.state === 'won' || r.state === 'lost')) { over += dt; if (over > (r.state === 'won' ? 0.7 : 1.5)) { const run = r; end(r.state === 'won', { loot: me.loot, secs: r.t, floor: r.floor, n: 1, run, me }); } }
}
function hear(r, e) {
  if (e[0] === 'clear' || e[0] === 'won' || e[0] === 'fell') stash();
  if (e[0] === 'pot') { if (e[1] === play.me.id) { play.pots = play.pots.filter(q => q[0] !== e[2]); K.toast(`Sua poção de ${D.POTIONS[e[2]].n} acabou`, 'gold'); } }
  else if (e[0] === 'flee') ban('Ele fugiu', 'Siga o rastro', 'small'); else if (e[0] === 'rest') ban('Fogueira', 'Metade da vida de volta'); else if (e[0] === 'rival') { const b = D.BOSSES[Q.mission(r)?.rival || 'campsombra']; ban(b.n, 'entrou na briga', 'boss'); }
  else if (e[0] === 'boss') { const b = D.BOSSES[e[1]]; song(r, 1); if (r.boss2) ban(`${b.n} e ${D.BOSSES[r.boss2.key].n}`, 'Dois ao mesmo tempo', 'boss'); else ban(b.n, b.ttl, 'boss'); }
  else if (e[0] === 'say') says(r, e[1], e[2]);
  else if (e[0] === 'mourn') { const b = D.BOSSES[e[1]]; ban('Ele ficou sozinho', `${b.n} luta mais rápido agora`, 'small'); }
  else if (e[0] === 'fell') { music(null); ambient(null); }
  else if (e[0] === 'wave') { if (r.neo && !r.kind) { if (r.neo.pl === 'abismo') ban(`Andar ${r.floor}`, r.floor % 4 ? '' : 'Tem alguém esperando aqui'); } else if (r.mode === 'queda') ban('Defenda a festa', 'Alguma coisa atravessou o céu'); else if (r.kind) { const [a, b] = stage7(r, e[1]); if (a) ban(a, b); } else if (r.mode === 'portal' && r.tier >= D.OUT) ban(e[1] > r.waves ? '' : D.MARKS[r.tier - D.OUT].n, `Objetivo ${e[1]} de ${r.waves}`); else if (r.mode === 'portal' || r.mode === 'fuse') ban(e[1] === r.waves ? 'Última onda' : `Onda ${e[1]}`, e[1] === 1 ? placeName(r) : ''); else ban(r.mode === 'abyss' ? `Profundidade ${e[2]}` : `Andar ${e[2]}`, ''); song(r); }
  else if (e[0] === 'won') { music(null); ambient(null); ban(r.neo ? NU.wonText(r) : r.mode === 'exam' ? 'Aprovado' : r.mode === 'lord' ? 'Vitória' : r.mode === 'week' ? 'Boss da semana vencido' : r.mode === 'castle' ? 'Castelo conquistado' : r.mode === 'fuse' ? 'Os três portais se fecharam' : r.kind && r.kind !== 'onda' ? { caca: 'Presa abatida', fuga: 'Você escapou', exped: 'Expedição completa', coliseu: 'Campeão da arena', colosso: 'O colosso caiu' }[r.kind] : r.tier >= D.OUT ? 'Território tomado' : 'Portal fechado', ''); sfx(r.mode === 'lord' ? 'wlord' : r.mode === 'castle' ? 'wcastle' : r.mode === 'exam' ? 'rank' : 'wportal'); } else if (e[0] === 'lost') { music(null); ambient(null); sfx('fail'); ban('Você caiu', ''); }
}
// O nome de cada etapa das missões.
const stage7 = (r, w) => { const last = w > r.waves; return r.kind === 'mina' ? ['Encha o saco', 'Saia pelo elevador antes de o teto cair'] : r.kind === 'caca' ? [w === 1 ? 'A caçada começa' : w === 2 ? 'Ele parou aqui' : 'Encurralado', w === 1 ? 'Machuque e siga o rastro' : w === 2 ? 'Não deixe descansar' : 'Agora ele não foge mais'] : r.kind === 'fuga' ? last ? ['Vire e lute', 'Acabou a estrada'] : ['Corra!', `Trecho ${w} de ${r.waves}`] : r.kind === 'exped' ? last ? ['Covil', ''] : [Q.ROOMS[r.room].n, Q.ROOMS[r.room].d] : r.kind === 'coliseu' ? [w > r.waves ? 'Duelo final' : `Duelo ${w}`, w === 2 ? 'Dois contra você' : ''] : r.kind === 'colosso' ? last ? ['', ''] : ['Abra caminho', 'Ele está acordando'] : [last ? '' : w === r.waves ? 'Última onda' : `Onda ${w}`, w === 1 ? placeName(r) : '']; };
// Fala do chefe: entra embaixo da barra de vida dele, sem parar a luta.
let sayT = 0;
function says(r, k, i) { const L = D.BOSSES[k]?.say?.[i]; if (!L) return; clearTimeout(sayT); sayT = setTimeout(() => { if (play.run !== r) return; $('.sayb', root())?.remove(); const e = document.createElement('div'); e.className = 'sayb'; e.innerHTML = `<p>“${L}”</p>`; root().append(e); setTimeout(() => e.remove(), 4200); }, i ? 250 : 1700); }
function ban(t, s, c = '') { $('.ban', root())?.remove(); const e = document.createElement('div'); e.className = 'ban ' + c; e.innerHTML = `<h2>${t}</h2>${s ? `<p>${s}</p>` : ''}`; root().append(e); setTimeout(() => e.remove(), 1900); }

// ---------- HUD: só mexe no que mudou ----------
const put = (k, v, f) => { if (cache[k] !== v) { cache[k] = v; f(v); } };
function tick(r, me) {
  const b = hud.hp.children, Z7 = r.neo && A.S.neo, need = Z7 ? N.expNeed(Z7.lvl) : D.expNeed(A.S.lvl);
  put('hp', Math.round(clamp(me.hp / me.max, 0, 1) * 1000) / 10, v => { b[0].style.width = b[1].style.width = v + '%'; }); put('sd', Math.round(clamp(me.shield / me.max, 0, 1) * 100), v => { b[2].style.width = v + '%'; }); put('ht', `${fmt(me.hp)} / ${fmt(me.max)}`, v => { b[3].textContent = v; });
  put('xp', Math.round(clamp(((Z7 ? Z7.exp : A.S.exp) + me.loot.exp) / need, 0, 1) * 100), v => { hud.x.style.width = v + '%'; });
  put('wv', `${r.wave}|${r.floor}|${r.bossKey || ''}|${r.state === 'fight'}|${r.trod?.length || 0}`, () => { hud.wv.innerHTML = r.kind === 'exped' ? Array.from({ length: r.waves + 1 }, (_, i) => { const k = i === r.waves ? 'covil' : r.trod[i]; return `<span class="rm ${i + 1 < r.wave ? 'on' : i + 1 === r.wave ? 'now' : ''}" style="--k:${k ? Q.ROOMS[k].c : '#8a9a98'}">${k ? ic(Q.ROOMS[k].i) : ''}</span>`; }).join('') : r.kind === 'mina' || r.neo?.pl === 'rito' ? '' : r.neo?.pl === 'velho' ? 'A última luta do rei' : r.neo && !r.kind ? `Andar ${r.floor} <small>ameaça ${Math.floor(r.T - N.T0)}</small>` : r.mode === 'portal' || r.mode === 'fuse' || r.neo ? Array.from({ length: r.waves }, (_, i) => `<i class="${i + 1 < r.wave ? 'on' : i + 1 === r.wave ? 'now' : ''}"></i>`).join('') + `<i class="b ${r.wave > r.waves ? 'now' : ''}"></i>` : ['exam', 'week', 'lord', 'queda'].includes(r.mode) ? '' : `${r.mode === 'abyss' ? 'Profundidade' : 'Andar'} ${r.floor}${r.mode === 'castle' ? ' de ' + r.waves : ''}`; });
  if (r.mode === 'week' && r.t0) put('wkt', Math.floor(weekScore(r, me) / 100), v => { hud.wv.innerHTML = `<span class="wkt">${ic('clock')} ${wclock(v * 100)}${me.hurts ? `<small>+${me.hurts * 2} s de golpes</small>` : ''}</span>`; });
  put('pot', play.pots.map(q => q[0] + Math.max(0, q[2] - (me.loot.pots || 1) + 1)).join(), () => { hud.pots.innerHTML = play.pots.map(([k, m, n]) => { const l = Math.max(1, n - (me.loot.pots || 1) + 1); return `<span class="po ${k}" aria-label="Poção de ${D.POTIONS[k].n}">${ic('potion')}<b>×${String(m).replace('.', ',')}</b><small>${l} ${l > 1 ? 'usos' : 'uso'}</small></span>`; }).join(''); });
  const B = r.boss; const B2 = B && r.boss2; put('bo', B ? `${B.id}|${B2 ? B2.id : ''}` : 0, () => { hud.boss.hidden = !B; root().classList.toggle('hasboss', !!B); root().classList.toggle('nm', !!r.night); if (B) { hud.boss.classList.toggle('two', !!B2); hud.boss.innerHTML = [B, B2].filter(Boolean).map(b => { const z = D.BOSSES[b.key], c = z.p3 ? [34, 67] : [50]; return `<div><b>${z.n}</b><div class="bar red"><i class="lag"></i><i></i>${c.map(q => `<u style="left:${q}%"></u>`).join('')}</div></div>`; }).join(''); cache.bh = cache.bh2 = null; } });
  const H7 = Q.hud(r), M = !r.kind && !B && r.obj; if (r.kind) { put('mk7', H7 ? H7.n + (H7.low || 0) : 0, () => { hud.mark.hidden = !H7; hud.mark.classList.toggle('low', !!H7?.low); if (H7) hud.mark.innerHTML = `<b>${H7.n}</b><div class="bar gold"><i></i></div><small></small>`; cache.mp = cache.ms = null; }); if (H7) { put('mp', Math.round(clamp(H7.p, 0, 1) * 200) / 2, v => { hud.mark.querySelector('i').style.width = v + '%'; }); put('ms', H7.s + (H7.hot || 0), () => { hud.mark.querySelector('small').innerHTML = H7.s; hud.mark.classList.toggle('hot', !!H7.hot); }); } }
  else put('mk', M ? M.k + 1 : 0, () => { hud.mark.hidden = !M; if (M) hud.mark.innerHTML = `<b>${D.MARKS[M.k].n}</b><div class="bar gold"><i></i></div><small></small>`; });
  if (M && M.k > 4) { const w = r.wx || {}, f = r.biome === 15 || r.biome >= 20 ? M.n / (M.of || 1) : ((M.n || 0) + (M.n < M.of ? M.p : 0)) / (M.of || 1); put('mp', Math.round(clamp(f, 0, 1) * 200) / 2, v => { hud.mark.querySelector('i').style.width = v + '%'; }); put('ms', `${M.n}|${M.of}|${w.held || 0}|${r.biome === 15 ? w.due : ''}|${M.hot | 0}`, () => { const q = hud.mark.querySelector('small'); q.innerHTML = r.biome === 15 ? `<b>${M.n} de ${M.of}</b> moedas pagas${w.held ? ` · <b class="gold">${w.held}</b> com você` : ''} · cobrança em <b class="${w.due < 8 ? 'bad' : ''}">${w.due || 0} s</b>` : `<b>${M.n} de ${M.of}</b> · ${M.hot ? 'Tire os inimigos do círculo' : D.MARKS[M.k].d}`; hud.mark.classList.toggle('hot', !!M.hot || r.biome === 15 && w.due < 8); }); }
  else if (M) { put('mp', Math.round(M.p * 200) / 2, v => { hud.mark.querySelector('i').style.width = v + '%'; }); const inn = Math.hypot(me.x - M.x, me.y - M.y) < M.r; put('ms', `${M.k}|${inn ? M.hot ? 1 : 2 : M.p > 0 ? 3 : 0}`, v => { hud.mark.querySelector('small').textContent = [D.MARKS[M.k].d, 'Disputado: tire os inimigos do círculo', 'Dominando', 'Volte para o círculo'][v.slice(-1)]; hud.mark.classList.toggle('hot', v.slice(-1) === '1'); }); }
  if (B) put('bh', Math.round(clamp(B.hp / B.max, 0, 1) * 1000) / 10, v => { for (const i of hud.boss.firstChild.querySelectorAll('i')) i.style.width = v + '%'; }); if (B2) put('bh2', Math.round(clamp(B2.hp / B2.max, 0, 1) * 1000) / 10, v => { for (const i of hud.boss.lastChild.querySelectorAll('i')) i.style.width = v + '%'; });
  for (let i = 0; i < 3; i++) { const s = hud.sk[i]; if (!s) continue; const cd = me.cds[i] || 0, m = me.cdm?.[i] || 1; put('c' + i, Math.ceil(cd * 20), v => { s.style.setProperty('--cd', clamp(cd / m, 0, 1).toFixed(3)); s.classList.toggle('cool', v > 0); s.lastChild.textContent = v ? Math.ceil(cd) : ''; if (!v && cache['r' + i]) { s.classList.remove('rdy'); void s.offsetWidth; s.classList.add('rdy'); } cache['r' + i] = v > 0; }); const cn = (D.SKILLS[me.st.skills[i].k].ch || 1) + (me.st.skills[i].ev?.ch || 0); if (cn > 1) put('k' + i, me.stk?.[i] ?? cn, v => { let q = s.querySelector('.chg'); if (!q) { q = document.createElement('span'); q.className = 'chg'; s.insertBefore(q, s.lastChild); } q.innerHTML = Array.from({ length: cn }, (_, j) => `<i class="${j < v ? 'on' : ''}"></i>`).join(''); }); }
  put('ul', Math.floor(me.ult), v => { hud.ul.style.setProperty('--u', v / 100); if (v >= 100 && !hud.ul.classList.contains('go')) sfx('ultup'); hud.ul.classList.toggle('go', v >= 100); });
  const md = me.st.dodge + (me.bl.passo || 0), dg = Math.floor(me.dodge + 0.02); put('dg', md * 10 + dg, () => { hud.pips.innerHTML = Array.from({ length: md }, (_, i) => `<i class="${i < dg ? 'on' : ''}"></i>`).join(''); hud.dg.classList.toggle('off', !dg); });
  if (play.co) put('mt', r.players.filter(p => p !== me).map(p => `${Math.round(p.hp / p.max * 50)}${p.down}${p.gone}`).join() + !!net.back(), () => { hud.mates.innerHTML = (net.back() ? '<span class="bad">Reconectando…</span>' : '') + r.players.filter(p => p !== me && !p.gone).map(p => `<div><span class="${p.down ? 'bad' : ''}">${K.who(p.name)}${p.down ? ' caiu' : ''}</span>${bar(p.hp, p.max, p.down ? 'red' : '')}</div>`).join(''); });
}

export const wclock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${Math.floor(ms / 100) % 10}`;
// ---------- primeira caçada ----------
const TIPS = () => { const pc = desk(), k = a => keyName(keyOf(a)); return [pc ? `Ande com ${['u', 'l', 'd', 'r'].map(k).join(' ')}${A.set.mouse ? ' ou segurando o botão do mouse' : ''}` : A.set.move === 'setas' ? 'Use as setas para andar' : A.set.move === 'fixo' ? 'Use o direcional para andar' : 'Arraste o dedo em qualquer lugar para andar', 'Chegue perto de um inimigo. Os golpes saem sozinhos', `Esquive quando o chão ficar vermelho${pc ? ` (${k('dg')})` : ''}`, `${pc ? `Aperte ${k('s0')}` : 'Toque na habilidade'} quando houver inimigos por perto`]; };
function nextTip() { if (!tut) return; tut.i++; $('.tip', root())?.remove(); const T = TIPS(); if (tut.i >= T.length) { A.S.flags.tut = 1; tut = null; return; } const e = document.createElement('div'); e.className = 'tip'; e.textContent = T[tut.i]; root().append(e); if (tut.i) sfx('claim'); }
function tutStep(r, me) { if (tut.i === 0) { tut.walk += Math.hypot(me.x - tut.x, me.y - tut.y); tut.x = me.x; tut.y = me.y; if (tut.walk > 130) nextTip(); } else if (tut.i === 1 && Object.keys(me.loot.kills).length) nextTip(); }

// ---------- bênçãos ----------
function boonSheet(r, me) {
  const o = r.offers[me.id], debt = !!r.wx && owes(r); sfx('boon');
  sheet(`<h2 style="text-align:center">${debt ? 'Escolha o que vai dever' : 'Escolha uma bênção'}</h2><p class="dim" style="text-align:center;margin:.2rem 0 .8rem;font-weight:600">${play.co ? 'A próxima onda começa em <b id="bt">16</b> s' : debt ? 'Aqui toda bênção vale por duas, e cobra na hora' : 'Vale até o fim da partida'}</p><div class="boons">${o.map((k, i) => { const b = D.BOONS[k], n = me.bl[k] || 0; return `<button class="boon b${b.r}" data-a="boon" data-v="${i}">${desk() ? `<kbd>${i + 1}</kbd>` : ''}<span class="skl" style="--k:${D.BOON_COL[b.r]}">${K.boonIc(k)}</span><span class="grow"><em style="color:${D.BOON_COL[b.r]}">${D.BOON_RAR[b.r]}${n ? ` · nível ${n + 1}` : ''}</em><b>${b.n}</b><small>${b.d}</small>${debt ? `<i class="owe">${ic('cash')}${PRICE[i]}</i>` : ''}</span></button>`; }).join('')}</div>`, { lock: 1, w: 'mid' });
  if (play.auto) setTimeout(() => { if (play.auto && play.run === r && r.offers[me.id] === o) actions.boon(o.reduce((m, k, i) => D.BOONS[k].r > D.BOONS[o[m]].r ? i : m, 0)); }, 900);
}
actions.boon = i => { const r = play.run, me = play.me; if (!r?.offers[me.id]) return; shut(true); offered = false; if (play.co) { net.send({ t: 'boon', i: +i }); delete r.offers[me.id]; } else chooseBoon(r, me.id, +i); sfx('boonok'); buzz(15); };

// ---------- Expedição: a próxima sala ----------
let paths = false;
function pathSheet(r, me) {
  const boss = play.co && net.room && net.room.hostId !== me.id, P = r.paths; sfx('boon'); if (play.co && boss) K.toast('Quem abriu a sala escolhe o caminho');
  sheet(`<h2 style="text-align:center">Para onde agora?</h2><p class="dim" style="text-align:center;margin:.2rem 0 .8rem;font-weight:600">Sala ${r.wave + 1} de ${r.waves}${play.co ? ' · <b id="pt">14</b> s' : ''}${me.hp < me.max * 0.5 ? ' · <span class="bad">você está ferido</span>' : ''}</p><div class="ways">${P.map((k, i) => { const z = Q.ROOMS[k]; return `<button class="way" data-a="way" data-v="${i}" style="--k:${z.c}" ${boss ? 'disabled' : ''}><span class="dr">${cv(`door:${k}:${r.biome}`, '', 1)}</span><b>${z.n}</b><small>${z.d}</small></button>`; }).join('')}</div>`, { lock: 1, w: 'mid' });
  if (play.auto) setTimeout(() => { if (play.auto && play.run === r && r.paths === P) { const i = P.indexOf('descanso'); actions.way(i >= 0 && me.hp < me.max * 0.6 ? i : Math.floor(Math.random() * 3)); } }, 1100);
}
actions.way = i => { const r = play.run; if (!r?.paths) return; shut(true); paths = false; if (play.co) net.send({ t: 'path', i: +i }); else choosePath(r, +i); sfx('boonok'); buzz(15); };

// ---------- pausa ----------
play.pause = () => { if (!play.run || over || $('#sheet').className) return; play.paused = true; joy = null; joyFixed(); const L = play.me.loot, B = Object.entries(play.me.bl).filter(([, n]) => n > 0); sheet(`<h2>${play.co ? 'Menu' : 'Pausado'}</h2>${play.co ? '<p class="lead">A luta continua enquanto este menu está aberto.</p>' : ''}<div class="loot" style="margin:.8rem 0">${lootBox(L)}</div>${B.length ? `<div class="row" style="flex-wrap:wrap;gap:.4rem;margin-bottom:.8rem">${B.map(([k, n]) => `<span class="tag" style="color:${D.BOON_COL[D.BOONS[k].r]}">${D.BOONS[k].n}${n > 1 ? ' ×' + n : ''}</span>`).join('')}</div>` : ''}${btn('Continuar', 'resume', { c: 'red big', k: 'w100' })}<div class="row" style="margin-top:.6rem">${btn('Ajustes', 'runConf', { i: 'gear' })}${play.o.pl === 'velho' ? '' : btn('Sair\u200b', 'quit', { i: 'logout' })}</div>`, { shut: () => { play.paused = false; } }); };
const lootBox = L => L.eter ? `${lootBox0(L)}<div>${ic('eter')}<b data-n="${Math.round(L.eter)}">${fmt(L.eter)}</b><small>éter</small></div>` : lootBox0(L);
const lootBox0 = L => `<div>${ic('cash')}<b data-n="${Math.round(L.cash)}">${fmt(L.cash)}</b><small>cash</small></div><div>${ic('star', 'mint')}<b data-n="${Math.round(L.exp)}">${fmt(L.exp)}</b><small>EXP</small></div><div>${ic('ess')}<b data-n="${Math.round(L.ess)}">${fmt(L.ess)}</b><small>essência</small></div>`;
actions.pause = () => play.pause(); actions.resume = () => { shut(true); play.paused = false; };
actions.runConf = () => { sheet(`<h2>Ajustes</h2>${play.conf()}<div style="margin-top:.6rem">${btn('Voltar à luta', 'resume', { c: 'red', k: 'w100' })}</div>`, { shut: () => { play.paused = false; } }); };
actions.quit = () => play.o?.pl === 'velho' ? 0 : ask('Sair da partida?', 'Você fica com o que ganhou até aqui, mas não com a vitória.', 'Sair\u200b', () => { play.paused = false; if (play.co) { const r = play.run, me = play.me; net.send({ t: 'leave' }); net.run = null; net.room = null; end(false, { loot: me.loot, secs: r.t, floor: r.floor, n: r.n, run: r, me, note: 'Você saiu da partida' }); } else end(false, { loot: play.me.loot, secs: play.run.t, floor: play.run.floor, n: 1, run: play.run, me: play.me, note: 'Você saiu da partida' }); }, { no: 'Ficar' });
actions.auto = (v, b) => { if (!play.run || !canAuto()) return; play.auto = !play.auto; A.set.auto = play.auto; applySet(); A.S.flags.auto = 1; $('.tipa', root())?.remove(); b.classList.toggle('on', play.auto); b.setAttribute('aria-pressed', play.auto); ban(play.auto ? 'Automático' : 'Manual', ''); };
actions.talk = () => { const o = $('.says.hud', root()); if (o) return o.remove(); const e = document.createElement('div'); e.className = 'says hud'; e.innerHTML = D.PHRASES.map((p, i) => `<button data-a="sayHud" data-v="${i}">${p}</button>`).join(''); root().append(e); };
actions.sayHud = v => { net.send({ t: 'say', i: +v }); $('.says.hud', root())?.remove(); };
const stash = () => { const r = play.run, L = play.me?.loot; if (!r || r.neo?.pl === 'velho' || play.co || r.mode === 'week' || !(L.exp || L.cash || L.items.length)) return; keepRun({ rid: r.rid, o: play.o, won: r.state === 'won', loot: L, secs: r.t, floor: r.floor, biome: r.biome, lastBoss: r.lastBoss || null }); };
// O Android pode fechar o jogo em segundo plano. Na volta, o que já tinha sido ganho é entregue.
play.recover = () => {
  if (play.run || !A.S || ext) return false;
  const back = v => { if (!v?.o || !v.loot?.kills || play.run || A.S.ran.includes(v.rid)) return false; play.o = v.o; play.co = false; stage().classList.add('play'); finish(!!v.won, { loot: v.loot, secs: v.secs, floor: v.floor, n: 1, run: { rid: v.rid, biome: v.biome, lastBoss: v.lastBoss }, note: v.won ? '' : 'A partida foi interrompida' }); return true; };
  if (App.lostRun?.()) { Promise.resolve(App.takeRun ? App.takeRun() : App.lostRun()).then(v => { if (!App.takeRun) keepRun(null); back(v); }); return true; }
  // almas que ficaram esperando quando o jogo foi fechado
  if (A.S.souls.length) { play.o = { mode: 'soul' }; play.co = false; stage().classList.add('play'); rez = { solo: 1, got: [] }; extStart(); return true; }
  return false;
};
// Trocar de aba ou de janela não pausa: só solta os controles, para ninguém ficar andando sozinho.
play.hide = () => { stash(); if (!play.run) return; joy = null; joyFixed(); keys.clear(); input.x = input.y = 0; };

// ---------- fim: guarda o saque ----------
function bank(won, x) {
  R.rollDaily(A.S, !!A.acc); R.rollWeek(A.S, !!A.acc); if (!play.co) keepRun(null);
  const rid = x.run?.rid; if (rid) { if (App.markPaid) App.markPaid(rid); else A.S.ran = [...A.S.ran, rid].slice(-20); }
  const s = A.S, L = x.loot, o = play.o, before = { lvl: s.lvl, exp: s.exp, sk: Object.keys(s.skills) }, sum = Object.values(L.kills).reduce((a, b) => a + b, 0);
  s.cash += Math.round(L.cash); s.ess += Math.round(L.ess); s.gems += L.gems || 0; const up = R.addExp(s, L.exp); let sold = 0; for (const i of L.items) if (s.inv.length < 200) R.gain(s, i); else { s.cash += R.sellPrice(i); sold++; }
  for (const k in L.kills) s.codex[k] = (s.codex[k] || 0) + L.kills[k]; delete s.codex.examinador; s.stats.kills += sum; s.stats.bosses += L.bosses.length + (won && (o.mode === 'exam' || o.mode === 'lord') ? 1 : 0); s.stats.perfect += L.perfect; s.stats.floors += o.mode === 'castle' ? L.floors : 0; s.stats.revives += L.revives; s.stats.runs++; s.stats.time += Math.round(x.secs); if (x.n > 1 && won) s.stats.coop++;
  for (const [k, n] of [['kill', sum], ['skill', L.skills], ['perfect', L.perfect], ['floor', o.mode === 'castle' ? L.floors : 0], ['portal', won && (o.mode === 'portal' || o.mode === 'fuse') ? 1 : 0], ['boss', L.bosses.length], ['coop', won && x.n > 1 ? 1 : 0]]) if (n) R.track(s, k, n);
  let rec = '';
  if (o.mode === 'portal' && won) { const p = s.portals[o.tier] ||= { c: 0, n: 0, best: 0 }, t = Math.round(x.secs); if (o.night) { p.n++; s.stats.night++; } else if (o.mi == null || +o.mi >= p.c) p.c++; if (o.kind && o.kind !== 'onda' || o.mi != null) s.stats.miss++; if (!p.best || t < p.best) { if (p.best) rec = 'Seu melhor tempo aqui'; p.best = t; } }
  if (o.mode === 'castle') { const f = won ? D.CASTLES[o.castle].floors : Math.max(0, x.floor - 1), q = s.castles[o.castle] || 0; if (f > q && L.floors) { s.castles[o.castle] = f; rec = 'Andar mais alto até agora'; } }
  if (o.mode === 'abyss') { const f = Math.max(0, x.floor - 1); if (f > s.abyss) { s.abyss = f; rec = 'Novo recorde no Abismo'; } }
  let wk = null, pots = []; if (o.mode === 'week') { if (won) { wk = { ...R.weekWin(s, x.ms), ms: x.ms }; if (wk.best && !wk.first) rec = 'Seu melhor tempo na semana'; if (A.acc && wk.best) App.sendWeek?.(Math.round(x.ms)); } } else pots = R.usePotions(s, L.pots, o.mode);
  if (o.mode === 'exam' && won) s.rank = Math.min(D.TOP, s.rank + 1); const r0 = s.rank; if (o.mode === 'lord' && won) { const z = R.lordWin(s, o.boss), T6 = { ruina: ['e4', 'Fim da Ruína'], origem: ['o5', 'O Começo'] }[o.boss]; R.learn(s); if (z && T6 && R.claimAch(s, T6[0])) s.prof.title = T6[1]; } let fallen = null; if (o.mode === 'queda' && won) fallen = R.fall(s);
  if (o.mode === 'fuse' && won && s.rank <= o.tier) R.fuseWin(s); else if (s.re > 2) R.fuseUp(s); if (won) s.flags.tut = 1; commit();
  return { up, before, sold, rec, pots, miss: won && o.mi != null ? D.MIS[o.tier]?.[o.mi]?.n : '', wk, fallen, rank: s.rank > r0 ? s.rank : 0, sk: Object.keys(s.skills).filter(k => !before.sk.includes(k)), kills: sum };
}
function end(won, x) {
  if (!play.run && !play.co) return; if (x.run?.mode === 'week') x.ms = weekScore(x.run, x.me); finish(won, x);
}
function finish(won, x) {
  const dup = x.run?.rid && (App.paid ? App.paid(x.run.rid) : A.S.ran.includes(x.run.rid)); if (dup) { shut(true); play.run = null; play.paused = false; root().innerHTML = ''; hud = {}; close(); return uiGo('hub'); }
  if (A.stale && App.takeOver) App.takeOver(); // outra aba salvou antes: o saque entra no progresso mais novo
  if (play.o.pl === 'velho') { shut(true); play.run = null; play.paused = false; over = 0; joy = null; root().innerHTML = ''; hud = {}; close(); return NF7.fallen7(); }
  const neo = play.o.mode === 'neo', g = neo ? NU.bank(won, x, play.o, play.co) : bank(won, x); if (neo && !play.co) keepRun(null); shut(true); play.run = null; play.paused = false; over = 0; joy = null; try { wake?.release(); } catch { /* já solto */ } wake = null;
  root().innerHTML = ''; hud = {}; rez = { won, x, g, o: play.o, got: [] };
  if (neo) { const f = $('#full'), o = play.o, co = play.co; rez = null; stage().classList.add('play'); return NU.finale(won, o, g, () => { ext = null; music(App.tune()); NU.results(f, { won, x, g, o, co, close }); }); }
  if (play.o.mode === 'queda') { rez = null; close(); return Lv.afterFall(won, g.fallen); }
  if (won && play.o.mode === 'lord' && play.o.boss === 'origem' && !Lv.seen('final')) return Lv.ending(() => { stage().classList.add('play'); results(); });
  if (won && play.o.mode === 'lord' && play.o.boss === 'numeroum' && !Lv.seen('lista')) return Lv.ending2(() => { stage().classList.add('play'); results(); });
  const Bs = x.loot.bosses.filter(b => D.BOSSES[b]?.aura);
  if (Bs.length && (won || play.o.mode !== 'portal' && play.o.mode !== 'fuse')) {
    // até 5 almas são chamadas uma a uma: primeiro as que faltam no exército, depois as mais fortes. As outras viram recompensa na hora.
    const s = A.S, val = b => D.BOSSES[b].t + (s.shadows.some(z => z.b === b) ? 0 : 20), L = [...Bs].sort((a, b) => val(b) - val(a)), rest = L.splice(5);
    for (const b of rest) rez.got.push({ b, abs: R.absorb(s, b) }); s.souls = L.reverse().map(b => ({ b, n: 3 })); commit(); return extStart();
  } results();
}
const close = () => { $('#full').innerHTML = ''; $('#full').className = ''; ext = null; ambient(null); stage().classList.remove('play'); music(App.tune()); const f = play.after; play.after = null; f?.(); };

// ---------- "Desperte!" ----------
function extStart() {
  const z0 = A.S.souls[0], b = z0?.b; if (!b) return results(); const s = A.S, first = !s.stats.awake;
  if (s.shadows.length >= 200) { rez.got.push({ b, abs: R.absorb(s, b) }); A.S.souls.shift(); commit(); return extStart(); }
  ext = { b, t: 0, ph: 0, tries: z0.n, st: 'wait', stT: 0, first, chance: R.awakenChance(s, b), fx: [] }; music(null);
  const f = $('#full'), g = R.absorbGain(b); f.className = 'full'; f.innerHTML = `<canvas id="xc"></canvas><div class="in ext"><h1>${D.BOSSES[b].n}</h1><p class="lead">${first ? 'A alma ainda está aqui. Chame quando os anéis se tocarem.' : `${desk() ? 'Aperte Espaço' : 'Toque'} quando os anéis se encontrarem.`}</p><p id="xt" class="gold" style="font-weight:700;margin-top:.3rem"></p><div class="btns">${btn('Desperte!', 'rise', { c: 'mint big' })}${btn(`Absorver ${ic('gems')}${g.gems} ${ic('ess')}${g.ess}`, 'absorb', { off: first })}</div>${A.S.souls.length > 1 && !first ? `<button class="link" data-a="absorbAll">Absorver as ${A.S.souls.length} que restam</button>` : ''}</div>`; tries();
  const c = $('#xc'), d = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * d; c.height = c.clientHeight * d; ext.c = c.getContext('2d'); ext.d = d; ext.w = c.clientWidth; ext.h = c.clientHeight;
}
const tries = () => { const e = $('#xt'); if (e) e.textContent = ext.first ? 'A primeira sombra sempre atende' : `${ext.tries} ${ext.tries > 1 ? 'tentativas' : 'tentativa'} · chance ${Math.round(ext.chance * 100)}% + precisão`; };
const ringR = t => 1.9 - 1.5 * ((t * 0.62) % 1); // encolhe de 1,9 até 0,4; o alvo é 1
actions.rise = () => {
  const e = ext; if (!e || e.st !== 'wait') return; const d = Math.abs(ringR(e.t) - 1), q = d < 0.09 ? 2 : d < 0.24 ? 1 : 0, ok = e.first || Math.random() < e.chance + [0, 0.15, 0.35][q]; e.q = q; e.stT = 0; e.tries--; if (A.S.souls[0]) { A.S.souls[0].n = Math.max(1, e.tries); commit(); } e.hold = ringR(e.t); buzz(q ? 30 : 10); sfx('soulup'); e.st = ok ? 'up' : 'no'; e.tx = ['Fora do tempo', 'Bom', 'Perfeito'][q]; for (const b of document.querySelectorAll('.ext .btn')) b.disabled = true;
};
actions.absorb = () => { const e = ext; if (!e || e.st !== 'wait') return; const g = R.absorb(A.S, e.b); rez.got.push({ b: e.b, abs: g }); A.S.souls.shift(); commit(); sfx('absorb'); extStart0(); };
const extStart0 = () => { if (A.S.souls.length) extStart(); else results(); };
actions.extOk = () => extStart0();
actions.absorbAll = () => { const e = ext; if (!e || e.st !== 'wait') return; for (const z of A.S.souls) rez.got.push({ b: z.b, abs: R.absorb(A.S, z.b) }); A.S.souls = []; commit(); sfx('absorb'); results(); };
function extFrame(dt) {
  const e = ext, X = $('#xc'); if (X && (X.clientWidth !== e.w || X.clientHeight !== e.h)) { e.w = X.clientWidth; e.h = X.clientHeight; X.width = e.w * e.d; X.height = e.h * e.d; }
  const { c, w, h } = e; e.t += e.st === 'wait' ? dt : 0; e.ph += dt; e.stT += dt; c.setTransform(e.d, 0, 0, e.d, 0, 0); const cx = w / 2, cy = h * 0.5, B = D.BOSSES[e.b], up = e.st === 'up' || e.st === 'done', k = up ? Math.min(1, e.stT / 1.2) : 0, R0 = Math.min(w * 0.27, h * 0.15);
  c.fillStyle = '#070d10'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(cx, cy, 0, cx, cy, h * 0.42); g.addColorStop(0, up ? '#1f7d68' : '#12383a'); g.addColorStop(1, 'rgba(7,13,16,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.translate(cx, cy + R0 * 0.9); c.scale(1, 0.34); c.strokeStyle = '#62f0c4'; c.rotate(e.ph * 0.25); c.globalAlpha = 0.35 + 0.5 * k; c.lineWidth = 3; for (const q of [1.9, 1.7, 1]) { c.beginPath(); c.arc(0, 0, R0 * q, 0, 7); c.stroke(); } for (let i = 0; i < 7; i++) { const a = i * 0.8976, b = a + 0.8976 * 3; c.beginPath(); c.moveTo(Math.cos(a) * R0 * 1.7, Math.sin(a) * R0 * 1.7); c.lineTo(Math.cos(b) * R0 * 1.7, Math.sin(b) * R0 * 1.7); c.stroke(); } c.restore();
  if (e.fx.length < (up ? 90 : 34)) e.fx.push({ x: cx + (Math.random() - 0.5) * R0 * 3.4, y: cy + R0, v: 30 + Math.random() * (up ? 240 : 60), s: 6 + Math.random() * 16, t: 0, l: 0.8 + Math.random() * 1.4 });
  for (let i = e.fx.length - 1; i >= 0; i--) { const p = e.fx[i]; p.t += dt; p.y -= p.v * dt; if (p.t > p.l) { e.fx.splice(i, 1); continue; } c.globalAlpha = (1 - p.t / p.l) * 0.5; c.drawImage(S.glow('#62f0c4', 0.9), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); } c.globalAlpha = 1;
  const f = up ? Math.floor(e.ph * 4) % 8 : 0, s = Math.min(R0 / 68, w * 0.4 / S.reach(S.sprite(e.b, 0, '', 4)) / 4) * (0.82 + 0.3 * k), y = cy + R0 * 0.95, shx = e.st === 'no' ? Math.sin(e.stT * 60) * 6 * Math.max(0, 1 - e.stT * 2) : 0;
  c.save(); if (!up) { c.globalAlpha = 0.9; const sp = S.sprite(e.b, 0, '', 4); S.blit(c, { ...sp, cv: S.silhouette(sp, '#0d2b2d', 'x4' + e.b) }, cx + shx, y, 1, s, s * 0.92, 0); c.globalAlpha = 0.35 + 0.2 * Math.sin(e.ph * 3); S.blit(c, S.sprite(e.b, 0, 's', 4), cx + shx, y, 1, s, s * 0.92, 0); }
  else { c.globalAlpha = Math.min(1, k * 1.5); S.blit(c, S.sprite(e.b, f, 's', 4), cx, y - Math.sin(k * Math.PI) * 20, 1, s, s * (0.7 + 0.3 * k)); c.globalAlpha = Math.max(0, 1 - k * 1.3); S.blit(c, S.sprite(e.b, f, 'w', 4), cx, y, 1, s, s); } c.restore();
  if (e.st === 'wait' || e.st === 'no') { const q = e.st === 'wait' ? ringR(e.t) : e.hold, near = Math.abs(q - 1) < 0.24; c.lineWidth = 7; c.strokeStyle = 'rgba(243,236,219,.9)'; c.beginPath(); c.arc(cx, cy, R0 * 1.35, 0, 7); c.stroke(); c.lineWidth = 5; c.strokeStyle = near ? '#62f0c4' : '#ff5238'; c.beginPath(); c.arc(cx, cy, R0 * 1.35 * q, 0, 7); c.stroke(); }
  if (e.st !== 'wait' && e.stT < 1.1) { c.font = '800 34px "Grenze Gotisch",serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#060b0e'; c.fillStyle = e.q ? '#62f0c4' : '#ff8a74'; c.strokeText(tx(e.tx), cx, cy - R0 * 1.6 - e.stT * 18); c.fillText(tx(e.tx), cx, cy - R0 * 1.6 - e.stT * 18); }
  if (up) { const l = Math.max(0, 1 - e.stT * 1.6); if (l > 0) { c.globalAlpha = l; c.fillStyle = '#c9ffee'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; } }
  if (e.st === 'up' && e.stT > 0.25 && !e.snd) { e.snd = 1; sfx('awake'); buzz([40, 40, 120]); }
  if (e.st === 'up' && e.stT > 1.4) { e.st = 'done'; const z = R.awaken(A.S, e.b), n = A.S.team.includes(z.id); A.S.souls.shift(); commit(); rez.got.push({ b: e.b, z }); const i = $('#full .in'); i.innerHTML = `<h1>${D.BOSSES[e.b].n}</h1><p class="lead">${n ? 'Agora luta ao seu lado.' : 'Entrou para o seu exército.'}</p><p class="mint" style="font-weight:700;margin-top:.3rem">Aura: +${R.auraVal(z)}% ${D.STAT_NAME[B.aura[0]].toLowerCase()}</p><div class="btns">${btn('Continuar', 'extOk', { c: 'mint big' })}</div>`; }
  if (e.st === 'no' && e.stT > 1) { if (e.tries > 0) { e.st = 'wait'; e.t = 0; for (const b of document.querySelectorAll('.ext .btn')) b.disabled = false; tries(); } else if (!e.gone) { e.gone = 1; const g = R.absorb(A.S, e.b); g.gems && (A.S.gems -= g.gems); A.S.souls.shift(); commit(); rez.got.push({ b: e.b, abs: { ess: g.ess, gems: 0 }, lost: 1 }); sfx('fail'); $('#full .in').innerHTML = `<h1>Não atendeu</h1><p class="lead">A alma se desfez e deixou ${g.ess} de essência. O mesmo boss pode voltar em outra caçada.</p><div class="btns">${btn('Continuar', 'extOk', { c: 'red big' })}</div>`; } }
}

// ---------- resultado ----------
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function results() {
  ext = null; if (rez.solo) { close(); return uiGo('hub'); } const { won, x, g, o, got } = rez, s = A.S, L = x.loot, bio = x.run.biome ?? 0, exam = o.mode === 'exam', wk = o.mode === 'week', lord = o.mode === 'lord', f = $('#full'); music(App.tune());
  const T = won ? exam ? 'Aprovado' : lord ? o.boss === 'guardiao' ? 'Passagem livre' : o.boss === 'voce' ? 'O trono é seu' : o.boss === 'ruina' ? 'A Ruína acabou' : o.boss === 'origem' ? 'A última porta' : o.boss === 'numeroum' ? 'Sem rank' : D.BOSSES[o.boss].t >= D.RUI && D.BOSSES[o.boss].t < D.ORI ? 'Um pedaço da coroa' : 'Domínio seu' : wk ? wclock(x.ms) : o.mode === 'castle' ? 'Conquistado' : 'Vitória' : o.mode === 'abyss' ? `Profundidade ${Math.max(0, x.floor - 1)}` : x.note ? 'Retirada' : 'Você caiu';
  const go_ = R.nextStep(s), next = won && (o.mode === 'portal' || o.mode === 'fuse') && !x.note && go_?.ok && go_.k !== 'fuse' ? go_ : null, fz = o.mode === 'fuse';
  const nm = x.run.night && o.mode === 'portal', lw = nm && L.items.find(i => D.ITEMS[i.k].live); f.className = 'full res' + (nm ? ' nmare' : ''); f.innerHTML = `${fz ? cv(`fuse:${D.fuseOf(o.tier)}`, 'rl', 1) : cv(`${nm ? 'nland' : 'land'}:${bio}:${x.run.lastBoss && D.BOSSES[x.run.lastBoss] ? x.run.lastBoss : ''}`, 'rl', nm)}<div class="rs"></div><div class="in"><div style="flex:1;min-height:1rem"></div><h1 class="${won ? 'gold' : ''} ${T.length > 11 ? 'long' : ''}">${T}</h1><p class="sub">${wk || lord && !won ? D.BOSSES[o.boss].n : [x.note, nm ? 'Pesadelo' : '', o.mode === 'castle' && !won ? `Andar ${x.floor}` : '', clock(x.secs), `${fmt(g.kills)} ${g.kills === 1 ? 'abate' : 'abates'}`, x.n > 1 ? `${x.n} caçadores` : ''].filter(Boolean).join(' · ')}${g.miss ? `<br><b class="gold">${g.miss}</b>` : ''}${g.rec ? `<br><b class="mint">${g.rec}</b>` : ''}</p>
  ${lw ? Lv.liveCard(o.tier, s.inv.filter(i => i.k === lw.k).length, lw.id) : nm && won && !R.hasLive(s, o.tier) ? `<div class="box deep owb"><b>${D.ITEMS[D.NIGHT[o.tier]].n}</b>${Lv.owedRow(o.tier)}</div>` : ''}
  ${exam && won ? `<div class="box gold" style="text-align:center"><div style="display:grid;place-items:center">${seal(s.rank, 7)}</div><h2>Rank ${D.RANKS[s.rank]}</h2><p class="lead">${D.BIOMES[s.rank].n} agora está no seu mapa.</p></div>` : lord ? Lv.lordBox(o.boss, won) : wk ? `<div class="box ${won ? 'gold' : ''}">${won ? `<p class="lead">${g.wk.first ? `Primeira vitória da semana: ${ic('gems')} <b>+${D.WEEK_PAY.boss}</b> e ${s.neo ? `${ic('eter')} <b>+${D.NEO_ETER.boss}</b>` : `${ic('ess')} <b>+${fmt(150 * (s.rank + 1))}</b>`}` : `Seu melhor tempo nesta semana: <b>${wclock(s.wk.ms)}</b>`}</p><p class="dim" style="margin-top:.4rem">${x.me.hurts ? `Você levou ${x.me.hurts} ${x.me.hurts > 1 ? 'golpes' : 'golpe'}: +${x.me.hurts * 2} s no tempo.` : 'Nenhum golpe levado. Impecável!'}</p>` : '<p class="lead">Aqui todos lutam com a mesma força. Aprenda os golpes dele e tente de novo quantas vezes quiser.</p>'}</div>` : exam ? '<div class="box"><p class="lead">O Examinador anotou cada erro. Suba uns níveis, aprimore a arma e volte.</p></div>' : `<div class="loot">${lootBox(L)}</div>`}
  <div class="box deep" ${wk || lord ? 'hidden' : ''}><div class="row"><b class="grow">Nível <span id="rl">${g.before.lvl}</span></b>${g.up ? `<span class="tag gold">${ic('up')} +${g.up} ${g.up > 1 ? 'níveis' : 'nível'} · +${g.up * 3} pontos</span>` : ''}</div><div class="bar t" style="margin-top:.35rem"><i id="rx" style="width:${g.before.exp / D.expNeed(g.before.lvl) * 100}%"></i></div>${newSkill(g.sk)}</div>
  ${g.pots?.length ? `<div class="potr">${g.pots.map(([k, m, n]) => `<span class="po ${k}">${ic('potion')}<b>${D.POTIONS[k].n} ×${String(m).replace('.', ',')}</b><small>${n ? `${n > 1 ? `Restam ${n} usos` : 'Resta 1 uso'}` : 'Acabou'}</small></span>`).join('')}</div>` : ''}
  ${won && !play.co && !nm && R.canAuto(s, o) && (o.mode === 'portal' ? s.portals[o.tier].c === 1 : g.rec) ? `<div class="aut-row new">${ic('auto')}<span class="grow"><b>Luta automática liberada</b><small>Da próxima vez, toque em AUTO e ele luta sozinho aqui.</small></span></div>` : ''}
  ${got.length ? `<div class="army" style="margin-bottom:.7rem">${[...got].sort((a, b) => !!b.z - !!a.z).slice(0, 12).map(q => `<div class="sh ${q.z ? 'on' : ''}" style="min-height:7rem">${cv(`boss:${q.b}:${q.z ? 0 : '-'}`)}<span>${D.BOSSES[q.b].n}</span><small>${q.z ? 'Sombra nova' : q.lost ? 'Escapou' : 'Absorvida'}</small></div>`).join('')}</div>` : ''}
  ${L.items.length ? `<div class="sec">Encontrado</div><div class="grid">${L.items.slice(0, 15).map(i => tile(i, { a: 'peekI' })).join('')}</div>${g.sold ? `<p class="dim">Inventário cheio: ${g.sold} vendidos na hora.</p>` : ''}` : ''}
  ${x.table && x.n > 1 ? `<div class="sec">Grupo</div>${x.table.map((t, i) => `<div class="seat"><b style="width:1.4rem" class="${i ? 'dim' : 'gold'}">${i + 1}</b><span class="grow"><b>${K.who(t.name)}</b><small>${t.kills} abates${t.rev ? ` · levantou ${t.rev}` : ''}</small></span><b class="num">${fmt(t.dmg)}</b></div>`).join('')}` : ''}
  <div class="acts">${next ? btn(Lv.stepName(next), 'toExam', { c: 'gold big' }) : lord && won && o.boss === 'guardiao' ? btn('Renascer', 'toExam', { c: 'gold big', i: 'phoenix' }) : ''}<div class="row">${btn(play.co || wk ? 'Voltar' : lord && won ? 'Continuar' : App.beyond() ? 'Trono' : 'Base', 'resOut', { c: play.co || (exam || lord) && won ? 'red' : 'dark', i: 'camp' })}${play.co || (exam || lord) && won || o.mod ? '' : btn(won ? 'De novo' : 'Tentar de novo', 'again', { c: 'red', i: 'sword' })}</div></div></div>`;
  K.paint(f); const y = $('.in', f); y.scrollTop = 0; count(g); sfx(won ? 'claim' : 'back'); if (g.up) setTimeout(() => sfx('level'), 700); if ((exam || lord) && won) { sfx('rank'); buzz([60, 60, 160]); }
}
function count(g) {
  const E = [...document.querySelectorAll('#full [data-n]')], s = A.S, t1 = performance.now(), q0 = g.before.exp / D.expNeed(g.before.lvl), q1 = s.lvl - g.before.lvl + s.exp / D.expNeed(s.lvl); let last = -1;
  const f = () => { const k = Math.min(1, (performance.now() - t1) / 1100), u = 1 - (1 - k) ** 3; for (const e of E) e.textContent = fmt(+e.dataset.n * u); const q = q0 + (q1 - q0) * u, b = $('#rx'), l = $('#rl'); if (!b) return; b.style.transition = 'none'; b.style.width = (q % 1) * 100 + '%'; l.textContent = g.before.lvl + Math.floor(q + 1e-6); const n = Math.floor(k * 10); if (n !== last && k < 1) { last = n; sfx('tick'); } if (k < 1) requestAnimationFrame(f); }; f();
}
actions.peekI = id => { const i = A.S.inv.find(q => q.id === id); if (i) actions.item(id); };
actions.resOut = () => { close(); if (play.o.mode === 'week') uiGo('week'); else if (play.co) uiGo(A.acc ? 'coop' : 'hub'); else uiGo(['portal', 'exam', 'lord'].includes(play.o.mode) ? 'hub' : 'gates'); };
actions.again = () => { const o = { ...play.o }; if (o.mode === 'castle') { const f = A.S.castles[o.castle] || 0; o.floor = f >= D.CASTLES[o.castle].floors ? 1 : Math.floor(f / 5) * 5 + 1; } close(); play.start(o); };
actions.toExam = () => { close(); uiGo('hub'); if (!Lv.telling()) actions.step(); };

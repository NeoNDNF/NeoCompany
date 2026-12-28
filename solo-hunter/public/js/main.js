// Arranque: fontes, sessão, laço de quadros e tamanho do palco.
import * as K from './kit.js';
import * as D from './data.js';
import { A, beyond, applySet, load, probe, resume, push, commit, card, api } from './app.js';
import { ui, go, back, draw, conflict, confBody } from './screens.js';
import { play, setGo } from './play.js';
import { input, desk, poll } from './input.js';
import { net } from './coop.js';
import { title, camp, stage as lobbyStage } from './scenes.js';
import { setLang, missing } from './i18n.js';
import * as R from './rules.js';
import { ruinCamp, dawnCamp, garlands, confetti } from './ruintale.js';
import { throneCamp } from './throne.js';
import { homeCamp } from './lastfilm.js';
import { purge } from './sprites.js';
import { telling } from './lives.js';
import { pauseAudio, unlock, music, warmSfx } from './audio.js';
import './neonote.js';

const { $, painters } = K, st = $('#stage'), scene = $('#scene'), c = scene.getContext('2d', { alpha: false });
scene.addEventListener('contextrestored', () => { const d = scene.width / w; c.setTransform(d, 0, 0, d, 0, 0); purge(); }); // o aparelho apagou os desenhos: refaz
let land = false, w = 0, h = 0, T = 0, last = 0, acc = 0;

function size() {
  // O teclado do celular encolhe a janela: quem diz se ele está deitado é o próprio aparelho.
  const W = innerWidth, H = innerHeight, m = A.set.land || 'p', up = matchMedia('(pointer:coarse)').matches && screen.orientation?.type?.startsWith('portrait'), pc = desk(), L = (pc ? A.set.pc !== 'p' : m !== 'p' && !up) && W > H * 1.15, nw = Math.round(L ? Math.min(W, H * 2.4) : Math.min(W, Math.max(320, H * 0.6)));
  turn(!pc && m === 'l' && !L); st.classList.toggle('pc', pc); if (nw === w && H === h && L === land) return; w = nw; h = H; land = L; st.classList.toggle('land', land);
  st.style.width = w + 'px'; st.style.height = h + 'px'; st.classList.toggle('wide', w < W); document.documentElement.style.fontSize = (16 * (land ? Math.max(0.78, Math.min(1.6, h / 430, w / 780)) : Math.max(0.86, Math.min(1.25, w / 390, h / 640)))).toFixed(2) + 'px';
  const d = Math.min(2, devicePixelRatio || 1); scene.width = Math.round(w * d); scene.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0); play.layout(); if (ui.name !== 'boot' && !play.run) { const f = document.activeElement; if (!f?.matches?.('input')) draw(); }
}

// Modo deitado: pede para virar o aparelho, e quem não puder volta a jogar em pé.
function turn(on) {
  const e = $('#turn'); if (e.hidden === !on) return; e.hidden = !on; if (!on) { e.innerHTML = ''; return; } if (play.run && !play.co) play.pause();
  e.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="22" y="8" width="20" height="38" rx="4" fill="#12212a" stroke="#f3ecdb" stroke-width="3"/><path d="M12 40c0 12 10 18 22 18" fill="none" stroke="#62f0c4" stroke-width="3.500"/><path d="M32 51l10 7-10 6z" fill="#62f0c4"/></svg><h2>Vire o celular</h2><p class="lead">Você escolheu jogar deitado.</p>${document.fullscreenEnabled ? K.btn('Girar a tela', 'spin', { c: 'mint', k: 'w100' }) : ''}${K.btn('Jogar em pé', 'land', { v: 'p', k: 'w100' })}`;
}
const lock = () => { try { const m = A.set.land || 'p', o = screen.orientation; if (m === 'a') o.unlock(); else o.lock(m === 'l' ? 'landscape' : 'portrait').catch(() => {}); } catch { /* o navegador não deixa girar */ } };
const wide = () => (document.fullscreenElement || !document.fullscreenEnabled ? Promise.resolve() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).then(lock, lock);
K.actions.spin = () => wide();
K.actions.land = (v, b) => { const pc = desk(); if (pc) A.set.pc = v; else A.set.land = v; applySet(); for (const q of b.parentNode.querySelectorAll('[data-a="land"]')) q.classList.toggle('on', q === b); if (v === 'l' && !pc) wide(); else lock(); size(); };

// Logo: blackletter com espessura, cortado por um golpe.
function logo(t) {
  const y = land ? h * 0.27 : Math.max(86, h * 0.145), s = land ? Math.min(h * 0.2, w * 0.1) : Math.min(w * 0.235, h * 0.13), W = land ? s * 4.7 : w, k = Math.min(1, Math.max(0, t - 0.15) * 2.2), e = 1 - (1 - k) ** 3, cut = Math.min(1, Math.max(0, t - 0.7) * 5);
  c.save(); if (land) c.translate(w * 0.04 + s * 0.2, 0); c.textAlign = 'center'; c.lineJoin = 'round'; const L = [['Solo', W * 0.5 - s * 0.95, y, s * 1.02], ['Hunter', W * 0.5 + s * 0.18, y + s * 0.86, s * 1.22]];
  const text = (dx, dy) => { for (const [n, x, q, z] of L) { c.font = `800 ${z}px "Grenze Gotisch",serif`; c.globalAlpha = e; const X = x + dx, Y = q + dy - (1 - e) * 40; c.lineWidth = z * 0.2; c.strokeStyle = '#05090b'; c.strokeText(n, X, Y + z * 0.045); c.lineWidth = z * 0.075; c.strokeStyle = '#0f6a57'; for (let i = 5; i > 0; i--) c.strokeText(n, X, Y + i * z * 0.014); c.strokeStyle = '#0a1c1d'; c.strokeText(n, X, Y); const g = c.createLinearGradient(0, Y - z * 0.72, 0, Y + z * 0.16); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#f3ecdb'); g.addColorStop(0.52, '#c4ab74'); g.addColorStop(1, '#fff3cf'); c.fillStyle = g; c.fillText(n, X, Y); } };
  // duas metades levemente deslocadas ao longo do corte
  const x0 = W * 0.03, y0 = y + s * 1.02, x1 = W * 0.98, y1 = y - s * 0.42, off = 3.2 * cut;
  for (const q of [0, 1]) { c.save(); c.beginPath(); c.moveTo(-20, y0 + (x0 + 20) * (y0 - y1) / (x1 - x0)); c.lineTo(w + 20, y1 - (w + 20 - x1) * (y0 - y1) / (x1 - x0)); if (q) { c.lineTo(w + 20, h); c.lineTo(-20, h); } else { c.lineTo(w + 20, -20); c.lineTo(-20, -20); } c.closePath(); c.clip(); text(q ? -off : off, q ? off * 0.5 : -off * 0.5); c.restore(); }
  if (cut > 0) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(98,240,196,0)'); g.addColorStop(0.25, '#62f0c4'); g.addColorStop(0.75, '#ffffff'); g.addColorStop(1, 'rgba(255,255,255,0)'); const X = x0 + (x1 - x0) * cut, Y = y0 + (y1 - y0) * cut, th = 2.6 + 9 * Math.max(0, 1 - (t - 0.7) * 1.6); c.globalAlpha = 1; c.fillStyle = g; c.shadowColor = '#62f0c4'; c.shadowBlur = 12; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + X) / 2, (y0 + Y) / 2 - th, X, Y); c.quadraticCurveTo((x0 + X) / 2, (y0 + Y) / 2 + th, x0, y0); c.fill(); }
  c.restore();
}
let logoT = 0;
painters.stage = (g, W, H, tier, t, code, nm) => { const r = net.room; lobbyStage(g, W, H, t, r ? r.m.map(m => ({ ...m.card, id: m.id, ready: m.ready })) : [{ ...card(), id: 'me', ready: 1 }], +tier || 0, nm, code); };

// Em outra aba ou com outra janela na frente, a luta continua. Se o aparelho congelar a página, ela espera a volta.
let beat = null, beatT = 0;
const beatOn = () => { const n = performance.now(); let d = Math.min(2, (n - beatT) / 1000); beatT = n; if (!document.hidden) return; for (; d > 0.001 && play.run; d -= 0.05) play.frame(Math.min(0.05, d), true); };
function away(on) {
  beat?.(); beat = null; if (!on || !play.run) return; beatT = performance.now(); let h = null, w = null; const slow = () => { h ||= setInterval(beatOn, 250); };
  try { w = new Worker(new URL('beat.js', import.meta.url)); w.onmessage = beatOn; w.onerror = slow; } catch { slow(); } beat = () => { w?.terminate(); clearInterval(h); };
}
function frame(n) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (n - last) / 1000 || 0); last = n; if (document.hidden) return; T += dt; poll();
  if (st.classList.contains('play')) { play.frame(dt); if (play.run) return; K.tickLive(T); return; }
  K.tickLive(T); acc += dt; if (acc < 1 / 31) return; logoT += acc; acc = 0;
  if (ui.name === 'title' || ui.name === 'boot') { title(c, w, h, T, land); logo(logoT); } else if (ui.name === 'hub' && A.S && !telling()) { const s = A.S, tm = s.team.map(id => s.shadows.find(z => z.id === id)).filter(Boolean); if (s.neo) K.painters.camp7(c, w, h, 0, T); else if (beyond()) { const me = card(); if (s.re > 2) { me.crown = s.crown; s.rank >= D.ULT ? homeCamp(c, w, h, T, me, tm, s.flags.lista ? 5 : s.rank - D.ULT, s.flags.lista) : dawnCamp(c, w, h, T, me, tm, s.flags.origem ? 3 : s.rank - D.ORI); } else if (s.flags.queda) ruinCamp(c, w, h, T, me, tm, R.pieces(s), s.flags.ruina); else { throneCamp(c, w, h, T, me, tm, s.flags.trono ? 5 : s.rank - D.OUT); if (s.flags.coroa) { garlands(c, w, h, T); confetti(c, w, h, T, 26); } } } else camp(c, w, h, T, card(), tm, Math.min(D.TOP, s.rank)); }
}

net.on.change = soft => { if (!play.run && ui.name === 'coop' && !document.activeElement?.matches?.('#rcode') && !st.classList.contains('play')) { if (soft && (net.room || $('#sheet').className)) return; draw(); } };
net.on.toast = (m, k) => K.toast(m, k);
A.onConflict = r => { if (ui.name === 'boot') late = r; else conflict(r); }; A.onLogout = () => { net.close(); K.toast('Sua sessão expirou. Entre de novo', 'bad'); if (ui.name === 'boot') return; if (!play.run) go('title', null, true); else play.after = () => go('title', null, true); };
A.onFix = n => { K.toast('O servidor ajustou um valor que não bateu com o tempo de jogo'); if (!play.run && ui.name !== 'boot') draw(); };
const other = () => { if (!A.stale) return; if (play.run) { const f = play.after; play.after = () => { f?.(); other(); }; return; } K.sheet(`<h2>Aberto em outra janela</h2><p class="lead" style="margin-bottom:.9rem">Seu caçador avançou em outra janela ou aba. Recarregue para continuar daqui.</p>${K.btn('Recarregar', 'reload', { c: 'mint', k: 'w100' })}`, { c: 'small', w: 'mid', lock: 1 }); };
// Jogo aberto há muito tempo, com regras antigas: o servidor só aceita salvar depois de atualizar.
const old = () => { if (play.run) { const f = play.after; play.after = () => { f?.(); old(); }; return; } K.sheet(`<h2>Atualize para continuar</h2><p class="lead" style="margin-bottom:.9rem">Saiu uma versão nova e esta não consegue mais salvar na nuvem. O que você ganhou fica guardado aqui e sobe em seguida.</p>${K.btn('Atualizar', 'reload', { c: 'mint', k: 'w100' })}`, { c: 'small', w: 'mid', lock: 1 }); };
A.onOld = old; A.onOtherTab = other; K.actions.reload = () => location.reload();
setGo(go); play.conf = confBody;

addEventListener('resize', size); visualViewport?.addEventListener('resize', size);
document.addEventListener('input', e => { const k = e.target.dataset?.set; if (k) { A.set[k] = +e.target.value; applySet(); } });
document.addEventListener('pointerdown', () => unlock(), { passive: true }); warmSfx(['tap', 'back', 'deny', 'equip', 'claim', 'buy', 'look', 'skill', 'eqw', 'eqa', 'team', 'level', 'forge']); // sons do menu, assim que o som puder ligar
document.addEventListener('contextmenu', e => { if (!e.target.matches?.('input,.code')) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { pauseAudio(document.hidden); if (!document.hidden) check(); if (document.hidden) { play.hide(); if (A.acc) push(); } away(document.hidden); });
input.back = () => { if ($('#hued')) K.actions.hudNo(); else if ($('[data-a=shut],[data-a=resume],[data-a=keysOk]', $('#sheet')) || !$('#sheet').className && !$('#full').className) { if ($('[data-a=keysOk]', $('#sheet'))) K.actions.keysOk(); else back(); } };
// Botão voltar do Android fecha folhas e telas em vez de sair do jogo.
try { history.pushState({ g: 1 }, ''); addEventListener('popstate', () => { if (back()) history.pushState({ g: 1 }, ''); }); } catch { /* moldura sem histórico */ }

// Procura o servidor sem travar o jogo: dá para caçar sozinho enquanto ele acorda.
let looking = false, late = null;
async function reach() {
  if (looking || A.online || A.solo) return; looking = A.wait = true; await probe(); looking = A.wait = false;
  if (A.online) { if (A.acc) { if (play.run || !['boot', 'title', 'hub'].includes(ui.name)) push(); else await resume(); } if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {}); }
  if (!play.run && ['title', 'rank', 'conf'].includes(ui.name) && !$('#sheet').className) draw();
}
setInterval(() => { if (!document.hidden) reach(); }, 25000); addEventListener('online', () => { reach(); if (A.acc && A.acc.dirty) push(); });
let inst = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; ui.inst = true; });
K.actions.install = () => { inst?.prompt(); inst = null; ui.inst = false; draw(); };
K.actions.full = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen().catch(() => {}); else wide(); };

// ---------- versão nova no ar ----------
// Ninguém é interrompido: o aviso fica na Base e nos Ajustes, e a troca só acontece com um toque ou na abertura.
let asked = 0;
const check = () => { if (!A.online || Date.now() - asked < 6e5) return; asked = Date.now(); api('status').catch(() => {}); };
setInterval(() => { if (!document.hidden && !play.run) check(); }, 6e4);
async function update() { if (play.run) return; if (A.S) { commit(); if (A.acc) await Promise.race([push(), new Promise(r => setTimeout(r, 4000))]); } location.reload(); }
K.actions.update = (v, b) => { b.disabled = true; update(); };
A.onNew = v => {
  let k = null; try { k = sessionStorage.getItem('sh.upd'); if ((ui.name === 'title' || ['hub', 'hunter', 'gates', 'army', 'forge'].includes(ui.name) && performance.now() < 120000) && !telling() && !document.hidden && k !== v && !$('#sheet').className && !play.run) { sessionStorage.setItem('sh.upd', v); return update(); } } catch { /* sem armazenamento: só avisa */ }
  if (!play.run && ['hub', 'conf'].includes(ui.name) && !$('#sheet').className) draw();
};

// ---------- marca de abertura ----------
let skip = () => {}; const tapped = new Promise(r => { skip = r; }); $('#splash').addEventListener('pointerdown', () => skip());
const curtain = async () => { const e = $('#splash'); await Promise.race([tapped, new Promise(r => setTimeout(r, Math.max(0, 1900 - performance.now())))]); logoT = 0; e.classList.add('out'); setTimeout(() => e.remove(), 450); };

async function boot() {
  ui.name = 'boot'; K.installFrames(); K.installFrames(true); K.bindActions(document.body); applySet(); size(); requestAnimationFrame(frame);
  if (A.set.lang !== 'pt') await setLang(A.set.lang).catch(() => {});
  await Promise.race([Promise.all(['700 20px "Grenze Gotisch"', '800 20px "Grenze Gotisch"', '500 16px Barlow', '600 16px Barlow', '700 16px Barlow'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  music('menu'); const p = reach(); await Promise.race([p, new Promise(r => setTimeout(r, 2200))]);
  if (A.acc && !A.S && !A.online) { A.sync = 'off'; load(); } if (ui.name === 'boot') go('title', null, true); lock(); await curtain(); if (A.newV) A.onNew(A.newV); if (late) { const r = late; late = null; conflict(r); } document.body.dataset.ready = '1';
}
if (location.hash === '#teste') Object.assign(window, { A, D, ui, go, play, net, draw, missing });
boot();

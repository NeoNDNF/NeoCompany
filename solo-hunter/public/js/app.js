// Estado do jogador neste aparelho, conta online e sincronização do save.
import { newSave, cleanSave, rollDaily, rollWeek, publicCard, derive, clock, now, today, week, newId } from './rules.js';
import { vol, setVol } from './audio.js';
import { opts } from './view.js';
import { card7, power7 } from './neorules.js';
import { VERSION } from './version.js';
import { guess } from './i18n.js';

const ls = { get(k) { try { return JSON.parse(localStorage.getItem('sh.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('sh.' + k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem('sh.' + k); } catch { /* sem armazenamento */ } } };
const DEF = { music: 0.6, sfx: 0.8, buzz: true, shake: true, nums: true, q: 2, move: 'flut', left: false, autos: [0, 0, 0, 0], auto: false, hud: {}, hudA: 1, keys: {}, mouse: true, pc: 'l', land: 'p', seen: '', rev: 0, realm: 'alvorada', un: 0, side: 1, lang: '' };
const set = { ...structuredClone(DEF), ...ls.get('set') };
// ajustes de versões antigas
if (!set.lang) set.lang = ls.get('set') ? 'pt' : guess(); // quem já jogava segue em português; quem chega agora usa o idioma do aparelho
if (set.fixed) set.move = 'fixo'; if (set.autosk) set.autos = [1, 1, 1, 1]; delete set.fixed; delete set.autosk;
export const A = { S: null, acc: ls.get('acc'), set, online: false, sync: 'local', stale: false, onConflict: null, onLogout: null, onFix: null, onOtherTab: null, onOld: null };
// sync: local, busy, cloud, conflict, fail (aparelho cheio), off (sem conexão), old (jogo desatualizado)
export const hasGuest = () => !!ls.get('save.guest');
const key = () => 'save.' + (A.acc?.id || 'guest');

export function applySet() { vol.music = A.set.music; vol.sfx = A.set.sfx; vol.buzz = A.set.buzz; setVol(); opts.shake = A.set.shake ? 1 : 0; opts.nums = A.set.nums ? 1 : 0; opts.q = A.set.q; ls.set('set', A.set); }
let known = 0; // `saved` do save que esta aba leu ou gravou por último
export function load() { const raw = ls.get(key()); A.S = raw ? cleanSave(raw, A.acc?.name || raw.name) : null; known = A.S?.saved || 0; A.stale = false; if (A.S) roll(); return A.S; }
export function start(name) { A.S = newSave(name); roll(); known = ls.get(key())?.saved || 0; A.stale = false; commit(); guest(); }
export function adopt(raw, name) { const s = cleanSave(raw, name); known = ls.get(key())?.saved || 0; A.stale = false; A.S = s; roll(); commit(); }

// ---------- relógio ----------
// Vale a hora do servidor. Sem internet, segue o último acerto e nunca anda para trás.
const dayN = d => { const m = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(d || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 : 0; };
// Missões do dia e da semana. Se o relógio estava adiantado, elas mudam de data sem perder o andamento.
export function roll() {
  const S = A.S; if (!S) return false; const d = S.daily?.d, w = S.wk?.w, t = today(), W = week(); let moved = false;
  if (S.daily && dayN(d) > dayN(t)) { S.daily.d = t; moved = true; } if (S.wk && w > W) { S.wk.w = W; moved = true; }
  rollDaily(S, !!A.acc); rollWeek(S, !!A.acc); return moved || S.daily?.d !== d || S.wk?.w !== w;
}
const ck = ls.get('clock'); clock.off = Number.isFinite(ck?.off) ? ck.off : 0; if (ck?.last > now() && ck.last - now() < 400 * 864e5) clock.off = ck.last - Date.now();
let last = Math.max(ck?.last || 0, 0);
const tick = () => { const n = now(); if (n < last - 5000) clock.off = last - Date.now(); last = Math.max(last, n); ls.set('clock', { off: clock.off, last }); };
function sync(h, sent, got) {
  const t = +h; if (!(t > 1.6e12)) return; const rtt = got - sent, off = t + Math.min(rtt / 2, 1500) - got; if (Math.abs(off - clock.off) < Math.max(3000, Math.min(rtt, 8000))) return;
  clock.off = Math.round(off); last = now(); ls.set('clock', { off: clock.off, last }); if (roll()) commit();
}
{ const h = setInterval(() => { tick(); if (A.S && !A.stale && roll()) commit(); }, 30000); h.unref?.(); }

// ---------- partidas ----------
// Partida solo em andamento: se o celular fechar o jogo no meio, o saque não se perde. Cada partida tem um id (rid) e paga uma vez só.
let cur = null;
export const newRun = () => cur = 'so-' + newId();
export function keepRun(v) { if (v) { cur = v.rid || cur || newRun(); return ls.set('run', { ...v, rid: cur, own: key() }) ? cur : null; } if (!cur || (ls.get('run')?.rid ?? cur) === cur) ls.del('run'); cur = null; return null; }
export const lostRun = () => { const v = ls.get('run'); return v?.own === key() ? v : null; };
export const paid = rid => !!rid && !!A.S?.ran.includes(rid);
export function markPaid(rid) { if (!rid || !A.S || paid(rid)) return false; A.S.ran = [...A.S.ran, rid].slice(-20); return true; }
const wait = ms => new Promise(r => setTimeout(r, ms));
// Só uma aba por vez passa daqui. Sem navigator.locks, quem escreveu a senha por último ganha.
async function alone(f) {
  if (globalThis.navigator?.locks) return navigator.locks.request('sh.run', f);
  const me = newId(), l = ls.get('lock'); if (l && Date.now() - l.t < 2000 && l.t <= Date.now()) return null; ls.set('lock', { me, t: Date.now() }); await wait(40 + Math.random() * 40); if (ls.get('lock')?.me !== me) return null; try { return f(); } finally { ls.del('lock'); }
}
// Pega a partida interrompida e a apaga: nenhuma outra aba consegue pegar a mesma. null = nada a receber.
export const takeRun = () => alone(() => { const v = lostRun(); if (!v || v.rid && v.rid === cur) return null; ls.del('run'); if (A.stale || !A.S || paid(v.rid)) return null; if (ls.get(key())?.ran?.includes(v.rid)) return null; return { ...v, rid: v.rid || 'so-' + newId() }; });

// ---------- outra aba ----------
// A aba que ficou para trás para de gravar: o progresso mais novo é o que vale.
function behind() { if (A.stale) return true; const s = ls.get(key())?.saved || 0; if (s <= known) return false; other(); return true; }
function other() { if (A.stale) return; A.stale = true; clearTimeout(tm); A.onOtherTab?.(); }
// Traz para esta aba o que a outra gravou. Devolve o save.
export function takeOver() { const a = ls.get('acc'); if ((a?.id || null) !== (A.acc?.id || null)) A.acc = a; else if (A.acc) Object.assign(A.acc, a); return load(); }
globalThis.addEventListener?.('storage', e => { if (e.key === 'sh.' + key()) { if (A.S && e.newValue) behind(); } else if (e.key === 'sh.acc') { let a = null; try { a = JSON.parse(e.newValue); } catch { /* ilegível */ } if (A.S && (a?.id || null) !== (A.acc?.id || null)) other(); } });
// Quem já atravessou escolhe de que lado fica a Base: 1 = Outro Lado, 0 = mundo antigo.
// Na quarta vida o outro lado é a Origem, e só abre depois dos portais fundidos.
export const farOpen = s => !!s?.flags.lado && (s.re < 3 || s.rank > 18);
export const beyond = () => !A.S?.neo && farOpen(A.S) && A.set.side !== 0;
// a música da base conta em que momento da história o caçador está
export const tune = () => { const s = A.S, f = s?.flags; return s?.neo ? 'neo0' : !beyond() ? 'menu' : s.re > 2 ? s.rank >= 22 && !f.lista ? 'last0' : 'dawn' : f.ruina ? 'throne' : f.queda ? 'ashes' : f.coroa ? 'party' : 'throne'; };
export const card = () => A.S.neo ? card7(A.S) : publicCard(A.S), power = () => A.S.neo ? power7(A.S) : derive(A.S).power;

let tm = null, busy = false, again = false;
const mark = d => { if (A.acc.dirty !== d) { A.acc.dirty = d; ls.set('acc', A.acc); } }; // 1 = há progresso que a nuvem ainda não tem
export function commit() { if (!A.S || behind()) return; A.S.saved = known = Math.max(Date.now(), (A.S.saved || 0) + 1); if (!ls.set(key(), A.S)) A.sync = 'fail'; tick(); if (A.acc) { mark(1); clearTimeout(tm); tm = setTimeout(push, 900); } }
export async function push() {
  clearTimeout(tm); if (!A.acc || !A.S) return true; if (A.old || behind()) return false; if (busy) { again = true; return false; } busy = true; A.sync = 'busy'; const at = A.S.saved, own = A.acc.id;
  try {
    const r = await api('save', { save: A.S, rev: A.acc.rev, v: VERSION }); if (A.acc?.id !== own || A.stale) return false;
    if (r.conflict) { A.sync = 'conflict'; A.onConflict?.(r); return false; } A.acc.rev = r.rev; if (A.S?.saved === at) A.acc.dirty = 0; ls.set('acc', A.acc); A.sync = 'cloud'; if (r.fix) fixed(r, at); sendWeek(); return true;
  } catch (e) { A.sync = e.code === 426 ? 'old' : 'off'; if (e.code === 426 && !A.old) { A.old = true; A.onOld?.(e.message); } if (e.code === 401) drop(true); return false; } finally { busy = false; if (again) { again = false; tm = setTimeout(push, 300); } }
}
// O servidor ajustou o save. Se nada mudou aqui desde o envio, vale o dele; se mudou, a próxima gravação leva o progresso novo e ele confere de novo.
function fixed(r, at) {
  if (A.S?.saved !== at) { again = true; return; }
  const s = cleanSave(r.fix, A.acc.name); s.saved = known = Math.max(at, s.saved); A.S = s; ls.set(key(), s); if (roll()) commit(); if (r.notes?.length) A.onFix?.(r.notes);
}
// Espera um envio em curso terminar e manda o que faltar: depois disto, a nuvem tem tudo.
export async function flush() { for (let i = 0; i < 40 && A.sync === 'busy'; i++) await new Promise(r => setTimeout(r, 80)); return push(); }
export function resolve(r, cloud) { A.acc.rev = r.rev; ls.set('acc', A.acc); if (cloud) fromCloud(r); else commit(); }
function fromCloud(r) { A.acc.rev = r.rev; A.acc.dirty = 0; ls.set('acc', A.acc); A.sync = 'cloud'; A.stale = false; A.S = cleanSave(r.save, A.acc.name); known = A.S.saved; roll(); ls.set(key(), A.S); }

// Toda resposta do servidor diz a versão que está no ar: se for outra, avisa sem interromper nada.
const newer = v => { const a = v.split('.').map(Number), b = VERSION.split('.').map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
function seen(v) { if (v && /^\d+\.\d+\.\d+$/.test(v) && newer(v) && A.newV !== v) { A.newV = v; A.onNew?.(v); } }
export async function api(path, body, wait = 12000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), wait), t0 = Date.now(); let r;
  try { r = await fetch('api/' + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(A.acc ? { Authorization: 'Bearer ' + A.acc.token } : {}) }, body: body && JSON.stringify(body), signal: c.signal }); }
  catch { throw Object.assign(new Error('Sem conexão com o servidor'), { code: 0 }); } finally { clearTimeout(t); }
  sync(r.headers.get('X-Game-Time'), t0, Date.now()); seen(r.headers.get('X-Game-Version')); let j; try { j = await r.json(); } catch { throw Object.assign(new Error('Resposta inválida do servidor'), { code: r.status }); }
  if (!r.ok) throw Object.assign(new Error(j.err || 'Algo deu errado'), { code: r.status }); return j;
}
// O servidor grátis dorme: a primeira resposta pode levar quase um minuto.
export async function probe() { try { const r = await api('status', null, 75000); A.online = !!r.ok; guest(); sendWeek(); } catch (e) { A.online = false; if (e.code) A.solo = true; } return A.online; } // solo: esta página não tem servidor
function enter(r, name) { A.acc = { token: r.token, id: r.id, name, rev: r.rev }; ls.set('acc', A.acc); A.sync = 'cloud'; fromCloud(r); }
export async function login(user, pass) { const r = await api('login', { user, pass }); enter(r, r.save.name); return r; }
export async function register(user, pass, bring) { const g = bring ? (!A.acc && A.S) || ls.get('save.guest') : null, r = await api('register', { user, pass, save: g, ...(g ? { cert: ls.get('cert') } : {}), v: VERSION }); enter(r, user); if (r.notes?.length) A.onFix?.(r.notes); return r; }
// Visitante com servidor no ar: guarda um certificado de quando começou, para levar o progresso inteiro ao criar a conta.
async function guest() { if (A.acc || !A.online || ls.get('cert') || !(A.S || hasGuest())) return; try { const r = await api('guest'); if (r.cert) ls.set('cert', r.cert); } catch { /* tenta na próxima */ } }
export async function recover(user, code, pass) { const r = await api('recover', { user, code, pass }); enter(r, r.save.name); return r; }
// Reabre a sessão. Se este aparelho e a nuvem mudaram separados, quem escolhe é o jogador.
export async function resume() {
  if (!A.acc) return false;
  try { const r = await api('me'), mine = ls.get(key()), d = A.acc.dirty && mine; if (!d) fromCloud(r); else { if (!A.S) load(); if (r.rev === A.acc.rev) push(); else { A.sync = 'conflict'; A.onConflict?.(r); } } return true; }
  catch (e) { if (e.code === 401) { drop(true); return false; } A.sync = 'off'; return !!(A.S || load()); }
}
function drop(tell) { if (A.acc) ls.del('acc'); A.acc = null; A.S = null; A.stale = false; known = 0; if (tell) A.onLogout?.(); }
export async function logout() { const ok = await push(); if (!ok && A.sync !== 'cloud') throw new Error('Não consegui salvar na nuvem agora. Tente de novo com internet.'); try { await api('logout', {}); } catch { /* a sessão expira sozinha */ } ls.del(key()); drop(); }
export async function removeAccount(pass) { await api('delete', { pass }); ls.del(key()); drop(); }
export function wipe() { ls.del(key()); if (!A.acc) ls.del('cert'); A.S = null; known = 0; }

// ---------- cópias antigas do progresso ----------
export const history = () => api('history'); // { list: [{ id, at, lvl, rank, power }], next: hora em que dá para voltar de novo (0 = já) }
export async function restore(id) { if (!await flush() && A.sync !== 'cloud') throw new Error('Não consegui falar com o servidor agora'); const r = await api('restore', { id }); fromCloud(r); return r; }

// ---------- boss da semana ----------
export const weekTop = () => api('week'); // { w, end, top: [{ name, ms, card }], last }
// Manda o tempo; sem conexão, guarda o melhor e manda depois, se ainda for a mesma semana.
export async function sendWeek(ms) {
  const own = A.acc?.id; if (!own) return null; let p = ls.get('week'); if (p && (p.own !== own || p.w !== week())) { p = null; ls.del('week'); }
  if (ms > 0 && (!p || ms < p.ms)) ls.set('week', p = { own, w: week(), ms: Math.round(ms) }); if (!p || sending) return null; sending = true;
  try { const r = await api('week', { ms: p.ms }); if (ls.get('week')?.ms === p.ms) ls.del('week'); return r; } catch (e) { if (e.code === 400) ls.del('week'); return null; } finally { sending = false; }
}
let sending = false;

export function exportCode() { const b = new TextEncoder().encode(JSON.stringify(A.S)); let s = ''; for (const x of b) s += String.fromCharCode(x); return 'SH2.' + btoa(s); }
// Só para visitante: quem tem conta já tem o progresso na nuvem.
export const canImport = () => !A.acc;
export function importCode(t) { if (!canImport()) return false; try { const s = atob(t.trim().replace(/^SH2\./, '')), raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); if (raw?.v !== 2) return false; adopt(raw); return true; } catch { return false; } }

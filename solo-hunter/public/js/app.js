// Estado do jogador neste aparelho, conta online e sincronização do save.
import { newSave, cleanSave, rollDaily, publicCard, derive } from './rules.js';
import { vol, setVol } from './audio.js';
import { opts } from './view.js';
import { VERSION } from './version.js';

const ls = { get(k) { try { return JSON.parse(localStorage.getItem('sh.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('sh.' + k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem('sh.' + k); } catch { /* sem armazenamento */ } } };
const DEF = { music: 0.6, sfx: 0.8, buzz: true, shake: true, nums: true, q: 2, move: 'flut', left: false, autos: [0, 0, 0, 0], hud: {}, hudA: 1, keys: {}, mouse: true, pc: 'l', land: 'p', seen: '', realm: 'alvorada', un: 0 };
const set = { ...structuredClone(DEF), ...ls.get('set') };
// ajustes de versões antigas
if (set.fixed) set.move = 'fixo'; if (set.autosk) set.autos = [1, 1, 1, 1]; delete set.fixed; delete set.autosk;
export const A = { S: null, acc: ls.get('acc'), set, online: false, sync: 'local', onConflict: null, onLogout: null };
export const hasGuest = () => !!ls.get('save.guest');
const key = () => 'save.' + (A.acc?.id || 'guest');

export function applySet() { vol.music = A.set.music; vol.sfx = A.set.sfx; vol.buzz = A.set.buzz; setVol(); opts.shake = A.set.shake ? 1 : 0; opts.nums = A.set.nums ? 1 : 0; opts.q = A.set.q; ls.set('set', A.set); }
export function load() { const raw = ls.get(key()); A.S = raw ? cleanSave(raw, A.acc?.name || raw.name) : null; if (A.S) rollDaily(A.S, !!A.acc); return A.S; }
export function start(name) { A.S = newSave(name); rollDaily(A.S, !!A.acc); commit(); }
export function adopt(raw, name) { A.S = cleanSave(raw, name); rollDaily(A.S, !!A.acc); commit(); }
// Partida solo em andamento: se o celular fechar o jogo no meio, o saque não se perde.
export const keepRun = v => { if (v) ls.set('run', { ...v, own: key() }); else ls.del('run'); };
export const lostRun = () => { const v = ls.get('run'); return v?.own === key() ? v : null; };
export const card = () => publicCard(A.S), power = () => derive(A.S).power;

let tm = null, busy = false, again = false;
const mark = d => { if (A.acc.dirty !== d) { A.acc.dirty = d; ls.set('acc', A.acc); } }; // 1 = há progresso que a nuvem ainda não tem
export function commit() { if (!A.S) return; A.S.saved = Math.max(Date.now(), (A.S.saved || 0) + 1); if (!ls.set(key(), A.S)) A.sync = 'fail'; if (A.acc) { mark(1); clearTimeout(tm); tm = setTimeout(push, 900); } }
export async function push() {
  clearTimeout(tm); if (!A.acc || !A.S) return true; if (busy) { again = true; return false; } busy = true; A.sync = 'busy'; const at = A.S.saved;
  try {
    const r = await api('save', { save: A.S, rev: A.acc.rev });
    if (r.conflict) { A.sync = 'conflict'; A.onConflict?.(r); return false; } A.acc.rev = r.rev; if (A.S?.saved === at) A.acc.dirty = 0; ls.set('acc', A.acc); A.sync = 'cloud'; return true;
  } catch (e) { A.sync = 'off'; if (e.code === 401) drop(true); return false; } finally { busy = false; if (again) { again = false; tm = setTimeout(push, 300); } }
}
// Espera um envio em curso terminar e manda o que faltar: depois disto, a nuvem tem tudo.
export async function flush() { for (let i = 0; i < 40 && A.sync === 'busy'; i++) await new Promise(r => setTimeout(r, 80)); return push(); }
export function resolve(r, cloud) { A.acc.rev = r.rev; ls.set('acc', A.acc); if (cloud) fromCloud(r); else commit(); }
function fromCloud(r) { A.acc.rev = r.rev; A.acc.dirty = 0; ls.set('acc', A.acc); A.sync = 'cloud'; A.S = cleanSave(r.save, A.acc.name); rollDaily(A.S, true); ls.set(key(), A.S); }

// Toda resposta do servidor diz a versão que está no ar: se for outra, avisa sem interromper nada.
const newer = v => { const a = v.split('.').map(Number), b = VERSION.split('.').map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
function seen(v) { if (v && /^\d+\.\d+\.\d+$/.test(v) && newer(v) && A.newV !== v) { A.newV = v; A.onNew?.(v); } }
export async function api(path, body, wait = 12000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), wait); let r;
  try { r = await fetch('api/' + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(A.acc ? { Authorization: 'Bearer ' + A.acc.token } : {}) }, body: body && JSON.stringify(body), signal: c.signal }); }
  catch { throw Object.assign(new Error('Sem conexão com o servidor'), { code: 0 }); } finally { clearTimeout(t); }
  seen(r.headers.get('X-Game-Version')); let j; try { j = await r.json(); } catch { throw Object.assign(new Error('Resposta inválida do servidor'), { code: r.status }); }
  if (!r.ok) throw Object.assign(new Error(j.err || 'Algo deu errado'), { code: r.status }); return j;
}
// O servidor grátis dorme: a primeira resposta pode levar quase um minuto.
export async function probe() { try { const r = await api('status', null, 75000); A.online = !!r.ok; } catch (e) { A.online = false; if (e.code) A.solo = true; } return A.online; } // solo: esta página não tem servidor
function enter(r, name) { A.acc = { token: r.token, id: r.id, name, rev: r.rev }; ls.set('acc', A.acc); A.sync = 'cloud'; fromCloud(r); }
export async function login(user, pass) { const r = await api('login', { user, pass }); enter(r, r.save.name); return r; }
export async function register(user, pass, bring) { const g = bring ? (!A.acc && A.S) || ls.get('save.guest') : null, r = await api('register', { user, pass, save: g }); enter(r, user); return r; }
export async function recover(user, code, pass) { const r = await api('recover', { user, code, pass }); enter(r, r.save.name); return r; }
// Reabre a sessão. Se este aparelho e a nuvem mudaram separados, quem escolhe é o jogador.
export async function resume() {
  if (!A.acc) return false;
  try { const r = await api('me'), mine = ls.get(key()), d = A.acc.dirty && mine; if (!d) fromCloud(r); else { if (!A.S) load(); if (r.rev === A.acc.rev) push(); else { A.sync = 'conflict'; A.onConflict?.(r); } } return true; }
  catch (e) { if (e.code === 401) { drop(true); return false; } A.sync = 'off'; return !!(A.S || load()); }
}
function drop(tell) { if (A.acc) ls.del('acc'); A.acc = null; A.S = null; if (tell) A.onLogout?.(); }
export async function logout() { const ok = await push(); if (!ok && A.sync !== 'cloud') throw new Error('Não consegui salvar na nuvem agora. Tente de novo com internet.'); try { await api('logout', {}); } catch { /* a sessão expira sozinha */ } ls.del(key()); drop(); }
export async function removeAccount(pass) { await api('delete', { pass }); ls.del(key()); drop(); }
export function wipe() { ls.del(key()); A.S = null; }

export function exportCode() { const b = new TextEncoder().encode(JSON.stringify(A.S)); let s = ''; for (const x of b) s += String.fromCharCode(x); return 'SH2.' + btoa(s); }
export function importCode(t) { try { const s = atob(t.trim().replace(/^SH2\./, '')), raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); if (raw?.v !== 2) return false; adopt(raw, A.acc?.name); return true; } catch { return false; } }

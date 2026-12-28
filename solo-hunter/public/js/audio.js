// Toca os efeitos (feitos em foley.js) e a trilha gerada em tempo real. Sem arquivos.
import { make, takes, RATE } from './foley.js';
let A = null, mg, sg, noise, comp; const last = {};
export const hush = { on: 0 }; // demonstração de habilidade: sem som nem vibração
export const vol = { music: 0.6, sfx: 0.8, buzz: true };
export function unlock() {
  if (A) { if (A.state === 'suspended') A.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { A = new C(); } catch { return; }
  comp = A.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(A.destination);
  mg = A.createGain(); sg = A.createGain(); mg.connect(comp); sg.connect(comp); setVol();
  noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  hall(); if (later.length) warmSfx(later.splice(0)); if (air) place(air.i);
  if (want) { const w = want; want = null; music(w); }
}
export function setVol() { if (!A) return; mg.gain.setTargetAtTime(vol.music * 0.42, A.currentTime, 0.1); sg.gain.setTargetAtTime(vol.sfx * 0.5, A.currentTime, 0.05); }
export const pauseAudio = p => { if (A) p ? A.suspend() : A.resume(); };
export function buzz(p) { if (vol.buzz && !hush.on) try { navigator.vibrate?.(p); } catch { /* sem vibração */ } }

function tone(f, l, v, type = 'sine', f2 = f, t0 = 0, out = sg, at = 0.004) { const t = A.currentTime + t0, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + l); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g); g.connect(out); o.start(t); o.stop(t + l + 0.02); }
function hiss(l, v, f, q = 1, f2 = f, type = 'bandpass', t0 = 0, out = sg, at = 0.003) { const t = A.currentTime + t0, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + l); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.4); s.stop(t + l + 0.02); }
// ---------- efeitos: feitos em foley.js, guardados aqui ----------
const bank = new Map(), queue = [], fly = new Set(), wake = new Map(), lastTake = new Map(); let held = 0, worker = null, noWork = 0, live = 0, wet = null;
const HOLD = RATE * 85; // no máximo ~85 s de som na memória (uns 11 MB); o mais esquecido sai primeiro
const id = (n, k) => n + '#' + k;
function store(n, k, d) {
  const q = id(n, k), cb = wake.get(q); fly.delete(q); wake.delete(q);
  if (d) { const b = A.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); if (!bank.has(q)) held += d.length; bank.set(q, b); for (const [o, z] of bank) { if (held <= HOLD || o === q) break; bank.delete(o); held -= z.length; } cb?.(b); } next();
}
function helper() {
  if (worker || noWork) return; const off = () => { if (noWork) return; noWork = 1; worker?.terminate(); worker = null; queue.unshift(...fly); fly.clear(); next(); };
  try { worker = new Worker(new URL('foley-work.js', import.meta.url), { type: 'module' }); worker.onmessage = e => store(...e.data); worker.onerror = off; } catch { off(); }
}
function next() {
  while (queue.length && fly.size < (worker ? 2 : 1)) { const q = queue.shift(), i = q.lastIndexOf('#'), n = q.slice(0, i), k = +q.slice(i + 1); fly.add(q); if (worker) worker.postMessage([n, k]); else setTimeout(() => { let d = null; try { d = make(n, k); } catch { /* som que falhou fica mudo */ } store(n, k, d); }, 24); }
}
// pede um som; now: passa na frente da fila; cb: toca assim que chegar
function order(n, k, now, cb) { const q = id(n, k); if (bank.has(q)) return; if (cb) wake.set(q, cb); if (fly.has(q)) return; const i = queue.indexOf(q); if (i >= 0) { if (!now) return; queue.splice(i, 1); } now ? queue.unshift(q) : queue.push(q); helper(); next(); }
// Deixa prontos os sons que a tela ou a luta vai usar.
export function warmSfx(L) { if (!A) { later.push(...L); return; } for (const n of L) for (let k = 0; k < takes(n); k++) order(n, k); }
const later = [];
export const ear = { x: 0, y: 0, w: 0 }; // onde a câmera está: o som vem do lado certo
// volume de cada família; [volume, intervalo mínimo em ms, variação de altura, quanto ecoa]
const MIX = {
  w: [0.34, 40, 0.05, 0.05], i: [0.4, 45, 0.06, 0.05], m: [0.36, 45, 0.07, 0.06], d: [0.5, 60, 0.08, 0.14], si: [0.46, 60, 0.07, 0.14], el: [0.2, 90, 0.08, 0.1], sk: [0.72, 60, 0.015, 0.2], ki: [0.72, 55, 0.04, 0.2], q: [0.7, 60, 0.05, 0.2], sh: [0.5, 120, 0.02, 0.2], v: [0.3, 220, 0.1, 0.18], b: [1, 200, 0, 0.32], r: [1, 200, 0, 0.32], k: [1.05, 200, 0, 0.36], gt: [0.6, 60, 0, 0.24], foe: [0.3, 70, 0.08, 0.08],
  tap: [0.3], back: [0.3], deny: [0.36], tick: [0.2], page: [0.4], coin: [0.24, 60, 0.05], crit: [0.48, 60, 0.05, 0.08], spawn: [0.26, 120, 0.12, 0.14], heal: [0.3, 160], hurt: [0.62, 80, 0.05, 0.06], lowhp: [0.5], laser: [0.42, 900], ult: [1, 200, 0, 0.3], bell: [0.7, 30, 0, 0.3], awake: [0.95, 30, 0, 0.3], tear: [0.75, 30, 0, 0.25], mark: [0.9, 30, 0, 0.3], live: [1, 30, 0, 0.3], erase: [0.8, 30, 0, 0.3], summon: [0.34, 90, 0.06, 0.15], blink: [0.4, 60, 0.05, 0.1], perfect: [0.6, 30, 0, 0.24], chant: [0.34, 300], volley: [0.42, 70, 0.06], lance: [0.46, 50, 0.05], sword: [0.4, 50, 0.07, 0.08], slashbig: [0.5, 60, 0.06, 0.1], wave: [0.6, 60, 0.03, 0.2], drop3: [0.8, 30, 0, 0.24], devour: [1, 60, 0, 0.3], pow: [0.3, 160, 0.06, 0.16], mixup: [0.6, 90, 0.03, 0.24], furyup: [1, 200, 0, 0.3], deep: [0.8, 90, 0, 0.3], veinup: [0.5, 60, 0.05, 0.14], loot0: [0.34, 60, 0.05], loot1: [0.42, 60, 0.03], loot2: [0.55, 60, 0, 0.2], loot3: [0.8, 60, 0, 0.26], loot4: [1, 60, 0, 0.3], rankup7: [1, 60, 0, 0.3], thronebreak: [1, 60, 0, 0.3]
};
const PLAIN = [0.52, 30, 0, 0.06], LONG = /^(b|r|k|sk|gt|amb):|^(devour|furyup|rankup7|loot4|swordin|thronebreak|ult|awake|live|mark|tear|rank|w[a-z]+|fail)$/, HUSH = /^(b|r|k):|^(devour|furyup|rankup7|loot4|swordin|thronebreak|ult|awake|live|mark|sk:decreto|ki:verdict|ki:shatter)$/;
function voice(b, n, m, x, y, v, t0) {
  let g = m[0] * v, pan = 0; if (x != null && ear.w) { const dx = x - ear.x, d = Math.hypot(dx, y - ear.y) / ear.w; pan = Math.max(-0.75, Math.min(0.75, dx / ear.w * 1.1)); g *= Math.max(0.3, 1 - Math.max(0, d - 0.35) * 0.8); }
  if (g < 0.02 || live > 22 && g < 0.4 || live > 34) return; const t = A.currentTime + (t0 || 0), s = A.createBufferSource(), e = A.createGain(); s.buffer = b; if (m[2]) s.playbackRate.value = 1 + (Math.random() * 2 - 1) * m[2]; e.gain.value = g; s.connect(e); let o = e;
  if (pan && A.createStereoPanner) { o = A.createStereoPanner(); o.pan.value = pan; e.connect(o); } o.connect(sg); let w = null; if (m[3] && wet) { w = A.createGain(); w.gain.value = m[3] * space; o.connect(w); w.connect(wet); }
  live++; s.onended = () => { live--; e.disconnect(); if (o !== e) o.disconnect(); w?.disconnect(); }; s.start(t);
  if (HUSH.test(n)) { const G = mg.gain, q = vol.music * 0.42; G.cancelScheduledValues(t); G.setTargetAtTime(q * 0.45, t, 0.05); G.setTargetAtTime(q, t + Math.min(1.2, b.duration * 0.7), 0.35); }
}
// n: nome em foley.js. x, y: de onde vem. v: volume. t: atraso em segundos
export function sfx(n, x, y, v = 1, t = 0) {
  if (hush.on || !A || A.state !== 'running' || vol.sfx <= 0) return; const c = n.indexOf(':'), g = c > 0 ? n.slice(0, c) : n, m = MIX[g] || PLAIN, now = performance.now(), key = (g === 'el' || g === 'v' || g === 'w' ? g : n) + (t ? '+' : ''); if (now - (last[key] || -1e4) < (m[1] || 30)) return; last[key] = now;
  const N = takes(n), L = []; for (let k = 0; k < N; k++) if (bank.has(id(n, k))) L.push(k);
  if (!L.length) { const lim = c < 0 || LONG.test(n) ? 420 : 130; order(n, 0, 1, b => { if (performance.now() - now < lim && !hush.on) voice(b, n, m, x, y, v, t); }); return; }
  if (L.length < N) for (let k = 0; k < N; k++) order(n, k); const P = L.length > 1 ? L.filter(k => k !== lastTake.get(n)) : L, k = P[Math.floor(Math.random() * P.length)], q = id(n, k), b = bank.get(q); lastTake.set(n, k); bank.delete(q); bank.set(q, b); voice(b, n, m, x, y, v, t);
}
// ---------- lugar: eco do ambiente e o som de fundo ----------
let space = 1, air = null; const SPACE = [1.5, 0.7, 0.8, 1, 1.4, 2.2, 0.7, 0.8, 1.8, 0.7, 0.9, 1.3, 1.1, 1.9, 1.1, 0.8, 1.3, 1.3, 1, 0.8, 1.9, 1.7, 1.2, 0.7, 1, 1.5, 2, 1.7, 0.7, 1.4, 0.9, 2.2, 1, 1.7, 1.9, 1.3, 1.8];
export function place(i) {
  if (air?.g && air.i === i) return; if (air) { clearTimeout(air.h); air.on = 0; if (A && air.g) { const g = air.g; g.gain.setTargetAtTime(0, A.currentTime, 0.25); setTimeout(() => g.disconnect(), 1500); } air = null; } if (i == null || i < 0) { space = 1; return; } space = SPACE[i] ?? 1; const me = air = { on: 1, i }; if (!A) return;
  me.g = A.createGain(); me.g.gain.value = 0.11; me.g.connect(sg); const go = b => { if (!me.on) return; if (A.state === 'running') { const s = A.createBufferSource(); s.buffer = b; s.connect(me.g); s.start(); } me.h = setTimeout(go, b.duration * 940, b); }, q = 'amb:' + i, b = bank.get(id(q, 0)); if (b) go(b); else order(q, 0, 0, go);
}
function hall() { const l = Math.floor(A.sampleRate * 0.9), b = A.createBuffer(2, l, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < l; i++) { const u = i / l; y += (Math.random() * 2 - 1 - y) * (0.75 - 0.6 * u); d[i] = y * Math.pow(1 - u, 3.2) * (i < 300 ? 0 : 1); } } try { wet = A.createConvolver(); wet.buffer = b; const g = A.createGain(); g.gain.value = 1; wet.connect(g); g.connect(sg); } catch { wet = null; } }
export const bankInfo = () => ({ n: bank.size, mb: held * 4 / 1048576, live, wait: queue.length, worker: !!worker });

// ---------- música: sequenciador de 16 passos com harmonia menor ----------
const N = s => 440 * Math.pow(2, (s - 69) / 12);
const _ = null, THEME = [[7, _, _, 12, _, 11, 12, 14], [16, _, _, 14, 12, _, 9, _], [5, _, _, 12, _, 11, 12, 9], [7, _, _, _, _, _, _, _], [7, _, _, 12, _, 14, 16, 17], [19, _, _, 16, 14, _, 12, _], [14, _, 12, 9, _, 12, 11, 9], [12, _, _, _, _, _, _, _]], SAD = THEME.map(b => b.map(n => ({ 16: 15, 11: 10, 9: 8 })[n] ?? n)),
  MAJ = [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7], [0, 4, 7, 12], [-3, 0, 4, 9], [2, 5, 9, 14], [0, 4, 7, 12]], MIN = [[0, 3, 7, 12], [-4, 0, 3, 8], [-7, -4, 0, 5], [-5, -1, 2, 7], [0, 3, 7, 12], [-4, 0, 3, 8], [2, 5, 8, 14], [0, 3, 7, 12]];
const SONGS = {
  // Pesadelo: coração batendo, trítono e sino
  night: { bpm: 116, root: 38, prog: [[0, 3, 6, 12], [0, 3, 6, 13], [1, 4, 7, 13], [-1, 2, 6, 11], [0, 3, 6, 12], [3, 6, 9, 15], [1, 5, 8, 11], [-1, 2, 5, 11]], pad: 0.04, arp: [0, 2, 3, 2, 1, 3, 2, 3], arpV: 0.034, bass: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], bv: 0.19, k: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0], s: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], h: [0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1], lead: 1, bell: 1 },
  menu: { bpm: 72, root: 50, prog: [[0, 3, 7, 10], [-4, 0, 3, 8], [-2, 2, 5, 10], [-5, -1, 2, 7]], pad: 0.05, arp: [0, 2, 1, 3, 2, 1, 3, 2], arpV: 0.055, bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], bv: 0.14 },
  battle: { bpm: 126, root: 45, prog: [[0, 3, 7, 12], [0, 3, 7, 12], [-4, 0, 3, 8], [-2, 2, 5, 10]], pad: 0.026, arp: [0, 1, 2, 3, 2, 1, 2, 0], arpV: 0.034, bass: [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0], bv: 0.15, k: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], h: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0] },
  boss: { bpm: 148, root: 43, prog: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 12], [-2, 1, 5, 10], [-4, 0, 3, 8], [-4, 0, 3, 8], [-5, -1, 2, 7], [-5, -1, 2, 7]], pad: 0.034, arp: [3, 0, 2, 0, 3, 1, 2, 0], arpV: 0.04, bass: [1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1], bv: 0.18, k: [1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1], h: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], lead: 1 },
  // Outro Lado: base do trono, expedição e os duelos do fim
  throne: { bpm: 60, root: 47, prog: [[0, 3, 7, 14], [1, 5, 8, 12], [-4, 0, 3, 11], [-2, 1, 5, 10], [0, 3, 7, 14], [3, 7, 10, 14], [-4, 0, 6, 8], [-5, -1, 2, 8]], pad: 0.055, arp: [3, 1, 0, 2, 3, 2, 0, 1], arpV: 0.045, bass: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], bv: 0.18, bell: 1 },
  beyond: { bpm: 134, root: 40, prog: [[0, 3, 7, 13], [0, 3, 7, 13], [1, 5, 8, 12], [-2, 1, 5, 10], [-4, 0, 3, 11], [-4, 0, 3, 11], [1, 5, 8, 12], [-5, -1, 2, 8]], pad: 0.032, arp: [0, 3, 1, 3, 2, 3, 1, 2], arpV: 0.036, bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1], bv: 0.17, k: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], h: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1], lead: 1 },
  final: { bpm: 156, root: 38, prog: [[0, 3, 7, 12], [-4, 0, 3, 8], [1, 5, 8, 13], [-5, -1, 2, 7], [0, 3, 7, 14], [3, 7, 10, 15], [-2, 1, 5, 10], [-5, -1, 2, 11]], pad: 0.042, arp: [3, 1, 3, 0, 3, 2, 3, 1], arpV: 0.042, bass: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1], bv: 0.19, k: [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1], s: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1], h: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], lead: 2, bell: 1 },
  // 6.0. O tema do Imperador (mel) atravessa a história: festa, queda, ruína, amanhecer e fim
  party: { bpm: 112, root: 50, prog: MAJ, pad: 0.034, arp: [0, 2, 1, 2, 3, 2, 1, 2], arpV: 0.04, bass: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0], bv: 0.15, k: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], h: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0], mel: THEME, mv: 0.07 },
  crown: { bpm: 84, root: 50, prog: MAJ, pad: 0.06, arp: [0, 1, 2, 3, 2, 3, 2, 1], arpV: 0.04, bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], bv: 0.17, bell: 1, s: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1], mel: THEME, mv: 0.085, mw: 'sawtooth' },
  ashes: { bpm: 58, root: 50, prog: MIN, pad: 0.055, arp: [0, 2, 1, 2, 0, 2, 3, 2], arpV: 0.032, bass: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], bv: 0.18, bell: 1, mel: SAD, mv: 0.06, mw: 'sine' },
  fall: { bpm: 66, root: 47, prog: MIN, pad: 0.06, arp: [3, 2, 1, 0, 3, 2, 1, 0], arpV: 0.034, bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], bv: 0.2, bell: 1, mel: SAD, mv: 0.075, mw: 'triangle' },
  ruin: { bpm: 140, root: 38, prog: [[0, 3, 7, 12], [0, 3, 7, 12], [-4, 0, 3, 8], [-5, -1, 2, 7], [0, 3, 7, 12], [1, 5, 8, 13], [-4, 0, 3, 8], [-5, -1, 2, 7]], pad: 0.036, arp: [0, 3, 2, 3, 1, 3, 2, 3], arpV: 0.032, bass: [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0], bv: 0.18, k: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], h: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0], mel: [...Array(8).fill(null), ...SAD], mv: 0.06, mw: 'square' },
  rebirth3: { bpm: 92, root: 45, prog: [[0, 3, 7, 12], [-4, 0, 3, 8], [3, 7, 10, 15], [-2, 2, 5, 10], [5, 9, 12, 17], [-4, 0, 3, 8], [-2, 2, 5, 10], [0, 4, 7, 12]], pad: 0.055, arp: [0, 1, 2, 3, 0, 1, 2, 3], arpV: 0.046, bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], bv: 0.18, bell: 1, lead: 1 },
  dawn: { bpm: 70, root: 52, prog: [[0, 4, 7, 14], [-3, 0, 4, 11], [-7, -3, 0, 7], [-5, 0, 2, 7], [0, 4, 7, 14], [4, 7, 11, 16], [-7, -3, 2, 9], [-5, -1, 2, 7]], pad: 0.05, arp: [0, 2, 3, 2, 1, 3, 2, 3], arpV: 0.05, bass: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], bv: 0.14, bell: 1, mel: [...Array(4).fill(null), ...THEME.slice(0, 4), ...Array(8).fill(null)], mv: 0.045, mw: 'sine' },
  origin: { bpm: 130, root: 40, prog: [[0, 7, 11, 16], [0, 7, 11, 16], [2, 6, 9, 14], [2, 6, 9, 14], [-3, 0, 4, 11], [-3, 0, 4, 11], [-5, -1, 2, 6], [-1, 3, 6, 11]], pad: 0.036, arp: [0, 1, 2, 3, 1, 2, 3, 2], arpV: 0.042, bass: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0], bv: 0.16, k: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], h: [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0], mel: [...Array(8).fill(null), [16, _, _, 11, _, _, 14, _], [16, _, _, 18, _, _, 11, _], [14, _, _, 9, _, _, 13, _], [14, _, _, _, _, _, _, _], [12, _, _, 7, _, _, 11, _], [12, _, _, 16, _, _, 19, _], [18, _, _, 14, _, _, 11, _], [15, _, _, _, _, _, _, _]], mv: 0.06 },
  // 7.0. O Último Rank: um relógio batendo três vezes, e o tema do Imperador por cima
  last: { bpm: 144, root: 43, prog: [[0, 3, 7, 14], [0, 3, 7, 14], [-4, 0, 3, 10], [-4, 0, 3, 10], [3, 7, 10, 14], [-2, 2, 5, 12], [-4, 0, 5, 8], [-5, -1, 2, 7]], pad: 0.034, arp: [0, 2, 3, 0, 2, 3, 1, 3], arpV: 0.036, bass: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0], bv: 0.18, k: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], h: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1], mel: [...Array(8).fill(null), [12, _, _, 14, _, _, 15, _], [19, _, _, 15, _, _, 14, _], [12, _, _, 10, _, _, 8, _], [7, _, _, _, _, _, _, _], [15, _, _, 14, _, _, 10, _], [14, _, _, 17, _, _, 14, _], [12, _, _, 8, _, _, 12, _], [11, _, _, _, 14, _, 19, _]], mv: 0.06, mw: 'square' },
  last0: { bpm: 74, root: 50, prog: [[0, 3, 7, 14], [-4, 0, 3, 10], [3, 7, 10, 14], [-2, 2, 5, 9], [0, 3, 7, 14], [-4, 0, 3, 7], [-7, -4, 0, 8], [-5, 0, 2, 7]], pad: 0.05, arp: [0, 2, 3, 1, 2, 3, 0, 3], arpV: 0.045, bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], bv: 0.15, bell: 1, mel: [...Array(8).fill(null), ...SAD.slice(0, 4), ...Array(4).fill(null)], mv: 0.045, mw: 'sine' },
  // 8.0. O mundo novo: o tema do Imperador ao contrário e em tom menor. neo: luta. neo0: mapa e telas. traitor: os seis reis. oldking: o prólogo
  neo: { bpm: 138, root: 41, prog: [[0, 3, 7, 12], [0, 3, 7, 10], [-4, 0, 3, 8], [-2, 2, 5, 10], [0, 3, 7, 12], [5, 8, 12, 17], [-4, 0, 3, 7], [-5, -1, 2, 7]], pad: 0.034, arp: [0, 3, 1, 2, 3, 1, 2, 3], arpV: 0.034, bass: [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0], bv: 0.19, k: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], h: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1], mel: [...Array(8).fill(null), [12, _, 11, _, 12, _, 7, _], [_, _, 14, _, 12, _, 10, _], [8, _, _, 10, _, _, 12, _], [14, _, _, _, 10, _, 5, _], [12, _, 14, _, 15, _, 19, _], [17, _, _, 15, _, 14, 12, _], [11, _, _, 12, _, _, 15, _], [14, _, _, _, _, _, _, _]], mv: 0.055, mw: 'square' },
  neo0: { bpm: 80, root: 50, prog: [[0, 3, 7, 12], [-4, 0, 3, 7], [-7, -4, 0, 5], [-2, 2, 5, 9], [0, 3, 7, 14], [-4, 0, 3, 10], [5, 8, 12, 15], [-5, -1, 2, 7]], pad: 0.05, arp: [0, 1, 2, 3, 2, 3, 1, 2], arpV: 0.046, bass: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0], bv: 0.15, bell: 1, mel: [...Array(4).fill(null), [12, _, _, _, 7, _, _, _], [8, _, _, 10, 12, _, _, _], [5, _, _, _, 8, _, 7, _], [2, _, _, _, _, _, _, _], ...Array(4).fill(null)], mv: 0.05, mw: 'sine' },
  traitor: { bpm: 152, root: 38, prog: [[0, 3, 7, 12], [1, 4, 8, 13], [0, 3, 7, 12], [-2, 1, 5, 10], [-4, 0, 3, 8], [1, 5, 8, 13], [-5, -1, 2, 7], [-5, -1, 3, 7]], pad: 0.044, arp: [3, 2, 0, 3, 1, 3, 2, 0], arpV: 0.042, bass: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1], bv: 0.2, k: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1], s: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0], h: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1], lead: 2, bell: 1, mel: SAD.map((b, i) => i % 2 ? b : b.map(n => n == null ? n : n + 12)), mv: 0.05, mw: 'sawtooth' },
  oldking: { bpm: 50, root: 50, prog: MIN, pad: 0.05, arp: [0, 3, 2, 3, 1, 3, 2, 3], arpV: 0.024, bass: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], bv: 0.15, bell: 1, mel: SAD, mv: 0.07, mw: 'sine' },
  ending: { bpm: 76, root: 50, prog: MAJ, pad: 0.062, arp: [0, 2, 1, 3, 2, 3, 1, 2], arpV: 0.05, bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], bv: 0.17, bell: 1, mel: THEME, mv: 0.09, mw: 'triangle' },
};
let cur = null, step = 0, nextT = 0, tm = null, want = null, bus = null, shift = 0;
export function music(name, sh = 0) {
  if (!A) { want = name; shift = sh; return; } if (cur === name && shift === sh) return; cur = name; shift = sh; step = 0; clearInterval(tm); if (bus) { const b = bus; b.gain.setTargetAtTime(0, A.currentTime, 0.25); setTimeout(() => b.disconnect(), 1500); } if (!name) return;
  bus = A.createGain(); bus.gain.value = 1; bus.connect(mg); nextT = A.currentTime + 0.12; tm = setInterval(tick, 60);
}
function tick() { if (!A || A.state !== 'running') return; if (nextT < A.currentTime - 0.3) nextT = A.currentTime + 0.05; const s = SONGS[cur]; if (!s) return; while (nextT < A.currentTime + 0.22) { play(s, step, nextT - A.currentTime); nextT += 60 / s.bpm / 4; step++; } }
function play(s, i, t) {
  const st = i % 16, bar = Math.floor(i / 16), ch = s.prog[bar % s.prog.length], R = s.root + shift, d = 60 / s.bpm / 4; if (vol.music <= 0) return;
  if (st === 0) for (const n of ch) { tone(N(R + n + 12), d * 17, s.pad, 'sawtooth', N(R + n + 12), t, bus, d * 4); tone(N(R + n + 12) * 1.004, d * 17, s.pad * 0.8, 'triangle', N(R + n + 12) * 1.004, t, bus, d * 4); }
  if (s.bass[st]) tone(N(R + ch[0] - (st % 8 === 6 ? 0 : 12)), d * (s.k ? 1.5 : 7), s.bv, s.k ? 'sawtooth' : 'sine', N(R + ch[0] - (st % 8 === 6 ? 0 : 12)), t, bus, 0.01);
  if (st % 2 === 0) { const n = ch[s.arp[(st / 2) % 8]] + (bar % 4 === 3 && st > 7 ? 12 : 0) + 24; tone(N(R + n), d * (s.k ? 1.8 : 5), s.arpV, 'triangle', N(R + n), t, bus); if (!s.k) tone(N(R + n), d * 4, s.arpV * 0.35, 'sine', N(R + n), t + d * 3, bus); }
  if (s.bell && st === 0 && bar % 4 === 0) for (const [m, v] of [[1, 0.09], [2, 0.04], [2.76, 0.022]]) tone(N(R + 12) * m, 3.2, v, 'sine', N(R + 12) * m, t, bus);
  if (s.lead && bar % 8 > (s.lead > 1 ? 1 : 3) && [0, 3, 6, 10, 12].includes(st)) { const n = ch[(st + bar) % 4] + 24; tone(N(R + n), d * 2.6, 0.05, 'square', N(R + n), t, bus); }
  if (s.mel && st % 2 === 0) { const B = s.mel[bar % s.mel.length], j = st / 2, n = B?.[j]; if (n != null) { let l = 1; while (j + l < 8 && B[j + l] == null) l++; const f = N(R + n + (R < 45 ? 24 : 12)), L = d * 2 * l * 1.08; tone(f, L, s.mv, s.mw || 'triangle', f, t, bus, 0.02); tone(f * 2.003, L * 0.8, s.mv * 0.28, 'sine', f * 2.003, t, bus, 0.02); if (l > 2) tone(f, L * 0.7, s.mv * 0.25, 'sine', f, t + d * 3, bus, 0.05); } }
  if (s.k?.[st]) { tone(135, 0.16, 0.42, 'sine', 40, t, bus); } if (s.s?.[st]) { hiss(0.13, 0.17, 1900, 0.7, 1300, 'bandpass', t, bus); tone(190, 0.08, 0.1, 'triangle', 120, t, bus); } if (s.h?.[st]) hiss(0.03, st % 4 === 2 ? 0.07 : 0.035, 9000, 1, 9000, 'highpass', t, bus);
}

// Som todo sintetizado: efeitos curtos e trilha gerada em tempo real, sem arquivos.
let A = null, mg, sg, noise, comp; const last = {};
export const vol = { music: 0.6, sfx: 0.8, buzz: true };
export function unlock() {
  if (A) { if (A.state === 'suspended') A.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { A = new C(); } catch { return; }
  comp = A.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(A.destination);
  mg = A.createGain(); sg = A.createGain(); mg.connect(comp); sg.connect(comp); setVol();
  noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (want) { const w = want; want = null; music(w); }
}
export function setVol() { if (!A) return; mg.gain.setTargetAtTime(vol.music * 0.42, A.currentTime, 0.1); sg.gain.setTargetAtTime(vol.sfx * 0.6, A.currentTime, 0.05); }
export const pauseAudio = p => { if (A) p ? A.suspend() : A.resume(); };
export function buzz(p) { if (vol.buzz) try { navigator.vibrate?.(p); } catch { /* sem vibração */ } }

function tone(f, l, v, type = 'sine', f2 = f, t0 = 0, out = sg, at = 0.004) { const t = A.currentTime + t0, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + l); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g); g.connect(out); o.start(t); o.stop(t + l + 0.02); }
function hiss(l, v, f, q = 1, f2 = f, type = 'bandpass', t0 = 0, out = sg, at = 0.003) { const t = A.currentTime + t0, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + l); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.4); s.stop(t + l + 0.02); }
const r = (a, b) => a + Math.random() * (b - a);
const FX = {
  tap: () => { tone(620, 0.05, 0.16, 'triangle', 880); }, back: () => tone(520, 0.07, 0.14, 'triangle', 330), deny: () => { tone(190, 0.12, 0.2, 'square', 140); tone(150, 0.16, 0.16, 'square', 110, 0.09); },
  buy: () => { tone(880, 0.09, 0.2, 'triangle'); tone(1320, 0.16, 0.2, 'triangle', 1320, 0.07); hiss(0.05, 0.12, 6000); }, equip: () => { hiss(0.09, 0.3, 2600, 3, 5200); tone(310, 0.12, 0.2, 'triangle', 480); },
  forge: () => { for (const t of [0, 0.16]) { hiss(0.12, 0.42, 3600, 6, 2400, 'bandpass', t); tone(1180, 0.3, 0.16, 'triangle', 1140, t); tone(1777, 0.22, 0.08, 'sine', 1700, t); } }, fuse: () => { tone(200, 0.7, 0.24, 'sawtooth', 900); hiss(0.7, 0.2, 700, 2, 6000); [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 0.17, 'triangle', f, 0.55 + i * 0.07)); },
  level: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.42, 0.18, 'triangle', f, i * 0.075)), claim: () => [784, 988, 1318].forEach((f, i) => tone(f, 0.24, 0.17, 'triangle', f, i * 0.06)), rank: () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => { tone(f, 1.1, 0.14, 'sawtooth', f, i * 0.1); tone(f * 2, 0.9, 0.08, 'triangle', f * 2, i * 0.1); }); hiss(1.3, 0.2, 400, 1, 7000); },
  swing: () => hiss(0.11, 0.24, r(1500, 1900), 1.6, 700), swing3: () => { hiss(0.18, 0.34, 2400, 1.4, 500); tone(220, 0.12, 0.1, 'triangle', 90); }, heavy: () => { hiss(0.22, 0.34, 800, 1.2, 260); tone(130, 0.2, 0.28, 'sine', 50); },
  hit: () => { hiss(0.06, 0.24, r(800, 1300), 1.2, 400); tone(r(170, 220), 0.07, 0.2, 'square', 80); }, crit: () => { hiss(0.12, 0.34, 3200, 2, 900); tone(330, 0.14, 0.24, 'square', 90); tone(1500, 0.1, 0.1, 'triangle', 2200); }, kill: () => { hiss(0.2, 0.26, 900, 1, 200); tone(240, 0.2, 0.16, 'triangle', 60); },
  hurt: () => { tone(160, 0.2, 0.42, 'sawtooth', 60); hiss(0.12, 0.3, 500, 1, 200); }, heal: () => { tone(660, 0.2, 0.12, 'sine', 990); tone(990, 0.24, 0.1, 'sine', 1320, 0.07); }, coin: () => { tone(1180, 0.06, 0.12, 'square'); tone(1570, 0.12, 0.12, 'square', 1570, 0.05); }, dodge: () => hiss(0.17, 0.32, 500, 0.8, 2600),
  perfect: () => { tone(1760, 0.5, 0.18, 'sine', 1740); tone(2637, 0.4, 0.09, 'sine', 2630, 0.03); hiss(0.4, 0.14, 5000, 1, 900); }, block: () => { tone(900, 0.12, 0.2, 'triangle', 700); hiss(0.05, 0.2, 4000, 3); }, spawn: () => tone(110, 0.3, 0.1, 'sawtooth', 240), clear: () => [392, 523, 659].forEach((f, i) => tone(f, 0.3, 0.15, 'triangle', f, i * 0.08)),
  roar: () => { tone(120, 0.95, 0.5, 'sawtooth', 42); tone(87, 0.95, 0.4, 'square', 36); hiss(0.9, 0.42, 420, 0.8, 130); }, boom: () => { tone(120, 0.26, 0.4, 'sine', 36); hiss(0.2, 0.3, 700, 0.7, 120); }, boombig: () => { tone(95, 0.55, 0.6, 'sine', 27); hiss(0.45, 0.44, 600, 0.6, 80); }, slashbig: () => { hiss(0.24, 0.44, 3400, 1.1, 480); tone(400, 0.15, 0.12, 'sawtooth', 90); }, laser: () => { tone(140, 1.7, 0.15, 'sawtooth', 108); tone(1420, 1.7, 0.035, 'square', 1190); hiss(1.7, 0.12, 2400, 1); },
  zap: () => { hiss(0.16, 0.3, 5200, 1, 1400); tone(1900, 0.12, 0.1, 'sawtooth', 200); }, blink: () => { tone(900, 0.18, 0.14, 'sine', 120); hiss(0.14, 0.16, 1600, 1, 5000); }, rise: () => { tone(82, 0.7, 0.26, 'sawtooth', 164); hiss(0.7, 0.14, 300, 1, 1600); }, sword: () => { hiss(0.07, 0.24, 4200, 3, 2600); tone(240, 0.1, 0.16, 'triangle', 90); }, down: () => { tone(300, 0.8, 0.3, 'sawtooth', 48); }, drop: () => [988, 1318, 1760, 2093].forEach((f, i) => tone(f, 0.36, 0.12, 'sine', f, i * 0.07)),
  bossdie: () => { tone(70, 1.7, 0.7, 'sine', 22); hiss(1.6, 0.5, 1300, 0.6, 60); tone(200, 1.4, 0.2, 'sawtooth', 30); }, ult: () => { tone(55, 1.3, 0.6, 'sawtooth', 110); hiss(1.1, 0.4, 200, 0.9, 5000); [220, 277, 330, 440].forEach(f => tone(f, 1.4, 0.09, 'sawtooth', f, 0.2)); }, awake: () => { tone(48, 2, 0.6, 'sawtooth', 96); hiss(1.8, 0.35, 160, 0.8, 3600); [196, 233, 294, 392, 466].forEach((f, i) => tone(f, 1.6, 0.1, 'triangle', f, 0.35 + i * 0.09)); }, fail: () => { tone(280, 0.5, 0.2, 'triangle', 110); tone(208, 0.6, 0.16, 'triangle', 80, 0.12); }, tick: () => tone(1250, 0.03, 0.09, 'square'), stamp: () => { tone(100, 0.26, 0.6, 'sine', 42); hiss(0.1, 0.42, 1100, 0.7, 260); },
  sk_giro: () => { hiss(0.34, 0.4, 900, 1, 3400); }, sk_estocada: () => { hiss(0.28, 0.42, 3600, 1, 500); tone(520, 0.2, 0.14, 'sawtooth', 110); }, sk_laminas: () => [0, 1, 2].forEach(i => hiss(0.09, 0.2, 3000 + i * 700, 2, 1500, 'bandpass', i * 0.04)), sk_nova: () => { hiss(0.6, 0.35, 7000, 1, 1200); [1568, 2093, 2637].forEach((f, i) => tone(f, 0.6, 0.07, 'sine', f, i * 0.03)); }, sk_solar: () => { tone(1568, 0.4, 0.09, 'sine', 392); tone(392, 0.8, 0.18, 'triangle', 196); tone(784, 0.7, 0.09, 'sine', 1176); hiss(0.45, 0.2, 3000, 1, 300); }, sk_chuva: () => { hiss(0.7, 0.24, 1200, 1, 5000); tone(1046, 0.6, 0.1, 'triangle', 1568); }, sk_passo: () => { tone(1200, 0.4, 0.16, 'sine', 90); hiss(0.3, 0.3, 4000, 1, 400); }, sk_buraco: () => { tone(220, 2, 0.34, 'sawtooth', 33); hiss(1.6, 0.2, 900, 1, 110); }, sk_frenesi: () => { tone(110, 0.6, 0.42, 'sawtooth', 330); hiss(0.4, 0.3, 700, 1, 3000); }
};
const GAP = { hit: 45, swing: 40, kill: 50, crit: 60, coin: 60, boom: 60, spawn: 120, sword: 50, laser: 900, heal: 160, tick: 30 };
export function sfx(n) { if (!A || A.state !== 'running' || vol.sfx <= 0 || !FX[n]) return; const t = performance.now(); if (t - (last[n] || 0) < (GAP[n] || 30)) return; last[n] = t; FX[n](); }

// ---------- música: sequenciador de 16 passos com harmonia menor ----------
const N = s => 440 * Math.pow(2, (s - 69) / 12);
const SONGS = {
  menu: { bpm: 72, root: 50, prog: [[0, 3, 7, 10], [-4, 0, 3, 8], [-2, 2, 5, 10], [-5, -1, 2, 7]], pad: 0.05, arp: [0, 2, 1, 3, 2, 1, 3, 2], arpV: 0.055, bass: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], bv: 0.14 },
  battle: { bpm: 126, root: 45, prog: [[0, 3, 7, 12], [0, 3, 7, 12], [-4, 0, 3, 8], [-2, 2, 5, 10]], pad: 0.026, arp: [0, 1, 2, 3, 2, 1, 2, 0], arpV: 0.034, bass: [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0], bv: 0.15, k: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], h: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0] },
  boss: { bpm: 148, root: 43, prog: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 12], [-2, 1, 5, 10], [-4, 0, 3, 8], [-4, 0, 3, 8], [-5, -1, 2, 7], [-5, -1, 2, 7]], pad: 0.034, arp: [3, 0, 2, 0, 3, 1, 2, 0], arpV: 0.04, bass: [1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1], bv: 0.18, k: [1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1], s: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1], h: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], lead: 1 }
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
  if (s.lead && bar % 8 > 3 && [0, 3, 6, 10, 12].includes(st)) { const n = ch[(st + bar) % 4] + 24; tone(N(R + n), d * 2.6, 0.05, 'square', N(R + n), t, bus); }
  if (s.k?.[st]) { tone(135, 0.16, 0.42, 'sine', 40, t, bus); } if (s.s?.[st]) { hiss(0.13, 0.17, 1900, 0.7, 1300, 'bandpass', t, bus); tone(190, 0.08, 0.1, 'triangle', 120, t, bus); } if (s.h?.[st]) hiss(0.03, st % 4 === 2 ? 0.07 : 0.035, 9000, 1, 9000, 'highpass', t, bus);
}

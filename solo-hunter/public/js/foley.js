// Oficina de som: cada efeito é construído no aparelho a partir do material de que ele é feito (aço, osso, vidro, garganta, fogo...). Sem arquivos.
// make(nome, variação) devolve as amostras prontas. Só matemática: também roda no Node, para os testes.
import { MOBS, BOSSES } from './data.js';
import { POWER } from './legion.js';
import { ruinSounds } from './foley-ruin.js';
import { lastSounds } from './foley-last.js';
import { neoSounds } from './foley-neo.js';
import { NEW } from './neo.js';

export const RATE = 32000;
const TAU = Math.PI * 2, { sin, cos, exp, min, max, floor, abs, pow, tanh } = Math;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// número fixo ou caminho [a, b, c]: passa pelos pontos em proporção (é assim que o ouvido mede altura)
const at = (f, u) => { if (typeof f === 'number') return f; const n = f.length - 1, x = min(0.99999, max(0, u)) * n, i = floor(x); return f[i] * pow(f[i + 1] / f[i], x - i); };

class Snd {
  constructor(seed) { this.d = new Float32Array(RATE * 0.5); this.n = 0; this.q = seed || 1; }
  r(a = 0, b = 1) { this.q = (this.q + 0x6D2B79F5) | 0; let t = Math.imul(this.q ^ this.q >>> 15, 1 | this.q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a); }
  room(t, l) { const i = max(0, floor(t * RATE)), n = floor(l * RATE), e = i + n; if (e > this.d.length) { const d = new Float32Array(e + RATE * 0.3); d.set(this.d); this.d = d; } this.n = max(this.n, e); return [i, n]; }
  // envelopes. padrão: batida que morre; arch: incha e some (pk: onde fica o pico); hold: segura
  env(o, l) {
    const a = o.at ?? 0.002;
    if (o.arch) { const k = o.pk ?? 0.45; return u => u < k ? pow(u / k, 1.7) : pow((1 - u) / (1 - k), 1.5); }
    if (o.hold) { const A = a / l, R = o.rel ?? 0.35; return u => min(1, u / A) * min(1, (1 - u) / R); }
    const A = a / l; return u => u < A ? u / A : exp(-5.6 * (u - A) / (1 - A)) * min(1, (1 - u) * 12);
  }
  // onda. w: sine, tri, saw, sq. vb: [ciclos por segundo, quanto]. fm: [razão, força] deixa a onda metálica ou de vidro
  osc(f, l, v, o = {}) {
    const [i0, n] = this.room(o.t || 0, l), d = this.d, E = this.env(o, l), w = o.w || 'sine', [vr, vd] = o.vb || [0, 0], [mr, mi] = o.fm || [0, 0]; let p = o.ph || 0, m = 0, F = 0, e = 0, de = 0;
    for (let i = 0; i < n; i++) {
      if (!(i & 15)) { const u = i / n; F = at(f, u) * (vd ? 1 + vd * sin(TAU * vr * i / RATE) : 1); const e2 = E(min(1, (i + 16) / n)); if (!i) e = E(0); de = (e2 - e) / 16; }
      const dp = F / RATE; p += dp; if (p > 1) p -= 1; let s;
      if (w === 'sine') { if (mi) { m += dp * mr; s = sin(TAU * p + mi * (o.fs ? 1 - i / n : 1) * sin(TAU * m)); } else s = sin(TAU * p); }
      else if (w === 'tri') s = 1 - 4 * abs(p - 0.5);
      else { const b = t => t < dp ? (t = t / dp, t + t - t * t - 1) : t > 1 - dp ? (t = (t - 1) / dp, t * t + t + t + 1) : 0; s = 2 * p - 1 - b(p); if (w === 'sq') { const q = (p + 0.5) % 1; s = (s - (2 * q - 1 - b(q))) * 0.8; } }
      d[i0 + i] += s * v * e; e += de;
    } return this;
  }
  // ar: ruído passando por um filtro que se move. ty: bp, lp, hp. am: [vezes por segundo, quanto] faz tremer
  air(f, l, v, o = {}) {
    const [i0, n] = this.room(o.t || 0, l), d = this.d, E = this.env(o, l), k = 1 / (o.q || 1), ty = o.ty || 'bp', [ar, ad] = o.am || [0, 0]; let a = 0, b = 0, g = 0, h = 0, e = 0, de = 0;
    for (let i = 0; i < n; i++) {
      if (!(i & 15)) { const u = i / n; g = Math.tan(Math.PI * min(15000, at(f, u)) / RATE); h = 1 / (1 + g * (g + k)); const m = x => E(x) * (ad ? 1 - ad * (0.5 + 0.5 * sin(TAU * ar * x * l)) : 1), e2 = m(min(1, (i + 16) / n)); if (!i) e = m(0); de = (e2 - e) / 16; }
      const x = this.r(-1, 1), c = x - b, y = h * (a + g * c), z = b + g * y; a = 2 * y - a; b = 2 * z - b;
      d[i0 + i] += (ty === 'bp' ? y * k * 1.6 : ty === 'lp' ? z : x - k * y - z) * v * e; e += de;
    } return this;
  }
  // corpo que vibra ao ser batido. M: lista [altura, força, duração] do material
  ring(f, l, v, M, o = {}) {
    const [i0] = this.room(o.t || 0, l), d = this.d, dt = o.dt ?? 0.012;
    for (const [m, g, k] of M) { const F = f * m * (1 + this.r(-dt, dt)); if (F > 14000) continue; const n = floor(l * k * RATE), w = TAU * F / RATE, c = 2 * cos(w), dk = exp(-6.2 / n), dk2 = dk * dk, A = v * g * this.r(0.8, 1.1), up = RATE * 0.0012; let y1 = 0, y2 = -sin(w) / dk; for (let i = 0; i < n; i++) { const y = c * dk * y1 - dk2 * y2; y2 = y1; y1 = y; d[i0 + i] += y * A * (i < up ? i / up : 1); } }
    if (o.hit) this.air([3800, 1500], 0.018, v * o.hit, { t: o.t, q: 0.7 }); return this;
  }
  // garganta: corda vocal áspera + boca (a, o, u, e, i). sz: tamanho do bicho. gr: rouquidão. br: sopro
  vox(f, l, v, o = {}) {
    const [i0, n] = this.room(o.t || 0, l), d = this.d, E = this.env(o, l), [m0, m1] = o.m || ['a', 'o'], sz = o.sz || 1, gr = o.gr ?? 0.3, br = o.br ?? 0.15, [vr, vd] = o.vb || [0, 0], A = MOUTH[m0], B = MOUTH[m1], st = A.map(() => [0, 0, 0, 0]); let p = 0, F = 0, J = 0, sub = 0, e = 0, lastN = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n; if (!(i & 31)) { J = J * 0.6 + this.r(-1, 1) * 0.4; F = at(f, u) * (1 + J * gr * 0.22 + (vd ? vd * sin(TAU * vr * i / RATE) : 0)); e = E(u); for (let j = 0; j < 3; j++) { const g = Math.tan(Math.PI * min(13000, (A[j] + (B[j] - A[j]) * u) / sz) / RATE), k = [0.16, 0.12, 0.14][j]; st[j][2] = g; st[j][3] = 1 / (1 + g * (g + k)); } }
      p += F / RATE; if (p > 1) { p -= 1; sub = 1 - sub; } const nz = this.r(-1, 1); lastN += (nz - lastN) * 0.6;
      let x = (1 - 2 * p) * (p < 0.12 ? p / 0.12 : 1) * (1 - gr * 0.65 * sub) * (1 - br) + lastN * br * 1.6, s = 0; x *= e;
      for (let j = 0; j < 3; j++) { const q = st[j], g = q[2], c = x - q[1], y = q[3] * (q[0] + g * c), z = q[1] + g * y; q[0] = 2 * y - q[0]; q[1] = 2 * z - q[1]; s += y * [0.34, 0.22, 0.13][j]; }
      d[i0 + i] += s * v;
    } return this;
  }
  // corda dedilhada
  string(f, l, v, o = {}) { const [i0, n] = this.room(o.t || 0, l), N = max(2, floor(RATE / f)), b = new Float32Array(N).map(() => this.r(-1, 1)), k = o.k ?? 0.5, dk = pow(0.001, 1 / (l * f)); let j = 0; for (let i = 0; i < n; i++) { const y = b[j], z = b[(j + 1) % N]; b[j] = (y * k + z * (1 - k)) * dk; this.d[i0 + i] += y * v * min(1, (n - i) / 200); j = (j + 1) % N; } return this; }
  // muitos pedacinhos: estilhaços, moedas, brasas
  bits(n, t, span, f) { for (let i = 0; i < n; i++) f(t + pow(this.r(), 1.5) * span, 1 - i / n * 0.6, i); return this; }
  echo(t, k, times = 3) { const D = floor(t * RATE), n = this.n; this.room(n / RATE, t * times); for (let i = D; i < this.n; i++) this.d[i] += this.d[i - D] * k; return this; }
  back() { this.d.subarray(0, this.n).reverse(); return this; }
  // Acabamento. Caixinha de celular não toca grave: o corpo dos golpes ganha harmônicos que ela consegue tocar.
  // Depois o volume é igualado pelo trecho mais forte, medido como o ouvido percebe, e os picos são aparados.
  done() {
    const n = this.n, d = this.d.slice(0, n); let hp = 0, x0 = 0, pk = 0; for (let i = 0; i < n; i++) { const x = d[i]; hp = 0.995 * (hp + x - x0); x0 = x; d[i] = hp; pk = max(pk, abs(hp)); } if (!pk) return d;
    let a = 0, b = 0, h1 = 0, h2 = 0; for (let i = 0; i < n; i++) { a += (d[i] - a) * 0.035; b += (a - b) * 0.035; const y = tanh(b / pk * 5) + 0.5 * abs(tanh(b / pk * 4)); h1 += (y - h1) * 0.05; h2 += (y - h1 - h2) * 0.35; d[i] += h2 * pk * 0.75; }
    const W = floor(RATE * 0.05), e = new Float32Array(n); let sum = 0, best = 0, l1 = 0, l2 = 0; for (let i = 0; i < n; i++) { l1 += (d[i] - l1) * 0.06; const q = d[i] - l1 * 0.88; l2 += (q - l2) * 0.06; const y = q - l2 * 0.6; e[i] = y * y; sum += e[i] - (i >= W ? e[i - W] : 0); best = max(best, sum); }
    const g = 0.15 / Math.sqrt(best / W + 1e-9); for (let i = 0; i < n; i++) { const x = d[i] * g; d[i] = (abs(x) > 0.6 ? Math.sign(x) * (0.6 + 0.38 * tanh((abs(x) - 0.6) / 0.38)) : x) * min(1, (n - i) / 260); } return d;
  }
}
const MOUTH = { a: [800, 1250, 2700], o: [470, 850, 2500], u: [330, 700, 2300], e: [480, 1850, 2600], i: [310, 2250, 3100], r: [560, 1050, 2100] };
const STEEL = [[1, 0.8, 1], [2.76, 1, 0.8], [5.4, 0.7, 0.6], [8.93, 0.45, 0.4], [13.3, 0.2, 0.25]], BELL = [[0.5, 0.6, 1], [1, 1, 0.9], [1.19, 0.6, 0.7], [1.5, 0.3, 0.6], [2, 0.7, 0.5], [2.74, 0.35, 0.35], [3.76, 0.25, 0.25], [5.4, 0.15, 0.18]],
  GLASS = [[1, 1, 1], [2.32, 0.6, 0.7], [4.25, 0.4, 0.5], [6.63, 0.3, 0.35], [9.38, 0.2, 0.2]], WOOD = [[1, 1, 1], [2.57, 0.45, 0.5], [4.9, 0.2, 0.3]], STONE = [[1, 1, 1], [1.47, 0.7, 0.7], [2.09, 0.6, 0.5], [2.56, 0.4, 0.4], [3.9, 0.3, 0.3]],
  BONE = [[1, 1, 1], [2.2, 0.7, 0.6], [3.6, 0.5, 0.4], [5.1, 0.3, 0.3]], COIN = [[1, 1, 1], [1.51, 0.8, 0.8], [2.41, 0.6, 0.6], [3.3, 0.4, 0.5]];
const chord = (s, L, l, v, o = {}) => { L.forEach((f, i) => s.osc(f, l, v, { ...o, t: (o.t || 0) + i * (o.st || 0) })); return s; };
const thud = (s, f, l, v, t = 0) => s.osc([f * 2.4, f, f * 0.7], l, v, { t }).air([900, 160], l * 0.5, v * 0.5, { t, ty: 'lp' });

// ---------- matérias: do que as coisas são feitas. big: pancada; p: altura ----------
const MAT = {
  fire(s, { t = 0, v = 1, big = 0, p = 1 }) { s.air([300 * p, 1500 * p, 420], big ? 0.75 : 0.4, v * 0.9, { t, q: 0.7, at: 0.03, am: [23, 0.4] }).air([140, 70], big ? 0.6 : 0.3, v * 0.7, { t, ty: 'lp', at: 0.02 }); s.bits(big ? 12 : 6, t + 0.05, big ? 0.6 : 0.3, (q, k) => s.air(s.r(2500, 6000), 0.012, v * 0.8 * k, { t: q, q: 2 })); if (big) thud(s, 58, 0.4, v * 0.8, t); },
  soul(s, { t = 0, v = 1, big = 0, p = 1 }) { s.vox([300 * p, 520 * p, 240 * p], big ? 0.9 : 0.5, v * 1.1, { t, m: ['u', 'a'], br: 0.65, gr: 0.05, vb: [6, 0.04], arch: 1, pk: 0.3 }).osc([880 * p, 1320 * p], big ? 0.8 : 0.45, v * 0.12, { t, vb: [7, 0.02], at: 0.05 }); if (big) thud(s, 60, 0.4, v * 0.55, t); },
  slime(s, { t = 0, v = 1, big = 0, p = 1 }) { s.bits(big ? 7 : 3, t, big ? 0.35 : 0.14, (q, k) => s.osc([s.r(160, 300) * p, s.r(420, 900) * p], 0.07, v * 0.5 * k, { t: q, at: 0.006 })).air([420 * p, 1100 * p, 300], big ? 0.34 : 0.18, v * 1.5, { t, q: 2.2, am: [31, 0.7] }).air([2600, 1100], big ? 0.16 : 0.08, v * 0.7, { t, q: 1 }); if (big) thud(s, 80, 0.25, v * 0.55, t); },
  water(s, { t = 0, v = 1, big = 0, p = 1 }) { s.air([500 * p, 2600 * p, 700], big ? 0.9 : 0.4, v, { t, q: 0.6, at: 0.03, am: [13, 0.25] }).bits(big ? 14 : 6, t + 0.05, big ? 0.7 : 0.3, (q, k) => s.osc([s.r(500, 1100) * p, s.r(1200, 2300) * p], 0.045, v * 0.22 * k, { t: q, at: 0.006 })); if (big) thud(s, 66, 0.45, v * 0.8, t); },
  sand(s, { t = 0, v = 1, big = 0, p = 1 }) { s.air([3200 * p, 1500, 900], big ? 0.7 : 0.35, v * 0.9, { t, q: 0.8, am: [47, 0.6] }).air([5200, 3000], big ? 0.5 : 0.24, v * 0.35, { t: t + 0.03, am: [70, 0.8] }); thud(s, 84, big ? 0.3 : 0.14, v * 0.8, t); },
  rock(s, { t = 0, v = 1, big = 0, p = 1 }) { s.ring((big ? 150 : 260) * p, big ? 0.28 : 0.13, v * 0.7, STONE, { t, hit: 1.7 }).air([2600, 700], big ? 0.22 : 0.09, v * 0.9, { t, q: 0.7 }).bits(big ? 14 : 5, t + 0.03, big ? 0.55 : 0.2, (q, k) => s.ring(s.r(240, 900) * p, 0.06, v * 0.4 * k, STONE, { t: q, hit: 0.5 })); thud(s, big ? 48 : 90, big ? 0.55 : 0.18, v, t); },
  bone(s, { t = 0, v = 1, big = 0, p = 1 }) { s.ring(620 * p, 0.09, v * 0.8, BONE, { t, hit: 0.8 }).bits(big ? 10 : 3, t + 0.03, big ? 0.4 : 0.13, (q, k) => s.ring(s.r(520, 1300) * p, 0.065, v * 0.6 * k, BONE, { t: q, hit: 0.3 })); if (big) thud(s, 76, 0.24, v * 0.8, t); },
  ice(s, { t = 0, v = 1, big = 0, p = 1 }) { s.air([7000, 3200], big ? 0.2 : 0.09, v * 0.8, { t, q: 0.8 }).ring(1900 * p, big ? 0.4 : 0.2, v * 0.3, GLASS, { t, hit: 1 }).bits(big ? 16 : 5, t + 0.02, big ? 0.6 : 0.2, (q, k) => s.ring(s.r(1700, 4600) * p, 0.1, v * 0.2 * k, GLASS, { t: q, hit: 0.9 })); if (big) thud(s, 62, 0.4, v * 0.8, t); },
  glass(s, { t = 0, v = 1, big = 0, p = 1 }) { s.ring(1250 * p, big ? 0.7 : 0.34, v * 0.4, GLASS, { t, hit: 0.8 }).ring(1680 * p, big ? 0.6 : 0.3, v * 0.3, GLASS, { t: t + 0.012 }).bits(big ? 20 : 6, t + 0.03, big ? 0.7 : 0.25, (q, k) => s.ring(s.r(2100, 6200) * p, s.r(0.08, 0.24), v * 0.17 * k, GLASS, { t: q })); if (big) thud(s, 70, 0.32, v * 0.7, t); },
  gold(s, { t = 0, v = 1, big = 0, p = 1 }) { s.bits(big ? 15 : 5, t, big ? 0.7 : 0.26, (q, k) => s.ring(s.r(2100, 4300) * p, s.r(0.1, 0.3), v * 0.32 * k, COIN, { t: q, hit: 0.3 })); if (big) { s.ring(420 * p, 0.8, v * 0.35, BELL, { t }); thud(s, 64, 0.4, v * 0.9, t); } },
  clock(s, { t = 0, v = 1, big = 0, p = 1 }) { for (let i = 0; i < (big ? 4 : 2); i++) s.ring((i % 2 ? 1500 : 2050) * p, 0.05, v * 0.6, WOOD, { t: t + i * 0.085, hit: 1 }); s.ring((big ? 390 : 780) * p, big ? 1.5 : 0.6, v * 0.35, BELL, { t: t + (big ? 0.03 : 0) }); if (big) thud(s, 60, 0.4, v * 0.6, t); },
  bolt(s, { t = 0, v = 1, big = 0, p = 1 }) { s.air([9000, 2400], big ? 0.09 : 0.06, v * 1.3, { t, q: 0.6 }).bits(big ? 12 : 6, t + 0.01, big ? 0.3 : 0.14, (q, k) => s.air(s.r(2200, 7000) * p, 0.018, v * k, { t: q, q: 1.4 })).osc([1900 * p, 130], 0.12, v * 0.24, { t, w: 'saw' }).air([420, 90, 60], big ? 1.1 : 0.45, v * 1.2, { t: t + 0.02, ty: 'lp', am: [17, 0.5] }); },
  blade(s, { t = 0, v = 1, big = 0, p = 1 }) { s.air([6500, 2600], 0.07, v * 0.7, { t, q: 0.9 }).ring((big ? 520 : 820) * p, big ? 0.9 : 0.4, v * 0.32, STEEL, { t, hit: 1.2 }).ring((big ? 640 : 1010) * p, big ? 0.7 : 0.3, v * 0.2, STEEL, { t: t + 0.008 }); thud(s, big ? 60 : 120, big ? 0.32 : 0.1, v * 0.7, t); },
  feather(s, { t = 0, v = 1, big = 0, p = 1 }) { for (let i = 0; i < (big ? 6 : 3); i++) s.air([700 * p, 2300 * p, 900], 0.09, v * 0.7 * (1 - i * 0.1), { t: t + i * 0.055, q: 0.9, arch: 1 }); if (big) thud(s, 82, 0.25, v * 0.6, t); },
  rose(s, { t = 0, v = 1, big = 0, p = 1 }) { chord(s, [587, 740, 880, 1175].map(f => f * p), big ? 0.9 : 0.5, v * 0.16, { t, st: 0.03, w: 'tri', at: 0.01 }); s.air([4200, 7500, 4000], big ? 0.5 : 0.26, v * 0.3, { t, arch: 1 }).string(294 * p, big ? 0.8 : 0.4, v * 0.35, { t }); if (big) thud(s, 70, 0.3, v * 0.6, t); },
  thorn(s, { t = 0, v = 1, big = 0, p = 1 }) { s.bits(big ? 9 : 4, t, big ? 0.32 : 0.14, (q, k) => s.ring(s.r(300, 700) * p, 0.05, v * 0.55 * k, WOOD, { t: q, hit: 1.2 })).air([900, 2600, 1300], big ? 0.4 : 0.2, v * 0.5, { t, q: 1.3, am: [38, 0.8] }); if (big) thud(s, 72, 0.3, v * 0.8, t); },
  void(s, { t = 0, v = 1, big = 0, p = 1 }) { s.osc([260 * p, 52 * p], big ? 0.9 : 0.42, v * 0.6, { t, fm: [1.41, 3], fs: 1 }).air([180, 2400, 90], big ? 0.7 : 0.34, v * 0.6, { t, q: 1.6, arch: 1, pk: 0.75 }).osc([55, 34], big ? 0.8 : 0.35, v * 0.7, { t }); },
  holy(s, { t = 0, v = 1, big = 0, p = 1 }) { for (const f of [523, 659, 784]) s.vox(f * p * s.r(0.997, 1.003), big ? 1.1 : 0.55, v * 0.4, { t, m: ['a', 'a'], gr: 0, br: 0.12, vb: [5.2, 0.008], arch: 1, pk: 0.2 }); s.ring(1046 * p, big ? 1.2 : 0.6, v * 0.18, BELL, { t }).air([5000, 9000], big ? 0.7 : 0.3, v * 0.16, { t, at: 0.05 }); if (big) thud(s, 56, 0.45, v * 0.7, t); },
  eye(s, { t = 0, v = 1, big = 0, p = 1 }) { s.osc([240 * p, 620 * p, 300 * p], big ? 0.8 : 0.4, v * 0.3, { t, w: 'saw', vb: [19, 0.06], arch: 1 }).osc([480 * p, 1240 * p, 610 * p], big ? 0.8 : 0.4, v * 0.14, { t, w: 'sq', arch: 1 }); MAT.slime(s, { t, v: v * 0.6, p: 0.8 }); if (big) thud(s, 60, 0.4, v * 0.6, t); },
  star(s, { t = 0, v = 1, big = 0, p = 1 }) { [1046, 1318, 1568, 2093, 2637].forEach((f, i) => s.osc(f * p, 0.3, v * 0.2, { t: t + i * 0.028, fm: [2, 0.8], fs: 1 })); s.air([3000, 8000], 0.24, v * 0.25, { t }); if (big) thud(s, 70, 0.35, v * 0.8, t); },
  // só de inimigo
  flesh(s, { t = 0, v = 1, big = 0, p = 1 }) { s.air([2400 * p, 600], 0.08, v * 1.7, { t, q: 0.8 }).osc([190 * p, 74 * p], 0.09, v * 0.9, { t, w: 'tri' }).air([700, 1400, 500], 0.09, v * 0.4, { t: t + 0.015, q: 2.5, am: [44, 0.8] }); if (big) { thud(s, 70, 0.3, v * 0.7, t); MAT.slime(s, { t: t + 0.05, v: v * 0.5, p: 0.8 }); } },
  metal(s, { t = 0, v = 1, big = 0, p = 1 }) { s.ring((big ? 260 : 390) * p, big ? 0.7 : 0.26, v * 0.45, STEEL, { t, hit: 1.4 }).ring(610 * p, big ? 0.5 : 0.18, v * 0.3, STONE, { t }); thud(s, 100, big ? 0.3 : 0.1, v * 0.8, t); if (big) s.bits(6, t + 0.08, 0.5, (q, k) => s.ring(s.r(420, 1200) * p, 0.2, v * 0.3 * k, STEEL, { t: q, hit: 0.8 })); },
  shell(s, { t = 0, v = 1, big = 0, p = 1 }) { s.ring(340 * p, 0.07, v * 0.8, BONE, { t, hit: 1.6 }).air([2600, 900], 0.06, v * 0.6, { t, q: 1.4 }).osc([210 * p, 90], 0.08, v * 0.6, { t }); if (big) { s.bits(8, t + 0.04, 0.35, (q, k) => s.ring(s.r(260, 800) * p, 0.05, v * 0.6 * k, BONE, { t: q, hit: 1 })); thud(s, 68, 0.35, v, t); } },
  wood(s, { t = 0, v = 1, big = 0, p = 1 }) { s.ring(230 * p, 0.14, v * 0.8, WOOD, { t, hit: 1.2 }); if (big) { s.bits(9, t + 0.03, 0.4, (q, k) => s.ring(s.r(240, 760) * p, 0.07, v * 0.6 * k, WOOD, { t: q, hit: 1 })); thud(s, 72, 0.3, v, t); } },
  paper(s, { t = 0, v = 1, big = 0, p = 1 }) { for (let i = 0; i < (big ? 5 : 2); i++) s.air([2400 * p, 5600 * p, 1700 * p], big ? 0.14 : 0.08, v * 0.9, { t: t + i * 0.07, q: 2.2, am: [57, 0.85], arch: 1, pk: 0.3 }); s.air([4200, 1300], 0.05, v, { t, q: 0.9 }).osc([230 * p, 120], 0.06, v * 0.4, { t }); if (big) thud(s, 78, 0.28, v * 0.8, t); }
};
export const MATTERS = Object.keys(MAT);

// ---------- criaturas ----------
// de que é feito o corpo (som de levar o golpe) e que garganta tem
const FAM = { golem: ['rock', 'golem'], serp: ['shell', 'serp'], beast: ['flesh', 'beast'], ghost: ['soul', 'ghost'], frog: ['slime', 'frog'], scorp: ['shell', 'insect'], bird: ['feather', 'bird'], dragon: ['shell', 'dragon'], skull: ['bone', 'skull'], bat: ['flesh', 'bat'], hero: ['void', 'void'], warden: ['metal', 'warden'], colossus: ['blade', 'colossus'], bearer: ['metal', 'man'], captain: ['metal', 'woman'], hunter: ['flesh', 'man'],
  chest: ['wood', 'chest'], auction: ['gold', 'laugh'], merchant: ['gold', 'laugh'], mask: ['wood', 'laugh'], lamp: ['glass', 'lamp'], porter: ['bone', 'orc'], glass: ['glass', 'crystal'], glassserp: ['glass', 'crystal'], crab: ['glass', 'crystal'], jelly: ['slime', 'jelly'], mirrorqueen: ['glass', 'woman'], self: ['blade', 'man'], clockmaker: ['clock', 'clock'], compass: ['metal', 'clock'], cog: ['metal', 'clock'], architect: ['metal', 'angel'], house: ['rock', 'house'], window: ['wood', 'house'], legion: ['soul', 'choir'], orphan: ['soul', 'choir'], mourner: ['soul', 'ghost'], headsman: ['metal', 'demon'], knight: ['metal', 'man'], oldking: ['metal', 'orc'] };
export function body(key) {
  const m = MOBS[key] || BOSSES[key]; if (!m) return ['flesh', 'man']; const q = m.spr;
  if (q.f === 'hum') return [q.helm || q.pads ? 'metal' : q.skullface ? 'bone' : q.ghost ? 'soul' : q.lava ? 'fire' : 'flesh', q.skullface ? 'skull' : q.wings || q.halo ? 'angel' : q.horns ? 'demon' : q.ears ? 'goblin' : q.tusk || q.fat || q.snout ? 'orc' : q.dress ? 'woman' : 'man'];
  if (q.crystal) return ['glass', 'crystal']; if (q.eyeball) return ['slime', 'eye']; if (q.wasp) return ['shell', 'wasp']; if (q.f === 'golem' && q.void) return ['void', 'golem']; if (q.croc) return ['shell', 'beast']; if (q.flower) return ['thorn', q.f === 'serp' ? 'house' : 'frog']; return FAM[q.f] || ['flesh', 'man'];
}
// l: duração; p: altura; sz: tamanho; big: chefe
const VOICE = {
  goblin: (s, l, p, sz) => { s.vox([360 * p, 560 * p, 300 * p], l * 0.55, 1, { m: ['e', 'a'], gr: 0.35, sz: sz * 0.85, at: 0.01, hold: 1 }).vox([480 * p, 330 * p], l * 0.45, 0.8, { t: l * 0.5, m: ['a', 'e'], gr: 0.5, sz: sz * 0.85 }); },
  orc: (s, l, p, sz) => s.vox([120 * p, 150 * p, 78 * p], l, 1, { m: ['o', 'a'], gr: 0.75, sz: sz * 1.25, at: 0.02, hold: 1 }).air([300, 700, 260], l * 0.9, 0.35, { q: 1.5, am: [29, 0.7], arch: 1 }),
  demon: (s, l, p, sz) => s.vox([95 * p, 135 * p, 62 * p], l, 1, { m: ['a', 'o'], gr: 0.9, sz: sz * 1.3, at: 0.02, hold: 1 }).vox([142 * p, 200 * p, 92 * p], l, 0.6, { m: ['r', 'a'], gr: 0.6, sz: sz * 1.1, hold: 1 }).air([400, 1700, 300], l, 0.35, { arch: 1, am: [21, 0.5] }),
  man: (s, l, p, sz) => s.vox([165 * p, 215 * p, 120 * p], l, 1, { m: ['a', 'o'], gr: 0.35, sz, at: 0.012, hold: 1, rel: 0.6 }),
  woman: (s, l, p, sz) => s.vox([300 * p, 420 * p, 250 * p], l, 1, { m: ['a', 'e'], gr: 0.2, sz: sz * 0.86, at: 0.012, hold: 1, rel: 0.6, vb: [6, 0.015] }),
  angel: (s, l, p, sz) => { for (const [k, v] of [[1, 1], [1.5, 0.7], [1.89, 0.5]]) s.vox([220 * k * p, 235 * k * p, 165 * k * p], l * 1.1, v * 0.8, { m: ['a', 'o'], gr: 0.12, sz, vb: [5, 0.012], arch: 1, pk: 0.25 }); s.ring(880 * p, l, 0.12, BELL); },
  skull: (s, l, p, sz) => { s.vox([130 * p, 170 * p, 90 * p], l, 0.8, { m: ['o', 'u'], gr: 0.5, br: 0.6, sz: sz * 1.1, hold: 1 }).bits(floor(8 + l * 10), 0, l, (t, k) => s.ring(s.r(500, 1100) * p, 0.06, 0.35 * k, BONE, { t, hit: 0.3 })); },
  ghost: (s, l, p, sz) => s.vox([330 * p, 720 * p, 280 * p], l * 1.2, 1, { m: ['u', 'i'], gr: 0.08, br: 0.45, sz: sz * 0.9, vb: [7, 0.035], arch: 1, pk: 0.4 }).vox([495 * p, 1050 * p, 420 * p], l * 1.2, 0.45, { m: ['u', 'a'], br: 0.6, gr: 0.05, arch: 1, vb: [6, 0.04] }),
  beast: (s, l, p, sz) => s.vox([105 * p, 175 * p, 82 * p], l, 1, { m: ['r', 'a'], gr: 0.95, br: 0.25, sz: sz * 1.05, at: 0.03, hold: 1 }).air([600, 1900, 500], l * 0.8, 0.4, { am: [33, 0.8], arch: 1 }),
  serp: (s, l, p) => s.air([5200, 7200, 3800], l, 0.9, { q: 0.9, at: 0.03, am: [26, 0.35], hold: 1 }).vox([75 * p, 105 * p, 55 * p], l, 0.8, { m: ['o', 'r'], gr: 0.9, br: 0.4, sz: 1.35, hold: 1 }),
  dragon: (s, l, p, sz) => s.vox([90 * p, 190 * p, 70 * p], l, 1, { m: ['r', 'a'], gr: 0.8, br: 0.3, sz: sz * 1.4, at: 0.04, hold: 1 }).vox([270 * p, 560 * p, 210 * p], l * 0.9, 0.4, { m: ['a', 'e'], gr: 0.6, sz: sz * 1.1, hold: 1 }).air([300, 2200, 400], l, 0.5, { am: [27, 0.5], arch: 1 }),
  frog: (s, l, p) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) s.osc([170 * p, 240 * p, 150 * p], l * 0.07, 0.7, { t: i * l * 0.52 + j * l * 0.055, w: 'saw', fm: [1, 0], at: 0.004 }).air(620 * p, l * 0.05, 0.5, { t: i * l * 0.52 + j * l * 0.055, q: 4 }); },
  insect: (s, l, p) => s.bits(floor(14 + l * 26), 0, l, (t, k) => s.ring(s.r(900, 2100) * p, 0.02, 0.6 * k, BONE, { t, hit: 1.4 })).air([2400 * p, 4200 * p, 2000 * p], l * 0.8, 0.5, { am: [54, 0.95], q: 2.4, arch: 1 }),
  wasp: (s, l, p) => s.osc([210 * p, 260 * p, 170 * p], l, 0.4, { w: 'saw', vb: [31, 0.05], hold: 1, at: 0.02 }).osc([318 * p, 390 * p, 250 * p], l, 0.22, { w: 'sq', vb: [27, 0.05], hold: 1, at: 0.02 }),
  bird: (s, l, p, sz) => s.vox([760 * p, 1250 * p, 640 * p], l * 0.7, 1, { m: ['e', 'a'], gr: 0.65, br: 0.3, sz: sz * 0.62, at: 0.01, hold: 1 }).air([2500, 4200, 2100], l * 0.65, 0.4, { am: [41, 0.8], arch: 1 }).vox([900 * p, 610 * p], l * 0.4, 0.6, { t: l * 0.62, m: ['a', 'e'], gr: 0.7, sz: sz * 0.62 }),
  bat: (s, l, p) => { for (let i = 0; i < 4; i++) s.osc([2600 * p, 4400 * p, 3000 * p], 0.045, 0.5, { t: i * l * 0.2, at: 0.006 }); s.air([900, 1600, 800], l * 0.7, 0.3, { am: [24, 0.9], arch: 1 }); },
  golem: (s, l, p) => { s.air([150 * p, 240 * p, 90], l, 1.2, { q: 1.6, am: [19, 0.7], hold: 1, at: 0.03 }).osc([64 * p, 46 * p], l, 0.6, { w: 'tri', hold: 1, vb: [13, 0.1] }).bits(floor(10 + l * 14), 0, l, (t, k) => s.ring(s.r(150, 520) * p, 0.07, 0.4 * k, STONE, { t, hit: 0.7 })); },
  crystal: (s, l, p) => { for (const [f, d] of [[620, 0], [831, 0.05], [1244, 0.1]]) s.osc([f * p, f * 1.03 * p, f * 0.8 * p], l, 0.22, { t: d, fm: [2.76, 1.6], vb: [9, 0.01], arch: 1, pk: 0.2 }); s.bits(floor(8 + l * 9), 0, l, (t, k) => s.ring(s.r(1900, 4200) * p, 0.16, 0.2 * k, GLASS, { t })).osc([98 * p, 70 * p], l, 0.4, { hold: 1 }); },
  eye: (s, l, p) => { s.osc([190 * p, 430 * p, 150 * p], l, 0.45, { w: 'saw', vb: [11, 0.09], arch: 1 }).osc([285 * p, 660 * p, 220 * p], l, 0.25, { vb: [13, 0.1], arch: 1 }); MAT.slime(s, { v: 0.8, p: 0.7 }); },
  void: (s, l, p) => { s.vox([110 * p, 85 * p, 160 * p], l, 1, { m: ['o', 'a'], gr: 0.3, br: 0.75, sz: 1.2, arch: 1, pk: 0.8 }).osc([330 * p, 70 * p], l, 0.4, { fm: [1.41, 4], fs: 1, arch: 1, pk: 0.85 }); },
  chest: (s, l, p) => { for (let i = 0; i < 9; i++) s.ring((190 + i * 26) * p, 0.05, 0.6, WOOD, { t: i * l * 0.045, hit: 0.8 }); s.vox([150 * p, 105 * p], l * 0.55, 1, { t: l * 0.38, m: ['a', 'o'], gr: 0.8, sz: 1.2 }); MAT.gold(s, { t: l * 0.4, v: 0.7 }); },
  laugh: (s, l, p, sz) => { for (let i = 0; i < 4; i++) s.vox([(230 - i * 16) * p, (180 - i * 14) * p], l * 0.2, 1 - i * 0.12, { t: i * l * 0.22, m: ['a', 'e'], gr: 0.4, br: 0.3, sz }); s.ring(2300 * p, 0.3, 0.12, COIN, { t: l * 0.86 }); },
  lamp: (s, l, p) => { s.ring(1450 * p, l, 0.3, GLASS, { hit: 0.6 }); MAT.fire(s, { v: 0.8, p: 1.4 }); },
  jelly: (s, l, p) => { for (let i = 0; i < 6; i++) s.osc([(420 + i * 90) * p, (760 + i * 120) * p, 380 * p], l * 0.4, 0.26, { t: i * l * 0.11, vb: [8, 0.03], arch: 1 }); s.ring(1320 * p, l, 0.12, GLASS); },
  clock: (s, l, p) => { for (let i = 0; i < floor(5 + l * 8); i++) s.ring((i % 2 ? 1350 : 1900) * p, 0.045, 0.6, WOOD, { t: i * l * 0.085, hit: 1.2 }); s.air([700, 1500, 500], l, 0.45, { q: 3, am: [16, 0.95], hold: 1 }).ring(330 * p, l * 1.3, 0.4, BELL, { t: l * 0.1 }); },
  house: (s, l, p) => { s.osc([88 * p, 72 * p, 118 * p, 60 * p], l, 0.5, { w: 'saw', hold: 1, vb: [4, 0.05], at: 0.05 }).air([240, 520, 190], l, 0.9, { q: 5, am: [12, 0.8], hold: 1 }).bits(floor(4 + l * 6), 0, l, (t, k) => s.ring(s.r(170, 420) * p, 0.09, 0.5 * k, WOOD, { t, hit: 1 })); },
  choir: (s, l, p, sz) => { for (let i = 0; i < 5; i++) s.vox([(300 + i * 47) * p, (360 + i * 60) * p, (210 + i * 30) * p], l * s.r(0.8, 1.1), 0.5, { t: i * 0.03, m: [i % 2 ? 'a' : 'o', 'u'], gr: 0.15, br: 0.3, sz: sz * 0.85, vb: [5 + i * 0.4, 0.02], arch: 1, pk: 0.3 }); },
  colossus: (s, l, p) => { VOICE.golem(s, l, p * 0.9); s.bits(floor(6 + l * 8), 0, l * 0.9, (t, k) => s.ring(s.r(360, 1200) * p, 0.4, 0.26 * k, STEEL, { t, hit: 1 })); },
  warden: (s, l, p, sz) => { s.ring(131 * p, l * 1.8, 0.6, BELL, { hit: 0.6 }); VOICE.void(s, l, p, sz); s.vox([82 * p, 110 * p, 62 * p], l, 0.9, { m: ['o', 'a'], gr: 0.6, sz: 1.4, hold: 1, at: 0.05 }); }
};
const sizeOf = key => { const m = MOBS[key] || BOSSES[key]; return m ? min(1.35, max(0.75, 0.62 + 0.4 * (m.s || 1))) : 1; };
function creature(s, key, how) {
  const [mat, fam] = body(key), V = VOICE[fam], h = hash(key), p0 = 0.86 + (h % 29) / 100, sz = sizeOf(key);
  if (how === 'v') { V(s, 0.32, p0 * (1.5 - sz * 0.4), sz * 0.85); return; } // comum: grito curto
  const f = POWER[key]?.f || mat, l = how === 'b' ? 1.25 : how === 'r' ? 0.95 : 1.5, p = p0 * (how === 'r' ? 1.16 : how === 'k' ? 0.84 : 0.94);
  V(s, l, p, sz); if (how === 'k') { s.air([1400, 60], 1.7, 0.7, { t: 0.1, q: 0.6 }).osc([90, 26], 1.6, 0.7, { t: 0.15 }); for (let i = 0; i < 3; i++) MAT[mat](s, { t: 0.2 + i * 0.32, v: 0.75 - i * 0.15, big: 1, p: 0.85 - i * 0.08 }); }
  else { s.osc([62, 38], l * 0.9, 0.35, { at: 0.03 }); MAT[f](s, { t: how === 'r' ? 0.05 : l * 0.42, v: 0.5, big: 1, p: 0.8 + (h % 37) / 90 }); }
}

// ---------- armas ----------
const SWING = {
  espada: (s, n) => s.air([700, 2500 + n * 260, 800], 0.17, 1, { q: 1.1, arch: 1, pk: 0.4 }).ring(760 + n * 60, 0.22, 0.05, STEEL, { t: 0.05 }),
  adaga: (s, n) => s.air([2600, 5400 + n * 400, 2300], 0.075, 1, { q: 1.3, arch: 1, pk: 0.35 }).air([3400, 6400, 3000], 0.05, 0.45, { t: 0.05, arch: 1 }).ring(1500 + n * 120, 0.12, 0.05, STEEL),
  katana: (s, n) => s.air([1700, 6200, 2400], 0.13, 0.9, { q: 1.8, arch: 1, pk: 0.28 }).ring(1180 + n * 90, 0.42, 0.11, STEEL, { t: 0.025, dt: 0.004 }),
  foice: (s, n) => s.air([240, 1250 + n * 120, 300], 0.36, 1, { q: 1.7, arch: 1, pk: 0.55 }).air([1800, 3600, 1500], 0.2, 0.3, { t: 0.12, arch: 1 }).ring(430 + n * 30, 0.4, 0.06, STEEL, { t: 0.16 }),
  lanca: (s, n) => s.air([600, 3400, 5200], 0.13, 1, { q: 1.4, arch: 1, pk: 0.75 }).ring(300 + n * 24, 0.09, 0.3, WOOD, { t: 0.09, hit: 0.8 }),
  marreta: (s, n) => s.air([130, 620 + n * 50, 150], 0.32, 1.2, { q: 0.9, arch: 1, pk: 0.62 }).osc([70, 110, 60], 0.3, 0.45, { arch: 1, pk: 0.6 }),
  manopla: (s, n) => { s.air([420, 1900 + n * 240, 500], 0.09, 1, { q: 1, arch: 1, pk: 0.5 }); thud(s, 120 + n * 14, 0.09, 0.5, 0.03); }
};
const FINISH = {
  espada: s => { SWING.espada(s, 5); s.air([1200, 4200, 700], 0.26, 0.9, { t: 0.03, arch: 1, pk: 0.3 }).ring(620, 0.7, 0.16, STEEL, { t: 0.07, hit: 0.6 }).osc([210, 70], 0.2, 0.3, { t: 0.05 }); },
  adaga: s => { for (let i = 0; i < 4; i++) s.air([2600, 6200, 2600], 0.06, 0.9, { t: i * 0.042, q: 1.4, arch: 1 }).ring(1500 + i * 170, 0.16, 0.08, STEEL, { t: i * 0.042 + 0.02 }); },
  katana: s => s.air([900, 7000, 1700], 0.2, 1, { q: 1.6, arch: 1, pk: 0.22 }).ring(980, 1.1, 0.2, STEEL, { t: 0.05, dt: 0.003, hit: 0.5 }).air([5000, 9000], 0.4, 0.14, { t: 0.05 }),
  foice: s => s.air([180, 1700, 240], 0.5, 1.1, { q: 1.6, arch: 1, pk: 0.5 }).ring(330, 0.9, 0.17, STEEL, { t: 0.2 }).vox([190, 120], 0.45, 0.3, { t: 0.14, m: ['u', 'o'], br: 0.7, gr: 0.2, arch: 1 }),
  lanca: s => s.air([500, 4400, 7000], 0.18, 1.1, { q: 1.2, arch: 1, pk: 0.8 }).ring(720, 0.5, 0.2, STEEL, { t: 0.14, hit: 1.4 }).osc([260, 80], 0.16, 0.5, { t: 0.13 }),
  marreta: s => { SWING.marreta(s, 4); s.ring(170, 0.5, 0.4, STEEL, { t: 0.1, hit: 1 }); thud(s, 46, 0.6, 1.2, 0.1); MAT.rock(s, { t: 0.11, v: 0.6, big: 1 }); },
  manopla: s => { for (let i = 0; i < 3; i++) { s.air([420, 2300 + i * 300, 500], 0.08, 0.8, { t: i * 0.05, q: 1, arch: 1 }); thud(s, 110 - i * 14, 0.14, 0.7 + i * 0.25, i * 0.05 + 0.03); } s.ring(240, 0.3, 0.2, STEEL, { t: 0.14, hit: 1.6 }); }
};
// o que a lâmina faz ao encontrar o corpo; o material do inimigo soa junto
const CONTACT = {
  espada: s => s.air([5200, 1500], 0.06, 1, { q: 0.8 }).ring(940, 0.12, 0.12, STEEL), adaga: s => s.air([7000, 3200], 0.035, 1, { q: 1 }).ring(1700, 0.08, 0.14, STEEL), katana: s => s.air([8200, 2000], 0.075, 1, { q: 0.7 }).ring(1250, 0.3, 0.14, STEEL, { dt: 0.003 }),
  foice: s => s.air([3200, 600], 0.13, 1, { q: 0.9 }).ring(520, 0.22, 0.12, STEEL).osc([150, 60], 0.12, 0.5), lanca: s => s.air([6000, 900], 0.05, 1).osc([320, 80], 0.09, 0.7, { w: 'tri' }).ring(260, 0.08, 0.3, WOOD), marreta: s => { thud(s, 58, 0.24, 1); s.ring(430, 0.14, 0.7, STONE, { hit: 2.4 }).air([3000, 600], 0.09, 1, { q: 0.7 }); }, manopla: s => { thud(s, 92, 0.12, 1); s.air([2600, 500], 0.05, 1, { q: 0.8 }).ring(540, 0.07, 0.3, STONE, { hit: 1.6 }); }
};

// ---------- habilidades: lançar (sk) e acertar (ki) ----------
const SK = {
  giro: s => { for (let i = 0; i < 3; i++) s.air([500, 2400 + i * 500, 600], 0.2, 0.9, { t: i * 0.11, q: 1.3, arch: 1 }); s.ring(700, 0.5, 0.1, STEEL, { t: 0.1 }); },
  estocada: s => { s.air([260, 5200], 0.16, 1, { q: 1.2, arch: 1, pk: 0.85 }).osc([900, 90], 0.3, 0.3, { t: 0.13, fm: [1.41, 3], fs: 1 }).ring(560, 0.4, 0.2, STEEL, { t: 0.14, hit: 1.2 }); thud(s, 70, 0.25, 0.7, 0.14); },
  laminas: s => { for (let i = 0; i < 6; i++) s.osc([(780 + i * 130) * 1.6, 780 + i * 130], 0.26, 0.16, { t: i * 0.045, fm: [2.76, 1.2], fs: 1 }).air([2600, 6500, 2800], 0.09, 0.55, { t: i * 0.045, arch: 1, q: 1.5 }); },
  nova: s => { s.air([600, 9000], 0.3, 0.7, { arch: 1, pk: 0.8, q: 0.8 }); MAT.ice(s, { t: 0.24, v: 1, big: 1, p: 0.85 }); chord(s, [1318, 1760, 2349], 1.2, 0.07, { t: 0.26, st: 0.04 }); },
  solar: s => { chord(s, [392, 494, 587, 784], 1.1, 0.16, { st: 0.07, w: 'tri', at: 0.06 }); s.air([800, 6000], 0.7, 0.3, { arch: 1, pk: 0.8 }).vox(392, 0.9, 0.35, { m: ['u', 'a'], gr: 0, arch: 1, pk: 0.8 }); },
  tempestade: s => { s.air([90, 260, 70], 1.6, 1.3, { ty: 'lp', am: [11, 0.6], at: 0.12 }).osc([44, 66, 40], 1.4, 0.5, { w: 'saw', at: 0.1 }); MAT.bolt(s, { t: 0.32, v: 0.8, big: 1 }); },
  chuva: s => { s.air([300, 5000, 9000], 0.9, 0.5, { arch: 1, pk: 0.7 }); chord(s, [523, 784, 1046, 1568], 0.9, 0.1, { st: 0.09, w: 'tri' }); for (let i = 0; i < 4; i++) s.ring(900 + i * 140, 0.5, 0.1, STEEL, { t: 0.15 + i * 0.12 }); },
  contra: s => { s.ring(1040, 0.9, 0.3, STEEL, { hit: 1, dt: 0.003 }).ring(1560, 0.6, 0.14, STEEL, { t: 0.02, dt: 0.003 }).air([500, 1500], 0.3, 0.3, { arch: 1 }).osc(130, 0.6, 0.3, { at: 0.08 }); },
  passo: s => { s.air([7000, 260], 0.32, 1, { q: 1.6, arch: 1, pk: 0.7 }).osc([1500, 60], 0.36, 0.4, { fm: [1.41, 4], fs: 1 }); for (let i = 0; i < 3; i++) s.air([2000, 7000, 1500], 0.07, 0.9, { t: 0.3 + i * 0.05, arch: 1, q: 1.8 }); },
  buraco: s => { s.osc([240, 34], 1.9, 0.7, { fm: [0.5, 5], arch: 1, pk: 0.3 }).air([2600, 90], 1.8, 0.8, { q: 2, arch: 1, pk: 0.35, am: [7, 0.4] }).osc([41, 30], 2, 0.8, { hold: 1, at: 0.2 }); },
  ecos: s => { for (let i = 0; i < 3; i++) s.vox([150 * (1 + i * 0.5), 240 * (1 + i * 0.5)], 0.5, 0.7 - i * 0.16, { t: i * 0.13, m: ['u', 'a'], br: 0.5, gr: 0.1, arch: 1 }); s.air([400, 2600], 0.6, 0.4, { arch: 1 }).osc([98, 147], 0.8, 0.4, { at: 0.05 }); s.echo(0.16, 0.42, 2); },
  frenesi: s => { s.vox([120, 260, 210], 0.8, 1.2, { m: ['o', 'a'], gr: 0.85, sz: 1.1, hold: 1, at: 0.05 }).osc([52, 104], 0.7, 0.5, { w: 'saw', at: 0.05 }); for (const t of [0, 0.22, 0.4]) thud(s, 62, 0.22, 1, t); MAT.fire(s, { t: 0.2, v: 0.5, big: 1 }); },
  dragao: s => { VOICE.dragon(s, 1.3, 0.9, 1.2); s.vox([400, 900, 300], 1.1, 0.5, { t: 0.1, m: ['u', 'a'], br: 0.6, gr: 0.1, arch: 1 }).osc([48, 90, 40], 1.2, 0.6, { at: 0.08 }).air([200, 3600, 300], 1.2, 0.5, { t: 0.15, arch: 1 }); },
  almas: s => { s.vox([700, 250], 0.4, 0.9, { m: ['i', 'u'], br: 0.6, gr: 0.05, arch: 1, pk: 0.2 }).vox([250, 700], 0.4, 0.9, { t: 0.22, m: ['u', 'i'], br: 0.6, gr: 0.05, arch: 1, pk: 0.8 }).air([6000, 700, 6000], 0.6, 0.5, { arch: 1 }); s.ring(1175, 0.7, 0.1, GLASS, { t: 0.3 }); },
  pacto: s => { chord(s, [98, 104, 147, 156], 1, 0.16, { w: 'saw', at: 0.05 }); s.ring(196, 1.4, 0.4, BELL, { hit: 0.5 }).vox([90, 74], 0.9, 1, { m: ['u', 'o'], br: 0.5, gr: 0.4, sz: 1.3, hold: 1 }); MAT.gold(s, { t: 0.5, v: 0.4 }); },
  mare: s => { s.air([180, 700, 2600, 500], 2.4, 1.2, { q: 0.6, arch: 1, pk: 0.55, am: [5, 0.25] }).osc([42, 66, 38], 2.1, 0.6, { arch: 1 }).bits(22, 0.5, 1.6, (t, k) => s.ring(s.r(1500, 4800), 0.22, 0.13 * k, GLASS, { t })); },
  tempo: s => { for (let i = 0; i < 7; i++) s.ring(i % 2 ? 1400 : 1950, 0.05, 0.7 - i * 0.07, WOOD, { t: i * (0.06 + i * 0.022), hit: 1.2 }); s.osc([700, 38], 1.1, 0.4, { w: 'saw' }).ring(147, 2.2, 0.6, BELL, { t: 0.62 }).air([5000, 90], 1, 0.5, { q: 1.5 }); },
  decreto: s => { for (const f of [73, 110, 147, 220]) s.vox(f, 1.6, 0.6, { m: ['o', 'a'], gr: 0.15, sz: 1.1, hold: 1, at: 0.12 }); s.ring(98, 2, 0.5, BELL); for (const t of [0, 0.34, 0.68]) thud(s, 50, 0.4, 1, t); s.air([300, 4000], 1.3, 0.3, { arch: 1, pk: 0.8 }); }
};
const KI = {
  solar: s => { MAT.holy(s, { v: 1, big: 1 }); MAT.fire(s, { v: 0.6, big: 1, p: 1.3 }); s.air([8000, 400], 0.5, 0.8); }, sword: s => { MAT.blade(s, { v: 1, p: 0.8 }); MAT.rock(s, { t: 0.01, v: 0.5 }); s.ring(1046, 0.6, 0.12, BELL); }, storm: s => MAT.bolt(s, { v: 1, big: 1 }), arc: s => MAT.bolt(s, { v: 1, p: 1.3 }),
  counter: s => { s.ring(780, 1, 0.3, STEEL, { hit: 1.5 }); for (let i = 0; i < 5; i++) s.air([1500, 6500, 1500], 0.08, 0.8, { t: 0.05 + i * 0.045, arch: 1, q: 1.6 }); thud(s, 50, 0.6, 1.1, 0.02); }, implode: s => { s.air([120, 5000], 0.22, 0.9, { arch: 1, pk: 0.95 }); thud(s, 40, 1.1, 1.5, 0.2); MAT.void(s, { t: 0.2, v: 1, big: 1 }); MAT.star(s, { t: 0.24, v: 0.6 }); },
  cut: s => { s.air([1400, 7600, 1000], 0.16, 1, { q: 1.8, arch: 1, pk: 0.25 }).ring(1320, 0.5, 0.12, STEEL, { dt: 0.003 }); MAT.void(s, { t: 0.02, v: 0.5 }); }, legion: s => { for (let i = 0; i < 3; i++) thud(s, 66 - i * 8, 0.3, 1, i * 0.07); MAT.soul(s, { v: 0.7, big: 1, p: 0.8 }); },
  charge: s => { MAT.metal(s, { v: 1, big: 1, p: 0.9 }); s.vox([170, 110], 0.3, 0.6, { m: ['a', 'o'], gr: 0.5 }); }, soulcut: s => { for (let i = 0; i < 3; i++) s.air([2200, 7000, 1800], 0.1, 0.9, { t: i * 0.05, arch: 1, q: 1.5 }); MAT.soul(s, { v: 0.7, p: 1.3 }); }, souls: s => { MAT.soul(s, { v: 1, big: 1 }); VOICE.choir(s, 1, 0.8, 1); },
  reaper: s => { s.air([200, 1500, 260], 0.6, 0.8, { arch: 1, q: 1.6 }).vox([70, 92, 60], 0.8, 1, { m: ['u', 'o'], br: 0.6, gr: 0.4, sz: 1.4, arch: 1 }); s.ring(294, 1, 0.2, BELL, { t: 0.1 }); }, reap: s => { s.air([400, 6500, 500], 0.36, 1.2, { arch: 1, pk: 0.35, q: 1.2 }).ring(410, 1.2, 0.3, STEEL, { t: 0.1, hit: 1 }); thud(s, 44, 0.7, 1.2, 0.1); MAT.gold(s, { t: 0.18, v: 0.8 }); },
  crash: s => MAT.glass(s, { v: 1, big: 1 }), clock: s => MAT.clock(s, { v: 1 }), shatter: s => { MAT.glass(s, { v: 1, big: 1, p: 0.8 }); MAT.ice(s, { t: 0.05, v: 0.8, big: 1, p: 1.2 }); thud(s, 40, 1, 1.4); s.ring(220, 2, 0.35, BELL); }, fall: s => s.osc([2400, 140], 0.6, 0.4, { vb: [9, 0.02], at: 0.05 }).air([7000, 500], 0.6, 0.9, { arch: 1, pk: 0.8 }),
  verdict: s => { thud(s, 34, 1.7, 1.8); MAT.rock(s, { v: 1, big: 1, p: 0.8 }); MAT.blade(s, { t: 0.02, v: 0.9, big: 1, p: 0.7 }); VOICE.choir(s, 1.6, 0.6, 1.3); s.ring(110, 2.4, 0.5, BELL, { t: 0.03 }); }, ult: s => { VOICE.choir(s, 1.4, 0.55, 1.3); s.vox([60, 110, 90], 1.3, 1.2, { m: ['o', 'a'], gr: 0.7, sz: 1.4, hold: 1, at: 0.08 }).air([200, 5000], 0.9, 0.5, { arch: 1, pk: 0.7 }); for (const t of [0, 0.18, 0.36, 0.54]) thud(s, 56, 0.35, 1, t); }
};

// ---------- sombra usando a habilidade: gesto do tipo + matéria dela ----------
const GEST = {
  slam: s => s.air([200, 900], 0.3, 0.7, { arch: 1, pk: 0.85 }), ring: s => s.osc([70, 140], 0.3, 0.5, { arch: 1, pk: 0.8 }).air([300, 2200], 0.3, 0.4, { arch: 1, pk: 0.9 }), rain: s => s.air([5500, 1200], 0.5, 0.5, { arch: 1, pk: 0.6 }), fan: s => { for (let i = 0; i < 5; i++) s.air([900, 3000, 1000], 0.09, 0.6, { t: i * 0.03, arch: 1 }); }, seek: s => { for (let i = 0; i < 6; i++) s.osc([420 + i * 70, 820 + i * 110], 0.1, 0.24, { t: i * 0.05, at: 0.01 }); }, dash: s => s.air([260, 3400, 500], 0.28, 1, { arch: 1, pk: 0.4 }),
  beam: s => s.osc([180, 760], 0.36, 0.4, { w: 'saw', arch: 1, pk: 0.9 }).osc([360, 1500], 0.36, 0.2, { arch: 1, pk: 0.9 }), cross: s => { for (const t of [0, 0.13]) s.air([700, 4600, 700], 0.15, 0.9, { t, q: 1.3, arch: 1 }); }, spikes: s => { for (let i = 0; i < 5; i++) thud(s, 90 + i * 9, 0.12, 0.6, i * 0.07); }, pool: s => s.air([160, 600, 240], 0.5, 0.8, { q: 1.6, am: [13, 0.7], arch: 1 }), hole: s => s.osc([200, 44], 0.7, 0.7, { fm: [0.5, 3] }).air([1800, 120], 0.6, 0.6, { q: 2 }),
  cuts: s => { for (let i = 0; i < 4; i++) s.air([1500, 6000, 1500], 0.07, 0.8, { t: i * 0.07, arch: 1, q: 1.6 }); }, guard: s => { s.ring(440, 0.6, 0.3, STEEL, { hit: 1 }); thud(s, 72, 0.25, 0.8); }, mend: s => chord(s, [440, 554, 659, 880], 0.7, 0.14, { st: 0.06, w: 'tri', at: 0.02 })
};

// ---------- chegadas ao portal ----------
const GATE = [
  s => { MAT.void(s, { v: 0.8 }); chord(s, [294, 440, 587], 0.8, 0.12, { t: 0.1, st: 0.06, at: 0.02 }); s.air([400, 3000, 700], 0.6, 0.4, { arch: 1 }); }, s => { s.air([6000, 300], 0.42, 0.8, { arch: 1, pk: 0.9 }); thud(s, 40, 0.9, 1.6, 0.42); MAT.rock(s, { t: 0.42, v: 1, big: 1 }); }, s => { for (let i = 0; i < 4; i++) MAT.bolt(s, { t: i * 0.13, v: 0.6 + i * 0.12, big: i === 3, p: 1.2 - i * 0.1 }); },
  s => { for (let i = 0; i < 5; i++) MAT.feather(s, { t: i * 0.12, v: 0.7 }); VOICE.bird(s, 0.4, 0.8, 1.1); s.vox([620, 480], 0.22, 0.7, { t: 0.62, m: ['a', 'e'], gr: 0.7, sz: 0.65 }); }, s => { [587, 740, 880, 1109, 1175].forEach((f, i) => s.string(f, 0.9, 0.4, { t: i * 0.11 })); s.air([3000, 7000, 3500], 1, 0.22, { arch: 1 }); MAT.rose(s, { t: 0.6, v: 0.8 }); },
  s => { chord(s, [73, 110, 147], 1.1, 0.24, { w: 'saw', at: 0.12, st: 0.05 }); s.air([120, 400], 0.7, 0.8, { arch: 1, pk: 0.9 }); MAT.metal(s, { t: 0.74, v: 1, big: 1, p: 0.6 }); MAT.fire(s, { t: 0.2, v: 0.5, big: 1 }); }, s => { s.air([200, 8000], 0.5, 1, { q: 2.2, am: [61, 0.8] }).osc([60, 240], 0.5, 0.5, { w: 'saw', arch: 1, pk: 0.8 }); s.ring(262, 1.8, 0.6, BELL, { t: 0.3 }); MAT.glass(s, { t: 0.32, v: 0.4 }); }
];

// ---------- menus, prêmios e o resto ----------
const pluck = (s, L, st, l = 0.5, v = 0.5) => { L.forEach((f, i) => s.string(f, l, v, { t: i * st }).osc(f * 2, l * 0.7, v * 0.16, { t: i * st })); return s; };
const brass = (s, L, l, v, t = 0) => { for (const f of L) s.osc(f, l, v, { t, w: 'saw', at: 0.03, hold: 1, rel: 0.5 }).osc(f * 1.004, l, v * 0.7, { t, w: 'sq', at: 0.04, hold: 1, rel: 0.5 }); return s; };
const UI = {
  tap: s => s.ring(980, 0.05, 0.6, WOOD, { hit: 0.4 }).osc([700, 900], 0.05, 0.2), back: s => s.ring(560, 0.06, 0.6, WOOD, { hit: 0.4 }).osc([620, 400], 0.06, 0.2), deny: s => { for (const t of [0, 0.1]) s.ring(180, 0.09, 0.8, WOOD, { t, hit: 0.5 }).osc([150, 120], 0.09, 0.4, { t, w: 'sq' }); }, tick: s => s.ring(2100, 0.025, 0.7, WOOD, { hit: 0.6 }), stamp: s => { thud(s, 52, 0.3, 1.2); s.ring(380, 0.1, 0.9, WOOD, { hit: 2.4 }); }, page: s => s.air([1800, 5200, 2600], 0.24, 0.8, { arch: 1, q: 0.8, am: [30, 0.4] }).osc(294, 0.4, 0.06, { t: 0.05 }),
  buy: s => MAT.gold(s, { v: 1 }), sell: s => { MAT.gold(s, { v: 1, p: 0.8 }); s.air([800, 300], 0.12, 0.6); }, coin: s => s.ring(2450, 0.3, 0.6, COIN, { hit: 0.3 }), eqw: s => s.air([1800, 6400], 0.2, 0.7, { arch: 1, pk: 0.8, q: 1.6 }).ring(1020, 0.8, 0.26, STEEL, { t: 0.13, dt: 0.003 }), eqa: s => { MAT.metal(s, { v: 0.9, p: 0.7 }); s.air([400, 1300, 500], 0.18, 0.5, { arch: 1 }).ring(330, 0.14, 0.4, STEEL, { t: 0.13, hit: 1 }); }, eqr: s => { chord(s, [659, 988, 1318], 0.7, 0.18, { st: 0.05, fm: [2, 0.7], fs: 1 }); s.ring(1976, 0.6, 0.12, BELL, { t: 0.1 }); }, equip: s => s.ring(420, 0.07, 0.6, WOOD, { hit: 1 }).ring(840, 0.2, 0.18, STEEL, { t: 0.05 }), look: s => { s.air([900, 3200, 1100], 0.26, 0.8, { arch: 1, am: [22, 0.4] }); chord(s, [880, 1318], 0.4, 0.1, { t: 0.12, st: 0.05 }); }, skill: s => { s.osc([330, 660], 0.3, 0.3, { fm: [1.5, 1.5], fs: 1 }); MAT.star(s, { t: 0.08, v: 0.7 }); }, potion: s => { for (let i = 0; i < 5; i++) s.osc([260 + i * 40, 560 + i * 70], 0.07, 0.5, { t: 0.08 + i * 0.075, at: 0.01 }); s.ring(1500, 0.3, 0.2, GLASS, { hit: 0.5 }); },
  forge: s => { for (const [t, v] of [[0, 0.7], [0.19, 1]]) { s.ring(690, 0.9 * v, 0.45 * v, STEEL, { t, hit: 2 }); thud(s, 90, 0.14, v, t); s.bits(6, t, 0.18, (q, k) => s.air(s.r(4000, 8000), 0.015, 0.7 * k, { t: q, q: 2 })); } }, fuse: s => { s.osc([110, 660], 0.62, 0.3, { w: 'saw', arch: 1, pk: 0.9 }).air([300, 7000], 0.62, 0.7, { arch: 1, pk: 0.92 }); MAT.blade(s, { t: 0.56, v: 0.8, big: 1 }); chord(s, [523, 659, 784, 1046, 1318], 1, 0.13, { t: 0.6, st: 0.05, w: 'tri' }); }, claim: s => pluck(s, [784, 988, 1318], 0.06), level: s => { pluck(s, [523, 659, 784, 1046, 1318], 0.07, 0.8); chord(s, [523, 784, 1046], 1, 0.08, { t: 0.3, at: 0.05 }); }, rank: s => { brass(s, [262, 330, 392], 0.24, 0.09); brass(s, [294, 370, 440], 0.24, 0.09, 0.24); brass(s, [392, 494, 587, 784], 1.2, 0.09, 0.48); s.ring(196, 1.8, 0.3, BELL, { t: 0.48 }); thud(s, 56, 0.5, 1, 0.48); s.air([4000, 9000], 1.1, 0.2, { t: 0.48 }); },
  boon: s => { chord(s, [440, 660, 880], 1, 0.13, { st: 0.09, fm: [2, 0.6], fs: 1, at: 0.02 }); s.vox(440, 0.9, 0.3, { m: ['u', 'a'], gr: 0, arch: 1 }); }, boonok: s => { s.osc([440, 1320], 0.24, 0.3, { arch: 1, pk: 0.8 }); s.ring(1320, 0.7, 0.26, BELL, { t: 0.16 }); }, ultup: s => { s.vox([110, 165], 0.5, 0.8, { m: ['o', 'a'], gr: 0.4, sz: 1.2, arch: 1, pk: 0.7 }); chord(s, [440, 659, 880], 0.7, 0.16, { t: 0.2, st: 0.05, w: 'tri' }); },
  hurt: s => { MAT.flesh(s, { v: 1, p: 0.8 }); s.vox([210, 130], 0.22, 0.9, { m: ['a', 'o'], gr: 0.4, at: 0.008 }); thud(s, 60, 0.2, 0.9); }, heal: s => { chord(s, [659, 880, 1109], 0.55, 0.16, { st: 0.07, w: 'tri', at: 0.02 }); s.air([3000, 7000], 0.4, 0.14, { arch: 1 }); }, dodge: s => s.air([500, 2600, 600], 0.2, 1, { arch: 1, pk: 0.4, q: 0.8 }).air([1200, 700], 0.07, 0.4, { t: 0.14, am: [60, 0.7] }), roll: s => { s.air([500, 1500, 400], 0.26, 0.9, { arch: 1, am: [19, 0.5] }); thud(s, 100, 0.1, 0.5, 0.1); }, perfect: s => { s.ring(1760, 1, 0.32, GLASS, { hit: 0.5, dt: 0.002 }).osc([220, 110], 0.6, 0.4, { at: 0.03 }).air([8000, 700], 0.5, 0.5, { q: 1.2 }); }, block: s => { s.ring(560, 0.5, 0.4, STEEL, { hit: 1.8 }); thud(s, 95, 0.14, 0.9); }, down: s => { s.vox([190, 150, 70], 0.8, 1, { m: ['a', 'u'], gr: 0.35, hold: 1, rel: 0.7 }); thud(s, 58, 0.4, 1.1, 0.42); MAT.metal(s, { t: 0.45, v: 0.5 }); }, revive: s => { s.air([200, 5000], 0.5, 0.5, { arch: 1, pk: 0.8 }); chord(s, [294, 440, 587, 880], 1, 0.15, { t: 0.18, st: 0.07, w: 'tri', at: 0.02 }); }, fenix: s => { MAT.fire(s, { v: 1, big: 1, p: 1.2 }); VOICE.bird(s, 0.9, 0.9, 1.2); chord(s, [440, 554, 659, 880], 1.2, 0.12, { t: 0.2, st: 0.06, w: 'tri' }); },
  crit: s => { s.air([9000, 1400], 0.1, 1.1, { q: 0.7 }).ring(1480, 0.4, 0.26, STEEL, { hit: 1.4, dt: 0.003 }).osc([240, 60], 0.14, 0.7, { w: 'tri' }); }, spawn: s => s.osc([70, 190], 0.32, 0.5, { fm: [1.41, 2], arch: 1, pk: 0.8 }).air([300, 1600], 0.3, 0.6, { arch: 1, pk: 0.8 }), clear: s => pluck(s, [392, 523, 659, 784], 0.075, 0.7), lowhp: s => { thud(s, 58, 0.18, 1).ring(210, 0.09, 0.4, WOOD); thud(s, 50, 0.2, 0.8, 0.17).ring(180, 0.09, 0.3, WOOD, { t: 0.17 }); },
  wportal: s => { brass(s, [294, 370, 440, 587], 1, 0.09, 0.1); s.air([5000, 200], 0.6, 0.5); s.ring(294, 1.6, 0.3, BELL, { t: 0.1 }); }, wcastle: s => { for (const [t, L] of [[0, [220, 277, 330]], [0.2, [220, 277, 330]], [0.4, [294, 370, 440]], [0.75, [330, 415, 494, 659]]]) brass(s, L, t > 0.7 ? 1.3 : 0.3, 0.09, t); for (const t of [0, 0.4, 0.75]) thud(s, 54, 0.4, 1, t); s.ring(165, 2, 0.4, BELL, { t: 0.75 }); }, wlord: s => { VOICE.choir(s, 1.8, 0.9, 1); brass(s, [147, 220, 294, 440], 1.7, 0.08, 0.15); s.ring(110, 2.6, 0.5, BELL); thud(s, 40, 1, 1.4); }, fail: s => { s.osc([440, 196], 0.9, 0.2, { w: 'saw', at: 0.02 }).osc([523, 233], 0.9, 0.16, { w: 'saw', t: 0.12, at: 0.02 }); s.ring(196, 1.8, 0.5, BELL, { t: 0.3 }).ring(98, 1.8, 0.3, BELL, { t: 0.3 }); },
  drop0: s => { s.ring(1318, 0.4, 0.4, COIN, { hit: 0.4 }); thud(s, 120, 0.08, 0.5); }, drop1: s => { pluck(s, [988, 1318, 1760], 0.06, 0.5); MAT.metal(s, { v: 0.3 }); }, drop2: s => { chord(s, [784, 988, 1318, 1760], 0.9, 0.16, { st: 0.06, fm: [2, 0.8], fs: 1 }); MAT.star(s, { t: 0.2, v: 0.6 }); }, drop3: s => { s.air([400, 6000], 0.3, 0.6, { arch: 1, pk: 0.9 }); MAT.holy(s, { t: 0.24, v: 0.8, big: 1 }); chord(s, [659, 988, 1318, 1976], 1.3, 0.12, { t: 0.26, st: 0.07, fm: [2, 0.7], fs: 1 }); },
  live: s => { for (const t of [0, 0.32]) { thud(s, 48, 0.24, 1.3, t); thud(s, 42, 0.26, 1, t + 0.14); } s.vox([80, 170, 70], 1.6, 1.2, { t: 0.55, m: ['o', 'a'], gr: 0.9, sz: 1.3, hold: 1, at: 0.1 }); VOICE.choir(s, 1.5, 0.7, 1.2); s.ring(311, 2, 0.3, BELL, { t: 0.6 }); MAT.slime(s, { t: 0.5, v: 0.6, big: 1, p: 0.7 }); }, lid: s => { MAT.slime(s, { v: 0.8, p: 0.6 }); s.osc([80, 40], 0.7, 0.7).osc([311, 220], 0.9, 0.1, { t: 0.1, w: 'saw', at: 0.05 }).osc([329, 233], 0.9, 0.1, { t: 0.1, w: 'saw', at: 0.05 }); }, eyes: s => MAT.eye(s, { v: 1 }), eyeboom: s => { MAT.eye(s, { v: 0.7, big: 1, p: 0.8 }); MAT.slime(s, { v: 0.9, big: 1, p: 0.7 }); },
  soulup: s => { s.vox([90, 160, 120], 0.9, 1, { m: ['u', 'o'], br: 0.45, gr: 0.4, sz: 1.3, hold: 1, at: 0.15 }).air([150, 1800], 0.8, 0.6, { arch: 1, pk: 0.8 }).osc([55, 110], 0.9, 0.4, { at: 0.2 }); }, team: s => { s.air([300, 1900, 400], 0.4, 0.7, { arch: 1 }).vox([130, 190], 0.4, 0.7, { m: ['u', 'a'], br: 0.5, gr: 0.3, sz: 1.2, arch: 1 }); s.ring(587, 0.5, 0.14, BELL, { t: 0.2 }); }, absorb: s => { s.air([5000, 400], 0.5, 0.7, { arch: 1, pk: 0.8, q: 1.6 }); chord(s, [880, 660, 440], 0.5, 0.14, { st: 0.09 }); }, summon: s => { MAT.void(s, { v: 0.7 }); s.vox([110, 180], 0.5, 0.8, { m: ['u', 'a'], br: 0.5, gr: 0.4, sz: 1.2, arch: 1 }); }, awake: s => { s.vox([48, 96, 70], 2, 1.3, { m: ['o', 'a'], gr: 0.8, sz: 1.5, hold: 1, at: 0.4 }).air([120, 4000], 1.5, 0.6, { arch: 1, pk: 0.8 }); VOICE.choir(s, 1.9, 0.7, 1.2); for (const t of [0, 0.4, 0.8]) thud(s, 44, 0.5, 1.2, t); },
  blink: s => { s.air([600, 7000], 0.12, 0.8, { arch: 1, pk: 0.9, q: 1.5 }).osc([1400, 90], 0.24, 0.5, { t: 0.09, fm: [1.41, 3], fs: 1 }); }, mark: s => { brass(s, [196, 294, 392, 587], 1.2, 0.09); s.ring(147, 2, 0.5, BELL, { hit: 1 }); thud(s, 44, 0.9, 1.5); s.air([500, 8000], 0.9, 0.4); }, boo: s => VOICE.chest(s, 0.7, 1.1), chant: s => { for (const f of [392, 466, 587]) s.vox(f, 0.8, 0.5, { m: ['u', 'a'], gr: 0, br: 0.25, arch: 1, vb: [5, 0.012] }); }, bell: s => s.ring(165, 3.2, 0.9, BELL, { hit: 0.5 }), tear: s => { s.air([250, 7000], 1.5, 1.2, { q: 1.8, am: [57, 0.7], arch: 1, pk: 0.8 }).osc([40, 130], 1.8, 0.6, { w: 'saw', arch: 1 }); chord(s, [147, 175, 220, 294], 1.8, 0.12, { t: 0.4, st: 0.1, at: 0.1 }); },
  // golpes dos chefes que não dependem do lugar
  lance: s => { s.air([9000, 700], 0.24, 1, { q: 1.6 }).ring(620, 0.5, 0.24, STEEL, { t: 0.05, hit: 1.2 }).osc([900, 90], 0.22, 0.3, { w: 'saw' }); }, volley: s => { for (let i = 0; i < 6; i++) s.air([4600, 1400], 0.07, 0.8, { t: i * 0.032, q: 1.6 }).ring(s.r(260, 420), 0.05, 0.6, WOOD, { t: 0.04 + i * 0.035, hit: 1.2 }); }, erase: s => { s.osc([2400, 50], 0.6, 0.5, { fm: [0.5, 3], fs: 1 }).air([9000, 120], 0.8, 1, { q: 0.6 }); thud(s, 36, 1, 1.5, 0.05); }, laser: s => s.osc([118, 104], 1.7, 0.4, { w: 'saw', vb: [31, 0.02], hold: 1, at: 0.05 }).osc([709, 626], 1.7, 0.18, { fm: [0.5, 4], hold: 1, at: 0.05 }).air([2600, 1700], 1.7, 0.35, { am: [43, 0.6], hold: 1 }), slashbig: s => { s.air([600, 5200, 420], 0.32, 1.2, { arch: 1, pk: 0.32, q: 1 }).ring(470, 0.6, 0.18, STEEL, { t: 0.08 }); thud(s, 74, 0.24, 0.7, 0.08); }, wave: s => { s.air([200, 1600, 300], 0.8, 0.9, { arch: 1, pk: 0.3 }); thud(s, 42, 0.8, 1.3); }, pull: s => s.air([3000, 130], 0.9, 0.8, { arch: 1, pk: 0.7, q: 2 }).osc([160, 45], 0.9, 0.6, { arch: 1 }), sword: s => { MAT.blade(s, { v: 1 }); s.ring(280, 0.1, 0.4, STONE, { t: 0.02, hit: 1 }); }
};
UI.ult = KI.ult; delete KI.ult;
// tiros e golpes de inimigo
const FOE = {
  arrow: s => { s.string(150, 0.14, 0.7).air([3800, 1500], 0.14, 0.7, { t: 0.02, arch: 1, q: 1.6 }); }, claw: s => { for (let i = 0; i < 3; i++) s.air([2200 + i * 500, 900], 0.06, 0.8, { t: i * 0.018, q: 1.6 }); }, blade: s => s.air([700, 3000, 800], 0.15, 1, { arch: 1, q: 1.2 }).ring(880, 0.16, 0.08, STEEL, { t: 0.05 }), heavy: s => { s.air([160, 700, 170], 0.3, 1, { arch: 1, pk: 0.6 }); thud(s, 60, 0.25, 0.7, 0.16); }, rush: s => { for (let i = 0; i < 4; i++) thud(s, 110, 0.07, 0.7, i * 0.07); s.air([300, 1200, 400], 0.3, 0.5, { arch: 1 }); }, dive: s => s.air([1200, 3600, 700], 0.3, 1, { arch: 1, q: 1.4 }), hop: s => { s.osc([260, 720], 0.13, 0.5, { at: 0.01, w: 'tri' }); MAT.slime(s, { t: 0.05, v: 0.7 }); }, cast: s => s.osc([300, 620, 420], 0.34, 0.4, { fm: [1.5, 2], arch: 1 }).air([800, 2600], 0.3, 0.3, { arch: 1 }), bite: s => { s.ring(420, 0.05, 0.8, BONE, { hit: 1.4 }); s.air([1600, 500], 0.06, 0.8); }
};
// o lugar: que matéria o chão, os tiros e as explosões dos chefes têm
export const LAND = ['rock', 'slime', 'sand', 'soul', 'ice', 'holy', 'fire', 'thorn', 'void', 'blade', 'gold', 'glass', 'clock', 'blade', 'soul'];
export const HOTM = { fogo: 'fire', luz: 'holy', raio: 'bolt', vazio: 'void', petala: 'rose', gelo: 'ice' };

// ---------- ambiente de cada lugar: um laço de 8 s, bem baixo ----------
const AIR = [
  s => { s.air([240, 330, 220, 240], 8, 0.5, { ty: 'lp', hold: 1, at: 0.5, rel: 0.06 }); for (let i = 0; i < 9; i++) s.osc([s.r(900, 1500), s.r(1600, 2300)], 0.07, s.r(0.2, 0.45), { t: s.r(0.3, 7.5), at: 0.004 }); }, s => { s.air([500, 700, 480], 8, 0.16, { hold: 1, at: 0.5, rel: 0.06 }); for (let i = 0; i < 5; i++) { const t = s.r(0.3, 6.8), p = s.r(0.7, 1.1); for (let j = 0; j < 6; j++) s.air(560 * p, 0.03, 0.5, { t: t + j * 0.04, q: 5 }); } for (let i = 0; i < 26; i++) s.osc(4100, 0.03, 0.09, { t: floor(i / 2) * 0.58 + (i % 2) * 0.05, at: 0.006 }); }, s => s.air([420, 900, 380, 1100, 420], 8, 0.7, { q: 1.7, hold: 1, at: 0.5, rel: 0.06 }).air([3600, 5000, 3600], 8, 0.09, { am: [0.6, 0.8], hold: 1, at: 0.5, rel: 0.06 }),
  s => { s.air([330, 620, 300, 540, 330], 8, 0.6, { q: 3, hold: 1, at: 0.5, rel: 0.06 }); for (const t of [1.2, 5.1]) s.vox([360, 440, 340], 1.6, 0.28, { t, m: ['u', 'o'], br: 0.7, gr: 0, arch: 1, vb: [5, 0.03] }); }, s => { s.air([900, 2100, 800, 1700, 900], 8, 0.5, { q: 2.4, hold: 1, at: 0.5, rel: 0.06 }); for (let i = 0; i < 6; i++) s.ring(s.r(2300, 4200), 0.6, 0.09, GLASS, { t: s.r(0.3, 7) }); }, s => { for (const [f, v] of [[147, 0.3], [220, 0.2], [294, 0.14]]) s.vox(f, 7.9, v, { m: ['u', 'o'], gr: 0, br: 0.3, hold: 1, at: 1, rel: 0.12, vb: [4, 0.006] }); s.ring(587, 3, 0.09, BELL, { t: 2.6 }); },
  s => { s.air([120, 180, 120], 8, 1, { ty: 'lp', hold: 1, at: 0.5, rel: 0.06, am: [0.7, 0.4] }); for (let i = 0; i < 60; i++) s.air(s.r(1800, 6000), 0.014, s.r(0.2, 0.7), { t: s.r(0.1, 7.8), q: 2 }); }, s => { s.air([1500, 2600, 1400], 8, 0.14, { hold: 1, at: 0.5, rel: 0.06, am: [0.4, 0.6] }); for (let i = 0; i < 7; i++) { const t = s.r(0.3, 7), p = s.r(0.8, 1.2); for (let j = 0; j < 3; j++) s.osc([2500 * p, 3300 * p, 2700 * p], 0.09, 0.09, { t: t + j * 0.13, arch: 1 }); } }, s => s.osc([55, 56, 55], 8, 0.5, { hold: 1, at: 1, rel: 0.12, vb: [0.3, 0.02] }).osc([82.6, 82.2, 82.6], 8, 0.3, { hold: 1, at: 1, rel: 0.12 }).air([5200, 7800, 5200], 8, 0.05, { hold: 1, at: 1, rel: 0.12, am: [0.25, 0.8] }),
  s => { s.air([260, 520, 240, 460, 260], 8, 0.7, { q: 2, hold: 1, at: 0.5, rel: 0.06 }); for (let i = 0; i < 5; i++) s.ring(s.r(380, 900), 0.7, 0.09, STEEL, { t: s.r(0.4, 7) }); }, s => { s.air([400, 600, 400], 8, 0.22, { hold: 1, at: 0.5, rel: 0.06, am: [2.1, 0.5] }); for (let i = 0; i < 8; i++) s.ring(s.r(2200, 3800), 0.24, 0.1, COIN, { t: s.r(0.3, 7.6) }); for (let i = 0; i < 6; i++) s.vox([s.r(120, 210), s.r(110, 190)], 0.3, 0.2, { t: s.r(0.3, 7.4), m: ['a', 'e'], br: 0.6, gr: 0.2, arch: 1 }); }, s => { s.air([300, 1100, 280, 900, 300], 8, 0.7, { q: 0.8, hold: 1, at: 0.5, rel: 0.06 }); for (let i = 0; i < 9; i++) s.ring(s.r(1700, 3600), 0.9, 0.07, GLASS, { t: s.r(0.2, 7) }); },
  s => { for (let i = 0; i < 16; i++) s.ring(i % 2 ? 1300 : 1750, 0.04, 0.22, WOOD, { t: i * 0.5 + 0.02, hit: 0.7 }); s.osc([98, 97, 98], 8, 0.16, { hold: 1, at: 0.6, rel: 0.1 }).air([260, 380, 260], 8, 0.4, { q: 3, hold: 1, at: 0.5, rel: 0.06 }); }, s => { s.osc([49, 48, 49], 8, 0.5, { hold: 1, at: 1, rel: 0.12, w: 'tri' }).air([190, 420, 180], 8, 0.5, { q: 3, hold: 1, at: 0.6, rel: 0.1 }); for (const t of [0.8, 1.05, 4.8, 5.05]) thud(s, 46, 0.3, 0.6, t); }, s => { for (const [f, v] of [[110, 0.3], [165, 0.2], [247, 0.12]]) s.osc([f, f * 1.004, f], 8, v, { hold: 1, at: 1.2, rel: 0.15, vb: [0.4, 0.004] }); s.air([700, 1800, 700], 8, 0.14, { q: 3, hold: 1, at: 0.8, rel: 0.1 }).ring(494, 3, 0.09, BELL, { t: 3 }); }
];

// ---------- nomes ----------
// w:classe:golpe (1, 2, 3, f)  i:classe  m:matéria  d:matéria (morte)  sk:habilidade  ki:impacto  sh:sombra  si:matéria[:1]  v|b|r|k:criatura (grito, chegada, fúria, queda)  gt:entrada  foe:golpe  el:matéria  amb:lugar
function build(s, name) {
  const [a, b, c] = name.split(':');
  switch (a) {
    case 'w': { if (!SWING[b]) return 0; c === 'f' ? FINISH[b](s) : SWING[b](s, +c); return 1; }
    case 'i': return CONTACT[b] ? (CONTACT[b](s), 1) : 0;
    case 'm': case 'el': return MAT[b] ? (MAT[b](s, { v: 1, p: s.r(0.93, 1.08) }), 1) : 0;
    case 'd': return MAT[b] ? (MAT[b](s, { v: 1, big: 1, p: s.r(1, 1.2) }), 1) : 0;
    case 'si': return MAT[b] ? (MAT[b](s, { v: 1, big: +c || 0, p: s.r(0.88, 1.04) }), 1) : 0;
    case 'sk': return SK[b] ? (SK[b](s), 1) : 0; case 'ki': return KI[b] ? (KI[b](s), 1) : 0; case 'q': return QS[b] ? (QS[b](s), 1) : 0; case 'foe': return FOE[b] ? (FOE[b](s), 1) : 0;
    case 'sh': { const z = POWER[b]; if (!z) return 0; const h = hash(b); GEST[z.k](s); MAT[z.f](s, { t: ['slam', 'ring', 'beam'].includes(z.k) ? 0.2 : 0.06, v: 0.8, p: 0.78 + (h % 41) / 90 }); VOICE[body(b)[1]](s, 0.34, 0.9 + (h % 17) / 100, 1.1); return 1; }
    case 'v': case 'b': case 'r': case 'k': if (!MOBS[b] && !BOSSES[b]) return 0; creature(s, b, a); return 1.4;
    case 'gt': return GATE[+b] ? (GATE[+b](s), 1) : 0; case 'amb': return AIR[+b] ? (AIR[+b](s), 1) : 0;
    default: return UI[a] ? (UI[a](s), 1) : 0;
  }
}
const X6 = ruinSounds({ MAT, VOICE, STEEL, BELL, GLASS, WOOD, STONE, BONE, COIN, chord, thud, pluck, brass });
Object.assign(VOICE, X6.voices); Object.assign(FAM, X6.fam); Object.assign(SK, X6.sk); Object.assign(KI, X6.ki); Object.assign(UI, X6.ui); GATE[7] = X6.gate; AIR.splice(14, 0, ...X6.air); LAND.splice(14, 0, ...X6.land);
const X7 = lastSounds({ MAT, VOICE, STEEL, BELL, GLASS, WOOD, STONE, BONE, COIN, chord, thud, pluck, brass }), QS = X7.q;
Object.assign(VOICE, X7.voices); Object.assign(FAM, X7.fam); Object.assign(SK, X7.sk); AIR.splice(22, 0, ...X7.air); LAND.splice(22, 0, ...X7.land);
const X8 = neoSounds({ MAT, VOICE, STEEL, BELL, GLASS, WOOD, STONE, BONE, COIN, chord, thud, pluck, brass });
Object.assign(VOICE, X8.voices); Object.assign(FAM, X8.fam); Object.assign(UI, X8.ui); AIR.splice(28, 0, ...X8.air); LAND.splice(28, 0, ...X8.land);
// quantas versões cada família tem: o que toca o tempo todo nunca soa igual duas vezes
export const takes = n => /^(w|i|m):/.test(n) ? 3 : /^(d|si|el|foe):/.test(n) || n === 'crit' || n === 'hurt' || n === 'dodge' ? 2 : 1;
export function make(name, take = 0) { const s = new Snd(hash(name) + take * 7919), k = build(s, name); return k ? s.done() : null; }
export const NAMES = () => [...Object.keys(UI), ...Object.keys(SWING).flatMap(c => [1, 2, 3, 'f'].map(n => `w:${c}:${n}`).concat('i:' + c)), ...MATTERS.flatMap(m => ['m:' + m, 'd:' + m, 'si:' + m, `si:${m}:1`]), ...Object.keys(SK).map(k => 'sk:' + k), ...Object.keys(KI).map(k => 'ki:' + k), ...Object.keys(QS).map(k => 'q:' + k), ...Object.keys(FOE).map(k => 'foe:' + k), ...Object.keys(POWER).map(k => 'sh:' + k), ...[...Object.keys(BOSSES), ...NEW.BOSSES].flatMap(k => ['b:' + k, 'r:' + k, 'k:' + k]), ...[...Object.keys(MOBS), ...NEW.MOBS].map(k => 'v:' + k), ...GATE.map((_, i) => 'gt:' + i), ...AIR.map((_, i) => 'amb:' + i)];

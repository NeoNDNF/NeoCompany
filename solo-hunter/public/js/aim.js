// A mira das habilidades: onde cai, para que lado vai e em quem. Conta o dano que entra de verdade
// (vida que sobra não vale), quem morre com o golpe e o quanto cada inimigo ameaça.
import { SKILLS, skillMul } from './data.js';
import { W, H, PR, inZone } from './engine.js';

const { hypot: hyp, atan2, cos, sin, min, max, PI } = Math;
export const live = r => r.en.filter(e => !e.dead && !e.shut && !(e.born > 0) && !(e.hp <= 0));
const LOOM = { cura: 1.7, bomb: 1.35, cast: 1.3, shoot: 1.25, slam: 1.15 };
export const threat = (e, p) => (e.boss ? 2.4 : e.elite ? 1.7 : 1) * (e.boss ? 1 : LOOM[e.ai || e.m?.ai] || 1) + (!e.boss && e.st === 1 ? 0.2 : 0) + (p && hyp(e.x - p.x, e.y - p.y) < 110 ? 0.15 : 0);
// O quanto vale acertar este inimigo com este dano. pend: dano que já está a caminho dele.
export function worth(e, dm, p, pend = 0) {
  const hp = e.hp - pend; if (hp <= 0) return 0; const real = dm * (e.m?.armor && !(e.fz > 0) ? 1 - e.m.armor : 1);
  return threat(e, p) * (min(1, hp / real) + (real >= hp ? 0.4 : 0)) * (e.ifr > 0 ? 0.3 : 1);
}
// Onde ele vai estar quando o golpe cair.
export function lead(r, e, t) {
  if (e.fz > 0 || r.still > 0 || !t) return [e.x, e.y]; if (e.st === 1 && e.ai === 'hop') return [e.gx, e.gy];
  if (e.st === 1 && !e.boss) return [e.x, e.y]; const k = min(t, 0.6), vx = (e.vx || 0) * k, vy = (e.vy || 0) * k, m = min(1, 70 / (hyp(vx, vy) || 1));
  return [min(W - 30, max(30, e.x + vx * m)), min(H - 25, max(44, e.y + vy * m))];
}
export const danger = (r, x, y) => r.zones.some(z => z.foe && z.t < z.tel + (z.dur || 0) + 0.05 && z.k !== 'wave' && inZone(z, x, y, PR));
const seen = (r, p, dm, o) => live(r).map(e => { const [x, y] = lead(r, e, o.tel || 0); return { e, x, y, v: o.val ? o.val(e) : worth(e, dm, p, o.pend?.(e) || 0) }; });
const reachable = (P, p, d) => { const L = P.filter(q => q.v > 0 && hyp(q.x - p.x, q.y - p.y) - q.e.r < d); if (L.length) return L; const n = P.filter(q => q.v > 0).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]; return n ? [n] : []; };

// Melhor centro para um círculo de raio R. o: reach (alcance), tel (atraso), val, pend, wide (raio que vale para os comuns), extra(x, y)
export function spot(r, p, R, dm, o = {}) {
  const P = seen(r, p, dm, o), L = reachable(P, p, o.reach || 320), far = max(o.reach || 320, ...L.map(q => hyp(q.x - p.x, q.y - p.y))); if (!L.length) return null;
  const score = (x, y) => { let s = 0, sx = 0, sy = 0, n = 0; for (const q of P) { const d = hyp(q.x - x, q.y - y), Z = (q.e.boss ? R : o.wide || R) + q.e.r * 0.6; if (d >= Z) continue; const v = q.v * (1 - 0.15 * (d / Z) ** 2); s += v; sx += q.x * q.v; sy += q.y * q.v; n += q.v; } return { x, y, s: s && s + (o.extra ? o.extra(x, y) : 0), cx: n ? sx / n : x, cy: n ? sy / n : y }; };
  let best = null; const test = (x, y) => { if (hyp(x - p.x, y - p.y) > far + 1) return null; const z = score(x, y); if (z.s > 0 && (!best || z.s > best.s + 1e-6)) best = z; return z; };
  for (let i = 0; i < L.length; i++) { test(L[i].x, L[i].y); for (let j = i + 1; j < L.length; j++) if (hyp(L[i].x - L[j].x, L[i].y - L[j].y) < (o.wide || R) * 2 + 20) test((L[i].x + L[j].x) / 2, (L[i].y + L[j].y) / 2); if (o.extra) for (const q of r.players) if (!q.down && !q.gone) test((L[i].x + q.x) / 2, (L[i].y + q.y) / 2); }
  for (let i = 0; i < 3 && best; i++) { const b = best; test(b.cx, b.cy); if (best === b) break; } return best;
}
// Melhor direção para uma faixa que sai do caçador. o: tel, back (quanto ela começa atrás), cost(a)
export function ray(r, p, len, w, dm, o = {}) {
  const P = seen(r, p, dm, o).filter(q => q.v > 0), B = o.back || 0, near = P.filter(q => hyp(q.x - p.x, q.y - p.y) - q.e.r < len - B), A = near.length ? near : P; let best = null;
  const test = a => { const c = cos(a), k = sin(a); let s = 0; for (const q of P) { const dx = q.x - p.x, dy = q.y - p.y, u = dx * c + dy * k + B, v = Math.abs(-dx * k + dy * c), Z = w / 2 + q.e.r * 0.7; if (u > -q.e.r && u < len + q.e.r && v < Z) s += q.v * (1 - 0.15 * (v / Z) ** 2); } s -= o.cost ? o.cost(a) : 0; if (!best || s > best.s + 1e-6) best = { a, s }; };
  for (const q of A) { const a = atan2(q.y - p.y, q.x - p.x), d = max(30, hyp(q.x - p.x, q.y - p.y)), f = Math.atan(w * 0.4 / d); test(a); test(a + f); test(a - f); } return best;
}
// Para onde a onda empurra: a maior parte da ameaça à frente, longe do caçador.
export function push(r, p, dm) { const P = seen(r, p, dm, {}); let best = null; for (let i = 0; i < 24; i++) { const a = i * PI / 12; let s = 0; for (const q of P) { const d = hyp(q.x - p.x, q.y - p.y) || 1; s += q.v * ((q.x - p.x) * cos(a) + (q.y - p.y) * sin(a)) / d; } if (!best || s > best.s) best = { a, s }; } return best ? best.a : p.face; }
// Os melhores alvos, um a um, sem gastar golpe em quem já vai cair.
export function marks(r, p, n, dm, reach, far = 0) {
  const pend = new Map(), out = []; let L = live(r).filter(e => hyp(e.x - p.x, e.y - p.y) - e.r < reach); if (!L.length) L = live(r);
  for (let i = 0; i < n && L.length; i++) { let b = null, bs = -1; for (const e of L) { const s = worth(e, dm, p, pend.get(e) || 0) - far * hyp(e.x - p.x, e.y - p.y) / 1000; if (s > bs + 1e-6) { bs = s; b = e; } } b ||= L.reduce((q, e) => e.hp > q.hp ? e : q); out.push(b); pend.set(b, (pend.get(b) || 0) + dm); } return out;
}
// Lugar seguro para surgir encostado num inimigo; a: lado preferido.
export function beside(r, e, a, gap) { let best = null; for (let i = 0; i < 8; i++) { const q = a + i * PI / 4, x = e.x + cos(q) * (e.r + gap), y = e.y + sin(q) * (e.r + gap), out = x < 40 || x > W - 40 || y < 50 || y > H - 40, s = (danger(r, x, y) ? 4 : 0) + (out ? 2 : 0) + (1 - cos(i * PI / 4)) * 0.5; if (!best || s < best.s) best = { x: min(W - 40, max(40, x)), y: min(H - 40, max(50, y)), s }; } return best; }

// ---------- a hora certa: usado por tudo o que solta habilidade sozinho ----------
const REACH = { giro: 80, nova: 140, estocada: 180, laminas: 280, solar: 300, tempestade: 190, chuva: 340, passo: 300, buraco: 300, ecos: 220, frenesi: 100, dragao: 420, almas: 330, pacto: 300, mare: 420, tempo: 260, decreto: 400, covas: 300, correntes: 300, ruinas: 420, floresta: 170, primluz: 420, marca: 320, pagina: 380, posto: 400 };
export const hot = (r, p) => r.zones.some(z => z.foe && z.tel - z.t > 0 && z.tel - z.t < 0.7 && inZone(z, p.x, p.y, PR)) || r.shots.some(s => s.foe && hyp(s.x - p.x, s.y - p.y) < 90);
export function ready(r, p, i) {
  const s = p.st.skills[i]; if (!s || p.cds[i] > 0 || p.down || r.state !== 'fight') return false; if (s.k === 'contra') return hot(r, p); // guarda a postura para quando vier golpe
  const L = live(r), K = SKILLS[s.k], d = e => hyp(e.x - p.x, e.y - p.y) - e.r, In = L.filter(e => d(e) < REACH[s.k]); if (!In.length || s.k === 'tempo' && r.still > 0) return false;
  if (In.some(e => e.boss)) return !In.every(e => e.ifr > 0); if (r.boss && K.cd >= 16) return false; // as grandes esperam o boss chegar perto
  const left = L.reduce((q, e) => q + e.hp, 0); if (K.cd >= 9 && left < p.st.atk * 2.5) return false; // resto de onda: o ataque comum resolve
  if ((s.k === 'giro' || s.k === 'nova') && In.length < 2 && !In[0].elite && L.filter(e => d(e) < REACH[s.k] + 110).length > 1) return false; // espera o bando chegar
  return true;
}

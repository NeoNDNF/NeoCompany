// A habilidade de cada sombra. Usada pelo motor (celular e servidor) e pela tela.
// tipo: como ela acerta. ar: do que ela é feita (o desenho, em legionfx.js). col: a cor.
import { BOSSES } from './data.js';
import * as Aim from './aim.js';
import { POWER } from './power.js';

const TAU = Math.PI * 2, { hypot: hyp, atan2, cos, sin, min, max } = Math;
export { POWER } from './power.js';
// O que o jogador lê na ficha.
export const HOW = {
  slam: 'Esmaga a área onde há mais inimigos', ring: 'Explode em volta da sombra e atordoa os comuns', rain: 'Cai do céu sobre vários inimigos', fan: 'Dispara um leque que atravessa todos', seek: 'Solta projéteis que perseguem os inimigos', dash: 'Avança atravessando quem estiver no caminho',
  beam: 'Um raio longo na direção com mais inimigos', cross: 'Dois cortes gigantes que se cruzam no alvo', spikes: 'Rompe o chão em linha até o alvo', pool: 'Cobre o chão e queima quem ficar em cima', hole: 'Puxa os inimigos e explode', cuts: 'Corta vários inimigos num piscar de olhos', guard: 'Chama a atenção dos inimigos e protege você com um escudo', mend: 'Rouba vida dos inimigos e cura você'
};
// Quanto melhor a sombra, mais vezes ela usa e mais forte bate. q: a força (tier) dela agora; estrela aumenta a área e os golpes.
export const cdOf = q => 13.5 - 0.27 * min(13, max(0, q)) - 0.1 * max(0, min(21, q) - 13);
export const mulOf = q => 1 + 0.04 * min(21, max(0, q));
// Dano de um uso inteiro, em golpes comuns: [cada acerto, quantos]
export const HIT = { slam: [3.1, 1], ring: [2.5, 1], rain: [0.95, 5], fan: [1.35, 5], seek: [0.7, 6], dash: [3.2, 1], beam: [2.9, 1], cross: [1.6, 2], spikes: [1.45, 5], pool: [0.38, 8], hole: [0.24, 6], cuts: [0.95, 4], guard: [1.9, 1], mend: [2.4, 1] };
export const GAP = 1.4; // sombras do mesmo dono nunca soltam tudo junto

// f: { zone, shoot, ev, taunt } do motor. Devolve false se não há em quem usar.
export function unleash(r, s, p, pow, f, z = POWER[s.b]) {
  if (!z) return false; const L = Aim.live(r).filter(e => hyp(e.x - p.x, e.y - p.y) < 300 && hyp(e.x - s.x, e.y - s.y) - e.r < 330); if (!L.length) return false;
  const n = 1 + 0.12 * s.star, m = pow * mulOf(s.q || 0), at = (R, tel) => Aim.spot(r, s, R, m * 3, { reach: 320, tel }) || L[0], mk = c => Aim.marks(r, s, c, m, 320, 1.5), O = { own: s.own, col: z.col, st: 'lg', f: z.k + ':' + z.f, sh: 1, kind: 4 };
  const C = (x, y, R, tel, d) => f.zone({ ...O, k: 'c', x, y, r: Math.round(R * n), tel, dmg: m * d }), near = L.reduce((a, e) => hyp(e.x - s.x, e.y - s.y) < hyp(a.x - s.x, a.y - s.y) ? e : a, L[0]);
  let a = atan2(near.y - s.y, near.x - s.x);
  switch (z.k) {
    case 'slam': { const q = at(82, 0.45); C(q.x, q.y, 82, 0.45, 3.1); break; }
    case 'ring': if (hyp(near.x - s.x, near.y - s.y) - near.r > 105) { const q = at(110, 0); s.x += (q.x - s.x) * 0.8; s.y += (q.y - s.y) * 0.8; } f.zone({ ...O, k: 'c', x: s.x, y: s.y, r: Math.round(118 * n), tel: 0.4, dmg: m * 2.5, fz: 0.8 }); break;
    case 'rain': { const c = 5 + s.star; mk(c).forEach((q, i) => C(q.x + (i % 2 ? 9 : -9) * (i > 1), q.y + (i % 3 - 1) * 8 * (i > 1), 40, 0.35 + i * 0.12, 0.95)); break; }
    case 'fan': { const c = 5 + s.star; for (let i = 0; i < c; i++) f.shoot(s.x, s.y - 14, a + (i - (c - 1) / 2) * 0.2, 330, { r: 10, life: 1.1, dmg: m * 1.35, own: s.own, col: z.col, st: 'lg:' + z.f, kind: 4, pier: 1, sh: 1 }); break; }
    case 'seek': { const c = 6 + s.star; mk(c).forEach((q, i) => f.shoot(s.x, s.y - 18, a + (i - (c - 1) / 2) * 0.6, 235, { r: 8, life: 2.4, dmg: m * 0.7, own: s.own, col: z.col, st: 'lg:' + z.f, kind: 4, home: 7, tg: q.id, sh: 1 })); break; }
    case 'dash': { const q = Aim.ray(r, s, 210, 58, m * 3, { tel: 0.15 }); if (q) a = q.a; const len = 210; f.zone({ ...O, k: 'l', x: s.x, y: s.y, a, len, w: 58 * n, tel: 0.15, dmg: m * 3.2 }); s.rush = { t: 0.22, vx: cos(a) * len / 0.22, vy: sin(a) * len / 0.22 }; break; }
    case 'beam': { const q = Aim.ray(r, s, 380, 40, m * 3, { tel: 0.35 }); if (q) a = q.a; f.zone({ ...O, k: 'l', x: s.x, y: s.y - 6, a, len: 380, w: 40 * n, tel: 0.35, dmg: m * 2.9 }); break; }
    case 'cross': { const q = at(70, 0.35), w = 230 * n; for (const [i, g] of [[0, 0.62], [1, -0.62]]) f.zone({ ...O, k: 'l', x: q.x - cos(g) * w / 2, y: q.y - sin(g) * w / 2, a: g, len: w, w: 40, tel: 0.35 + i * 0.14, dmg: m * 1.6 }); break; }
    case 'spikes': { const q = at(50, 0.3); a = atan2(q.y - s.y, q.x - s.x); const d = hyp(q.x - s.x, q.y - s.y), c = 5; for (let i = 1; i <= c; i++) { const u = d - (c - 1 - i) * 42; if (u > 10) C(s.x + cos(a) * u, s.y + sin(a) * u, 38, 0.16 + i * 0.09, 1.45); } break; }
    case 'pool': { const q = at(70, 0.3); f.zone({ ...O, k: 'pool', x: q.x, y: q.y, r: 70 * n, tel: 0.3, dur: 3.2, dps: m * 0.95 }); C(q.x, q.y, 60, 0.3, 0.8); break; }
    case 'hole': { const q = at(66, 0.2); f.zone({ ...O, k: 'hole', x: q.x, y: q.y, r: 62 * n, dur: 1.8, dmg: m * 0.24 }); break; }
    case 'cuts': { const c = 4 + s.star, T = mk(c); T.forEach((q, i) => C(q.x, q.y, 34, 0.12 + i * 0.13, 0.95)); const q = T[T.length - 1], b = Aim.beside(r, L.find(e => e.id === q.id) || near, a, 22); s.x = b.x; s.y = b.y; break; }
    case 'guard': p.shield = Math.max(p.shield, p.max * (0.07 + 0.02 * s.star)); p.shT = Math.max(p.shT, 6); f.ev('fx', 'block', Math.round(p.x), Math.round(p.y)); C(s.x, s.y, 105, 0.35, 1.9); f.taunt(s, L); break;
    case 'mend': { const q = at(78, 0.4); C(q.x, q.y, 78, 0.4, 2.4); f.heal(p, p.max * 0.05); break; }
  }
  f.ev('shk', s.id, s.b, Math.round(s.x), Math.round(s.y), Math.round(a * 100) / 100); return true;
}
export const powerOf = b => BOSSES[b] && POWER[b];

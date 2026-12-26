// Mede a força real das habilidades: quanto cada uma, sozinha no nível 5, acelera as ondas e o boss (em %).
// node tools/skills.js [parte/partes] [lutas] [habilidades,separadas]   Quatro partes ao mesmo tempo levam perto de um minuto.
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { createRun, makePlayer, step } from '../public/js/engine.js';
import { drive } from '../public/js/bot.js';

const [, , part = '0/1', N = 40, only] = process.argv, [pi, pn] = part.split('/').map(Number);
const SET = [[2, 'katana'], [4, 'foice'], [6, 'lanca']]; // região e arma: perto, área e longe
export function hero(tier, cls, k) {
  const S = R.newSave('t'); S.rank = tier; S.lvl = D.RANK_LVL[tier] + 8; for (const a in S.attr) S.attr[a] = Math.round(S.lvl * 0.55);
  const w = Object.values(D.ITEMS).filter(i => i.t === 'w' && i.cls === cls && i.r <= tier && !i.live).sort((a, b) => b.atk - a.atk)[0], a = Object.values(D.ITEMS).filter(i => i.t === 'a' && i.r === tier)[0];
  for (const [t, i] of [['w', w], ['a', a]]) { const z = R.makeItem(i.k); z.plus = 3; S.inv.push(z); S.eq[t] = z.id; }
  S.skills = k ? { [k]: 5 } : {}; S.slots = [k, null, null]; return S;
}
export function trial(tier, cls, k) {
  const S = hero(tier, cls, k), st = R.derive(S); st.atk *= 2.2; const p = makePlayer('a', 'a', S.look, st, 0), r = createRun({ mode: 'portal', tier, players: [p] }); let T = 0, mob = 0, boss = 0;
  while (T < 900 && r.state !== 'won') { p.hp = p.max; p.ult = 0; drive(r, p, 1 / 30, 0.7); step(r, 1 / 30); r.ev.length = 0; T += 1 / 30; if (r.state === 'fight') r.boss ? boss += 1 / 30 : mob += 1 / 30; if (r.state === 'bless') { r.offers = {}; r.stT = 0; } }
  return [mob, boss];
}
if (import.meta.filename === process.argv[1]) {
  const base = SET.map(() => [0, 0]), L = (only ? only.split(',') : Object.keys(D.SKILLS)).filter((k, i) => i % pn === pi), run = (k, i, n) => { const s = [0, 0]; for (let q = 0; q < n; q++) { const t = trial(...SET[i], k); s[0] += t[0] / n; s[1] += t[1] / n; } return s; };
  SET.forEach((z, i) => { base[i] = run(null, i, N * 2); });
  for (const k of L) { const g = [0, 0]; SET.forEach((z, i) => { const t = run(k, i, +N); for (const q of [0, 1]) g[q] += (base[i][q] / t[q] - 1) * 100 / SET.length; }); console.log(k.padEnd(11), 'grupos', g[0].toFixed(0).padStart(3), 'boss', g[1].toFixed(0).padStart(3), 'força', (g[0] * 0.55 + g[1] * 0.45).toFixed(1), '| no jogo', D.SKILLS[k].rt.join('/')); }
}

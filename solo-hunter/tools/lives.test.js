// As três vidas de ponta a ponta com o motor de verdade: a conferência não corta nada, com envio a cada passo ou um só no fim.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../public/js/data.js';
import * as R from '../public/js/rules.js';
import { Player, climb, info, champ } from './player.js';

const start = () => { const S = champ(8); S.lvl = 128; S.stats.kills = 9e3; S.stats.time = 12e3; return R.cleanSave(S); };
const end = p => { const s = p.S; assert.equal(s.re, 2); assert.equal(s.rank, D.LAST); assert.equal(s.lvl, D.OUT_LVL); assert.ok(s.flags.trono && s.flags.limiar && s.flags.lado); assert.deepEqual(s.shadows.filter(z => D.BOSSES[z.b].own).map(z => z.b).sort(), ['guardiao', 'voce']); p.claim(); for (const k of ['x1', 'x2', 'o1', 'o2', 'o3', 'r3']) assert.ok(s.ach[k], 'conquista ' + k); p.send(); };
test('do primeiro Renascer ao trono, envio a cada passo', () => { const p = new Player(start(), { lives: 3, pot: 1 }); climb(p, s => s.flags.trono, 1500); end(p); info('envio a cada passo', p); assert.ok(p.used < p.real * 0.6, 'folga'); });
test('os dois Renasceres, a travessia e o trono num envio só', () => { const p = new Player(start(), { lives: 3, pot: 1, auto: false }); climb(p, s => s.flags.trono, 1500); end(p); info('envio único', p); });

test('habilidades do Outro Lado vêm da região vencida e não se forjam', () => {
  const S = R.newSave('t'); S.lvl = 200; S.re = 2; const has = (rank, trono) => { const q = JSON.parse(JSON.stringify(S)); q.rank = rank; q.flags = { ...q.flags, lado: 1, trono: trono ? 1 : undefined }; q.skills = Object.fromEntries(Object.keys(D.SKILLS).map(k => [k, 9])); return Object.keys(R.cleanSave(q, 't').skills).filter(k => D.SKILLS[k].rg); };
  assert.deepEqual(has(8), []); assert.deepEqual(has(8, 1), []); assert.deepEqual(has(9), []); assert.deepEqual(has(10), ['almas']); assert.deepEqual(has(12, 1), ['almas', 'pacto', 'mare']); assert.deepEqual(has(13), ['almas', 'pacto', 'mare', 'tempo']); assert.equal(has(13, 1).length, 5);
  const q = R.newSave('t'); q.rank = 10; q.slots = [null, null, null]; R.learn(q); assert.equal(q.skills.almas, 1); assert.equal(q.skills.pacto, undefined);
});

// Todo som pedido pelo jogo existe, soa limpo e é diferente dos outros.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as F from '../public/js/foley.js';
import { MOBS, BOSSES, SKILLS, BIOMES } from '../public/js/data.js';
import { POWER } from '../public/js/legion.js';
import { NEW } from '../public/js/neo.js';

const dir = new URL('../public/js/', import.meta.url), ok = n => assert.ok(F.make(n), 'som que não existe: ' + n);
test('todo nome escrito no código tem som', () => {
  const seen = new Set(); for (const f of readdirSync(dir)) { if (f === 'audio.js' || f === 'foley.js') continue; const s = readFileSync(new URL(f, dir), 'utf8'); for (const m of s.matchAll(/\b(?:sfx|save)\(([^;]*?)\)(?=[;,} ]|$)/gm)) if (!/:' \+/.test(m[1])) for (const q of m[1].replace(/`[^`]*`/g, '').replace(/\{[^}]*\}\[[^\]]*\]/g, '').matchAll(/'([a-z]+(?::[a-z0-9]+)*)'(?!\s*(?:\+|\)?\s*===|\]))/g)) { const a = m[1].slice(0, q.index); if (/===\s*$/.test(a)) continue; seen.add(q[1]); } }
  assert.ok(seen.size > 60, 'achou só ' + seen.size); for (const n of seen) ok(n);
});
test('cada habilidade, sombra, chefe, monstro e lugar tem o seu', () => {
  for (const k in SKILLS) ok('sk:' + k); for (const k in POWER) { ok('sh:' + k); ok('si:' + POWER[k].f); ok(`si:${POWER[k].f}:1`); ok('el:' + POWER[k].f); }
  for (const k of [...Object.keys(BOSSES), ...NEW.BOSSES]) for (const h of 'brk') ok(`${h}:${k}`); for (const k of [...Object.keys(MOBS), ...Object.keys(BOSSES), ...NEW.MOBS, ...NEW.BOSSES]) { ok('v:' + k); ok('m:' + F.body(k)[0]); ok('d:' + F.body(k)[0]); }
  for (let i = 0; i < BIOMES.length; i++) { ok('amb:' + i); ok('el:' + F.LAND[i]); } for (const h of Object.values(F.HOTM)) ok('el:' + h); for (const c of ['espada', 'adaga', 'katana', 'foice', 'lanca', 'marreta']) for (const n of ['1', '2', '3', 'f']) ok(`w:${c}:${n}`);
});
test('nenhum som estoura, falha ou é igual a outro', () => {
  const seen = new Map(); for (const n of F.NAMES()) { const d = F.make(n); let p = 0, h = 0; for (let i = 0; i < d.length; i++) { const x = d[i]; if (!(Math.abs(x) <= 1)) assert.fail(n + ' estourou'); p = Math.max(p, Math.abs(x)); h = (h * 31 + Math.round(x * 1000)) | 0; } assert.ok(p > 0.1, n + ' quase mudo'); assert.ok(d.length < F.RATE * 8.2, n + ' longo demais'); const k = d.length + ':' + h; assert.ok(!seen.has(k), `${n} igual a ${seen.get(k)}`); seen.set(k, n); }
  assert.notDeepEqual(F.make('w:espada:1', 0), F.make('w:espada:1', 1));
});

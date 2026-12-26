// Compactação do grupo: o que chega é idêntico e na ordem, mesmo com muita coisa de uma vez, e fechar no meio não derruba nada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { pack } from '../server/zip.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
const fake = () => Object.assign(new EventEmitter(), { readyState: 1, out: [], send(b) { this.out.push(b); }, terminate() { this.dead = 1; } });
test('tudo chega igual, na ordem e bem menor', async () => {
  const ws = fake(), put = pack(ws), M = []; for (let i = 0; i < 400; i++) { const m = JSON.stringify({ t: 's', n: i, m: 'Troca de Almas é ação ✓', e: Array.from({ length: 12 }, (_, j) => [j, 'lobo', i * 3 + j, 480 - j, 1e6 - i]) }); M.push(m); put(m); if (i % 7 === 0) await wait(1); } await wait(80);
  const d = new DecompressionStream('deflate-raw'), w = d.writable.getWriter(), rd = d.readable.getReader(), T = new TextDecoder(); let s = ''; (async () => { for (;;) { const v = await rd.read(); if (v.done) return; s += T.decode(v.value, { stream: true }); } })().catch(() => {});
  for (const b of ws.out) await w.write(new Uint8Array(b)); for (let i = 0; i < 60 && s.split('\n').length <= M.length; i++) await wait(50); // máquina ocupada demora mais
  assert.deepEqual(s.split('\n').slice(0, -1), M); const n = ws.out.reduce((a, b) => a + b.length, 0); assert.ok(n < s.length * 0.3, `${n} de ${s.length}`);
});
test('fechar no meio não quebra o servidor', async () => { const ws = fake(), put = pack(ws); for (let i = 0; i < 50; i++) put('x'.repeat(5000) + i); ws.readyState = 3; ws.emit('close'); put('depois'); await wait(60); assert.ok(!ws.dead); });

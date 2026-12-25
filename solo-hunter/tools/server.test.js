// Contas, salvamento na nuvem e luta em grupo, num servidor de verdade com banco temporário.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { NET, VERSION } from '../public/js/version.js';

const PORT = 20000 + Math.floor(Math.random() * 20000), U = `http://127.0.0.1:${PORT}`; let srv, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'sh-')); const env = { ...process.env, PORT, SQLITE_FILE: join(dir, 't.db'), DRAIN_MS: 500 }; delete env.DATABASE_URL; if (process.env.TEST_DATABASE_URL) env.DATABASE_URL = process.env.TEST_DATABASE_URL; // use um banco vazio, só de teste
  srv = spawn(process.execPath, ['--no-warnings', fileURLToPath(new URL('../server/index.js', import.meta.url))], { env }); srv.stderr.pipe(process.stderr);
  await new Promise((ok, no) => { srv.stdout.once('data', d => { console.log(String(d).trim()); ok(); }); srv.once('exit', () => no(new Error('servidor não abriu'))); });
});
after(async () => { const gone = new Promise(r => srv.once('exit', r)); srv.kill('SIGTERM'); await gone; rmSync(dir, { recursive: true, force: true }); });

const call = async (p, o, tok) => { const r = await fetch(U + '/api/' + p, { method: o ? 'POST' : 'GET', headers: tok ? { authorization: 'Bearer ' + tok } : {}, body: o && JSON.stringify(o) }); return { s: r.status, ...await r.json() }; };
const reg = (user, save) => call('register', { user, pass: 'segredo1', save });
class Cli { // cliente de WebSocket que guarda tudo e espera por tipo
  constructor(tok, n = NET) { this.q = []; this.w = []; this.ws = new WebSocket(U.replace('http', 'ws') + '/ws'); this.closed = new Promise(r => this.ws.on('close', c => { this.code = c; r(c); })); this.ws.on('open', () => this.send({ t: 'hi', n, token: tok, realm: 'alvorada' })); this.ws.on('message', d => { const m = JSON.parse(d); this.last = m; const i = this.w.findIndex(w => w.f(m)); if (i >= 0) this.w.splice(i, 1)[0].ok(m); else if (m.t !== 's') this.q.push(m); }); }
  send(m) { this.ws.send(JSON.stringify(m)); }
  get(t, f = () => true, ms = 5000) { const g = m => m.t === t && f(m), i = this.q.findIndex(g); if (i >= 0) return Promise.resolve(this.q.splice(i, 1)[0]); return new Promise((ok, no) => { const h = setTimeout(() => no(new Error('esperando ' + t)), ms); this.w.push({ f: g, ok: m => { clearTimeout(h); ok(m); } }); }); }
}

test('conta: criar, entrar, recuperar, sair e apagar', async () => {
  const a = await reg('Ana_1'); assert.equal(a.s, 200); assert.ok(a.token && a.recovery); assert.equal(a.save.name, 'Ana_1');
  assert.equal((await reg('ana_1')).s, 409); assert.equal((await reg('x')).s, 400); assert.equal((await reg('<b>oi</b>')).s, 400); assert.equal((await call('register', { user: 'Curta', pass: '123' })).s, 400);
  assert.equal((await call('login', { user: 'Ana_1', pass: 'errada9' })).s, 401); assert.equal((await call('login', { user: 'Ninguem', pass: 'errada9' })).s, 401);
  const b = await call('login', { user: 'ANA_1', pass: 'segredo1' }); assert.equal(b.s, 200); assert.equal((await call('me', null, b.token)).id, a.id);
  await call('logout', {}, b.token); assert.equal((await call('me', null, b.token)).s, 401);
  assert.equal((await call('recover', { user: 'Ana_1', code: 'AAAA-AAAA', pass: 'outra123' })).s, 401); const c = await call('recover', { user: 'Ana_1', code: a.recovery, pass: 'outra123' }); assert.equal(c.s, 200); assert.notEqual(c.recovery, a.recovery);
  assert.equal((await call('me', null, a.token)).s, 401, 'trocar a senha derruba os outros aparelhos'); assert.equal((await call('login', { user: 'Ana_1', pass: 'segredo1' })).s, 401);
  assert.equal((await call('delete', { pass: 'nada123' }, c.token)).s, 401); assert.equal((await call('delete', { pass: 'outra123' }, c.token)).s, 200); assert.equal((await call('login', { user: 'Ana_1', pass: 'outra123' })).s, 401);
});
test('nuvem: grava, limpa trapaça grosseira e avisa conflito', async () => {
  const a = await reg('Bruno'); const S = a.save; S.cash = 500; S.name = 'Outro'; S.rank = 8;
  const r = await call('save', { save: S, rev: 1 }, a.token); assert.equal(r.rev, 2); const me = await call('me', null, a.token); assert.equal(me.save.cash, 500); assert.equal(me.save.name, 'Bruno'); assert.equal(me.save.rank, 0);
  const x = await call('save', { save: S, rev: 1 }, a.token); assert.equal(x.conflict, true); assert.equal(x.rev, 2); assert.equal((await call('save', { save: S, rev: 2 })).s, 401);
  const t = await call('top?by=power'); assert.ok(t.top.some(c => c.name === 'Bruno')); assert.ok(!JSON.stringify(t).includes('scrypt') && !t.top[0].pass);
});
test('páginas: entrega o jogo e não sai da pasta', async () => {
  assert.equal((await fetch(U + '/')).status, 200); for (const p of ['/../server/index.js', '/%2e%2e/server/index.js', '/..%2fpackage.json', '/nada.js', '/%00']) assert.ok((await fetch(U + p)).status >= 400, p);
});
test('muitas senhas erradas travam o login', async () => { await reg('Alvo'); let s; for (let i = 0; i < 10; i++) s = (await call('login', { user: 'Alvo', pass: 'chute' + i + 'x' })).s; assert.equal(s, 429); });
test('grupo: sala, luta junta, queda, volta e troca de aparelho', async () => {
  const [A, B] = await Promise.all([reg('Capitao'), reg('Parceiro')]), a = new Cli(A.token), b = new Cli(B.token); await Promise.all([a.get('hi'), b.get('hi')]);
  a.send({ t: 'create', mode: 'portal', tier: 5 }); assert.match((await a.get('err')).m, /rank/); a.send({ t: 'create', mode: 'portal', tier: 0, pub: true }); const { code } = await a.get('room');
  b.send({ t: 'join', code: 'ZZZZZ' }); await b.get('err'); b.send({ t: 'join', code: code.toLowerCase() }); await a.get('room', m => m.m.length === 2);
  a.send({ t: 'start' }); assert.match((await a.get('err')).m, /prontos/); b.send({ t: 'start' }); b.send({ t: 'ready', v: true }); await a.get('room', m => m.m.every(p => p.ready)); a.send({ t: 'start' });
  const [ra, rb] = await Promise.all([a.get('run'), b.get('run')]); assert.equal(ra.players.length, 2); assert.equal(rb.me, B.id);
  // teleporte é recusado: o servidor limita a distância por segundo
  const p0 = (await a.get('s')).p.find(p => p[0] === A.id); a.send({ t: 'i', v: [p0[1] + 600, p0[2], 1, 0, 1] }); await a.get('s'); const p1 = (await a.get('s')).p.find(p => p[0] === A.id); assert.ok(p1[1] - p0[1] < 260, 'andou ' + (p1[1] - p0[1]));
  for (const m of [{ t: 'i', v: ['x', null] }, { t: 'i' }, { t: 'sk', i: 'a' }, { t: 'boon', i: -4 }, { t: 'nada' }, { t: 'set', mode: 'castle' }]) b.send(m); b.ws.send('{quebrado'); await b.get('s');
  b.ws.terminate(); await a.get('room', m => m.m.some(p => p.off)); const b2 = new Cli(B.token), back = await b2.get('run'); assert.equal(back.me, B.id); await b2.get('s');
  const b3 = new Cli(B.token); await b3.get('run'); assert.equal(await b2.closed, 4001); await b3.get('s'); b3.send({ t: 'leave' }); await b3.get('left'); await a.get('s', m => m.p.find(p => p[0] === B.id)[9] === 1); a.ws.close(); b3.ws.close();
});
test('conexão sem login ou de outro site é fechada', async () => {
  const x = new Cli('falso'); assert.equal(await x.closed, 4004); const w = new WebSocket(U.replace('http', 'ws') + '/ws', { origin: 'https://outro.exemplo' }); assert.equal(await new Promise(r => w.on('close', r)), 4003);
});
test('versão: o servidor diz qual está no ar e recusa grupo com jogo antigo', async () => {
  const r = await fetch(U + '/api/status'); assert.equal(r.headers.get('x-game-version'), VERSION); assert.equal((await r.json()).v, VERSION);
  const v = await reg('Antigo'), x = new Cli(v.token, null); assert.match((await x.get('bye')).m, /atualizado/); assert.equal(await x.closed, 4001);
});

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
import * as R from '../public/js/rules.js';
import { openStore } from '../server/store.js';
import { certify, certTime } from '../server/auth.js';

const PORT = 20000 + Math.floor(Math.random() * 20000), U = `http://127.0.0.1:${PORT}`; let srv, dir, log = '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'sh-')); const env = { ...process.env, PORT, SQLITE_FILE: join(dir, 't.db'), DRAIN_MS: 500, TRUST_PROXY: 1 }; delete env.DATABASE_URL; if (process.env.TEST_DATABASE_URL) env.DATABASE_URL = process.env.TEST_DATABASE_URL; // use um banco vazio, só de teste
  srv = spawn(process.execPath, ['--no-warnings', fileURLToPath(new URL('../server/index.js', import.meta.url))], { env }); srv.stderr.pipe(process.stderr);
  srv.stdout.on('data', d => { log += d; }); await new Promise((ok, no) => { srv.stdout.once('data', d => { console.log(String(d).trim()); ok(); }); srv.once('exit', () => no(new Error('servidor não abriu'))); });
});
after(async () => { const gone = new Promise(r => srv.once('exit', r)); srv.kill('SIGTERM'); await gone; rmSync(dir, { recursive: true, force: true }); });

const call = async (p, o, tok, h) => { const r = await fetch(U + '/api/' + p, { method: o ? 'POST' : 'GET', headers: { ...h, ...tok && { authorization: 'Bearer ' + tok } }, body: o && JSON.stringify(o) }); return { s: r.status, ...await r.json() }; };
let nIp = 0; const reg = (user, save, cert) => call('register', { user, pass: 'segredo1', save, cert }, null, { 'x-forwarded-for': '10.0.0.' + ++nIp }), put = (save, rev, tok, v = VERSION) => call('save', { save, rev, v }, tok);
// tempo de jogo de sobra, para o teste não esperar minutos
const rich = id => db(async s => s.setBucket(id, { ...await s.bucket(id), cred: 7200, at: Date.now() }));
// uma partida curta de verdade: contadores, EXP e cash que cabem nela
const hunt = (S, k = 1) => { S.stats.kills += 22 * k; S.stats.bosses += k; S.stats.runs += k; S.stats.time += 60 * k; S.cash += 60 * k; R.addExp(S, 200 * k); return S; };
// mexe direto no banco do teste, como se o tempo tivesse passado
const db = async f => { const s = await openStore(process.env.TEST_DATABASE_URL, join(dir, 't.db')); try { return await f(s); } finally { await s.close(); } };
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
  assert.equal((await call('recover', { user: 'Ana_1', code: 'AAAA-AAAA', pass: 'outra123' })).s, 400); assert.equal((await call('recover', { user: 'Ana_1', code: 'AAAA-AAAA-AAAA-AAAA', pass: 'outra123' })).s, 401); const c = await call('recover', { user: 'Ana_1', code: ' ' + a.recovery.toLowerCase().replaceAll('-', ' — ') + '.', pass: 'outra123' }); assert.equal(c.s, 200); assert.notEqual(c.recovery, a.recovery);
  assert.equal((await call('me', null, a.token)).s, 401, 'trocar a senha derruba os outros aparelhos'); assert.equal((await call('login', { user: 'Ana_1', pass: 'segredo1' })).s, 401);
  assert.equal((await call('delete', { pass: 'nada123' }, c.token)).s, 401); assert.equal((await call('delete', { pass: 'outra123' }, c.token)).s, 200); assert.equal((await call('login', { user: 'Ana_1', pass: 'outra123' })).s, 401);
});
test('nuvem: grava, limpa trapaça grosseira e avisa conflito', async () => {
  const a = await reg('Bruno'); const S = hunt(a.save); S.cash = 100; S.name = 'Outro'; S.rank = 8;
  const r = await put(S, 1, a.token); assert.equal(r.rev, 2); assert.equal(r.fix, undefined); const me = await call('me', null, a.token); assert.equal(me.save.cash, 100); assert.equal(me.save.name, 'Bruno'); assert.equal(me.save.rank, 0);
  const x = await put(S, 1, a.token); assert.equal(x.conflict, true); assert.equal(x.rev, 2); assert.equal((await put(S, 2)).s, 401);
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

test('trapaça: o save volta corrigido, com aviso e sem dado pessoal no registro', async () => {
  const a = await reg('Esperto'), S = hunt(structuredClone(a.save)), q = structuredClone(S); Object.assign(q, { lvl: 130, rank: 8, re: 5, cash: 1e12, gems: 1e12, abyss: 999 }); for (const k of ['nulidade', 'vazioa']) q.inv.push({ id: k, k, star: 2, plus: 10, aff: [] });
  const r = await put(q, 1, a.token); assert.equal(r.rev, 2); assert.ok(r.notes.length >= 4); assert.ok(r.fix.lvl < 35 && r.fix.re === 0 && r.fix.abyss < 50 && r.fix.gems < 1500 && r.fix.cash < 5e6, JSON.stringify([r.fix.lvl, r.fix.gems, r.fix.cash, r.fix.abyss])); assert.equal(r.fix.inv.length, 2); assert.ok(r.fix.stats.kills >= 22, 'o que era de verdade fica');
  const m = await call('me', null, a.token); assert.deepEqual(m.save, r.fix); const z = await put(r.fix, 2, a.token); assert.equal(z.rev, 3); assert.equal(z.fix, undefined); const l = log.split('\n').find(l => l.startsWith('ajuste ' + a.id)); assert.ok(l); assert.ok(!log.includes('Esperto') && !log.includes(a.token));
});
test('versão antiga do jogo não grava por cima', async () => {
  const a = await reg('Velho'); for (const v of [undefined, '2.1.0', 2, '', '3.0.0', '3.5.1', '3.7.1', '5.7.5', '6.0.0', '6.1.0', '7.0.0', '7.0.1', '8.0.0', '8.0.1', '3.5'] ) { const r = await call('save', { save: a.save, rev: 1, v }, a.token); if (v === VERSION) continue; assert.equal(r.s, 426); assert.match(r.err, /atualizado/); } assert.equal((await call('me', null, a.token)).rev, 1); assert.equal((await put(a.save, 1, a.token, '8.0.2')).rev, 2); assert.equal((await put(a.save, 2, a.token, '10.1.0')).rev, 3);
});
test('visitante: certificado e progresso levado para a conta', async () => {
  const c = await call('guest', {}); assert.match(c.cert, /^[0-9a-z]+\.[\w-]{43}$/); const S = R.newSave('v'); hunt(S, 2); const a = await reg('Levou', S, c.cert); assert.equal(a.save.lvl, S.lvl); assert.equal(a.save.stats.kills, 44); assert.equal(a.fix, undefined);
  const F = R.newSave('f'); F.lvl = 80; F.rank = 6; F.gems = 9e5; const b = await reg('Colado', F, c.cert); assert.ok(b.save.lvl < 5 && b.save.rank === 0 && b.save.gems < 1e3); assert.ok(b.notes.includes('nivel')); assert.deepEqual(b.fix, b.save);
  const w = certify('k', 1e12); assert.equal(certTime('k', w), 1e12); for (const z of [w.slice(0, -1) + (w.endsWith('A') ? 'B' : 'A'), 'x', '', undefined, 5, w.replace('.', '1.')]) assert.equal(certTime('k', z), null); assert.equal(certTime('outra', w), null);
  // certificado mexido não vale; visitante antigo, sem certificado, leva o que cabe no tempo de jogo dele
  const old = '1' + c.cert.slice(1), G = R.newSave('g'); hunt(G, 100); G.stats.time = 6000; for (const [n, cert] of [['Falso', old], ['SemProva', undefined]]) { const x = await reg(n, G, cert); assert.equal(x.s, 200, x.err); assert.equal(x.save.lvl, G.lvl); assert.equal(x.notes, undefined); }
});
test('hora do servidor em toda resposta', async () => { for (const p of ['/api/status', '/api/me', '/api/nada']) { const t = +(await fetch(U + p)).headers.get('x-game-time'); assert.ok(Math.abs(t - Date.now()) < 2000, p); } });
test('cópias: lista, volta uma vez, não devolve recompensa paga', async () => {
  const a = await reg('Memoria'); let S = hunt(a.save); assert.equal((await put(S, 1, a.token)).rev, 2); await db(async s => { const b = await s.bucket(a.id); await s.setBucket(a.id, { ...b, at: b.at - 72e5, snap: 0 }); }); S = hunt(structuredClone(S), 3); R.rollDaily(S); S.daily.q[0].done = 1; S.daily.q[0].n = 99; S.ran = ['so-x']; const r = await put(S, 2, a.token); assert.equal(r.rev, 3); assert.equal(r.fix, undefined);
  assert.equal((await call('history')).s, 401); const h = await call('history', null, a.token); assert.equal(h.list.length, 1); assert.deepEqual(Object.keys(h.list[0]).sort(), ['at', 'id', 'lvl', 'power', 'rank', 're']); assert.equal(typeof h.list[0].at, 'number'); assert.equal(h.next, 0);
  assert.equal((await call('restore', { id: 'nada' }, a.token)).s, 404); const other = await reg('Curioso'); assert.equal((await call('restore', { id: h.list[0].id }, other.token)).s, 404, 'cópia de outra conta');
  const v = await call('restore', { id: h.list[0].id }, a.token); assert.equal(v.s, 200); assert.equal(v.rev, 4); assert.equal(v.save.stats.kills, 22); assert.equal(v.save.daily.q[0].done, 1); assert.deepEqual(v.save.ran, ['so-x']); const h2 = await call('history', null, a.token); assert.ok(h2.next > Date.now()); assert.ok(h2.list.some(c => c.lvl === S.lvl), 'o estado de antes também ficou guardado'); assert.equal((await call('restore', { id: h2.list[0].id }, a.token)).s, 429);
  // o aparelho que ficou para trás com progresso de verdade ainda pode ser o escolhido
  const w = await put(hunt(structuredClone(S)), 4, a.token); assert.equal(w.rev, 5); assert.equal(w.fix, undefined);
});
test('boss da semana: guarda só o melhor, recusa tempo impossível', async () => {
  const [a, b] = await Promise.all([reg('Rapida'), reg('Calmo')]); assert.equal((await call('week', { ms: 40000 })).s, 401); for (const ms of [500, -1, 'x', null, 1e9]) assert.equal((await call('week', { ms }, a.token)).s, 400); const r = await call('week', { ms: 41234.4 }, a.token); assert.equal(r.s, 200); assert.equal(r.w, R.week()); assert.ok(r.end > Date.now()); assert.equal((await call('week', { ms: 30000 }, a.token)).s, 429); await call('week', { ms: 35000 }, b.token);
  await db(s => s.setWeek(a.id, R.week(), 60000, 'Rapida', {})); await db(s => s.setWeek(b.id, R.week() - 1, 33000, 'Calmo', {})); let t = await call('week'); assert.deepEqual(t.top.map(x => [x.name, x.ms]), [['Calmo', 35000], ['Rapida', 41234]]); assert.equal(t.top[0].card.lvl, 1); assert.equal(t.last.name, 'Calmo'); await db(s => s.setWeek(a.id, R.week(), 20000, 'Rapida', { lvl: 1 })); t = await call('week'); assert.equal(t.top[0].name, 'Rapida');
  await call('delete', { pass: 'segredo1' }, a.token); t = await call('week'); assert.deepEqual(t.top.map(x => x.name), ['Calmo']);
});
test('ranking: quem renasceu não despenca', async () => {
  const L = [['Segunda', { re: 1, lvl: 3, rank: 0 }], ['Trono', { re: 2, lvl: 200, rank: 13 }], ['Topo1', { lvl: 130, rank: 8 }], ['Terceira', { re: 2, lvl: 2, rank: 0 }], ['Quase', { lvl: 129, rank: 8 }], ['Ouro', { lvl: 129, rank: 7 }]], ids = {};
  for (const [n, o] of L) { const a = await reg(n), S = R.cleanSave({ ...a.save, ...o, abyss: n === 'Quase' ? 90 : 0 }, n); ids[n] = a; assert.ok(await db(s => s.save(a.id, 1, S, R.publicCard(S)))); }
  const order = async by => (await call('top?by=' + by)).top.map(c => c.name).filter(n => ids[n]); const o = await order('power'); assert.deepEqual(new Set(o.slice(0, 2)), new Set(['Trono', 'Terceira'])); assert.equal(o[2], 'Segunda'); const T = (await call('top?by=power')).top; for (let i = 1; i < T.length; i++) assert.ok(T[i - 1].re > T[i].re || (T[i - 1].re === T[i].re && T[i - 1].power >= T[i].power), 'na mesma vida, vale só o poder'); assert.equal((await order('abyss'))[0], 'Quase'); const card = (await call('top?by=power')).top.find(c => c.name === 'Trono'); assert.deepEqual([card.re, card.rank, card.lvl], [2, 13, 200]);
  // conta nova que já chega com progresso de visitante entra no lugar certo, sem esperar o próximo save
  const S = R.newSave('v'); hunt(S, 100); S.stats.time = 6000; const v = await reg('Chegou', S); assert.ok(v.save.lvl > 5); assert.equal((await db(s => s.byId(v.id))).lvl, v.save.lvl);
});
test('Renascer, travessia e trono pela nuvem; quem inventa volta ao que era', async () => {
  const a = await reg('Fenix'); let rev = 1; const at = async o => { const S = R.cleanSave({ ...a.save, ...o }, 'Fenix'); rev = await db(s => s.save(a.id, rev, S, R.publicCard(S))); await rich(a.id); return S; }, send = async (S, f) => { const q = structuredClone(S); f(q); const r = await put(q, rev, a.token); assert.equal(typeof r.rev, 'number', r.err); rev = r.rev; return r; }, win = q => { q.stats.bosses++; q.stats.kills++; q.stats.time += 40; };
  let S = await at({ lvl: 60, rank: 5, cash: 5e5 }), r = await send(S, q => { q.lvl = 130; q.rank = 8; R.reborn(q); }); assert.ok(r.notes.includes('nivel')); assert.deepEqual([r.fix.re, r.fix.lvl, r.fix.rank, r.fix.cash], [0, 60, 5, 5e5]);
  S = await at({ lvl: 130, rank: 8, cash: 9e6 }); r = await send(S, q => assert.ok(R.reborn(q))); assert.equal(r.fix, undefined, String(r.notes)); let m = (await call('me', null, a.token)).save; assert.deepEqual([m.re, m.lvl, m.rank, m.cash], [1, 1, 0, 0]); assert.ok(m.past);
  S = await at({ re: 1, lvl: 130, rank: 8 }); r = await send(S, q => { q.flags.limiar = 1; R.reborn(q); }); assert.ok(r.notes.includes('rank')); assert.equal(r.fix.re, 1); S = await at({ re: 1, lvl: 130, rank: 8 }); r = await send(S, q => { win(q); q.flags.limiar = 1; assert.ok(R.reborn(q)); }); assert.equal(r.fix, undefined, String(r.notes));
  S = await at({ re: 2, lvl: 130, rank: 8 }); r = await send(S, q => assert.ok(R.cross(q))); assert.equal(r.fix, undefined, String(r.notes)); r = await send((await call('me', null, a.token)).save, q => { q.rank = 13; q.lvl = 200; q.flags.trono = 1; q.shadows.push({ id: 'v', b: 'voce', lv: 1, star: 0 }); }); assert.ok(r.notes.includes('rank')); assert.equal(r.fix.rank, 9); assert.ok(!r.fix.flags.trono && !r.fix.shadows.some(z => z.b === 'voce'));
  S = await at({ re: 2, lvl: 200, rank: 13, portals: { 13: { c: 8, n: 0, best: 70 } } }); r = await send(S, q => { win(q); assert.ok(R.crown(q)); }); assert.equal(r.fix, undefined, String(r.notes)); m = (await call('me', null, a.token)).save; assert.equal(m.flags.trono, 1); assert.ok(m.shadows.some(z => z.b === 'voce'));
  const h = await call('history', null, a.token); assert.ok(h.list.every(c => Number.isInteger(c.re)));
});
test('apagar a conta leva tudo junto', async () => {
  const a = await reg('Some'); hunt(a.save); await put(a.save, 1, a.token); await db(async s => { await s.setBucket(a.id, { cred: 1, at: 1 }); await s.keepCopy({ id: a.id, seen: Date.now(), lvl: 1, hrank: 0, power: 1, save: '{}' }, 5); await s.addPay(a.id, 'co-1', { exp: 1 }); await s.setWeek(a.id, 5, 99999, 'Some', {}); }); assert.equal((await call('delete', { pass: 'segredo1' }, a.token)).s, 200);
  await db(async s => { assert.equal(await s.bucket(a.id), undefined); assert.deepEqual(await s.copies(a.id), []); assert.equal(await s.pay(a.id, 'co-1'), undefined); assert.deepEqual(await s.topWeek(5), []); });
});
test('banco: cópias antigas somem e o esquema 2.x abre sem perder nada', async () => {
  const f = join(dir, 'velho.db'), { DatabaseSync } = await import('node:sqlite'), S = R.newSave('Veterano'); Object.assign(S, { lvl: 90, rank: 7, cash: 5e6, gems: 900 }); const o = structuredClone(S); for (const k of ['re', 'col', 'sets', 'ran', 'wk']) delete o[k];
  const d = new DatabaseSync(f); d.exec("CREATE TABLE hunters (id TEXT PRIMARY KEY, login TEXT UNIQUE NOT NULL, name TEXT NOT NULL, pass TEXT NOT NULL, recov TEXT NOT NULL, save TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1, lvl INTEGER NOT NULL DEFAULT 1, hrank INTEGER NOT NULL DEFAULT 0, power BIGINT NOT NULL DEFAULT 0, abyss INTEGER NOT NULL DEFAULT 0, card TEXT NOT NULL DEFAULT '{}', created BIGINT NOT NULL, seen BIGINT NOT NULL); CREATE TABLE sessions (hash TEXT PRIMARY KEY, uid TEXT NOT NULL, exp BIGINT NOT NULL)");
  const { hashPass } = await import('../server/auth.js'); d.prepare('INSERT INTO hunters (id,login,name,pass,recov,save,rev,lvl,hrank,created,seen) VALUES (?,?,?,?,?,?,?,?,?,?,?)').run('u1', 'veterano', 'Veterano', await hashPass('segredo1'), 'x', JSON.stringify(o), 7, 90, 7, Date.now() - 9e8, Date.now() - 1000); d.close();
  const P2 = PORT + 1, env = { ...process.env, PORT: P2, SQLITE_FILE: f, DRAIN_MS: 100 }; delete env.DATABASE_URL; const s2 = spawn(process.execPath, ['--no-warnings', fileURLToPath(new URL('../server/index.js', import.meta.url))], { env }); await new Promise(r => s2.stdout.once('data', r));
  const c2 = async (p, o, t) => (await fetch(`http://127.0.0.1:${P2}/api/${p}`, { method: o ? 'POST' : 'GET', headers: t ? { authorization: 'Bearer ' + t } : {}, body: o && JSON.stringify(o) })).json();
  try { const a = await c2('login', { user: 'veterano', pass: 'segredo1' }); assert.equal(a.save.lvl, 90); assert.equal(a.save.cash, 5e6); assert.equal(a.rev, 7); const N = structuredClone(a.save); hunt(N, 60); N.cash += 5e7; N.stats.time += 7200; N.stats.kills += 3000; const r = await c2('save', { save: N, rev: 7, v: VERSION }, a.token); assert.equal(r.rev, 8); assert.equal(r.fix, undefined, 'primeiro save de conta antiga tem crédito de sobra: ' + r.notes); } finally { const gone = new Promise(r => s2.once('exit', r)); s2.kill('SIGTERM'); await gone; }
  for (let i = 0; i < 2; i++) { const s = await openStore(null, f), u = await s.byId('u1'); assert.equal(u.re, 0); assert.equal((await s.top('power'))[0].name, 'Veterano'); await s.keepCopy(u, 5); assert.equal((await s.copies('u1'))[0].re, 0); await s.close(); } // a coluna nova entra uma vez só
  const m = await openStore(null, ':memory:'), now = Date.now(); for (let h = 0; h < 24 * 20; h += 0.5) await m.keepCopy({ id: 'z', seen: now - (24 * 20 - h) * 36e5, lvl: 1, hrank: 0, power: 1, save: '{}' }, 5, now - (24 * 20 - h) * 36e5); await m.keepCopy({ id: 'z', seen: now, lvl: 1, hrank: 0, power: 1, save: '{}' }, 5, now); const L = await m.copies('z'), day = L.filter(c => now - c.at < 864e5).length; assert.ok(day >= 23 && day <= 25, 'último dia ' + day); assert.ok(L.length - day >= 12 && L.length - day <= 15, 'dias ' + (L.length - day)); assert.equal(await m.secret(), await m.secret()); assert.match(await m.secret(), /^[0-9a-f]{64}$/); await m.close();
});
test('grupo: o saque confirmado vale uma vez e traz o id da partida', async () => {
  const [A, B] = await Promise.all([reg('Pago'), reg('Dupla')]), a = new Cli(A.token), b = new Cli(B.token); await Promise.all([a.get('hi'), b.get('hi')]); a.send({ t: 'create', mode: 'portal', tier: 0 }); const { code } = await a.get('room'); b.send({ t: 'join', code }); await a.get('room', m => m.m.length === 2); b.send({ t: 'ready', v: true }); await a.get('room', m => m.m.every(p => p.ready)); a.send({ t: 'start' });
  const [ra, rb] = await Promise.all([a.get('run'), b.get('run')]); assert.match(ra.rid, /^co-/); assert.equal(ra.rid, rb.rid); b.send({ t: 'leave' }); await b.get('left'); a.ws.close(); b.ws.close(); await sleep(100); await db(async s => { assert.ok(await s.pay(B.id, rb.rid)); await s.dropPay(B.id, rb.rid); });
  // um saque grande guardado pelo servidor cobre um salto que o tempo sozinho não cobriria
  await db(s => s.addPay(A.id, 'co-grande', { exp: 1e5, cash: 5e5, ess: 100, items: 2, kills: 300, bosses: ['primeiro'], floors: 40, depth: 45, secs: 400 })); const S = structuredClone(A.save); R.addExp(S, 1e5); S.cash += 5e5; S.stats.kills += 300; S.stats.time += 400; S.stats.bosses++; const no = await put(S, 1, A.token); assert.ok(no.notes?.includes('nivel'), 'sem o id não vale'); S.ran = ['co-grande']; const ok = await put(S, 2, A.token); assert.equal(ok.fix, undefined, String(ok.notes)); assert.equal((await call('me', null, A.token)).save.lvl, S.lvl); assert.equal(await db(s => s.pay(A.id, 'co-grande')), undefined, 'usado uma vez');
});

// ---------- o cliente de verdade (app.js), com um armazenamento de mentira ----------
const mem = new Map(); globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const real = globalThis.fetch; let net = true; const tab = async n => { const m = await import('../public/js/app.js?aba=' + n); return m; };
globalThis.fetch = (u, o) => typeof u === 'string' && u.startsWith('api/') ? net ? real(U + '/' + u, o) : Promise.reject(new Error('sem rede')) : real(u, o);
test('cliente: visitante, conta, ajuste, duas abas e partida paga uma vez', async () => {
  const g = await tab(1), A = g.A; g.start('Visita'); assert.equal(await g.probe(), true); await sleep(80); assert.ok(mem.get('sh.cert'), 'pegou o certificado'); hunt(A.S); g.commit(); assert.equal(g.canImport(), true); const code = g.exportCode();
  let notes = null, others = 0, old = 0; A.onFix = n => { notes = n; }; A.onOtherTab = () => others++; A.onOld = () => old++; await g.register('Cliente', 'segredo1', true); assert.equal(A.S.stats.kills, 22); assert.equal(notes, null); assert.equal(g.canImport(), false); assert.equal(g.importCode(code), false);
  // ajuste do servidor: adota, avisa uma vez, para de enviar
  A.S.cash = 1e12; g.commit(); assert.equal(await g.flush(), true); assert.ok(notes.includes('cash')); assert.ok(A.S.cash < 1e6); assert.equal(A.acc.dirty, 0); assert.equal(A.sync, 'cloud'); assert.equal(JSON.parse(mem.get('sh.save.' + A.acc.id)).cash, A.S.cash);
  // progresso feito enquanto o envio ia e voltava não se perde nem entra em laço
  notes = null; A.S.gems = 1e9; g.commit(); const p = g.push(); hunt(A.S); g.commit(); await p; await sleep(1500); assert.equal(A.S.stats.kills, 44); assert.ok(A.S.gems < 1e4); assert.equal(A.acc.dirty, 0); const rev = A.acc.rev; await sleep(1200); assert.equal(A.acc.rev, rev, 'sem laço');
  await rich(A.acc.id);
  // partida interrompida: só uma aba recebe, e só uma vez
  const rid = g.newRun(); assert.equal(g.keepRun({ o: { mode: 'portal' }, loot: { kills: {} } }), rid); assert.equal(g.keepRun({ o: { mode: 'portal' }, loot: { kills: {} } }), rid, 'mesma partida, mesmo id'); assert.equal(await g.takeRun(), null, 'a partida desta aba ainda está viva'); const h = await tab(2), t3 = await tab(3); h.load(); t3.load(); assert.equal(h.A.S.stats.kills, 44); const got = await Promise.all([h.takeRun(), t3.takeRun()]); assert.equal(got.filter(Boolean).length, 1); assert.equal(got.find(Boolean).rid, rid); assert.equal(await h.takeRun(), null);
  assert.equal(h.paid(rid), false); assert.equal(h.markPaid(rid), true); assert.equal(h.markPaid(rid), false); assert.equal(h.paid(rid), true); hunt(h.A.S); h.commit(); mem.set('sh.run', JSON.stringify({ rid, own: 'save.' + A.acc.id, loot: { kills: {} } })); assert.equal(await h.takeRun(), null, 'já paga'); assert.equal(mem.has('sh.run'), false);
  // esta aba ficou para trás: não grava por cima e avisa uma vez
  A.S.cash = 1; g.commit(); g.commit(); assert.equal(others, 1); assert.equal(A.stale, true); assert.equal(await g.push(), false); assert.equal(JSON.parse(mem.get('sh.save.' + A.acc.id)).stats.kills, 66); await h.flush(); g.takeOver(); assert.equal(A.S.stats.kills, 66); assert.equal(A.stale, false); g.commit(); assert.equal(others, 1); assert.equal(await g.flush(), true, A.sync); A.S.saved++;
  // semana sem conexão: guarda o melhor e manda depois
  net = false; assert.equal(await g.sendWeek(50000), null); assert.equal(await g.sendWeek(45000), null); assert.equal(await g.sendWeek(60000), null); assert.equal(JSON.parse(mem.get('sh.week')).ms, 45000); net = true; await g.sendWeek(); assert.equal(mem.has('sh.week'), false); assert.ok((await g.weekTop()).top.some(c => c.name === 'Cliente' && c.ms === 45000)); assert.ok(Array.isArray((await g.history()).list));
  // jogo desatualizado: fica tudo no aparelho e a sessão continua
  globalThis.fetch = (u, o) => String(u).startsWith('api/save') ? Promise.resolve(new Response('{"err":"O jogo foi atualizado"}', { status: 426 })) : real(U + '/' + u, o); hunt(A.S); g.commit(); assert.equal(await g.push(), false); assert.equal(A.sync, 'old'); assert.equal(old, 1); assert.ok(A.acc && A.S); assert.equal(A.acc.dirty, 1); assert.equal(JSON.parse(mem.get('sh.save.' + A.acc.id)).stats.kills, 88);
  globalThis.fetch = real;
});
test('cliente: relógio segue o servidor e as missões não se perdem', async () => {
  mem.clear(); R.clock.off = 0; const g = await tab(4), A = g.A; g.start('Relogio'); const go = ms => { globalThis.fetch = async () => new Response('{"ok":true}', { headers: { 'X-Game-Time': String(Date.now() + ms) } }); return g.api('status'); };
  await go(1500); assert.equal(R.clock.off, 0, 'diferença pequena não mexe'); await go(-3 * 864e5); assert.ok(Math.abs(R.clock.off + 3 * 864e5) < 500); A.S.daily.q[0].n = 7; const q = A.S.daily.q.map(z => z.k); assert.equal(A.S.daily.d, R.today()); await go(-5 * 864e5); assert.equal(A.S.daily.d, R.today()); assert.deepEqual(A.S.daily.q.map(z => z.k), q); assert.equal(A.S.daily.q[0].n, 7, 'relógio voltou: o andamento fica');
  await go(864e5); assert.equal(A.S.daily.q[0].n, 0, 'dia novo de verdade'); assert.equal(JSON.parse(mem.get('sh.clock')).off, R.clock.off); mem.set('sh.clock', JSON.stringify({ off: 0, last: Date.now() + 5e8 })); R.clock.off = 0; await tab(5); assert.ok(R.now() >= Date.now() + 4.9e8, 'sem internet o relógio não anda para trás'); R.clock.off = 0; globalThis.fetch = real;
});

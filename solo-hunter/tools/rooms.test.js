// Salas sem rede: quem cai no fim da luta ainda recebe o saque.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, cleanSave, publicCard, nights } from '../public/js/rules.js';
import { onMessage, attach, detach, drain, loop, rooms, coLoot, coDone } from '../server/rooms.js';

const db = {}, store = { byId: async id => db[id], save: async () => 2, addPay: async (id, rid, l) => { (db.pays ||= []).push([id, rid, l]); } };
const mk = (id, o) => { const S = cleanSave({ ...newSave(id), ...o }, id); db[id] = { id, name: id, save: JSON.stringify(S), card: JSON.stringify(publicCard(S)), rev: 1 }; return conn(id); };
const conn = id => { const c = { id, realm: 'alvorada', card: JSON.parse(db[id].card), nights: nights(cleanSave(JSON.parse(db[id].save), id)), room: null, ready: false, got: [] }; c.ws = { readyState: 1, bufferedAmount: 0, send: s => c.got.push(JSON.parse(s)), close() {} }; return c; };
const spin = async (f, ms = 4000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('demorou'); loop(); await new Promise(r => setTimeout(r, 10)); } };

test('caiu, a luta acabou, voltou: recebe o resultado e continua sem sala presa', async () => {
  const a = mk('a'), b = mk('b'); attach(a); attach(b); await onMessage(a, { t: 'create', mode: 'portal', tier: 0 }, store); const code = a.room.code; await onMessage(b, { t: 'join', code }, store); await onMessage(b, { t: 'ready', v: true }, store); await onMessage(a, { t: 'start' }, store);
  const r = a.room; assert.ok(r.run); await spin(() => r.tick > 5); detach(b); assert.equal(r.run.players[1].auto, true); r.run.players[1].loot.cash = 77; r.run.state = 'won'; await spin(() => !r.run);
  assert.ok(a.got.some(m => m.t === 'end' && m.won)); assert.equal(r.m.size, 1); const b2 = conn('b'); attach(b2); const end = b2.got.find(m => m.t === 'end'); assert.equal(end?.l.cash, 77); assert.equal(b2.room, null);
  // o id da partida é o mesmo no começo, no fim e no resultado guardado para quem caiu; o saque confirmado vale uma vez
  const rid = a.got.find(m => m.t === 'run').rid; assert.match(rid, /^co-[\w-]{12}$/); assert.equal(a.got.find(m => m.t === 'end').rid, rid); assert.equal(end.rid, rid); assert.equal(coLoot('b', rid).cash, 77); assert.deepEqual(db.pays.map(p => p[0]).sort(), ['a', 'b']); assert.ok(db.pays.every(p => p[1] === rid)); coDone('b', rid); assert.equal(coLoot('b', rid), null); assert.ok(coLoot('a', rid)); assert.equal(coLoot('b', 'co-outro'), null); assert.equal(coLoot('zé', rid), null);
  await onMessage(a, { t: 'leave' }, store); assert.equal(rooms.size, 0); detach(a); detach(b2);
});
test('dono sai: a coroa passa e a sala vazia some', async () => {
  const a = mk('c'), b = mk('d'); attach(a); attach(b); await onMessage(a, { t: 'create' }, store); const r = a.room; await onMessage(b, { t: 'join', code: r.code }, store); await onMessage(a, { t: 'kick', id: 'd' }, store); assert.equal(b.room, null); await onMessage(b, { t: 'quick' }, store); assert.equal(b.room, r); await onMessage(a, { t: 'leave' }, store); assert.equal(r.host, 'd'); await onMessage(b, { t: 'leave' }, store); assert.equal(rooms.size, 0); detach(a); detach(b);
});
test('quem sai no meio leva só o que juntou até ali, uma vez', async () => {
  const a = mk('g'), b = mk('h'); attach(a); attach(b); await onMessage(a, { t: 'create', mode: 'portal', tier: 0 }, store); const r = a.room; await onMessage(b, { t: 'join', code: r.code }, store); await onMessage(b, { t: 'ready', v: true }, store); await onMessage(a, { t: 'start' }, store); const { rid } = r;
  r.run.players[1].loot.cash = 30; assert.equal(coLoot('h', rid).cash, 30, 'ainda lutando: vale o que está na sala'); await onMessage(b, { t: 'leave' }, store); r.run.players[1].loot.cash = 900; assert.equal(coLoot('h', rid).cash, 30); r.run.state = 'won'; await spin(() => !r.run); assert.equal(coLoot('h', rid).cash, 30); assert.equal(db.pays.filter(p => p[0] === 'h' && p[1] === rid).length, 1);
  await onMessage(b, { t: 'join', code: r.code }, store); await onMessage(b, { t: 'ready', v: true }, store); await onMessage(a, { t: 'start' }, store); assert.notEqual(r.rid, rid, 'cada luta tem o seu id'); await onMessage(a, { t: 'leave' }, store); await onMessage(b, { t: 'leave' }, store); assert.equal(rooms.size, 0);
});
test('Outro Lado em grupo: entra até a região V, o marco vai no retrato da luta e cada um ouve o que falta', async () => {
  const a = mk('r1', { re: 2, rank: 11, lvl: 165 }), b = mk('r2', { re: 2, rank: 9, lvl: 140 }), c = mk('r3', { rank: 5, lvl: 60 }), last = x => x.got.filter(m => m.t === 'err').at(-1)?.m; for (const x of [a, b, c]) attach(x);
  for (const [x, tier, m] of [[a, 13, 'Exige domínio V'], [a, 99, 'Exige domínio V'], [b, 10, 'Exige domínio II'], [c, 9, 'Exige domínio I'], [c, 8, 'Você precisa ser rank N']]) { await onMessage(x, { t: 'create', mode: 'portal', tier }, store); assert.equal(last(x), m); assert.equal(x.room, null); }
  // entrada rápida: sem sala aberta cria no rank de quem pediu; com sala, entra na mais alta que ele alcança
  await onMessage(a, { t: 'quick' }, store); const r = a.room; assert.equal(r.tier, 11); await onMessage(b, { t: 'quick' }, store); assert.notEqual(b.room, r); assert.equal(b.room.tier, 9); await onMessage(b, { t: 'join', code: r.code }, store); assert.equal(last(b), 'Essa sala exige domínio III'); await onMessage(c, { t: 'join', code: b.room.code }, store); assert.equal(last(c), 'Essa sala exige domínio I'); await onMessage(c, { t: 'quick' }, store); assert.equal(c.room.tier, 5); await onMessage(b, { t: 'join', code: c.room.code }, store); assert.equal(b.room, c.room);
  await onMessage(c, { t: 'set', mode: 'portal', tier: 9 }, store); assert.equal(last(c), 'Alguém do grupo ainda não chegou ao domínio I'); assert.equal(c.room.tier, 5); await onMessage(b, { t: 'leave' }, store); await onMessage(c, { t: 'leave' }, store);
  await onMessage(a, { t: 'set', mode: 'portal', tier: 9 }, store); await onMessage(b, { t: 'quick' }, store); assert.equal(b.room, r, 'região aberta para quem está nela'); await onMessage(b, { t: 'ready', v: true }, store);
  const old = db.r2.save; db.r2.save = JSON.stringify(newSave('r2')); await onMessage(a, { t: 'start' }, store); assert.equal(last(a), 'r2 ainda não chegou ao domínio I'); assert.equal(r.run, null); db.r2.save = old;
  await onMessage(a, { t: 'start' }, store); const run = a.got.find(m => m.t === 'run'); assert.equal(run.tier, 9); assert.equal(run.waves, 3); const P = r.run.players, stay = () => { if (r.run?.obj) for (const p of P) { p.x = r.run.obj.x; p.y = r.run.obj.y; p.hp = p.max; } }; await spin(() => { stay(); return a.got.some(m => m.t === 's' && m.o && m.o[4] > 0.2); }, 9000);
  const o = a.got.filter(m => m.t === 's' && m.o).at(-1).o; assert.equal(o.length, 6); assert.equal(o[0], 0, 'a região I é a primeira'); assert.ok(o.every(Number.isFinite)); assert.equal(o[3], 78); assert.ok(o[4] <= 1 && [0, 1].includes(o[5])); assert.deepEqual(b.got.filter(m => m.t === 's' && m.o).at(-1).o.length, 6);
  r.run.obj = null; const n = a.got.length; await spin(() => a.got.slice(n).some(m => m.t === 's')); assert.equal(a.got.slice(n).find(m => m.t === 's').o, 0); r.run.state = 'won'; await spin(() => !r.run); assert.ok(b.got.some(m => m.t === 'end' && m.won)); for (const x of [a, b]) await onMessage(x, { t: 'leave' }, store); assert.equal(rooms.size, 0); for (const x of [a, b, c]) detach(x);
});
test('Pesadelo em grupo: só entra quem venceu a região no Normal, e a luta é de Pesadelo para todos', async () => {
  const w = (n = 0) => ({ rank: 3, lvl: 45, portals: { 0: { c: 2, n, best: 60 }, 2: { c: 1, n: 0, best: 60 } } }), a = mk('n1', w(9)), b = mk('n2', w()), c = mk('n3', { rank: 3, lvl: 45 }), last = x => x.got.filter(m => m.t === 'err').at(-1)?.m; for (const x of [a, b, c]) attach(x);
  await onMessage(c, { t: 'create', mode: 'portal', tier: 0, night: 1 }, store); assert.equal(c.room, null); assert.equal(last(c), 'Pesadelo: vença Caverna dos Goblins no Normal primeiro');
  await onMessage(a, { t: 'create', mode: 'portal', tier: 0, night: 1 }, store); const r = a.room; assert.equal(r.night, 1); await onMessage(c, { t: 'join', code: r.code }, store); assert.equal(c.room, null); await onMessage(c, { t: 'quick' }, store); assert.notEqual(c.room, r); assert.equal(c.room.night, 0); await onMessage(c, { t: 'leave' }, store);
  await onMessage(b, { t: 'join', code: r.code }, store); assert.equal(b.room, r); await onMessage(a, { t: 'set', mode: 'portal', tier: 1, night: 1 }, store); assert.equal(last(a), 'Alguém do grupo ainda não venceu esta região no Normal'); assert.equal(r.tier, 0); await onMessage(a, { t: 'set', mode: 'abyss', night: 1 }, store); assert.equal(r.night, 0, 'só portal tem Pesadelo'); await onMessage(a, { t: 'set', mode: 'portal', tier: 0, night: 1 }, store);
  await onMessage(b, { t: 'ready', v: true }, store); await onMessage(a, { t: 'start' }, store); assert.equal(r.run.night, 1); assert.deepEqual(r.run.players.map(p => !!p.owe), [true, false], 'a décima vitória é de cada um'); for (const x of [a, b]) assert.equal(x.got.find(m => m.t === 'run').night, 1);
  r.run.state = 'won'; await spin(() => !r.run); for (const x of [a, b]) await onMessage(x, { t: 'leave' }, store); assert.equal(rooms.size, 0); for (const x of [a, b, c]) detach(x);
});
test('atualização do servidor: quem luta recebe o saque e ninguém começa outra', async () => {
  const a = mk('e'), b = mk('f'); attach(a); attach(b); await onMessage(a, { t: 'create', mode: 'portal', tier: 0 }, store); const r = a.room; await onMessage(b, { t: 'join', code: r.code }, store); await onMessage(b, { t: 'ready', v: true }, store); await onMessage(a, { t: 'start' }, store);
  r.run.players[0].loot.cash = 55; const d = drain(300); await spin(() => !r.run); await d; const end = a.got.find(m => m.t === 'end'); assert.equal(end.l.cash, 55); assert.match(end.note, /atualizado/); assert.ok(b.got.some(m => m.t === 'end')); assert.ok(a.got.some(m => m.t === 'err' && /Atualização/.test(m.m)));
  await onMessage(b, { t: 'ready', v: true }, store); await onMessage(a, { t: 'start' }, store); assert.equal(r.run, null); await onMessage(a, { t: 'leave' }, store); await onMessage(b, { t: 'leave' }, store);
});

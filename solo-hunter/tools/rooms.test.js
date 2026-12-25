// Salas sem rede: quem cai no fim da luta ainda recebe o saque.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, publicCard } from '../public/js/rules.js';
import { onMessage, attach, detach, loop, rooms } from '../server/rooms.js';

const db = {}, store = { byId: async id => db[id], save: async () => 2 };
const mk = id => { const S = newSave(id); db[id] = { id, name: id, save: JSON.stringify(S), card: JSON.stringify(publicCard(S)), rev: 1 }; return conn(id); };
const conn = id => { const c = { id, realm: 'alvorada', card: publicCard(newSave(id)), room: null, ready: false, got: [] }; c.ws = { readyState: 1, bufferedAmount: 0, send: s => c.got.push(JSON.parse(s)), close() {} }; return c; };
const spin = async (f, ms = 4000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('demorou'); loop(); await new Promise(r => setTimeout(r, 10)); } };

test('caiu, a luta acabou, voltou: recebe o resultado e continua sem sala presa', async () => {
  const a = mk('a'), b = mk('b'); attach(a); attach(b); await onMessage(a, { t: 'create', mode: 'portal', tier: 0 }, store); const code = a.room.code; await onMessage(b, { t: 'join', code }, store); await onMessage(b, { t: 'ready', v: true }, store); await onMessage(a, { t: 'start' }, store);
  const r = a.room; assert.ok(r.run); await spin(() => r.tick > 5); detach(b); assert.equal(r.run.players[1].auto, true); r.run.players[1].loot.cash = 77; r.run.state = 'won'; await spin(() => !r.run);
  assert.ok(a.got.some(m => m.t === 'end' && m.won)); assert.equal(r.m.size, 1); const b2 = conn('b'); attach(b2); const end = b2.got.find(m => m.t === 'end'); assert.equal(end?.l.cash, 77); assert.equal(b2.room, null);
  await onMessage(a, { t: 'leave' }, store); assert.equal(rooms.size, 0); detach(a); detach(b2);
});
test('dono sai: a coroa passa e a sala vazia some', async () => {
  const a = mk('c'), b = mk('d'); attach(a); attach(b); await onMessage(a, { t: 'create' }, store); const r = a.room; await onMessage(b, { t: 'join', code: r.code }, store); await onMessage(a, { t: 'kick', id: 'd' }, store); assert.equal(b.room, null); await onMessage(b, { t: 'quick' }, store); assert.equal(b.room, r); await onMessage(a, { t: 'leave' }, store); assert.equal(r.host, 'd'); await onMessage(b, { t: 'leave' }, store); assert.equal(rooms.size, 0); detach(a); detach(b);
});

// Cliente do co-op: conexão, sala e uma cópia local da luta que o servidor comanda.
import * as D from './data.js';
import { makePlayer, movePlayer, moveShot, homeOn, startDodge, zoneLife, halts, MOVE, W, H } from './engine.js';
import { A, flush } from './app.js';
import { NET } from './version.js';
import { ruled, world, unpack } from './ruin.js';
import * as Q from './quest.js';
import { biomeOf } from './neofight.js';

const def = k => D.MOBS[k] || D.BOSSES[k], hyp = Math.hypot;
export const net = { ws: null, ready: false, room: null, rooms: [], pop: {}, id: null, err: '', run: null, lost: 0, tries: 0, on: {} };
let sendT = 0, tm = null, want = false, wait = null;

// O servidor manda as lutas compactadas numa linha contínua, uma mensagem por linha. Navegador sem suporte recebe em texto.
let canZip = false; try { new DecompressionStream('deflate-raw'); canZip = true; } catch { /* navegador antigo */ }
function unzip(line, fail) {
  const d = new DecompressionStream('deflate-raw'), w = d.writable.getWriter(), rd = d.readable.getReader(), T = new TextDecoder(); let rest = '';
  (async () => { for (;;) { const { done, value } = await rd.read(); if (done) return; const L = (rest + T.decode(value, { stream: true })).split('\n'); rest = L.pop(); for (const l of L) try { line(l); } catch (e) { setTimeout(() => { throw e; }); } } })().catch(fail);
  return { add: b => { w.write(new Uint8Array(b)).catch(fail); }, end: () => { w.abort().catch(() => {}); } };
}
net.open = () => {
  if (net.ws || !A.acc) return; want = true; net.err = ''; clearTimeout(tm);
  const u = new URL('ws', location.href); u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:'; let s;
  try { s = new WebSocket(u); } catch { net.err = 'Não consegui conectar ao servidor'; net.on.change?.(); return; }
  s.binaryType = 'arraybuffer'; let z = null; const take = d => { if (net.ws !== s) return; let m; try { m = JSON.parse(d); } catch { return; } H_[m.t]?.(m); }, bad = () => { if (net.ws === s) { canZip = false; s.close(); } }; // se falhar, volta sem compactar
  net.ws = s; const slow = setTimeout(() => s.close(), 12000);
  s.onopen = () => s.send(JSON.stringify({ t: 'hi', n: NET, token: A.acc?.token, realm: A.set.realm, ...(canZip ? { z: 1 } : {}) }));
  s.onmessage = e => { if (net.ws !== s) return; clearTimeout(slow); if (typeof e.data === 'string') take(e.data); else (z ||= unzip(take, bad)).add(e.data); };
  s.onclose = e => {
    clearTimeout(slow); z?.end(); if (net.ws !== s) return; net.ws = null; net.ready = false; if (!want) return;
    if ([4001, 4002, 4004].includes(e.code)) { want = false; net.err ||= e.code === 4004 ? 'Sua sessão expirou. Entre de novo' : 'Conexão encerrada'; drop(net.err); return; }
    const active = net.run || net.room; net.lost ||= Date.now();
    if (active ? Date.now() - net.lost < 26000 : net.tries < 3) { net.tries++; tm = setTimeout(net.open, active ? 1200 : 2500); net.on.change?.(); }
    else { net.err = 'O servidor não respondeu. Se ele estava dormindo, acorda em cerca de um minuto'; drop(active ? 'A conexão caiu' : ''); }
  };
};
function drop(m) { const was = net.run || net.room; net.room = null; if (net.run) { net.on.abort?.(m || 'A conexão caiu'); net.run = null; } if (was && m) net.on.toast?.(m, 'bad'); net.on.change?.(); }
net.close = () => { want = false; clearTimeout(tm); const s = net.ws; net.ws = null; net.ready = false; net.room = null; net.lost = net.tries = 0; net.err = ''; s?.close(); };
net.send = o => { if (net.ws?.readyState === 1) { net.ws.send(JSON.stringify(o)); return true; } return false; };
net.card = () => { if (net.ready) net.sync(); };
// O servidor lê o save da conta para montar o herói: salvar antes, avisar depois.
net.sync = async () => { await flush(); net.send({ t: 'card' }); };
net.back = () => net.lost && !net.ws;

const H_ = {
  hi(m) { net.ready = true; net.id = m.id; net.rooms = m.rooms; net.pop = m.pop; net.tries = 0; const was = net.room || net.run; net.lost = 0; clearTimeout(wait); if (was) wait = setTimeout(() => { if (net.stale) { net.stale = false; drop('A partida terminou sem você'); } }, 1500); net.stale = !!was; net.on.change?.(); net.onOpen?.(); },
  rooms(m) { net.rooms = m.l; net.pop = m.pop; net.on.change?.(1); },
  room(m) { net.stale = false; net.room = m; net.on.change?.(); },
  left(m) { net.room = null; if (net.run) { net.run = null; net.on.abort?.(''); } if (m.m) net.on.toast?.(m.m, 'bad'); net.on.change?.(); },
  err(m) { net.on.toast?.(m.m, m.k || 'bad'); }, bye(m) { net.err = m.m; },
  say(m) { net.on.say?.(m.id, D.PHRASES[m.i]); },
  run(m) { net.stale = false; net.run = mirror(m); net.on.run?.(net.run, m.me); },
  boons(m) { const r = net.run; if (r) { r.offers[net.id] = m.o; r.stT = m.s; r.state = 'bless'; } },
  s(m) { if (net.run) snap(net.run, m); },
  end(m) { net.stale = false; const r = net.run; net.run = null; net.on.end?.(m, r); }
};

function mirror(m) {
  const bio = m.mode === 'castle' ? D.CASTLES[m.castle].biome : m.mode === 'abyss' ? 8 : m.z ? biomeOf(m.z) : m.tier;
  const wx = !m.k && ruled({ mode: m.mode, biome: bio }) ? { wx: world(), fld: [] } : {};
  const r = {
    ...wx, ...(m.z ? { neo: m.z } : {}), rid: m.rid, mode: m.mode, tier: m.tier, castle: m.castle, mod: null, night: m.night || 0, co: true, n: m.players.length, biome: bio, ob: m.ob, waves: m.waves, floor: m.floor, wave: 0, state: 'ready', stT: 1, t: 0, me: m.me, n0: 0,
    players: m.players.map(p => Object.assign(makePlayer(p.id, p.name, p.look, p.st, p.slot), { x: p.x, y: p.y, tx: p.x, ty: p.y, bl: p.bl, gone: p.gone, remote: p.id !== m.me })),
    en: [], sh: [], shots: [], zones: [], orbs: [], ev: [], obj: null, offers: {}, boss: null, bossKey: null, off: 0, arena: m.arena || 0
  }; Q.unpack(r, m.k); r.host = net.room?.hostId; return r;
}

function snap(r, m) {
  if (m.n < r.n0) return; r.n0 = m.n; r.state = m.st; r.stT = m.sT; r.wave = m.w; r.floor = m.f; r.bossKey = m.bk; const o = m.o; r.obj = o ? { k: o[0], x: o[1], y: o[2], r: o[3], p: o[4], hot: o[5], n: o[6] || 0, of: o[7] || 0, at: o[8] || 0 } : null; unpack(r, m.q); Q.unpack(r, m.k);
  const E = new Map(r.en.map(e => [e.id, e])); r.en = m.e.map(a => {
    const [id, key, x, y, hp, max, fl, st, born, elite, z, fz, burn, ph, sc] = a; let e = E.get(id); if (!e) { const d = def(key); e = { id, key, m: d, x, y, r: d.r * sc, sc, boss: !!D.BOSSES[key], z }; }
    return Object.assign(e, { tx: x, ty: y, hp, max, fl, st, born, elite: elite || null, tz: z, fz, burn, ph });
  }); r.boss = m.b ? r.en.find(e => e.id === m.b) || null : null; r.boss2 = m.b2 ? r.en.find(e => e.id === m.b2) || null : null; for (const e of r.en) e.thing = e.m.ai === 'still' ? 1 : 0;
  for (const a of m.p) { const p = r.players.find(q => q.id === a[0]); if (!p) continue; const mine = p.id === r.me, [, x, y, fl, hp, max, shield, down, rev, gone, ultT, fren, focus, ifr, dmg, reign] = a; p.reign = reign || 0; p.tx = x; p.ty = y; Object.assign(p, { hp, max, shield, down: !!down, rev, gone: !!gone, ultT, fren, focus, ifr: Math.max(ifr, mine ? p.ifr : 0), dmg }); if (!mine) p.fl = fl; else if (down) { p.x = x; p.y = y; } }
  const Z = new Map(r.sh.map(s => [s.id, s])); r.sh = m.h.map(a => { const [id, own, b, x, y, hp, fl, down, star, mob] = a, s = Z.get(id) || { id, own, b, x, y, star, mob }; return Object.assign(s, { tx: x, ty: y, hp, max: 1, fl, down }); });
  const me = r.players.find(p => p.id === r.me); if (m.me && me) { me.dodge = m.me.d; me.ult = m.me.u; me.cds = m.me.c; me.cdm = m.me.m; me.stk = m.me.k || null; } if (m.l && me) me.loot = m.l;
  for (const e of m.v) event(r, e, me);
}
function event(r, e, me) {
  switch (e[0]) {
    case 'sh': r.shots.push({ id: e[1], x: e[2], y: e[3], vx: e[4], vy: e[5], r: e[6], life: e[7], foe: e[8], col: e[9], st: e[10], home: e[11], tg: e[12] || 0, spin: e[13] || 0 }); return;
    case 'sx': r.shots = r.shots.filter(s => s.id !== e[1]); return;
    case 'z': r.zones.push({ ...e[1], t: 0, srcId: e[1].src }); return;
    case 'zx': r.zones = r.zones.filter(z => z.id !== e[1]); return;
    case 'orb': r.orbs.push(e[1]); return;
    case 'orbx': r.orbs = r.orbs.filter(o => o.id !== e[1]); break;
    case 'clr': r.shots = []; r.zones = []; return;
    case 'boon': { const p = r.players.find(q => q.id === e[1]); if (p) { p.bl[e[2]] = (p.bl[e[2]] || 0) + 1; if (e[2] === 'cura') delete p.bl.cura; } delete r.offers[e[1]]; break; }
    case 'arena': r.ob = e[1]; r.arena = e[2]; r.base = null; break;
    case 'path': r.paths = null; break;
    case 'still': r.still = e[1]; break;
    case 'next': r.orbs = []; break;
    case 'dodge': if (e[1] === r.me) return; { const p = r.players.find(q => q.id === e[1]); if (p) p.dashT = MOVE.dashT; } break;
    case 'dash': if (e[1] === r.me) { me.dx = Math.cos(e[2]); me.dy = Math.sin(e[2]); me.dashT = e[3]; me.slip = e[3] < 0.25 ? 1 : 0; } break;
    case 'tp': { const p = r.players.find(q => q.id === e[1]); if (p) { p.x = p.tx = e[2]; p.y = p.ty = e[3]; if (p === me) r.off = -0.4; } break; }
  }
  r.ev.push(e);
}

// Um quadro da cópia local: eu ando na hora, o resto persegue a última posição do servidor.
net.step = (r, dt) => {
  const me = r.players.find(p => p.id === r.me), k = Math.min(1, dt * 14); r.t += dt; r.stT -= dt;
  for (const p of r.players) {
    for (const q of ['ifr', 'ultT', 'fren', 'focus']) if (p[q] > 0) p[q] = Math.max(0, p[q] - dt); if (p.bl.orbita) p.orb += dt * 3.4;
    if (p !== me) { p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; if (p.dashT > 0) p.dashT -= dt; }
  }
  const cold = r.wx?.fz > 0; // o relógio parou: nada anda até o servidor soltar
  if (me && !me.gone) {
    movePlayer(r, me, dt); const md = me.st.dodge + (me.bl.passo || 0); if (me.dodge < md) me.dodge = Math.min(md, me.dodge + dt / MOVE.dodgeCd); for (let i = 0; i < 3; i++) if (me.cds[i] > 0) me.cds[i] = Math.max(0, me.cds[i] - dt);
    // se servidor e celular discordarem por muito tempo, o servidor vence
    const d = hyp(me.x - me.tx, me.y - me.ty); r.off = d > 90 ? r.off + dt : Math.min(0, r.off + dt); if (r.off > 0.6 || d > 320) { me.x = me.tx; me.y = me.ty; r.off = 0; }
    if ((sendT -= dt) <= 0) { sendT = 0.05; if (!me.down) net.send({ t: 'i', v: [Math.round(me.x * 10) / 10, Math.round(me.y * 10) / 10, Math.round(me.mx * 100) / 100, Math.round(me.my * 100) / 100, me.fl] }); }
  }
  if (r.kind && !cold && !(r.still > 0)) Q.scroll(r, dt);
  for (const e of r.en) { e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.z += ((e.tz || 0) - (e.z || 0)) * k; if (e.born > 0) e.born = Math.max(0, e.born - dt); }
  for (const s of r.sh) { s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k; }
  if (r.still > 0) r.still = Math.max(0, r.still - dt);
  for (const s of cold ? [] : r.shots) { if (r.still > 0 && s.foe) continue; let tx = null, ty; if (s.home) { const e = homeOn(s, s.foe ? r.players.filter(p => !p.down && !p.gone) : r.en); if (e) { tx = e.x; ty = e.y; } } moveShot(s, dt, tx, ty); }
  r.shots = r.shots.filter(s => s.life > 0 && s.x > 0 && s.x < W && s.y > 0 && s.y < H + 20);
  for (const z of cold ? [] : r.zones) { if (r.still > 0 && halts(z)) continue; z.t += dt; if (z.k === 'beam') { if (z.t > z.tel) z.a += z.va * dt; const b = z.srcId && r.en.find(e => e.id === z.srcId); if (b) { z.x = b.x; z.y = b.y; } } if (z.k === 'swords' && z.n > 0) z.n -= dt * 7; }
  r.zones = r.zones.filter(z => z.t < zoneLife(z) + 0.13);
};
net.dodge = r => { const me = r.players.find(p => p.id === r.me); if (!me) return false; const b = me.bl; me.bl = { ...b, rastro: 0 }; const ok = startDodge(r, me); me.bl = b; if (!ok) return false; net.send({ t: 'dodge', x: Math.round(me.dx * 100) / 100, y: Math.round(me.dy * 100) / 100 }); return true; };
setInterval(() => { if (net.ready && !net.room && !net.run) net.send({ t: 'rooms' }); }, 5000);

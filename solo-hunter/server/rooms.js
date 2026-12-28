// Salas co-op. A luta inteira roda aqui; o celular só manda movimento e botões.
import { randomBytes } from 'node:crypto';
import * as D from '../public/js/data.js';
import { cleanSave, derive, publicCard, clamp, drink, nights, nightOwe } from '../public/js/rules.js';
import { pack } from '../public/js/ruin.js';
import { pack as qpack, want } from '../public/js/quest.js';
import { createRun, makePlayer, step, castSkill, castUlt, startDodge, chooseBoon, choosePath, W, H, MOVE } from '../public/js/engine.js';
import { drive } from '../public/js/bot.js';
import * as N from '../public/js/neo.js';
import * as X from '../public/js/neorules.js';
import { askFor } from '../public/js/neofight.js';

const TICK = 1 / 30, MAX = 4, GRACE = 25000, A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', r1 = v => Math.round(v * 10) / 10;
export const rooms = new Map();
export const online = new Map(); // uid -> cliente
// O que cada um ganhou em cada luta, para o save seguinte ser aceito por inteiro. Cada saque vale uma vez.
const pays = new Map(), pkey = (id, rid) => id + '|' + rid, sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const payOf = (r, p) => { const L = p.loot; return { exp: L.exp, cash: L.cash, ess: L.ess, gems: L.gems || 0, items: L.items.reduce((a, i) => a + 3 ** i.star, 0), kills: sum(L.kills), bosses: L.bosses, floors: L.floors, depth: r.run.mode === 'abyss' ? r.run.floor : 0, perfect: L.perfect, revives: L.revives, secs: Math.ceil((Date.now() - r.t0) / 1000) + 2, won: 0, ...(r.z ? { n7: { L: Math.max(r.z.L, L.deep || 0), exp: L.exp, cash: L.cash, ess: L.ess, king: 0 } } : {}) }; };
export const coLoot = (id, rid) => { const k = pays.get(pkey(id, rid)); if (k) return k.used ? null : k.l; for (const r of rooms.values()) if (r.run && r.rid === rid) { const p = r.run.players.find(q => q.id === id && !q.gone); if (p) return payOf(r, p); } return null; };
export const coDone = (id, rid) => { pays.set(pkey(id, rid), { used: true, t: Date.now() }); };
function settle(r, p) { const k = pkey(p.id, r.rid); if (pays.has(k)) return; const l = payOf(r, p); pays.set(k, { l, t: Date.now() }); r.store?.addPay?.(p.id, r.rid, l)?.catch?.(e => console.error('saque', e.message)); }
setInterval(() => { const t = Date.now() - 36e5; for (const [k, v] of pays) if (v.t < t) pays.delete(k); }, 6e5).unref();
const send = (c, m) => { if (c.ws?.readyState === 1 && c.ws.bufferedAmount < 400000) { const s = typeof m === 'string' ? m : JSON.stringify(m); if (c.zip && m.t !== 'bye') c.zip(s); else c.ws.send(s); } }; // a despedida vai solta: a conexão fecha logo depois
const all = (room, m) => { const s = JSON.stringify(m); for (const c of room.m.values()) send(c, s); };

export function population() { const n = Object.fromEntries(D.SERVERS.map(s => [s.id, 0])); for (const c of online.values()) if (n[c.realm] != null) n[c.realm]++; return n; }
const need = r => r.z ? 0 : r.mode === 'castle' ? D.CASTLES[r.castle].rank : r.mode === 'abyss' ? 1 : r.tier;
const info = r => ({ code: r.code, mode: r.mode, tier: r.tier, kind: r.kind, mi: r.mi, castle: r.castle, night: r.night, ...(r.z ? { z: r.z } : {}), n: r.m.size, max: MAX, host: r.m.get(r.host)?.card.name, run: !!r.run, need: need(r) });
export const list = realm => [...rooms.values()].filter(r => r.realm === realm && r.pub && !r.run && r.m.size < MAX).slice(0, 40).map(info);
function push(r) { all(r, { t: 'room', ...info(r), pub: r.pub, hostId: r.host, m: [...r.m.values()].map(c => ({ id: c.id, card: c.card, ready: c.ready || c.id === r.host, off: !c.ws })) }); }

// rank E a N do nosso lado; domínio I a V nas regiões do Outro Lado
const asks = q => q < D.OUT ? 'Você precisa ser ' + D.rankName(q) : 'Exige ' + D.rankName(q), lacks = q => (q < D.OUT ? 'ainda não é ' : 'ainda não chegou ao ') + D.rankName(q);
function goal(o) {
  if (o?.mode === 'neo') { const z = askFor({ ...(o.z || {}), kn: 6 }); if (z.pl === 'rito' || z.pl === 'velho') z.pl = 'portal'; if (z.pl === 'caca' && !N.HUNT.includes(z.b)) z.b = 'golem'; return { mode: 'neo', z, night: 0, tier: N.NB + z.k, kind: '', mi: null, castle: null, pub: o.pub !== false }; }
  const mode = ['portal', 'fuse', 'castle', 'abyss'].includes(o?.mode) ? o.mode : 'portal', tier = clamp(Math.floor(+o?.tier || 0), 0, mode === 'fuse' ? D.TOP : D.END);
  const night = mode === 'portal' && o.night && tier < D.RUI ? 1 : 0;
  return { mode, z: null, night, tier, kind: '', mi: null, ...want({ mode, tier, night, kind: o?.kind, mi: o?.mi }), castle: mode === 'castle' ? (Object.hasOwn(D.CASTLES, o.castle) ? o.castle : 'sombrio') : null, pub: o?.pub !== false };
}
// Pesadelo em grupo: cada um precisa ter vencido a região acordado
const awake = (g, L) => !g.night || L.includes(g.tier), dream = g => `Pesadelo: vença ${D.BIOMES[g.tier].n} no Normal primeiro`;
// Portal fundido: só quem já renasceu três vezes
const thrice = (g, card) => g.mode !== 'fuse' || card.re > 2, FUSED = 'Portais fundidos só abrem para quem renasceu três vezes';
// Os dois mundos não se misturam. No novo, cada um entra até um pouco acima do que já venceu: dá para puxar um amigo, não para carregar quem acabou de nascer.
const span = top => N.reachOf(top) * 1.5 + 6, ALIVE = 'Só para quem reencarnou', PAST = 'Quem reencarnou não volta ao mundo antigo';
const split = (g, card) => g.mode === 'neo' ? !card.z ? ALIVE : card.lvl < N.PLACES[g.z.pl].at ? `${N.PLACES[g.z.pl].n} abre no nível ${N.PLACES[g.z.pl].at}` : g.z.L > span(card.z.top) ? 'Ameaça alta demais para você' : g.z.k > card.z.king ? 'Esse reino ainda está fechado para você' : '' : card.z ? PAST : '';
function create(c, o) {
  const g = goal(o), no = split(g, c.card); if (no) return send(c, { t: 'err', m: no }); if (c.card.rank < need(g)) return send(c, { t: 'err', m: asks(need(g)) }); if (!thrice(g, c.card)) return send(c, { t: 'err', m: FUSED }); if (!awake(g, c.nights)) return send(c, { t: 'err', m: dream(g) });
  leave(c); let code; do code = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); while (rooms.has(code));
  const r = { code, realm: c.realm, host: c.id, ...g, m: new Map(), run: null, tick: 0 }; rooms.set(code, r); join(c, code);
}
function join(c, code) {
  const r = rooms.get(String(code || '').toUpperCase().trim()); if (!r) return send(c, { t: 'err', m: 'Sala não encontrada' });
  if (r.m.has(c.id)) return push(r); if (r.run) return send(c, { t: 'err', m: 'A partida dessa sala já começou' }); if (r.m.size >= MAX) return send(c, { t: 'err', m: 'Sala cheia' });
  const no = split(r, c.card); if (no) return send(c, { t: 'err', m: no }); if (c.card.rank < need(r)) return send(c, { t: 'err', m: 'Essa sala exige ' + D.rankName(need(r)) }); if (!thrice(r, c.card)) return send(c, { t: 'err', m: FUSED }); if (!awake(r, c.nights)) return send(c, { t: 'err', m: dream(r) });
  leave(c); c.room = r; c.ready = false; r.m.set(c.id, c); push(r);
}
export function leave(c) {
  const r = c.room; if (!r) return; c.room = null; r.m.delete(c.id); const p = r.run?.players.find(q => q.id === c.id); if (p && !p.gone) { settle(r, p); p.gone = true; }
  if (!r.m.size) { rooms.delete(r.code); return; } if (r.host === c.id) r.host = [...r.m.keys()][0]; push(r);
}

async function start(c, store) {
  const r = c.room; if (!r || r.run || r.busy || r.host !== c.id) return; if (closing) return send(c, { t: 'err', m: 'O jogo está sendo atualizado. Tente em um minuto' }); const ms = [...r.m.values()];
  if (ms.some(m => m.id !== r.host && !m.ready)) return send(c, { t: 'err', m: 'Nem todos estão prontos' });
  r.busy = true;
  try {
    const ps = [];
    for (const [i, m] of ms.entries()) { const u = await store.byId(m.id); if (!u) continue; const S = cleanSave(JSON.parse(u.save), u.name); m.card = publicCard(S); m.nights = nights(S); const no = split(r, m.card); if (no) { send(c, { t: 'err', m: `${S.name}: ${no}` }); return; } if (S.rank < need(r)) { send(c, { t: 'err', m: `${S.name} ${lacks(need(r))}` }); return; } if (!thrice(r, m.card)) { send(c, { t: 'err', m: FUSED }); return; } if (!awake(r, m.nights)) { send(c, { t: 'err', m: `${S.name} ainda não venceu esta região no Normal` }); return; } const p = drink(S, makePlayer(m.id, S.name, m.card.look, S.neo ? X.derive7(S) : derive(S), i), r.mode); if (S.neo) { p.ct = S.neo.ct?.k; p.fair = X.fairOf(S); } p.remote = true; p.bud = 170; if (r.night) p.owe = nightOwe(S, r.tier); if (r.mode === 'castle') p.cas = S.castles[r.castle] || 0; ps.push(p); }
    if (!rooms.has(r.code) || !ps.length) return;
    if (r.z) r.z = { ...r.z, kn: Math.max(...ms.map(m => (m.card.z?.king || 0) + 1)), heat: N.heatOf(r.z.L, Math.max(...ps.map(p => p.fair || 1))) };
    r.run = createRun({ ...(r.z || {}), mode: r.mode, tier: r.tier, kind: r.kind, mi: r.mi, castle: r.castle, night: r.night, floor: 1, players: ps, co: true }); r.rid = 'co-' + randomBytes(9).toString('base64url'); r.store = store; r.tick = 0; r.t0 = Date.now(); r.end = 0;
    for (const m of ms) { m.ready = false; sendInit(r, m); }
  } finally { r.busy = false; }
}
function sendInit(r, c) { const R = r.run; send(c, { t: 'run', ...(R.neo ? { z: R.neo } : {}), rid: r.rid, me: c.id, mode: R.mode, tier: R.tier, castle: R.castle, night: R.night, floor: R.floor, waves: R.waves, ob: R.ob, arena: R.arena || 0, k: qpack(R), players: R.players.map(p => ({ id: p.id, name: p.name, look: p.look, st: p.st, slot: p.slot, x: p.x, y: p.y, bl: p.bl, gone: p.gone })) }); if (R.offers[c.id]) send(c, { t: 'boons', o: R.offers[c.id], s: R.stT }); }
const lootOf = p => ({ ...p.loot, cash: Math.round(p.loot.cash), exp: Math.round(p.loot.exp), ess: Math.round(p.loot.ess) });

function snapshot(r) {
  const R = r.run, base = { t: 's', n: r.tick, st: R.state, sT: r1(R.stT), w: R.wave, f: R.floor, bk: R.bossKey, b: R.boss?.id || 0, b2: R.boss2?.id || 0, q: pack(R), k: qpack(R),
    o: R.obj ? [R.obj.k, r1(R.obj.x), r1(R.obj.y), R.obj.r, Math.round(R.obj.p * 1000) / 1000, R.obj.hot | 0, R.obj.n || 0, R.obj.of || 0, R.obj.at || 0] : 0, // marco da região
    e: R.en.map(e => [e.id, e.key, r1(e.x), r1(e.y), Math.round(e.hp), Math.round(e.max), e.fl, e.st, r1(Math.max(0, e.born)), e.elite || 0, r1(e.z || 0), e.fz > 0 ? 1 : 0, e.burn > 0 ? 1 : 0, e.ph || 0, e.sc]),
    p: R.players.map(p => [p.id, r1(p.x), r1(p.y), p.fl, Math.round(p.hp), p.max, Math.round(p.shield), p.down ? 1 : 0, r1(p.rev), p.gone ? 1 : 0, r1(p.ultT), r1(p.fren), r1(p.focus), r1(p.ifr), Math.round(p.dmg), p.reign ? 1 : 0]),
    h: R.sh.map(s => [s.id, s.own, s.b, r1(s.x), r1(s.y), r1(s.hp / s.max), s.fl, s.down > 0 ? 1 : 0, s.star, s.mob ? 1 : 0]) };
  const v = R.ev; R.ev = []; const body = JSON.stringify(base).slice(0, -1) + ',"v":' + JSON.stringify(v);
  for (const c of r.m.values()) { const p = R.players.find(q => q.id === c.id); if (!p) continue; const me = { d: r1(p.dodge), u: Math.round(p.ult), c: p.cds.map(r1), m: (p.cdm || []).map(r1), k: p.stk || 0 }; send(c, body + ',"me":' + JSON.stringify(me) + (r.tick % 30 === 0 ? ',"l":' + JSON.stringify(lootOf(p)) : '') + '}'); }
}

function finish(r, note) {
  const R = r.run, won = R.state === 'won', secs = Math.round((Date.now() - r.t0) / 1000), table = R.players.map(p => ({ id: p.id, name: p.name, dmg: Math.round(p.dmg), kills: Object.values(p.loot.kills).reduce((a, b) => a + b, 0), rev: p.loot.revives })).sort((a, b) => b.dmg - a.dmg);
  for (const c of r.m.values()) { const p = R.players.find(q => q.id === c.id); if (!p) continue; if (!p.gone) settle(r, p); const m = { t: 'end', rid: r.rid, won, boss: R.lastBoss || null, wave: R.wave, floor: R.floor, secs, l: lootOf(p), table, n: R.n, note }; if (c.ws) send(c, m); else c.pend = m; }
  r.run = null; for (const c of [...r.m.values()]) if (!c.ws) leave(c); if (rooms.has(r.code)) push(r);
}

// Antes de o servidor reiniciar: ninguém começa luta nova e quem está lutando recebe tudo o que ganhou.
let closing = false;
export async function drain(ms) {
  closing = true; const busy = () => [...rooms.values()].filter(r => r.run); if (!busy().length) return;
  for (const r of busy()) all(r, { t: 'err', k: 'gold', m: `Atualização do jogo em ${Math.round(ms / 1000)} s. Seu saque está garantido` });
  for (const t = Date.now(); busy().length && Date.now() - t < ms;) await new Promise(r => setTimeout(r, 200));
  for (const r of busy()) finish(r, 'O jogo foi atualizado. Você ficou com tudo o que ganhou');
  await new Promise(r => setTimeout(r, 400));
}

let lastT = Date.now(), acc = 0;
export function loop() {
  const t = Date.now(); acc = Math.min(0.25, acc + (t - lastT) / 1000); lastT = t;
  while (acc >= TICK) {
    acc -= TICK;
    for (const r of rooms.values()) if (r.run) {
      const R = r.run; r.tick++;
      try {
        for (const p of R.players) { if (p.auto && !p.down && !p.gone) drive(R, p, TICK, 0.6); p.bud = Math.min(190, (p.bud || 0) + p.st.spd * 1.35 * TICK); if (p.lock > 0) p.lock -= TICK; }
        const was = R.state; step(R, TICK); if (R.state === 'bless' && was !== 'bless') for (const c of r.m.values()) if (R.offers[c.id]) send(c, { t: 'boons', o: R.offers[c.id], s: 16 });
        for (const e of R.ev) if (e[0] === 'tp') { const p = R.players.find(q => q.id === e[1]); if (p) p.lock = 0.3; }
        if (r.tick % 2 === 0) snapshot(r);
        if ((R.state === 'won' || R.state === 'lost') && ++r.end > (R.state === 'won' ? 20 : 50)) finish(r);
      } catch (e) { console.error('sala', r.code, e); finish(r); }
    }
  }
}

export async function onMessage(c, d, store) {
  const r = c.room, p = r?.run?.players.find(q => q.id === c.id);
  switch (d.t) {
    case 'i': { if (!p || p.down || p.lock > 0) return; const [x, y, mx, my, fl] = d.v || []; if (![x, y, mx, my].every(Number.isFinite)) return; p.mx = clamp(mx, -1, 1); p.my = clamp(my, -1, 1); p.fl = fl < 0 ? -1 : 1; if (Math.hypot(mx, my) > 0.15) p.face = Math.atan2(my, mx); const dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy), k = l > p.bud ? p.bud / l : 1; p.x = clamp(p.x + dx * k, 22, W - 22); p.y = clamp(p.y + dy * k, 34, H - 20); p.bud -= l * k; return; }
    case 'dodge': if (p) { p.mx = clamp(+d.x || 0, -1, 1); p.my = clamp(+d.y || 0, -1, 1); if (startDodge(r.run, p)) p.bud += MOVE.dashV * MOVE.dashT + 20; } return;
    case 'sk': if (p && castSkill(r.run, p, clamp(d.i | 0, 0, 2)) && p.dashT > 0.05) p.bud += 190; return;
    case 'ult': if (p) castUlt(r.run, p); return;
    case 'boon': if (p) chooseBoon(r.run, c.id, clamp(d.i | 0, 0, 2)); return;
    case 'path': if (p && (c.id === r.host || r.run.players.find(q => q.id === r.host)?.gone !== false)) choosePath(r.run, clamp(d.i | 0, 0, 2)); return;
    case 'rooms': send(c, { t: 'rooms', l: list(c.realm), pop: population() }); return;
    case 'create': create(c, d); return;
    case 'join': join(c, d.code); return;
    case 'quick': { const o = list(c.realm).filter(q => !split(q, c.card) && q.need <= c.card.rank && awake(q, c.nights) && thrice(q, c.card)).sort((a, b) => (b.z?.L || 0) - (a.z?.L || 0) || b.need - a.need || b.n - a.n)[0]; if (o) join(c, o.code); else if (c.card.z) create(c, { mode: 'neo', z: { pl: 'portal', k: c.card.z.king % 6, L: Math.max(1, Math.round(c.card.z.top * 0.9)) }, pub: true }); else create(c, { mode: c.card.re > 2 && c.card.rank <= D.TOP ? 'fuse' : 'portal', tier: c.card.rank, mi: d.mi, pub: true }); return; }
    case 'leave': leave(c); send(c, { t: 'left' }); return;
    case 'ready': if (r && !r.run) { c.ready = !!d.v; push(r); } return;
    case 'set': if (r && !r.run && r.host === c.id) { const g = goal({ ...r, ...d }), no = [...r.m.values()].map(m => [m, split(g, m.card)]).find(z => z[1]); if (no) return send(c, { t: 'err', m: no[0] === c ? no[1] : `${no[0].card.name}: ${no[1]}` }); if ([...r.m.values()].some(m => m.card.rank < need(g))) return send(c, { t: 'err', m: `Alguém do grupo ${lacks(need(g))}` }); if ([...r.m.values()].some(m => !thrice(g, m.card))) return send(c, { t: 'err', m: FUSED }); if ([...r.m.values()].some(m => !awake(g, m.nights))) return send(c, { t: 'err', m: 'Alguém do grupo ainda não venceu esta região no Normal' }); Object.assign(r, g); for (const m of r.m.values()) m.ready = false; push(r); } return;
    case 'kick': if (r && !r.run && r.host === c.id && d.id !== c.id) { const m = r.m.get(d.id); if (m) { leave(m); send(m, { t: 'left', m: 'Você foi removido da sala' }); } } return;
    case 'start': await start(c, store); return;
    case 'say': { const t = Date.now(); if (r && t - (c.sayT || 0) > 1200 && D.PHRASES[d.i]) { c.sayT = t; all(r, { t: 'say', id: c.id, i: d.i }); } return; }
    case 'card': { const u = await store.byId(c.id); if (u) { c.card = JSON.parse(u.card); c.nights = nights(cleanSave(JSON.parse(u.save), u.name)); if (r) push(r); } return; }
  }
}
export function attach(c) { // entrou ou voltou
  const old = online.get(c.id);
  if (old?.pend) { send(c, old.pend); old.pend = null; }
  if (old && old !== c) { if (old.ws) { send(old, { t: 'bye', m: 'Sua conta entrou em outro aparelho' }); old.ws.close(4001); } clearTimeout(old.gone); if (old.room) { c.room = old.room; c.ready = old.ready; c.realm = old.realm; c.room.m.set(c.id, c); old.room = null; } }
  online.set(c.id, c); const r = c.room, p = r?.run?.players.find(q => q.id === c.id); if (p) { p.auto = false; p.remote = true; sendInit(r, c); } else if (r) push(r);
}
export function detach(c) {
  if (online.get(c.id) !== c) return; c.ws = null; const r = c.room; if (!r) { online.delete(c.id); return; }
  const p = r.run?.players.find(q => q.id === c.id); if (p) { p.auto = true; p.remote = false; } push(r); // o piloto automático segura a vaga
  c.gone = setTimeout(() => { if (online.get(c.id) === c) { leave(c); online.delete(c.id); } }, GRACE);
}

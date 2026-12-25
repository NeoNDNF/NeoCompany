// Servidor do Solo Hunter: entrega o jogo, cuida das contas e hospeda o co-op.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { openStore } from './store.js';
import { hashPass, checkPass, sha, newToken, newRecovery, limiter } from './auth.js';
import { newSave, cleanSave, publicCard } from '../public/js/rules.js';
import { SERVERS } from '../public/js/data.js';
import { VERSION, NET } from '../public/js/version.js';
import { loop, drain, onMessage, attach, detach, population, list, online } from './rooms.js';

const PUB = fileURLToPath(new URL('../public/', import.meta.url)), PORT = +(process.env.PORT || 8080), DAY = 864e5;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' ws: wss:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" };
const store = await openStore(); await store.sweep(); setInterval(() => store.sweep().catch(() => {}), DAY / 4).unref();
const ipLogin = limiter(40, 6e5), userFail = limiter(8, 6e5), ipReg = limiter(12, 36e5), ipAny = limiter(600, 6e4);
const ip = q => (process.env.TRUST_PROXY && (q.headers['cf-connecting-ip'] || q.headers['x-forwarded-for']?.split(',')[0].trim())) || q.socket.remoteAddress || '?';
class Err extends Error { constructor(c, m) { super(m); this.code = c; } }

const body = q => new Promise((ok, no) => { let n = 0; const b = []; q.on('data', d => { n += d.length; if (n > 260000) { no(new Err(413, 'Dados grandes demais')); q.destroy(); } else b.push(d); }); q.on('end', () => { try { ok(JSON.parse(Buffer.concat(b).toString() || '{}')); } catch { no(new Err(400, 'Pedido inválido')); } }); q.on('error', no); });
const bearer = q => (q.headers.authorization || '').replace(/^Bearer /, '');
async function auth(tok) { const id = tok && tok.length < 100 && await store.session(sha(tok)); const u = id && await store.byId(id); if (!u) throw new Err(401, 'Entre de novo na sua conta'); return u; }
async function open(id) { const t = newToken(); await store.addSession(sha(t), id, Date.now() + 60 * DAY); return t; }
const okLogin = u => typeof u === 'string' && /^[\p{L}\p{N}_]{3,14}$/u.test(u), okPass = p => typeof p === 'string' && p.length >= 6 && p.length <= 100;

const API = {
  'GET /api/status': async () => ({ ok: true, v: VERSION, servers: SERVERS.map(s => ({ ...s, on: population()[s.id] })) }),
  'POST /api/register': async q => {
    const d = await body(q); if (!okLogin(d.user)) throw new Err(400, 'Use de 3 a 14 letras, números ou _'); if (!okPass(d.pass)) throw new Err(400, 'A senha precisa ter pelo menos 6 caracteres'); if (ipReg.hit(ip(q))) throw new Err(429, 'Muitas contas criadas daqui. Tente mais tarde');
    const rec = newRecovery(), S = d.save ? cleanSave(d.save, d.user) : newSave(d.user); S.name = d.user; const id = await store.create(d.user, await hashPass(d.pass), await hashPass(rec), S, publicCard(S)); if (!id) throw new Err(409, 'Esse nome de caçador já existe');
    return { token: await open(id), id, save: S, rev: 1, recovery: rec };
  },
  'POST /api/login': async q => {
    const d = await body(q), k = String(d.user || '').toLowerCase().slice(0, 20); if (ipLogin.hit(ip(q)) || userFail.full(k)) throw new Err(429, 'Muitas tentativas. Espere 10 minutos');
    const u = okLogin(d.user) ? await store.byLogin(d.user) : null; if (!await checkPass(String(d.pass || '').slice(0, 100), u?.pass)) { userFail.hit(k); throw new Err(401, 'Usuário ou senha incorretos'); } userFail.clear(k);
    return { token: await open(u.id), id: u.id, save: cleanSave(JSON.parse(u.save), u.name), rev: u.rev };
  },
  'POST /api/recover': async q => {
    const d = await body(q), k = 'r' + String(d.user || '').toLowerCase().slice(0, 20); if (ipLogin.hit(ip(q)) || userFail.full(k)) throw new Err(429, 'Muitas tentativas. Espere 10 minutos'); if (!okPass(d.pass)) throw new Err(400, 'A senha precisa ter pelo menos 6 caracteres');
    const u = okLogin(d.user) ? await store.byLogin(d.user) : null; if (!await checkPass(String(d.code || '').toUpperCase().trim().slice(0, 40), u?.recov)) { userFail.hit(k); throw new Err(401, 'Usuário ou código incorretos'); }
    const rec = newRecovery(); await store.setPass(u.id, await hashPass(d.pass), await hashPass(rec)); await store.dropSessions(u.id); return { token: await open(u.id), id: u.id, save: cleanSave(JSON.parse(u.save), u.name), rev: u.rev, recovery: rec };
  },
  'POST /api/logout': async q => { await store.dropSession(sha(bearer(q))); return { ok: true }; },
  'POST /api/delete': async q => { const u = await auth(bearer(q)), d = await body(q); if (userFail.full(u.login)) throw new Err(429, 'Muitas tentativas. Espere 10 minutos'); if (!await checkPass(String(d.pass || '').slice(0, 100), u.pass)) { userFail.hit(u.login); throw new Err(401, 'Senha incorreta'); } await store.remove(u.id); online.get(u.id)?.ws?.close(4002); return { ok: true }; },
  'GET /api/me': async q => { const u = await auth(bearer(q)); return { id: u.id, save: cleanSave(JSON.parse(u.save), u.name), rev: u.rev }; },
  'POST /api/save': async q => {
    const u = await auth(bearer(q)), d = await body(q), S = cleanSave(d.save, u.name), rev = await store.save(u.id, d.rev | 0, S, publicCard(S));
    if (rev == null) { const n = await store.byId(u.id); return { conflict: true, save: cleanSave(JSON.parse(n.save), n.name), rev: n.rev }; } return { rev };
  },
  'GET /api/top': async (q, url) => ({ top: (await store.top(url.searchParams.get('by'))).map(r => ({ ...JSON.parse(r.card), name: r.name })) })
};

const http = createServer(async (q, s) => {
  const url = new URL(q.url, 'http://x'), json = (c, o) => { s.writeHead(c, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store', 'X-Game-Version': VERSION, ...SEC }); s.end(JSON.stringify(o)); };
  try {
    if (url.pathname.startsWith('/api/')) { if (ipAny.hit(ip(q))) throw new Err(429, 'Devagar aí'); const f = API[q.method + ' ' + url.pathname]; if (!f) throw new Err(404, 'Não existe'); return json(200, await f(q, url)); }
    if (q.method !== 'GET' && q.method !== 'HEAD') throw new Err(405, 'Método inválido');
    let p; try { p = decodeURIComponent(url.pathname); } catch { throw new Err(400, 'Endereço inválido'); } if (p.endsWith('/')) p += 'index.html'; const f = normalize(join(PUB, p)); if (!f.startsWith(PUB.endsWith(sep) ? PUB : PUB + sep) || p.includes('\0')) throw new Err(404, 'Não existe');
    const st = await stat(f).catch(() => null); if (!st?.isFile()) throw new Err(404, 'Não existe'); const tag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, h = { 'Content-Type': MIME[extname(f)] || 'application/octet-stream', ETag: tag, 'Cache-Control': extname(f) === '.woff2' ? 'public, max-age=2592000' : 'no-cache', ...SEC };
    if (q.headers['if-none-match'] === tag) { s.writeHead(304, h); return s.end(); } s.writeHead(200, h); s.end(q.method === 'HEAD' ? undefined : await readFile(f));
  } catch (e) { if (s.headersSent) return s.end(); if (!e.code || typeof e.code !== 'number') { console.error(e); return json(500, { err: 'O servidor tropeçou. Tente de novo' }); } json(e.code, { err: e.message }); }
});

const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 8192 });
wss.on('connection', (ws, q) => {
  // só aceita páginas servidas por este mesmo endereço
  const o = q.headers.origin; if (o) { let h; try { h = new URL(o).host; } catch { h = ''; } if (h !== q.headers.host) return ws.close(4003); }
  let c = null, n = 0, busy = false; ws.alive = true; const kill = setTimeout(() => ws.close(4000), 8000), reset = setInterval(() => { n = 0; }, 1000); ws.on('pong', () => { ws.alive = true; });
  ws.on('message', async m => {
    if (++n > 90) return ws.close(4008); let d; try { d = JSON.parse(m); } catch { return; } if (!d || typeof d !== 'object') return;
    try {
      if (!c) { if (d.t !== 'hi' || busy) return; busy = true; if (d.n !== NET) { clearTimeout(kill); ws.send(JSON.stringify({ t: 'bye', m: 'O jogo foi atualizado. Feche e abra de novo para jogar em grupo' })); return ws.close(4001); } const u = await auth(String(d.token || '')); clearTimeout(kill); if (ws.readyState !== 1) return; c = { id: u.id, ws, realm: SERVERS.some(s => s.id === d.realm) ? d.realm : SERVERS[0].id, card: publicCard(cleanSave(JSON.parse(u.save), u.name)), room: null, ready: false }; ws.send(JSON.stringify({ t: 'hi', id: c.id, realm: c.realm, rooms: list(c.realm), pop: population() })); attach(c); return; }
      await onMessage(c, d, store);
    } catch (e) { if (e.code === 401) ws.close(4004); else console.error('ws', e); }
  });
  ws.on('close', () => { clearTimeout(kill); clearInterval(reset); if (c) detach(c); }); ws.on('error', () => {});
});
setInterval(() => { for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; w.ping(); } }, 20000).unref();
setInterval(loop, 1000 / 60);
http.listen(PORT, () => console.log(`Solo Hunter em http://localhost:${PORT} (banco: ${store.kind})`));
// Atualização no ar: avisa os grupos, dá um tempo e encerra as lutas entregando o saque de cada um.
let ending = false;
const bye = async () => { if (ending) return; ending = true; await drain(+(process.env.DRAIN_MS || 20000)); stop(); };
const stop = () => { for (const w of wss.clients) w.close(1012); http.close(); setTimeout(() => store.close().finally(() => process.exit(0)), 300); }; process.on('SIGTERM', bye); process.on('SIGINT', stop);

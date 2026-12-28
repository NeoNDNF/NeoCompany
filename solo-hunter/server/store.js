// Banco de dados: PostgreSQL quando DATABASE_URL existe; senão, um arquivo SQLite local.
import { randomUUID, randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// Colunas que ordenam o ranking. O mundo novo conta como a quinta vida; o poder de lá não cabe em BIGINT, então a coluna guarda a ordem de grandeza.
const row = m => ({ re: m.z ? 4 : m.re, rank: m.z ? Math.min(1e6, m.z.rk) : m.rank, power: m.z ? Math.round(Math.log10(Math.max(1, m.power)) * 1e6) : Math.min(9e15, m.power), abyss: Math.min(1e9, m.abyss) });
export async function openStore(url = process.env.DATABASE_URL, file = process.env.SQLITE_FILE || 'data/solo-hunter.db') {
  let q, close, kind;
  // no Render o disco é apagado a cada reinício: sem banco externo, as contas sumiriam
  if (!url && process.env.RENDER) throw new Error('Falta DATABASE_URL. Crie o banco no Neon e cole o endereço nas variáveis do Render.');
  if (url) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: url, max: 5, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: true } });
    pool.on('error', e => console.error('banco:', e.message));
    q = async (s, p = []) => (await pool.query(s, p)).rows; close = () => pool.end(); kind = 'postgres';
  } else {
    const { DatabaseSync } = await import('node:sqlite');
    if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
    const db = new DatabaseSync(file); if (file !== ':memory:') db.exec('PRAGMA journal_mode=WAL');
    // $1 vira ?1: o mesmo SQL serve aos dois bancos
    q = async (s, p = []) => db.prepare(s.replace(/\$(\d+)/g, '?$1')).all(...p); close = async () => db.close(); kind = 'sqlite';
  }
  await q(`CREATE TABLE IF NOT EXISTS hunters (id TEXT PRIMARY KEY, login TEXT UNIQUE NOT NULL, name TEXT NOT NULL, pass TEXT NOT NULL, recov TEXT NOT NULL, save TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 1, lvl INTEGER NOT NULL DEFAULT 1, hrank INTEGER NOT NULL DEFAULT 0, power BIGINT NOT NULL DEFAULT 0, abyss INTEGER NOT NULL DEFAULT 0, card TEXT NOT NULL DEFAULT '{}', created BIGINT NOT NULL, seen BIGINT NOT NULL)`);
  await q('CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, uid TEXT NOT NULL, exp BIGINT NOT NULL)');
  await q('CREATE INDEX IF NOT EXISTS hunters_power ON hunters (power)');
  await q('CREATE INDEX IF NOT EXISTS sessions_uid ON sessions (uid)');
  // meta: segredos do servidor. guards: saldo de tempo de cada conta (s), última cópia e última volta (ms).
  await q('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
  await q('CREATE TABLE IF NOT EXISTS guards (uid TEXT PRIMARY KEY, cred BIGINT NOT NULL DEFAULT 0, at BIGINT NOT NULL, snap BIGINT NOT NULL DEFAULT 0, rest BIGINT NOT NULL DEFAULT 0)');
  await q('CREATE TABLE IF NOT EXISTS history (id TEXT PRIMARY KEY, uid TEXT NOT NULL, at BIGINT NOT NULL, lvl INTEGER NOT NULL, hrank INTEGER NOT NULL, power BIGINT NOT NULL, cred BIGINT NOT NULL, save TEXT NOT NULL)');
  await q('CREATE INDEX IF NOT EXISTS history_uid ON history (uid, at)');
  await q('CREATE TABLE IF NOT EXISTS weekly (uid TEXT NOT NULL, w INTEGER NOT NULL, ms INTEGER NOT NULL, name TEXT NOT NULL, card TEXT NOT NULL, PRIMARY KEY (uid, w))');
  await q('CREATE INDEX IF NOT EXISTS weekly_top ON weekly (w, ms)');
  await q('CREATE TABLE IF NOT EXISTS pays (uid TEXT NOT NULL, rid TEXT NOT NULL, loot TEXT NOT NULL, at BIGINT NOT NULL, PRIMARY KEY (uid, rid))');
  // coluna que entrou depois: a vida do caçador (quantas vezes renasceu). Contas antigas ficam em 0.
  for (const t of ['hunters', 'history']) await q(`ALTER TABLE ${t} ADD COLUMN ${url ? 'IF NOT EXISTS ' : ''}re INTEGER NOT NULL DEFAULT 0`).catch(e => { if (url || !/duplicate column/i.test(e.message)) throw e; });
  await q('CREATE INDEX IF NOT EXISTS hunters_top ON hunters (re, hrank, lvl, power)');
  const HOUR = 36e5, DAY = 864e5;
  return {
    kind, close,
    // segredo aleatório criado uma vez e guardado no banco: vale para todas as instâncias e reinícios
    async secret(k = 'guest') { await q('INSERT INTO meta (k,v) VALUES ($1,$2) ON CONFLICT (k) DO NOTHING', [k, randomBytes(32).toString('hex')]); return (await q('SELECT v FROM meta WHERE k=$1', [k]))[0].v; },
    async bucket(uid) { const r = (await q('SELECT cred, at, snap, rest FROM guards WHERE uid=$1', [uid]))[0]; return r && { cred: Number(r.cred), at: Number(r.at), snap: Number(r.snap), rest: Number(r.rest) }; },
    setBucket: (uid, b) => q('INSERT INTO guards (uid,cred,at,snap,rest) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (uid) DO UPDATE SET cred=excluded.cred, at=excluded.at, snap=excluded.snap, rest=excluded.rest', [uid, Math.floor(b.cred), b.at, b.snap || 0, b.rest || 0]),
    // cópias do save: uma por hora no último dia e uma por dia nas últimas duas semanas
    async keepCopy(u, cred, now = Date.now()) {
      const at = Number(u.seen); await q('INSERT INTO history (id,uid,at,lvl,hrank,power,cred,save,re) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)', [randomUUID(), u.id, at, u.lvl, u.hrank, u.power, Math.floor(cred), u.save, u.re || 0]);
      const seen = new Set(); for (const r of await q('SELECT id, at FROM history WHERE uid=$1 ORDER BY at DESC', [u.id])) { const t = Number(r.at), k = now - t < DAY ? 'h' + Math.floor(t / HOUR) : 'd' + Math.floor((t - 3 * HOUR) / DAY); if (now - t > 14 * DAY || seen.has(k)) await q('DELETE FROM history WHERE id=$1', [r.id]); seen.add(k); }
    },
    copies: async uid => (await q('SELECT id, at, lvl, hrank, power, re FROM history WHERE uid=$1 ORDER BY at DESC', [uid])).map(r => ({ id: r.id, at: Number(r.at), lvl: r.lvl, rank: r.hrank, re: r.re, power: Number(r.power) })),
    copy: async (uid, id) => (await q('SELECT * FROM history WHERE uid=$1 AND id=$2', [uid, id]))[0],
    // saque de co-op entregue pelo servidor e ainda não visto num save
    addPay: (uid, rid, loot) => q('INSERT INTO pays (uid,rid,loot,at) VALUES ($1,$2,$3,$4) ON CONFLICT (uid,rid) DO NOTHING', [uid, rid, JSON.stringify(loot), Date.now()]),
    async pay(uid, rid) { const r = (await q('SELECT loot FROM pays WHERE uid=$1 AND rid=$2', [uid, rid]))[0]; return r && JSON.parse(r.loot); },
    dropPay: (uid, rid) => q('DELETE FROM pays WHERE uid=$1 AND rid=$2', [uid, rid]),
    // boss da semana: só fica o melhor tempo de cada um
    setWeek: (uid, w, ms, name, card) => q('INSERT INTO weekly (uid,w,ms,name,card) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (uid,w) DO UPDATE SET ms=excluded.ms, name=excluded.name, card=excluded.card WHERE weekly.ms > excluded.ms', [uid, w, ms, name, JSON.stringify(card)]),
    topWeek: async (w, n = 50) => (await q('SELECT name, ms, card FROM weekly WHERE w=$1 ORDER BY ms, name LIMIT $2', [w, n])).map(r => ({ name: r.name, ms: Number(r.ms), card: { ...JSON.parse(r.card), name: r.name } })),
    byLogin: async l => (await q('SELECT * FROM hunters WHERE login=$1', [l.toLowerCase()]))[0],
    byId: async id => (await q('SELECT * FROM hunters WHERE id=$1', [id]))[0],
    async create(login, pass, recov, save, m) {
      const id = randomUUID(), t = Date.now();
      try { await q('INSERT INTO hunters (id,login,name,pass,recov,save,power,card,created,seen,lvl,hrank,re,abyss) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9,$10,$11,$12,$13)', [id, login.toLowerCase(), login, pass, recov, JSON.stringify(save), row(m).power, JSON.stringify(m), t, m.lvl, row(m).rank, row(m).re, row(m).abyss]); return id; }
      catch (e) { if (/unique|duplicate/i.test(e.message)) return null; throw e; }
    },
    // só grava se ninguém gravou depois da revisão que o cliente conhece
    async save(id, rev, save, m) {
      const r = await q('UPDATE hunters SET save=$1, rev=rev+1, lvl=$2, hrank=$3, power=$4, abyss=$5, card=$6, seen=$7, re=$8 WHERE id=$9 AND rev=$10 RETURNING rev', [JSON.stringify(save), m.lvl, row(m).rank, row(m).power, row(m).abyss, JSON.stringify(m), Date.now(), row(m).re, id, rev]);
      return r[0]?.rev ?? null;
    },
    setPass: (id, pass, recov) => q('UPDATE hunters SET pass=$1, recov=$2 WHERE id=$3', [pass, recov, id]),
    addSession: (h, uid, exp) => q('INSERT INTO sessions (hash,uid,exp) VALUES ($1,$2,$3)', [h, uid, exp]),
    session: async h => (await q('SELECT uid FROM sessions WHERE hash=$1 AND exp>$2', [h, Date.now()]))[0]?.uid,
    dropSession: h => q('DELETE FROM sessions WHERE hash=$1', [h]),
    dropSessions: uid => q('DELETE FROM sessions WHERE uid=$1', [uid]),
    async sweep(w) { const t = Date.now(); await q('DELETE FROM sessions WHERE exp<$1', [t]); await q('DELETE FROM pays WHERE at<$1', [t - 15 * DAY]); await q('DELETE FROM history WHERE at<$1', [t - 15 * DAY]); if (w) await q('DELETE FROM weekly WHERE w<$1', [w - 8]); },
    remove: async id => { for (const t of ['sessions', 'guards', 'history', 'weekly', 'pays']) await q(`DELETE FROM ${t} WHERE uid=$1`, [id]); await q('DELETE FROM hunters WHERE id=$1', [id]); },
    // quem renasceu não despenca: primeiro a vida, depois rank, nível e poder
    top: by => q(`SELECT name, card, lvl, hrank, power, abyss, re FROM hunters ORDER BY ${by === 'abyss' ? 'abyss DESC, power DESC' : 're DESC, power DESC, lvl DESC'} LIMIT 50`)
  };
}

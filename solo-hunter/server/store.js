// Banco de dados: PostgreSQL quando DATABASE_URL existe; senão, um arquivo SQLite local.
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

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
  return {
    kind, close,
    byLogin: async l => (await q('SELECT * FROM hunters WHERE login=$1', [l.toLowerCase()]))[0],
    byId: async id => (await q('SELECT * FROM hunters WHERE id=$1', [id]))[0],
    async create(login, pass, recov, save, m) {
      const id = randomUUID(), t = Date.now();
      try { await q('INSERT INTO hunters (id,login,name,pass,recov,save,power,card,created,seen) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9)', [id, login.toLowerCase(), login, pass, recov, JSON.stringify(save), m.power, JSON.stringify(m), t]); return id; }
      catch (e) { if (/unique|duplicate/i.test(e.message)) return null; throw e; }
    },
    // só grava se ninguém gravou depois da revisão que o cliente conhece
    async save(id, rev, save, m) {
      const r = await q('UPDATE hunters SET save=$1, rev=rev+1, lvl=$2, hrank=$3, power=$4, abyss=$5, card=$6, seen=$7 WHERE id=$8 AND rev=$9 RETURNING rev', [JSON.stringify(save), m.lvl, m.rank, m.power, m.abyss, JSON.stringify(m), Date.now(), id, rev]);
      return r[0]?.rev ?? null;
    },
    setPass: (id, pass, recov) => q('UPDATE hunters SET pass=$1, recov=$2 WHERE id=$3', [pass, recov, id]),
    addSession: (h, uid, exp) => q('INSERT INTO sessions (hash,uid,exp) VALUES ($1,$2,$3)', [h, uid, exp]),
    session: async h => (await q('SELECT uid FROM sessions WHERE hash=$1 AND exp>$2', [h, Date.now()]))[0]?.uid,
    dropSession: h => q('DELETE FROM sessions WHERE hash=$1', [h]),
    dropSessions: uid => q('DELETE FROM sessions WHERE uid=$1', [uid]),
    sweep: () => q('DELETE FROM sessions WHERE exp<$1', [Date.now()]),
    remove: async id => { await q('DELETE FROM sessions WHERE uid=$1', [id]); await q('DELETE FROM hunters WHERE id=$1', [id]); },
    top: by => q(`SELECT name, card, lvl, hrank, power, abyss FROM hunters ORDER BY ${by === 'abyss' ? 'abyss DESC, power DESC' : 'hrank DESC, power DESC'} LIMIT 50`)
  };
}

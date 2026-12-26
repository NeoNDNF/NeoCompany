import { scrypt, randomBytes, timingSafeEqual, createHash, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
const kdf = promisify(scrypt), P = { N: 16384, r: 8, p: 1 };
export const hashPass = async p => { const s = randomBytes(16); return s.toString('hex') + ':' + (await kdf(p.normalize('NFKC'), s, 32, P)).toString('hex'); };
const DUMMY = await hashPass(randomBytes(12).toString('hex'));
// Sempre calcula o hash, exista ou não o usuário, para não revelar quem tem conta pelo tempo de resposta.
export async function checkPass(p, h) { const [s, k] = (h || DUMMY).split(':'), d = await kdf(p.normalize('NFKC'), Buffer.from(s, 'hex'), 32, P); return timingSafeEqual(d, Buffer.from(k, 'hex')) && !!h; }
export const sha = t => createHash('sha256').update(t).digest('hex');
// Certificado de visitante: a hora em que ele começou, assinada. Prova quanto tempo de jogo ele pode ter sem conta.
const mac = (k, t) => createHmac('sha256', k).update('guest.' + t).digest();
export const certify = (k, t = Date.now()) => t.toString(36) + '.' + mac(k, t.toString(36)).toString('base64url');
export function certTime(k, c) { const m = /^([0-9a-z]{6,12})\.([\w-]{43})$/.exec(typeof c === 'string' ? c : ''); if (!m) return null; const s = Buffer.from(m[2], 'base64url'); return s.length === 32 && timingSafeEqual(s, mac(k, m[1])) ? parseInt(m[1], 36) : null; }
export const newToken = () => randomBytes(32).toString('base64url');
export const newRecovery = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = randomBytes(16); return Array.from(b, (v, i) => (i && i % 4 === 0 ? '-' : '') + A[v % A.length]).join(''); };
// O código vale digitado de qualquer jeito: minúsculo, sem traço, com espaço ou traço trocado pelo teclado. Devolve null se não tiver as 16 letras.
export const readCode = c => { const s = String(c || '').slice(0, 80).toUpperCase().replace(/[^A-Z0-9]/g, ''); return s.length === 16 ? s.match(/.{4}/g).join('-') : null; };
export function limiter(max, ms) {
  const m = new Map(); setInterval(() => { const t = Date.now(); for (const [k, v] of m) if (v.t < t) m.delete(k); }, 60000).unref();
  return { hit(k) { const t = Date.now(); let v = m.get(k); if (!v || v.t < t) m.set(k, v = { n: 0, t: t + ms }); return ++v.n > max; }, full(k) { const v = m.get(k); return !!v && v.t > Date.now() && v.n >= max; }, clear(k) { m.delete(k); } };
}

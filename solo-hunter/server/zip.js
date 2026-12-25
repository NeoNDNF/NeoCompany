// Compacta o que o servidor manda para o grupo: uma linha contínua por conexão, então cada pacote aproveita os anteriores.
// É feito aqui, e não na extensão do WebSocket, porque o intermediário do Render tira a extensão no caminho.
import { createDeflateRaw, constants } from 'node:zlib';
export function pack(ws) {
  const z = createDeflateRaw({ level: 1, windowBits: 13, memLevel: 7 }); let q = [], parts = [], busy = false, off = false;
  const run = () => {
    if (busy || off || !q.length) return; busy = true; const s = q.join(''); q = []; z.write(s);
    z.flush(constants.Z_SYNC_FLUSH, () => { busy = false; if (off) return; const b = Buffer.concat(parts); parts = []; if (ws.readyState === 1) ws.send(b, { binary: true }); run(); });
  };
  z.on('data', b => parts.push(b)); z.on('error', () => { off = true; ws.terminate(); }); ws.on('close', () => { off = true; z.close(); });
  return s => { if (!off) { q.push(s + '\n'); run(); } };
}

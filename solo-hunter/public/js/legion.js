// A habilidade de cada sombra. Usada pelo motor (celular e servidor) e pela tela.
// tipo: como ela acerta. ar: do que ela é feita (o desenho, em legionfx.js). col: a cor.
import { BOSSES } from './data.js';
import * as Aim from './aim.js';

const TAU = Math.PI * 2, { hypot: hyp, atan2, cos, sin, min, max } = Math;
const K = (n, k, f, col) => ({ n, k, f, col });
export const POWER = {
  rainha: K('Chuva de Ossos', 'rain', 'bone', '#e8dcb8'), goarcano: K('Magia Roubada', 'seek', 'star', '#7fa8ff'), golem: K('Punho da Caverna', 'slam', 'rock', '#b8b2a0'),
  cobra: K('Bote Venenoso', 'dash', 'slime', '#a8e05a'), jacare: K('Maré Baixa', 'ring', 'water', '#6fd0c0'), reisapo: K('Lodo Real', 'pool', 'slime', '#8fd05a'),
  senhororc: K('Machado dos Dois Clãs', 'cross', 'blade', '#ff8a5a'), banshee: K('Grito Que Chega Antes', 'ring', 'soul', '#c9fff0'), rainhaesc: K('Ferrão da Duna', 'spikes', 'sand', '#ffd08a'), reisombrio: K('Ordem do Trono Frio', 'guard', 'blade', '#9aa0d8'),
  reiesp: K('Corte da Outra Margem', 'cuts', 'soul', '#a8c0ff'), hidraf: K('Três Bocas', 'fan', 'fire', '#ff9a3c'), corvoz: K('Revoada do Enterro', 'seek', 'feather', '#8fb8ff'),
  leviataz: K('Teto de Gelo', 'spikes', 'ice', '#a8f0ff'), furia: K('Trovão com Nome', 'rain', 'bolt', '#ffe27a'), dragaogel: K('Sopro do Inverno', 'beam', 'ice', '#d0f4ff'),
  arcanjoz: K('Queda do Arcanjo', 'cross', 'feather', '#ff6a5a'), caosz: K('Regra Nenhuma', 'hole', 'bolt', '#ff6aa0'), olhoz: K('Veredito', 'beam', 'eye', '#ff5a4a'), senhorinf: K('Aluguel Atrasado', 'pool', 'fire', '#ff6a2a'),
  imperador: K('Marcha das Cinzas', 'spikes', 'fire', '#ff8a4a'), arauto: K('O Anúncio', 'ring', 'holy', '#ffc0a0'), fenixz: K('Voo do Último Dia', 'dash', 'fire', '#ffb04a'),
  semnome: K('Prece Esquecida', 'rain', 'holy', '#ffe08a'), raizes: K('Canteiro', 'spikes', 'thorn', '#9ad05a'), monarca: K('Muralha de Éter', 'guard', 'glass', '#aef0ff'),
  primeiro: K('O Primeiro Golpe', 'cuts', 'void', '#c79bff'), dragaonada: K('Fome de Estrelas', 'hole', 'void', '#b58cff'), monarcac: K('Exército Que Não Acordou', 'seek', 'soul', '#b58cff'), rainharosa: K('Rega de Sangue', 'mend', 'rose', '#ff5a7a'),
  arquiteto: K('Linha Apagada', 'cross', 'glass', '#ffffff'), guardiao: K('Nenhuma Alma Passa', 'cross', 'soul', '#c9b6ff'),
  colosso: K('Mil Donos', 'rain', 'blade', '#ff9a8a'), estandarteb: K('Última Ordem', 'guard', 'fire', '#ffb07a'), capita: K('Ninguém Fica Para Trás', 'cuts', 'blade', '#ff6a74'),
  gulosa: K('Engolir', 'hole', 'gold', '#ffc24d'), leiloeiro: K('Dou-lhe Três', 'slam', 'gold', '#ffcf5a'), mercador: K('Oferta Final', 'rain', 'gold', '#ffb347'),
  levvidro: K('Maré de Cacos', 'fan', 'glass', '#9ff5ff'), maemedusa: K('Ninho de Luz', 'seek', 'water', '#ff9ae0'), rainhar: K('Quem Você Acertou', 'cuts', 'glass', '#bff4fb'),
  relojoeira: K('Meia-Noite', 'ring', 'clock', '#ffe08a'), torre: K('Desabar', 'slam', 'rock', '#9aa8e8'), arqverd: K('Folha em Branco', 'beam', 'holy', '#fff2c8'),
  legiaoa: K('Todos de Uma Vez', 'seek', 'blade', '#ff5a6a'), carrasco: K('Sentença', 'slam', 'blade', '#ff2f4a'), voce: K('Tudo o Que Você Faz', 'cuts', 'rose', '#ff4a62'),
  colossor: K('Desenterrado', 'slam', 'soul', '#8af0b8'), capitar: K('A Promessa Quebrada', 'cuts', 'soul', '#c8ffe0'), coveira: K('Cova Aberta', 'hole', 'bone', '#8af0b8'),
  gulosar: K('Tudo Fiado', 'mend', 'gold', '#d9a0ff'), leiloeiror: K('Arrematado', 'cross', 'gold', '#ff9ae0'), cobrador: K('Juros de Alma', 'seek', 'gold', '#ffd05a'),
  levvidror: K('Cauda Remendada', 'dash', 'glass', '#8ff0ff'), rainhar2: K('Rosto Emprestado', 'beam', 'glass', '#bfe8ff'), afogado: K('O Fundo do Mar', 'pool', 'water', '#6fdcff'),
  relojoeirar: K('Hora Morta', 'rain', 'clock', '#ffb0a0'), arqverdr: K('Rasura', 'fan', 'holy', '#ff9a7a'), sineiro: K('Última Badalada', 'ring', 'holy', '#fff0b8'),
  legiaor: K('Os Que Queimaram', 'rain', 'fire', '#ff7a3a'), carrascor: K('Machado sem Dono', 'cross', 'fire', '#ff9a5a'), regente: K('Mesmo Sem Coroa', 'beam', 'fire', '#ffb347'), ruina: K('O Que Sobra', 'slam', 'void', '#ff5a3a'),
  cervoz: K('Galhada', 'dash', 'thorn', '#8dffb0'), micelio: K('Nuvem de Esporos', 'pool', 'thorn', '#d8ffb0'), maeraiz: K('Primeira Colheita', 'mend', 'thorn', '#8dffb0'),
  baleia: K('Canto da Noite', 'ring', 'star', '#c8d8ff'), gemeos: K('Um Aponta, Outro Acerta', 'cuts', 'star', '#ffd8f0'), naonascido: K('Sonho Pesado', 'hole', 'star', '#ffffff'),
  porteiro: K('Porta na Cara', 'guard', 'holy', '#c9b6ff'), rascunho: K('Rabisco', 'fan', 'void', '#a98aff'), origem: K('Antes de Tudo', 'cross', 'star', '#fff0b0'),
  carteirao: K('Entrega Urgente', 'seek', 'holy', '#fff2d8'), matilha: K('A Rua Inteira Late', 'dash', 'bolt', '#ffd86a'), recrutador: K('Proposta Irrecusável', 'fan', 'gold', '#7de0ff'),
  comboio: K('Sem Freio na Descida', 'dash', 'rock', '#ff8a4a'), encruzilhada: K('Vire à Esquerda', 'cross', 'bolt', '#ffb04a'), fomeestrada: K('Engarrafamento', 'hole', 'rock', '#ff6a3a'),
  estante: K('Mil Páginas', 'rain', 'holy', '#ffe0a0'), tracarainha: K('Buraco no Papel', 'pool', 'sand', '#f0e0c0'), arquivista: K('Linha Riscada', 'spikes', 'void', '#ff5a7a'),
  campfogo: K('Mundo em Chamas', 'ring', 'fire', '#ff7a3a'), camplanca: K('Mar Vencido', 'spikes', 'water', '#6fc8ff'), campsombra: K('Sem Nome, Sem Som', 'cuts', 'void', '#8a6aff'), campcoroa: K('Decreto do Exilado', 'beam', 'gold', '#ffd24a'),
  campeaz: K('Aplausos', 'slam', 'gold', '#ff3a5a'), juizpedra: K('Martelo do Tribunal', 'slam', 'rock', '#b0a8e0'), juizferro: K('Culpado', 'rain', 'blade', '#ff5a72'), numeroum: K('Primeiro da Fila', 'beam', 'star', '#f4f0ff')
};
// O que o jogador lê na ficha.
export const HOW = {
  slam: 'Esmaga a área onde há mais inimigos', ring: 'Explode em volta da sombra e atordoa os comuns', rain: 'Cai do céu sobre vários inimigos', fan: 'Dispara um leque que atravessa todos', seek: 'Solta projéteis que perseguem os inimigos', dash: 'Avança atravessando quem estiver no caminho',
  beam: 'Um raio longo na direção com mais inimigos', cross: 'Dois cortes gigantes que se cruzam no alvo', spikes: 'Rompe o chão em linha até o alvo', pool: 'Cobre o chão e queima quem ficar em cima', hole: 'Puxa os inimigos e explode', cuts: 'Corta vários inimigos num piscar de olhos', guard: 'Chama a atenção dos inimigos e protege você com um escudo', mend: 'Rouba vida dos inimigos e cura você'
};
// Quanto melhor a sombra, mais vezes ela usa e mais forte bate. q: a força (tier) dela agora; estrela aumenta a área e os golpes.
export const cdOf = q => 13.5 - 0.27 * min(13, max(0, q)) - 0.1 * max(0, min(21, q) - 13);
export const mulOf = q => 1 + 0.04 * min(21, max(0, q));
// Dano de um uso inteiro, em golpes comuns: [cada acerto, quantos]
export const HIT = { slam: [3.1, 1], ring: [2.5, 1], rain: [0.95, 5], fan: [1.35, 5], seek: [0.7, 6], dash: [3.2, 1], beam: [2.9, 1], cross: [1.6, 2], spikes: [1.45, 5], pool: [0.38, 8], hole: [0.24, 6], cuts: [0.95, 4], guard: [1.9, 1], mend: [2.4, 1] };
export const GAP = 1.4; // sombras do mesmo dono nunca soltam tudo junto

// f: { zone, shoot, ev, taunt } do motor. Devolve false se não há em quem usar.
export function unleash(r, s, p, pow, f) {
  const z = POWER[s.b]; if (!z) return false; const L = Aim.live(r).filter(e => hyp(e.x - p.x, e.y - p.y) < 300 && hyp(e.x - s.x, e.y - s.y) - e.r < 330); if (!L.length) return false;
  const n = 1 + 0.12 * s.star, m = pow * mulOf(s.q || 0), at = (R, tel) => Aim.spot(r, s, R, m * 3, { reach: 320, tel }) || L[0], mk = c => Aim.marks(r, s, c, m, 320, 1.5), O = { own: s.own, col: z.col, st: 'lg', f: z.k + ':' + z.f, sh: 1, kind: 4 };
  const C = (x, y, R, tel, d) => f.zone({ ...O, k: 'c', x, y, r: Math.round(R * n), tel, dmg: m * d }), near = L.reduce((a, e) => hyp(e.x - s.x, e.y - s.y) < hyp(a.x - s.x, a.y - s.y) ? e : a, L[0]);
  let a = atan2(near.y - s.y, near.x - s.x);
  switch (z.k) {
    case 'slam': { const q = at(82, 0.45); C(q.x, q.y, 82, 0.45, 3.1); break; }
    case 'ring': if (hyp(near.x - s.x, near.y - s.y) - near.r > 105) { const q = at(110, 0); s.x += (q.x - s.x) * 0.8; s.y += (q.y - s.y) * 0.8; } f.zone({ ...O, k: 'c', x: s.x, y: s.y, r: Math.round(118 * n), tel: 0.4, dmg: m * 2.5, fz: 0.8 }); break;
    case 'rain': { const c = 5 + s.star; mk(c).forEach((q, i) => C(q.x + (i % 2 ? 9 : -9) * (i > 1), q.y + (i % 3 - 1) * 8 * (i > 1), 40, 0.35 + i * 0.12, 0.95)); break; }
    case 'fan': { const c = 5 + s.star; for (let i = 0; i < c; i++) f.shoot(s.x, s.y - 14, a + (i - (c - 1) / 2) * 0.2, 330, { r: 10, life: 1.1, dmg: m * 1.35, own: s.own, col: z.col, st: 'lg:' + z.f, kind: 4, pier: 1, sh: 1 }); break; }
    case 'seek': { const c = 6 + s.star; mk(c).forEach((q, i) => f.shoot(s.x, s.y - 18, a + (i - (c - 1) / 2) * 0.6, 235, { r: 8, life: 2.4, dmg: m * 0.7, own: s.own, col: z.col, st: 'lg:' + z.f, kind: 4, home: 7, tg: q.id, sh: 1 })); break; }
    case 'dash': { const q = Aim.ray(r, s, 210, 58, m * 3, { tel: 0.15 }); if (q) a = q.a; const len = 210; f.zone({ ...O, k: 'l', x: s.x, y: s.y, a, len, w: 58 * n, tel: 0.15, dmg: m * 3.2 }); s.rush = { t: 0.22, vx: cos(a) * len / 0.22, vy: sin(a) * len / 0.22 }; break; }
    case 'beam': { const q = Aim.ray(r, s, 380, 40, m * 3, { tel: 0.35 }); if (q) a = q.a; f.zone({ ...O, k: 'l', x: s.x, y: s.y - 6, a, len: 380, w: 40 * n, tel: 0.35, dmg: m * 2.9 }); break; }
    case 'cross': { const q = at(70, 0.35), w = 230 * n; for (const [i, g] of [[0, 0.62], [1, -0.62]]) f.zone({ ...O, k: 'l', x: q.x - cos(g) * w / 2, y: q.y - sin(g) * w / 2, a: g, len: w, w: 40, tel: 0.35 + i * 0.14, dmg: m * 1.6 }); break; }
    case 'spikes': { const q = at(50, 0.3); a = atan2(q.y - s.y, q.x - s.x); const d = hyp(q.x - s.x, q.y - s.y), c = 5; for (let i = 1; i <= c; i++) { const u = d - (c - 1 - i) * 42; if (u > 10) C(s.x + cos(a) * u, s.y + sin(a) * u, 38, 0.16 + i * 0.09, 1.45); } break; }
    case 'pool': { const q = at(70, 0.3); f.zone({ ...O, k: 'pool', x: q.x, y: q.y, r: 70 * n, tel: 0.3, dur: 3.2, dps: m * 0.95 }); C(q.x, q.y, 60, 0.3, 0.8); break; }
    case 'hole': { const q = at(66, 0.2); f.zone({ ...O, k: 'hole', x: q.x, y: q.y, r: 62 * n, dur: 1.8, dmg: m * 0.24 }); break; }
    case 'cuts': { const c = 4 + s.star, T = mk(c); T.forEach((q, i) => C(q.x, q.y, 34, 0.12 + i * 0.13, 0.95)); const q = T[T.length - 1], b = Aim.beside(r, L.find(e => e.id === q.id) || near, a, 22); s.x = b.x; s.y = b.y; break; }
    case 'guard': p.shield = Math.max(p.shield, p.max * (0.07 + 0.02 * s.star)); p.shT = Math.max(p.shT, 6); f.ev('fx', 'block', Math.round(p.x), Math.round(p.y)); C(s.x, s.y, 105, 0.35, 1.9); f.taunt(s, L); break;
    case 'mend': { const q = at(78, 0.4); C(q.x, q.y, 78, 0.4, 2.4); f.heal(p, p.max * 0.05); break; }
  }
  f.ev('shk', s.id, s.b, Math.round(s.x), Math.round(s.y), Math.round(a * 100) / 100); return true;
}
export const powerOf = b => BOSSES[b] && POWER[b];

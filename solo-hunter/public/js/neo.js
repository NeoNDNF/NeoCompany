// O mundo de depois da traição: dados e contas. Aqui nada tem teto: a ameaça, o nível, o rank e os itens sobem para sempre.
// Este arquivo só acrescenta coisas às tabelas de data.js; o mundo antigo continua igual.
import * as D from './data.js';
import { POWER } from './power.js';

const { min, max, floor, round, pow } = Math;
export const NB = 28; // primeiro bioma do mundo novo
export const T0 = 100; // no motor, r.T = T0 + ameaça: as curvas de data.js entendem isso
export const grow = L => pow(1 + max(0, L) / 4, 4.8);
export const mult = L => (1 + L * 0.035) * (1 + L / (L + 60)) * pow(1 + L / 90, 1.2); // o que se espera de equipamento, atributos e poderes nessa altura
// O que muda de um mundo para o outro: vida, dano, defesa, cash e EXP de uma partida na ameaça L.
D.MOB_HP.neo = L => 46 * grow(L) * mult(L) * (0.42 + 4.4 * L / (L + 20)); D.MOB_ATK.neo = L => 9.5 * grow(L) * (1 + L * 0.004); D.DEF_K.neo = L => 14 * grow(L) * (1 + L * 0.008);
D.RUN_CASH.neo = L => 120 * pow(1 + L / 4, 3.4); D.RUN_EXP.neo = L => 260 * pow(1 + L / 9, 1.9);
export const runsFor = l => 0.038 + l * 0.0018 + pow(max(0, l - 50) / 230, 1.25);
export const expNeed = l => round(D.RUN_EXP.neo(l) * runsFor(l));

// ---------- ranks ----------
export const FAM = [
  { n: 'Errante', c: '#a9b8b4', c2: '#5a6a68', d: 'Ninguém sabe o seu nome' },
  { n: 'Desperto', c: '#6fe0ff', c2: '#1f6a8a', d: 'O corpo lembra o que a cabeça esqueceu' },
  { n: 'Algoz', c: '#ff7a5a', c2: '#8a2a1a', d: 'Os reinos já trancam a porta' },
  { n: 'Flagelo', c: '#d08aff', c2: '#5a1f8a', d: 'Rezam para que você passe longe' },
  { n: 'Soberano', c: '#ffd24a', c2: '#8a5a0a', d: 'Sem trono, sem exército, sem igual' },
  { n: 'Divino', c: '#fff2c8', c2: '#c89a4a', d: 'Os falsos deuses têm medo do escuro' },
  { n: 'Eterno', c: '#ff5a8a', c2: '#3a1f6a', d: 'Não existe um fim para você' }
];
const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const roman = n => { let s = ''; for (const [v, r] of ROM) while (n >= v) { s += r; n -= v; } return s; };
export const famOf = i => min(6, floor(i / 5)), tierIn = i => i < 30 ? i % 5 + 1 : i - 29;
export const rankName = i => FAM[famOf(i)].n + ' ' + roman(min(3999, tierIn(i)));
export const rankCol = i => FAM[famOf(i)].c;
const LV = [1, 8, 18, 30, 45, 60, 75, 90, 105, 120, 140, 160, 180, 205, 230, 250, 280, 310, 340, 370, 400, 450, 500, 550, 600, 650, 720, 790, 860, 930];
export const rankLvl = i => i < 30 ? LV[i] : 1000 + (i - 30) * 100;
export const rankK = i => pow(1.06, min(30, i)) * (1 + 0.02 * max(0, i - 30));
export const RITE = [60, 140, 250, 400, 650, 1000]; // ameaça de cada traidor; o rank seguinte à família dele só abre com ele no chão
// O feito que cada rank pede, além do nível. [tipo, quanto]
const FEAT = [0, ['portal', 4], ['caca', 12], ['castelo', 22], ['colosso', 34], ['rito', 0], ['mina', 66], ['abismo', 78], ['pesadelo', 92], ['poderes', 6], ['rito', 1], ['castelo', 150], ['q', 3], ['tumulo', 190], ['mina', 215],
  ['rito', 2], ['colosso', 265], ['poderes', 14], ['abismo', 330], ['caca', 355], ['rito', 3], ['q', 4], ['pesadelo', 480], ['tumulo', 530], ['poderes', 26], ['rito', 4], ['castelo', 700], ['colosso', 770], ['q', 5], ['abismo', 920], ['rito', 5]];
const LOOPF = ['caca', 'castelo', 'colosso', 'mina', 'abismo', 'pesadelo', 'portal', 'tumulo'];
export const featOf = i => i <= 30 ? FEAT[i] || null : [LOOPF[(i - 31) % LOOPF.length], 1000 + (i - 30) * 100];
export const slotsAt = i => i < 2 ? 1 : i < 4 ? 2 : i < 8 ? 3 : i < 15 ? 4 : 5; // quantos poderes ficam acesos ao mesmo tempo
export const rankGems = i => i < 30 ? 10 + 5 * famOf(i) + (i % 5 === 0 ? 25 : 0) : 40;

// ---------- lugares ----------
// Cada um dá uma coisa. `at`: nível em que abre. pay: [EXP, moedas, essência] de uma partida cheia.
export const PLACES = {
  portal: { n: 'Portais', g: 'EXP e armas', d: 'Atravesse, limpe as ondas e derrube quem guarda o outro lado.', i: 'portal', c: '#62f0c4', at: 1, pay: [1, 0.45, 0.5] },
  caca: { n: 'Caçadas', g: 'Poderes para devorar', d: 'Escolha um procurado, siga o rastro e arranque o poder dele.', i: 'claw', c: '#ff7a5a', at: 5, pay: [0.7, 0.4, 0.9] },
  mina: { n: 'Minas Reais', g: 'Moedas', d: 'Encha o saco e saia antes de o teto cair. Quem morre deixa metade lá dentro.', i: 'bag', c: '#ffc83d', at: 10, pay: [0.35, 3.4, 0.3] },
  castelo: { n: 'Castelos', g: 'Relíquias', d: 'Cinco salas, três portas em cada uma e o capitão no fim.', i: 'castle', c: '#d0a0ff', at: 15, pay: [0.7, 0.5, 0.6] },
  colosso: { n: 'Colossos', g: 'Elmos, armaduras e manoplas', d: 'Escolha a parte do gigante. A peça sai de onde você quebrar.', i: 'armor', c: '#8fd8ff', at: 22, pay: [0.65, 0.5, 0.6] },
  abismo: { n: 'Abismo', g: 'Essência e éter', d: 'Cada andar é pior que o de cima. Desça até não aguentar mais.', i: 'abyss', c: '#8f7aff', at: 35, pay: [0.5, 0.3, 3.2] },
  pesadelo: { n: 'Pesadelo', g: 'Armas vivas', d: 'O mesmo reino, só que ele sonha com você. O chão abre os olhos.', i: 'lua', c: '#ff2f5a', at: 48, pay: [0.8, 0.4, 0.8] },
  tumulo: { n: 'Túmulo do Rei', g: 'O que era seu', d: 'As três sombras que não traíram ainda guardam a porta. Elas não sabem quem você é.', i: 'crown', c: '#cfe8d8', at: 150, pay: [0.8, 0.5, 0.8] }
};
export const PK = Object.keys(PLACES);
export const PARTS = { e: { n: 'Cabeça', g: 'Elmo' }, p: { n: 'Peito', g: 'Armadura' }, m: { n: 'Mãos', g: 'Manoplas' } };
// Quanto se pode subir de uma vez: a maior ameaça já vencida, mais um passo.
export const reachOf = top => max(6, top + 6 + floor(top * 0.09));
// O quanto a luta combina com a força do caçador.
export const HEAT = [{ n: 'Passeio', c: '#8fb0a8' }, { n: 'Justo', c: '#62f0c4' }, { n: 'Difícil', c: '#ffd24a' }, { n: 'Brutal', c: '#ff8a3a' }, { n: 'Impiedoso', c: '#ff3a4a' }];
export const heatOf = (L, fair) => { const k = grow(L) * mult(L) / (grow(fair) * mult(fair)); return k < 0.72 ? 0 : k < 1.2 ? 1 : k < 1.7 ? 2 : k < 2.6 ? 3 : 4; };
export const heatPay = [0, 0, 0.15, 0.35, 0.7]; // sorte e paga a mais por aceitar uma luta pior

// ---------- os seis reinos ----------
const bio = (n, f1, f2, edge, glow, sky, prop, dust) => ({ n, f1, f2, edge, glow, sky, prop, dust });
D.BIOMES.push(
  bio('Cidade que Espia', '#4a3450', '#3a2842', '#170d1c', '#ffb84a', ['#1c0f26', '#8a4a6a'], 'lampeye', '#ffd89a'),
  bio('Muralha Sem Porta', '#46556a', '#384658', '#121a26', '#8fbcff', ['#17243a', '#6f8fb8'], 'shieldwall', '#d0e2ff'),
  bio('Vale das Mortalhas', '#7a6470', '#685260', '#2a1a24', '#ff9ab8', ['#4a2a3e', '#e0a8b0'], 'loom', '#ffe0e8'),
  bio('Catedral Calada', '#2f4a42', '#253c36', '#0b1714', '#9affc0', ['#0c211c', '#4a8a6a'], 'candles', '#d8ffe4'),
  bio('Mata de Ossos', '#5a3a34', '#4a2e2a', '#1e0f0d', '#ff6a4a', ['#2e100e', '#b0503a'], 'ribs', '#ffc8a8'),
  bio('Trono Herdado', '#352c4c', '#2a233e', '#0e0a18', '#c79bff', ['#100a1e', '#5a3a8a'], 'throneruin', '#e6d0ff'),
  bio('Minas Reais', '#5a4632', '#4a3928', '#1a120a', '#ffc83d', ['#1e1408', '#7a5a2a'], 'orebeam', '#ffe08a'),
  bio('Planície dos Colossos', '#4a5f66', '#3c4f56', '#131e22', '#8fd8ff', ['#1c2f3a', '#7fb0c0'], 'giantbone', '#dff4ff'),
  bio('Túmulo do Rei', '#4e5a50', '#404a42', '#141a16', '#cfe8d8', ['#1a2620', '#7a9a86'], 'oldking', '#eafff0')
);
export const LAND = { mina: NB + 6, colosso: NB + 7, tumulo: NB + 8 };
export const KING = [
  { b: 'vesga', cap: 'zelador', n: 'Cidade que Espia', c: '#ffb84a', was: 'Era os seus olhos. Contava para você o que havia depois da curva.', now: 'Agora vigia uma cidade inteira e ninguém fecha a cortina.', mobs: ['janela7', 'lampiao7', 'gatuno', 'janela7', 'lampiao7'] },
  { b: 'bastiao', cap: 'portasete', n: 'Muralha Sem Porta', c: '#8fbcff', was: 'Era o seu escudo. Nunca deixou uma flecha passar.', now: 'Ergueu um muro em volta de tudo. Ninguém entra. Ninguém sai.', mobs: ['lanceirom', 'escudao', 'ariete', 'lanceirom', 'ariete'] },
  { b: 'linho', cap: 'alfaiate', n: 'Vale das Mortalhas', c: '#ff9ab8', was: 'Era quem costurava as suas feridas.', now: 'Ainda costura. Os mortos daqui não têm permissão para descansar.', mobs: ['carretel', 'agulheira', 'mortalha', 'carretel', 'agulheira'] },
  { b: 'mudo', cap: 'sacristao', n: 'Catedral Calada', c: '#9affc0', was: 'Era a sua voz. Falava com os exércitos quando você cansava.', now: 'Proibiu o seu nome. Depois proibiu todos os outros.', mobs: ['coroinha', 'velaviva', 'sinomudo', 'coroinha', 'velaviva'] },
  { b: 'fera', cap: 'matilhao', n: 'Mata de Ossos', c: '#ff6a4a', was: 'Era quem caçava para você nas noites de fome.', now: 'A fome dela não passou. A floresta é o que sobrou da mesa.', mobs: ['lobosso', 'galhudo', 'costelao', 'lobosso', 'galhudo'] },
  { b: 'caim', cap: 'mordomo', n: 'Trono Herdado', c: '#c79bff', was: 'Era a primeira. A que se levantou quando você ainda tinha medo do escuro.', now: 'Senta na sua cadeira. A espada ainda está suja.', mobs: ['guardareal', 'herdeiro', 'bajulador', 'guardareal', 'herdeiro'] }
];
const sp = (f, c, c2, o) => ({ f, c, c2, ...o }), M = (n, ai, spr, o = {}) => ({ n, ai, spr, hp: 1, atk: 1, spd: 62, r: 13, s: 1, neo: 1, ...o });
Object.assign(D.MOBS, {
  janela7: M('Janela que Olha', 'shoot', sp('n:window', '#6a4a5a', '#ffb84a'), { hp: 1.1, spd: 70, r: 15, s: 1.15, fly: 1 }),
  lampiao7: M('Acendedor', 'chase', sp('n:lamper', '#3a2a44', '#ffb84a'), { hp: 1.3, atk: 1.1, spd: 84, r: 13, s: 1.1 }),
  gatuno: M('Gatuno de Telhado', 'charge', sp('n:roofcat', '#2a2038', '#ffd84a'), { hp: 1.2, atk: 1.2, spd: 118, r: 14, s: 1.1 }),
  lanceirom: M('Lanceiro do Muro', 'duel', sp('n:pikeman', '#5a6f8a', '#cfe0ff'), { hp: 1.5, atk: 1.2, spd: 88, r: 13, s: 1.15 }),
  escudao: M('Escudo Andante', 'slam', sp('n:shieldman', '#6a7f9a', '#8fbcff'), { hp: 3.4, atk: 1.7, spd: 46, r: 22, s: 1.4, armor: .25 }),
  ariete: M('Aríete Vivo', 'charge', sp('n:ram', '#6a5644', '#c8d8f0'), { hp: 2, atk: 1.4, spd: 92, r: 18, s: 1.25 }),
  carretel: M('Carretel', 'chase', sp('n:spool', '#e8d0c0', '#ff6a8a'), { hp: 1, spd: 104, r: 12, s: 1 }),
  agulheira: M('Agulheira', 'shoot', sp('n:needler', '#f0e0e4', '#c84a6a'), { hp: 1.2, spd: 68, r: 14, s: 1.15, tri: 1 }),
  mortalha: M('Mortalha', 'cura', sp('n:shroud', '#f4ecee', '#ff9ab8'), { hp: 1.3, spd: 58, r: 14, s: 1.2, fly: 1 }),
  coroinha: M('Coroinha', 'chase', sp('n:acolyte', '#2a4a3e', '#e8d08a'), { hp: 1.3, atk: 1.1, spd: 86, r: 12, s: 1.05 }),
  velaviva: M('Vela Viva', 'shoot', sp('n:candle', '#f0e8d0', '#9affc0'), { hp: 1.1, spd: 60, r: 13, s: 1.1, tri: 1 }),
  sinomudo: M('Sino sem Língua', 'slam', sp('n:bell', '#8a7a4a', '#9affc0'), { hp: 3.4, atk: 1.7, spd: 48, r: 21, s: 1.4, armor: .2 }),
  lobosso: M('Lobo de Osso', 'charge', sp('n:bonewolf', '#ece2cc', '#ff6a4a'), { hp: 1.4, atk: 1.3, spd: 120, r: 15, s: 1.2 }),
  galhudo: M('Galhudo', 'shoot', sp('n:antler', '#5a3a2a', '#ffb08a'), { hp: 1.3, spd: 76, r: 13, s: 1.2 }),
  costelao: M('Costelão', 'slam', sp('n:ribcage', '#e0d4ba', '#ff4a3a'), { hp: 3.6, atk: 1.8, spd: 50, r: 22, s: 1.45 }),
  guardareal: M('Guarda do Herdeiro', 'duel', sp('n:royalguard', '#3a3056', '#ffd24a'), { hp: 1.7, atk: 1.25, spd: 98, r: 14, s: 1.2 }),
  herdeiro: M('Pequeno Herdeiro', 'chase', sp('n:heir', '#1a1428', '#c79bff'), { hp: 1.2, atk: 1.2, spd: 108, r: 11, s: 1 }),
  bajulador: M('Bajulador', 'cura', sp('n:courtier', '#5a3a7a', '#ffd24a'), { hp: 1.5, spd: 66, r: 13, s: 1.15 }),
  mineiro: M('Mineiro Esquecido', 'chase', sp('n:miner', '#6a5a44', '#ffc83d'), { hp: 1.4, atk: 1.2, spd: 80, r: 13, s: 1.1 }),
  carrinho: M('Carrinho Desgovernado', 'charge', sp('n:cart', '#6a5a50', '#ffc83d'), { hp: 1.6, atk: 1.4, spd: 110, r: 16, s: 1.15 }),
  veio: { n: 'Veio de Ouro', ai: 'still', spr: sp('n:vein', '#6a5844', '#ffc83d'), hp: 2.2, atk: 0, spd: 0, r: 22, s: 1.3, neo: 1 },
  veiorico: { n: 'Veio Real', ai: 'still', spr: sp('n:vein', '#4a4054', '#9ff5ff', { rich: 1 }), hp: 5, atk: 0, spd: 0, r: 26, s: 1.6, neo: 1 }
});
const Z = (n, k, spr, o) => ({ n, t: NB + k, spr, hp: 1.6, r: 30, s: 2.7, spd: 80, role: 'melee', neo: 1, ...o });
Object.assign(D.BOSSES, {
  vesga: Z('Vesga', 0, sp('n:vesga', '#3a2448', '#ffb84a'), { ttl: 'Os olhos do rei', hp: 1.7, spd: 96, role: 'ranged', aura: ['crit', 14], say: ['Eu vi você chegando faz três dias. Só não vi quem você era.', 'Esse jeito de esquivar... Eu já olhei para isso antes.', ''],
    p1: [['homing', 5], ['laser', 3], ['blink', 2]], p2: [['laser', 5], ['mirror', 6], ['rain', 9], ['blink', 3]] }),
  bastiao: Z('Bastião', 1, sp('n:bastiao', '#5a7090', '#cfe4ff'), { ttl: 'O escudo do rei', hp: 2.1, r: 36, s: 3, spd: 66, role: 'tank', aura: ['def', 60], say: ['Volte. Nada passa por aqui. Eu prometi isso a alguém.', 'Só uma pessoa quebrava a minha guarda assim.', ''],
    p1: [['slam'], ['dash', 3], ['ring', 16]], p2: [['slam'], ['halves', 3], ['stamp', 4], ['dash', 5]] }),
  linho: Z('Linho', 2, sp('n:linho', '#f0dce2', '#d83a5a'), { ttl: 'A mão que costurava', hp: 1.8, spd: 88, role: 'ranged', aura: ['hp', 60], say: ['Fique parado. Eu costuro melhor quando não grita.', 'Essa cicatriz... fui eu que fechei?', ''],
    p1: [['chain', 4], ['blades', 9], ['cross', 5]], p2: [['blades', 13], ['chain', 6], ['cage', 9], ['cross', 7]] }),
  mudo: Z('Mudo', 3, sp('n:mudo', '#1f3a32', '#e8d08a'), { ttl: 'A voz do rei', hp: 1.9, r: 32, s: 3, spd: 76, role: 'ranged', aura: ['cdr', 10], say: ['...', '... ... você.', ''],
    p1: [['toll', 3], ['pools', 5], ['ring', 14]], p2: [['toll', 4], ['spiral', 34], ['doors', 5], ['pools', 7]] }),
  fera: Z('Fera', 4, sp('n:fera', '#6a2a24', '#ffe0c0'), { ttl: 'A caçadora do rei', hp: 1.9, r: 34, s: 3, spd: 124, role: 'melee', aura: ['critd', 60], say: ['Carne nova. Cheira a coisa antiga.', 'Eu conheço esse cheiro. Eu dormia do lado dele.', ''],
    p1: [['leap', 3], ['jabs', 5], ['dash', 3]], p2: [['leap', 4], ['jabs', 7], ['roots', 6], ['dash', 6]] }),
  caim: Z('Caim', 5, sp('n:caim', '#16101f', '#c79bff'), { ttl: 'A primeira sombra', hp: 2.4, r: 34, s: 3.2, spd: 112, role: 'melee', aura: ['atk', 90], say: ['Eu esperei você ficar velho. Você sabe o que é esperar?', 'De novo. Quantas vezes eu preciso matar você?', 'Por que você não me deixou morrer com você?'],
    p1: [['jabs', 5], ['blink', 3], ['halves', 2], ['blades', 11]], p2: [['blink', 4], ['mirror', 8], ['laser', 5], ['jabs', 7]], p3: [['doors', 6], ['blades', 15], ['halves', 4], ['spiral', 40]] }),
  zelador: Z('O Zelador', 0, sp('n:zelador', '#5a3a4a', '#ffd84a'), { ttl: 'Ele tem a chave de todas as casas', hp: 1.4, spd: 78, role: 'melee', aura: ['atk', 40], p1: [['slam'], ['fan', 7], ['gates', 5]], p2: [['gates', 7], ['fan', 9], ['leap', 2]] }),
  portasete: Z('Porta Sete', 1, sp('n:portasete', '#4a5a74', '#8fbcff'), { ttl: 'A única porta da muralha. Ela não abre', hp: 1.8, r: 40, s: 2.9, spd: 44, role: 'tank', aura: ['def', 48], p1: [['stamp', 3], ['volley', 7], ['ring', 14]], p2: [['stamp', 5], ['volley', 9], ['cones', 4]] }),
  alfaiate: Z('O Alfaiate dos Mortos', 2, sp('n:alfaiate', '#4a3040', '#ff9ab8'), { ttl: 'Tira as medidas antes', hp: 1.5, spd: 86, role: 'ranged', aura: ['ls', 4], p1: [['cross', 5], ['blades', 9], ['grid', 2]], p2: [['grid', 3], ['cross', 7], ['blades', 13]] }),
  sacristao: Z('O Sacristão', 3, sp('n:sacristao', '#24382f', '#ffd86a'), { ttl: 'Apaga uma vela por visitante', hp: 1.5, spd: 72, role: 'ranged', aura: ['cdr', 8], p1: [['pools', 5], ['toll', 2], ['homing', 5]], p2: [['pools', 7], ['toll', 3], ['burst', 4]] }),
  matilhao: Z('Mãe da Matilha', 4, sp('n:matilhao', '#d8ccb0', '#ff4a3a'), { ttl: 'Conta os filhotes toda noite', hp: 1.6, r: 34, s: 2.8, spd: 116, role: 'melee', aura: ['aspd', 14], p1: [['dash', 4], ['leap', 2], ['summon', 'lobosso', 2]], p2: [['dash', 6], ['roots', 5], ['leap', 3]] }),
  mordomo: Z('O Mordomo', 5, sp('n:mordomo', '#1a1626', '#ffd24a'), { ttl: 'Serviu ao rei velho. Serve ao novo', hp: 1.7, spd: 98, role: 'ranged', aura: ['atk', 52], p1: [['blades', 9], ['blink', 2], ['pages', 4]], p2: [['pages', 5], ['blades', 13], ['clock', 1]] }),
  capataz: Z('O Capataz', 6, sp('n:capataz', '#7a5a34', '#ffc83d'), { ttl: 'Ninguém sai antes do sino', hp: 1.5, r: 34, s: 2.8, spd: 80, role: 'tank', aura: ['cash', 60], p1: [['slam'], ['fissure', 3], ['dash', 3]], p2: [['fissure', 4], ['slam'], ['rain', 9]] }),
  titanico: Z('Titã de Musgo', 7, sp('n:tita', '#5a7a5a', '#bfe88a', { big: 1 }), { ttl: 'Dormiu debaixo de uma cidade', hp: 1.8, r: 42, s: 2.9, spd: 40, role: 'tank', aura: ['hp', 70], p1: [['roots', 5], ['ring', 14], ['rain', 7]], p2: [['roots', 7], ['ring', 18], ['cones', 4]] }),
  tormenta: Z('Titã da Tormenta', 7, sp('n:tormenta', '#4a5a7a', '#9fe8ff', { big: 1 }), { ttl: 'Quando ele respira, chove', hp: 1.8, r: 42, s: 2.9, spd: 40, role: 'ranged', aura: ['atk', 60], p1: [['laser', 3], ['rain', 9], ['spiral', 26]], p2: [['laser', 5], ['rain', 12], ['burst', 4]] }),
  forja: Z('Titã de Forja', 7, sp('n:forja', '#5a3a30', '#ff8a3a', { big: 1 }), { ttl: 'Alguém o construiu e fugiu', hp: 1.9, r: 42, s: 2.9, spd: 40, role: 'melee', aura: ['critd', 50], p1: [['pools', 5], ['volley', 7], ['ring', 14]], p2: [['pools', 7], ['volley', 9], ['fan', 9]] })
});
export const TITANS = ['titanico', 'tormenta', 'forja', 'golem', 'torre', 'colosso', 'baleia'];
const K = (n, k, f, col) => ({ n, k, f, col });
Object.assign(POWER, {
  vesga: K('Mil Olhos Abertos', 'beam', 'eye', '#ffb84a'), bastiao: K('Nada Passa', 'guard', 'rock', '#8fbcff'), linho: K('Ponto Final', 'cross', 'rose', '#ff6a8a'), mudo: K('Silêncio', 'ring', 'soul', '#9affc0'), fera: K('Fome Velha', 'cuts', 'rose', '#ff5a3a'), caim: K('Espada no Peito', 'cross', 'void', '#c79bff'),
  zelador: K('Chaveiro Inteiro', 'fan', 'gold', '#ffd84a'), portasete: K('Porta que Cai', 'slam', 'rock', '#a8c8ff'), alfaiate: K('Tesourada', 'cuts', 'blade', '#ff9ab8'), sacristao: K('Vela Apagada', 'pool', 'soul', '#ffd86a'), matilhao: K('Correria', 'dash', 'bone', '#ffe0c0'), mordomo: K('Baixela de Prata', 'rain', 'blade', '#e0e0ff'),
  capataz: K('Desmoronar', 'spikes', 'rock', '#ffc83d'), titanico: K('Floresta Inteira', 'spikes', 'thorn', '#bfe88a'), tormenta: K('Tempestade Presa', 'rain', 'bolt', '#9fe8ff'), forja: K('Fornalha Aberta', 'pool', 'fire', '#ff8a3a')
});

// ---------- itens ----------
export const RAR = [
  { n: 'Comum', c: '#a9b4b2' }, { n: 'Raro', c: '#4fb0ff' }, { n: 'Épico', c: '#b06aff' }, { n: 'Lendário', c: '#ffb02e' }, { n: 'Mítico', c: '#ff4a5a' }, { n: 'Divino', c: '#fff0b0' }, { n: 'Eterno', c: '#6ff5e0' }
];
export const QM = [1, 1.25, 1.6, 2.1, 2.8, 3.7, 5], QF = [1, 1.35, 1.8, 2.4, 3.2, 4.2, 5.6], QS = [1, 1.12, 1.26, 1.42, 1.6, 1.8, 2.05]; // força da peça, atributos livres e atributos com limite
export const LINES = [1, 2, 3, 4, 4, 5, 6], SHARD = [1, 3, 9, 27, 81, 243, 729];
export const QCAP = L => L < 8 ? 1 : L < 24 ? 2 : L < 62 ? 3 : L < 145 ? 4 : L < 300 ? 5 : 6;
const PQ = [1, 0.5, 0.2, 0.065, 0.016, 0.0034, 0.0006];
export const rarity = (L, luck = 1) => { const u = Math.random() / luck; let q = 0; for (let i = 1; i <= QCAP(L); i++) if (u < PQ[i]) q = i; return q; };
export const rarOdds = (L, luck = 1) => PQ.map((p, i) => i > QCAP(L) ? 0 : min(1, p * luck) - (i < QCAP(L) ? min(1, (PQ[i + 1] || 0) * luck) : 0));
// chave: [nome, menor, maior, cresce solto (0) ou devagar (1), onde pode nascer]
export const AFX = {
  atk: ['Dano', 6, 14, 0, 'wsepmr'], boss: ['Dano em chefes', 8, 18, 0, 'wsmr'], multi: ['Dano em comuns', 8, 18, 0, 'wsm'], pot: ['Dano dos poderes', 10, 24, 0, 'ewsr'], critd: ['Dano crítico', 10, 24, 0, 'wsmr'],
  crit: ['Chance crítica', 3, 7, 1, 'wsem'], aspd: ['Velocidade de ataque', 3, 7, 1, 'wsm'], cdr: ['Recarga das habilidades', 2, 5, 1, 'er'], pcd: ['Recarga dos poderes', 3, 7, 1, 'er'], ls: ['Cura por abate', 0.4, 1, 1, 'wp'],
  hp: ['Vida', 7, 16, 0, 'epmr'], def: ['Defesa', 8, 18, 0, 'epm'], spd: ['Movimento', 2, 5, 1, 'pr'], ult: ['Carga da fúria', 5, 12, 1, 'er'], luck: ['Sorte', 4, 10, 1, 'rp'], cash: ['Moedas', 8, 20, 0, 'rm'], exp: ['EXP', 6, 14, 1, 're']
};
export const PERF = 970; // de 0 a 1000: daqui para cima o atributo é perfeito
export const affVal = (k, roll, q) => { const a = AFX[k], v = (a[1] + (a[2] - a[1]) * roll / 1000) * (a[3] ? QS : QF)[q]; return v < 10 ? round(v * 10) / 10 : round(v); };
const add = i => { if (D.ITEMS[i.k]) throw Error('nome repetido: ' + i.k); D.ITEMS[i.k] = { r: 6, price: 0, neo: 1, ...i }; };
const W = (k, n, cls, c1, c2, kg, bl, d) => add({ k, t: 'w', n, cls, atk: 1, c1, c2, kg, bl, d, r: 7 });
W('espia', 'Olho Mágico', 'espada', '#ffb84a', '#4a2c58', 0, { olho: 1 }, 'Vê o ponto fraco antes de você'); W('chaveiros', 'Molho de Chaves', 'adaga', '#ffd84a', '#5a3a4a', 0, { duplo: 1 }, 'Uma delas sempre serve'); W('gazua', 'Gazua', 'lanca', '#ffcf7a', '#3a2448', 0, { alcance: 1 }, 'Abre porta, janela e gente');
W('merlao', 'Merlão', 'marreta', '#a8c8ff', '#46556a', 1, { escudo: 1 }, 'Um pedaço do muro com cabo'); W('seteira', 'Seteira', 'lanca', '#cfe4ff', '#3c4c66', 1, { gigante: 1 }, 'Só cabe uma lança por essa fresta'); W('jura', 'Jura Quebrada', 'espada', '#dfeaff', '#5a7090', 1, { pele: 1 }, 'O juramento ainda está gravado. A lâmina, partida');
W('tesourao', 'Tesourão', 'foice', '#ff9ab8', '#5a2a3c', 2, { sangue: 1 }, 'Metade de uma tesoura. A outra metade está com o Alfaiate'); W('agulhao', 'Agulhão', 'adaga', '#ffd0dc', '#b83a58', 2, { pressa: 1 }, 'O fio vermelho nunca acaba'); W('bainha', 'Ponto Cego', 'katana', '#ff7a96', '#3a1a28', 2, { letal: 1 }, 'Corta onde ninguém costura');
W('turibulo', 'Turíbulo', 'marreta', '#9affc0', '#5a4a24', 3, { chamas: 1 }, 'A fumaça fala por ele'); W('cirio', 'Círio', 'lanca', '#e8ffd8', '#2a4a3e', 3, { onda: 1 }, 'Queima há cem anos sem encurtar'); W('mudez', 'Mudez', 'katana', '#c8ffe0', '#142a22', 3, { foco: 1 }, 'Não faz barulho nem quando acerta');
W('mandibulao', 'Queixada', 'manopla', '#ffe0c0', '#7a2a20', 4, { carrasco: 1 }, 'Veste a boca de quem você matou'); W('galhada', 'Galhada', 'foice', '#ffb08a', '#4a2a1c', 4, { explosao: 1 }, 'Nasceu da cabeça de alguma coisa grande'); W('garraf', 'Garras da Fera', 'adaga', '#ff6a4a', '#3a120e', 4, { rastro: 1 }, 'Ainda se mexem à noite');
W('regicida', 'Regicida', 'espada', '#c79bff', '#1a1028', 5, { furia: 1 }, 'A espada que ficou no seu peito'); W('cetro7', 'Cetro Herdado', 'marreta', '#ffd86a', '#3a2a5a', 5, { raio: 1 }, 'Pesa mais do que parecia na sua mão'); W('tronovazio', 'Trono Vazio', 'foice', '#e0c8ff', '#0e0a18', 5, { gelo: 1 }, 'A lâmina é o que falta na cadeira');
W('galho', 'Galho Torto', 'espada', '#a88a60', '#4a3a28', -1, {}, 'Foi o que havia no chão quando você acordou');
const P = (k, t, n, c1, c2, kg, d) => add({ k, t, n, c1, c2, kg, d, def: 1, r: 7 });
for (const [i, L] of [
  [['v7', 'Elmo de Mil Olhos', 'Casaco de Vigia', 'Luvas de Vidraceiro'], '#5a3a6a', '#ffb84a'], [['b7', 'Elmo da Muralha', 'Couraça Sem Porta', 'Manoplas de Rebite'], '#6f86a6', '#dfeaff'], [['l7', 'Capuz de Mortalha', 'Mortalha de Gala', 'Luvas Costuradas'], '#f0dce2', '#d83a5a'],
  [['m7', 'Mitra Calada', 'Batina de Bronze', 'Mãos de Cera'], '#2f5a4a', '#e8d08a'], [['f7', 'Crânio de Cervo', 'Couraça de Costelas', 'Garras de Osso'], '#ece2cc', '#c83a2a'], [['c7', 'Coroa de Sombra', 'Manto do Herdeiro', 'Punhos do Herdeiro'], '#2a2040', '#c79bff']
].entries()) { const [[k, e, p, m], c1, c2] = L; P(k + 'e', 'e', e, c1, c2, i); P(k + 'p', 'p', p, c1, c2, i); P(k + 'm', 'm', m, c1, c2, i); }
P('trapo7', 'p', 'Trapos de Beira de Estrada', '#6a6258', '#3d3832', -1);
const R = (k, n, kg, c1, c2, fx, bl, d) => add({ k, t: 'r', n, kg, c1, c2, fx, bl, d, r: 7 });
R('olhovidro', 'Olho de Vidro', 0, '#ffb84a', '#fff4d8', { crit: 8 }, { olho: 1 }, 'Pisca quando você não está olhando'); R('persiana', 'Persiana Fechada', 0, '#8a5a6a', '#ffb84a', { def: 26 }, { pele: 1 }, 'Atrás dela ninguém vê você'); R('chavemestra', 'Chave de Todas as Casas', 0, '#ffd84a', '#7a4a1a', { luck: 14, cash: 20 }, {}, 'O prêmio nunca está trancado'); R('luneta', 'Luneta Trincada', 0, '#c89a5a', '#9fe8ff', { boss: 26 }, { gigante: 1 }, 'Só foca em coisa grande');
R('rebite', 'Rebite do Primeiro Escudo', 1, '#a8bcd8', '#4a5a74', { hp: 22 }, { escudo: 1 }, 'Segurou a primeira flecha'); R('dobradica', 'Dobradiça Sem Porta', 1, '#8a96a8', '#cfe4ff', { spd: 5 }, { passo: 1 }, 'Range quando você esquiva'); R('estilhaco', 'Estilhaço de Muralha', 1, '#7a8aa0', '#dfeaff', { def: 22 }, { espinhos: 1 }, 'Quem encosta se corta'); R('jura7', 'Juramento Rasgado', 1, '#f0e4c8', '#4a6aa0', { atk: 16 }, { furia: 1 }, 'A assinatura dele ainda está legível');
R('agulha', 'Agulha de Costurar Gente', 2, '#ffd0dc', '#d83a5a', { ls: 0.8, hp: 10 }, { sangue: 1 }, 'Fecha você enquanto abre os outros'); R('novelo', 'Novelo Vermelho', 2, '#d83a5a', '#ff9ab8', { aspd: 6 }, { duplo: 1 }, 'Puxa a sua mão de volta para mais um golpe'); R('dedal', 'Dedal de Ferro', 2, '#c8c0c8', '#7a6a78', { cdr: 5 }, { foco: 1 }, 'O dedo aprende rápido'); R('veu', 'Véu da Noiva Morta', 2, '#fff0f4', '#ffb0c8', { hp: 14 }, { fenix: 1 }, 'Ela esperou. Você também pode esperar um pouco mais');
R('badalo7', 'Badalo Arrancado', 3, '#c8a84a', '#9affc0', { atk: 12 }, { onda: 1 }, 'O som sai pela sua espada'); R('tocovela', 'Toco de Vela', 3, '#f4ecd0', '#9affc0', { multi: 20 }, { chamas: 1 }, 'Falta um dedo para acabar. Falta há um século'); R('missal', 'Missal em Branco', 3, '#2a4a3e', '#e8d08a', { pot: 32 }, {}, 'As orações foram proibidas. A força, não'); R('mordaca', 'Mordaça de Seda', 3, '#1f3a32', '#d8ffe4', { ult: 18, critd: 16 }, {}, 'Tudo o que você não disse sai de uma vez');
R('dentel', 'Dente de Leite', 4, '#fff4dc', '#ff6a4a', { critd: 26 }, { letal: 1 }, 'Já era afiado'); R('berrante', 'Berrante', 4, '#8a5a34', '#ffe0c0', { multi: 26 }, { explosao: 1 }, 'Chama todos. Todos vêm'); R('couro', 'Couro que Respira', 4, '#7a3a2c', '#ffb08a', { regen: 0.5, hp: 12 }, {}, 'Sobe e desce devagar'); R('pegada', 'Pegada Fresca', 4, '#5a3a2a', '#ff6a4a', { spd: 4, atk: 8 }, { rastro: 1 }, 'É do seu tamanho');
R('caco7', 'Caco da Espada', 5, '#c79bff', '#ff4a6a', { atk: 26 }, { carrasco: 1 }, 'Ficou dentro de você'); R('anelrei', 'Anel que Era Seu', 5, '#ffd24a', '#c79bff', { atk: 12, hp: 12, critd: 12 }, {}, 'Ainda serve'); R('retrato', 'Retrato Virado', 5, '#8a6a3a', '#5a3a8a', { exp: 10 }, { saber: 1 }, 'Ninguém teve coragem de jogar fora'); R('cinzas7', 'Cinza da Primeira Noite', 5, '#5a5068', '#e0c8ff', { pot: 20, atk: 10 }, { raio: 1 }, 'Foi aqui que ele se levantou');
R('pepita', 'Pepita Gorda', -2, '#ffc83d', '#fff0b0', { cash: 60 }, { ganancia: 1 }, 'O dono morreu abraçado nela'); R('gotafundo', 'Gota do Fundo', -3, '#8f7aff', '#e0d8ff', { pot: 22, pcd: 6 }, {}, 'Caiu para cima'); R('calo', 'Calo de Gigante', -4, '#8fd8ff', '#6a8a90', { hp: 20, atk: 12 }, { vigor: 1 }, 'Do tamanho da sua mão'); R('moedaolho', 'Moeda dos Olhos', -5, '#cfe8d8', '#c8a84a', { luck: 22, boss: 14 }, {}, 'Colocaram sobre os seus olhos. Você não pagou a travessia');
export const LIVES = D.NIGHT.slice(); // as armas vivas que o Pesadelo já conhecia
export const keysOf = f => Object.values(D.ITEMS).filter(i => i.neo && f(i)).map(i => i.k);
export const WEAPONS = KING.map((_, i) => keysOf(z => z.t === 'w' && z.kg === i)), RELICS = KING.map((_, i) => keysOf(z => z.t === 'r' && z.kg === i)), PIECES = { e: keysOf(z => z.t === 'e'), p: keysOf(z => z.t === 'p' && z.kg >= 0), m: keysOf(z => z.t === 'm') };
export const ODD = { mina: 'pepita', abismo: 'gotafundo', colosso: 'calo', tumulo: 'moedaolho' }; // a relíquia rara de cada lugar
// Onde cada coisa cai: [lugar, reino]
export const whereOf = k => { const i = D.ITEMS[k]; if (!i) return null; if (i.live) return ['pesadelo', 0]; if (!i.neo) return ['tumulo', 0]; if (i.t === 'r') return i.kg < 0 ? [{ [-2]: 'mina', [-3]: 'abismo', [-4]: 'colosso', [-5]: 'tumulo' }[i.kg], 0] : ['castelo', i.kg]; return i.kg < 0 ? null : i.t === 'w' ? ['portal', i.kg] : ['colosso', i.kg]; };
// Conjuntos: arma, elmo, armadura, manoplas e relíquias do mesmo reino.
export const SETS7 = [
  { n: 'Mil Olhos', 2: { crit: 10 }, 4: { critd: 70, atk: 20 }, 6: { boss: 60 } }, { n: 'Nada Passa', 2: { def: 40 }, 4: { hp: 60, taken: -10 }, 6: { atk: 55 } }, { n: 'Ponto a Ponto', 2: { hp: 30 }, 4: { ls: 2, aspd: 12 }, 6: { atk: 60 } },
  { n: 'Voto de Silêncio', 2: { pot: 40 }, 4: { pcd: 14, cdr: 8 }, 6: { pot: 90 } }, { n: 'Fome Velha', 2: { multi: 40 }, 4: { aspd: 14, crit: 8 }, 6: { critd: 130 } }, { n: 'Usurpador', 2: { atk: 25 }, 4: { atk: 40, boss: 30 }, 6: { atk: 70, pot: 60 } }
];
export const FXN = { ...Object.fromEntries(Object.entries(AFX).map(([k, a]) => [k, a[0]])), regen: 'Vida por segundo', taken: 'Dano recebido', dodge: 'Esquivas' };

// ---------- poderes devorados ----------
const EL = { fire: 'fogo', ice: 'gelo', glass: 'gelo', bolt: 'raio', star: 'raio', feather: 'vento', sand: 'vento', rock: 'terra', thorn: 'terra', water: 'mar', slime: 'mar', rose: 'sangue', blade: 'sangue', soul: 'alma', bone: 'alma', void: 'alma', holy: 'luz', clock: 'luz', gold: 'luz', eye: 'luz' };
export const ELEM = { fogo: ['Fogo', '#ff7a3a', 'braço em chamas'], gelo: ['Gelo', '#a8f0ff', 'ombro de gelo'], raio: ['Raio', '#ffe27a', 'olhos de raio'], vento: ['Vento', '#cfe8e0', 'asas rasgadas'], terra: ['Terra', '#b0a878', 'punho de pedra'], mar: ['Mar', '#5fc8e0', 'capa de água'], sangue: ['Sangue', '#ff3a5a', 'veias acesas'], alma: ['Alma', '#b58cff', 'fumaça de almas'], luz: ['Luz', '#ffe08a', 'auréola partida'] };
export const elemOf = b => EL[POWER[b]?.f] || 'alma';
// Dois elementos acesos ao mesmo tempo se misturam. [nome, bônus, golpe]
export const MIX = {
  'fogo+vento': ['Tempestade de Fogo', { multi: 45 }, 'ring', '#ff9a4a'], 'gelo+raio': ['Zero Absoluto', { critd: 60 }, 'rain', '#c8f4ff'], 'fogo+terra': ['Vulcão', { atk: 30 }, 'spikes', '#ff6a2a'], 'mar+raio': ['Mar Elétrico', { pot: 50 }, 'pool', '#7fe8ff'], 'alma+sangue': ['Banquete', { ls: 1.5, atk: 15 }, 'cuts', '#ff4a8a'],
  'alma+luz': ['Eclipse', { boss: 45 }, 'beam', '#ffe0ff'], 'gelo+vento': ['Nevasca', { pcd: 12 }, 'ring', '#e0f8ff'], 'mar+terra': ['Pântano', { def: 50, hp: 25 }, 'pool', '#9ad08a'], 'fogo+luz': ['Sol Menor', { atk: 35 }, 'slam', '#ffd24a'], 'sangue+terra': ['Colheita', { hp: 45 }, 'spikes', '#e0705a'],
  'raio+vento': ['Furacão', { aspd: 14 }, 'fan', '#fff0a0'], 'gelo+mar': ['Maré Branca', { def: 35, pot: 25 }, 'dash', '#bfeaff'], 'luz+raio': ['Juízo', { crit: 12 }, 'rain', '#fff2b0'], 'alma+gelo': ['Inverno dos Mortos', { boss: 30, pot: 20 }, 'cross', '#c8c0ff'], 'fogo+sangue': ['Febre', { atk: 20, critd: 40 }, 'cuts', '#ff5a3a'], 'alma+vento': ['Coro', { pcd: 10, multi: 20 }, 'seek', '#d0c0ff'],
  'luz+sangue': ['Martírio', { hp: 30, atk: 15 }, 'mend', '#ffb0a0'], 'mar+vento': ['Tromba', { spd: 6, multi: 30 }, 'hole', '#8fe0f0']
};
export const mixKey = (a, b) => [a, b].sort().join('+');
export const mixes = act => { const L = [...new Set(act.map(elemOf))], out = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const m = MIX[mixKey(L[i], L[j])]; if (m) out.push([mixKey(L[i], L[j]), ...m]); } return out; };
export const HUNT = [...D.PORTAL_BOSS.flat(), ...Object.keys(D.BOSSES).filter(k => D.BOSSES[k].aura && !D.BOSSES[k].own && !D.BOSSES[k].neo && POWER[k])].filter((k, i, a) => a.indexOf(k) === i && POWER[k] && D.BOSSES[k].aura && !D.BOSSES[k].own);
export const starOf = n => n < 2 ? 0 : floor((Math.sqrt(8 * (n - 1) + 1) - 1) / 2); // cópias: 2, 4, 7, 11, 16...
export const nextStar = n => { const s = starOf(n) + 1; return s * (s + 1) / 2 + 1; };
export const pwK = p => (1 + 0.08 * (p.lv - 1)) * (1 + 0.18 * starOf(p.n));
export const pwCost = p => round(30 * pow(p.lv, 1.65));

// ---------- preços ----------
export const upCost = i => ({ cash: round(D.RUN_CASH.neo(i.L) * 0.16 * pow(1 + i.plus, 1.45) * (1 + i.q * 0.25)), ...(i.plus >= 10 ? { eter: round((i.plus - 8) * 0.8) } : {}) });
export const plusK = i => 1 + 0.05 * i.plus;
export const liftCost = (i, T) => ({ eter: round(4 + max(0, T - i.L) * (0.35 + 0.12 * i.q)) });
export const riseCost = i => ({ frag: SHARD[i.q + 1] * 4, eter: 8 * (i.q + 1) * (i.q + 1) });
export const rollCost = i => ({ gems: min(60, 12 + 4 * (i.rr || 0)) });
export const melt = i => ({ frag: SHARD[i.q], cash: round(D.RUN_CASH.neo(i.L) * 0.05 * (1 + i.q)) });
export const CT = { gems: 40, n: 10, k: 6 }; // Contrato: por 10 lutas, a peça escolhida cai 6 vezes mais
export const SLOT = { 3: 400, 4: 1500 }; // vagas de relíquia abertas com gems
export const essRun = L => 26 * pow(1 + L / 10, 1.25);
// O poder que se espera de quem enfrenta a ameaça L de igual para igual.
export const powAt = L => 300 * grow(L) * mult(L);
// As telas e as contas do mundo antigo percorrem as tabelas inteiras. O que é daqui sai dessas voltas, mas continua achável pelo nome.
export const NEW = { ITEMS: [], BOSSES: [], MOBS: [] };
for (const t in NEW) for (const k of Object.keys(D[t])) if (D[t][k].neo) { NEW[t].push(k); Object.defineProperty(D[t], k, { value: D[t][k], enumerable: false }); }
for (const k of NEW.BOSSES) if (POWER[k]) Object.defineProperty(POWER, k, { value: POWER[k], enumerable: false });

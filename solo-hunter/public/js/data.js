// Tabelas do jogo. Nada aqui depende de tela: o servidor usa o mesmo arquivo.

// Tiers 0 a 8: os ranks E..N do nosso lado. 9 a 13: o Outro Lado, na terceira vida. 14 a 18: as mesmas cinco regiões depois da Queda. 19 a 21: a Origem, na quarta vida.
export const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'G', 'N', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'α', 'β', 'Ω', '100', '50', '10', '3', '1'];
export const RANK_COL = ['#8fa3a0', '#6cc04a', '#3fa7e8', '#a071f0', '#ff9036', '#ff4a3d', '#ff5fa8', '#ffc83d', '#fff6df', '#ff6b5a', '#ffb347', '#9ff5ff', '#ffe08a', '#ff2f4a', '#ff8a4a', '#d9a0ff', '#6fdcff', '#ffd24a', '#ff5a3a', '#8dffb0', '#a9b4ff', '#ffffff', '#6ff0ff', '#ff9a4a', '#ffe6b0', '#ff5a72', '#ffd24a'];
export const RANK_LVL = [1, 8, 16, 26, 38, 52, 68, 86, 105, 130, 145, 160, 175, 190, 200, 210, 220, 230, 240, 130, 185, 240, 300, 320, 340, 360, 380];
export const TEAM_SLOTS = [1, 2, 3, 3, 4, 4, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6];
export const TOP = 8, OUT = 9, LAST = 13; // rank N, primeira região e última região do Outro Lado
export const RUI = 14, RUI_LAST = 18, ORI = 19, ORI_LAST = 21, ULT = 22, ULT_LAST = 26, END = 26; // a Ruína, a Origem, o Último Rank e o último tier que existe
export const MAX_LVL = 130, OUT_LVL = 200, RUI_LVL = 250, ORI_LVL = 300, ULT_LVL = 400; // nível máximo das duas primeiras vidas, da terceira, da terceira depois da Queda e da quarta
export const RE_LVL = [125, 130, 250]; // nível exigido por cada Renascer
export const rankName = q => q < OUT ? 'rank ' + RANKS[q] : q < ULT ? 'domínio ' + RANKS[q] : 'posto ' + RANKS[q];
export const world = q => q < OUT ? 0 : q < RUI ? 1 : q < ORI ? 2 : q < ULT ? 3 : 4; // mundo antigo, Outro Lado, Ruína, Origem, Último Rank
export const WORLDS = ['Mundo antigo', 'O Outro Lado', 'O Império em Ruína', 'A Origem', 'O Último Rank'];

// Curvas por tier (E..N, I..V). O motor interpola entre elas para castelos e abismo.
export const MOB_HP = [62, 320, 900, 2150, 4600, 9600, 20000, 40000, 76000, 150000, 305000, 590000, 1120000, 2060000, 3.2e6, 4.9e6, 7.6e6, 1.25e7, 2.2e7, 2.8e7, 4.8e7, 8.6e7, 5.2e8, 9.4e8, 1.44e9, 1.75e9, 3.1e9].map((v, t) => t > 21 ? v * 0.4 : t > 18 ? v * 0.6 : t > 8 ? v * 0.75 : v);
export const MOB_ATK = [17, 52, 104, 178, 300, 500, 860, 1450, 2350, 4600, 8100, 13600, 23000, 38500, 5.6e4, 8e4, 1.12e5, 1.52e5, 2.15e5, 3.2e5, 5.2e5, 8.2e5, 1.18e6, 1.68e6, 2.3e6, 2.8e6, 4.1e6];
export const DEF_K = [22, 42, 74, 120, 195, 315, 510, 830, 1350, 2250, 3900, 6700, 11300, 19000, 2.64e4, 3.68e4, 5.1e4, 7e4, 9.6e4, 1.28e5, 1.8e5, 2.54e5, 3.6e5, 5.1e5, 7.2e5, 1.02e6, 1.44e6];
const CASH0 = [90, 420, 1400, 4200, 12500, 36000, 100000, 280000, 780000, 2e6, 5e6, 12.5e6, 31e6, 78e6, 1.6e8, 3.2e8, 6.2e8, 1.2e9, 2.3e9, 3.6e9, 6e9, 1e10, 1.7e10, 2.9e10, 5e10, 8.5e10, 1.45e11];
// Desde a 8.0 a história antiga passa quase duas vezes mais rápido: o jogo sem fim começa depois dela.
export const RUSH = 0.55, HASTE = 1.8;
export const RUNS_PER_RANK = [5, 8, 10, 11, 12, 13, 14, 15, 15, 4, 3.8, 3.7, 3.6, 3.2, 1.75, 1.7, 1.65, 1.6, 1.55, 4.5, 3.4, 2.6, 1.6, 1.6, 1.6, 1.6, 1.6].map(v => v * RUSH);
export const RUN_CASH = CASH0.map(v => Math.round(v * HASTE)), PRICE = CASH0; // PRICE: a tabela que as melhorias cobram não subiu junto
export const SHADOW_ATK = [7, 19, 34, 60, 104, 180, 310, 540, 900, 1450, 2300, 3650, 5800, 9200, 1.32e4, 1.85e4, 2.6e4, 3.6e4, 5e4, 6.6e4, 9.4e4, 1.34e5, 1.9e5, 2.7e5, 3.8e5, 5.4e5, 7.6e5];

export const curve = (arr, t) => {
  if (t >= 100 && arr.neo) return arr.neo(t - 100); // o mundo novo tem as próprias contas (neo.js)
  if (t <= 0) return arr[0] * Math.pow(arr[1] / arr[0], t);
  const n = arr.length - 1;
  if (t >= n) return arr[n] * Math.pow(arr[n] / arr[n - 1], t - n);
  const i = Math.floor(t);
  return arr[i] * Math.pow(arr[i + 1] / arr[i], t - i);
};

// do 105 em diante cada nível pesa mais: a reta final até o Renascer é uma jornada. No Outro Lado o caçador já ganha o triplo de EXP.
const expBase = l => Math.round(40 + 24 * l + 4.2 * l * l);
export const expNeed = l => Math.round(expBase(l) * (l < 105 ? 1 : l < MAX_LVL ? 1.2 + (l - 105) * 0.11 : 7 + (l - MAX_LVL) * 0.045));
// EXP de uma partida completa: o bastante para cruzar o rank em N partidas.
export const RUN_EXP = RANK_LVL.map((lo, t) => {
  const hi = t === RUI_LAST ? RUI_LVL : RANK_LVL[t + 1] || ULT_LVL;
  let s = 0;
  for (let l = lo; l < hi; l++) s += expBase(l);
  return Math.round(s / RUNS_PER_RANK[t]);
});
// Renascer: multiplica cash e EXP para sempre. Três vezes, no máximo.
export const RE = [{ cash: 1, exp: 1 }, { cash: 1.5, exp: 2 }, { cash: 2, exp: 3 }, { cash: 3, exp: 4 }];
export const RE_MAX = 3;
// Portais fundidos (quarta vida): os nove portais viram três, e cada vitória vale quase um rank inteiro.
export const FUSE = [{ n: 'Portal Verde-Podre', of: [0, 1, 2], c: ['#5a8a3a', '#2a6a5a', '#b8622a'], d: 'A caverna, o pântano e o cânion caíram um dentro do outro.' }, { n: 'Portal da Noite Gelada', of: [3, 4, 5], c: ['#5a70c0', '#7fc8e8', '#e8b86a'], d: 'As covas congelaram e os sinos da catedral tocam embaixo do gelo.' }, { n: 'Portal do Fim dos Deuses', of: [6, 7, 8], c: ['#d8482a', '#d8b04a', '#ece7da'], d: 'Cinza, jardim e nada. O que sobrou dos deuses briga pelo mesmo chão.' }];
export const fuseOf = q => Math.min(2, Math.floor(q / 3));
export const fuseK = q => RUNS_PER_RANK[q] * (q === TOP ? 2.05 : 1.15) / RE[3].exp / FUSE_WINS(q);
export const FUSE_WINS = q => q === TOP ? 3 : 2;
export const FAR_HP = 1.4; // Ruína e Origem: vida a mais nas incursões, para a regra de cada região ter tempo de aparecer
export const FUSE_HARD = [5.4, 1.9]; // quem já é Imperador bate mais: a vida e a força dos inimigos de lá acompanham

// ---------- Armas ----------
export const CLASSES = {
  espada:  { n: 'Espada',  range: 64,  arc: 2.2, rate: 1.7,  mult: 1.0,  tip: 'Equilibrada' },
  adaga:   { n: 'Adaga',   range: 50,  arc: 1.7, rate: 2.7,  mult: 0.62, crit: 12, tip: 'Rápida, muito crítico' },
  katana:  { n: 'Katana',  range: 68,  arc: 1.9, rate: 2.0,  mult: 0.9,  critd: 35, tip: 'Críticos devastadores' },
  foice:   { n: 'Foice',   range: 80,  arc: 3.6, rate: 1.1,  mult: 1.38, tip: 'Arco enorme' },
  lanca:   { n: 'Lança',   range: 104, arc: 0.7, rate: 1.45, mult: 1.16, line: 1, tip: 'Longo alcance, atravessa' },
  marreta: { n: 'Marreta', range: 66,  arc: 2.6, rate: 0.95, mult: 1.78, knock: 2.6, tip: 'Lenta, empurra' },
  manopla: { n: 'Manoplas', range: 54, arc: 1.9, rate: 3.0, mult: 0.57, knock: 0.7, tip: 'Dois punhos, socos sem parar' }
};
const W = (k, n, r, cls, atk, price, c1, c2, src) => ({ k, t: 'w', n, r, cls, atk, price, c1, c2, src });
const A = (k, n, r, def, price, c1, c2, src) => ({ k, t: 'a', n, r, def, price, c1, c2, src });
const N = (k, n, r, cls, atk, price, c1, c2, desc, fx, say) => ({ ...W(k, n, r, cls, atk, price, c1, c2, 'Pesadelo'), live: 1, desc, fx, say });
const list = [
  W('faca', 'Faca Enferrujada', 0, 'adaga', 6, 0, '#a08d78', '#6b4a35', 'Início'),
  W('ferro', 'Espada de Ferro', 0, 'espada', 9, 80, '#c6d0d4', '#5d6d75'),
  W('bronze', 'Adaga de Bronze Encantada', 0, 'adaga', 14, 220, '#e0a458', '#7a4a22'),
  W('mestre', 'Espada do Grande Mestre', 0, 'espada', 20, 520, '#e8eef0', '#b0473a'),
  W('sombria', 'Adaga Sombria', 1, 'adaga', 30, 1300, '#6d7f95', '#29323f'),
  W('crepusculo', 'Lâmina do Crepúsculo', 1, 'katana', 37, 2100, '#ff9d6b', '#7b3b63'),
  W('anciao', 'Espada do Dragão Ancião', 2, 'espada', 54, 4600, '#7fd39a', '#1f6b52'),
  W('lunar', 'Foice Lunar', 2, 'foice', 67, 7000, '#dfe8ff', '#5670b5'),
  W('estelar', 'Lança Estelar', 3, 'lanca', 94, 14000, '#ffe58a', '#3c62c9'),
  W('vazio', 'Katana do Vazio', 3, 'katana', 116, 21000, '#9f7bff', '#21183f'),
  W('flamejante', 'Coração Flamejante', 4, 'marreta', 165, 42000, '#ff7a35', '#7a1d14'),
  W('caosete', 'Lâmina do Caos Eterno', 4, 'espada', 200, 60000, '#ff4a6b', '#3a0f2b'),
  W('infinito', 'Lâmina do Infinito', 5, 'katana', 275, 125000, '#7ff0ff', '#1b4f7c'),
  W('mundos', 'Destruidora de Mundos', 5, 'marreta', 340, 180000, '#d0b38a', '#5a2f1c'),
  W('juizo', 'Espada do Juízo Final', 6, 'espada', 465, 350000, '#fff0b8', '#c98a1f'),
  W('apocalipse', 'Lâmina Divina do Apocalipse', 6, 'lanca', 575, 520000, '#ffd0e4', '#c2255c'),
  W('genesis', 'Alvorada do Gênesis', 7, 'foice', 850, 1500000, '#fff8d6', '#f0a020'),
  // exclusivas de portal
  W('goblins', 'Lâmina dos Goblins', 0, 'espada', 23, 600, '#a8d05a', '#4b5b22', 'Portal E'),
  W('arcano', 'Adaga do Arcano', 0, 'adaga', 25, 700, '#8ee0ff', '#3b5b8f', 'Portal E'),
  W('tormenta', 'Lâmina da Tormenta', 1, 'katana', 43, 2600, '#8fd8ff', '#2d4e86', 'Portal D'),
  W('pantano', 'Foice do Pântano', 1, 'foice', 45, 2800, '#9ad14b', '#38502a', 'Portal D'),
  W('senhororc', 'Espada do Senhor Orc', 2, 'marreta', 78, 8500, '#d9a066', '#6a2f1d', 'Portal C'),
  W('banshee', 'Lâmina Banshee', 2, 'adaga', 77, 8500, '#d6fff0', '#4a8f86', 'Portal C'),
  W('espectral', 'Espada Espectral', 3, 'espada', 136, 26000, '#a5f3ff', '#33607a', 'Portal B'),
  W('hidra', 'Chama da Hidra', 3, 'lanca', 140, 27000, '#ff8a3c', '#8a2413', 'Portal B'),
  W('leviata', 'Luz do Leviatã', 4, 'lanca', 232, 72000, '#7bdcff', '#134a7a', 'Portal A'),
  W('celestial', 'Lâmina Celestial', 4, 'katana', 236, 75000, '#fff3c4', '#5b86d6', 'Portal A'),
  W('caos', 'Lâmina do Caos', 5, 'foice', 395, 210000, '#ff5a4a', '#2a0a18', 'Portal S'),
  W('arcanjo', 'Julgamento do Arcanjo', 5, 'espada', 390, 210000, '#ffe9a8', '#6a5a8a', 'Portal S'),
  W('fim', 'Lâmina do Fim', 6, 'katana', 665, 600000, '#ff7a5a', '#201416', 'Portal SS'),
  W('cinzas', 'Martelo do Imperador', 6, 'marreta', 680, 620000, '#c9c2b8', '#7a2a1a', 'Portal SS'),
  W('raiz', 'Raiz do Mundo', 7, 'lanca', 990, 1800000, '#a7e07a', '#5a3b20', 'Portal G'),
  W('nome', 'Nome Esquecido', 7, 'adaga', 1000, 1800000, '#fff6df', '#8a6a2a', 'Portal G'),
  W('nulidade', 'Nulidade', 8, 'espada', 1500, 5000000, '#ffffff', '#111417', 'Portal N'),
  W('presa', 'Presa do Rei Sombrio', 2, 'katana', 84, 9000, '#8b9bb5', '#1c2233', 'Castelo Sombrio'),
  W('tridente', 'Tridente Infernal', 4, 'lanca', 250, 80000, '#ff5a2a', '#4a0f0a', 'Castelo Infernal'),
  W('eter', 'Fragmento do Éter', 6, 'adaga', 700, 640000, '#c8fff4', '#3f7fae', 'Cidadela do Éter'),
  W('horizonte', 'Horizonte de Eventos', 8, 'foice', 1520, 5000000, '#ffb45a', '#16181d', 'Portal N'),
  W('rosa', 'Rosa de Ferro', 7, 'katana', 1040, 1900000, '#ff6a8a', '#3a2028', 'Palácio das Rosas'),
  W('punhais', 'Presas do Monarca', 8, 'adaga', 1600, 5400000, '#b58cff', '#150e26', 'Torre do Nada'),
  // ---- Outro Lado ----
  W('estandarte', 'Estandarte da Última Guilda', 9, 'lanca', 2300, 12e6, '#ffd0a0', '#8a2430'),
  W('juramento', 'Juramento Quebrado', 9, 'espada', 2450, 14e6, '#ff9a7a', '#4a1a26', 'Campo dos Caídos'),
  W('balanca', 'Balança das Almas', 10, 'marreta', 3650, 30e6, '#ffb347', '#33233f'),
  W('cambista', 'Dente do Cambista', 10, 'adaga', 3850, 34e6, '#ffcf5a', '#3a1f4a', 'Mercado dos Ossos'),
  W('mare', 'Lua Afogada', 11, 'foice', 5800, 76e6, '#9ff5ff', '#1f4f68'),
  W('reflexo', 'Lâmina do Reflexo', 11, 'katana', 6100, 84e6, '#d8fbff', '#2a7088', 'Mar de Vidro'),
  W('ponteiro', 'Ponteiro da Meia-Noite', 12, 'lanca', 9200, 1.9e8, '#fff2c8', '#2a2f5a'),
  W('regua', 'Régua do Arquiteto', 12, 'espada', 9700, 2.1e8, '#ffe9a8', '#3a4478', 'Cidade Invertida'),
  W('coroado', 'Vazio Coroado', 13, 'espada', 14600, 4.8e8, '#ff4a62', '#12080c'),
  W('sussurro', 'Sussurro do Trono', 13, 'adaga', 14600, 4.8e8, '#ff7a8c', '#1a0a12'),
  W('eclipse', 'Eclipse Fincado', 13, 'lanca', 14600, 4.8e8, '#ffb0a0', '#1a0a10'),
  W('tronop', 'Trono Partido', 13, 'marreta', 14600, 4.8e8, '#e8d0c8', '#2a0f18'),
  W('primeiram', 'Primeira Morte', 13, 'katana', 15600, 5.2e8, '#ff2f4a', '#0c0608', 'Trono Vazio'),
  W('linhagem', 'Fim da Linhagem', 13, 'foice', 15600, 5.2e8, '#ff5a4a', '#14080c', 'Trono Vazio'),

  // ---- A Ruína ----
  W('badalo', 'Badalo Fúnebre', 14, 'marreta', 22500, 9e8, '#ffb070', '#3a2620', 'Covas Abertas'),
  W('pacova', 'Pá da Coveira', 14, 'lanca', 23500, 9.6e8, '#a8f0c0', '#2c3a34', 'Covas Abertas'),
  W('cobranca', 'Última Cobrança', 15, 'espada', 32500, 1.7e9, '#ffd05a', '#4a1f5a', 'Mercado em Dívida'),
  W('juros', 'Juros', 15, 'adaga', 32500, 1.7e9, '#d9a0ff', '#2a1238', 'Mercado em Dívida'),
  W('marepart', 'Maré Partida', 16, 'espada', 45500, 3.2e9, '#8ff0ff', '#1a4a6a', 'Mar Estilhaçado'),
  W('barbatana', 'Barbatana', 16, 'foice', 45500, 3.2e9, '#5fb8e0', '#12304a', 'Mar Estilhaçado'),
  W('badalada', 'Última Badalada', 17, 'espada', 63000, 6e9, '#ffe08a', '#3a2a5a', 'Cidade Fora da Hora'),
  W('pendulo', 'Pêndulo', 17, 'foice', 63000, 6e9, '#ffd24a', '#26305a', 'Cidade Fora da Hora'),
  W('brasaregia', 'Brasa Régia', 18, 'katana', 87000, 1.1e10, '#ff7a3a', '#1c1012', 'Trono em Cinzas'),
  W('cetro', 'Cetro do Regente', 18, 'marreta', 87000, 1.1e10, '#ffc24d', '#5a1024', 'Trono em Cinzas'),
  W('coroacaida', 'Coroa Caída', 18, 'espada', 98000, 1.4e10, '#ffd86a', '#2a0c14', 'A Ruína'),
  // ---- A Origem ----
  W('raizw', 'Primeira Raiz', 19, 'lanca', 1.22e5, 1.9e10, '#9affb0', '#3a4a2a', 'Raiz do Mundo'),
  W('seiva', 'Seiva', 19, 'adaga', 1.22e5, 1.9e10, '#ffc04a', '#4a3416', 'Raiz do Mundo'),
  W('cauda', 'Cauda de Cometa', 20, 'katana', 1.74e5, 3.2e10, '#9fd0ff', '#1a1c4a', 'Céu por Nascer'),
  W('constela', 'Constelação', 20, 'foice', 1.74e5, 3.2e10, '#d8c8ff', '#14163a', 'Céu por Nascer'),
  W('semnomew', 'Sem-Nome', 21, 'espada', 2.5e5, 5.5e10, '#ffffff', '#05060c', 'Primeira Porta'),
  W('chavem', 'Chave-Mestra', 21, 'marreta', 2.5e5, 5.5e10, '#ffe9a8', '#3a2f6a', 'Primeira Porta'),
  W('primeiraluz', 'Primeira Luz', 21, 'katana', 2.95e5, 7e10, '#fffbe6', '#ffb347', 'A Origem'),

  // ---- O Último Rank ----
  W('convite', 'Convite Recusado', 22, 'katana', 3.6e5, 9e10, '#7df4ff', '#1b2438', 'Cidade Sem Portais'),
  W('poste', 'Luz de Poste', 22, 'lanca', 3.6e5, 9e10, '#ffe9a0', '#2a3348', 'Cidade Sem Portais'),
  W('soqueira', 'Soco de Rua', 22, 'manopla', 3.5e5, 8e10, '#6ff0ff', '#2a2f48'),
  W('asfalto', 'Quebra-Asfalto', 23, 'marreta', 5.15e5, 1.7e11, '#ffb04a', '#2b2a30', 'Estrada que Anda'),
  W('retrovisor', 'Retrovisor', 23, 'adaga', 5.15e5, 1.7e11, '#d8f0ff', '#a83a2a', 'Estrada que Anda'),
  W('milha', 'Última Milha', 23, 'foice', 5e5, 1.5e11, '#ff8a3a', '#3a2620'),
  W('penaw', 'Pena que Assina', 24, 'lanca', 7.35e5, 3e11, '#fff2d0', '#8a2a3a', 'Arquivo dos Ranks'),
  W('rasura', 'Rasura', 24, 'katana', 7.35e5, 3e11, '#ff4a5a', '#1a1614', 'Arquivo dos Ranks'),
  W('lombada', 'Punhos de Capa Dura', 24, 'manopla', 7.1e5, 2.7e11, '#e8c070', '#6a2028'),
  W('gloria', 'Glória', 25, 'espada', 1.05e6, 5.4e11, '#ffe28a', '#b03048', 'Coliseu dos Ω'),
  W('ovacao', 'Ovação', 25, 'foice', 1.05e6, 5.4e11, '#ff7a8a', '#3a1424', 'Coliseu dos Ω'),
  W('campea', 'Punhos da Campeã', 25, 'manopla', 1.02e6, 4.9e11, '#ffd24a', '#8a1c34'),
  W('veredito', 'Veredito', 26, 'marreta', 1.5e6, 9.5e11, '#fff0c0', '#3a3560', 'Trono dos Juízes'),
  W('sentenca', 'Sentença', 26, 'adaga', 1.5e6, 9.5e11, '#c8d4ff', '#2a2350', 'Trono dos Juízes'),
  W('podio', 'Pódio', 26, 'lanca', 1.46e6, 8.8e11, '#ffd24a', '#5a5f8a'),
  W('ultimorank', 'O Último Rank', 26, 'espada', 1.8e6, 1.4e12, '#ffffff', '#ffc22e', 'O Número Um'),
  // ---- Manoplas do resto do jogo ----
  W('faixas', 'Faixas de Treino', 0, 'manopla', 17, 380, '#e8dcc4', '#a8442f'),
  W('garras', 'Garras de Lobo', 1, 'manopla', 40, 2300, '#c2ccd4', '#4a3a30'),
  W('brasas', 'Punhos em Brasa', 3, 'manopla', 118, 20000, '#ff8a3a', '#4a1f16'),
  W('trovoes', 'Mãos do Trovão', 5, 'manopla', 335, 170000, '#ffe45a', '#2f3f7a'),
  W('meteoros', 'Dois Meteoros', 7, 'manopla', 920, 1600000, '#ff9a5a', '#33261f'),
  W('ultimag', 'Punhos da Última Guilda', 9, 'manopla', 2350, 13e6, '#ffb09a', '#7a1f2c'),
  W('molde', 'Mãos de Vidro', 11, 'manopla', 5950, 80e6, '#b8f8ff', '#256a80'),
  W('maosrei', 'Mãos do Rei', 13, 'manopla', 14600, 4.8e8, '#ff5a6e', '#180a10'),
  W('lapides', 'Punhos de Lápide', 14, 'manopla', 22000, 8.6e8, '#a8f0c0', '#4a524c'),
  W('sinetes', 'Badalo Duplo', 17, 'manopla', 62000, 5.8e9, '#ffd86a', '#3a2a5a'),
  W('constelap', 'Punhos de Estrela', 20, 'manopla', 1.7e5, 3.1e10, '#c8dcff', '#1c1f58'),

  // ---- Pesadelo: armas vivas, uma por região. fx: o instinto dela, que só vale na mão principal ----
  N('mordida', 'Mordida da Rainha', 0, 'adaga', 27, 900, '#b4ee62', '#35561c', '+8% de dano crítico', { critd: 8 }, 'Um dente dela. Ainda morde.'),
  N('lingua', 'Língua do Brejo', 1, 'foice', 49, 3400, '#ff7f9e', '#2c5a44', '+5% de vida', { hp: 5 }, 'Lambe os lábios quando sente medo. O seu, inclusive.'),
  N('mandibula', 'Mandíbula do Cânion', 2, 'marreta', 91, 11000, '#ffd9a0', '#7a3a1c', '+4% de dano', { atk: 4 }, 'Os orcs contavam que o cânion era uma boca. Era.'),
  N('insone', 'A Insone', 3, 'katana', 152, 33000, '#b9ccff', '#2a3366', '+4% de chance crítica', { crit: 4 }, 'Não fecha os olhos desde o próprio enterro.'),
  N('guelra', 'Guelra Abissal', 4, 'lanca', 270, 92000, '#7fe9ff', '#123e6a', 'Recarga 4% mais rápida', { cdr: 4 }, 'Fora da água ela respira você.'),
  N('serafim', 'Serafim Cego', 5, 'espada', 428, 260000, '#fff0c0', '#7a5a8a', '+5% de chance crítica', { crit: 5 }, 'Arrancaram os olhos dele. Ele fez outros, nas asas.'),
  N('fornalha', 'Estômago de Cinzas', 6, 'marreta', 756, 760000, '#ff8a3a', '#2c1c1e', '+5% de dano', { atk: 5 }, 'Comeu um império e continua com fome.'),
  N('maeraiz', 'Mãe das Raízes', 7, 'foice', 1125, 2200000, '#c4e86a', '#4a3020', 'Cura 1% da vida a cada abate', { ls: 1 }, 'Cada semente é um olho. Todas olham para você.'),
  N('pupila', 'A Pupila', 8, 'adaga', 1730, 6200000, '#f4f0ff', '#0b0b12', '+18% de dano crítico', { critd: 18 }, 'O Nada tinha um olho só. Agora é seu.'),
  N('remorso', 'Remorso', 9, 'espada', 2650, 17e6, '#ffb09a', '#4a1722', '+6% de dano', { atk: 6 }, 'As mãos de quem você não salvou. Elas ajudam a segurar.'),
  N('espinha', 'Espinha do Devedor', 10, 'lanca', 4160, 41e6, '#ffe2a0', '#3a1c4a', '+15% de cash', { cash: 15 }, 'O Mercador cobrou até o último osso.'),
  N('enguia', 'Enguia de Vidro', 11, 'katana', 6600, 100e6, '#b8fbff', '#1d5a78', '+6% de velocidade de ataque', { aspd: 6 }, 'Dá para ver o que ela comeu por último.'),
  N('decorda', 'Coração de Corda', 12, 'marreta', 10500, 2.5e8, '#ffd884', '#7a1c34', 'Recarga 8% mais rápida', { cdr: 8 }, 'Bate uma vez por hora. Nunca atrasa.'),
  N('pesadelo', 'O Último Pesadelo', 13, 'foice', 16900, 6.2e8, '#ff2f5a', '#0c0510', '+8% de dano e +6% de chance crítica', { atk: 8, crit: 6 }, 'O sonho que todos os outros sonham.'),

  A('trapos', 'Trapos de Viajante', 0, 3, 0, '#6a6258', '#3d3832', 'Início'),
  A('ferrugem', 'Armadura de Ferro Enferrujada', 0, 7, 90, '#9a7a62', '#5a3d2e'),
  A('tartaruga', 'Casco de Tartaruga', 0, 11, 240, '#6fa35a', '#2f5238'),
  A('encantada', 'Armadura Encantada', 0, 16, 540, '#7fb7d9', '#2d4f73'),
  A('guardiao', 'Couraça do Guardião', 1, 24, 1400, '#c2c9cf', '#4c5b68'),
  A('sombras', 'Escudo das Sombras', 1, 31, 2200, '#59607a', '#23263a'),
  A('tita', 'Armadura do Titã', 2, 48, 5200, '#c98a4b', '#5b3420'),
  A('celeste', 'Manto Celestial', 3, 82, 16000, '#9fc4ff', '#33498f'),
  A('abismo', 'Peitoral do Abismo', 4, 138, 46000, '#4d6f9a', '#121f38'),
  A('cosmos', 'Fortaleza do Cosmos', 5, 230, 140000, '#a98bff', '#2a1d5c'),
  A('firmamento', 'Égide do Firmamento', 6, 370, 360000, '#ffe39a', '#a3621d'),
  A('eternidade', 'Bastião da Eternidade', 6, 450, 540000, '#f4f0ff', '#7a4fb0'),
  A('nexus', 'Fortaleza do Nexus', 7, 700, 1500000, '#fff2c2', '#d2452a'),
  A('pedra', 'Escudo de Pedra', 0, 18, 640, '#a9a79c', '#5a5a52', 'Portal E'),
  A('couraca', 'Couraça do Pântano', 1, 35, 2700, '#7f9a4a', '#33401f', 'Portal D'),
  A('vale', 'Manto do Vale', 2, 57, 7600, '#b9e8dc', '#3d6f69', 'Portal C'),
  A('flamejantea', 'Armadura Flamejante', 3, 97, 24000, '#ff9a4a', '#7a2314', 'Portal B'),
  A('escabismo', 'Escudo do Abismo', 4, 163, 68000, '#5fb9e6', '#143a5e', 'Portal A'),
  A('trevas', 'Manto das Trevas', 5, 275, 200000, '#6a4f8a', '#1a1026', 'Portal S'),
  A('mantoapo', 'Manto do Apocalipse', 6, 520, 610000, '#d8564a', '#2a1212', 'Portal SS'),
  A('jardim', 'Casca do Jardim Morto', 7, 820, 1800000, '#cfe0a0', '#4d5a2a', 'Portal G'),
  A('vazioa', 'Véu do Nada', 8, 1200, 5000000, '#f7f4ee', '#0d0f12', 'Portal N'),
  A('espinhos', 'Couraça de Espinhos', 7, 870, 1900000, '#c94a6a', '#2f3a22', 'Palácio das Rosas'),
  A('monarcaa', 'Armadura do Monarca', 8, 1310, 5400000, '#3a2a5c', '#120c1e', 'Torre do Nada'),
  // ---- Outro Lado ----
  A('batedor', 'Casaco de Batedor', 9, 1950, 12e6, '#b8705a', '#3a1a22'),
  A('esquadrao', 'Couraça do Último Esquadrão', 9, 2100, 14e6, '#d8b0a0', '#6a1f2a', 'Campo dos Caídos'),
  A('avental', 'Couro de Feirante', 10, 3100, 30e6, '#a87a4a', '#33233f'),
  A('moedas', 'Manto das Mil Moedas', 10, 3350, 34e6, '#ffc24d', '#4a2450', 'Mercado dos Ossos'),
  A('marinheiro', 'Casco de Náufrago', 11, 4950, 76e6, '#6ab0c0', '#1a3a4c'),
  A('vidro', 'Armadura de Vidro Vivo', 11, 5350, 84e6, '#c8f8ff', '#2f7a92', 'Mar de Vidro'),
  A('uniforme', 'Uniforme de Obra', 12, 7900, 1.9e8, '#8a96c8', '#262c50'),
  A('planta', 'Farda do Arquiteto', 12, 8550, 2.1e8, '#fff0c0', '#36407a', 'Cidade Invertida'),
  A('guardat', 'Guarda-Corpo do Trono', 13, 12600, 4.8e8, '#7a2a38', '#14090d'),
  A('regalia', 'Regalia do Trono Vazio', 13, 13700, 5.2e8, '#2a1218', '#0a0507', 'Trono Vazio'),
  A('mortalha', 'Mortalha de Ferro', 14, 19500, 9e8, '#8a8f80', '#2c332c', 'Covas Abertas'),
  A('cofrea', 'Peito-Cofre', 15, 27200, 1.7e9, '#e0b050', '#3a1c4a', 'Mercado em Dívida'),
  A('coral', 'Couraça de Coral Morto', 16, 37800, 3.2e9, '#a8dcec', '#1f4a66', 'Mar Estilhaçado'),
  A('fraque', 'Fraque Sem Hora', 17, 52000, 6e9, '#2f3560', '#14173a', 'Cidade Fora da Hora'),
  A('cinzaa', 'Placas de Cinza Viva', 18, 71500, 1.1e10, '#4a3a3c', '#160c0e', 'Trono em Cinzas'),
  A('cascaa', 'Casca do Mundo', 19, 95000, 1.9e10, '#8a7a4a', '#2f3a1f', 'Raiz do Mundo'),
  A('noitea', 'Pele da Noite', 20, 1.34e5, 3.2e10, '#2a2f78', '#0b0d2c', 'Céu por Nascer'),
  A('batentea', 'Armadura da Porta', 21, 1.9e5, 5.5e10, '#f4ecd8', '#4a3f7a', 'Primeira Porta'),
  A('sobretudo', 'Sobretudo de Esquina', 22, 2.7e5, 9e10, '#2c3550', '#141a2c', 'Cidade Sem Portais'),
  A('couroestr', 'Couro de Estrada', 23, 3.85e5, 1.7e11, '#7a4a2a', '#26201e', 'Estrada que Anda'),
  A('encaderna', 'Couraça Encadernada', 24, 5.5e5, 3e11, '#8a2a34', '#e0c48a', 'Arquivo dos Ranks'),
  A('arenaa', 'Armadura da Arena', 25, 7.8e5, 5.4e11, '#e0b04a', '#8a1c34', 'Coliseu dos Ω'),
  A('toga', 'Toga de Placas', 26, 1.12e6, 9.5e11, '#f0ecff', '#4a4480', 'Trono dos Juízes'),
  A('listaa', 'Armadura da Lista', 26, 1.06e6, 8.6e11, '#23264a', '#ffd24a')
];
const R = (k, n, r, c1, c2, desc, fx, src) => list.push({ k, t: 'r', n, r, c1, c2, desc, fx, src, price: 4000 * (r + 1) * (r + 1) });
R('olho', 'Olho do Rei Sombrio', 2, '#8b9bb5', '#ff4a3d', '+12% de chance crítica', { crit: 12 }, 'Castelo Sombrio');
R('sino', 'Sino dos Mortos', 2, '#c9b27a', '#4a3a22', 'Sombras causam +25% de dano', { shadow: 25 }, 'Castelo Sombrio');
R('moeda', 'Moeda Amaldiçoada', 2, '#ffc83d', '#7a3a12', '+35% de cash, mas recebe +8% de dano', { cash: 35, taken: 8 }, 'Castelo Sombrio');
R('coracao', 'Coração Infernal', 4, '#ff5238', '#5a0f0f', '+20% de vida e regenera 1% por segundo', { hp: 20, regen: 1 }, 'Castelo Infernal');
R('presav', 'Presa de Vampiro', 4, '#f3ecdb', '#8a1a2a', 'Cura 3% da vida a cada abate', { ls: 3 }, 'Castelo Infernal');
R('ampulheta', 'Ampulheta de Éter', 6, '#a9fff0', '#7a5a2a', 'Habilidades recarregam 18% mais rápido', { cdr: 18 }, 'Cidadela do Éter');
R('pena', 'Pena do Arcanjo', 6, '#fff3c4', '#b08a3a', '+1 carga de esquiva', { dodge: 1 }, 'Cidadela do Éter');
R('mascara', 'Máscara do Primeiro', 8, '#ffffff', '#111417', 'Começa cada partida com uma bênção rara', { boon: 1 }, 'Portal N');
// relíquias dos portais: a terceira peça de cada conjunto
R('dente', 'Colar de Dentes', 0, '#efe3c4', '#6a4a2a', '+7% de dano e +6% de cash', { atk: 7, cash: 6 }, 'Portal E');
R('frasco', 'Frasco do Brejo', 1, '#9ade5a', '#2f4a2a', '+10% de vida e regenera 0,4% por segundo', { hp: 10, regen: 0.4 }, 'Portal D');
R('tambor', 'Tambor de Guerra', 2, '#c9803a', '#5a2a18', '+9% de velocidade de ataque e +6% de dano', { aspd: 9, atk: 6 }, 'Portal C');
R('lanterna', 'Lanterna das Almas', 3, '#a5f3ff', '#33506a', '+20% de dano das sombras e +10% de EXP', { shadow: 20, exp: 10 }, 'Portal B');
R('perola', 'Pérola Abissal', 4, '#bfeaff', '#1f5a8a', '+14% de vida e +14% de defesa', { hp: 14, def: 14 }, 'Portal A');
R('aureola', 'Auréola Partida', 5, '#ffe27a', '#4a1f3a', '+7% de crítico e +32% de dano crítico', { crit: 7, critd: 32 }, 'Portal S');
R('brasao', 'Brasão das Cinzas', 6, '#ff7a4a', '#2a1512', '+16% de dano, mas recebe +6% de dano', { atk: 16, taken: 6 }, 'Portal SS');
R('muda', 'Muda da Árvore Morta', 7, '#a7e07a', '#5a3b20', '+24% de vida e regenera 1,2% por segundo', { hp: 24, regen: 1.2 }, 'Portal G');
R('polen', 'Pólen Dourado', 7, '#ffd35a', '#7a4a12', '+55% de cash e +25% de EXP', { cash: 55, exp: 25 }, 'Palácio das Rosas');
R('coroaesp', 'Coroa de Espinhos', 7, '#e0506a', '#2f3a22', '+20% de dano e cura 2% por abate', { atk: 20, ls: 2 }, 'Palácio das Rosas');
R('relogio', 'Relógio Parado', 8, '#f3ecdb', '#23262d', 'Recarga 24% mais rápida e +1 carga de esquiva', { cdr: 24, dodge: 1 }, 'Torre do Nada');
R('coroam', 'Coroa do Monarca', 8, '#b58cff', '#1a1030', 'Sombras causam +55% de dano', { shadow: 55 }, 'Torre do Nada');
R('medalhao', 'Medalhão do Esquadrão', 9, '#ff9a7a', '#6a1f2a', '+24% de dano e +12% de vida', { atk: 24, hp: 12 }, 'Campo dos Caídos');
R('dado', 'Dado Viciado', 10, '#ffcf5a', '#3a1f4a', '+60% de cash e +12% de chance crítica', { cash: 60, crit: 12 }, 'Mercado dos Ossos');
R('caco', 'Caco do Espelho', 11, '#d8fbff', '#2a7088', '+70% de dano crítico e +1 carga de esquiva', { critd: 70, dodge: 1 }, 'Mar de Vidro');
R('esquadro', 'Esquadro de Ouro', 12, '#ffe08a', '#2a2f5a', 'Recarga 26% mais rápida e +18% de dano', { cdr: 26, atk: 18 }, 'Cidade Invertida');
R('primeirov', 'Coração da Primeira Vida', 13, '#ff2f4a', '#14080c', '+32% de dano, +30% de vida e regenera 1% por segundo', { atk: 32, hp: 30, regen: 1 }, 'Trono Vazio');
R('lapide', 'Lápide de Bolso', 14, '#a8f0c0', '#3a4440', '+30% de vida, cura 2% por abate e +16% de dano', { hp: 30, ls: 2, atk: 16 }, 'Covas Abertas');
R('contrato', 'Contrato Rasgado', 15, '#ffe9b8', '#7a2a5a', '+80% de cash, +20% de dano e +10% de chance crítica', { cash: 80, atk: 20, crit: 10 }, 'Mercado em Dívida');
R('bussola', 'Bússola Afogada', 16, '#8ff0ff', '#1a4a6a', '+90% de dano crítico e +1 carga de esquiva', { critd: 90, dodge: 1 }, 'Mar Estilhaçado');
R('minutor', 'Minuto Roubado', 17, '#ffe08a', '#3a2a5a', 'Recarga 28% mais rápida e +24% de dano', { cdr: 28, atk: 24 }, 'Cidade Fora da Hora');
R('cinzeiro', 'Urna do Trono', 18, '#ff8a4a', '#1c1012', '+40% de dano e +45% de dano das sombras', { atk: 40, shadow: 45 }, 'Trono em Cinzas');
R('luva', 'Luva do Primeiro', 18, '#ff4a62', '#2a0c14', '+44% de dano, +30% de vida e regenera 1% por segundo', { atk: 44, hp: 30, regen: 1 }, 'A Queda');
R('semente1', 'Semente do Mundo', 19, '#9affb0', '#3a4a2a', '+45% de vida, regenera 1,5% por segundo e +25% de dano', { hp: 45, regen: 1.5, atk: 25 }, 'Raiz do Mundo');
R('estrelag', 'Estrela na Gaiola', 20, '#ffffff', '#3a3f9a', '+110% de dano crítico e +12% de chance crítica', { critd: 110, crit: 12 }, 'Céu por Nascer');
R('macaneta', 'Maçaneta', 21, '#ffe9a8', '#4a3f7a', '+50% de dano, recarga 20% mais rápida e +1 carga de esquiva', { atk: 50, cdr: 20, dodge: 1 }, 'Primeira Porta');
R('bilhete', 'Bilhete de Ida', 22, '#7df4ff', '#2a3348', '+130% de dano e recarga 22% mais rápida', { atk: 130, cdr: 22 }, 'Cidade Sem Portais');
R('hodometro', 'Hodômetro Parado', 23, '#ffb04a', '#2b2a30', '+185% de dano, +60% de vida e +2 cargas de esquiva', { atk: 185, hp: 60, dodge: 2 }, 'Estrada que Anda');
R('carimboz', 'Carimbo do Arquivista', 24, '#ff5a5a', '#4a2a20', 'Recarga 30% mais rápida e +175% de dano', { cdr: 30, atk: 175 }, 'Arquivo dos Ranks');
R('louro', 'Coroa de Louros', 25, '#ffd86a', '#3a5a2a', '+80% de dano crítico, +12% de chance crítica e +200% de dano', { critd: 80, crit: 12, atk: 200 }, 'Coliseu dos Ω');
R('zero', 'O Número Zero', 26, '#ffffff', '#2a2350', '+280% de dano, recarga 15% mais rápida, +60% de vida e +1 carga de esquiva', { atk: 280, cdr: 15, hp: 60, dodge: 1 }, 'Trono dos Juízes');
export const ITEMS = Object.fromEntries(list.map(i => [i.k, i]));
export const SHOP_W = list.filter(i => i.t === 'w' && !i.src).map(i => i.k);
export const SHOP_A = list.filter(i => i.t === 'a' && !i.src).map(i => i.k);

// Conjuntos: arma, armadura e relíquia do mesmo portal. b2 vale com duas peças, b3 com as três.
export const SETS = [
  { n: 'Tesouro Goblin', p: ['goblins', 'arcano', 'pedra', 'dente'], b2: { cash: 12 }, b3: { atk: 10 } },
  { n: 'Fôlego do Brejo', p: ['tormenta', 'pantano', 'couraca', 'frasco'], b2: { hp: 8 }, b3: { aspd: 10 } },
  { n: 'Guerra dos Clãs', p: ['senhororc', 'banshee', 'vale', 'tambor'], b2: { atk: 6 }, b3: { crit: 8 } },
  { n: 'Corte Espectral', p: ['espectral', 'hidra', 'flamejantea', 'lanterna'], b2: { shadow: 12 }, b3: { cdr: 10 } },
  { n: 'Fundo do Mar', p: ['leviata', 'celestial', 'escabismo', 'perola'], b2: { def: 14 }, b3: { hp: 16 } },
  { n: 'Anjos Caídos', p: ['caos', 'arcanjo', 'trevas', 'aureola'], b2: { crit: 6 }, b3: { critd: 40 } },
  { n: 'Último Império', p: ['fim', 'cinzas', 'mantoapo', 'brasao'], b2: { atk: 9 }, b3: { ls: 2, atk: 9 } },
  { n: 'Jardim Morto', p: ['raiz', 'nome', 'jardim', 'muda'], b2: { hp: 12 }, b3: { regen: 1, atk: 12 } },
  { n: 'O Nada', p: ['nulidade', 'horizonte', 'vazioa', 'mascara'], b2: { atk: 10 }, b3: { cdr: 12, critd: 40 } },
  { n: 'Rosas Mortas', p: ['rosa', 'espinhos', 'coroaesp', 'polen'], b2: { aspd: 8 }, b3: { ls: 2, crit: 8 } },
  { n: 'Regalia do Monarca', p: ['punhais', 'monarcaa', 'coroam', 'relogio'], b2: { shadow: 25 }, b3: { atk: 15, shadow: 25 } },
  { n: 'Última Incursão', p: ['juramento', 'estandarte', 'esquadrao', 'medalhao'], b2: { atk: 12 }, b3: { hp: 15, shadow: 20 } },
  { n: 'Casa de Leilões', p: ['cambista', 'balanca', 'moedas', 'dado'], b2: { cash: 25 }, b3: { crit: 10, aspd: 10 } },
  { n: 'Vidro Vivo', p: ['reflexo', 'mare', 'vidro', 'caco'], b2: { critd: 35 }, b3: { crit: 8, critd: 40 } },
  { n: 'Planta Baixa', p: ['regua', 'ponteiro', 'planta', 'esquadro'], b2: { cdr: 8 }, b3: { atk: 20 } },
  { n: 'Trono Vazio', p: ['primeiram', 'linhagem', 'regalia', 'primeirov'], b2: { atk: 16 }, b3: { shadow: 40, ls: 2, atk: 12 } },
  { n: 'Cova Aberta', p: ['badalo', 'pacova', 'mortalha', 'lapide'], b2: { hp: 18 }, b3: { ls: 2, atk: 18 } },
  { n: 'Dívida Eterna', p: ['cobranca', 'juros', 'cofrea', 'contrato'], b2: { cash: 40, atk: 8 }, b3: { crit: 10, atk: 14 } },
  { n: 'Naufrágio', p: ['marepart', 'barbatana', 'coral', 'bussola'], b2: { critd: 40 }, b3: { crit: 10, critd: 45 } },
  { n: 'Fora da Hora', p: ['badalada', 'pendulo', 'fraque', 'minutor'], b2: { cdr: 8, aspd: 8 }, b3: { atk: 24 } },
  { n: 'Cinzas do Trono', p: ['brasaregia', 'cetro', 'cinzaa', 'cinzeiro'], b2: { atk: 20 }, b3: { shadow: 45, atk: 14 } },
  { n: 'Raiz do Mundo', p: ['raizw', 'seiva', 'cascaa', 'semente1'], b2: { hp: 20, atk: 8 }, b3: { regen: 1, atk: 20 } },
  { n: 'Céu por Nascer', p: ['cauda', 'constela', 'noitea', 'estrelag'], b2: { critd: 50 }, b3: { crit: 10, critd: 60 } },
  { n: 'Primeira Porta', p: ['semnomew', 'chavem', 'batentea', 'macaneta'], b2: { atk: 24 }, b3: { cdr: 10, atk: 20, ls: 2 } },
  { n: 'Regalia do Império', p: ['coroacaida', 'cinzaa', 'luva'], b2: { atk: 22 }, b3: { shadow: 40, hp: 20, atk: 14 } },
  { n: 'Sem Convite', p: ['convite', 'poste', 'sobretudo', 'bilhete'], b2: { atk: 26 }, b3: { crit: 10, aspd: 10, atk: 10 } },
  { n: 'Fim da Estrada', p: ['asfalto', 'retrovisor', 'couroestr', 'hodometro'], b2: { hp: 25, atk: 10 }, b3: { spd: 10, atk: 24 } },
  { n: 'Fora de Catálogo', p: ['penaw', 'rasura', 'encaderna', 'carimboz'], b2: { cdr: 8, atk: 14 }, b3: { shadow: 40, atk: 20 } },
  { n: 'Campeã de Tudo', p: ['gloria', 'ovacao', 'arenaa', 'louro'], b2: { critd: 60 }, b3: { crit: 10, critd: 70 } },
  { n: 'Sem Juiz', p: ['veredito', 'sentenca', 'toga', 'zero'], b2: { atk: 32 }, b3: { cdr: 10, atk: 24, ls: 2 } }
];
export const setOf = k => SETS.find(z => z.p.includes(k)) || null;

export const AFFIX = {
  atk: ['Dano', 4, 10], crit: ['Chance crítica', 3, 7], critd: ['Dano crítico', 10, 24], aspd: ['Vel. de ataque', 4, 9],
  hp: ['Vida', 5, 11], cdr: ['Recarga', 3, 7], shadow: ['Dano das sombras', 6, 15], spd: ['Movimento', 3, 6], cash: ['Cash', 6, 15], ls: ['Cura por abate', 1, 2]
};
export const STAT_NAME = { atk: 'Dano', crit: 'Chance crítica', critd: 'Dano crítico', aspd: 'Velocidade de ataque', hp: 'Vida', cdr: 'Recarga', shadow: 'Dano das sombras', spd: 'Movimento', cash: 'Cash', ls: 'Cura por abate', def: 'Defesa', exp: 'EXP', regen: 'Vida por segundo' };

// ---------- Atributos ----------
export const ATTR = {
  str: { n: 'Força', d: '+1,2% de dano por ponto' },
  vit: { n: 'Vitalidade', d: '+1,3% de vida por ponto' },
  def: { n: 'Defesa', d: '+1,4% de defesa por ponto' },
  agi: { n: 'Agilidade', d: 'Ataque, movimento e crítico' },
  dom: { n: 'Domínio', d: '+1,6% de poder das sombras' }
};

// ---------- Habilidades ----------
// Da mais fraca à mais forte, na ordem em que liberam. Cada uma tem de ser melhor que a anterior: tools/skills.js mede.
// x: golpes por uso num mesmo alvo. rt: quanto acelera as ondas e o boss, em %, medido no nível 5. g: ganho do Frenesi.
export const SKILLS = {
  giro:     { n: 'Corte Giratório', lvl: 1, cd: 5, m: 1.74, x: 1.25, rt: [25, 34], tag: 'Em volta de você', d: 'Gira a lâmina e acerta tudo ao redor. Se não houver ninguém perto, desliza até o bando.', col: '#ffd9a0' },
  estocada: { n: 'Estocada Sombria', lvl: 4, cd: 7, ch: 2, m: 2.29, x: 1, rt: [34, 31], tag: 'Em linha', d: 'Avança em linha, atravessando inimigos sem levar dano.', col: '#62f0c4' },
  laminas:  { n: 'Lâminas Espectrais', lvl: 8, cd: 8, m: 0.656, x: 6, rt: [31, 42], tag: 'Persegue alvos', d: 'Dispara 6 lâminas de luz que perseguem os inimigos.', col: '#7fd8ff' },
  nova:     { n: 'Nova Gélida', lvl: 14, cd: 12, m: 4.73, x: 1, rt: [42, 35], tag: 'Congela em volta', d: 'O chão congela e cristais rompem em volta de você. Quem for pego fica preso por 1,6 s. Se todos estiverem longe, desliza até eles.', col: '#b7ecff' },
  solar:    { n: 'Pilar Solar', lvl: 20, cd: 11, m: 3.17, x: 1.52, rt: [47, 36], tag: 'Área e cura', d: 'Um pilar de luz cai onde pega mais inimigos e deixa um chão sagrado que queima eles e cura o grupo.', col: '#ffc83d' },
  tempestade: { n: 'Coração da Tempestade', lvl: 24, cd: 12, m: 0.448, x: 9, rt: [45, 43], tag: 'Raios em volta', d: 'Por 5 s, raios caem sozinhos nos inimigos perto de você.', col: '#8fd0ff' },
  chuva:    { n: 'Chuva de Espadas', lvl: 28, cd: 13, m: 0.868, x: 9, rt: [47, 49], tag: 'Vários alvos', d: 'O céu se abre e 9 espadas gigantes caem, cada uma no alvo que mais vale.', col: '#fff0c9' },
  contra:   { n: 'Contra-ataque', lvl: 33, cd: 7, m: 10.7, x: 1, rt: [46, 59], tag: 'Na hora certa', d: 'Postura de 1,1 s. Se te acertarem, você não sofre nada e devolve um corte devastador.', col: '#ff8a5a' },
  passo:    { n: 'Passo do Vazio', lvl: 38, cd: 9, ch: 2, m: 1.23, x: 1, rt: [47, 67], tag: 'Crítico certo', d: 'Corta com crítico os 4 inimigos mais perigosos por perto e surge num lugar seguro.', col: '#b58cff' },
  buraco:   { n: 'Buraco Negro', lvl: 50, cd: 16, m: 0.803, x: 15, rt: [64, 53], tag: 'Puxa e prende', d: 'Puxa e esmaga inimigos por 3 s, depois implode e solta tudo de uma vez.', col: '#8a6bff' },
  ecos:     { n: 'Ecos do Caçador', lvl: 58, cd: 18, m: 1.01, x: 14, rt: [46, 82], tag: 'Dois clones', d: 'Dois reflexos seus lutam ao seu lado por 9 s.', col: '#7fe0c8' },
  frenesi:  { n: 'Frenesi', lvl: 65, cd: 17, m: 0, x: 0, g: 1.23, rt: [53, 84], tag: 'Reforço e cura', d: 'Por 8 s você luta como uma fera: ataca quase duas vezes mais rápido, bate mais forte e cada golpe cura você.', col: '#ff5a4a' },
  dragao:   { n: 'Dragão Espectral', lvl: 80, cd: 12, m: 8.11, x: 1.4, rt: [76, 69], tag: 'Corredor enorme', d: 'Um dragão de sombra atravessa a arena e deixa fogo no caminho.', col: '#5affc8' },
  // Do Outro Lado: cada senhor vencido ensina a sua. rg = região de onde ela vem.
  almas:    { n: 'Troca de Almas', rg: 9, cd: 6, m: 1.74, x: 2, rt: [76, 78], tag: 'Troca de lugar', d: 'Sua alma fica no lugar e você surge atrás do melhor alvo. Tudo no caminho é cortado, e a alma explode.', col: '#8fa8ff' },
  pacto:    { n: 'Morte Vendida', rg: 10, cd: 10, m: 5.64, x: 1.4, rt: [79, 84], tag: 'Ceifa e salva', d: 'A Morte ceifa os inimigos, com até o dobro do dano em quem está ferido. Uma vez por partida, se você cair, ela vem no seu lugar e você volta com metade da vida.', col: '#ffb84a' },
  mare:     { n: 'Maré de Vidro', rg: 11, cd: 13, m: 5.04, x: 3, rt: [68, 103], tag: 'Varre a arena', d: 'Uma onda gigante atravessa a arena, arrasta os inimigos, apaga os tiros deles e quebra em estilhaços.', col: '#8ff0ff' },
  tempo:    { n: 'Parar o Tempo', rg: 12, cd: 20, m: 22.3, x: 1.4, rt: [64, 118], tag: 'Congela tudo', d: 'Por 2,6 s nada se move, só você e as suas sombras. Quando o relógio quebra, metade do dano que você causou volta de uma vez.', col: '#ffe08a' },
  decreto:  { n: 'Decreto do Trono', rg: 13, cd: 18, m: 2.3, x: 10, rt: [76, 114], tag: 'O golpe final', d: 'Suas sombras se ajoelham, atacam juntas o alvo mais perigoso e a Espada do Trono cai do céu.', col: '#ff4a62' },
  // Da Ruína e da Origem.
  covas:    { n: 'Vala Comum', rg: 14, cd: 9, m: 1.13, x: 9, rt: [109, 91], tag: 'Prende no chão', d: 'O chão se abre. Mãos enormes agarram todo mundo por 3 s e puxam para baixo, esmagando sem parar.', col: '#8af0b8' },
  correntes: { n: 'Correntes do Fundo', rg: 16, cd: 7, ch: 2, m: 1.39, x: 4, rt: [124, 92], tag: 'Puxa e bate', d: 'Quatro âncoras voam para os lados, voltam arrastando os inimigos e batem todos no mesmo lugar.', col: '#6fdcff' },
  ruinas:   { n: 'O Céu Caiu', rg: 18, cd: 20, m: 2.68, x: 7, rt: [112, 133], tag: 'A arena inteira', d: 'O golpe que derrubou o seu império, agora na sua mão. O céu racha e cai em pedaços em cima de todos.', col: '#ff5a3a' },
  floresta: { n: 'Mundo Novo', rg: 19, cd: 14, m: 1.59, x: 14, rt: [125, 138], tag: 'Cresce e cura', d: 'Uma floresta nasce em volta de você por 6 s. As raízes atravessam os inimigos e curam o grupo.', col: '#8dffb0' },
  primluz:  { n: 'Primeira Luz', rg: 21, cd: 10, m: 22.3, x: 1.6, rt: [120, 178], tag: 'Antes de tudo', d: 'Tudo escurece. Você abre uma porta de luz e um corte só atravessa a arena de ponta a ponta.', col: '#fff0b0' },
  // Do Último Rank.
  marca:    { n: 'Marca da Caçada', rg: 22, cd: 5, ch: 2, m: 4.68, x: 2.3, rt: [120, 214], tag: 'Salta e explode', d: 'Você salta na melhor presa e deixa um número nela. Meio segundo depois, o número explode.', col: '#6ff0ff' },
  pagina:   { n: 'Página Arrancada', rg: 24, cd: 11, m: 12, x: 2.6, rt: [120, 249], tag: 'Dobra o chão', d: 'O chão vira papel. A página se levanta com os inimigos em cima e se fecha.', col: '#ffe6b0' },
  posto:    { n: 'O Último Rank', rg: 26, cd: 18, m: 45.4, x: 1.8, rt: [95, 315], tag: 'O golpe final', d: 'O número 1 cai do céu, do tamanho de uma torre, e o chão abre em volta dele.', col: '#ffd24a' }
};
// A do trono só vem com a última luta; as outras, ao deixar a região para trás.
const RG_FLAG = { [LAST]: 'trono', [RUI_LAST]: 'ruina', [ORI_LAST]: 'origem', [ULT_LAST]: 'lista' };
export const skillOpen = (S, k) => { const z = SKILLS[k], f = S.flags || {}; return z.rg ? S.rank > z.rg || !!f[RG_FLAG[z.rg]] || z.rg < ORI && !!f.ruina : S.lvl >= z.lvl; }; // quem venceu a Ruína leva tudo que aprendeu para a quarta vida
// Habilidades aposentadas: quem tinha recebe a nova no mesmo nível e no mesmo espaço.
export const SKILL_OLD = { egide: 'solar' };
export const SKILL_MAX = 10;
// Grupos do painel: [nome, cor, nível em que começa]
export const SCHOOLS = [['Aprendiz', '#b9c9bd', 1], ['Caçador', '#6fc3ff', 14], ['Elite', '#b98cff', 28], ['Monarca', '#ffb84a', 50], ['Outro Lado', '#ff5a72', 0], ['Fim e começo', '#ffd27a', 0], ['Último Rank', '#6ff0ff', 0]];
export const school = k => SKILLS[k].rg ? SKILLS[k].rg < RUI ? 4 : SKILLS[k].rg < ULT ? 5 : 6 : SCHOOLS.findLastIndex(z => z[2] && SKILLS[k].lvl >= z[2]);
export const skillMul = lv => 1 + 0.13 * (lv - 1);

// ---------- Bênçãos (valem só dentro da partida) ----------
const B = (n, r, d, max = 5) => ({ n, r, d, max });
export const BOONS = {
  furia: B('Fúria', 0, '+15% de dano'),
  pressa: B('Pressa', 0, '+12% de velocidade de ataque'),
  olho: B('Olho de Caça', 0, '+8% de chance crítica'),
  letal: B('Golpe Letal', 0, '+35% de dano crítico'),
  sangue: B('Sede de Sangue', 1, 'Cura 2,5% da vida a cada abate', 3),
  pele: B('Pele de Pedra', 0, '-10% de dano recebido', 4),
  vigor: B('Vigor', 0, '+20% de vida máxima', 4),
  cura: B('Fôlego', 0, 'Recupera 45% da vida agora', 9),
  passo: B('Passo Leve', 1, '+1 carga de esquiva', 2),
  rastro: B('Rastro de Fogo', 1, 'Esquivar deixa chamas no chão', 3),
  raio: B('Corrente de Raios', 1, 'A cada 5 golpes, um raio salta entre 3 inimigos', 3),
  gelo: B('Toque Gélido', 1, 'Golpes têm 14% de chance de congelar', 3),
  chamas: B('Lâmina em Chamas', 1, 'Golpes queimam por 3 s', 3),
  orbita: B('Lâminas Orbitais', 1, '+2 lâminas girando ao seu redor', 3),
  duplo: B('Golpe Duplo', 1, '20% de chance de atacar duas vezes', 3),
  explosao: B('Morte Explosiva', 1, 'Inimigos explodem ao morrer', 3),
  ganancia: B('Ganância', 0, '+30% de cash nesta partida', 3),
  saber: B('Sabedoria', 0, '+20% de EXP nesta partida', 3),
  legiao: B('Voz da Legião', 0, 'Sombras causam +35% de dano', 4),
  alcance: B('Alcance', 0, '+15% de alcance', 3),
  carrasco: B('Carrasco', 1, '+45% de dano em alvos com menos de 35% de vida', 3),
  gigante: B('Mata-gigantes', 1, '+25% de dano em bosses e elites', 3),
  foco: B('Foco', 0, 'Habilidades recarregam 14% mais rápido', 4),
  espinhos: B('Espinhos', 0, 'Quem te acerta sofre 150% do seu dano', 3),
  onda: B('Onda Cortante', 2, 'O 3º golpe lança uma lâmina de energia', 2),
  fenix: B('Segunda Chance', 2, 'Volta com 50% de vida se cair', 1),
  escudo: B('Muralha', 1, 'Começa cada onda com escudo de 18% da vida', 3),
  eco: B('Eco Sombrio', 2, 'Um inimigo abatido luta por você até o fim', 2)
};
export const BOON_RAR = ['Comum', 'Rara', 'Lendária'];
export const BOON_COL = ['#a9c4c4', '#5db8ff', '#ffc24d'];

// ---------- Biomas ----------
export const BIOMES = [
  { n: 'Caverna dos Goblins', f1: '#2f3b2c', f2: '#26311f', edge: '#141b12', glow: '#9ade5a', sky: ['#1c2a18', '#5f8a3a'], prop: 'stalag', dust: '#c8f08a' },
  { n: 'Pântano Sombrio', f1: '#25403b', f2: '#1b302e', edge: '#0d1b1b', glow: '#4fe0b0', sky: ['#0f2b2e', '#3d8a74'], prop: 'stump', dust: '#8af0c8' },
  { n: 'Cânion dos Orcs', f1: '#6a412c', f2: '#583322', edge: '#2b170f', glow: '#ff9d4a', sky: ['#5a2418', '#f0924a'], prop: 'rock', dust: '#ffcf9a' },
  { n: 'Cemitério Espectral', f1: '#38415a', f2: '#2c3348', edge: '#151a29', glow: '#8fb8ff', sky: ['#1b2140', '#6f8fd0'], prop: 'tomb', dust: '#cfe0ff' },
  { n: 'Geleira do Abismo', f1: '#5f8ba3', f2: '#4b7690', edge: '#1a3a50', glow: '#c9f4ff', sky: ['#1f5878', '#bfe9f5'], prop: 'crystal', dust: '#ffffff' },
  { n: 'Catedral Caída', f1: '#6b5a48', f2: '#594a3c', edge: '#2a2019', glow: '#ffd98a', sky: ['#4a2f3c', '#f0c27a'], prop: 'column', dust: '#ffe9b8' },
  { n: 'Planície de Cinzas', f1: '#4a4040', f2: '#3a3133', edge: '#1a1213', glow: '#ff5a35', sky: ['#2a1416', '#d8482a'], prop: 'ember', dust: '#ff9a6a' },
  { n: 'Jardim dos Deuses Mortos', f1: '#5a6b3e', f2: '#4a5a34', edge: '#1f2914', glow: '#ffd35a', sky: ['#3a4a2a', '#f5d77a'], prop: 'statue', dust: '#ffe27a' },
  { n: 'O Nada', f1: '#d9d5cb', f2: '#cbc6ba', edge: '#f4f1e8', glow: '#111417', sky: ['#f7f4ec', '#b9b4a8'], prop: 'shard', dust: '#1a1d21' },
  // Outro Lado
  { n: 'Campo dos Caídos', f1: '#5c3a3c', f2: '#492e36', edge: '#1e1118', glow: '#ff6b5a', sky: ['#2a1428', '#e0694a'], prop: 'sword', dust: '#ffb59a' },
  { n: 'Mercado dos Ossos', f1: '#4d3b55', f2: '#3d2f49', edge: '#170f1f', glow: '#ffb347', sky: ['#1a1030', '#9a4f6e'], prop: 'stall', dust: '#ffd58a' },
  { n: 'Mar de Vidro', f1: '#3d7080', f2: '#2e5a6b', edge: '#0b2331', glow: '#9ff5ff', sky: ['#0c2840', '#8fe0dc'], prop: 'glass', dust: '#dffcff' },
  { n: 'Cidade Invertida', f1: '#4c5376', f2: '#3d4364', edge: '#13162b', glow: '#ffe08a', sky: ['#141838', '#7f8cd0'], prop: 'block', dust: '#fff0c0' },
  { n: 'Trono Vazio', f1: '#33202a', f2: '#281821', edge: '#0b060a', glow: '#ff2f4a', sky: ['#0b0509', '#8a1428'], prop: 'pillar', dust: '#ff8a98' },
  // Depois da Queda
  { n: 'Covas Abertas', f1: '#4a3d33', f2: '#3a2f29', edge: '#140e0c', glow: '#8af0b8', sky: ['#1a1216', '#8a4a2c'], prop: 'grave', dust: '#a8f0c0' },
  { n: 'Mercado em Dívida', f1: '#3d2a4e', f2: '#30203f', edge: '#0f0817', glow: '#d9a0ff', sky: ['#140a24', '#7a2f8a'], prop: 'debt', dust: '#ffd86a' },
  { n: 'Mar Estilhaçado', f1: '#2c5570', f2: '#20435a', edge: '#061722', glow: '#6fdcff', sky: ['#071a2c', '#3f94b8'], prop: 'wreck', dust: '#c8f4ff' },
  { n: 'Cidade Fora da Hora', f1: '#4a4466', f2: '#3a3554', edge: '#100e22', glow: '#ffd24a', sky: ['#120f2c', '#b0843a'], prop: 'clock', dust: '#ffe9a8' },
  { n: 'Trono em Cinzas', f1: '#2c2022', f2: '#211719', edge: '#090405', glow: '#ff6a2a', sky: ['#0c0405', '#c8401c'], prop: 'ashes', dust: '#ff9a5a' },
  // A Origem
  { n: 'Raiz do Mundo', f1: '#3f5a34', f2: '#314a2c', edge: '#0c1a0f', glow: '#8dffb0', sky: ['#0c2418', '#6fc88a'], prop: 'root', dust: '#d8ffb0' },
  { n: 'Céu por Nascer', f1: '#2c3070', f2: '#22265c', edge: '#06071c', glow: '#a9b4ff', sky: ['#070824', '#7a5ad0'], prop: 'star', dust: '#ffffff' },
  { n: 'Primeira Porta', f1: '#d8cfe8', f2: '#c6bcdc', edge: '#f8f4ff', glow: '#6a4ad0', sky: ['#f4eefc', '#b8a4e0'], prop: 'door', dust: '#8a6ae0' },
  // O Último Rank
  { n: 'Cidade Sem Portais', f1: '#343c56', f2: '#2a3148', edge: '#0a0e1a', glow: '#6ff0ff', sky: ['#0b1024', '#4a5a9a'], prop: 'lamp', dust: '#bff8ff' },
  { n: 'Estrada que Anda', f1: '#3a3436', f2: '#2e2a2d', edge: '#7a4a26', glow: '#ff9a3a', sky: ['#3a1a14', '#ffb05a'], prop: 'barrier', dust: '#ffc890' },
  { n: 'Arquivo dos Ranks', f1: '#6a4a34', f2: '#58402e', edge: '#1e130d', glow: '#ffe0a0', sky: ['#2a1a12', '#d8a868'], prop: 'shelf', dust: '#fff2d8' },
  { n: 'Coliseu dos Ω', f1: '#c8a06a', f2: '#b68e5a', edge: '#4a2030', glow: '#ff5a72', sky: ['#5a1c34', '#ffb86a'], prop: 'arch', dust: '#ffe4b0' },
  { n: 'Trono dos Juízes', f1: '#4a4a78', f2: '#3c3c66', edge: '#0d0c22', glow: '#ffd24a', sky: ['#0f0e2a', '#a88ae0'], prop: 'gavel', dust: '#fff0b0' },
  { n: 'O Limiar', f1: '#2c3158', f2: '#232748', edge: '#090b1c', glow: '#c9b6ff', sky: ['#0a0c22', '#6a55c8'], prop: 'rune', dust: '#e6dcff' }
];
export const LIMIAR = 27; // bioma da ponte entre as vidas

// ---------- Inimigos ----------
// ai: chase, charge, shoot, cast, bomb, hop, dive, slam
const M = (n, ai, spr, o = {}) => ({ n, ai, spr, hp: 1, atk: 1, spd: 62, r: 13, s: 1, ...o });
const hum = o => ({ f: 'hum', ...o });
export const MOBS = {
  relogio1: { n: 'Relógio Mestre', ai: 'still', spr: { f: 'bigclock', c: '#c08a34', c2: '#ffe9a8' }, hp: 2.6, atk: 0, spd: 0, r: 24, s: 1.5 },
  coracao1: { n: 'Coração de Raiz', ai: 'still', spr: { f: 'heartroot', c: '#7a3a4a', c2: '#8dffb0' }, hp: 3.2, atk: 0, spd: 0, r: 24, s: 1.5 },
  goblin: M('Goblin', 'chase', hum({ skin: '#8fbf4a', cloth: '#7a4a2a', ears: 1, wpn: 'faca' }), { spd: 74, hp: .85 }),
  goblinsup: M('Goblin Superior', 'slam', hum({ skin: '#6fa03c', cloth: '#4a3a5a', ears: 1, wpn: 'clava', fat: 1 }), { hp: 2.1, atk: 1.35, spd: 48, r: 17, s: 1.35 }),
  goblinarq: M('Goblin Atirador', 'shoot', hum({ skin: '#a8c95a', cloth: '#8a5a22', ears: 1, wpn: 'arco', hood: 1 }), { hp: .7, spd: 58 }),
  morcego: M('Morcego da Caverna', 'dive', { f: 'bat', c: '#6a4a7a' }, { hp: .5, atk: .8, spd: 96, r: 10, s: .8, fly: 1 }),
  lobo: M('Lobo Selvagem', 'charge', { f: 'beast', c: '#7a8a92', c2: '#c6cfd2' }, { spd: 88, hp: .9 }),
  tigre: M('Tigre das Sombras', 'charge', { f: 'beast', c: '#3a4460', c2: '#8a96c0', stripe: 1 }, { spd: 98, hp: 1.7, atk: 1.3, r: 16, s: 1.3 }),
  sapo: M('Sapo Venenoso', 'hop', { f: 'frog', c: '#6fc04a', c2: '#f0e08a' }, { hp: 1.1, spd: 40, r: 15 }),
  vespa: M('Vespa do Brejo', 'shoot', { f: 'bat', c: '#d8a52a', wasp: 1 }, { hp: .55, spd: 80, r: 10, s: .8, fly: 1 }),
  orc: M('Orc Guerreiro', 'chase', hum({ skin: '#5f8a5a', cloth: '#8a3a22', tusk: 1, wpn: 'machado', pads: 1 }), { hp: 1.3, spd: 64, r: 15, s: 1.15 }),
  minotauro: M('Minotauro', 'charge', hum({ skin: '#8a5a3a', cloth: '#4a2a22', horns: 1, snout: 1, wpn: 'machado', fat: 1 }), { hp: 2.4, atk: 1.45, spd: 58, r: 19, s: 1.5 }),
  xama: M('Xamã Orc', 'cast', hum({ skin: '#7a9a6a', cloth: '#5a2a5a', tusk: 1, wpn: 'cajado', feather: 1 }), { hp: .9, spd: 46 }),
  escorpiao: M('Escorpião de Areia', 'chase', { f: 'scorp', c: '#c9803a' }, { hp: .8, spd: 92, r: 13 }),
  cavesp: M('Cavaleiro Espectral', 'chase', hum({ skin: '#a8c8f0', cloth: '#4a5a80', helm: 1, wpn: 'espada', shield: 1, ghost: 1 }), { hp: 1.8, spd: 56, r: 15, s: 1.15, armor: .25 }),
  fenix: M('Fênix Negra', 'dive', { f: 'bird', c: '#2a2438', c2: '#8a5aff' }, { hp: 1, atk: 1.2, spd: 100, r: 14, s: 1.1, fly: 1 }),
  caveira: M('Crânio Explosivo', 'bomb', { f: 'skull', c: '#e8e2d0', c2: '#6fd0ff' }, { hp: .55, atk: 1.9, spd: 108, r: 11, s: .9, fly: 1 }),
  cultista: M('Coveiro Maldito', 'cast', hum({ skin: '#9a9a8a', cloth: '#2f3a3a', hood: 1, wpn: 'pa' }), { hp: 1, spd: 46 }),
  dragaogelo: M('Dragão de Gelo', 'shoot', { f: 'dragon', c: '#9fd8f0', c2: '#e8fbff' }, { hp: 1.7, atk: 1.1, spd: 54, r: 18, s: 1.25, tri: 1 }),
  tita: M('Titã do Abismo', 'slam', { f: 'golem', c: '#4a7090', c2: '#bfeaff' }, { hp: 3, atk: 1.6, spd: 40, r: 22, s: 1.5, armor: .15 }),
  logelo: M('Lobo Glacial', 'charge', { f: 'beast', c: '#bfe0ee', c2: '#ffffff' }, { spd: 102, hp: 1 }),
  geladinho: M('Espírito da Nevasca', 'cast', { f: 'ghost', c: '#d8f4ff', c2: '#6ab8e0' }, { hp: .8, spd: 60, fly: 1 }),
  anjo: M('Anjo Caído', 'shoot', hum({ skin: '#e8d8c8', cloth: '#5a4a6a', wings: '#3a3048', wpn: 'lanca', halo: '#ff8a4a' }), { hp: 1.2, spd: 66, r: 14, s: 1.1, fly: 1, tri: 1 }),
  deuscor: M('Deus Corrompido', 'slam', hum({ skin: '#c8a05a', cloth: '#6a1f2a', crown: 1, wpn: 'cetro', fat: 1, halo: '#ff4a3d' }), { hp: 2.8, atk: 1.6, spd: 44, r: 21, s: 1.5 }),
  querubim: M('Querubim Cego', 'bomb', { f: 'skull', c: '#f5e2c8', c2: '#ffb84a', winged: 1 }, { hp: .6, atk: 1.9, spd: 112, r: 11, fly: 1 }),
  paladino: M('Paladino Sem Fé', 'chase', hum({ skin: '#d8b89a', cloth: '#8a7a5a', helm: 1, wpn: 'espada', shield: 1 }), { hp: 1.8, spd: 62, r: 15, s: 1.15, armor: .25 }),
  serafim: M('Serafim Decaído', 'dive', hum({ skin: '#5a4a4a', cloth: '#2a1a1c', wings: '#ff6a3a', wpn: 'espada', halo: '#ff3a2a' }), { hp: 1.4, atk: 1.25, spd: 104, r: 14, s: 1.1, fly: 1 }),
  avatar: M('Avatar do Apocalipse', 'slam', hum({ skin: '#3a2a2a', cloth: '#a82a1a', horns: 1, wpn: 'machado', fat: 1, lava: 1 }), { hp: 3, atk: 1.7, spd: 48, r: 22, s: 1.6 }),
  cinzento: M('Cinzento', 'chase', hum({ skin: '#9a9290', cloth: '#5a5250', bald: 1, claws: 1 }), { hp: .6, atk: .85, spd: 112, r: 11, s: .95 }),
  brasa: M('Olho de Brasa', 'shoot', { f: 'skull', c: '#4a3a3a', c2: '#ff5a2a', eyeball: 1 }, { hp: .9, spd: 60, r: 13, fly: 1, tri: 1 }),
  estatua: M('Estátua Viva', 'slam', { f: 'golem', c: '#d8cfae', c2: '#ffd35a' }, { hp: 3, atk: 1.6, spd: 42, r: 21, s: 1.45, armor: .2 }),
  semente: M('Semente Divina', 'hop', { f: 'frog', c: '#c9a0d8', c2: '#ffe27a', flower: 1 }, { hp: 1.2, spd: 46, r: 15 }),
  jardineiro: M('Jardineiro Oco', 'cast', hum({ skin: '#a8b87a', cloth: '#6a7a3a', hood: 1, wpn: 'foice' }), { hp: 1.2, spd: 52 }),
  vaga: M('Louva-deus Dourado', 'charge', { f: 'scorp', c: '#e0b83a', mantis: 1 }, { hp: 1.4, atk: 1.3, spd: 104, r: 15, s: 1.15 }),
  eco1: M('Eco de Caçador', 'charge', hum({ skin: '#1a1d21', cloth: '#1a1d21', hood: 1, wpn: 'espada', void: 1 }), { hp: 1.3, spd: 104, r: 13 }),
  eco2: M('Eco de Arqueiro', 'shoot', hum({ skin: '#1a1d21', cloth: '#1a1d21', hood: 1, wpn: 'arco', void: 1 }), { hp: 1, spd: 70, r: 13, tri: 1 }),
  eco3: M('Eco de Gigante', 'slam', { f: 'golem', c: '#22262b', c2: '#ff4a3d', void: 1 }, { hp: 3.2, atk: 1.7, spd: 46, r: 22, s: 1.5 }),
  eco4: M('Eco de Bruxo', 'cast', hum({ skin: '#1a1d21', cloth: '#1a1d21', hood: 1, wpn: 'cajado', void: 1 }), { hp: 1.1, spd: 56 }),
  cavsom: M('Cavaleiro Sombrio', 'chase', hum({ skin: '#6a6a80', cloth: '#2a2a40', helm: 1, wpn: 'espada', shield: 1 }), { hp: 1.6, spd: 62, r: 15, s: 1.15, armor: .2 }),
  arqsom: M('Arqueiro do Castelo', 'shoot', hum({ skin: '#8a8aa0', cloth: '#3a2a4a', hood: 1, wpn: 'arco' }), { hp: .8, spd: 60 }),
  gargula: M('Gárgula', 'dive', { f: 'bat', c: '#6a7080', horned: 1 }, { hp: 1.1, atk: 1.2, spd: 92, r: 13, s: 1.15, fly: 1 }),
  demonio: M('Demônio', 'chase', hum({ skin: '#c03a2a', cloth: '#3a1414', horns: 1, wpn: 'clava', tail: 1 }), { hp: 1.3, spd: 76, r: 14, s: 1.1 }),
  diabrete: M('Diabrete', 'bomb', { f: 'bat', c: '#e0502a', horned: 1 }, { hp: .5, atk: 1.8, spd: 114, r: 10, s: .85, fly: 1 }),
  brutamonte: M('Carrasco Infernal', 'slam', hum({ skin: '#8a2a22', cloth: '#1f1212', hood: 1, wpn: 'machado', fat: 1, lava: 1 }), { hp: 2.8, atk: 1.6, spd: 46, r: 21, s: 1.5 }),
  fantasma: M('Fantasma Etéreo', 'cast', { f: 'ghost', c: '#c8fff4', c2: '#4aa8b8' }, { hp: 1, spd: 66, fly: 1 }),
  eterno: M('Guarda Etéreo', 'charge', hum({ skin: '#b8f0e8', cloth: '#3a7a9a', helm: 1, wpn: 'lanca', ghost: 1 }), { hp: 1.7, atk: 1.2, spd: 86, r: 15, s: 1.15 }),
  prisma: M('Prisma Vigia', 'shoot', { f: 'golem', c: '#8ad8e8', c2: '#ffffff', crystal: 1 }, { hp: 1.6, spd: 40, r: 17, s: 1.1, tri: 1 }),
  espinheiro: M('Cavaleiro de Espinhos', 'chase', hum({ skin: '#6a7a4a', cloth: '#8a2a44', helm: 1, wpn: 'espada', shield: 1 }), { hp: 1.8, spd: 68, r: 15, s: 1.15, armor: .2 }),
  mariposa: M('Mariposa Pálida', 'dive', { f: 'bird', c: '#e8d0dc', c2: '#ff8ab0' }, { hp: 1, atk: 1.2, spd: 106, r: 13, s: 1.05, fly: 1 }),
  dama: M('Dama das Pétalas', 'cast', { f: 'ghost', c: '#ffc8d8', c2: '#c0304a', hair: 1 }, { hp: 1.2, spd: 62, fly: 1 }),
  topiaria: M('Topiaria Viva', 'slam', { f: 'golem', c: '#4a6a3a', c2: '#ff8ab0' }, { hp: 3, atk: 1.6, spd: 46, r: 21, s: 1.45, armor: .15 }),
  sentinela: M('Sentinela do Nada', 'chase', hum({ skin: '#1a1d21', cloth: '#2a2438', helm: 1, wpn: 'lanca', shield: 1, void: 1 }), { hp: 2, spd: 74, r: 15, s: 1.2, armor: .25 }),
  olhonada: M('Olho Vazio', 'shoot', { f: 'skull', c: '#1a1d21', c2: '#b58cff', eyeball: 1 }, { hp: 1.1, spd: 66, r: 13, fly: 1, tri: 1 }),
  dragnada: M('Cria do Nada', 'charge', { f: 'dragon', c: '#2a2438', c2: '#b58cff' }, { hp: 1.6, atk: 1.3, spd: 98, r: 16, s: 1.15 }),
  tecelao: M('Tecelão do Nada', 'cast', hum({ skin: '#1a1d21', cloth: '#3a2a5c', hood: 1, wpn: 'cajado', void: 1 }), { hp: 1.2, spd: 58 }),
  // ---- Outro Lado ----
  // Campo dos Caídos: caçadores que nunca voltaram, com as mesmas manhas que você
  perdido: M('Caçador Perdido', 'duel', { f: 'hunter', look: { hood: 1, cape: 1, capec: 1, skin: 1 }, ak: 'guardiao', wk: 'mestre', eye: '#ff6b5a' }, { hp: 1.2, atk: 1.05, spd: 92 }),
  arqueira: M('Arqueira da Incursão', 'shoot', { f: 'hunter', look: { hood: 2, hair: 5, hairc: 5, cape: 2, capec: 3, skin: 2 }, ak: 'couraca', bow: 1, eye: '#ff6b5a' }, { hp: .85, spd: 74, tri: 1 }),
  escudeiro: M('Escudeiro da Guilda', 'slam', { f: 'hunter', look: { hood: 5, cape: 3, capec: 0, skin: 1 }, ak: 'tita', wk: 'senhororc', shield: '#8a2430', eye: '#ff6b5a' }, { hp: 2.6, atk: 1.5, spd: 54, r: 18, s: 1.3, armor: .25 }),
  curandeira: M('Curandeira sem Grupo', 'cura', { f: 'hunter', look: { hood: 0, hair: 3, hairc: 4, cape: 3, capec: 6, skin: 0 }, ak: 'vale', staff: '#9affc8', eye: '#ff6b5a' }, { hp: .8, spd: 66 }),
  // Mercado dos Ossos
  mascate: M('Mascate Mascarado', 'cast', { f: 'mask', c: '#6a3a6e', c2: '#ffcf5a', skin: '#efe4cc', pack: 1 }, { hp: 1.1, spd: 58, r: 14, s: 1.1 }),
  bau: M('Baú Faminto', 'mimic', { f: 'chest', c: '#8a5230', c2: '#ffc24d' }, { hp: 1.7, atk: 1.35, spd: 56, r: 16, s: 1.15 }),
  lampiao: M('Lampião Vivo', 'bomb', { f: 'lamp', c: '#4a3a5a', c2: '#ffb347' }, { hp: .6, atk: 1.9, spd: 110, r: 11, fly: 1 }),
  carregador: M('Carregador de Ossos', 'slam', { f: 'porter', c: '#7a6a86', c2: '#efe4cc', cloth: '#4a2f3a' }, { hp: 3, atk: 1.6, spd: 48, r: 21, s: 1.45 }),
  // Mar de Vidro
  estilhaco: M('Lobo de Vidro', 'charge', { f: 'glass', c: '#9fe8f2', c2: '#ffffff' }, { hp: 1.3, atk: 1.2, spd: 106, r: 15, s: 1.15 }),
  medusa: M('Medusa de Luz', 'shoot', { f: 'jelly', c: '#8fdcff', c2: '#ffb8f0' }, { hp: 1, spd: 56, r: 14, s: 1.1, fly: 1, tri: 1 }),
  copia: M('Seu Reflexo', 'duel', { f: 'self', tint: '#9ff5ff' }, { hp: 1.3, atk: 1.1, spd: 100 }),
  caranguejo: M('Caranguejo de Cristal', 'slam', { f: 'crab', c: '#5fb8cc', c2: '#e8feff' }, { hp: 2.9, atk: 1.6, spd: 50, r: 20, s: 1.4, armor: .25 }),
  // Cidade Invertida
  compasso: M('Guarda de Compasso', 'chase', { f: 'compass', c: '#ffe08a', c2: '#3a4478' }, { hp: 1.6, atk: 1.15, spd: 80, r: 15, s: 1.2 }),
  engrenagem: M('Engrenagem Solta', 'charge', { f: 'cog', c: '#c9a04a', c2: '#5a648f' }, { hp: 1.3, atk: 1.3, spd: 98, r: 15, s: 1.1 }),
  janela: M('Janela que Olha', 'shoot', { f: 'window', c: '#5a648f', c2: '#ffe08a' }, { hp: 1.1, spd: 60, r: 14, s: 1.15, fly: 1, tri: 1 }),
  torrinha: M('Casa Andante', 'slam', { f: 'house', c: '#7f8cc0', c2: '#ffe08a' }, { hp: 3.1, atk: 1.65, spd: 46, r: 21, s: 1.45, armor: .15 }),
  // Trono Vazio
  orfa: M('Sombra Órfã', 'dive', { f: 'orphan', c: '#2a1018', c2: '#ff5a6a' }, { hp: 1, atk: 1.2, spd: 112, r: 12, fly: 1 }),
  cavtrono: M('Cavaleiro do Trono', 'duel', { f: 'knight', c: '#3a1a22', c2: '#ff2f4a' }, { hp: 1.8, atk: 1.15, spd: 88, r: 15, s: 1.2, armor: .2 }),
  carpideira: M('Carpideira', 'cura', { f: 'mourner', c: '#1c0d13', c2: '#ff8a98' }, { hp: 1, spd: 62, fly: 1 }),
  coroado: M('Rei Esquecido', 'slam', { f: 'oldking', c: '#5a3a40', c2: '#ffc24d' }, { hp: 3.2, atk: 1.7, spd: 48, r: 21, s: 1.5 }),
  // ---- Covas Abertas: o Campo dos Caídos depois da Queda ----
  desperto: M('Caído Desperto', 'duel', { f: 'risen', c: '#6a7466', c2: '#8af0b8' }, { hp: 1.3, atk: 1.1, spd: 96 }),
  maocova: M('Mão da Cova', 'hop', { f: 'gravehand', c: '#8a9080', c2: '#8af0b8' }, { hp: 1.5, atk: 1.2, spd: 54, r: 15, s: 1.15 }),
  viuva: M('Viúva das Velas', 'cura', { f: 'widow', c: '#2a2a30', c2: '#ffd08a' }, { hp: 1.1, spd: 64, s: 1.05 }),
  sepulcro: M('Túmulo Andante', 'slam', { f: 'tomb', c: '#7d8478', c2: '#8af0b8' }, { hp: 3.2, atk: 1.7, spd: 48, r: 21, s: 1.45, armor: .2 }),
  // ---- Mercado em Dívida ----
  cobrador1: M('Cobrador de Rua', 'chase', { f: 'debtor', c: '#4a2a5e', c2: '#ffd05a' }, { hp: 1.6, atk: 1.15, spd: 86, r: 15, s: 1.15 }),
  moedas1: M('Enxame de Moedas', 'bomb', { f: 'coins', c: '#ffc83d', c2: '#8a5a14' }, { hp: .7, atk: 1.9, spd: 116, r: 12, fly: 1 }),
  cofre1: M('Cofre com Fome', 'mimic', { f: 'safe', c: '#5a5a78', c2: '#ffd05a' }, { hp: 2, atk: 1.4, spd: 60, r: 17, s: 1.2, armor: .2 }),
  balanca: M('Balança Torta', 'shoot', { f: 'scales', c: '#d8a83a', c2: '#d9a0ff' }, { hp: 1.2, spd: 62, r: 15, s: 1.2, fly: 1, tri: 1 }),
  // ---- Mar Estilhaçado ----
  tubarao: M('Tubarão de Caco', 'charge', { f: 'shark', c: '#6fc8e0', c2: '#ffffff' }, { hp: 1.5, atk: 1.3, spd: 112, r: 16, s: 1.2 }),
  naufrago: M('Náufrago', 'chase', { f: 'castaway', c: '#3a6a7a', c2: '#8ff0ff' }, { hp: 1.6, atk: 1.15, spd: 78, r: 14, s: 1.1 }),
  sereia: M('Sereia Rachada', 'cast', { f: 'siren', c: '#8fe0e8', c2: '#ff9ad8' }, { hp: 1.2, spd: 62, r: 14, s: 1.1, fly: 1 }),
  ancora: M('Âncora Viva', 'slam', { f: 'anchor', c: '#5a6a78', c2: '#6fdcff' }, { hp: 3.2, atk: 1.7, spd: 48, r: 21, s: 1.4, armor: .25 }),
  // ---- Cidade Fora da Hora ----
  ponteiro: M('Ponteiro Perdido', 'dive', { f: 'clockhand', c: '#ffe08a', c2: '#3a2a5a' }, { hp: 1.1, atk: 1.25, spd: 118, r: 12, s: 1.05, fly: 1 }),
  cuco: M('Cuco Raivoso', 'shoot', { f: 'cuckoo', c: '#7a5232', c2: '#ffd24a' }, { hp: 1.3, spd: 64, r: 14, s: 1.15, tri: 1 }),
  atrasado: M('O Atrasado', 'duel', { f: 'late', c: '#2c3260', c2: '#ffe08a' }, { hp: 1.7, atk: 1.15, spd: 98, r: 14, s: 1.15 }),
  sinovivo: M('Sino Caminhante', 'slam', { f: 'bell', c: '#c08a34', c2: '#ffe9a8' }, { hp: 3.2, atk: 1.7, spd: 48, r: 21, s: 1.4, armor: .2 }),
  // ---- Trono em Cinzas ----
  cinzaviva: M('Cinza Viva', 'chase', { f: 'ashling', c: '#3a2e30', c2: '#ff7a3a' }, { hp: 1, atk: 1.05, spd: 116, r: 12 }),
  carbon: M('Guarda Carbonizado', 'duel', { f: 'charred', c: '#2a1f22', c2: '#ff6a2a' }, { hp: 2, atk: 1.2, spd: 90, r: 15, s: 1.2, armor: .2 }),
  coroafome: M('Coroa Faminta', 'shoot', { f: 'crownmaw', c: '#e0a83a', c2: '#ff4a2a' }, { hp: 1.3, spd: 68, r: 14, s: 1.15, fly: 1, tri: 1 }),
  carvao: M('Colosso de Carvão', 'slam', { f: 'golem', c: '#241c1e', c2: '#ff6a2a' }, { hp: 3.4, atk: 1.75, spd: 48, r: 22, s: 1.55 }),
  // ---- Raiz do Mundo ----
  broto: M('Broto Faminto', 'chase', { f: 'sprout', c: '#5a9a4a', c2: '#ff8ab0' }, { hp: 1.2, atk: 1.1, spd: 104, r: 13, s: 1.05 }),
  cervinho: M('Cervo de Casca', 'charge', { f: 'stag', c: '#7a6240', c2: '#8dffb0' }, { hp: 1.7, atk: 1.3, spd: 108, r: 16, s: 1.2 }),
  fungo: M('Fungo Cantor', 'cura', { f: 'shroom', c: '#c87a5a', c2: '#d8ffb0' }, { hp: 1.4, spd: 56, r: 15, s: 1.15 }),
  tronco: M('Tronco Antigo', 'slam', { f: 'stump', c: '#6a5236', c2: '#8dffb0' }, { hp: 3.5, atk: 1.75, spd: 46, r: 22, s: 1.5, armor: .2 }),
  // ---- Céu por Nascer ----
  cometa: M('Filhote de Cometa', 'dive', { f: 'comet', c: '#9fd0ff', c2: '#ffffff' }, { hp: 1.2, atk: 1.25, spd: 122, r: 12, fly: 1 }),
  astral: M('Signo Caçador', 'duel', { f: 'signo', c: '#1a1e58', c2: '#c8d0ff' }, { hp: 1.8, atk: 1.2, spd: 102, r: 14, s: 1.15 }),
  nuvem: M('Nuvem Sem Céu', 'shoot', { f: 'cloud', c: '#8a86d8', c2: '#ffe9a8' }, { hp: 1.4, spd: 60, r: 16, s: 1.15, fly: 1, tri: 1 }),
  planeta: M('Planeta Órfão', 'slam', { f: 'planet', c: '#d08a6a', c2: '#a9b4ff' }, { hp: 3.5, atk: 1.8, spd: 50, r: 22, s: 1.45, fly: 1, armor: .15 }),
  // ---- Primeira Porta ----
  chaveiro: M('Chaveiro', 'chase', { f: 'keys', c: '#e0b04a', c2: '#6a4ad0' }, { hp: 1.7, atk: 1.2, spd: 92, r: 14, s: 1.15 }),
  fechadura: M('Fechadura que Espia', 'shoot', { f: 'lock', c: '#8a7ac8', c2: '#ffe9a8' }, { hp: 1.5, spd: 66, r: 15, s: 1.15, fly: 1, tri: 1 }),
  esboco: M('Esboço', 'duel', { f: 'sketch', c: '#4a4066', c2: '#6a4ad0' }, { hp: 1.8, atk: 1.2, spd: 106, r: 13, s: 1.1 }),
  portanda: M('Porta que Anda', 'slam', { f: 'walkdoor', c: '#a8906a', c2: '#6a4ad0' }, { hp: 3.6, atk: 1.8, spd: 50, r: 22, s: 1.45, armor: .25 }),
  // ---- Cidade Sem Portais ----
  mao: { n: 'Mão do Colosso', ai: 'still', spr: { f: 'fist', c: '#8a86b8', c2: '#ffd24a' }, hp: 5, atk: 0, spd: 0, r: 34, s: 2 },
  fila: M('O da Fila', 'chase', { f: 'queuer', c: '#3a4668', c2: '#6ff0ff' }, { hp: 1.5, atk: 1.15, spd: 96, r: 13, s: 1.1 }),
  carteiro: M('Carteiro Cinza', 'shoot', { f: 'mailman', c: '#5a6484', c2: '#fff2d8' }, { hp: 1.3, spd: 70, r: 14, s: 1.1, tri: 1 }),
  caobusca: M('Cão de Busca', 'charge', { f: 'hound', c: '#2c3450', c2: '#6ff0ff' }, { hp: 1.7, atk: 1.3, spd: 116, r: 16, s: 1.2 }),
  semaforo: M('Semáforo Andante', 'slam', { f: 'trafficlight', c: '#2a3040', c2: '#ff5a4a' }, { hp: 3.6, atk: 1.8, spd: 50, r: 21, s: 1.45, armor: .2 }),
  // ---- Estrada que Anda ----
  caroneiro: M('Caroneiro', 'duel', { f: 'hiker', c: '#8a5a34', c2: '#ffb04a' }, { hp: 1.9, atk: 1.2, spd: 106, r: 14, s: 1.12 }),
  pneu: M('Pneu Vivo', 'charge', { f: 'tire', c: '#26242a', c2: '#ff8a3a' }, { hp: 1.6, atk: 1.3, spd: 118, r: 15, s: 1.15 }),
  placaviva: M('Placa que Mente', 'shoot', { f: 'roadsign', c: '#ffc23a', c2: '#2a2320' }, { hp: 1.5, spd: 66, r: 14, s: 1.15, tri: 1 }),
  pedagio: M('Pedágio Vivo', 'slam', { f: 'tollbooth', c: '#a83a2a', c2: '#ffe0a0' }, { hp: 3.7, atk: 1.8, spd: 50, r: 22, s: 1.45, armor: .2 }),
  // ---- Arquivo dos Ranks ----
  traca: M('Traça de Papel', 'dive', { f: 'moth', c: '#e8d8b8', c2: '#a83a44' }, { hp: 1.2, atk: 1.25, spd: 124, r: 12, s: 1.05, fly: 1 }),
  ficha: M('Ficha Viva', 'chase', { f: 'card', c: '#f4e8cc', c2: '#c0303a' }, { hp: 1.7, atk: 1.2, spd: 98, r: 14, s: 1.15 }),
  escriba: M('Escrivão', 'cast', { f: 'scribe', c: '#4a2a34', c2: '#ffe6b0' }, { hp: 1.5, spd: 62, r: 14, s: 1.15 }),
  carimbo: M('Carimbo Ambulante', 'slam', { f: 'stamp', c: '#8a5a34', c2: '#d8303a' }, { hp: 3.7, atk: 1.85, spd: 52, r: 22, s: 1.45, armor: .15 }),
  // ---- Coliseu dos Ω ----
  gladiador: M('Gladiador Emprestado', 'duel', { f: 'glad', c: '#b8803a', c2: '#ff5a72' }, { hp: 2.1, atk: 1.25, spd: 104, r: 15, s: 1.2, armor: .15 }),
  leao: M('Leão de Bronze', 'charge', { f: 'lion', c: '#c8903a', c2: '#ffe28a' }, { hp: 1.9, atk: 1.35, spd: 114, r: 17, s: 1.25 }),
  apostador: M('Apostador', 'cura', { f: 'gambler', c: '#5a2040', c2: '#ffd24a' }, { hp: 1.5, spd: 66, r: 14, s: 1.1 }),
  elefante: M('Elefante de Guerra', 'slam', { f: 'elephant', c: '#7a7484', c2: '#ffd24a' }, { hp: 3.9, atk: 1.85, spd: 54, r: 23, s: 1.55, armor: .2 }),
  // ---- Trono dos Juízes ----
  numeral: M('Número Solto', 'dive', { f: 'numeral', c: '#ffd24a', c2: '#2a2350' }, { hp: 1.3, atk: 1.3, spd: 126, r: 12, s: 1.1, fly: 1 }),
  togado: M('Togado sem Rosto', 'cast', { f: 'judge', c: '#2a2650', c2: '#fff0c0' }, { hp: 1.7, spd: 66, r: 15, s: 1.2 }),
  guardajuiz: M('Guarda do Placar', 'duel', { f: 'scoreguard', c: '#d8d4f0', c2: '#ffd24a' }, { hp: 2.2, atk: 1.25, spd: 108, r: 15, s: 1.2, armor: .2 }),
  pedestal: M('Pedestal Vazio', 'slam', { f: 'plinth', c: '#a8a4c8', c2: '#ffd24a' }, { hp: 4, atk: 1.9, spd: 54, r: 22, s: 1.5, armor: .25 })
};
export const PORTAL_MOBS = [
  ['goblin', 'goblinarq', 'morcego', 'goblinsup'], ['lobo', 'sapo', 'vespa', 'tigre'], ['orc', 'escorpiao', 'xama', 'minotauro'],
  ['cavesp', 'caveira', 'cultista', 'fenix'], ['logelo', 'geladinho', 'dragaogelo', 'tita'], ['paladino', 'querubim', 'anjo', 'deuscor'],
  ['cinzento', 'brasa', 'serafim', 'avatar'], ['vaga', 'jardineiro', 'semente', 'estatua'], ['eco1', 'eco2', 'eco4', 'eco3'],
  ['perdido', 'arqueira', 'curandeira', 'escudeiro'], ['mascate', 'lampiao', 'bau', 'carregador'], ['estilhaco', 'medusa', 'copia', 'caranguejo'],
  ['compasso', 'engrenagem', 'janela', 'torrinha'], ['orfa', 'cavtrono', 'carpideira', 'coroado'],
  ['desperto', 'maocova', 'viuva', 'sepulcro'], ['cobrador1', 'moedas1', 'cofre1', 'balanca'], ['tubarao', 'sereia', 'naufrago', 'ancora'], ['atrasado', 'ponteiro', 'cuco', 'sinovivo'], ['cinzaviva', 'carbon', 'coroafome', 'carvao'],
  ['broto', 'cervinho', 'fungo', 'tronco'], ['astral', 'cometa', 'nuvem', 'planeta'], ['chaveiro', 'esboco', 'fechadura', 'portanda'],
  ['fila', 'caobusca', 'carteiro', 'semaforo'], ['caroneiro', 'pneu', 'placaviva', 'pedagio'], ['ficha', 'traca', 'escriba', 'carimbo'], ['gladiador', 'leao', 'apostador', 'elefante'], ['guardajuiz', 'numeral', 'togado', 'pedestal']
];

// ---------- Bosses ----------
// p1/p2/p3: padrões [nome, args] de cada fase (com p3 são três). say: o que ele diz ao mudar de fase. aura: bônus passivo quando a sombra está na equipe.
const Z = (n, t, spr, o) => ({ n, t, spr, hp: 1, r: 30, s: 2.5, spd: 58, role: 'melee', ...o });
export const BOSSES = {
  rainha: Z('Rainha dos Goblins', 0, hum({ skin: '#8fbf4a', cloth: '#a8324a', ears: 1, crown: 1, wpn: 'cetro', dress: 1, fat: 1 }), {
    ttl: 'Ela conta os ossos à noite', role: 'ranged', aura: ['cash', 8], p1: [['fan', 5], ['summon', 'goblin', 3], ['slam']], p2: [['ring', 14], ['fan', 5, 2], ['leap']] }),
  goarcano: Z('Goblin Arcano', 0, hum({ skin: '#7ab05a', cloth: '#2f4f9a', ears: 1, hood: 1, wpn: 'cajado' }), {
    ttl: 'Roubou um livro que não sabia ler', hp: .9, role: 'ranged', aura: ['cdr', 4], p1: [['homing', 3], ['fan', 3, 2], ['blink']], p2: [['spiral', 22], ['rain', 6]] }),
  golem: Z('Golem de Pedra', 0, { f: 'golem', c: '#9a968a', c2: '#9ade5a' }, {
    ttl: 'A caverna aprendeu a andar', hp: 1.15, r: 34, s: 2.4, spd: 44, role: 'tank', aura: ['def', 6], p1: [['slam'], ['rain', 5], ['dash', 1]], p2: [['gap', 1], ['leap'], ['slam']] }),
  cobra: Z('Cobra do Pântano', 1, { f: 'serp', c: '#5a9a4a', c2: '#d8e08a', hood: 1 }, {
    ttl: 'O lodo é só a pele que ela trocou', role: 'ranged', aura: ['aspd', 4], p1: [['fan', 7], ['pools', 4], ['dash', 2]], p2: [['spiral', 28], ['ring', 14, 2]] }),
  jacare: Z('Jacaré Oceânico', 1, { f: 'beast', c: '#4a7a6a', c2: '#c0d8a8', croc: 1 }, {
    ttl: 'Longe demais do mar para voltar', hp: 1.15, r: 34, s: 2.6, role: 'tank', aura: ['hp', 6], p1: [['dash', 3], ['slam'], ['leap']], p2: [['rain', 7], ['dash', 4]] }),
  senhororc: Z('Senhor dos Orcs', 2, hum({ skin: '#5f8a5a', cloth: '#a8321e', tusk: 1, crown: 1, wpn: 'machado', pads: 1, fat: 1, cape: '#6a1f16' }), {
    ttl: 'Dois clãs, um machado', hp: 1.15, r: 34, role: 'melee', aura: ['atk', 5], p1: [['slam'], ['dash', 2], ['summon', 'orc', 2]], p2: [['gap', 1], ['leap', 2], ['rain', 6]] }),
  banshee: Z('Banshee do Vale', 2, { f: 'ghost', c: '#d6fff0', c2: '#4a8f86', hair: 1 }, {
    ttl: 'O grito chega antes dela', hp: .92, role: 'ranged', aura: ['crit', 4], p1: [['ring', 14, 2], ['homing', 4], ['blink']], p2: [['gap', 2], ['spiral', 30]] }),
  reiesp: Z('Rei Espectral', 3, hum({ skin: '#cfe0ff', cloth: '#33407a', crown: 1, skullface: 1, wpn: 'espada', cape: '#5a70c0', ghost: 1 }), {
    ttl: 'Reina sobre quem não sai mais', role: 'melee', aura: ['shadow', 8], p1: [['fan', 5, 2], ['summon', 'caveira', 4], ['cross', 3]], p2: [['blink', 3], ['spiral', 30], ['ring', 18]] }),
  hidraf: Z('Hidra Flamejante', 3, { f: 'serp', c: '#a83a22', c2: '#ffb04a', heads: 3 }, {
    ttl: 'Três bocas, uma fome', hp: 1.15, r: 36, spd: 36, role: 'ranged', aura: ['atk', 6], p1: [['fan', 5, 3], ['pools', 5], ['laser', 1]], p2: [['rain', 9], ['spiral', 34]] }),
  leviataz: Z('Leviatã das Profundezas', 4, { f: 'serp', c: '#2f6a9a', c2: '#a8f0ff', fins: 1 }, {
    ttl: 'O gelo é o teto da casa dele', hp: 1.2, r: 36, spd: 46, role: 'tank', aura: ['hp', 9], p1: [['gap', 2], ['cross', 4], ['dash', 2]], p2: [['laser', 2], ['rain', 9], ['ring', 20, 2]] }),
  furia: Z('Fúria Celestial', 4, hum({ skin: '#f0e8d8', cloth: '#3a5ab0', wings: '#dfe8ff', wpn: 'lanca', halo: '#ffe27a', helm: 1 }), {
    ttl: 'Trovão com nome próprio', role: 'melee', spd: 74, aura: ['spd', 4], p1: [['leap', 2], ['rain', 7], ['ring', 16]], p2: [['dash', 4], ['spiral', 34], ['cross', 4]] }),
  arcanjoz: Z('Arcanjo das Trevas', 5, hum({ skin: '#d8c8d8', cloth: '#2a1f3a', wings: '#1f1a2a', wpn: 'espada', halo: '#ff4a3d', cape: '#4a1f3a' }), {
    ttl: 'Caiu de pé', hp: 1.1, spd: 76, role: 'melee', aura: ['critd', 18], p1: [['blink', 2], ['fan', 7, 2], ['laser', 2]], p2: [['rain', 10], ['cross', 5], ['dash', 4]] }),
  caosz: Z('Senhor do Caos Eterno', 5, hum({ skin: '#7a2a4a', cloth: '#1f0f1a', horns: 1, wpn: 'foice', fat: 1, lava: 1, cape: '#ff4a6b' }), {
    ttl: 'Nenhuma regra dura perto dele', hp: 1.15, r: 34, role: 'ranged', aura: ['cdr', 7], p1: [['pull'], ['spiral', 30], ['homing', 5]], p2: [['laser', 3], ['summon', 'querubim', 5], ['gap', 2]] }),
  imperador: Z('Imperador das Cinzas', 6, hum({ skin: '#5a5250', cloth: '#8a2a1a', crown: 1, wpn: 'marreta', pads: 1, fat: 1, cape: '#3a1612', lava: 1 }), {
    ttl: 'O império queimou, ele ficou', hp: 1.25, r: 36, s: 2.7, role: 'tank', aura: ['def', 12], p1: [['slam'], ['cross', 5], ['dash', 3]], p2: [['rain', 12], ['laser', 2], ['gap', 2]] }),
  arauto: Z('Arauto do Fim', 6, { f: 'ghost', c: '#ffd0c0', c2: '#c0303a', winged: 1, trumpet: 1 }, {
    ttl: 'Só anuncia uma coisa', role: 'ranged', aura: ['exp', 10], p1: [['gap', 3], ['homing', 6], ['ring', 20, 2]], p2: [['spiral', 40], ['pull'], ['fan', 9, 3]] }),
  semnome: Z('Deus Sem Nome', 7, hum({ skin: '#e8dcb8', cloth: '#b08a3a', halo: '#ffd35a', wings: '#fff3c4', wpn: 'cetro', arms: 1, skullface: 1 }), {
    ttl: 'Ninguém lembra a quem rezava', hp: 1.1, r: 34, s: 2.7, role: 'ranged', aura: ['atk', 10], p1: [['laser', 4], ['cross', 5], ['fan', 9, 2]], p2: [['spiral', 44], ['rain', 12], ['blink', 3]] }),
  raizes: Z('Mãe das Raízes', 7, { f: 'serp', c: '#6a8a3a', c2: '#ff9ac0', heads: 3, flower: 1 }, {
    ttl: 'Todo túmulo é um canteiro', hp: 1.3, r: 38, spd: 32, role: 'tank', aura: ['hp', 14], p1: [['pools', 7], ['summon', 'semente', 3], ['rain', 9]], p2: [['gap', 3], ['spiral', 40], ['homing', 7]] }),
  primeiro: Z('O Primeiro Caçador', 8, { f: 'hero', void: 1 }, {
    ttl: 'Ele também começou no rank E', hp: 1.3, r: 24, s: 2.2, spd: 92, role: 'melee', aura: ['shadow', 20], p1: [['blink', 3], ['dash', 5], ['fan', 9, 2]], p2: [['summon', 'eco1', 3], ['laser', 4], ['spiral', 46], ['cross', 6]] }),
  reisapo: Z('Rei do Lodo', 1, { f: 'frog', c: '#5f9a4a', c2: '#ffd35a', crown: 1 }, {
    ttl: 'Engoliu a coroa e o antigo dono', hp: 1.1, r: 34, s: 2.6, role: 'tank', aura: ['cash', 10], p1: [['leap', 2], ['pools', 4], ['summon', 'sapo', 2]], p2: [['leap', 3], ['ring', 14], ['cage', 8]] }),
  rainhaesc: Z('Rainha das Dunas', 2, { f: 'scorp', c: '#d8903a', c2: '#ffe0a0', crown: 1 }, {
    ttl: 'A areia inteira é o ferrão dela', hp: 1.05, r: 34, s: 2.6, spd: 70, role: 'melee', aura: ['aspd', 5], p1: [['dash', 3], ['fan', 5, 2], ['grid', 1]], p2: [['cage', 9], ['dash', 4], ['pools', 5]] }),
  corvoz: Z('Corvo dos Enterros', 3, { f: 'bird', c: '#1f2230', c2: '#8fb8ff' }, {
    ttl: 'Chega antes da má notícia', r: 32, s: 2.5, spd: 80, role: 'melee', aura: ['crit', 5], p1: [['dash', 3], ['fan', 7, 2], ['rain', 6]], p2: [['grid', 2], ['homing', 6], ['dash', 4]] }),
  dragaogel: Z('Dragão da Geleira', 4, { f: 'dragon', c: '#8fcfe8', c2: '#ffffff' }, {
    ttl: 'O inverno tem dentes', hp: 1.2, r: 38, s: 2.6, spd: 50, role: 'ranged', aura: ['critd', 14], p1: [['fan', 9, 2], ['grid', 1], ['slam']], p2: [['laser', 2], ['cage', 10], ['ring', 20, 2]] }),
  olhoz: Z('Olho Que Julga', 5, { f: 'skull', c: '#e8dcc8', c2: '#ff4a3d', eyeball: 1, winged: 1 }, {
    ttl: 'Já decidiu, mas gosta de assistir', r: 34, s: 2.6, spd: 52, role: 'ranged', aura: ['exp', 8], p1: [['laser', 2], ['homing', 5], ['burst', 3]], p2: [['laser', 4], ['grid', 2], ['burst', 4]] }),
  fenixz: Z('Fênix do Fim', 6, { f: 'bird', c: '#7a1f14', c2: '#ffb04a' }, {
    ttl: 'Renasce só para acabar de novo', hp: 1.15, r: 36, s: 2.7, spd: 84, role: 'melee', aura: ['atk', 9], p1: [['dash', 4], ['pools', 6], ['burst', 3]], p2: [['cage', 11], ['rain', 12], ['spiral', 38]] }),
  dragaonada: Z('Dragão do Nada', 8, { f: 'dragon', c: '#1d1a2a', c2: '#b58cff' }, {
    ttl: 'Comeu as estrelas e ainda tem fome', hp: 1.35, r: 40, s: 2.8, spd: 58, role: 'tank', aura: ['hp', 16], p1: [['burst', 4], ['fan', 11, 2], ['grid', 2]], p2: [['laser', 4], ['cage', 12], ['gap', 3], ['leap', 3]] }),
  monarcac: Z('Monarca Caído', 8, hum({ skin: '#2a2438', cloth: '#1a1030', crown: 1, wings: '#2a1a4a', wpn: 'foice', cape: '#4a2a8a', halo: '#b58cff', void: 1 }), {
    ttl: 'O exército dele não acordou', hp: 1.2, r: 30, s: 2.6, spd: 86, role: 'melee', aura: ['shadow', 18], p1: [['blink', 3], ['summon', 'eco3', 2], ['cross', 5]], p2: [['cage', 12], ['spiral', 44], ['dash', 5], ['burst', 4]] }),
  rainharosa: Z('Rainha das Rosas Mortas', 8.2, hum({ skin: '#e8c8c8', cloth: '#8a1f3a', crown: 1, dress: 1, wpn: 'foice', hair: '#2a1018', cape: '#3a0f1c' }), {
    ttl: 'Rega o jardim com quem entra', hp: 1.25, r: 32, s: 2.7, spd: 70, role: 'ranged', aura: ['ls', 1], p1: [['cage', 9], ['fan', 9, 2], ['pools', 6]], p2: [['grid', 3], ['summon', 'dama', 3], ['spiral', 42], ['burst', 4]] }),
  arquiteto: Z('O Arquiteto', 9.2, hum({ skin: '#f3ecdb', cloth: '#1a1d21', halo: '#ffffff', arms: 1, wings: '#2a2e36', wpn: 'cetro', skullface: 1 }), {
    ttl: 'Desenhou os portais. Você foi o erro', hp: 1.35, r: 34, s: 2.8, spd: 70, role: 'ranged', aura: ['atk', 14], p1: [['grid', 3], ['laser', 3], ['burst', 4]], p2: [['cage', 14], ['laser', 5], ['gap', 3], ['blink', 4], ['spiral', 48]] }),
  reisombrio: Z('Rei Sombrio', 2.4, hum({ skin: '#5a5a70', cloth: '#1f1f33', crown: 1, helm: 1, wpn: 'espada', cape: '#5a1a2a', pads: 1 }), {
    ttl: 'O trono está frio há séculos', hp: 1.15, role: 'melee', aura: ['def', 8], p1: [['slam'], ['fan', 5, 2], ['summon', 'cavsom', 2]], p2: [['cross', 4], ['dash', 3], ['gap', 1]] }),
  senhorinf: Z('Senhor Infernal', 5, hum({ skin: '#c03a2a', cloth: '#2a0f0f', horns: 1, wings: '#4a1212', wpn: 'lanca', fat: 1, lava: 1, tail: 1 }), {
    ttl: 'Cobra aluguel de quem visita', hp: 1.2, r: 36, s: 2.7, role: 'ranged', aura: ['atk', 8], p1: [['pools', 6], ['fan', 7, 2], ['leap', 2]], p2: [['laser', 3], ['rain', 11], ['spiral', 34]] }),
  monarca: Z('Guardião do Éter', 7.5, { f: 'golem', c: '#7ad0e0', c2: '#ffffff', crystal: 1, crown: 1 }, {
    ttl: 'Feito da luz que sobrou', hp: 1.25, r: 36, s: 2.6, role: 'tank', aura: ['cdr', 10], p1: [['laser', 3], ['gap', 2], ['homing', 6]], p2: [['cross', 6], ['spiral', 42], ['rain', 12]] }),
  examinador: Z('Examinador da Associação', 0, hum({ skin: '#c89a7a', cloth: '#2a4a5a', wpn: 'lanca', cape: '#ff5238', pads: 1, hair: '#e8e2d0' }), {
    ttl: 'Reprova mais do que aprova', r: 22, s: 1.9, spd: 84, p1: [['dash', 2], ['fan', 5], ['slam']], p2: [['leap', 2], ['ring', 14], ['cross', 3]] }),
  // ---- o dono da porta entre as vidas ----
  guardiao: Z('Guardião do Limiar', 9.3, { f: 'warden', c: '#2a2f5c', c2: '#c9b6ff' }, {
    ttl: 'Nenhuma alma passa duas vezes', hp: 2, r: 38, s: 3, spd: 66, role: 'melee', aura: ['atk', 24], own: 1,
    say: ['Eu lembro do seu rosto. Você já morreu aqui.', 'Metade de você é vida. A outra metade é minha.', 'Então entre. E tente não olhar para trás.'],
    p1: [['sweep', 2], ['gates', 5], ['slam'], ['fan', 9, 2]], p2: [['halves', 2], ['gates', 7], ['leap', 2], ['cage', 12]], p3: [['halves', 3], ['sweep', 3], ['laser', 4], ['gates', 9], ['spiral', 44]] }),
  // ---- Outro Lado ----
  colosso: Z('Colosso de Espadas', 9, { f: 'colossus', c: '#8f8a94', c2: '#ff6b5a' }, {
    ttl: 'Cada lâmina teve um dono', hp: 1.3, r: 40, s: 2.8, spd: 50, role: 'tank', aura: ['def', 18], p1: [['blades', 9], ['slam'], ['fan', 9, 2]], p2: [['blades', 14], ['grid', 2], ['leap', 2]] }),
  estandarteb: Z('Porta-Estandarte', 9, { f: 'bearer', c: '#8a2430', c2: '#ffd0a0' }, {
    ttl: 'Ainda espera a ordem de recuar', hp: 1.1, r: 32, s: 2.6, spd: 74, role: 'melee', aura: ['atk', 12], p1: [['dash', 3], ['summon', 'perdido', 2], ['volley', 6]], p2: [['volley', 9], ['cross', 5], ['summon', 'arqueira', 3]] }),
  capita: Z('Capitã da Última Incursão', 9.2, { f: 'captain', c: '#c23a44', c2: '#ffe0c0' }, {
    ttl: 'Prometeu que voltaria com todos', hp: 1.3, r: 28, s: 2.5, spd: 96, role: 'melee', aura: ['shadow', 26], say: ['', 'Eu disse para ninguém ficar para trás!'],
    p1: [['blink', 3], ['dash', 4], ['volley', 7]], p2: [['blades', 12], ['blink', 4], ['mirror', 4], ['summon', 'escudeiro', 2]] }),
  gulosa: Z('A Gulosa', 10, { f: 'chest', c: '#7a3a2a', c2: '#ffc24d', big: 1 }, {
    ttl: 'O baú que ninguém conseguiu encher', hp: 1.35, r: 40, s: 2.7, spd: 52, role: 'tank', aura: ['cash', 26], p1: [['leap', 2], ['pools', 6], ['fan', 9, 2]], p2: [['pull'], ['leap', 3], ['summon', 'bau', 2], ['burst', 4]] }),
  leiloeiro: Z('Leiloeiro Cego', 10, { f: 'auction', c: '#4a2f6a', c2: '#ffcf5a' }, {
    ttl: 'Dou-lhe uma. Dou-lhe duas', hp: 1.1, r: 32, s: 2.6, spd: 64, role: 'ranged', aura: ['critd', 26], p1: [['slam'], ['homing', 6], ['cage', 10]], p2: [['grid', 3], ['slam'], ['homing', 8], ['ring', 22, 2]] }),
  mercador: Z('Mercador de Almas', 10.2, { f: 'merchant', c: '#5a2f5e', c2: '#ffb347' }, {
    ttl: 'Compra barato. Vende você', hp: 1.3, r: 34, s: 2.8, spd: 68, role: 'ranged', aura: ['cash', 34], say: ['', 'Última oferta: a sua vida, inteira, sem troco.'],
    p1: [['burst', 3], ['pools', 6], ['homing', 6]], p2: [['spiral', 46], ['summon', 'lampiao', 4], ['cage', 12], ['halves', 1]] }),
  levvidro: Z('Leviatã de Vidro', 11, { f: 'glassserp', c: '#7fdce8', c2: '#ffffff' }, {
    ttl: 'Dá para ver quem ele engoliu', hp: 1.35, r: 40, s: 2.7, spd: 48, role: 'tank', aura: ['hp', 22], p1: [['gap', 3], ['dash', 3], ['rain', 10]], p2: [['laser', 4], ['gap', 4], ['burst', 4]] }),
  maemedusa: Z('Mãe das Medusas', 11, { f: 'jelly', c: '#6fc4f0', c2: '#ff9ae0', big: 1 }, {
    ttl: 'Acende o mar inteiro para dormir', hp: 1.15, r: 36, s: 2.6, spd: 50, role: 'ranged', aura: ['cdr', 12], p1: [['ring', 20, 2], ['homing', 7], ['pools', 6]], p2: [['spiral', 48], ['summon', 'medusa', 3], ['clock', 1]] }),
  rainhar: Z('Rainha do Reflexo', 11.2, { f: 'mirrorqueen', c: '#bff4fb', c2: '#2a7088' }, {
    ttl: 'Ela sorri antes de você', hp: 1.3, r: 30, s: 2.7, spd: 84, role: 'melee', aura: ['crit', 12], say: ['', 'Qual de nós duas você acertou?'],
    p1: [['mirror', 4], ['blink', 3], ['fan', 11, 2]], p2: [['mirror', 6], ['cross', 6], ['blink', 4], ['laser', 4]] }),
  relojoeira: Z('A Relojoeira', 12, { f: 'clockmaker', c: '#c9a04a', c2: '#fff2c8' }, {
    ttl: 'Sabe a hora de todo mundo', hp: 1.25, r: 36, s: 2.7, spd: 60, role: 'ranged', aura: ['cdr', 14], p1: [['clock', 1], ['homing', 7], ['ring', 20, 2]], p2: [['clock', 2], ['burst', 4], ['grid', 3]] }),
  torre: Z('Torre Sem Chão', 12, { f: 'house', c: '#6a78b8', c2: '#ffe08a', big: 1 }, {
    ttl: 'Desceu para procurar os moradores', hp: 1.4, r: 42, s: 2.8, spd: 46, role: 'tank', aura: ['def', 24], p1: [['slam'], ['rain', 11], ['leap', 2]], p2: [['grid', 3], ['leap', 3], ['blades', 14], ['laser', 3]] }),
  arqverd: Z('O Arquiteto Desperto', 12.2, { f: 'architect', c: '#f4ecd4', c2: '#ffe08a' }, {
    ttl: 'Agora ele não está desenhando', hp: 1.35, r: 34, s: 2.9, spd: 76, role: 'ranged', aura: ['atk', 20], say: ['', 'Eu apago uma linha. Você some.'],
    p1: [['grid', 3], ['gates', 7], ['laser', 4]], p2: [['halves', 2], ['gates', 9], ['cage', 14], ['clock', 1], ['burst', 5]] }),
  legiaoa: Z('A Legião Abandonada', 13, { f: 'legion', c: '#22101a', c2: '#ff5a6a' }, {
    ttl: 'Esperaram você voltar. Cansaram', hp: 1.35, r: 42, s: 2.8, spd: 56, role: 'tank', aura: ['shadow', 34], p1: [['summon', 'orfa', 4], ['homing', 8], ['slam']], p2: [['spiral', 50], ['summon', 'cavtrono', 2], ['pull'], ['gap', 4]] }),
  carrasco: Z('Carrasco do Trono', 13, { f: 'headsman', c: '#2a1218', c2: '#ff2f4a' }, {
    ttl: 'Só obedece a quem está sentado', hp: 1.2, r: 36, s: 2.8, spd: 76, role: 'melee', aura: ['critd', 34], p1: [['sweep', 2], ['dash', 4], ['cross', 5]], p2: [['sweep', 4], ['leap', 3], ['cage', 14], ['volley', 9]] }),
  voce: Z('Você', 13.4, { f: 'self', tint: '#ff2f4a', throne: 1 }, {
    ttl: 'A vida que ficou para trás', hp: 2.6, r: 26, s: 2.3, spd: 104, role: 'melee', aura: ['atk', 30], own: 1, say: ['Você demorou. Eu guardei o seu lugar.', 'Eu faço tudo o que você faz. Só que primeiro.', 'Me deixa ir para casa.'],
    p1: [['blink', 3], ['dash', 5], ['blades', 12]], p2: [['mirror', 5], ['blades', 16], ['sweep', 3], ['summon', 'orfa', 3]], p3: [['halves', 3], ['mirror', 7], ['blink', 5], ['laser', 5], ['blades', 18]] }),
  // ---- A Ruína. Os senhores que você venceu voltam corrompidos, e cada região ganhou um general. ----
  colossor: Z('Colosso Desenterrado', 14, { f: 'colossus', c: '#4a5a50', c2: '#8af0b8', rot: 1 }, {
    ttl: 'Enterraram as espadas. Não ele', hp: 1.4, r: 40, s: 2.9, spd: 54, role: 'tank', aura: ['def', 28], p1: [['graves', 5], ['slam'], ['blades', 12]], p2: [['blades', 16], ['graves', 7], ['leap', 3], ['fissure', 4]] }),
  capitar: Z('Capitã Sem Promessa', 14, { f: 'captain', c: '#3a6a58', c2: '#c8ffe0', rot: 1 }, {
    ttl: 'Ninguém ficou para trás. Nem os mortos', hp: 1.25, r: 28, s: 2.5, spd: 102, role: 'melee', aura: ['shadow', 34], p1: [['blink', 3], ['graves', 5], ['volley', 9]], p2: [['blades', 14], ['blink', 4], ['graves', 7], ['cross', 6]] }),
  coveira: Z('A Coveira', 14.2, { f: 'gravedigger', c: '#2c342f', c2: '#8af0b8' }, {
    ttl: 'Já cavou a sua', hp: 1.45, r: 34, s: 2.9, spd: 78, role: 'melee', aura: ['hp', 32], say: ['Eu medi você enquanto dormia.', 'Deita. É só terra.', ''],
    p1: [['graves', 6], ['sweep', 2], ['dash', 3]], p2: [['graves', 9], ['sweep', 4], ['toll', 3], ['leap', 3]] }),
  gulosar: Z('A Gulosa Falida', 15, { f: 'chest', c: '#5a2a6a', c2: '#d9a0ff', big: 1, rot: 1 }, {
    ttl: 'Comeu tudo e continua devendo', hp: 1.45, r: 40, s: 2.7, spd: 58, role: 'tank', aura: ['cash', 34], p1: [['leap', 3], ['coins', 14], ['pools', 6]], p2: [['pull'], ['coins', 20], ['leap', 3], ['burst', 5]] }),
  leiloeiror: Z('Leiloeiro Leiloado', 15, { f: 'auction', c: '#2a1840', c2: '#ff9ae0', rot: 1 }, {
    ttl: 'Dou-lhe três. Era ele', hp: 1.2, r: 32, s: 2.6, spd: 68, role: 'ranged', aura: ['critd', 38], p1: [['coins', 14], ['homing', 7], ['cage', 12]], p2: [['grid', 3], ['coins', 20], ['homing', 9], ['halves', 2]] }),
  cobrador: Z('O Cobrador', 15.2, { f: 'collector', c: '#3a1f4e', c2: '#ffd05a' }, {
    ttl: 'Veio buscar o que você prometeu', hp: 1.45, r: 36, s: 2.9, spd: 74, role: 'ranged', aura: ['cash', 46], say: ['Senhor Imperador. Sobre aqueles juros…', 'Eu aceito em sangue, em ouro ou em anos.', ''],
    p1: [['coins', 16], ['chain', 3], ['burst', 4]], p2: [['chain', 5], ['coins', 24], ['spiral', 50], ['cage', 14]] }),
  levvidror: Z('Leviatã Remendado', 16, { f: 'glassserp', c: '#3f88b0', c2: '#8ff0ff', rot: 1 }, {
    ttl: 'Colou os cacos na ordem errada', hp: 1.45, r: 40, s: 2.7, spd: 54, role: 'tank', aura: ['hp', 30], p1: [['fissure', 3], ['dash', 3], ['rain', 12]], p2: [['laser', 5], ['fissure', 5], ['gap', 4], ['burst', 5]] }),
  rainhar2: Z('Rainha sem Reflexo', 16, { f: 'mirrorqueen', c: '#5a90a8', c2: '#12303e', rot: 1 }, {
    ttl: 'Procura o próprio rosto nos outros', hp: 1.25, r: 30, s: 2.7, spd: 90, role: 'melee', aura: ['crit', 16], p1: [['mirror', 5], ['blink', 4], ['fissure', 3]], p2: [['mirror', 7], ['cross', 7], ['laser', 5], ['fissure', 5]] }),
  afogado: Z('Rei Afogado', 16.2, { f: 'drowned', c: '#24506a', c2: '#8ff0ff' }, {
    ttl: 'O mar quebrou. Ele continua no fundo', hp: 1.5, r: 36, s: 3, spd: 72, role: 'tank', aura: ['critd', 46], say: ['Respira fundo. Vai ser a última.', 'Eu também tinha um império em cima da água.', ''],
    p1: [['chain', 3], ['surge', 2], ['rain', 12]], p2: [['surge', 3], ['chain', 5], ['fissure', 5], ['pull']] }),
  relojoeirar: Z('Relojoeira Parada', 17, { f: 'clockmaker', c: '#7a5a8a', c2: '#ffb0a0', rot: 1 }, {
    ttl: 'Esqueceu que horas ela morreu', hp: 1.3, r: 36, s: 2.7, spd: 66, role: 'ranged', aura: ['cdr', 18], p1: [['clock', 2], ['homing', 8], ['toll', 3]], p2: [['clock', 2], ['toll', 4], ['burst', 5], ['grid', 3]] }),
  arqverdr: Z('Arquiteto Rasurado', 17, { f: 'architect', c: '#8a86a8', c2: '#ff9a7a', rot: 1 }, {
    ttl: 'Alguém apagou o rosto dele', hp: 1.35, r: 34, s: 2.9, spd: 80, role: 'ranged', aura: ['atk', 26], p1: [['grid', 3], ['gates', 8], ['laser', 5]], p2: [['halves', 3], ['gates', 10], ['cage', 15], ['clock', 2]] }),
  sineiro: Z('O Sineiro', 17.2, { f: 'bellringer', c: '#b07c2c', c2: '#fff0b8' }, {
    ttl: 'Toca a sua hora. Todo dia', hp: 1.5, r: 38, s: 2.9, spd: 64, role: 'tank', aura: ['cdr', 20], say: ['Você caiu às três e sete. Aqui ainda são três e sete.', 'De novo. Do começo.', ''],
    p1: [['toll', 3], ['slam'], ['clock', 2]], p2: [['toll', 5], ['clock', 2], ['leap', 3], ['burst', 6]] }),
  legiaor: Z('A Legião que Ficou', 18, { f: 'legion', c: '#1c1214', c2: '#ff7a3a', rot: 1 }, {
    ttl: 'Eram seus. Queimaram esperando', hp: 1.5, r: 42, s: 2.8, spd: 60, role: 'tank', aura: ['shadow', 46], p1: [['summon', 'cinzaviva', 4], ['homing', 9], ['fissure', 4]], p2: [['spiral', 54], ['summon', 'carbon', 2], ['pull'], ['fissure', 6]] }),
  carrascor: Z('Carrasco sem Rei', 18, { f: 'headsman', c: '#1a1012', c2: '#ff7a3a', rot: 1 }, {
    ttl: 'O trono caiu. O machado não', hp: 1.3, r: 36, s: 2.8, spd: 84, role: 'melee', aura: ['critd', 50], p1: [['sweep', 3], ['dash', 4], ['cross', 6]], p2: [['sweep', 5], ['leap', 3], ['fissure', 6], ['volley', 11]] }),
  regente: Z('O Regente', 18.2, { f: 'regent', c: '#2a1418', c2: '#ffb347' }, {
    ttl: 'Usa a sua coroa. Fica grande nele', hp: 1.6, r: 34, s: 2.9, spd: 92, role: 'melee', aura: ['atk', 32], say: ['Alguém precisava sentar aqui.', 'Eles gritam o meu nome agora. Escuta!', ''],
    p1: [['dash', 4], ['fissure', 4], ['blades', 14]], p2: [['blink', 4], ['sweep', 4], ['fissure', 7], ['volley', 12], ['halves', 2]] }),
  ruina: Z('A Ruína', 18.4, { f: 'ruin', c: '#0b0a10', c2: '#ff5a3a' }, {
    ttl: 'O que sobra quando tudo já caiu', hp: 3.1, r: 42, s: 3.2, spd: 70, role: 'tank', aura: ['atk', 40], own: 1, say: ['Eu derrubei você com um dedo.', 'Cinco pedaços de coroa. Você acha que isso é um imperador?', 'Então olha o que existe embaixo de mim.'],
    p1: [['fissure', 6], ['rain', 14], ['fan', 13, 3]], p2: [['halves', 3], ['graves', 8], ['chain', 5], ['toll', 4], ['spiral', 56]], p3: [['fissure', 9], ['surge', 3], ['toll', 5], ['laser', 6], ['cage', 16], ['burst', 7]] }),
  // ---- A Origem ----
  cervoz: Z('Cervo de Mil Galhos', 19, { f: 'stag', c: '#6a5230', c2: '#8dffb0', big: 1 }, {
    ttl: 'Cada galho foi um mundo', hp: 1.45, r: 38, s: 2.7, spd: 92, role: 'melee', aura: ['hp', 38], p1: [['dash', 4], ['roots', 3], ['ring', 22, 2]], p2: [['dash', 5], ['roots', 5], ['leap', 3], ['burst', 6]] }),
  micelio: Z('O Coral de Fungos', 19, { f: 'shroom', c: '#b05a7a', c2: '#d8ffb0', big: 1 }, {
    ttl: 'Canta para as raízes crescerem', hp: 1.5, r: 40, s: 2.8, spd: 46, role: 'ranged', aura: ['regen', 1], p1: [['pools', 7], ['roots', 3], ['homing', 8]], p2: [['spiral', 52], ['roots', 5], ['summon', 'fungo', 2], ['pools', 9]] }),
  maeraiz: Z('Mãe-Raiz', 19.2, { f: 'rootmother', c: '#4a5a30', c2: '#8dffb0' }, {
    ttl: 'Plantou todos os portais', hp: 1.6, r: 40, s: 3.1, spd: 58, role: 'tank', aura: ['hp', 46], say: ['Você veio da minha terceira safra.', 'Volta para a terra. Eu te planto melhor.', ''],
    p1: [['roots', 4], ['gap', 4], ['pools', 7]], p2: [['roots', 6], ['summon', 'broto', 4], ['fissure', 6], ['pull'], ['spiral', 54]] }),
  baleia: Z('Baleia de Estrelas', 20, { f: 'skywhale', c: '#20265e', c2: '#c8d8ff' }, {
    ttl: 'Engoliu a primeira noite', hp: 1.6, r: 42, s: 2.9, spd: 52, role: 'tank', aura: ['def', 40], p1: [['surge', 2], ['orbit', 10], ['rain', 14]], p2: [['pull'], ['orbit', 14], ['surge', 3], ['laser', 5]] }),
  gemeos: Z('Os Gêmeos Sem Nome', 20, { f: 'signo', c: '#241a58', c2: '#ffd8f0', big: 1 }, {
    ttl: 'Um aponta. O outro acerta', hp: 1.3, r: 30, s: 2.7, spd: 104, role: 'melee', aura: ['crit', 20], p1: [['blink', 4], ['orbit', 9], ['mirror', 5]], p2: [['mirror', 7], ['blink', 5], ['orbit', 14], ['cross', 8]] }),
  naonascido: Z('O Não Nascido', 20.2, { f: 'unborn', c: '#3a3fa8', c2: '#ffffff' }, {
    ttl: 'Sonha com você há muito tempo', hp: 1.6, r: 40, s: 3, spd: 62, role: 'ranged', aura: ['critd', 60], say: ['…mamãe?', 'Não quero acordar. Não quero acordar!', ''],
    p1: [['orbit', 12], ['spiral', 48], ['halves', 2]], p2: [['orbit', 18], ['pull'], ['burst', 7], ['clock', 2], ['rain', 18]] }),
  porteiro: Z('O Porteiro', 21, { f: 'walkdoor', c: '#8a7250', c2: '#6a4ad0', big: 1 }, {
    ttl: 'Nunca deixou ninguém entrar', hp: 1.6, r: 42, s: 2.9, spd: 60, role: 'tank', aura: ['def', 48], p1: [['doors', 3], ['slam'], ['gates', 9]], p2: [['doors', 5], ['leap', 3], ['gates', 12], ['fissure', 6]] }),
  rascunho: Z('O Primeiro Rascunho', 21, { f: 'sketch', c: '#3a3058', c2: '#6a4ad0', big: 1 }, {
    ttl: 'Era para ser você', hp: 1.4, r: 30, s: 2.7, spd: 108, role: 'melee', aura: ['atk', 44], p1: [['blink', 4], ['doors', 3], ['blades', 16]], p2: [['mirror', 8], ['doors', 5], ['sweep', 5], ['volley', 13]] }),
  origem: Z('A Origem', 21.4, { f: 'origin', c: '#fff8e8', c2: '#ffb347' }, {
    ttl: 'Antes da primeira porta', hp: 3.4, r: 42, s: 3.2, spd: 72, role: 'ranged', aura: ['atk', 60], own: 1, say: ['Você abriu a porta por dentro. Eu só segurei a maçaneta.', 'Se eu fechar, acaba. Os portais, os caçadores, você.', 'Fica. Alguém tem que ficar.'],
    p1: [['doors', 4], ['orbit', 12], ['ring', 24, 3]], p2: [['roots', 6], ['surge', 3], ['doors', 5], ['spiral', 58]], p3: [['orbit', 18], ['toll', 5], ['doors', 7], ['halves', 3], ['laser', 6], ['burst', 8]] }),
  // ---- O Último Rank ----
  carteirao: Z('O Carteiro-Chefe', 22, { f: 'mailman', c: '#3a4468', c2: '#fff2d8', big: 1 }, {
    ttl: 'Nunca perdeu uma entrega', hp: 1.5, r: 32, s: 2.7, spd: 96, role: 'ranged', aura: ['cdr', 22], p1: [['letters', 7], ['blink', 3], ['fan', 9, 2]], p2: [['letters', 11], ['blink', 4], ['cage', 14], ['volley', 12]] }),
  matilha: Z('A Matilha de um Só', 22, { f: 'hound', c: '#1c2340', c2: '#6ff0ff', big: 1 }, {
    ttl: 'Fareja quem é forte', hp: 1.5, r: 38, s: 2.7, spd: 112, role: 'melee', aura: ['crit', 22], p1: [['dash', 5], ['leap', 3], ['ring', 22]], p2: [['dash', 6], ['summon', 'caobusca', 2], ['leap', 4], ['cross', 8]] }),
  recrutador: Z('O Recrutador', 22.2, { f: 'recruiter', c: '#1c2338', c2: '#6ff0ff' }, {
    ttl: 'Você não respondeu ao convite', hp: 1.7, r: 30, s: 2.9, spd: 100, role: 'ranged', aura: ['atk', 52], say: ['O mais forte de cada mundo. É só isso que eu levo.', 'Ninguém nunca disse não duas vezes.', ''],
    p1: [['letters', 9], ['stamp', 3], ['blink', 4]], p2: [['stamp', 5], ['letters', 13], ['doors', 5], ['mirror', 7], ['laser', 5]] }),
  comboio: Z('O Comboio', 23, { f: 'convoy', c: '#a83a2a', c2: '#ffb04a' }, {
    ttl: 'Ninguém está dirigindo', hp: 1.6, r: 42, s: 2.9, spd: 74, role: 'tank', aura: ['def', 54], p1: [['dash', 5], ['cones', 4], ['slam']], p2: [['dash', 6], ['cones', 6], ['halves', 3], ['surge', 3]] }),
  encruzilhada: Z('A Encruzilhada', 23, { f: 'roadsign', c: '#ffc23a', c2: '#2a2320', big: 1 }, {
    ttl: 'Todas as setas apontam para ela', hp: 1.5, r: 36, s: 2.8, spd: 66, role: 'ranged', aura: ['critd', 70], p1: [['gates', 11], ['cones', 4], ['volley', 12]], p2: [['halves', 3], ['gates', 14], ['cross', 9], ['cones', 7]] }),
  fomeestrada: Z('A Fome da Estrada', 23.2, { f: 'roadmaw', c: '#2a2226', c2: '#ff8a3a' }, {
    ttl: 'A estrada é a língua dela', hp: 1.75, r: 42, s: 3.2, spd: 66, role: 'tank', aura: ['hp', 60], say: ['Todos que você perdeu passaram por mim.', 'Anda mais um pouco. Já está quase na garganta.', ''],
    p1: [['fissure', 6], ['pull'], ['cones', 5]], p2: [['pull'], ['fissure', 9], ['burst', 8], ['cones', 8], ['surge', 3]] }),
  estante: Z('A Estante Faminta', 24, { f: 'bookcase', c: '#6a3a22', c2: '#ffe0a0' }, {
    ttl: 'Guarda quem lê', hp: 1.65, r: 42, s: 2.9, spd: 52, role: 'tank', aura: ['def', 62], p1: [['pages', 3], ['slam'], ['fan', 13, 2]], p2: [['pages', 5], ['summon', 'traca', 4], ['spiral', 58], ['leap', 3]] }),
  tracarainha: Z('Rainha das Traças', 24, { f: 'moth', c: '#f0e0c0', c2: '#c0303a', big: 1 }, {
    ttl: 'Comeu o seu nome e gostou', hp: 1.5, r: 36, s: 2.8, spd: 92, role: 'ranged', aura: ['ls', 3], p1: [['homing', 10], ['dash', 4], ['pages', 3]], p2: [['spiral', 60], ['homing', 12], ['summon', 'traca', 4], ['pages', 5]] }),
  arquivista: Z('O Arquivista', 24.2, { f: 'archivist', c: '#5a1f2c', c2: '#ffe6b0' }, {
    ttl: 'Escreveu cada letra, do E ao Ω', hp: 1.49, r: 34, s: 3, spd: 78, role: 'ranged', aura: ['cdr', 26], say: ['Rank E. Você chorou nesse dia. Está anotado.', 'Eu posso riscar você. É uma linha só.', ''],
    p1: [['pages', 4], ['stamp', 4], ['ring', 24, 2]], p2: [['pages', 6], ['stamp', 6], ['clock', 2], ['letters', 13], ['halves', 3]] }),
  campfogo: Z('Ignes, a Brasa', 25, { f: 'hunter', look: { hood: 0, hair: 2, hairc: 5, cape: 8, capec: 1, skin: 3 }, ak: 'flamejantea', wk: 'flamejante', eye: '#ff8a3a', champ: '#ff7a3a' }, {
    ttl: 'A mais forte de um mundo em chamas', hp: 1.1, r: 28, s: 2.4, spd: 110, role: 'melee', aura: ['atk', 56], p1: [['leap', 3], ['fissure', 5], ['slam']], p2: [['leap', 4], ['fissure', 7], ['burst', 6]] }),
  camplanca: Z('Torvald Meia-Lua', 25, { f: 'hunter', look: { hood: 5, hair: 3, hairc: 4, cape: 5, capec: 2, skin: 1 }, ak: 'escabismo', wk: 'leviata', eye: '#8fe0ff', champ: '#6fc8ff' }, {
    ttl: 'Venceu um mar inteiro sozinho', hp: 1.15, r: 28, s: 2.4, spd: 104, role: 'melee', aura: ['def', 64], p1: [['dash', 5], ['volley', 11], ['surge', 2]], p2: [['dash', 6], ['surge', 3], ['volley', 14], ['sweep', 4]] }),
  campsombra: Z('Ninguém', 25, { f: 'hunter', look: { hood: 1, hair: 0, hairc: 0, cape: 1, capec: 7, skin: 7 }, ak: 'trevas', wk: 'punhais', eye: '#c79bff', champ: '#b58cff' }, {
    ttl: 'No mundo dela não sobrou quem desse um nome', hp: 1, r: 26, s: 2.3, spd: 122, role: 'melee', aura: ['crit', 26], p1: [['blink', 4], ['blades', 14], ['mirror', 5]], p2: [['blink', 6], ['mirror', 8], ['blades', 18]] }),
  campcoroa: Z('Rei Oséias', 25, { f: 'hunter', look: { hood: 3, hair: 7, hairc: 4, cape: 3, capec: 5, skin: 5 }, ak: 'firmamento', wk: 'juizo', eye: '#ffd24a', champ: '#ffd24a' }, {
    ttl: 'Deixou um trono para lutar aqui', hp: 1.2, r: 30, s: 2.5, spd: 98, role: 'melee', aura: ['cash', 80], p1: [['sweep', 4], ['orbit', 10], ['dash', 4]], p2: [['sweep', 5], ['orbit', 16], ['toll', 4], ['halves', 2]] }),
  campeaz: Z('A Campeã', 25.2, { f: 'champion', c: '#e0b04a', c2: '#ff3a5a' }, {
    ttl: 'Mil lutas. Nenhuma derrota', hp: 1.35, r: 32, s: 2.8, spd: 116, role: 'melee', aura: ['atk', 64], say: ['Se eu perder, me mandam para casa. Eu esqueci onde fica.', 'Isso! Assim! Ninguém bate assim há cem anos!', ''],
    p1: [['jabs', 4], ['leap', 3], ['ring', 24]], p2: [['jabs', 6], ['leap', 4], ['orbit', 14], ['burst', 7], ['sweep', 5]] }),
  juizpedra: Z('Juiz de Pedra', 26, { f: 'colossusj', c: '#8a86b0', c2: '#ffd24a' }, {
    ttl: 'Julga em silêncio', hp: 1.2, r: 44, s: 3.6, spd: 40, role: 'tank', aura: ['def', 76], p1: [['rain', 14], ['fan', 13, 2], ['gates', 10]], p2: [['spiral', 60], ['halves', 3], ['rain', 18], ['toll', 4]] }),
  juizferro: Z('Juíza de Ferro', 26, { f: 'colossusj', c: '#4a4668', c2: '#ff5a72', alt: 1 }, {
    ttl: 'Nunca absolveu ninguém', hp: 1.25, r: 44, s: 3.6, spd: 40, role: 'tank', aura: ['critd', 90], p1: [['volley', 12], ['cross', 9], ['ring', 26, 2]], p2: [['laser', 6], ['volley', 15], ['gates', 13], ['burst', 8]] }),
  numeroum: Z('O Número Um', 26.4, { f: 'numberone', c: '#f4f0ff', c2: '#ffd24a' }, {
    ttl: 'Contou todo mundo. Sobrou ele', hp: 2, r: 40, s: 3.3, spd: 84, role: 'ranged', aura: ['atk', 90], own: 1, say: ['Eu inventei os ranks para achar alguém do meu tamanho.', 'Não vai embora. Ninguém nunca chegou até aqui.', 'Se você ganhar, eu fico em segundo. Segundo é alguém, não é?'],
    p1: [['stamp', 4], ['ring', 26, 3], ['letters', 11]], p2: [['pages', 5], ['jabs', 5], ['orbit', 16], ['cones', 7], ['halves', 3]], p3: [['stamp', 6], ['pages', 6], ['orbit', 20], ['doors', 7], ['laser', 6], ['letters', 16], ['burst', 9]] })
};
// Cópia corrompida: a versão da Ruína usa o desenho da original com a luz da região saindo pelas rachaduras.
// Marcos: nas regiões não se limpa onda, se toma terreno. Cada região tem o seu, com um prêmio próprio ao ser dominado.
export const MARKS = [
  { n: 'Estandarte caído', d: 'Dois caçadores caídos se levantam e lutam ao seu lado' }, { n: 'Banca abandonada', d: 'Chove cash para o grupo' }, { n: 'Farol apagado', d: 'A luz vira um escudo no grupo' },
  { n: 'Elevador solto', d: 'Ele anda. Acompanhe para dominar' }, { n: 'Selo do trono', d: 'No meio do caminho, ele foge para outro lugar' },
  { n: 'Cova sem nome', d: 'Consagre as covas ou os mortos continuam levantando' }, { n: 'Altar da dívida', d: 'Junte moedas de alma e pague antes que cobrem de você' }, { n: 'Bote salva-vidas', d: 'O chão afunda. Ele não' },
  { n: 'Relógio mestre', d: 'Quebre os relógios para o tempo voltar a andar' }, { n: 'Braseiro apagado', d: 'Só dá para ver o que está perto do fogo' },
  { n: 'Coração de raiz', d: 'Corte os corações para o chão parar de crescer' }, { n: 'Estrela caída', d: 'Acenda na ordem em que elas piscam' }, { n: 'Par de portas', d: 'Entre por uma, saia pela outra' }];
// A regra de cada região depois da Queda: aparece na entrada e no mapa.
export const RULES = {
  14: { n: 'Os mortos levantam', d: 'Quem cai perto de uma cova volta a lutar. Fique dentro do círculo e consagre as covas.' },
  15: { n: 'Toda bênção tem preço', d: 'As bênçãos valem o dobro, mas cada uma cobra. As moedas de alma pagam a dívida.' },
  16: { n: 'O chão está afundando', d: 'O mar engole a borda da arena aos poucos. Vencer uma onda faz o chão voltar.' },
  17: { n: 'O tempo trava e volta', d: 'O relógio para tudo e devolve você para onde estava. Quebre os relógios.' },
  18: { n: 'Escuro total', d: 'Só o fogo dos braseiros mostra o caminho, e as regras das outras regiões voltam sem avisar.' },
  19: { n: 'O chão está vivo', d: 'Raízes nascem embaixo de quem fica parado. Corte os corações.' },
  20: { n: 'A gravidade puxa', d: 'Tudo cai para um lado, e o lado muda. Acenda as estrelas na ordem.' },
  21: { n: 'Portas que se ligam', d: 'Entre por uma porta e saia pela outra. Os tiros também passam.' }
};
// Senhores das regiões: a luta que abre o próximo domínio.
export const LORDS = ['capita', 'mercador', 'rainhar', 'arqverd', 'voce', 'coveira', 'cobrador', 'afogado', 'sineiro', 'regente', 'maeraiz', 'naonascido', 'origem', 'recrutador', 'fomeestrada', 'arquivista', 'campeaz', 'numeroum'];
export const lordOf = (q, S) => q === RUI_LAST && S?.flags?.regente ? 'ruina' : LORDS[q - OUT]; // depois do Regente, a própria Ruína
export const PORTAL_BOSS = [['rainha', 'goarcano', 'golem'], ['cobra', 'jacare', 'reisapo'], ['senhororc', 'banshee', 'rainhaesc'], ['reiesp', 'hidraf', 'corvoz'], ['leviataz', 'furia', 'dragaogel'], ['arcanjoz', 'caosz', 'olhoz'], ['imperador', 'arauto', 'fenixz'], ['semnome', 'raizes'], ['primeiro', 'dragaonada', 'monarcac'],
  ['colosso', 'estandarteb', 'capita'], ['gulosa', 'leiloeiro', 'mercador'], ['levvidro', 'maemedusa', 'rainhar'], ['relojoeira', 'torre', 'arqverd'], ['legiaoa', 'carrasco'],
  ['colossor', 'capitar', 'coveira'], ['gulosar', 'leiloeiror', 'cobrador'], ['levvidror', 'rainhar2', 'afogado'], ['relojoeirar', 'arqverdr', 'sineiro'], ['legiaor', 'carrascor', 'regente'], ['cervoz', 'micelio', 'maeraiz'], ['baleia', 'gemeos', 'naonascido'], ['porteiro', 'rascunho'],
  ['matilha', 'carteirao'], ['comboio', 'encruzilhada'], ['estante', 'tracarainha'], ['campcoroa', 'campfogo', 'camplanca', 'campsombra'], ['juizpedra', 'juizferro']];
// Duplas dos portais fundidos: [boss de cada bioma]. Quando um cai, o outro se enfurece.
export const FUSE_BOSS = FUSE.map(f => f.of.map(q => PORTAL_BOSS[q]));
// arma, arma, armadura, relíquia
export const PORTAL_DROPS = [...SETS.slice(0, 9), ...SETS.slice(11, 16), ...SETS.slice(16, 24), ...SETS.slice(25, 30)].map(z => z.p);
// Pesadelo: a arma viva de cada região, a chance por boss e em quantas vitórias ela é garantida para quem não a tem
// O poder de cada arma viva na luta (living.js): nome e o que faz.
// Arma viva ocupa as duas mãos: a pegada compensa a segunda arma que ela não deixa usar.
export const GRIP = { adaga: 1, espada: 1, katana: 1, foice: 2, marreta: 2, lanca: 2, manopla: 2 };
export const GRIP_FX = { 1: { n: 'De uma mão', d: '+12% de velocidade de ataque e +1 esquiva', aspd: 1.12, dodge: 1, atk: 1 }, 2: { n: 'De duas mãos', d: '+15% de dano', aspd: 1, dodge: 0, atk: 1.15 } };
export const gripOf = k => ITEMS[k]?.live ? GRIP_FX[GRIP[ITEMS[k].cls]] : null;
export const LIVE_POW = {
  mordida: ['Veneno da Rainha', 'A cada 4 críticos no mesmo inimigo, o veneno estoura e pega quem está em volta.'],
  lingua: ['Linguada', 'De tempos em tempos, a língua puxa quem está longe até você e cura 2% da sua vida.'],
  mandibula: ['Fechar a boca', 'O terceiro golpe fecha duas arcadas de dentes em cima do alvo.'],
  insone: ['Vigília', 'A cada 5 golpes, um olho se abre no ar e atira sozinho por 6 segundos. Até 3 olhos.'],
  guelra: ['Afogar', 'A cada 4 golpes, prende o alvo numa bolha, que depois estoura em quem está perto.'],
  serafim: ['Olhar do céu', 'Seu crítico chama um feixe de luz em cima do alvo.'],
  fornalha: ['Engolir', 'Engole na hora quem está com menos de 20% da vida. Com 8 na barriga, arrota fogo em volta. Boss não cabe.'],
  maeraiz: ['Jardim faminto', 'Quem morre pode virar uma flor que morde os outros. No boss, ela nasce dos seus golpes.'],
  pupila: ['Encarar', 'Cada golpe seguido no mesmo alvo dói 3% a mais, até 30%.'],
  remorso: ['Mãos que seguram', 'Mãos saem do chão, prendem quem está perto e machucam. Se você apanhar, elas vêm mais cedo.'],
  espinha: ['Cobrança', 'A cada 6 golpes, lança 4 moedas que perseguem os inimigos.'],
  enguia: ['Descarga', 'A cada 4 golpes, um raio pula por até 4 inimigos.'],
  decorda: ['Adiantar o relógio', 'Cada crítico adianta em quase 1 segundo a recarga das suas habilidades.'],
  pesadelo: ['Sonho ruim', 'Quem morre explode em três sombras que caçam os outros. O boss também solta sombras quando apanha.']
};
export const NIGHT = Object.values(ITEMS).filter(i => i.live).map(i => i.k), NIGHT_DROP = 0.2, NIGHT_SURE = 5, NIGHT_GOLD = 0.08;
export const EXAM_WINS = 3; // vitórias no portal do próprio rank (Normal ou Pesadelo) para a prova abrir: ninguém sobe só de castelo
export const CASTLE_AGAIN = 0.4; // cash e EXP de andar de castelo que o caçador já venceu; saque, essência e sombras não mudam
// No Outro Lado e na Origem são menos vitórias, e cada uma paga mais: a região termina antes sem ninguém chegar fraco na próxima.
export const LONG_PAY = q => q < OUT ? 1 : q < RUI ? 1.3 : q >= ORI && q < ULT ? 1.15 : 1;
export const CONQ_N = q => q < RUI ? 6 : q < ORI ? 5 : q < ULT ? 6 : MIS[q].length; // na Ruína e na Origem as incursões são mais longas
// As missões do Último Rank, na ordem. k: o jeito de jogar. tw: o que muda no lugar. boss: quem espera no fim.
export const MIS = {
  22: [{ k: 'caca', n: 'O primeiro convite', boss: 'carteirao', d: 'Uma carta chegou com o seu nome. Quem entregou ainda está na rua.' }, { k: 'onda', n: 'Apagão', boss: 'matilha', tw: 'escuro', d: 'Cortaram a luz do bairro inteiro. Alguma coisa fareja no escuro.' }, { k: 'fuga', n: 'Último ônibus', boss: 'carteirao', d: 'A avenida começou a andar. O que vem atrás não para no ponto.' }, { k: 'caca', n: 'Por cima dos telhados', boss: 'matilha', tw: 'raio', d: 'Ela pula de prédio em prédio. Você também.' }, { k: 'exped', n: 'O prédio sem saída', boss: 'carteirao', d: 'Cinco andares, e em cada porta alguém que foi levado.' }, { k: 'caca', n: 'A lista de nomes', boss: 'matilha', tw: 'rival', rival: 'carteirao', d: 'Os dois sabem quem mandou as cartas. Pegue os dois.' }],
  23: [{ k: 'fuga', n: 'Pé na estrada', boss: 'comboio', d: 'Aqui, quem para é engolido.' }, { k: 'onda', n: 'Posto abandonado', boss: 'encruzilhada', d: 'Uma parada, luz acesa e ninguém no caixa.' }, { k: 'caca', n: 'Carona errada', boss: 'comboio', d: 'Um caminhão sem motorista levou gente demais. Alcance ele.' }, { k: 'fuga', n: 'Quilômetro zero', boss: 'encruzilhada', tw: 'raio', d: 'A placa diz que falta pouco. A placa mente.' }, { k: 'exped', n: 'Cidades de beira', boss: 'comboio', d: 'Cinco paradas. Em cada uma, uma história de quem ficou.' }, { k: 'fuga', n: 'A garganta', boss: 'encruzilhada', tw: 'rival', rival: 'comboio', d: 'A estrada ficou macia. E morna.' }],
  24: [{ k: 'exped', n: 'Setor E', boss: 'estante', d: 'A sua ficha começa aqui. Procure onde ela termina.' }, { k: 'onda', n: 'Vento de papel', boss: 'tracarainha', tw: 'papel', d: 'As páginas se viram sozinhas. Não fique na dobra.' }, { k: 'exped', n: 'Setor S', boss: 'tracarainha', d: 'As fichas daqui têm sangue na borda.' }, { k: 'caca', n: 'Página roubada', boss: 'estante', tw: 'papel', d: 'Uma estante saiu correndo com a sua página na boca.' }, { k: 'colosso', n: 'O Juiz arquivado', boss: 'juizpedra', d: 'Guardaram um deles entre duas prateleiras. Ele acordou.' }, { k: 'exped', n: 'Setor Ω', boss: 'estante', tw: 'papel', d: 'Só tem uma ficha. A letra é a sua.' }],
  25: [{ k: 'coliseu', n: 'Portão dos novatos', duels: ['campfogo', 'camplanca', 'campsombra'], boss: 'campcoroa', d: 'Quatro campeões, quatro mundos. Todos trazidos à força.' }, { k: 'onda', n: 'Jaula aberta', boss: 'campfogo', d: 'A plateia pediu bicho. Soltaram todos.' }, { k: 'coliseu', n: 'Aposta alta', duels: ['camplanca', 'campcoroa', 'campfogo'], boss: 'campsombra', tw: 'raio', d: 'Alguém apostou contra você. Muita gente, na verdade.' }, { k: 'colosso', n: 'O prêmio do dia', boss: 'juizferro', d: 'Hoje o adversário não coube no portão.' }, { k: 'exped', n: 'Por baixo da areia', boss: 'camplanca', d: 'Os corredores onde guardam quem perdeu.' }, { k: 'coliseu', n: 'Semifinal', duels: ['campsombra', 'campfogo', 'campcoroa'], boss: 'camplanca', tw: 'rival', rival: 'campcoroa', d: 'Eles não querem mais lutar. Os Juízes não perguntaram.' }],
  26: [{ k: 'colosso', n: 'Primeiro juiz', boss: 'juizpedra', d: 'A escada é feita de placas com nomes riscados.' }, { k: 'fuga', n: 'A escada cai', boss: 'juizferro', d: 'Os degraus estão sumindo. Suba.' }, { k: 'coliseu', n: 'Os quatro de novo', duels: ['campfogo', 'camplanca', 'campsombra'], boss: 'campcoroa', d: 'Os campeões voltaram. Sem coleira, e do seu lado ou contra você.' }, { k: 'exped', n: 'Sala dos riscados', boss: 'juizferro', tw: 'papel', d: 'Aqui ficam os que ninguém contou.' }, { k: 'colosso', n: 'Segunda juíza', boss: 'juizferro', tw: 'raio', d: 'Ela dá a sentença antes de ouvir.' }, { k: 'colosso', n: 'O placar', boss: 'juizpedra', tw: 'papel', d: 'Falta um nome em cima do seu.' }]
};

export const CASTLES = {
  sombrio: { n: 'Castelo Sombrio', rank: 1, floors: 30, t0: .8, t1: 3, biome: 3, tint: '#7a86b0', mobs: ['cavsom', 'arqsom', 'gargula', 'goblinsup'], boss: 'reisombrio', mids: ['golem', 'jacare'], relics: ['olho', 'sino', 'moeda'], wpn: 'presa', d: 'Trinta andares e um trono vazio.' },
  infernal: { n: 'Castelo Infernal', rank: 3, floors: 40, t0: 2.8, t1: 5.4, biome: 6, tint: '#ff6a3a', mobs: ['demonio', 'diabrete', 'xama', 'brutamonte'], boss: 'senhorinf', mids: ['hidraf', 'senhororc', 'reiesp'], relics: ['coracao', 'presav'], wpn: 'tridente', d: 'Quanto mais alto, mais quente.' },
  eter: { n: 'Cidadela do Éter', rank: 5, floors: 50, t0: 4.8, t1: 7.6, biome: 4, tint: '#a8fff0', mobs: ['fantasma', 'eterno', 'prisma', 'anjo'], boss: 'monarca', mids: ['furia', 'leviataz', 'arcanjoz', 'arauto'], relics: ['ampulheta', 'pena'], wpn: 'eter', d: 'Cinquenta andares acima das nuvens.' },
  rosas: { n: 'Palácio das Rosas', rank: 7, floors: 50, t0: 6.8, t1: 8.6, biome: 7, tint: '#ff8ab0', mobs: ['espinheiro', 'mariposa', 'dama', 'topiaria'], boss: 'rainharosa', mids: ['raizes', 'fenixz', 'semnome', 'olhoz'], relics: ['coroaesp', 'polen'], wpn: 'rosa', arm: 'espinhos', d: 'Lindo de longe. De perto, sangra.' },
  nada: { n: 'Torre do Nada', rank: 8, floors: 60, t0: 7.6, t1: 9.8, biome: 8, tint: '#b58cff', mobs: ['sentinela', 'olhonada', 'tecelao', 'dragnada'], boss: 'arquiteto', mids: ['dragaonada', 'monarcac', 'primeiro', 'rainharosa', 'monarca'], relics: ['coroam', 'relogio'], wpn: 'punhais', arm: 'monarcaa', d: 'O último lugar que alguém desenhou.' }
};

export const POTIONS = {
  cash: { n: 'Cash', opts: [[2, 5, 40], [2, 15, 100], [3, 5, 90], [3, 15, 220]] },
  exp: { n: 'Experiência', opts: [[2, 5, 40], [2, 15, 100], [3, 5, 90], [3, 15, 220]] },
  forca: { n: 'Força', opts: [[1.3, 5, 60], [1.3, 15, 150], [1.6, 5, 130], [1.6, 15, 320]] }
};

export const potLv = (k, m) => m === POTIONS[k].opts[0][0] ? 1 : 2; // 1: fraca, 2: forte
export const potMul = (k, lv) => POTIONS[k].opts[lv > 1 ? 2 : 0][0];

// Portal instável: aparece por acaso, paga mais.
export const UNSTABLE = {
  furioso: ['Furioso', 'Inimigos atacam e correm 25% mais rápido', 1.7],
  colossal: ['Colossal', 'Inimigos maiores, com o dobro de vida', 1.8],
  enxame: ['Enxame', '60% mais inimigos, um pouco mais fracos', 1.6],
  elite: ['Nobreza', 'Todo grupo tem um inimigo de elite', 2]
};

// ---------- Personalização ----------
export const LOOK = {
  hair: ['Raspado', 'Curto', 'Moicano', 'Longo', 'Franja', 'Rabo de cavalo', 'Cacheado', 'Tranças'],
  hood: ['Sem capuz', 'Capuz', 'Meia máscara', 'Coroa de ossos', 'Chifres', 'Elmo', 'Coroa do trono', 'Coroa do Imperador'],
  cape: ['Sem capa', 'Capa rasgada', 'Cachecol', 'Manto longo', 'Asas partidas', 'Manto do monarca', 'Asas de serafim', 'Véu de estrelas', 'Manto em brasas', 'Asas de dragão', 'Asas do eclipse', 'Asas do Limiar', 'Manto do Imperador', 'Asas da Aurora', 'Manto dos Nomes', 'Asas de Espadas', 'Manto de Olhos', 'Asas do Sem Fim'],
  fit: ['Só a armadura', 'Terno de gala', 'Quimono da lua', 'Lobo fantasma', 'Arauto do gelo', 'Dragão carmesim', 'Natal sombrio', 'Rei das sombras', 'Senhor do Limiar', 'Imperador', 'Imperador em Farrapos', 'Imperador em Chamas', 'Filho da Origem', 'Sem Rank', 'Rei Reencarnado', 'Pele da Fera'],
  ws: ['A própria arma', 'Gelo eterno', 'Cerejeira', 'Trovão', 'Néon', 'Realeza', 'Eclipse', 'Chave do Limiar', 'Primeira luz', 'Rank riscado', 'Osso vivo', 'Linha vermelha', 'Vidro do Sem Fim'],
  au: ['Nenhuma', 'Selo do monarca', 'Tempestade', 'Jardim noturno', 'Eclipse', 'Círculo do Limiar', 'Chão em brasa', 'Aurora', 'Relógio dos ranks', 'Espadas em órbita', 'Olhos no chão', 'Coroa partida'],
  gate: ['Passo do portal', 'Queda do céu', 'Relâmpago', 'Revoada', 'Pétalas', 'Trono de sombras', 'Rasgo do Limiar', 'Amanhecer'],
  shc: ['Alma', 'Violeta', 'Carmesim', 'Ouro velho', 'Gelo', 'Rosa', 'Eclipse', 'Aurora'],
  mark: ['Nenhuma', 'Cicatriz', 'Pintura de guerra', 'Runas'],
  skin: ['#fbe0c8', '#f0c49a', '#d99f6c', '#b87a4a', '#8a5531', '#5c3620', '#a9c7c0', '#8f86b8'],
  hairc: ['#15181c', '#4a2f20', '#8a5a2a', '#d8a94a', '#e8e6e0', '#c23a2a', '#3a7ad8', '#8a4ad0', '#35c48f', '#f07ab0'],
  capec: ['#24333a', '#8f1f24', '#1f5a8a', '#2f6a44', '#5a3a8a', '#c98a1f', '#e8e2d2', '#101214', '#d8508a', '#16887a'],
  eye: ['#62f0c4', '#ff5238', '#ffc24d', '#7fc8ff', '#c79bff', '#ffffff', '#ff8ac0', '#a8f04a']
};
export const SHC = ['#62f0c4', '#b58cff', '#ff5a5a', '#ffd35a', '#a9ecff', '#ff9ad0', '#ff8a3a', '#fff0b0'];
// Requisito de cada visual: r = rank mínimo, g = preço em gems, a = conquista, w = boss da semana, re = quantas vezes renasceu, tr = venceu a primeira vida, fl = marca da história (flags do save), neo = só no mundo novo, nk = rank do mundo novo, x = época do ano
export const LOOK_REQ = {
  hood: { 2: { g: 60 }, 3: { r: 2 }, 4: { r: 4 }, 5: { g: 150 }, 6: { tr: 1 }, 7: { fl: 'coroa' } },
  cape: { 3: { g: 120 }, 4: { r: 6 }, 5: { r: 8 }, 6: { g: 1200 }, 7: { g: 700 }, 8: { r: 5 }, 9: { w: 1 }, 10: { re: 1 }, 11: { re: 2 }, 12: { fl: 'coroa' }, 13: { re: 3 }, 14: { fl: 'lista' }, 15: { g: 1600, neo: 1 }, 16: { g: 1100, neo: 1 }, 17: { nk: 29 } },
  mark: { 2: { g: 40 }, 3: { r: 3 } },
  fit: { 1: { g: 400 }, 2: { g: 500 }, 3: { g: 600 }, 4: { g: 600 }, 5: { g: 900 }, 6: { x: 'natal' }, 7: { re: 1 }, 8: { re: 2 }, 9: { fl: 'coroa' }, 10: { fl: 'queda' }, 11: { fl: 'ruina' }, 12: { fl: 'origem' }, 13: { fl: 'lista' }, 14: { g: 1800, neo: 1 }, 15: { g: 1300, neo: 1 } },
  ws: { 1: { g: 450 }, 2: { g: 450 }, 3: { g: 600 }, 4: { g: 600 }, 5: { g: 800 }, 6: { re: 1 }, 7: { re: 2 }, 8: { re: 3 }, 9: { a: 'h2' }, 10: { g: 900, neo: 1 }, 11: { g: 1200, neo: 1 }, 12: { nk: 19 } },
  au: { 1: { r: 7 }, 2: { g: 700 }, 3: { g: 600 }, 4: { re: 1 }, 5: { re: 2 }, 6: { fl: 'ruina' }, 7: { re: 3 }, 8: { a: 'q2' }, 9: { g: 1500, neo: 1 }, 10: { nk: 9 }, 11: { nk: 24 } },
  gate: { 1: { g: 250 }, 2: { g: 350 }, 3: { a: 's2' }, 4: { g: 300 }, 5: { re: 1 }, 6: { re: 2 }, 7: { re: 3 } },
  shc: { 1: { g: 200 }, 2: { g: 200 }, 3: { a: 'b2' }, 4: { g: 200 }, 5: { g: 200 }, 6: { re: 1 }, 7: { re: 3 } },
  banner: { 3: { r: 2 }, 4: { r: 1 }, 5: { r: 4 }, 6: { g: 80 }, 7: { r: 8 }, 8: { re: 1 }, 9: { re: 2 }, 10: { fl: 'ruina' }, 11: { re: 3 } },
  frame: { 1: { r: 5 }, 2: { g: 300 }, 3: { a: 's2' }, 4: { g: 300 }, 5: { re: 1 }, 6: { re: 2 }, 7: { re: 3 } },
  title: { 0: { g: 350 }, 1: { g: 350 }, 2: { g: 500 } }
};
export const FRAMES = ['Simples', 'Ouro real', 'Geleira', 'Sombria', 'Néon', 'Eclipse', 'Limiar', 'Aurora'];
// O que cada Renascer entrega, na ordem em que aparece na tela.
export const RE_GIFT = { 1: [['fit', 7], ['cape', 10], ['ws', 6], ['au', 4], ['gate', 5], ['frame', 5], ['banner', 8], ['shc', 6]], 2: [['fit', 8], ['cape', 11], ['ws', 7], ['au', 5], ['gate', 6], ['frame', 6], ['banner', 9]], 3: [['cape', 13], ['ws', 8], ['au', 7], ['gate', 7], ['frame', 7], ['banner', 11], ['shc', 7]] };
export const TITLES = ['Filho do Trovão', 'Flor da Meia-Noite', 'Estrela Cadente']; // à venda; os outros vêm das conquistas
// Efeito nas letras de cada título especial (classe de estilo em style.css)
export const TITLE_FX = { 'Caçador de Elite': 'prata', 'Orgulho Nacional': 'ouro', 'General Sombrio': 'sombra', 'Fim das Dinastias': 'brasa', Abissal: 'mar', 'O Segundo Caçador': 'vazio', Renascido: 'eclipse', 'Senhor do Limiar': 'limiar', Invasor: 'sangue', 'Quebra-Coroas': 'brasa', 'Dono do Trono': 'trono', Imperador: 'imperio', 'O Que Restou': 'cinza', 'Quebra-Generais': 'sangue', 'Fim da Ruína': 'ruina', 'Três Vezes Nascido': 'aurora', 'Dois de Uma Vez': 'raio', 'Mais Velho que a Noite': 'astro', 'O Começo': 'origem', 'Sem Rank': 'semrank', 'Campeão deste Mundo': 'ouro', 'Forjado Junto': 'aurora', 'Mestre de Estilo': 'raio', Desbravador: 'limiar', 'Carrasco de Deuses': 'brasa', 'Comandante da Legião': 'sombra', 'Senhor das Torres': 'ouro', 'O Nada Olhou Primeiro': 'vazio', 'Lenda da Semana': 'ouro', 'Filho do Trovão': 'raio', 'Flor da Meia-Noite': 'flor', 'Estrela Cadente': 'astro',
  // mundo novo
  'Zé Ninguém': 'poeira', 'O Que Voltou': 'galho', 'Boca Cheia': 'mordida', 'Mão de Ouro': 'pepita', 'Nome Proibido': 'proibido', 'Milenar': 'milenar', 'Sem Limite': 'semlimite', 'Algoz de Reis': 'algoz', 'Soberano de Nada': 'soberano', 'Eterno': 'eterno', 'O Que Não Termina': 'semfim', 'Regicida': 'regicida', 'Sem Rancor': 'perdao', 'Fome sem Nome': 'fome', 'Fim da Cadeia': 'cadeia', 'Estômago de Estrelas': 'estomago', 'Pé no Fundo': 'fundo', 'Sem Fundo': 'semfundo', 'Dono da Mina': 'veio', 'Quebra-Titãs': 'tita', 'O Procurado': 'cartaz', 'Sonho Ruim': 'sonho', 'Antiquário': 'patina', 'O Acervo': 'acervo', 'Mão Divina': 'divino', 'Armário dos Deuses': 'panteao', 'Pau para Toda Obra': 'madeira', 'Incontornável': 'selo', 'Veterano': 'aco', 'Ainda Aqui': 'aindaaqui' };
export const EMBLEMS = ['lobo', 'coroa', 'cranio', 'chama', 'olho', 'lua', 'espadas', 'corvo', 'raio', 'rosa'];
export const BANNERS = [
  ['Noite de caça', '#12313a', '#0b161b', '#62f0c4'], ['Sangue e ferro', '#6a1a1c', '#1d0c0e', '#ff8a6a'], ['Alvorada', '#c9672f', '#4a1f3a', '#ffe0a0'],
  ['Geleira', '#2f7a9a', '#123044', '#e0f8ff'], ['Floresta velha', '#3a6a35', '#13251a', '#d8f0a0'], ['Ouro da guilda', '#a8781f', '#3a240c', '#fff0c0'],
  ['Vinho', '#6a2a5a', '#241026', '#ffc0e0'], ['O Nada', '#ece7da', '#b8b2a2', '#15181c'],
  ['Eclipse', '#3a1a10', '#0c0608', '#ff9a4a'], ['O Limiar', '#4a3fa0', '#12123a', '#e6dcff'], ['Cinzas do trono', '#5a2418', '#120808', '#ff9a4a'], ['Aurora', '#ffd9a0', '#8a5ac0', '#2a1838']
];

// ---------- Missões e conquistas ----------
export const QUESTS = {
  kill: ['Abata {n} inimigos', [60, 120, 200], 15], portal: ['Conclua {n} portais', [2, 3, 5], 20], shadow: ['Desperte ou absorva {n} sombras', [1, 2, 3], 15],
  skill: ['Use {n} habilidades', [30, 60, 90], 10], perfect: ['Faça {n} esquivas perfeitas', [5, 10, 15], 15], floor: ['Vença {n} andares de castelo', [5, 10, 15], 20],
  upgrade: ['Aprimore equipamentos {n} vezes', [2, 4, 6], 10], coop: ['Conclua {n} portal em grupo', [1, 1, 2], 30]
};
// Missões da semana: três por vez, iguais para todos.
export const WEEKLY = {
  kill: ['Abata {n} inimigos', 1200], portal: ['Conclua {n} portais', 20], shadow: ['Desperte ou absorva {n} sombras', 12], skill: ['Use {n} habilidades', 400],
  perfect: ['Faça {n} esquivas perfeitas', 60], floor: ['Vença {n} andares de castelo', 60], upgrade: ['Aprimore equipamentos {n} vezes', 15], boss: ['Derrote {n} bosses', 25]
};
export const WEEK_PAY = { quest: 60, bonus: 120, boss: 80 };
// Boss da semana: a luta é nivelada, todos entram com a mesma força. Vale a habilidade.
export const WEEK_ORDER = ['senhororc', 'corvoz', 'leviataz', 'rainhaesc', 'arcanjoz', 'reisapo', 'furia', 'olhoz', 'hidraf', 'caosz', 'dragaogel', 'imperador', 'banshee', 'fenixz', 'reiesp', 'semnome', 'cobra', 'arauto', 'monarcac', 'golem', 'raizes', 'dragaonada', 'primeiro'];
export const WEEK_TIER = 3;
export const ACHS = [
  ['k1', 'Primeiro sangue', 'Abata 50 inimigos', 'kills', 50, 20, 'Novato'], ['k2', 'Ceifador', 'Abata 1.000 inimigos', 'kills', 1000, 80, 'Ceifador'],
  ['k3', 'Lenda dos mil portões', 'Abata 10.000 inimigos', 'kills', 10000, 250, 'Praga dos Portões'], ['b1', 'Mata-reis', 'Derrote 10 bosses', 'bosses', 10, 40, 'Mata-reis'],
  ['b2', 'Fim das dinastias', 'Derrote 100 bosses', 'bosses', 100, 200, 'Fim das Dinastias'], ['s1', 'Eles atendem', 'Desperte 5 sombras', 'awake', 5, 40, 'Voz dos Mortos'],
  ['s2', 'Exército particular', 'Desperte 40 sombras', 'awake', 40, 160, 'General Sombrio'], ['p1', 'Intocável', 'Faça 25 esquivas perfeitas', 'perfect', 25, 40, 'Intocável'],
  ['p2', 'Dança com lâminas', 'Faça 300 esquivas perfeitas', 'perfect', 300, 160, 'Dançarino'], ['c1', 'Subindo a escada', 'Vença 30 andares de castelo', 'floors', 30, 60, 'Escalador'],
  ['c2', 'Dono do castelo', 'Vença 200 andares de castelo', 'floors', 200, 220, 'Castelão'], ['g1', 'Ferreiro amador', 'Faça 5 fusões', 'fuses', 5, 50, 'Ferreiro'],
  ['r1', 'Gente grande', 'Alcance o rank B', 'rank', 3, 80, 'Caçador de Elite'], ['r2', 'Nível nacional', 'Alcance o rank S', 'rank', 5, 200, 'Orgulho Nacional'],
  ['r3', 'O segundo caçador', 'Alcance o rank N', 'rank', 8, 500, 'O Segundo Caçador'], ['m1', 'Ninguém caça só', 'Conclua 5 partidas em grupo', 'coop', 5, 60, 'Companheiro'],
  ['m2', 'Coração de guilda', 'Levante aliados 20 vezes', 'revives', 20, 120, 'Anjo da Guarda'], ['a1', 'Olhou de volta', 'Chegue à profundidade 25 do Abismo', 'abyss', 25, 150, 'Abissal'],
  ['k4', 'Extinção', 'Abata 50.000 inimigos', 'kills', 50000, 500, 'Extinção'], ['b3', 'Carrasco de deuses', 'Derrote 500 bosses', 'bosses', 500, 400, 'Carrasco de Deuses'],
  ['s3', 'A legião inteira', 'Desperte 150 sombras', 'awake', 150, 300, 'Comandante da Legião'], ['p3', 'Já não estava lá', 'Faça 1.000 esquivas perfeitas', 'perfect', 1000, 300, 'Miragem'],
  ['c3', 'Vista de cima', 'Vença 600 andares de castelo', 'floors', 600, 350, 'Senhor das Torres'], ['g2', 'Mestre da bigorna', 'Faça 40 fusões', 'fuses', 40, 200, 'Mestre Ferreiro'],
  ['a2', 'O Nada piscou', 'Chegue à profundidade 50 do Abismo', 'abyss', 50, 400, 'O Nada Olhou Primeiro'], ['m3', 'Guilda de verdade', 'Conclua 50 partidas em grupo', 'coop', 50, 250, 'Líder de Guilda'],
  ['w1', 'Alvo da semana', 'Vença 1 boss da semana', 'weeks', 1, 80, 'Caçador da Semana'], ['w2', 'Agenda cheia', 'Vença 8 bosses da semana', 'weeks', 8, 300, 'Lenda da Semana'],
  ['l1', 'Colecionador', 'Tenha 30 equipamentos diferentes', 'col', 30, 200, 'Colecionador'], ['t1', 'Sem hora para dormir', 'Cace por 10 horas', 'time', 36000, 150, 'Incansável'],
  ['x1', 'De volta ao começo', 'Renasça pela primeira vez', 're', 1, 500, 'Renascido'], ['x2', 'A porta abre para você', 'Vença o Guardião e renasça pela segunda vez', 're', 2, 1000, 'Senhor do Limiar'],
  ['o1', 'A outra margem', 'Atravesse para o Outro Lado', 'rank', 9, 600, 'Invasor'], ['o2', 'Três coroas no chão', 'Vença três senhores do Outro Lado', 'rank', 12, 900, 'Quebra-Coroas'],
  ['n1', 'Durma com um olho aberto', 'Vença 10 Pesadelos', 'night', 10, 120, 'Insone'], ['n2', 'Devorador de pesadelos', 'Vença 100 Pesadelos', 'night', 100, 500, 'Devorador de Pesadelos'],
  ['n3', 'Arsenal que respira', 'Tenha 5 armas vivas diferentes', 'live', 5, 400, 'Domador de Horrores'],
  ['o3', 'Só um de nós', 'Vença a sua primeira vida', 'trono', 1, 2000, 'Dono do Trono'],
  ['e1', 'O mundo de joelhos', 'Seja coroado Imperador', 'coroa', 1, 800, 'Imperador'], ['e2', 'Três e sete', 'Sobreviva à Queda', 'queda', 1, 800, 'O Que Restou'],
  ['e3', 'Eles achavam que você morreu', 'Recupere três pedaços da coroa', 'pieces', 3, 1000, 'Quebra-Generais'], ['e4', 'O império de pé', 'Derrote a Ruína', 'ruina', 1, 2500, 'Fim da Ruína'],
  ['x3', 'Mais uma vez, inteiro', 'Renasça pela terceira vez', 're', 3, 1500, 'Três Vezes Nascido'], ['f1', 'Um para cada mão', 'Vença 6 portais fundidos', 'fused', 6, 500, 'Dois de Uma Vez'],
  ['o4', 'Antes das estrelas', 'Chegue ao Céu por Nascer', 'ori', 2, 1200, 'Mais Velho que a Noite'], ['o5', 'A primeira porta', 'Vença a Origem', 'origem', 1, 4000, 'O Começo'],
  ['l2', 'Museu do fim do mundo', 'Tenha 70 equipamentos diferentes', 'col', 70, 600, 'Curador'],
  ['u1', 'Quem é que bateu?', 'Vença o Recrutador', 'ult', 1, 1000, 'Recusou a Vaga'], ['u2', 'Três perguntas na mesa', 'Chegue ao Coliseu dos Ω', 'ult', 3, 1600, 'Campeão deste Mundo'],
  ['u3', 'Ninguém mais mede você', 'Vença o Número Um', 'lista', 1, 5000, 'Sem Rank'],
  ['h1', 'Ela abriu os olhos', 'Desperte uma arma', 'aw', 1, 150, 'Despertador'], ['h2', 'A forma verdadeira', 'Leve uma arma até a quinta forma', 'aw', 5, 900, 'Forjado Junto'],
  ['v1', 'Do meu jeito', 'Evolua uma habilidade', 'evo', 1, 150, ''], ['v2', 'Escola própria', 'Evolua 6 habilidades', 'evo', 6, 600, 'Mestre de Estilo'],
  ['q1', 'Não era só um portal', 'Vença 10 Caçadas, Fugas ou Expedições', 'miss', 10, 200, 'Aventureiro'], ['q2', 'Mapa sem canto escuro', 'Vença 80 Caçadas, Fugas ou Expedições', 'miss', 80, 800, 'Desbravador'],
  // Só do mundo novo: aparecem depois da reencarnação. O tipo começa com 7: (achVal em rules.js).
  ['z1', 'Primeiro passo', 'Chegue ao nível 25 no mundo novo', '7:lvl', 25, 100, 'Zé Ninguém'], ['z2', 'Eles aprenderam o seu nome', 'Chegue ao nível 100 no mundo novo', '7:lvl', 100, 300, 'Nome Proibido'],
  ['z3', 'Quatro dígitos', 'Chegue ao nível 1.000 no mundo novo', '7:lvl', 1000, 1500, 'Milenar'], ['z4', 'Ninguém contou até aqui', 'Chegue ao nível 5.000 no mundo novo', '7:lvl', 5000, 5000, 'Sem Limite'],
  ['z5', 'De novo no topo', 'Alcance o rank Algoz I', '7:rk', 10, 400, 'Algoz de Reis'], ['z6', 'Sem trono e sem igual', 'Alcance o rank Soberano I', '7:rk', 20, 1000, 'Soberano de Nada'], ['z7', 'Depois do Divino', 'Alcance o rank Eterno I', '7:rk', 30, 2500, 'Eterno'], ['z8', 'Não termina', 'Alcance o rank Eterno L', '7:rk', 79, 8000, 'O Que Não Termina'],
  ['z9', 'Um a menos', 'Vença o primeiro traidor', '7:king', 1, 200, 'O Que Voltou'], ['za', 'Todos de joelhos', 'Vença os seis traidores', '7:king', 6, 1500, 'Regicida'], ['zb', 'Você nem olhou', 'Passe reto por três traidores', '7:pass', 3, 600, 'Sem Rancor'],
  ['zc', 'Boca cheia', 'Devore 10 poderes diferentes', '7:pw', 10, 200, 'Boca Cheia'], ['zd', 'Fome sem nome', 'Devore 50 poderes diferentes', '7:pw', 50, 900, 'Fome sem Nome'], ['ze', 'Não sobrou nenhum', 'Devore 100 poderes diferentes', '7:pw', 100, 3000, 'Fim da Cadeia'], ['zf', 'Cinco estrelas no estômago', 'Leve 5 poderes até cinco estrelas', '7:star', 5, 1200, 'Estômago de Estrelas'],
  ['zg', 'Lá embaixo', 'Vença a ameaça 100 no Abismo', '7:abismo', 100, 400, 'Pé no Fundo'], ['zh', 'Mais fundo que o fundo', 'Vença a ameaça 1.000 no Abismo', '7:abismo', 1000, 3000, 'Sem Fundo'],
  ['zi', 'Patrão do Capataz', 'Quebre 200 veios de ouro', '7:veins', 200, 250, 'Mão de Ouro'], ['zj', 'A mina é sua', 'Quebre 3.000 veios de ouro', '7:veins', 3000, 1200, 'Dono da Mina'],
  ['zk', 'Pedreira', 'Vença a ameaça 150 nos Colossos', '7:colosso', 150, 500, 'Quebra-Titãs'], ['zl', 'Lista de procurados', 'Vença a ameaça 300 nas Caçadas', '7:caca', 300, 900, 'O Procurado'], ['zm', 'Dorme com ele', 'Vença a ameaça 500 no Pesadelo', '7:pesadelo', 500, 1500, 'Sonho Ruim'],
  ['zn', 'Metade do museu', 'Ache 40 peças diferentes do mundo novo', '7:col', 40, 500, 'Antiquário'], ['zo', 'Museu inteiro', 'Ache todas as 78 peças do mundo novo', '7:col', 78, 3000, 'O Acervo'], ['zp', 'Mão divina', 'Ache uma peça Divina', '7:div', 1, 800, 'Mão Divina'], ['zq', 'Armário dos deuses', 'Tenha 20 peças diferentes em Divino', '7:div', 20, 5000, 'Armário dos Deuses'],
  ['zr', 'Pau para toda obra', 'Entregue 50 encomendas', '7:jobs', 50, 300, 'Pau para Toda Obra'], ['zs', 'Quinhentas entregas', 'Entregue 500 encomendas', '7:jobs', 500, 2000, 'Incontornável'],
  ['zt', 'Rotina', 'Vença 200 lutas no mundo novo', '7:wins', 200, 400, 'Veterano'], ['zu', 'Ainda aqui', 'Vença 3.000 lutas no mundo novo', '7:wins', 3000, 4000, 'Ainda Aqui']
];
export const NEO_ETER = { daily: 8, quest: 30, boss: 80 }; // no mundo novo as missões pagam éter no lugar da essência antiga

// ---------- História ----------
// Cenas curtas: art = [bioma, figura]. Aparecem uma vez cada (flags do save) e podem ser revistas na tela de Memórias.
export const STORY = {
  re1: { t: 'A segunda vida', art: [8, 'hero'], L: ['Você fecha os olhos no topo do mundo.', 'Acorda no rank E, com uma faca enferrujada na mão.', 'As sombras ainda respondem ao seu chamado.', 'Mas alguém ficou para trás. Sentado. Esperando.'] },
  limiar: { t: 'O Limiar', art: [27, 'guardiao'], L: ['Entre uma vida e a outra existe uma ponte.', 'Na primeira vez você passou por ela dormindo.', 'Desta vez, o dono da ponte está acordado.'] },
  re2: { t: 'A terceira vida', art: [27, 'guardiao'], L: ['O Guardião se ajoelha e entrega a chave.', '“Ninguém volta duas vezes”, ele diz. “Então vou com você.”', 'O Guardião do Limiar agora é a sua sombra.'] },
  o9: { t: 'O último portal não fecha', art: [9, 'perdido'], L: ['Você vence o Nada, e o portal continua aberto.', 'Do lado de lá, alguém acende uma luz.', 'Não é uma caverna. É uma casa. Eles moram aqui.', 'E, quando veem você, correm.'] },
  o10: { t: 'Mercado dos Ossos', art: [10, 'mercador'], L: ['“Você demorou”, diz a Capitã, no chão. “Ele já sentou no trono.”', 'No mercado se vende de tudo: dentes, nomes, horas de sono.', 'O Mercador tem uma lista. O seu nome aparece duas vezes.'] },
  o11: { t: 'Mar de Vidro', art: [11, 'rainhar'], L: ['“Um de vocês já me pagou”, ri o Mercador. “Adivinha qual.”', 'Depois do mercado a água não mexe. O reflexo, sim.', 'O seu pisca um pouco depois de você.'] },
  o12: { t: 'Cidade Invertida', art: [12, 'arqverd'], L: ['O espelho racha e mostra o primeiro portal do mundo.', 'A mão que o abriu usava a sua luva.', 'Lá em cima, o Arquiteto voltou a trabalhar. Alguém encomendou mais.'] },
  o13: { t: 'O Trono Vazio', art: [13, 'voce'], L: ['“Eu só desenho”, diz o Arquiteto. “Quem pediu foi você. O primeiro.”', 'A vida que você deixou para trás não acabou. Ela ficou aqui.', 'Os portais nunca foram uma invasão.', 'Eram alguém tentando voltar para casa.'] },
  coroa: { t: 'A Coroação', film: 'coroa', art: [13, 'hero'], L: [] },
  queda: { t: 'A Queda', film: 'queda', art: [18, 'ruina'], L: [] },
  re3: { t: 'O terceiro Renascer', film: 're3', art: [21, 'hero'], L: [] },
  final: { t: 'A última porta', film: 'final', art: [21, 'origem'], L: [] },
  batida: { t: 'Alguém bateu', film: 'batida', art: [22, 'recrutador'], L: [] },
  o23: { t: 'A Estrada que Anda', art: [23, 'fomeestrada'], L: ['“Você podia só ter aceitado”, diz o Recrutador, juntando os papéis.', 'Na pasta dele há milhares de fichas. Um mundo em cada uma.', 'Todos os carimbos apontam para a mesma estrada.', 'Ela já está andando quando você chega.'] },
  o24: { t: 'O Arquivo dos Ranks', art: [24, 'arquivista'], L: ['A estrada termina numa porta de biblioteca.', 'Aqui guardam todo caçador que já existiu, em ordem de letra.', 'A gaveta do E tem a sua foto. Você era tão pequeno.', 'E alguém está escrevendo a sua página agora.'] },
  o25: { t: 'O Coliseu dos Ω', art: [25, 'campeaz'], L: ['“Eu só anoto”, diz o Arquivista. “Quem decide assiste.”', 'Debaixo do Arquivo há aplausos.', 'Os mais fortes de cada mundo lutam lá, todo dia, até esquecerem por quê.', 'O portão abre. O seu nome já está no placar.'] },
  o26: { t: 'O Trono dos Juízes', art: [26, 'numeroum'], L: ['A Campeã larga a espada. “Me lembrei. Tinha um rio perto de casa.”', 'A plateia fica em silêncio pela primeira vez.', 'Lá em cima, três cadeiras. Duas ocupadas.', 'Na do meio, alguém conta em voz alta. Só sabe um número.'] },
  lista: { t: 'O fim da lista', film: 'lista', art: [26, 'numeroum'], L: [] },
  velho: { t: 'O tempo passa', film: 'velho', art: [13, 'hero'], sub: 'O último dia do rei', L: [] },
  traicao: { t: 'A traição', film: 'traicao', art: [28, 'vesga'], sub: 'Depois de vencer, no trono', L: [] },
  trono7: { t: 'A cadeira', film: 'trono7', art: [33, 'caim'], sub: 'O fim do caminho de volta', L: [] },
  fim: { t: 'Dono do Trono', art: [13, 'hero'], L: ['Ele baixa a arma primeiro. Sorri com o seu sorriso.', 'As portas das casas se abrem, devagar. Ninguém corre.', 'O trono está livre. Os portais também.', 'Pela primeira vez, só existe um de você.'] }
};

// ---------- As Coroas ----------
// Escolhida no terceiro Renascer. Muda o jeito de jogar da quarta vida inteira.
export const CROWNS = {
  sombras: { n: 'Coroa das Sombras', c: '#8a6aff', q: 'O exército luta. Você manda.', d: ['+2 vagas para sombras em campo', 'As sombras atacam 45% mais rápido e batem 60% mais forte', 'Quem você abate pode levantar na hora, de graça, por alguns segundos'] },
  lamina: { n: 'Coroa da Lâmina', c: '#5fe0ff', q: 'Ninguém acerta o que não vê.', d: ['+25% de velocidade de ataque e +2 cargas de esquiva', 'Toda esquiva corta quem estiver no caminho', 'Esquiva perfeita: 3 segundos batendo em dobro'] },
  ruina: { n: 'Coroa da Ruína', c: '#ff6a3a', q: 'Um golpe só. Do jeito certo.', d: ['+45% de vida e +20% de dano', 'O terceiro golpe racha o chão', 'Quanto menos vida você tem, mais forte bate (até +60%)'] }
};
export const CROWN_SWAP = 500; // gems para trocar de Coroa
// Forma de Imperador: fica mais forte a cada pedaço da coroa. [nome, o que muda]
export const FORM = [['Forma de Imperador', 'Golpes lançam luas douradas'], ['Primeiro pedaço', 'Dura 2 segundos a mais'], ['Segundo pedaço', 'As luas atravessam tudo'], ['Terceiro pedaço', 'Cura enquanto dura'], ['Quarto pedaço', 'Cada esquiva solta um decreto'], ['Coroa inteira', 'Termina com o céu caindo na arena']];

export const SERVERS = [
  { id: 'alvorada', n: 'Alvorada', d: 'Para quem está começando' },
  { id: 'crepusculo', n: 'Crepúsculo', d: 'Portais de rank médio' },
  { id: 'eclipse', n: 'Eclipse', d: 'Caçadores experientes' }
];
export const PHRASES = ['Bora!', 'Me ajuda!', 'Boa!', 'Espera aí', 'Foco no boss!', 'Desculpa', 'Mais uma?', 'Valeu!'];

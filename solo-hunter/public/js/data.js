// Tabelas do jogo. Nada aqui depende de tela: o servidor usa o mesmo arquivo.

export const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'G', 'N'];
export const RANK_COL = ['#8fa3a0', '#6cc04a', '#3fa7e8', '#a071f0', '#ff9036', '#ff4a3d', '#ff5fa8', '#ffc83d', '#fff6df'];
export const RANK_LVL = [1, 8, 16, 26, 38, 52, 68, 86, 105];
export const TEAM_SLOTS = [1, 2, 3, 3, 4, 4, 5, 5, 6];
export const MAX_LVL = 130;

// Curvas por tier (E..N). O motor interpola entre elas para castelos e abismo.
export const MOB_HP = [62, 320, 900, 2150, 4600, 9600, 20000, 40000, 76000];
export const MOB_ATK = [17, 52, 104, 178, 300, 500, 860, 1450, 2350];
export const DEF_K = [22, 42, 74, 120, 195, 315, 510, 830, 1350];
export const RUN_CASH = [90, 420, 1400, 4200, 12500, 36000, 100000, 280000, 780000];
export const RUNS_PER_RANK = [5, 8, 10, 11, 12, 13, 14, 15, 15];
export const SHADOW_ATK = [7, 19, 34, 60, 104, 180, 310, 540, 900];

export const curve = (arr, t) => {
  if (t <= 0) return arr[0] * Math.pow(arr[1] / arr[0], t);
  const n = arr.length - 1;
  if (t >= n) return arr[n] * Math.pow(arr[n] / arr[n - 1], t - n);
  const i = Math.floor(t);
  return arr[i] * Math.pow(arr[i + 1] / arr[i], t - i);
};

// do 105 em diante cada nível pesa mais: a reta final até o Renascer é uma jornada
const expBase = l => Math.round(40 + 24 * l + 4.2 * l * l);
export const expNeed = l => Math.round(expBase(l) * (l < 105 ? 1 : 1.2 + (l - 105) * 0.11));
// EXP de uma partida completa: o bastante para cruzar o rank em N partidas.
export const RUN_EXP = RANK_LVL.map((lo, t) => {
  const hi = RANK_LVL[t + 1] || MAX_LVL;
  let s = 0;
  for (let l = lo; l < hi; l++) s += expBase(l);
  return Math.round(s / RUNS_PER_RANK[t]);
});

// ---------- Armas ----------
export const CLASSES = {
  espada:  { n: 'Espada',  range: 64,  arc: 2.2, rate: 1.7,  mult: 1.0,  tip: 'Equilibrada' },
  adaga:   { n: 'Adaga',   range: 50,  arc: 1.7, rate: 2.7,  mult: 0.62, crit: 12, tip: 'Rápida, muito crítico' },
  katana:  { n: 'Katana',  range: 68,  arc: 1.9, rate: 2.0,  mult: 0.9,  critd: 35, tip: 'Críticos devastadores' },
  foice:   { n: 'Foice',   range: 80,  arc: 3.6, rate: 1.1,  mult: 1.38, tip: 'Arco enorme' },
  lanca:   { n: 'Lança',   range: 104, arc: 0.7, rate: 1.45, mult: 1.16, line: 1, tip: 'Longo alcance, atravessa' },
  marreta: { n: 'Marreta', range: 66,  arc: 2.6, rate: 0.95, mult: 1.78, knock: 2.6, tip: 'Lenta, empurra' }
};
const W = (k, n, r, cls, atk, price, c1, c2, src) => ({ k, t: 'w', n, r, cls, atk, price, c1, c2, src });
const A = (k, n, r, def, price, c1, c2, src) => ({ k, t: 'a', n, r, def, price, c1, c2, src });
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
  A('monarcaa', 'Armadura do Monarca', 8, 1310, 5400000, '#3a2a5c', '#120c1e', 'Torre do Nada')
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
  { n: 'Regalia do Monarca', p: ['punhais', 'monarcaa', 'coroam', 'relogio'], b2: { shadow: 25 }, b3: { atk: 15, shadow: 25 } }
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
// x: golpes por uso num mesmo alvo. rt: quanto acelera as ondas e o boss, em %, medido no nível 5.
export const SKILLS = {
  giro:     { n: 'Corte Giratório', lvl: 1, cd: 6, m: 2.0, x: 1.25, rt: [21, 25], tag: 'Em volta de você', d: 'Gira a lâmina e acerta tudo ao redor.', col: '#ffd9a0' },
  estocada: { n: 'Estocada Sombria', lvl: 4, cd: 8, m: 2.6, x: 1, rt: [19, 21], tag: 'Em linha', d: 'Avança em linha, atravessando inimigos sem levar dano.', col: '#62f0c4' },
  laminas:  { n: 'Lâminas Espectrais', lvl: 8, cd: 9, m: 0.95, x: 6, rt: [31, 48], tag: 'Persegue alvos', d: 'Dispara 6 lâminas que perseguem alvos.', col: '#7fd8ff' },
  nova:     { n: 'Nova Gélida', lvl: 14, cd: 13, m: 1.7, x: 1, rt: [15, 11], tag: 'Congela em volta', d: 'Explosão de gelo que congela por 1,6 s.', col: '#b7ecff' },
  solar:    { n: 'Pilar Solar', lvl: 20, cd: 13, m: 4, x: 1.52, rt: [36, 38], tag: 'Área e cura', d: 'Um pilar de luz esmaga o inimigo mais forte e deixa um chão sagrado que queima os inimigos e cura o grupo.', col: '#ffc83d' },
  chuva:    { n: 'Chuva de Espadas', lvl: 28, cd: 14, m: 1.05, x: 9, rt: [43, 54], tag: 'Vários alvos', d: '9 espadas caem sobre os inimigos.', col: '#fff0c9' },
  passo:    { n: 'Passo do Vazio', lvl: 38, cd: 12, m: 1.5, x: 1, rt: [34, 47], tag: 'Crítico certo', d: 'Surge atrás de até 4 inimigos e corta cada um com crítico.', col: '#b58cff' },
  buraco:   { n: 'Buraco Negro', lvl: 50, cd: 18, m: 0.8, x: 10, rt: [36, 32], tag: 'Puxa e prende', d: 'Puxa e esmaga inimigos por 3 s.', col: '#8a6bff' },
  tempestade: { n: 'Coração da Tempestade', lvl: 24, cd: 14, m: 0.62, x: 9, rt: [38, 34], tag: 'Raios em volta', d: 'Por 5 s, raios caem sozinhos nos inimigos perto de você.', col: '#8fd0ff' },
  contra:   { n: 'Contra-ataque', lvl: 33, cd: 10, m: 5.2, x: 1, rt: [20, 34], tag: 'Na hora certa', d: 'Postura de 1,1 s. Se te acertarem, você não sofre nada e devolve um corte devastador.', col: '#ff8a5a' },
  ecos:     { n: 'Ecos do Caçador', lvl: 58, cd: 22, m: 0.42, x: 14, rt: [34, 44], tag: 'Dois clones', d: 'Dois reflexos seus lutam ao seu lado por 9 s.', col: '#7fe0c8' },
  dragao:   { n: 'Dragão Espectral', lvl: 80, cd: 24, m: 6.5, x: 1.5, rt: [48, 52], tag: 'Corredor enorme', d: 'Um dragão de sombra atravessa a arena e deixa fogo no caminho.', col: '#5affc8' },
  frenesi:  { n: 'Frenesi', lvl: 65, cd: 20, m: 0, x: 0, rt: [27, 37], tag: 'Reforço e cura', d: 'Por 8 s, ataca duas vezes mais rápido e cada golpe cura você.', col: '#ff5a4a' }
};
// Habilidades aposentadas: quem tinha recebe a nova no mesmo nível e no mesmo espaço.
export const SKILL_OLD = { egide: 'solar' };
export const SKILL_MAX = 10;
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
  { n: 'O Nada', f1: '#d9d5cb', f2: '#cbc6ba', edge: '#f4f1e8', glow: '#111417', sky: ['#f7f4ec', '#b9b4a8'], prop: 'shard', dust: '#1a1d21' }
];

// ---------- Inimigos ----------
// ai: chase, charge, shoot, cast, bomb, hop, dive, slam
const M = (n, ai, spr, o = {}) => ({ n, ai, spr, hp: 1, atk: 1, spd: 62, r: 13, s: 1, ...o });
const hum = o => ({ f: 'hum', ...o });
export const MOBS = {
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
  tecelao: M('Tecelão do Nada', 'cast', hum({ skin: '#1a1d21', cloth: '#3a2a5c', hood: 1, wpn: 'cajado', void: 1 }), { hp: 1.2, spd: 58 })
};
export const PORTAL_MOBS = [
  ['goblin', 'goblinarq', 'morcego', 'goblinsup'], ['lobo', 'sapo', 'vespa', 'tigre'], ['orc', 'escorpiao', 'xama', 'minotauro'],
  ['cavesp', 'caveira', 'cultista', 'fenix'], ['logelo', 'geladinho', 'dragaogelo', 'tita'], ['paladino', 'querubim', 'anjo', 'deuscor'],
  ['cinzento', 'brasa', 'serafim', 'avatar'], ['vaga', 'jardineiro', 'semente', 'estatua'], ['eco1', 'eco2', 'eco4', 'eco3']
];

// ---------- Bosses ----------
// p1/p2: padrões [nome, args]. aura: bônus passivo quando a sombra está na equipe.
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
    ttl: 'Reprova mais do que aprova', r: 22, s: 1.9, spd: 84, p1: [['dash', 2], ['fan', 5], ['slam']], p2: [['leap', 2], ['ring', 14], ['cross', 3]] })
};
export const PORTAL_BOSS = [['rainha', 'goarcano', 'golem'], ['cobra', 'jacare', 'reisapo'], ['senhororc', 'banshee', 'rainhaesc'], ['reiesp', 'hidraf', 'corvoz'], ['leviataz', 'furia', 'dragaogel'], ['arcanjoz', 'caosz', 'olhoz'], ['imperador', 'arauto', 'fenixz'], ['semnome', 'raizes'], ['primeiro', 'dragaonada', 'monarcac']];
// arma, arma, armadura, relíquia
export const PORTAL_DROPS = SETS.slice(0, 9).map(z => z.p);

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
  hood: ['Sem capuz', 'Capuz', 'Meia máscara', 'Coroa de ossos', 'Chifres', 'Elmo'],
  cape: ['Sem capa', 'Capa rasgada', 'Cachecol', 'Manto longo', 'Asas partidas', 'Manto do monarca', 'Asas de serafim', 'Véu de estrelas', 'Manto em brasas', 'Asas de dragão'],
  fit: ['Só a armadura', 'Terno de gala', 'Quimono da lua', 'Lobo fantasma', 'Arauto do gelo', 'Dragão carmesim', 'Natal sombrio', 'Rei das sombras'],
  ws: ['A própria arma', 'Gelo eterno', 'Cerejeira', 'Trovão', 'Néon', 'Realeza'],
  au: ['Nenhuma', 'Selo do monarca', 'Tempestade', 'Jardim noturno'],
  gate: ['Passo do portal', 'Queda do céu', 'Relâmpago', 'Revoada', 'Pétalas'],
  shc: ['Alma', 'Violeta', 'Carmesim', 'Ouro velho', 'Gelo', 'Rosa'],
  mark: ['Nenhuma', 'Cicatriz', 'Pintura de guerra', 'Runas'],
  skin: ['#fbe0c8', '#f0c49a', '#d99f6c', '#b87a4a', '#8a5531', '#5c3620', '#a9c7c0', '#8f86b8'],
  hairc: ['#15181c', '#4a2f20', '#8a5a2a', '#d8a94a', '#e8e6e0', '#c23a2a', '#3a7ad8', '#8a4ad0', '#35c48f', '#f07ab0'],
  capec: ['#24333a', '#8f1f24', '#1f5a8a', '#2f6a44', '#5a3a8a', '#c98a1f', '#e8e2d2', '#101214', '#d8508a', '#16887a'],
  eye: ['#62f0c4', '#ff5238', '#ffc24d', '#7fc8ff', '#c79bff', '#ffffff', '#ff8ac0', '#a8f04a']
};
export const SHC = ['#62f0c4', '#b58cff', '#ff5a5a', '#ffd35a', '#a9ecff', '#ff9ad0'];
// Requisito de cada visual: r = rank mínimo, g = preço em gems, a = conquista, w = boss da semana, re = Renascer, x = época do ano
export const LOOK_REQ = {
  hood: { 2: { g: 60 }, 3: { r: 2 }, 4: { r: 4 }, 5: { g: 150 } },
  cape: { 3: { g: 120 }, 4: { r: 6 }, 5: { r: 8 }, 6: { g: 1200 }, 7: { g: 700 }, 8: { r: 5 }, 9: { w: 1 } },
  mark: { 2: { g: 40 }, 3: { r: 3 } },
  fit: { 1: { g: 400 }, 2: { g: 500 }, 3: { g: 600 }, 4: { g: 600 }, 5: { g: 900 }, 6: { x: 'natal' }, 7: { re: 1 } },
  ws: { 1: { g: 450 }, 2: { g: 450 }, 3: { g: 600 }, 4: { g: 600 }, 5: { g: 800 } },
  au: { 1: { r: 7 }, 2: { g: 700 }, 3: { g: 600 } },
  gate: { 1: { g: 250 }, 2: { g: 350 }, 3: { a: 's2' }, 4: { g: 300 } },
  shc: { 1: { g: 200 }, 2: { g: 200 }, 3: { a: 'b2' }, 4: { g: 200 }, 5: { g: 200 } },
  banner: { 3: { r: 2 }, 4: { r: 1 }, 5: { r: 4 }, 6: { g: 80 }, 7: { r: 8 } },
  frame: { 1: { r: 5 }, 2: { g: 300 }, 3: { a: 's2' }, 4: { g: 300 } },
  title: { 0: { g: 350 }, 1: { g: 350 }, 2: { g: 500 } }
};
export const FRAMES = ['Simples', 'Ouro real', 'Geleira', 'Sombria', 'Néon'];
export const TITLES = ['Filho do Trovão', 'Flor da Meia-Noite', 'Estrela Cadente']; // à venda; os outros vêm das conquistas
// Efeito nas letras de cada título especial (classe de estilo em style.css)
export const TITLE_FX = { 'Caçador de Elite': 'prata', 'Orgulho Nacional': 'ouro', 'General Sombrio': 'sombra', 'Fim das Dinastias': 'brasa', Abissal: 'mar', 'O Segundo Caçador': 'vazio', Renascido: 'aurora', Eterno: 'aurora', 'Carrasco de Deuses': 'brasa', 'Comandante da Legião': 'sombra', 'Senhor das Torres': 'ouro', 'O Nada Olhou Primeiro': 'vazio', 'Lenda da Semana': 'ouro', 'Filho do Trovão': 'raio', 'Flor da Meia-Noite': 'flor', 'Estrela Cadente': 'astro' };
export const EMBLEMS = ['lobo', 'coroa', 'cranio', 'chama', 'olho', 'lua', 'espadas', 'corvo', 'raio', 'rosa'];
export const BANNERS = [
  ['Noite de caça', '#12313a', '#0b161b', '#62f0c4'], ['Sangue e ferro', '#6a1a1c', '#1d0c0e', '#ff8a6a'], ['Alvorada', '#c9672f', '#4a1f3a', '#ffe0a0'],
  ['Geleira', '#2f7a9a', '#123044', '#e0f8ff'], ['Floresta velha', '#3a6a35', '#13251a', '#d8f0a0'], ['Ouro da guilda', '#a8781f', '#3a240c', '#fff0c0'],
  ['Vinho', '#6a2a5a', '#241026', '#ffc0e0'], ['O Nada', '#ece7da', '#b8b2a2', '#15181c']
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
export const RE_BONUS = { atk: 10, hp: 10, exp: 20, cash: 10, pts: 10, max: 10 }; // por Renascer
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
  ['x1', 'De volta ao começo', 'Renasça pela primeira vez', 're', 1, 500, 'Renascido'], ['x2', 'Sem fim', 'Renasça 3 vezes', 're', 3, 800, 'Eterno']
];

export const SERVERS = [
  { id: 'alvorada', n: 'Alvorada', d: 'Para quem está começando' },
  { id: 'crepusculo', n: 'Crepúsculo', d: 'Portais de rank médio' },
  { id: 'eclipse', n: 'Eclipse', d: 'Caçadores experientes' }
];
export const PHRASES = ['Bora!', 'Me ajuda!', 'Boa!', 'Espera aí', 'Foco no boss!', 'Desculpa', 'Mais uma?', 'Valeu!'];

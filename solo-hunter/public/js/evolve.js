// Evolução das habilidades: depois do nível 10, cada uma abre dois caminhos. Só dados e contas; quem luta é o motor.
// cd: recarga  m: dano  rg: alcance  ch: carga extra  echo: repete sozinha  burn/fz: queima, congela  ls: cura por acerto
// kill: segundos de recarga devolvidos por abate  boss/mob: dano em boss ou em comuns  exe: dano em quem está abaixo de 35%
// crit: chance de crítico  heal/shield: ao usar  ult: carga do golpe final  all: adianta as outras duas
export const EVO_COST = 30;
const E = (n, d, c, z) => ({ n, d, c, z });
export const EVO = {
  giro: [E('Furacão', 'O giro volta sozinho logo depois, com 60% da força.', '#ffe7a8', { echo: 0.6 }), E('Corte Sedento', 'Dói 20% mais e cada inimigo cortado cura você.', '#ff6a6a', { m: 1.2, ls: 0.012 })],
  estocada: [E('Sem Freio', 'Ganha mais uma carga.', '#8affd8', { ch: 1 }), E('Ponta Cruel', '45% a mais de chance de crítico, e dói mais em boss.', '#ff8ac0', { crit: 45, boss: 1.2 })],
  laminas: [E('Enxame', 'Lâminas 40% mais fortes, e ainda piores para grupos.', '#b8e8ff', { m: 1.4, mob: 1.15 }), E('Lâminas Famintas', 'Cada abate devolve 1,2 segundo da recarga.', '#c79bff', { kill: 1.2, m: 1.1 })],
  nova: [E('Zero Absoluto', 'O gelo alcança 25% mais longe e dói 25% mais.', '#ffffff', { rg: 1.25, m: 1.25 }), E('Quebra-gelo', 'Dói 60% mais em boss.', '#6ab8ff', { boss: 1.6, m: 1.05 })],
  solar: [E('Meio-dia', 'Quem é pego pega fogo.', '#ff9a3a', { burn: 0.5, m: 1.15 }), E('Santuário', 'Ao usar, cura 12% da vida e dá um escudo.', '#fff3b0', { heal: 0.12, shield: 0.12 })],
  tempestade: [E('Olho do Furacão', 'Raios 40% mais fortes.', '#e8f6ff', { m: 1.4 }), E('Para-raios', 'Cada uso enche 14% do golpe final.', '#ffe27a', { ult: 14, m: 1.1 })],
  chuva: [E('Arsenal', 'Uma segunda chuva cai em seguida, com 45% da força.', '#ffffff', { echo: 0.45 }), E('Execução', 'Quase o dobro de dano em quem está com pouca vida.', '#ff6a5a', { exe: 0.9, m: 1.05 })],
  contra: [E('Reflexo', 'Volta 30% mais cedo.', '#ffd0a0', { cd: 0.7 }), E('Muralha', 'O troco dói 40% mais, e a postura deixa um escudo.', '#8fd0ff', { m: 1.4, shield: 0.1 })],
  passo: [E('Mil Passos', 'Ganha mais uma carga.', '#e0c8ff', { ch: 1 }), E('Sangue Frio', 'Cada abate devolve 3 segundos da recarga.', '#ff5a8a', { kill: 3, m: 1.15 })],
  buraco: [E('Supermassivo', 'Puxa de 30% mais longe e esmaga 20% mais.', '#5a4aff', { rg: 1.3, m: 1.2 }), E('Fome Rápida', 'Volta 28% mais cedo.', '#ff9ae0', { cd: 0.72 })],
  ecos: [E('Reflexos Fiéis', 'Os clones batem 40% mais forte.', '#b8fff0', { m: 1.4 }), E('Ecos Próximos', 'Volta 28% mais cedo.', '#ffd86a', { cd: 0.72 })],
  frenesi: [E('Sem Controle', 'O frenesi bate 25% mais forte.', '#ff2a2a', { m: 1.25 }), E('Cabeça Fria', 'Ao entrar, adianta 4 segundos das outras habilidades.', '#ffb04a', { all: 4 })],
  dragao: [E('Duas Cabeças', 'Um segundo dragão passa logo atrás, com metade da força.', '#c9ff8a', { echo: 0.5 }), E('Fogo Antigo', 'Quem ele toca continua queimando.', '#ff8a3a', { burn: 0.8, m: 1.1 })],
  almas: [E('Três Almas', 'Ganha mais uma carga.', '#c0d0ff', { ch: 1 }), E('Alma Gêmea', 'Dói 20% mais e cada troca cura 6% da vida.', '#8affc8', { m: 1.2, heal: 0.06 })],
  pacto: [E('Juros', 'O dobro de dano em quem está com pouca vida.', '#ff5a3a', { exe: 1, m: 1.05 }), E('Contrato Curto', 'Volta 28% mais cedo.', '#fff0a0', { cd: 0.72 })],
  mare: [E('Ressaca', 'Outra onda vem atrás, com metade da força.', '#4ad0ff', { echo: 0.5 }), E('Água Viva', 'Dói 20% mais e cura 10% da vida.', '#a0ffd0', { m: 1.2, heal: 0.1 })],
  tempo: [E('Segundo Roubado', 'Adianta 6 segundos das outras habilidades.', '#c8b0ff', { all: 6, m: 1.1 }), E('Ponteiro Quebrado', 'O relógio quebra 40% mais forte.', '#ffb04a', { m: 1.4 })],
  decreto: [E('Sentença', 'Dói 40% mais em boss.', '#ff8a5a', { boss: 1.4, m: 1.05 }), E('Ordem Imediata', 'Volta 28% mais cedo.', '#ffd86a', { cd: 0.72 })],
  covas: [E('Fome da Terra', 'Cada abate devolve 1,5 segundo da recarga.', '#d0ff8a', { kill: 1.5, m: 1.15 }), E('Cova Funda', 'O buraco é 30% maior e aperta 20% mais.', '#5affb0', { rg: 1.3, m: 1.2 })],
  correntes: [E('Âncora Reserva', 'Ganha mais uma carga.', '#b0f0ff', { ch: 1 }), E('Ferro em Brasa', 'As correntes queimam quem arrastam.', '#ff7a3a', { burn: 0.7, m: 1.12 })],
  ruinas: [E('Queda Total', 'Os pedaços do céu batem 40% mais.', '#ff2a4a', { m: 1.4 }), E('Céu Instável', 'Volta 28% mais cedo.', '#ffb86a', { cd: 0.72 })],
  floresta: [E('Primavera', 'Ao usar, cura 15% da vida e dá um escudo.', '#ffc0e0', { heal: 0.15, shield: 0.1, m: 1.1 }), E('Mata Fechada', 'As raízes vão mais longe e doem 30% mais.', '#4aff7a', { m: 1.3, rg: 1.12 })],
  primluz: [E('Aurora Dupla', 'Um segundo corte sai em seguida, com metade da força.', '#ffc0f0', { echo: 0.5 }), E('Luz que Fica', 'Quem ela toca queima, e as outras voltam 2 segundos antes.', '#ffd04a', { burn: 0.9, all: 2 })],
  marca: [E('Rastro', 'Cada abate devolve 2,5 segundos da recarga.', '#9affc0', { kill: 2.5, m: 1.1 }), E('Presa Única', 'Dói 45% mais em boss.', '#ff5a5a', { boss: 1.45 })],
  pagina: [E('Livro Inteiro', 'Outra página cai em seguida, com metade da força.', '#fff6d8', { echo: 0.5 }), E('Rasura', 'O dobro de dano em quem está com pouca vida.', '#ff5a7a', { exe: 1, m: 1.05 })],
  posto: [E('Primeiro Lugar', 'Dói 35% mais em boss.', '#fff0a0', { boss: 1.35, m: 1.05 }), E('Sem Fila', 'Volta 28% mais cedo.', '#8ae0ff', { cd: 0.72 })]
};
// Ritmo de cada habilidade, pela recarga: rápida, média ou suprema.
export const PACE = [['Rápida', '#8affd8'], ['Média', '#ffd98a'], ['Suprema', '#ff8a9a']];
export const paceOf = cd => cd <= 8 ? 0 : cd <= 14 ? 1 : 2;
// O caminho em uso (0: nenhum). S.evo[k] = [qual está em uso, quais comprou (1, 2 ou 3)]
export const evoOf = (S, k) => { const q = S.evo?.[k]?.[0]; return q ? EVO[k][q - 1] : null; };
export const evoSpent = S => Object.values(S.evo || {}).reduce((s, z) => s + ((z[1] & 1) + (z[1] >> 1)) * EVO_COST, 0);

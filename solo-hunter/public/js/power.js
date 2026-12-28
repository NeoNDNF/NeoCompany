// A habilidade de cada sombra e de cada poder devorado.
// tipo: como ela acerta. ar: do que ela é feita (o desenho, em legionfx.js). col: a cor.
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

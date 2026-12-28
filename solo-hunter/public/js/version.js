// Versão do jogo e o que mudou em cada uma. A primeira da lista é a que está no ar.
// Ao lançar: some uma entrada no topo e suba NET só quando celular antigo e servidor novo não puderem lutar juntos.
// Novidade que entra depois do lançamento sem mudar a versão: ponha rev: 1 na versão e 1 no fim da linha nova (['Novo', '...', 1]).
export const NEWS = [
  {
    v: '8.0.1', d: '28/12/2026', t: 'AUTO de volta',
    l: [
      ['Corrigido', 'No mundo novo, o AUTO sumia porque a ameaça sugerida sobe a cada vitória. Agora basta vencer uma vez em um lugar para ele ficar liberado ali em qualquer ameaça. A luta contra quem manda em cada reino continua na sua mão.']
    ]
  },
  {
    v: '8.0.0', d: '28/12/2026', t: 'Reencarnação', big: 1,
    pg: [['rei', 'Reencarnação', 'Você venceu tudo. Só faltava o tempo.'],
      ['mapa', 'Cada lugar dá uma coisa', 'Quer relíquia? Castelo. Quer cash? Mina. Quer armadura? Quebre um colosso. Você escolhe o que farmar.'],
      ['traidores', 'Seis reinos novos', 'O mundo que você conhecia acabou faz tempo. Outros mandam nele agora.'],
      ['ranks', 'Nível sem limite', '30 ranks novos em seis famílias. Depois deles vem o Eterno, e o Eterno não acaba.'],
      ['poderes8', 'Devore o boss', 'Vença, coma o poder dele e lute com ele. São cem poderes, e cada um evolui.'],
      ['pecas', '78 peças novas', 'Do Comum ao Eterno, com atributos que você troca. Agora também tem elmo e manopla.'],
      ['sozinho', 'Desta vez, sozinho', 'Você começa com um galho na mão. Em cerca de meia hora já está mais forte do que era.']],
    hi: [['up', 'Nível infinito', '30 ranks e o Eterno'], ['portal', 'Oito lugares', 'Cada um dá uma coisa'], ['claw', 'Poderes de boss', 'Cem para comer'], ['gems', 'Gems úteis', 'Contrato, reforja e visuais']],
    l: [
      ['Novo', 'Reencarnação: quem venceu o Número Um pode deixar o tempo passar e começar uma vida nova em um mundo diferente. É opcional, e quem ainda não chegou lá continua a história normalmente.'],
      ['Novo', 'Não existe mais nível máximo no mundo novo. São 30 ranks (Errante, Desperto, Algoz, Flagelo, Soberano e Divino) e depois deles o Eterno, que não tem fim.'],
      ['Novo', 'Oito lugares para farmar: Portais (EXP e armas), Caçadas (poderes), Minas Reais (cash), Castelos (relíquias), Colossos (elmos, armaduras e manoplas), Abismo (essência e éter), Pesadelo (armas vivas) e Túmulo do Rei (o que era seu).'],
      ['Novo', 'Você escolhe a ameaça de cada luta. Quanto maior, melhor o que cai.'],
      ['Novo', 'Poderes devorados: cada boss vencido em Caçada vira um poder seu, que aparece no seu corpo e na luta.'],
      ['Novo', '78 peças novas, com sete raridades e atributos próprios. Dá para trocar um atributo, subir a raridade e trazer uma peça antiga para o seu nível.'],
      ['Novo', 'Contrato: gaste gems para escolher qual peça você quer que caia.'],
      ['Novo', 'Visuais animados para comprar com gems: capas, trajes, temas de arma e auras. Outros vêm com o rank.'],
      ['Novo', 'Encomendas, conquistas e títulos do mundo novo, para farmar por muito tempo.'],
      ['Novo', 'Cenas animadas, músicas e sons novos.'],
      ['Novo', 'O mundo novo também funciona em grupo, com até quatro caçadores.'],
      ['Mudou', 'As armas vivas do Pesadelo agora lutam sozinhas: cada uma é de uma mão (mais rápida, com uma esquiva a mais) ou de duas mãos (bate mais forte). Não dá para usar outra arma junto.'],
      ['Mudou', 'Armas da Cidade Sem Portais em diante não servem mais de comida para as armas vivas. De lá para a frente a arma viva cresce com o seu rank. Se a sua comeu uma dessas, a arma comida voltou para a mochila.'],
      ['Melhor', 'O caminho até o final da história ficou mais rápido.'],
      ['Melhor', 'O jogo se atualiza sozinho antes de mostrar o seu caçador.']
    ]
  },
  {
    v: '7.0.1', d: '27/12/2026', t: 'Força que aparece',
    l: [
      ['Corrigido', 'As armas vivas do Pesadelo ficavam no fim da mochila mesmo sendo mais fortes. Agora armas e armaduras aparecem da mais forte para a mais fraca.'],
      ['Novo', 'A ficha da arma viva mostra o limite dela no seu rank e quanto falta para chegar lá.'],
      ['Corrigido', 'Equipar melhores, nas Sombras, escolhe a equipe que dá mais poder de verdade, somando o dano e a aura de cada uma.'],
      ['Novo', 'Cada carta de sombra mostra quanto ela soma ao seu poder.'],
      ['Mudou', 'As cinco relíquias do Último Rank ficaram bem mais fortes. A primeira já nasce à altura da melhor antiga no +10.'],
      ['Mudou', 'Aprimorar relíquias de rank alto custa o mesmo que aprimorar armas do mesmo rank. O que você já aprimorou continua seu.'],
      ['Melhor', 'O poder agora conta recarga, cura, esquiva, vida e defesa a mais, que antes ficavam de fora.']
    ]
  },
  {
    v: '7.0.0', d: '27/12/2026', t: 'O Último Rank', big: 1,
    pg: [['capa', 'O Último Rank', 'Você fechou a última porta. Alguém bateu do outro lado.'],
      ['lugares', 'Cinco lugares novos', 'Quem inventou os ranks leva embora o caçador mais forte de cada mundo. Agora é a sua vez. Nível até 400, e ninguém perde nada.'],
      ['jeitos', 'Cada luta, um jeito', 'Persiga o boss ferido, corra do que vem atrás, escolha a próxima porta. Já a partir dos primeiros portais.'],
      ['armas', 'Armas que despertam', 'A arma de que você gosta passa por cinco formas. Cada uma mais bonita, com um poder a mais.'],
      ['poderes', 'Habilidades que evoluem', 'Recargas refeitas: forte não quer mais dizer lenta. No nível 10, escolha um de dois caminhos.'],
      ['aura', 'O seu poder aparece', 'Do nível 300 ao 400 a aura cresce no seu corpo, na luta e nos menus.'],
      ['ajustes', 'Tudo mais claro', 'Poções guardadas e à vista, pontos de habilidade sempre na tela, bolinha só quando há algo a fazer.']],
    hi: [['portal', 'Um capítulo inteiro', 'Cinco lugares e um final'], ['sword', '30 missões', 'Cinco jeitos de lutar'], ['star', 'Manoplas', 'Um tipo de arma novo'], ['up', 'Nível 400', 'Sem renascer de novo']],
    l: [
      ['Novo', 'O Último Rank: a história continua para quem venceu a Origem. São cinco lugares com inimigos, senhores, armas, armaduras e relíquias próprios, e duas cenas animadas.'],
      ['Novo', 'Caçada: o boss foge ferido e você segue o rastro por três arenas. Fuga: o chão anda e algo enorme vem atrás. Expedição: você escolhe a próxima sala entre luta, tesouro, risco e descanso. Os três aparecem desde os primeiros ranks, pagam mais e contam para subir.'],
      ['Novo', 'No capítulo novo também tem Coliseu, com duelos diante da plateia, e Colosso, um boss gigante que se quebra por partes.'],
      ['Novo', 'Despertar: abra a ficha de uma arma e leve ela por cinco formas. A partir da terceira, o golpe que fecha a sequência solta mais um corte. Trocou de arma? Dá para passar o despertar.'],
      ['Novo', 'Manoplas: socos rápidos, de perto, com as duas mãos. Há 12 delas, do rank E ao Último Rank.'],
      ['Novo', 'Evolução de habilidades: no nível 10, 30 pontos abrem um de dois caminhos. Ela muda de efeito e de aparência, e você pode trocar de caminho quando quiser depois de abrir os dois.'],
      ['Novo', 'Três habilidades novas, traje, manto, presença, tema de arma, títulos e conquistas do capítulo.'],
      ['Novo', 'Aura de poder: a partir do nível 300 ela cresce a cada 25 níveis.'],
      ['Mudou', 'Recarga das habilidades: rápidas voltam em 4 a 7 segundos, médias em 9 a 13, supremas em no máximo 20. Há habilidades fortes nos três ritmos.'],
      ['Mudou', 'Poções: a que você compra fica guardada. Ligue a que quiser antes da luta. Ela aparece durante a luta e no resultado, com os usos que faltam. As suas de antes continuam valendo.'],
      ['Melhor', 'Os pontos de habilidade ficam sempre à vista, com o melhor lugar para usar cada um.'],
      ['Melhor', 'Os lugares mais demorados pedem menos vitórias para abrir o desafio.'],
      ['Melhor', 'As notas guardam as dez últimas atualizações.'],
      ['Melhor', 'As peças dos ranks mais altos ganharam moldura própria.'],
      ['Corrigido', 'A bolinha em Habilidades acendia sem ter nada para fazer.'],
      ['Corrigido', 'Bosses ficavam todos brancos quando levavam muitos golpes seguidos.']
    ]
  },
  {
    v: '6.1.0', d: '26/12/2026', t: 'Armas vivas com fome',
    l: [
      ['Mudou', 'As armas vivas do Pesadelo agora comem outras armas. Ela fica com a força da arma que comeu, aprimoramento e fusão junto, e mais 15%. A arma comida some para sempre.'],
      ['Novo', 'Cada uma das 14 armas vivas tem um poder só dela, que aparece na luta: olhos que atiram, uma língua que puxa, mãos que seguram, sombras que caçam.'],
      ['Novo', 'Quanto mais ela come, mais assustadora fica: nascem olhos, dentes e espinhos.'],
      ['Melhor', 'A arma viva vem mais cedo: 20% de chance por vitória no Pesadelo, e garantida na quinta. Suas vitórias de antes contam.'],
      ['Melhor', 'Veio repetida? Dê para a sua comer: ela bate mais forte e o poder cresce.'],
      ['Melhor', 'Quem já tem uma arma viva ganha tudo isso. Abra a ficha dela em Caçador e toque em Dar de comer.']
    ]
  },
  {
    v: '6.0.0', d: '26/12/2026', t: 'O Tempo da Ruína', big: 1,
    hi: [['crown', 'A Coroação', 'E o que vem depois'], ['flame', 'A Reconquista', 'Cinco regiões em ruínas'], ['phoenix', 'Terceiro Renascer', 'Escolha a sua Coroa'], ['portal', 'A Origem', 'O final verdadeiro']],
    l: [
      ['Novo', 'A história continua: quem venceu o Trono agora é coroado Imperador, com traje, manto, título e um golpe final próprio, a Forma de Imperador. O nível máximo sobe para 250.'],
      ['Novo', 'O Tempo da Ruína: cinco regiões voltam diferentes, com inimigos novos, um general em cada uma e uma regra só dela. Consagre covas, pague dívidas, fuja da maré, corra contra o relógio e acenda as fogueiras.'],
      ['Novo', 'Cada general devolve um pedaço da coroa. A sua Base se levanta das cinzas e a Forma de Imperador fica mais forte.'],
      ['Novo', 'Terceiro Renascer: 3× cash e 4× EXP para sempre. Arma, armadura e relíquia atravessam com você, seladas, e acordam no fim da jornada.'],
      ['Novo', 'Três Coroas para escolher: Sombras, Lâmina ou Ruína. Cada uma muda o jeito de lutar. Dá para trocar depois por gems.'],
      ['Novo', 'Na quarta vida os nove portais viram três portais fundidos, com dois bosses ao mesmo tempo. O rank sobe na hora, sem prova.'],
      ['Novo', 'A Origem: três regiões que ninguém nunca viu, nível até 300 e o final da história.'],
      ['Novo', 'Quatro cenas animadas nos momentos mais importantes. Dá para pular, e rever nas Memórias.'],
      ['Novo', 'Armas, armaduras, relíquias, sombras, habilidades, títulos e trajes novos, cada um com desenho e som próprios.'],
      ['Novo', 'Músicas novas para a festa, as ruínas, o amanhecer e a Origem. Todas partem do mesmo tema: o do Imperador.']
    ]
  },
  {
    v: '5.7.5', d: '26/12/2026', t: 'Cada golpe tem sua voz',
    l: [
      ['Novo', 'Todos os efeitos sonoros foram refeitos. Cada tipo de arma tem o seu, muda a cada golpe do combo e soa diferente em pedra, osso, vidro, metal ou carne. O que se repete muito nunca toca igual duas vezes seguidas.'],
      ['Novo', 'Cada boss tem voz própria ao chegar, ao ficar furioso e ao cair. Os monstros também: goblins riem, sapos coaxam, morcegos guincham.'],
      ['Novo', 'Toda habilidade sua e cada uma das 47 das sombras tem som próprio. O impacto soa como o material: gelo estala, fogo queima, ouro tilinta.'],
      ['Novo', 'Cada lugar tem som de fundo e eco: pingos na caverna, vento no cemitério, relógio na Cidade Invertida.'],
      ['Melhor', 'O som vem do lado certo da tela e fica mais baixo quando é longe. Com pouca vida, você ouve o coração bater.'],
      ['Melhor', 'Equipar, vender, comprar poção, absorver sombra, item raro e cada tipo de vitória agora têm sons diferentes.']
    ]
  },
  {
    v: '3.7.0', d: '26/12/2026', t: 'As sombras atacam',
    l: [
      ['Novo', 'Cada sombra agora tem uma habilidade só dela, que usa sozinha de tempo em tempo. São 47, uma para cada boss. Quanto melhor a sombra, mais forte e mais vezes ela ataca.'],
      ['Melhor', 'Aba das Sombras refeita: habilidade, dano e aura na carta, repetidas juntas numa só, vagas livres à vista e um botão para evoluir a equipe inteira de uma vez.'],
      ['Corrigido', 'Equipar melhores sombras agora escolhe a equipe que luta melhor de verdade, contando todas as auras. A fusão também não deixa mais uma vaga vazia.'],
      ['Mudou', 'O primeiro Renascer agora pede nível 125. O segundo continua no 130.'],
      ['Novo', 'Quem já renasceu pode usar a luta automática no Pesadelo, nos portais que já venceu.'],
      ['Corrigido', 'As sombras não ficam mais lutando sozinhas num canto do mapa: elas voltam para perto de você. Sem ninguém na tela, a seta do monstro mais perto cresce e pulsa.'],
      ['Corrigido', 'Em alguns celulares, o caçador e os monstros sumiam no Pesadelo e no Abismo. O jogo agora usa bem menos memória e, se o aparelho apagar os desenhos, refaz tudo sozinho.']
    ]
  },
  {
    v: '3.5.1', d: '26/12/2026', t: 'Luta automática à vista', rev: 1,
    l: [
      ['Melhor', 'A luta automática agora tem nome no botão e aparece antes de entrar. Ela libera em portais que você já venceu e em castelos completos.'],
      ['Mudou', 'No Pesadelo não há mais luta automática: lá é só na mão.'],
      ['Mudou', 'O jogo não pausa mais quando você troca de aba ou de janela: a luta continua. Para parar, use o botão de pausa.', 1]
    ]
  },
  {
    v: '3.5.0', d: '26/12/2026', t: 'Mais fortes, mais vivos',
    l: [
      ['Novo', 'O painel de habilidades foi refeito: uma escada só, da mais forte à mais fraca, com a força de cada uma e o que falta para a próxima.'],
      ['Novo', 'Toque numa habilidade para ver ela em ação antes de escolher.'],
      ['Mudou', 'Cada habilidade nova agora é mais forte que todas as anteriores.'],
      ['Melhor', 'As habilidades agora miram sozinhas no melhor lugar: contam quantos inimigos pegam, quem morre com o golpe e quem é mais perigoso. No automático, também esperam a hora certa.'],
      ['Mudou', 'Ao trocar de habilidade, a que entra herda o nível da que sai. Nenhum ponto se perde.'],
      ['Melhor', 'Visual novo para as habilidades: cristais de gelo, espadas gigantes caindo do céu, um Buraco Negro que implode e um Frenesi em chamas.'],
      ['Novo', 'Perfil refeito em três abas. Os títulos aparecem do mais raro ao mais comum, com o que falta para ganhar cada um.'],
      ['Novo', 'Na sala em grupo, os caçadores chegam pelo portal, se mexem, comemoram quando ficam prontos e falam em balões.'],
      ['Mudou', 'Vender fracos agora vende tudo o que está dois ranks ou mais abaixo do que você usa. Favoritos, armas vivas e conjuntos salvos ficam.'],
      ['Corrigido', 'Equipar melhores também escolhe a melhor arma para a segunda mão.'],
      ['Corrigido', 'Algumas armaduras apareciam duplicadas: uma parte se mexia e a outra ficava parada.'],
      ['Corrigido', 'Katanas e adagas que ainda estavam com o fio virado para trás, inclusive nos temas de arma.'],
      ['Corrigido', 'O número da recarga às vezes ficava preso no botão mesmo com a habilidade pronta.']
    ]
  },
  {
    v: '3.1.0', d: '26/12/2026', t: 'Olhos abertos',
    l: [
      ['Novo', 'O Pesadelo virou outro mundo: ao tocar na aba, a tela inteira muda, e a luta ganhou chão, inimigos, bosses e música próprios.'],
      ['Novo', 'Catorze armas vivas, uma por região, que só existem no Pesadelo. São 12% de chance por vitória, e a décima vitória na região garante a arma para quem ainda não tem.'],
      ['Novo', 'Pesadelo em grupo: escolha ao criar a sala ou toque em Grupo dentro do portal. Todos precisam ter vencido a região no Normal.'],
      ['Novo', 'Três conquistas novas, cada uma com um título.'],
      ['Mudou', 'No Pesadelo o chão abre os olhos. Saia de cima antes que pisquem.'],
      ['Melhor', 'O portal agora mostra tudo o que o Pesadelo rende a mais, e o poder recomendado ficou honesto.'],
      ['Corrigido', 'O código de recuperação da conta é aceito com ou sem traços, espaços e letras maiúsculas.']
    ]
  },
  {
    v: '3.0.0', d: '25/12/2026', t: 'Três vidas', big: 1,
    hi: [['phoenix', 'Dois Renascer', 'Bônus para sempre'], ['crown', 'O Outro Lado', 'Cinco regiões'], ['skull', 'Boss da semana', 'Corra pelo melhor tempo'], ['star', 'Vestiário', 'Trajes, asas e efeitos']], // só em atualização grande: destaque no painel
    l: [
      ['Novo', 'Duas armas de verdade: o caçador segura a segunda arma na mão esquerda e luta com as duas. Cada tipo tem golpes próprios, e o terceiro golpe usa as duas juntas.'],
      ['Novo', 'Cinco habilidades do Outro Lado, uma por senhor vencido, cada uma mais forte que a anterior: Troca de Almas, Morte Vendida, Maré de Vidro, Parar o Tempo e Decreto do Trono. Quem já venceu recebe na hora.'],
      ['Novo', 'Renascer: no nível 130 e no rank N, recomece do zero ganhando 1,5× cash e 2× EXP para sempre. Sombras, gems, visuais e títulos ficam com você, e ainda vem um conjunto exclusivo.'],
      ['Novo', 'Segundo Renascer: vença o Guardião do Limiar. Ele vira a sombra mais forte do jogo e os bônus sobem para 2× cash e 3× EXP.'],
      ['Novo', 'O Outro Lado: na terceira vida, ao chegar no nível 130, outro mundo se abre. Cinco regiões, monstros, bosses, armas e armaduras inéditos, um trono no lugar da Base, uma história com final e nível máximo 200. Dá para ir e voltar quando quiser, e chamar amigos.'],
      ['Novo', 'O jogo agora fala inglês. Troque na tela de entrada ou em Ajustes. Cada um do grupo joga no seu idioma.'],
      ['Novo', 'Vestiário completo: trajes que cobrem a armadura, temas de arma, presenças, entradas no portal, cor das sombras e capas refeitas. Prove tudo antes de comprar. É só estilo, ninguém fica mais forte.'],
      ['Novo', 'Copiar aparência: use de graça o visual de qualquer arma ou armadura que você já teve.'],
      ['Novo', 'Títulos difíceis brilham, queimam ou piscam. A licença ganhou molduras.'],
      ['Novo', 'Boss da semana: todos entram com a mesma força e o melhor tempo aparece no ranking.'],
      ['Novo', 'Missões da semana e 14 conquistas novas.'],
      ['Novo', 'Quatro habilidades: Coração da Tempestade, Contra-ataque, Ecos do Caçador e Dragão Espectral.'],
      ['Novo', 'Dois castelos para os ranks G e N, com inimigos, bosses, armas e relíquias inéditos.'],
      ['Novo', 'Famílias: use 2 ou 3 peças que combinam e ganhe um bônus.'],
      ['Novo', 'Três conjuntos salvos. Troque equipamento, sombras, habilidades e visual com um toque.'],
      ['Melhor', 'Tela inicial mais limpa: Ranking e Memórias ficam no seu perfil, e o Boss da semana fica em Portais. O botão Notas mostra as últimas atualizações.'],
      ['Melhor', 'Veja lado a lado o que muda antes de trocar um equipamento, filtre por tipo e marque favoritas para não vender sem querer.'],
      ['Melhor', 'A luta não engasga mais no começo, e a qualidade se ajusta sozinha em celular mais fraco.'],
      ['Corrigido', 'Fechar o jogo na tela “Desperte!” não perde mais a sombra. No Abismo e nos castelos, todas as sombras são pagas.'],
      ['Corrigido', 'O Abismo travava a partir do andar 55. Agora ele continua sem fim.'],
      ['Corrigido', 'As novidades agora mostram todas as versões que você perdeu, não só a última.'],
      ['Mudou', 'O servidor confere se os ganhos combinam com o tempo de jogo. Seu progresso atual não muda.']
    ]
  },
  {
    v: '2.2.2', d: '25/12/2026', t: 'Um passo para trás',
    l: [
      ['Corrigido', 'No computador, o caçador aparecia perto demais na tela, com a arma cortada.']
    ]
  },
  {
    v: '2.2.1', d: '25/12/2026', t: 'Dose certa',
    l: [
      ['Mudou', 'Poções agora gastam um uso a cada 10 andares de castelo ou Abismo. Antes, um castelo inteiro gastava só um. Nos portais, nada mudou.'],
      ['Novo', 'O jogo avisa quando a poção acaba no meio da subida.']
    ]
  },
  {
    v: '2.2.0', d: '25/12/2026', t: 'Do seu jeito',
    l: [
      ['Novo', 'Solo Hunter no computador: tela larga, teclado, mouse e controle de videogame. A conta é a mesma do celular.'],
      ['Novo', 'Setas no lugar do direcional: em Ajustes, escolha como andar.'],
      ['Novo', 'Poderes automáticos: escolha quais saem sozinhos, ou segure o botão do poder durante a luta.'],
      ['Novo', 'Personalize os botões: arraste, mude o tamanho e a visibilidade.'],
      ['Corrigido', 'O ranking ficava parado até trocar de aba. Agora atualiza ao abrir e enquanto você olha.'],
      ['Melhor', 'A aba Poder do ranking segue só o poder, não mais o rank primeiro.']
    ]
  },
  {
    v: '2.1.0', d: '25/12/2026', t: 'Lâmina afiada',
    l: [
      ['Novo', 'Jogue deitado: em Ajustes, escolha a posição da tela.'],
      ['Novo', 'Pilar Solar entra no lugar da Égide. Quem tinha a Égide recebeu a nova no mesmo nível e no mesmo espaço.'],
      ['Novo', 'Novidades de cada versão, com aviso quando sair uma atualização.'],
      ['Melhor', 'Habilidades com nota, comparação contra grupos e boss, e um botão para usar as três melhores.'],
      ['Melhor', 'Sombras: equipe e reserva separadas, troca direta e botão de equipar as melhores.'],
      ['Melhor', 'Buraco Negro e Frenesi ficaram mais fortes.'],
      ['Corrigido', 'Espadas curvas estavam com o fio para trás. Agora toda arma corta com o lado certo, também no golpe de volta.'],
      ['Corrigido', 'O Abismo podia travar na escolha de bênção, e uma compra com o inventário cheio podia sumir.'],
      ['Corrigido', 'Se o celular fechar o jogo no meio da caçada, o saque volta para você.']
    ]
  },
  {
    v: '2.0.0', d: '25/12/2026', t: 'O primeiro portal',
    l: [
      ['Novo', 'Nove portais, castelos e o Abismo, sozinho ou em grupo de até quatro.'],
      ['Novo', 'Sombras, forja, fusão, missões, ranking e contas com progresso na nuvem.']
    ]
  }
];
// Sem nota: suba só o último número aqui. Com nota: a entrada nova no topo e VERSION iguais.
export const VERSION = '8.0.1', NET = 8;

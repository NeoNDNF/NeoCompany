// Versão do jogo e o que mudou em cada uma. A primeira da lista é a que está no ar.
// Ao lançar: some uma entrada no topo e suba NET só quando celular antigo e servidor novo não puderem lutar juntos.
export const NEWS = [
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
export const VERSION = NEWS[0].v, NET = 2;

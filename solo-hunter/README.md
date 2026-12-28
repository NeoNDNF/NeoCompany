# Solo Hunter

RPG de ação para celular e computador, em português e inglês. Você começa como caçador rank E, atravessa portais de cinco ondas e um boss, desperta os chefes derrotados como sombras e sobe até o rank N. Depois pode renascer duas vezes e chegar ao Outro Lado, um segundo mundo com cinco regiões. Dá para jogar sozinho ou em grupo de até quatro, com conta e senha. Na 6.0 a história segue com a Coroação e a Queda, cinco regiões em ruínas, o terceiro Renascer com três Coroas, os portais fundidos e a Origem, até o nível 300.

O jogo roda no navegador do celular e pode ser instalado como aplicativo. Não usa imagens nem sons prontos: desenhos, animações, efeitos sonoros e música são gerados pelo próprio código.

## Colocar online (login e grupo)

Precisa de duas contas grátis: uma para o banco de dados e outra para o servidor.

**1. Banco de dados, no Neon**

1. Entre em <https://neon.com> e crie um projeto. Qualquer nome serve.
2. Clique em **Connect** e copie o endereço que começa com `postgresql://`.
3. Esse endereço contém a senha do banco. Não publique nem mande para ninguém.

**2. Servidor, no Render**

1. Entre em <https://render.com> com a sua conta do GitHub.
2. Clique em **New** e depois em **Blueprint**. Escolha o repositório `NeoCompany` e a branch onde está o jogo.
3. O Render lê o arquivo `render.yaml` e pede o valor de `DATABASE_URL`. Cole o endereço do Neon.
4. Confirme e espere terminar. O endereço do jogo aparece no topo da página, parecido com `https://solo-hunter.onrender.com`.

**3. No celular**

Abra o endereço no Chrome, toque no menu e escolha **Adicionar à tela inicial**. O jogo abre em tela cheia, com ícone próprio. Mande o mesmo endereço para os amigos.

No plano grátis o servidor dorme depois de 15 minutos sem ninguém e leva cerca de um minuto para acordar. O modo solo continua funcionando nesse tempo.

## Rodar no computador

Precisa do Node.js 22.13 ou mais novo.

```
cd solo-hunter
npm install
npm start
```

Abra <http://localhost:8080>. Sem `DATABASE_URL`, as contas ficam no arquivo `data/solo-hunter.db`.

| Comando | O que faz |
| --- | --- |
| `npm test` | Testa regras, lutas, contas, salas e reconexão |
| `npm run balance` | Um robô joga a campanha inteira e mostra o ritmo da progressão |

## Onde mexer

| Arquivo | Conteúdo |
| --- | --- |
| `public/js/arcana.js` | Desenho das cinco habilidades do Outro Lado |
| `public/js/data.js` | Itens, inimigos, chefes, habilidades, preços e textos |
| `public/js/rules.js` | Níveis, loja, fusão, missões e validação do progresso |
| `public/js/engine.js` | A luta. O mesmo código roda no celular e no servidor |
| `public/js/sprites.js`, `gear.js` | Desenho de personagens, criaturas e equipamentos |
| `public/js/skills.js`, `feats.js` | Painel de habilidades com demonstração ao vivo; desenho de cada habilidade na luta |
| `public/js/aim.js` | Mira das habilidades: melhor ponto, direção e alvo, e a hora de soltar no automático |
| `public/js/beat.js` | Relógio que mantém a luta andando com o jogo em outra aba |
| `public/js/profile.js` | Perfil: cartão, títulos por raridade e carreira |
| `public/js/night.js`, `dream.js` | Pesadelo: as armas vivas e tudo o que muda na tela e na luta |
| `public/js/lives.js`, `throne.js`, `lands.js`, `beyond.js` | Renascer, história e desenhos do Outro Lado |
| `public/js/ruin*.js`, `foley-ruin.js` | O Tempo da Ruína: regras das regiões, desenhos, cenas, telas e sons da 6.0 |
| `public/js/i18n.js`, `en.js` | Idiomas. O jogo é escrito em português e `en.js` tem uma linha por texto: `português\|inglês`. Texto sem tradução aparece em português |
| `public/js/guard.js` | Confere se os ganhos combinam com o tempo de jogo. Toda fonte nova de gems ou itens precisa entrar aqui |
| `public/js/audio.js` | Efeitos sonoros e música |
| `public/js/screens.js`, `play.js` | Menus e tela de luta |
| `public/js/input.js`, `hud.js` | Teclado, controle de videogame e arrumação dos botões |
| `server/` | Contas, banco de dados e salas em grupo |

## Limites conhecidos

- A luta em grupo é calculada no servidor. No modo solo ela roda no celular, então alguém com conhecimento técnico consegue alterar o próprio progresso. O servidor só recusa valores impossíveis.
- As partidas ficam na memória do servidor. Se ele reiniciar, a luta em andamento se perde, mas as contas não.

Fontes: Grenze Gotisch e Barlow, licença OFL.

## Lançar uma versão

1. Em `public/js/version.js`, ponha uma entrada nova no topo de `NEWS` e repita o número em `package.json`. O jogo mostra essa lista uma vez para cada jogador.
2. Ponha a tradução dos textos novos em `public/js/en.js` e todo arquivo novo na lista de `public/sw.js`.
3. Se celular antigo e servidor novo não puderem lutar juntos, suba também `NET`.
4. Envie para o GitHub. O Render publica sozinho em alguns minutos. Para guardar o trabalho sem lançar, ponha `[skip render]` no título do último commit.

Quem está em grupo recebe um aviso, joga mais 20 segundos (`DRAIN_MS`) e fica com o saque. Quem está sozinho não percebe nada e atualiza pela faixa na Base ou ao abrir o jogo de novo.

Desenhos animados dos menus passam por `tickLive` em `kit.js`. Ele aceita relógios diferentes (luta e menus); não suponha que o tempo só anda para a frente.

## O mundo novo (8.0)

O progresso de quem reencarna fica em `save.neo`, à parte do antigo. As contas estão em `neo.js` e `neorules.js`, as lutas em `neofight.js` e a conferência do servidor em `neoguard.js`. Para medir o ritmo: `node tools/neosim.js 40 0.7 5` (minutos de jogo, habilidade, intervalo dos relatos).

## Luta automática

`public/js/bot.js` tem dois jogadores: `drive` é a régua dos testes de balanceamento e `pilot` é o AUTO do jogador, que repara tarde nos golpes, hesita, recua e erra como gente. Mexer no `pilot` não muda as medições de ritmo.

---
name: Tucanuvem
description: A mata das capas acompanha o leitor da busca ao mapa de capítulos.
colors:
  paper: "light-dark(#f7faf7, #10112c)"
  surface: "light-dark(#fff, #1d1e42)"
  surface-subtle: "light-dark(#e7efee, #1b1e40)"
  surface-hover: "light-dark(#dce9ea, #2c2d58)"
  ink: "light-dark(#1a1940, #faf9ff)"
  muted: "light-dark(#565674, #b6b8da)"
  line: "light-dark(#d5e1e3, #33365b)"
  line-strong: "light-dark(#7a7796, #676b95)"
  accent: "light-dark(#5649b4, #9f9aff)"
  accent-ink: "light-dark(#4e3db3, #beb8ff)"
  accent-soft: "light-dark(#e8e5ff, #393267)"
  focus: "light-dark(#4531a7, #64f4db)"
  selection: "light-dark(#d9cdff, #534792)"
  sky-ink: "light-dark(#101d47, #fff)"
  sky-link-active: "light-dark(#094957, #62f0d6)"
  spark: "light-dark(#ed6326, #ffd458)"
  volume-default: "#7976f4"
  search-field: "#fff"
  search-ink: "#252449"
  start: "light-dark(#171941, #fff)"
  start-ink: "light-dark(#fff, #1d1644)"
  start-hover: "light-dark(#413479, #dcd8ff)"
  map: "light-dark(#e6fffaed, #1a1948be)"
  map-ink: "light-dark(#16183f, #fff)"
  map-hover: "light-dark(#fff, #36336e)"
  saved: "#ffe26e"
  saved-ink: "#131432"
  green: "light-dark(#21613e, #9de0b4)"
  danger: "light-dark(#a73143, #ffaab3)"
  code-surface: "light-dark(#eeeefa, #171931)"
  code-ink: "light-dark(#252247, #ebecff)"
  syntax-keyword: "light-dark(#663584, #d2a9f0)"
  syntax-literal: "light-dark(#914018, #ffc18e)"
  syntax-string: "light-dark(#206342, #a5deb5)"
  syntax-comment: "light-dark(#575e65, #aab0bd)"
  syntax-type: "light-dark(#204e9e, #a5c4ff)"
typography:
  catalog-title:
    fontFamily: "'Bricolage Grotesque Variable', 'Figtree Variable', system-ui, sans-serif"
    fontSize: "clamp(4rem, 7.1vw, 6.6rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-.04em"
  shelf-title:
    fontFamily: "'Bricolage Grotesque Variable', 'Figtree Variable', system-ui, sans-serif"
    fontSize: "clamp(1.65rem, 2.4vw, 2.13rem)"
    fontWeight: 760
    lineHeight: 1.15
    letterSpacing: "-.036em"
  book-title:
    fontFamily: "'Bricolage Grotesque Variable', 'Figtree Variable', system-ui, sans-serif"
    fontSize: "clamp(1.09rem, 1.36vw, 1.27rem)"
    fontWeight: 720
    lineHeight: 1.18
    letterSpacing: "-.019em"
  chapter-title:
    fontFamily: "'Bricolage Grotesque Variable', 'Figtree Variable', system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 4.35vw, 4.6rem)"
    fontWeight: 765
    lineHeight: 1.03
    letterSpacing: "-.036em"
  chapter-section:
    fontFamily: "'Bricolage Grotesque Variable', 'Figtree Variable', system-ui, sans-serif"
    fontSize: "clamp(1.65rem, 2.34vw, 2.04rem)"
    fontWeight: 740
    lineHeight: 1.23
    letterSpacing: "-.03em"
  reading:
    fontFamily: "'Source Serif 4 Variable', Georgia, serif"
    fontSize: "1.21rem"
    fontWeight: 400
    lineHeight: 1.77
  interface:
    fontFamily: "'Figtree Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 475
    lineHeight: 1.5
  action:
    fontFamily: "'Figtree Variable', system-ui, sans-serif"
    fontSize: ".95rem"
    fontWeight: 660
    lineHeight: 1.3
  section-link:
    fontFamily: "'Figtree Variable', system-ui, sans-serif"
    fontSize: ".875rem"
    lineHeight: 1.42
  inline-code:
    fontFamily: "ui-monospace, 'Cascadia Code', Consolas, monospace"
    fontSize: ".78em"
    lineHeight: 1.5
rounded:
  radius: "12px"
  cover: "7px"
  search: "100px"
  start: "50px"
  map-button: "45px"
  map-panel: "26px"
  circle: "50%"
  index-entry: "5px"
  inline-code: "4px"
  code-block: "15px"
spacing:
  gutter: "clamp(22px, 7.2vw, 125px)"
  shell-width: "1320px"
  shelf-gap: "14px"
  outline-width: "clamp(11.5rem, 21vw, 15rem)"
  reader-width: "min(92%, 46rem + 2 * var(--margin-width))"
  reader-gap: "clamp(52px, 4.5vw, 64px)"
  reading-width: "46rem"
components:
  input-search:
    backgroundColor: "{colors.search-field}"
    textColor: "{colors.search-ink}"
    rounded: "{rounded.search}"
    padding: "0 10px 0 16px"
    height: "44px"
  button-primary:
    backgroundColor: "{colors.start}"
    textColor: "{colors.start-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.start}"
    padding: "11px 20px"
    height: "45px"
  button-primary-hover:
    backgroundColor: "{colors.start-hover}"
  button-map:
    backgroundColor: "{colors.map}"
    textColor: "{colors.map-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.map-button}"
    padding: "10px 18px"
    height: "45px"
  button-map-hover:
    backgroundColor: "{colors.map-hover}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "7px 12px"
    height: "42px"
  button-saved:
    backgroundColor: "{colors.saved}"
    textColor: "{colors.saved-ink}"
    rounded: "{rounded.circle}"
    size: "40px"
  filter-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.radius}"
    padding: "9px 15px"
  book-cover-field:
    backgroundColor: "{colors.surface-subtle}"
    rounded: "{rounded.cover}"
  waypoint-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.circle}"
    size: "44px"
  code-block:
    backgroundColor: "{colors.code-surface}"
    textColor: "{colors.code-ink}"
    rounded: "{rounded.code-block}"
---

# Design System: Tucanuvem

## Overview

**Creative North Star: "A mata das capas"**

O tucano da capa de Circula pousa ao lado do título da biblioteca. O leitor pode digitar “tucano” ou reconhecer a ave entre as capas da estante. O bico amarelo e laranja, a asa azul e o anel turquesa do olho tornam a ave reconhecível de dia e ao anoitecer.

Ao abrir um livro, a capa ocupa o lugar do tucano. Sua cor passa para o céu, os morros, o mapa e os pequenos sinais que abrem cada seção. Abaixo da linha das árvores, a paisagem encolhe até caber sobre o índice. O centro da página fica livre para parágrafos, figuras e exemplos.

**Key Characteristics:**

- Mata em camadas de SVG, com luz própria em cada tema.
- Capas inteiras na proporção 2:3 e uma cor por projeto.
- Títulos largos em Bricolage Grotesque, controles em Figtree e leitura em Source Serif 4.
- Um caminho pontilhado entre capítulos e uma estrela de quatro pontas no início de cada seção.

## Colors

Os pares `light-dark()` seguem a ordem claro e escuro. O tema inicial é escuro. O tema claro combina [as cores de base](src/styles/theme.css) com [os ajustes da paisagem e do papel](src/styles/seasons.css).

### Primary

- **Violeta** marca filtros, controles e coleções na estante. Combine `accent-ink` e `accent-soft` para a seleção. Reserve `focus` para o teclado e `selection` para o texto selecionado.
- **Cor do livro** vem de [fauna.ts](src/components/fauna.ts). Por exemplo, o verde do tucano de Circula (`#21c8a0`) dá lugar ao lilás da onça de Arquivo (`#ad67e7`) ao trocar de obra. Projetos sem cor cadastrada usam `volume-default`.

### Secondary

- **Água-marinha e índigo** formam o céu da estante. De dia, o amarelo do sol atravessa as copas verdes. À noite, o horizonte vai do pêssego ao violeta. Mude junto a tinta dos títulos, da marca e dos controles.
- **Manga e coral** aparecem no bico e nas flores. O brilho ao lado de “Biblioteca” muda de laranja para amarelo. Na estante, o coração preenchido sobre fundo amarelo identifica um favorito.

### Neutral

- **Papel e tinta** sustentam o texto. `surface` recebe controles, `surface-subtle` agrupa opções e `muted` distingue autoria e edição. Um filete de `line` separa regiões.
- **Código** tem fundo e tinta próprios nos dois temas. As cinco cores `syntax-*` distinguem palavras-chave, literais, strings, comentários e tipos.

**The Book Color Rule.** No leitor, misture 57% de `--volume` à tinta para obter o traço dos indicadores e 16% à superfície para o fundo do item ativo no índice. A seleção de texto usa a cor do livro com tinta branca ou preta, conforme o contraste. Em navegadores sem `contrast-color()`, misture 40% da cor do livro ao papel e preserve a tinta do tema. Use `--accent-ink` local nos links sublinhados. Preserve `--ink` nos parágrafos.

## Typography

Bricolage Grotesque dá largura aos títulos e destaca os capítulos. Figtree mantém os controles compactos. Source Serif 4, com Georgia como alternativa, sustenta a leitura longa. O código usa `ui-monospace`, Cascadia Code ou Consolas.

### Hierarchy

- **Biblioteca.** O título usa peso 800 e espaçamento de `-.04em` entre as letras.
- **Estante.** O título da coleção usa peso 760. O título sob cada capa usa 720 e aceita várias linhas. Projeto e autoria vêm antes dos dados de edição e idioma.
- **Capítulo e seção.** O título do capítulo usa peso 765 e linhas equilibradas. Os níveis `h2` a `h4` usam peso 740. Os dois níveis seguintes voltam à Figtree. Antes de cada `h2`, reserve 21 px para o traço e a estrela.
- **Leitura.** A entrelinha de 1,77 acompanha o corpo de 1,21 rem. Até 760 px, use 1,12 rem com entrelinha de 1,72. Separe parágrafos com 1,06 em.
- **Controles.** Os botões da abertura usam peso 660. No índice, o peso 640 e o sinal na margem identificam a posição atual. Contadores usam algarismos tabulares.

## Layout

A [estante](src/styles/catalog.css) e o cabeçalho compartilham uma largura máxima de 1320 px. As margens usam `clamp(22px, 7.2vw, 125px)` em telas largas e `5vw` até 900 px. Em tela larga, título e apresentação ocupam até 500 px à esquerda do tucano. Logo abaixo da mata, a busca ocupa todo o espaço entre Categorias e a ordenação. Em telas menores que 69 rem, o título da estante e a contagem ficam acima dos três controles.

Cada livro ocupa uma linha, com 14 px entre as fichas. A capa mede de 68 a 100 px de largura e mantém a proporção 2:3. Uma [paisagem de rio](src/components/paper/river.tsx) compartilhada preenche toda a largura e a altura do item, com as cores do céu e dos morros da página de leitura. A cena perde opacidade da direita para a esquerda até ficar transparente junto à capa. Em telas estreitas, preserve o contraste da ficha e mantenha o sol à vista.

O [leitor](src/styles/reader.css) reserva a margem esquerda para a paisagem e o índice “Neste capítulo”. A margem direita fica livre. A coluna de texto mede até 46 rem e fica centralizada quando há espaço para duas margens iguais. Até 760 px, o leitor ocupa 90% da janela e o índice se expande acima do texto, pelo botão ao lado da paisagem.

## Elevation & Depth

A linha ondulada das copas tem a cor do papel. Atrás dela, folhas, morros, nuvens e astros se deslocam em planos distintos. Uma sombra difusa dá volume à capa inclinada. O texto repousa diretamente sobre o papel.

### Shadow Vocabulary

- **Busca** usa `0 7px 16px #0e425c24` de dia e `0 8px 26px #10043838` à noite.
- **Estante** usa `0 9px 20px -7px var(--shadow-cover)`. Quando o livro se entreabre, a sombra se alarga e ganha a cor da obra. As folhas projetam sombras curtas sobre o papel e os recortes têm sombra própria.
- **Abertura do livro** inclina a capa em 7° e usa `-10px 16px 30px -9px var(--shadow-cover)`.
- **Mapa** usa `0 28px 90px #06062780` sobre uma camada de `#07092899`.

**The Reading Margin Rule.** Durante a rolagem, mova a paisagem e os ornamentos. Mantenha parágrafos e exemplos estáveis, disponíveis para leitura e seleção mesmo antes de a animação terminar.

## Shapes

A [marca](public/tucanuvem.svg) abre seis páginas coloridas em torno da dobra central. As folhas da mata e as penas do [tucano](src/components/toucan.tsx) repetem as curvas pontudas. A estrela de quatro pontas reaparece depois de um traço de 48 × 5 px acima das seções.

A busca, o botão Categorias e as ações sobre a paisagem têm pontas redondas. Os retratos da Órbita são circulares. O filtro de idioma usa raio de 12 px. As capas da lista usam raio de 7 px. Blocos de código têm raio de 15 px, trechos em linha de 4 px e itens de índice de 5 px.

## Components

### Cabeçalho e mata

No cabeçalho, a marca à esquerda volta à biblioteca. Os botões circulares à direita abrem o guia de teclado, controlam o movimento e alternam o tema. O [guia](src/components/keyboard-guide.tsx) mostra os comandos da página atual. A preferência de usar a barra para buscar fica neste navegador.

Na abertura da biblioteca, o [tucano](src/components/toucan.tsx) mantém o bico fechado, a cabeça, o peito e os pés num único bloco imóvel. Na [cena em Motion](src/components/scene-motion.ts), a asa se ergue de leve e se acomoda enquanto a cauda oscila atrás do corpo. O olho acompanha o ponteiro e o foco do teclado. As pálpebras se fecham sobre a pupila, preservando o anel turquesa. O gesto de apanhar a fruta fica reservado à capa do Circula. As animações contínuas param quando a mata sai de vista.

### Busca e filtros

A busca permanece branca nos dois temas e tem a mesma altura de 44 px do botão Categorias. Por padrão, a tecla `/` leva ao campo. Ao digitar, o atalho dá lugar a “Limpar busca”, que devolve o foco ao campo. O foco envolve a busca com um anel de 3 px. Quando falta espaço, o campo mostra apenas “Buscar” e preserva o nome completo para leitores de tela. Até 360 px, o botão Categorias exibe só o ícone da Órbita.

O botão **Categorias** mostra a [Órbita](src/components/category-picker.tsx) em miniatura, sem seta. Ao abrir, o círculo central vira a paisagem e os círculos ao redor se transformam nos retratos. O conjunto descreve um arco curto até o centro da tela. Os retratos permanecem na vertical e os nomes aparecem quando já há espaço para lê-los. Ao fechar, o conjunto refaz o trajeto até o ícone, inclusive se o leitor interromper a abertura.

Cada página tem até oito opções com nome visível. Use uma capa reconhecível para cada assunto e mantenha o mesmo animal quando a busca mudar. O centro assume a cor do retrato em foco ou sob o ponteiro e mostra quantos livros apareceriam com aquela escolha.

As setas percorrem a Órbita sem mudar a estante. O anel de foco acompanha o leitor e a marca de seleção permanece no filtro aplicado. A lupa ou a tecla `/` abre o Índice com todas as opções. Digitar ali procura uma categoria e preserva a busca de livros. Ao confirmar ou cancelar, devolva o foco ao botão Categorias. Com movimento reduzido ou pausado, apresente as opções já em posição.

O contador anuncia o nome da seleção e o total de resultados. As opções da Órbita usam `aria-pressed`. O Índice usa `aria-selected`. A pessoa escolhe uma categoria, “Favoritos” ou “Lendo”. “Todas” limpa a seleção sem apagar a busca. O filtro de idioma aparece quando há mais de um idioma ou quando já foi aplicado. Uma busca sem resultados oferece “Limpar filtros”. A lista de favoritos vazia oferece “Ver todos os livros”.

Ao filtrar, mantenha as capas em comum visíveis. Elas deslizam para a nova posição em primeiro plano. As que saem se afastam em até 320 ms. As novas entram pelas laterais, alternando os lados. A sequência dura até 700 ms. O contador e a seleção mudam no clique.

Se a pessoa trocar o filtro durante a transição, continue da posição atual de cada livro. Reserve a animação de abertura para a chegada à página. Com a pausa ou o movimento reduzido, mostre a seleção final imediatamente.

### Travessia, Mirante e farol

A lupa do cabeçalho e `Ctrl + K` ou `⌘ + K` abrem a [Travessia](src/components/voyage.tsx) na estante e durante a leitura. A barra `/` continua reservada à busca da estante e ao Índice da Órbita. Preserve a consulta e a posição de quem abriu o painel. Não abra dois diálogos ao mesmo tempo.

Na paisagem da [Travessia](src/components/voyage-scene.tsx), mostre até cinco ilhas no computador e três no celular. A capa escolhida ocupa a ilha central, com aro dourado. Ao avançar, as ilhas deslizam até o novo centro. O Mirante troca o título e o trecho abaixo da linha da água. Use a serifa do leitor, papel claro de dia ou índigo à noite e grifo amarelo com tinta escura. “Ler neste ponto” leva o foco ao trecho. Se faltar uma capa, preserve o nome e use o ícone de livro.

O campo mantém o foco enquanto ↑ e ↓ percorrem os resultados. ← e → continuam editando o texto. “Lista” e “Ilhas” conservam a seleção. Use `aria-activedescendant` para anunciar o item ativo, mantenha Tab dentro do painel e ofereça botões para quem usa toque. Ao digitar `>` ou escolher “Comandos”, o farol surge e o feixe acompanha a ação selecionada. A lista de ações fica utilizável mesmo sem a ilustração. Escape volta à consulta no mesmo resultado e, na busca, fecha o painel e devolve o foco à origem.

Com pausa ou movimento reduzido, apresente as ilhas, o grifo e o feixe já em posição. Até 560 px de altura, abra em Lista e respeite a troca manual de visualização. Se a busca estiver em andamento, os comandos da estante não devem atuar sobre um resultado da consulta anterior. Confira as duas aparências, um título longo, ausência de resultados, troca rápida de consulta e abertura de um trecho do capítulo atual.

### Capas e paisagem de leitura

Na estante, a capa e o título formam um link. Ele abre a última parada marcada ou, na ausência de marcador, o sumário. “Lendo” reúne todos os livros com marcador, mesmo quando também estão concluídos. Ao lado da capa, a ficha mostra os mesmos assuntos usados pelos filtros. O coração é um botão independente, sempre visível à direita.

Na [navegação por teclado](src/components/shelf-keyboard.ts), um único livro fica na sequência de `Tab`. `↓` e `→` avançam um livro. `↑` e `←` recuam um livro. `Enter` abre, `Espaço` aciona o coração e `Esc` volta a Categorias. Preserve a posição pelo identificador do livro. Ao remover uma obra dos Favoritos, ocupe o lugar dela com o próximo livro ou o anterior se ela era a última. Sem resultados, passe o foco para a ação do estado vazio.

O contorno da ficha usa 3 px. Mostre as dicas perto da borda inferior durante o foco visível e reserve margem de rolagem suficiente para a ficha ficar acima delas. Um livro que recebe foco durante a filtragem chega de imediato à posição final. Os demais terminam o percurso.

As setas mudam o foco de imediato. Se a ficha ultrapassar a área visível, deslize a página apenas o suficiente para mostrar o contorno acima das dicas. O movimento desacelera em 200 ms. Ao manter a seta pressionada ou inverter a direção, siga o novo destino a partir da posição atual. A rolagem manual interrompe o gesto. Com pausa ou movimento reduzido, mostre a ficha diretamente.

Ao passar o ponteiro pela linha ou focar o link ou o coração pelo teclado, o livro cresce 28% em 460 ms. Em telas de até 680 px, o aumento é de 20%. A capa começa a abrir depois de 65 ms e gira 46° pela lombada em 480 ms. Duas folhas a acompanham, primeiro a de 35° e depois a de 23°. Entre elas e a capa surgem recortes de papel. A ficha, o coração e a área de clique ficam no lugar. Ao sair, os recortes se recolhem e as folhas fecham na ordem inversa. O movimento dos recortes termina sozinho.

A paisagem acompanha a abertura do livro. As folhas se inclinam, as aves batem as asas sobre o rio e o reflexo ondula enquanto o sol sobe. A cena se aquieta sem repetir o gesto e volta à posição inicial ao sair. O toque abre o livro de primeira. A pausa e o movimento reduzido preservam a ilustração estática.

Cada animal tem um gesto próprio. Para uma capa nova, procure na ilustração uma ação que o leitor consiga antecipar. A fruta entre as duas metades do bico do tucano, por exemplo, sugere um pequeno lançamento. Desenhe o animal em SVG com a paleta da capa e articule as partes que participam do gesto. Ramos, ondas e estrelas podem reaparecer em outras cenas. Preserve uma única imagem por capa. Ao entrar na leitura, só a frente ilustrada viaja até o sumário.

Cadastre o projeto em [fauna.ts](src/components/fauna.ts) e associe o desenho ao mesmo nome em [paper-scene.tsx](src/components/paper-scene.tsx). A [encadernação](src/styles/binding.css) controla a abertura. Os [gestos](src/styles/paper-animals.css) começam enquanto as folhas se acomodam e terminam em uma pose reconhecível. No espaço de 100 × 300 unidades do SVG, a capa aberta esconde aproximadamente as primeiras 39 unidades à esquerda. Reserve o alto para o coração.

Confira o espaço entre o recorte, o título e os livros vizinhos, inclusive durante a abertura. O toque abre a leitura de primeira. Com a pausa ativa, movimento reduzido ou sem suporte às consultas de estilo do CSS, mantenha as capas fechadas. O livro sem ilustração conserva o ícone estático.

**Referências de movimento.** Duas experiências premiadas pelo CSS Design Awards orientam a estante. [The Silly Bunny](https://www.cssdesignawards.com/sites/the-silly-bunny/42969/) combina volume e [recortes ilustrados](https://noomoagency.com/insights/how-to-create-an-immersive-website-with-ar-and-3d). [Gary and the Endless Forest](https://www.cssdesignawards.com/sites/gary-and-the-endless-forest/47949) explora a floresta como cenário animado. Na Tucanuvem, o gesto de abrir vem da [estante da Stripe Press](https://www.madebywho.com/projects/devin-jacoviello/stripe-press-3d-bookshelf/) e a articulação pela lombada segue o [estudo de livros em CSS 3D do Codrops](https://tympanus.net/codrops/2013/07/11/animated-books-with-css-3d-transforms/). A [mola do Motion](https://motion.dev/docs/spring) dá elasticidade aos recortes. A capa mais rígida gira com uma curva contínua para manter o animal reconhecível.

No sumário e nos capítulos, a capa é uma ilustração. Ela mantém a animação de ida e volta à estante e fica imóvel quando o ponteiro passa sobre ela. O mapa do livro dá acesso ao sumário.

Na abertura do sumário e dos capítulos, um único botão “Voltar” com seta para a esquerda leva à estante de origem. Preserve a categoria, a busca, a ordenação e a posição da página. Um link direto sem origem abre a biblioteca ao voltar.

No sumário e nos capítulos, `--sky-tint` recebe a cor do livro. O horizonte e as nuvens ficam mais claros junto à capa. Os morros escurecem em camadas até a mata em primeiro plano. Atrás do título e do menu, a cor se mistura com branco de dia e índigo à noite para manter o contraste. A miniatura sobre o índice usa os mesmos tons.

Ao mudar de obra, a luz da paisagem acompanha a nova cor em 550 ms. Preserve a cor durante a troca de capítulos. Com a animação pausada ou o movimento reduzido, a mudança é imediata.

“Começar a ler” usa fundo índigo de dia e branco à noite. “Mapa do livro”, “Favoritar” e “Concluído” usam contorno e fundo translúcido. A conclusão ativa ganha fundo verde-claro e também aparece na ficha da estante.

#### Gestos das capas

| Projeto | Animal | Cena entre as páginas |
| --- | --- | --- |
| Circula | Tucano-toco | Lança a fruta e a recolhe no bico. |
| Pauta | Perereca-de-olhos-vermelhos | Salta sobre a folha e derruba uma gota na lagoa. |
| Almoxarifado | Esquilo | Mordisca a bolota e balança a cauda. |
| Expedição | Pinguim | Salta de asas abertas e espalha lascas de gelo ao pousar. |
| Arquivo | Onça-pintada | Abaixa a cabeça para beber. Uma gota forma um anel na água. |
| Tarifa | Tartaruga-marinha | Dá duas braçadas e desliza sobre o coral. |
| Cotador | Beija-flor | Paira e mergulha o bico na flor. |
| Oficina | Pica-pau | Bate três vezes no tronco. Voam lascas de madeira. |
| Reembolsos | Bicho-preguiça | Balança no galho e estica o braço em direção à folha. |
| Avisos | Lobo-guará | Ergue o focinho e uiva ao pôr do sol. |
| Vitrine | Coruja-suindara | Inclina a cabeça, pisca e espreita o outro lado. |
| Ingressos | Borboleta-azul | Sai do casulo e desdobra as asas. |
| Balcão | Caranguejo | Anda de lado, ergue a pinça e a fecha duas vezes. |
| Encontros | Baleia-jubarte | Rompe a superfície e solta um jato antes de descer. |
| Sonda | Tamanduá-bandeira | Segue as formigas com o focinho enquanto a cauda se ergue. |
| Radar | Polvo | Sobe na água e ondula os braços em sequência. |
| Escala | Flamingo | Dobra o pescoço e toca a água com o bico. |
| Virada | Raposa-do-ártico | Acompanha a folha com a cabeça e enrosca a cauda. |
| Pátio | Abelha | Voa em volta da margarida e faz as pétalas balançarem. |
| Travessa | Formiga-cortadeira | Caminha pelo ramo equilibrando uma folha. |
| Cofre | Tatu-bola | Ergue o focinho até a gota, fecha-se em bola quando ela cai e volta a espiar. |
| Esteira | Salmão-vermelho | Recua na corrente, bate a cauda e salta atrás da gota. A espuma se abre na volta. |
| Conector | Camaleão | O olho gira até a folha, a pata a alcança e o galho oscila quando ela se solta. |
| Condomínio | Castor | O castor apoia o ramo na água, recolhe as patas e bate a cauda. As ondas se abrem. |
| Viagem | Andorinha | A andorinha sobe em curva, inclina as asas sobre os picos e volta a planar. |
| Central | Golfinho | O golfinho salta de uma onda à outra, bate a cauda e deixa um arco de gotas. |
| Placar | Lebre | A lebre abaixa as orelhas, impulsiona as patas e salta sobre a relva. |
| Acervo | Panda-vermelho | Do galho, o panda-vermelho tenta agarrar uma folha em queda. |
| Galeria | Pavão | O pavão abre a cauda em leque e inclina a coroa. |
| Frota | Elefante | O elefante ergue a tromba e espalha gotas sobre a savana. |
| Razão | Capivara | A capivara fareja a flor e as ondas balançam a vitória-régia. |
| Legado | Garça-branca | A garça-branca abre a asa e apoia a outra pata na estaca. |
| Doca | Pelicano-branco | Freia no ar, pousa no poste e abre o papo enquanto a espuma sobe. |
| Rastro | Lagartixa | Sobe em dois impulsos, curva a cauda e deixa pegadas na duna. |
| Resma | Zebra-das-planícies | Ergue a orelha, abaixa a cabeça e puxa uma espiga dourada. |

### Mapa e índices

O [mapa do livro](src/components/chapter-map.tsx) liga círculos de 44 px por uma curva pontilhada. O caminho alterna a direção a cada linha, em três colunas ou duas até 760 px. O mapa permite escolher qualquer capítulo, inclusive no celular. A ordem dos links segue o sumário. O capítulo atual inverte papel e tinta e ganha um halo. Se um título quebrar linha, recalcule a curva entre os centros dos círculos.

O mapa abre com foco no capítulo atual. As setas seguem a direção na tela, inclusive nas fileiras invertidas. O ponto se ergue 4 px ao receber foco ou ao passar o ponteiro. `Home` leva ao sumário e `End` ao último capítulo. `Tab` alterna entre o ponto em foco e o botão de fechar. Ao confirmar, o título da página de destino recebe o foco.

O número no círculo acompanha o capítulo, incluindo as divisões em partes, como 2A e 2B no Circula. O [movimento do mapa](src/components/map-motion.ts) começa no contorno do botão “Mapa do livro”, inclusive quando só o ícone está visível. O painel se expande em 570 ms. Ao fechar pelo X, por Esc ou pelo fundo, ele se recolhe em 440 ms e o foco volta ao botão.

Ao escolher um capítulo, o círculo parte da posição visível no mapa, mesmo depois de rolar. Em 660 ms, ele se aproxima do centro até a borda passar pelos quatro cantos da tela. O número permanece legível enquanto o capítulo carrega. Quando a página está pronta, o círculo se dissolve em 330 ms. Com a pausa ou o movimento reduzido, abra, feche e navegue diretamente.

### Leitura contínua

Cada capítulo aparece por inteiro, da abertura aos links para os capítulos vizinhos. O índice “Neste capítulo” leva ao título escolhido e mantém todo o texto disponível para rolagem, seleção e busca pelo navegador.

Ao passar o ponteiro, tocar ou focar um parágrafo, a lupa e o marcador aparecem na margem esquerda, alinhados ao centro do trecho. A [lupa](src/components/paragraph-actions.tsx) traz o texto da página até o centro da tela em 380 ms. A coluna mantém o espaço do parágrafo enquanto a ampliação está aberta. Ao fechar, o texto refaz o caminho e o foco volta à origem. Com pausa ou movimento reduzido, a mudança é imediata.

O marcador preenchido indica a última parada do livro. Ao marcar outro parágrafo, o marcador muda de lugar. “Retomar leitura” abre o capítulo e centraliza o trecho marcado. Clicar de novo no marcador remove a parada. Favoritos e conclusão permanecem independentes.

O índice mantém uma parada na sequência de `Tab`. As setas movem o foco sem escolher uma seção. Suspenda a rolagem automática da lista enquanto o leitor a explora. `Enter` leva o foco ao título escolhido. `Esc` no texto volta ao índice ou ao botão que o expande. Entre os links de paginação, as setas horizontais mudam o foco e `Enter` troca de página.

O sol percorre a [paisagem sobre o índice](src/components/reading-day.tsx) conforme o leitor avança ou volta. Uma barra de 4 px no alto indica o progresso mesmo com animações pausadas. Ao entrar na tela, o traço de seção cresce em 900 ms e a estrela gira em 1,25 s.

### Código e foco

Três pontos coloridos abrem a barra de código. “Copiar” à direita informa “Copiado” em verde ou “Falha ao copiar” em vermelho, com anúncio de estado. Exemplos, tabelas e fórmulas largas recebem foco para rolagem horizontal quando ultrapassam a coluna.

O foco geral usa contorno de 2 px com afastamento de 4 px. No índice rolável, o contorno fica para dentro. As [preferências](src/components/preferences.tsx) guardam tema, som, pausa, favoritos, conclusões e marcadores no navegador. Se o sistema pedir movimento reduzido, a pausa prevalece e o botão de animações sai do cabeçalho.

Os [sons da mata](src/components/forest-audio.ts) acompanham o leitor da estante aos capítulos. O tema claro traz tucanos e bem-te-vi ao amanhecer. No escuro, a coruja canta sobre o fundo de grilos e sapos. Vento e folhas ficam baixos nas duas trilhas. Ao trocar o tema, uma paisagem entra enquanto a outra se afasta em 1,5 s. Ocultar a aba pausa o áudio.

O som começa ligado assim que o navegador permitir. O botão de alto-falante e o comando `>som` na Travessia funcionam mesmo com animações pausadas. Desligar o som vale também para as próximas visitas e evita o carregamento das faixas.

O foco visível deve reproduzir os gestos do ponteiro em todos os controles. Na busca, o tucano acompanha o foco com os olhos. Nos links, as setas se deslocam. Com movimento reduzido, preserve o contorno e o estado final sem animar. Na [troca de páginas](src/components/page-navigation.tsx), preserve a rolagem do histórico e devolva o foco ao link de origem. Uma nova leitura começa pelo título ou pela seção de destino. A primeira visita não deve capturar o foco.

## Do's and Don'ts

### Do:

- **Do** Confira a busca, o animal e o primeiro livro juntos nos dois temas, inclusive no celular.
- **Do** Preserve a proporção 2:3 das capas e a largura máxima de 46 rem para a leitura.
- **Do** Teste a navegação por teclado com a animação pausada e com `prefers-reduced-motion: reduce`.

### Don't:

- **Don't** Aplique a cor pura do animal aos parágrafos ou aos links do capítulo.
- **Don't** Oculte os controles de salvar e navegar até que o ponteiro passe sobre eles em telas de toque.
- **Don't** Condicione a leitura à entrada animada de um título ou de um bloco de código.

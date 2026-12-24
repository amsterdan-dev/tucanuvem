# Como funciona o leitor e como alterá-lo

[Início](README.md) · [Instalação](primeiros-passos.md) · [Livros](livros.md) · [Produção](operacao.md) · [Roteiros de verificação](agentes.md)

**Se o erro está no texto de um único livro**, confira antes o Markdown no [acervo](https://github.com/amsterdan-dev/tucanuvem-library/tree/main/books). Se todos os capítulos com determinada construção estão errados, reproduza com um exemplo pequeno e investigue o leitor.

## Primeira mudança no site

Um exemplo simples é alterar o texto exibido quando uma busca não traz resultados. Isso ajuda a aprender a testar o site sem publicar nada.

1. Prepare os dois clones e o acesso local seguindo [Primeiros passos](primeiros-passos.md). Na raiz de `tucanuvem`, confira `git status -sb` e `git -C ../tucanuvem-library status -sb`. Com a árvore do site limpa e a `main` sincronizada, abra uma branch local com `git switch -c ajuste-busca`.
2. Inicie `npm run dev` e entre em [127.0.0.1:3000](http://127.0.0.1:3000) sem senha. Busque um texto inexistente. No editor, abra [catalog.tsx](../src/components/catalog.tsx), encontre “Nenhum livro encontrado”, altere e salve. O Vite recarrega o componente.
3. Confira o texto novo, clique em **Limpar filtros** e veja se a lista voltou. Repita no celular ou em largura reduzida e com os dois temas. Pare o servidor com Ctrl+C. Confira `git diff -- src/components/catalog.tsx`.
4. Se era apenas um exercício, desfaça a sua edição no editor, salve, confira `git status -sb` e volte com `git switch main`. Se quer entregar a mudança, siga [como validar e enviar](#entregar-uma-mudança-no-site). Uma alteração de texto em `src/` é código e gera deploy quando chega à `main`.

## Mapa do repositório

Uma rota define o que abrir em determinado endereço. Um componente desenha um pedaço da tela. Uma função de servidor busca dados protegidos. O servidor já envia a página em HTML e o Solid liga os controles no navegador. Esse processo é a renderização no servidor, seguida de hidratação.

| Local | Para que serve |
| --- | --- |
| [package.json](../package.json) e [package-lock.json](../package-lock.json) | Scripts npm, dependências e versões reproduzíveis. Use Node.js 26 como no Actions. O mínimo declarado é 22.22.0. |
| [tsconfig.json](../tsconfig.json) e [vite.config.ts](../vite.config.ts) | TypeScript estrito, ES2022, Vite, TanStack Solid Start, Nitro e SolidJS. O servidor local escuta em `127.0.0.1:3000` e bloqueia leitura direta de arquivos privados. |
| [src/start.ts](../src/start.ts), [src/auth/](../src/auth/) | Proteção contra pedidos falsificados, cache e redirecionamento de favoritos antigos. |
| [src/router.tsx](../src/router.tsx) e [src/routes/](../src/routes/) | TanStack Solid Router usa os arquivos para montar as rotas. Antecipa o carregamento conforme a intenção do usuário e restaura a rolagem. |
| [src/components/](../src/components/) e [src/styles/](../src/styles/) | Componentes TSX, controles Kobalte, ícones Lucide e CSS. Bricolage Grotesque para os títulos, Figtree para a interface, Source Serif 4 para leitura e Motion para animar a ilustração e a navegação. |
| [src/library/](../src/library/) | Modelos, indexação, originais de desenvolvimento ou volume instalado, leitura, Markdown, links e funções de servidor. |
| [public/](../public/) | Ícones públicos. Qualquer arquivo aqui pode sair sem autenticação. Livros, anexos e capas ficam no repositório do acervo e são servidos pelo leitor a partir do volume. |
| [scripts/](../scripts/) | `start.mjs` inicia o servidor, `health.mjs` confere a prontidão e `preparar-site.sh` testa a imagem. `publish.mjs` prepara o catálogo e `receber.sh` chama o operador no volume da Railway. |
| [tests/](../tests/) | Testes do Node, servidor local, análise do HTML com parse5 e armazenamento simulado. |
| [.github/workflows/](../.github/workflows/), [Dockerfile](../Dockerfile) e [Compose](../compose.yaml) | Validação pública isolada e empacotamento local do site. O workflow de conteúdo pertence ao acervo. |
| [PRODUCT.md](../PRODUCT.md), [DESIGN.md](../DESIGN.md), [.impeccable/](../.impeccable/) | Público, objetivos, convenções visuais e referências de interface. [docs/](README.md) reúne os manuais. |
| [.env.example](../.env.example) e [.gitignore](../.gitignore) | Modelo de configuração e exclusões. `.env.local`, `.output/` e `node_modules/` são locais. |

O arquivo [routeTree.gen.ts](../src/routeTree.gen.ts) é gerado e versionado. Ao criar, renomear ou retirar uma rota, mude o arquivo em `src/routes/`, inicie o Vite para regenerar a árvore e confira o diff gerado. Nunca edite a árvore à mão. As versões exatas das bibliotecas, incluindo as de suporte ao servidor como `unstorage`, estão no lockfile. Não há um banco de dados de usuários ou livros para administrar.

## O caminho de uma página

Imagine alguém abrindo um link direto para um capítulo.

1. [start.ts](../src/start.ts) impede cache de respostas do leitor e aplica proteção contra CSRF. A leitura é anônima.
2. [queries.ts](../src/library/queries.ts) chama as funções de servidor. [repository.server.ts](../src/library/repository.server.ts) resolve os caminhos pelo catálogo. Capítulos e recursos ausentes devolvem 404.
3. O indexador exige `"access": "public"` na ficha antes de ler as edições. O leitor recusa um catálogo antigo ou misto sem autorização para cada obra. Mantenha o arquivo pessoal isolado e jamais aponte o publicador para ele.
4. [source.server.ts](../src/library/source.server.ts) fornece catálogo e arquivos da mesma versão. [markdown.server.ts](../src/library/markdown.server.ts) transforma o texto em HTML e tópicos. O leitor recebe o capítulo, os vizinhos, as outras edições e os dados de navegação. Credenciais, acesso ao disco e assinatura S3 ficam no servidor.
5. [__root.tsx](../src/routes/__root.tsx) monta o documento, o tema e o cabeçalho.

### Estante e leitura

A estante abre em **Ordem de leitura**. A [sequência por projeto](../src/components/reading-order.ts) é aplicada antes de separar os resultados por assunto, Favoritos e Lendo. A busca da estante preserva essa ordem. O catálogo interno continua em ordem alfabética para desempates e para `?ordem=alfabetica`. As outras opções usam `?ordem=recentes` e `?ordem=projeto`. Ao voltar à ordem de leitura, a URL perde apenas o parâmetro `ordem`.

Para cada livro novo, [atualize a lista e o guia](livros.md#ordem-de-leitura). Durante uma troca de versões entre o leitor e o acervo, livros ainda sem posição aparecem ao fim da lista, em ordem alfabética.

O [catálogo](../src/components/catalog.tsx) consulta [fauna.ts](../src/components/fauna.ts) para incluir os animais na busca e dar a cada livro uma cor. Consulte `../tucanuvem-library/docs/capas/colecao.json` no acervo para obter o projeto, o animal e a cor medida no WebP. Ao incluir uma espécie, confira o nome e a cor na ficha da capa no acervo. Valide a busca pelo animal com e sem acentos, abra o livro e confira se a mesma cor acompanha o céu e os morros no sumário e nos capítulos. As imagens continuam no acervo.

As [categorias da estante](../src/library/categories.ts) agrupam projetos por assunto. Um projeto pode participar de várias categorias. Ao adicionar um livro, confira os assuntos da ficha e atribua as categorias no leitor. Um projeto sem classificação usa a coleção de origem. O filtro `categoria` tem prioridade sobre o antigo `colecao`, que ainda aceita endereços da coleção completa.

A [Órbita e o Índice](../src/components/category-picker.tsx) usam as [mesmas opções e contagens](../src/components/category-options.ts) da estante. Para conferir o teclado nos dois temas, siga este percurso com e sem movimento.

1. Na busca, pressione `Shift+Tab` e abra **Categorias** com `Enter` ou espaço. Percorra as opções com as setas, digite as primeiras letras de um nome e teste `Home` e `End`. Com mais de oito opções, confira também `Page Up` e `Page Down`. O nome e a contagem no centro devem mudar sem alterar a URL.
2. Pressione `/` para abrir o Índice. Digite parte de um nome e use as setas para cima e para baixo. Teste uma busca sem resultados e volte à Órbita pelo botão de retorno. Confira que `Tab` e `Shift+Tab` permanecem na janela e que `Esc` devolve o foco a **Categorias** sem aplicar alterações.
3. Reabra a janela e confirme uma opção com `Enter`. Confira o foco no botão, o título e a contagem na estante. Repita com a busca de livros preenchida e verifique se **Todas** preserva o texto.

Confira o [movimento da Órbita](../src/components/orbit-motion.ts) com a página parcialmente rolada. O centro do ícone deve permanecer no mesmo ponto ao abrir e fechar. Pressione `Esc` durante a abertura e confira se a animação inverte a partir daquele quadro. Repita pelo botão de fechar, por um clique no fundo e pela escolha de uma categoria. O Índice deve se recolher sem mostrar a Órbita de novo. Com pausa ou movimento reduzido, a mudança é imediata.

Em 320 × 568 e 568 × 320 px, confira se os oito alvos cabem sem sobreposição. Em 1366 × 768 px, selecione APIs e depois mova o foco para Arquitetura. O anel deve acompanhar o foco enquanto a marca de seleção permanece em APIs.

Na conferência local em 1280 × 720 px, com a página parcialmente rolada, o centro do ícone permaneceu em (424, 360) ao alternar entre APIs, Banco de Dados e Todas pelo teclado. Em 320 × 568 e 568 × 320 px, os oito retratos couberam no tema claro. Com as animações pausadas, o menu abriu já na posição final. Ao redimensionar a janela para 390 × 844 px no tema escuro, o fechamento usou a nova posição do ícone.

Para **Favoritos**, a URL guarda `favoritos=true` e o navegador guarda os identificadores dos livros. Marque o coração de uma obra e alterne entre **Favoritos** e **C# e .NET**. Confira que a URL contém apenas `favoritos=true` ou `categoria=csharp` e que a busca permanece ao trocar de opção. Em endereços antigos com os dois filtros, a categoria ou coleção válida tem prioridade sobre **Favoritos**. Links com `salvos=true` passam a usar `favoritos=true`. O leitor importa a lista existente para `tucanuvem-shelf` se a chave ainda estiver ausente.

Em **Lendo** (`lendo=true`), a estante mostra as obras com marcador neste navegador. Marque um parágrafo e volte à biblioteca. Abra o livro pela ficha e confira se o leitor centraliza o trecho, inclusive na primeira abertura após recarregar a lista. Remova o marcador, volte e confira se a obra saiu de **Lendo**. Sem marcador, o link aponta para o sumário. Uma categoria ou coleção válida tem prioridade sobre as listas pessoais. Se as duas listas estiverem na URL, prevalece **Lendo**.

O [movimento da estante](../src/components/shelf-motion.ts) usa o identificador do livro para comparar as posições antes e depois da filtragem. A lista permanece montada mesmo vazia. As fichas em saída ficam fora do fluxo da lista e da ordem de foco enquanto desaparecem. Para testar, alterne **APIs** e **Arquitetura**. Acompanhe Balcão e Reembolsos, que pertencem às duas categorias. Troque novamente antes do fim do movimento, digite na busca, limpe uma busca vazia e confira se só os resultados finais aceitam foco. Repita em Favoritos e com as animações pausadas. Links antigos com `lista=true` ou `lista=false` devem manter a busca e os filtros ao remover esse parâmetro.

O [leitor](../src/components/reader.tsx) mostra cada capítulo inteiro e monta o [mapa](../src/components/chapter-map.tsx) a partir da ordem do sumário. Abra outro capítulo pelo mapa e escolha uma seção pelo [índice](../src/components/chapter-outline.tsx) abaixo da paisagem. Em telas de até 760 px, use “Neste capítulo” ao lado da paisagem para expandir o índice. Role até a seção seguinte, copie um exemplo e use a busca do navegador para encontrar uma frase da abertura. Confira os links para os capítulos vizinhos ao fim do texto.

Passe o ponteiro sobre um parágrafo ou toque nele. Confira se o clique no texto permite a seleção sem mudar o fundo. Use a lupa e feche a ampliação com `Esc`. Com o foco no parágrafo, use as setas verticais para escolher outro, `Enter` para ampliar e `Tab` para percorrer links e botões. Marque uma parada, mude de capítulo e recarregue. Use **Retomar leitura** para voltar ao trecho. Mova a marca para outro parágrafo, alterne **Concluído** e confira a ficha na estante. A [posição](../src/components/reading-state.ts) guarda apenas idioma, capítulo e âncora.

Novos marcadores guardam no navegador uma assinatura curta do texto do parágrafo. Se a posição mudar, o leitor usa a única correspondência encontrada no capítulo. Se não houver uma correspondência inequívoca, ele avisa e permite remover a marca sem perder o estado de conclusão. As marcas antigas continuam posicionais. O histórico restaura a posição de saída, mesmo quando a visita começou por uma marca.

Ao abrir uma capa marcada em outra aba, o endereço do sumário usa o fragmento `#leitor:retomar`. O leitor procura o marcador daquele livro e idioma no navegador de destino. Se ele não existir, a pessoa fica no sumário. Para indicar um trecho específico a outra pessoa, copie o endereço durante a leitura.

Quando há suporte à API Web Locks, as abas coordenam as gravações de favoritos e de progresso separadamente. Sem esse recurso, o leitor ainda combina as mudanças com o último estado disponível. Gravações exatamente simultâneas podem entrar em conflito. O histórico da aba preserva referências de foco de até 50 visitas recentes após a recarga.

Para conferir **Voltar**, use uma busca com categoria na biblioteca ou em Favoritos, role até uma capa e abra o livro. Troque de capítulo, recarregue e siga uma âncora do índice. O botão usa a busca e a chave de rolagem guardadas no histórico da aba. A URL do capítulo continua compartilhável. Ao abrir o endereço diretamente, o destino de retorno é a biblioteca.

Para testar a recarga, atrase o JavaScript nas ferramentas do navegador e abra um capítulo com várias seções. O HTML inicial já deve conter o texto completo. Quando os botões ficarem interativos, o texto e o sol ou a lua devem manter a posição. A capa e o título entram uma só vez. Recarregue também no meio de um parágrafo e em um link de seção. Pause as animações e confirme que a barra no alto continua indicando o progresso da leitura.

Confira os temas claro e escuro em janela larga e estreita. Recarregue o site, confira o tema e os favoritos, pause o movimento e simule `prefers-reduced-motion: reduce`. As [preferências](../src/components/preferences.tsx) ficam no navegador. Consulte o [guia de design](../DESIGN.md) para decisões de interação e ilustração.

### Conferência de teclado

Use o [guia do W3C sobre teclado](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) para revisar a sequência de foco e a [orientação sobre atalhos de um caractere](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) para revisar a barra de busca. Os cálculos de posição ficam em [keyboard.ts](../src/components/keyboard.ts). O teste de navegador também precisa conferir a ordem real do foco.

1. Comece com `Tab` e teste os links de salto da biblioteca e da leitura. No cabeçalho, abra **Atalhos de teclado**, desative `/`, recarregue e teste na biblioteca e na Órbita. Reative o atalho e feche com `Esc`. O foco volta ao botão que abriu o guia.
2. Confira a ordem de `Tab` em 1280, 390 e 320 px. Com a busca vazia, percorra **Categorias**, o campo de busca e **Ordenar livros**. Digite um termo e confira se **Limpar busca** vem logo após o campo. Volte ao campo e pressione `↓` para ir aos resultados. Percorra a lista com as quatro setas até o último livro. Confira `Home`, `End`, `Espaço`, `Esc` e o retorno com `Shift+Tab`. Remova o último livro dos Favoritos e limpe uma busca vazia. As duas ações devem deixar o foco visível.
3. Abra uma obra com `Enter`, avance para um capítulo e abra o mapa. Confira se `Tab` e `Shift+Tab` ficam na janela. Teste as setas em linhas pares e ímpares. Compare fechar pelo `Esc` com confirmar pelo `Enter`. Confira a seção escolhida no índice e o retorno ao índice pelo `Esc`. Em tela estreita, teste também a abertura por `↓` e o recolhimento por `Esc`.
4. Percorra o texto e copie um exemplo. As setas devem rolar um exemplo largo quando ele recebe foco. Siga **Próximo** e volte pelo histórico. Use **Voltar** depois de mudar de capítulo e veja se o foco reaparece no mesmo livro. Compare o foco com o ponteiro nas capas, paisagens e controles. Repita com animações pausadas e movimento reduzido.

Confira o primeiro e o último livro com mouse e teclado em 1280 × 720 px e em 320 px de largura. O livro deve crescer ao abrir, sem cobrir o título, os controles ou as linhas vizinhas. O animal e o rio acompanham o gesto. Com as animações pausadas, o livro permanece fechado. Em 390 × 844 px com movimento reduzido, confira se o mapa e o índice preservam a posição do foco sem transições.

### Endereços e arquivos

Os segmentos iniciados com `$` variam por livro. No terminal, use aspas simples para esses nomes de arquivo. A forma canônica de um capítulo é `/livros/<id>/<idioma>/<capítulo>`.

| Endereço | Implementação e efeito |
| --- | --- |
| `/entrar` | [Favoritos anteriores](../src/routes/entrar.tsx) redirecionam para destinos locais válidos. |
| `/` | [Catálogo](../src/routes/index.tsx). A URL preserva `q`, `categoria`, `idioma`, `ordem`, `lendo` e `favoritos`, com suporte a `colecao` e `salvos`. |
| `/livros/$livro/` | [Escolha da edição](../src/routes/livros.$livro.index.tsx) em português, ou a primeira que existir. |
| `/livros/$livro/$idioma/` | [Redirecionamento](../src/routes/livros.$livro.$idioma.index.tsx) para `sumario`. |
| `/livros/$livro/$idioma/$capitulo` | [Página de leitura](../src/routes/livros.$livro.$idioma.$capitulo.tsx) com o conteúdo e a navegação. |
| `…/imagens/$arquivo` e `…/arquivos/$arquivo` | [Imagem](../src/routes/livros.$livro.$idioma.imagens.$arquivo.ts) e [download](../src/routes/livros.$livro.$idioma.arquivos.$arquivo.ts). A pasta é resolvida pelo catálogo. Os nomes e tipos são restritos. |

## De onde vêm os dados

- **Local** — no modo de desenvolvimento, o leitor monta o catálogo a partir de `BIBLIOTECA_DIR` ou `../tucanuvem-library/books`. O índice fica em memória até reiniciar o processo. Os arquivos são lidos do disco. Reinicie após mudar título, sumário, metadados, nomes ou estrutura.
- **Railway** — a imagem inicia com `--volume` e exige o diretório `/acervo`. O [leitor do volume](../src/library/volume.server.ts) lê `active` e confere integralmente o catálogo, os capítulos, o índice gzip e os recursos ao carregar uma versão. O [operador](../scripts/volume.mjs) verifica a edição anterior antes de ativar outra.
- **Atualização** — a cada consulta, o identificador lido seleciona uma edição. Consultas simultâneas da mesma versão compartilham a carga. A troca atômica preserva os pedidos em curso. Se o apontador ou a carga falhar, o servidor recusa a consulta. A próxima pode tentar de novo. Sob `/acervo/`, os hashes dão nome aos objetos e catálogos, mas apenas o catálogo atual é servido.
- **Busca nos livros** — [search.server.ts](../src/library/search.server.ts) consulta apenas edições públicas do catálogo ativo. A busca prioriza nomes exatos de livros, projetos e animais. Ela considera o H1 de cada idioma e o rótulo do sumário. O publicador guarda os trechos em um objeto gzip privado, referenciado pelo hash `passagesV1`, obrigatório no volume. A primeira busca textual prepara o índice a partir do objeto já conferido na carga do volume. No modo local, os trechos são extraídos dos capítulos autorizados, com até oito leituras simultâneas. A troca de catálogo invalida esse índice. O navegador recebe no máximo um resultado por capítulo, com uma prévia curta. Não envie o índice inteiro ao cliente.
- **Destino da busca** — [markdown.server.ts](../src/library/markdown.server.ts) usa os mesmos blocos para gerar o índice e os alvos de foco. Ao mudar a extração ou os identificadores, confira a compatibilidade com o índice publicado. Uma alteração incompatível exige uma nova chave de versão e a geração local como alternativa. A suíte de biblioteca confere os alvos no HTML renderizado. O teste de publicação usa um volume temporário.

### O contrato do catálogo

[buildCatalog](../src/library/catalog.server.ts) gera `{ version: 1, books, files }`. `files` associa cada caminho relativo à raiz do acervo a um SHA-256. `books` reúne os dados das fichas, a posição na categoria e as edições por idioma. [model.ts](../src/library/model.ts) descreve o que pode ser exibido. [Veja os arquivos de exemplo](livros.md#1-adicionar-um-livro).

- O identificador do livro deriva de `name`, `edition` e `publication`. O título visível usa o primeiro título principal do sumário da primeira língua disponível, com fallback para `name`. O autor também vem desse sumário. A última língua percorrida que tiver `imagens/capa.webp` define a capa.
- O indexador encontra cada livro pela pasta dentro de uma categoria reconhecida. Ele ordena o catálogo pelo título exibido com `Intl.Collator` em `pt-BR` e comparação numérica. Por exemplo, “Volume 2” aparece antes de “Volume 10”. Os filtros preservam essa sequência.
- Cada edição começa com `sumario`. Vêm as aberturas `00 - …` ou `00-1 - …`, os capítulos citados no sumário e depois os demais arquivos Markdown em ordem de nome, sem duplicação. O texto do link dá o rótulo na lista. O nome do arquivo determina o identificador da página. Apagar só o link não retira o capítulo.
- [repository.server.ts](../src/library/repository.server.ts) converte destinos relativos em rotas e remapeia figuras e downloads permitidos. Endereços externos continuam externos.
- O publicador ignora `project/`. Os dados de `book.json` entram no índice. O arquivo fica fora dos downloads. O [guia do volume](operacao.md#como-o-volume-guarda-os-livros) explica o que é gravado e quando a versão muda.

O [cache de publicação](../scripts/publication-cache.mjs) trata as regras do catálogo e as da busca separadamente. Ao mudar a interpretação das fichas, a lista de recursos permitidos ou a estrutura das edições, prepare a primeira entrega sem `--base`. Assim o publicador volta a percorrer os livros mesmo que o Git não aponte edições no acervo. Para mudanças na extração de trechos, versione `passagesV1` também no leitor. Compare a publicação incremental com uma reconstrução completa em [incremental.test.mjs](../tests/incremental.test.mjs).

## Onde mexer em cada tarefa

### Catálogo e busca

1. Para alterar campos ou controles, comece em [catalog-filters.tsx](../src/components/catalog-filters.tsx). Se criar um parâmetro na URL, valide-o em [index.tsx](../src/routes/index.tsx). A busca limita `q` a 120 caracteres.
2. Altere a seleção de resultados em [category-options.ts](../src/components/category-options.ts). Hoje todas as palavras precisam ocorrer no conjunto de título, projeto, autoria, coleção, categorias e animal da capa. A busca ignora acentos e caixa. Ela não percorre o texto dos capítulos.
3. Mude a apresentação da ficha, a língua ao abrir ou a capa em [book-card.tsx](../src/components/book-card.tsx) e [catalog.css](../src/styles/catalog.css). Teste busca com e sem acento, filtros combinados, edição única, limpar filtros e recarregar uma URL filtrada.

### Leitura, navegação e aparência

- [reader.tsx](../src/components/reader.tsx) organiza a leitura. [chapter-map.tsx](../src/components/chapter-map.tsx) permite escolher outro capítulo. [chapter-outline.tsx](../src/components/chapter-outline.tsx) acompanha a seção durante a rolagem. [chapter-content.tsx](../src/components/chapter-content.tsx) insere o HTML e trata a cópia de código.
- [site-header.tsx](../src/components/site-header.tsx) reúne a marca que leva à biblioteca e os controles de tema e movimento. [preferences.tsx](../src/components/preferences.tsx) usa `tucanuvem-theme` no armazenamento do navegador e restaura a escolha antes da primeira pintura.
- Ajuste as variáveis comuns em [theme.css](../src/styles/theme.css) e as regras gerais em [base.css](../src/styles/base.css). Para uma tela, prefira [reader.css](../src/styles/reader.css) ou [catalog.css](../src/styles/catalog.css).
- Confira teclado, foco ao abrir e fechar painéis, links internos, rolagem para âncoras, voltar pelo navegador, primeiro e último capítulo, código longo e figuras em largura estreita. Trocar de idioma preserva o capítulo quando existe o mesmo identificador. Caso contrário abre o sumário.

### Markdown, acesso público e arquivos

| Tarefa | Sequência de trabalho | Como provar |
| --- | --- | --- |
| Nova regra de Markdown | Crie um caso mínimo em teste. Ajuste o parser, os links ou os títulos em `markdown.server.ts`. Mantenha o HTML bruto desativado. O HTML final entra no DOM via `innerHTML`. | Verifique títulos e âncoras repetidos, notas, bibliografia, código e fórmulas. Roda com markdown-it, markdown-it-footnote, highlight.js e KaTeX via `@mdit/plugin-katex`. |
| Novo formato de recurso | Alinhe a lista de nomes permitidos, indexação, URL em `model.ts`, leitura em `repository.server.ts`, rota HTTP e validação de MIME. | Teste arquivo real, extensão recusada, ausência, livro sem autorização e resposta sem cache. Preserve `nosniff` e a política de mesma origem. Siga a ordem de compatibilidade abaixo. |
| Nova rota ou função de servidor | Use uma rota de leitura como referência. Separe código `.server.ts` da interface, use os dados verificados de `source.server.ts` e valide parâmetros antes de resolver um objeto. | Teste sem sessão, URL direta, navegação interna e destino desconhecido. Atualize os testes se mudar o número de funções. |
| Controle de publicação | Confira se o leitor rejeita catálogos antigos e se os recursos dos livros sem permissão ficam inacessíveis. |

### Categorias e idiomas

Para acrescentar livro a uma categoria já conhecida, basta o acervo. Para criar suporte novo, trabalhe nos dois repositórios.

1. Em [model.ts](../src/library/model.ts), associe a chave de filtro ao nome exibido e ao diretório. Exemplo existente, `arquitetura` aponta para `architecture`. Mantenha a chave antiga se já houver endereços compartilhados.
2. Para um idioma, reveja `languages` e `defaultLanguage`, a validação de `idioma` em `routes/index.tsx`, o título de sumário em `catalog.server.ts`, os rótulos acessíveis de `book-card.tsx`, o idioma em `reader.tsx` e os textos em `catalog.tsx` e `__root.tsx`. Procure condições que presumem só duas línguas nos testes e no código.
3. Monte o caso novo em uma cópia local do acervo, com `book.json`, sumário e capítulo. Para outro idioma mantenha o nome literal `Sumário.md`. Confira se o livro realmente aparece, se a língua abre e se a troca de edição funciona. Uma pasta desconhecida pode passar despercebida pelo indexador.
4. Siga a ordem abaixo antes de colocar o conteúdo na `main` do acervo. Atualize também o guia de livros e as tabelas de categorias.

## Compatibilidade

O servidor do site usa a versão publicada de `tucanuvem`. A entrega fixa o commit da main oficial do leitor a cada execução e exige que a Railway esteja servindo essa versão.

1. Na raiz do acervo, consulte o SHA com `node .github/revisao-leitor.mjs`. Identifique se o ajuste afeta o indexador, o formato, os testes ou o publicador usados pelo acervo. Mudanças isoladas de estilo e correções de texto dispensam trocar a revisão.
2. Em `tucanuvem`, implemente e teste um leitor que continue abrindo o catálogo ativo e aceite o novo. Se mudar a versão do esquema, trate as duas versões explicitamente em `loadEdition`. Verifique também se o publicador consegue ler a versão anterior. Preserve as URLs existentes ou planeje redirecionamentos.
3. Publique primeiro o leitor compatível, confirme o SHA no domínio e abra um livro antigo. Obtenha o SHA de 40 caracteres com `git rev-parse HEAD` no commit validado. Use esse SHA apenas após confirmar que está disponível no GitHub.
4. Em `tucanuvem-library`, valide com o leitor já implantado. Publique o conteúdo autorizado na main e acompanhe [a entrega](operacao.md#quando-publica). Em mudanças de formato, teste também a recuperação do catálogo anterior.
5. Se surgir incompatibilidade, mantenha um leitor capaz de abrir a versão ativa, interrompa os envios dependentes e consulte [recuperação](diagnostico.md#recuperar-o-leitor-ou-o-acervo).

## Entregar uma mudança no site

Na raiz de `tucanuvem`, instale com `npm ci` após clonar ou quando o lockfile mudar. Para alterar uma dependência, use npm na raiz, revise `package.json` e `package-lock.json` juntos e repita a instalação limpa. Preserve os demais pacotes. Para mudanças de workflow, confira também as permissões e os [testes dos filtros](agentes.md#filtros-de-publicação).

```sh
git status -sb
git diff --check
npm run check
```

O comando verifica TypeScript, compila e roda a suíte. Para conferir o build em vez do modo de desenvolvimento, use `npm run build` e depois `npm start` com a configuração local. Pare o processo com Ctrl+C. Veja [testes por área](agentes.md#testes-por-área).

Se está na branch do exemplo e quer enviar a mudança para revisão, selecione somente os caminhos alterados.

```sh
git add -- src/components/catalog.tsx
git diff --cached --check
git diff --cached
```

Depois de conferir o diff, faça o commit e envie a branch.

```sh
git commit -m "Esclarece a mensagem de busca sem resultados"
git push -u origin ajuste-busca
```

Abra [New pull request](https://github.com/amsterdan-dev/tucanuvem/compare), escolha `main` como base e `ajuste-busca` como comparação. Inclua o resultado de `./m validar` no pedido de revisão. Depois do merge, sincronize a `main` e [prepare a imagem do leitor](publicacao.md).

[Voltar ao início](README.md) · [Diagnóstico](diagnostico.md)

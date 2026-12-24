# Tucanuvem

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pessoas que aprendem engenharia de software no computador ou celular, sem cadastro. As capas, os títulos e os nomes dos projetos ajudam a reencontrar cada livro.

## Product Purpose

Encontrar um livro pelo animal da capa, título, projeto, autor, categoria ou coleção. Abrir a edição pela capa e estudar em sessões longas, com acesso imediato aos exemplos.

## Capabilities and Constraints

- A leitura é pública. Só entram obras autorizadas pela Tucanuvem, com seus capítulos, imagens e anexos. Os projetos de referência ficam no repositório público do acervo. O leitor publica somente os materiais autorizados de cada edição.
- A estante apresenta um livro por linha e oferece busca, ordenação e escolha de idioma. O botão Categorias abre a Órbita. O leitor pode explorar os animais das capas ou buscar uma categoria pelo nome no Índice. A escolha é única e inclui Favoritos e Lendo. O coração adiciona ou remove um livro dos favoritos. Lendo reúne os livros com marcador. Abrir uma obra marcada pela estante leva à última parada. O botão Voltar recupera a estante com a seleção de origem. No sumário e nos capítulos, a paisagem assume a cor da capa.
- Cada capítulo ocupa uma página contínua. O mapa leva a outros capítulos e o índice à esquerda permite saltar para uma seção do texto. O leitor também oferece troca de idioma, cópia de código e ampliação de parágrafos. O navegador guarda os favoritos, os livros concluídos e a última parada marcada em cada livro.
- Preservar os originais no repositório público `tucanuvem-library`, as rotas, o acesso sem senha e a stack TanStack Start com SolidJS.
- Os temas claro e escuro trazem a mesma mata de dia e ao anoitecer. Texto e código ficam em superfícies calmas e de alto contraste nos dois temas. A escolha de tema e a pausa das animações ficam no navegador. A preferência do sistema por movimento reduzido tem prioridade.

## Evidence on Hand

Capas, títulos, autores e edições vêm de `tucanuvem-library/books/`. Em produção, o servidor lê o catálogo e os objetos do volume persistente da Railway. O catálogo e o leitor exibem esse conteúdo pelas rotas públicas de leitura. Veja o [manual da Tucanuvem](docs/README.md).

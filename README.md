# Tucanuvem · leitor

A Tucanuvem é uma biblioteca pública feita com TanStack Start, SolidJS e TypeScript. Este repositório, `tucanuvem`, contém o site, o leitor Markdown e o código que gera e publica o catálogo. Os livros e os projetos ficam no repositório privado [`tucanuvem-library`](https://github.com/caranguejo-mg/tucanuvem-library).

Veja [como manter a identidade, os créditos e as páginas públicas](docs/direitos.md).

**Publicação explícita.** Revise autoria, licenças e cada arquivo antes de definir `"access": "public"` na ficha. Os rascunhos devem permanecer locais com `"access": "draft"`. O leitor recusa catálogos antigos sem autorização. Mantenha privados o histórico do acervo e o R2.

**Para editar um livro, trabalhe em `tucanuvem-library`.** O GitHub guarda as revisões. No leitor, execute `./m validar` com Docker. Confira [como ensaiar e publicar pelo computador](docs/entrega-local.md). Push e pull request não solicitam publicação nos workflows atuais.

## [Manual da Tucanuvem e resumo da migração](docs/README.md)

| Para quem vai trabalhar por conta própria | Para quem vai usar um agente |
| --- | --- |
| [Primeiro acesso e exercício local](docs/primeiros-passos.md) · [Adicionar, atualizar e restaurar livros](docs/livros.md) | [Instruções iniciais](AGENTS.md) · [Procedimentos de teste e entrega](docs/agentes.md) |
| [Entender e alterar o leitor](docs/desenvolvimento.md) · [Acessos ao R2 e GitHub](docs/operacao.md) · [Resolver problemas](docs/diagnostico.md) | Para trabalhar só com os livros, abra o [AGENTS.md do acervo](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/AGENTS.md). Ele inclui a validação sem clone do site. |

[Trabalhar nos livros](#como-trabalhar-nos-livros) · [Desenvolvimento local](#desenvolvimento-local) · [Configuração de produção](#configura%C3%A7%C3%A3o-de-produ%C3%A7%C3%A3o)

## Arquitetura em produção

O [leitor em Docker](docs/publicacao.md) responde em HTTP na porta interna 3000. O navegador acessa o leitor. Apenas o servidor consulta o Cloudflare R2, com acesso de leitura ao bucket privado.

1. Na raiz do leitor, `./m preparar-site` valida, compila e testa a imagem. A publicação dos livros é independente. Com autorização, `./m publicar-livros` testa os projetos afetados desde a última entrega e sincroniza o R2.

2. O publicador compara os hashes SHA-256 com o catálogo ativo. Para cada hash ausente, envia o arquivo para `objects/<hash>`. Grava e verifica `catalogs/<hash>` e só então troca `current.json`. A escrita condicional usa o ETag forte da versão lida para evitar que uma publicação sobrescreva outra.
3. O navegador pede o catálogo, o capítulo, a imagem ou o anexo ao servidor da Tucanuvem. O servidor só entrega livros com `"access": "public"` em `book.json`, acessa o R2 diretamente pela API S3 e confere o SHA-256 dos arquivos. O navegador não recebe credenciais do R2. As respostas de leitura usam `no-store`.
4. Cada requisição usa uma única versão do catálogo. Cada instância consulta `current.json` na primeira requisição após 15 segundos de cache. Se a atualização falhar, a instância não prolonga o uso do catálogo expirado. A leitura dos arquivos continua dependendo do R2.

A pasta `project/` de cada livro fica no Git privado. Para oferecer um exemplo aos leitores, o autor prepara um anexo em `arquivos/` na pasta do idioma.

A imagem contém somente o leitor compilado e seu ambiente de execução. Mantenha o acervo e o bucket privados. Deixe `r2.dev` desativado.

## Desenvolvimento local

### Só com o repositório público

O leitor pode ser testado sem acesso ao acervo, ao R2 ou a qualquer conta. Na raiz de uma cópia limpa, rode com Docker e Git em um terminal Bash ou Zsh.

```sh
git archive HEAD | docker run --rm -i -w /tmp/site node:26-bookworm-slim sh -ec '
  tar -xf -
  npm ci --ignore-scripts --no-audit --no-fund
  npm run check:site
'
```

O comando usa o último commit. Para conferir edições ainda sem commit com Node.js 26, execute `npm ci --ignore-scripts` e `npm run check:site`. Para abrir o leitor com um capítulo de exemplo, siga o [ensaio local](docs/primeiros-passos.md#ensaio-local).

A [verificação pública](.github/workflows/validar-margem.yml) roda em solicitações de mudança para `main` que afetem os caminhos listados no arquivo ou por disparo manual. Há uma tarefa com limite de cinco minutos. Ela confere os tipos e testa a busca, a exclusão de rascunhos e o publicador com dados fictícios. Nenhuma credencial do acervo ou de produção deve ser cadastrada aqui. Em contribuições externas, use apenas esse ensaio isolado até revisar o código.

### Com acesso ao acervo privado

Para validar tudo com Git, Bash e Docker, use os clones vizinhos e execute `./m validar` na pasta do leitor. Para obter a imagem pronta e testar a recuperação após falha no armazenamento, use `./m preparar-site`. O procedimento abaixo é uma alternativa para editar o site com recarga automática.

Para rodar o leitor com o acervo local, use Node.js 26 e Git com acesso aos dois repositórios. Em uma instalação nova, clone as duas pastas lado a lado a partir do mesmo diretório.

```sh
git clone https://github.com/caranguejo-mg/tucanuvem.git books
git clone https://github.com/caranguejo-mg/tucanuvem-library.git margem-library
cd books
npm ci
test -f .env.local || cp .env.example .env.local
```

Não é necessário configurar login. Deixe as variáveis `R2_*` sem definir para usar os livros locais.

```sh
npm run dev
```

Abra [127.0.0.1:3000](http://127.0.0.1:3000). O leitor usa `../margem-library/books`. Para outro caminho, exporte `BIBLIOTECA_DIR` no terminal antes de iniciar o leitor ou os testes. Aponte para a pasta que contém as categorias. Recarregue a página após editar o texto. Reinicie o servidor ao mudar sumários, metadados ou estrutura de arquivos.

### Validar o leitor e o acervo

Em `books`, execute `npm run check`. A suíte verifica os tipos, gera o build, testa a separação entre livros publicados e privados e percorre as edições, os links, as âncoras e os arquivos. Também simula uma publicação interrompida e uma atualização sem reiniciar o servidor. A validação local usa credenciais temporárias de teste e dispensa acesso ao R2 de produção.

Para conferir o build local, execute `npm run build` e depois `npm start`.

### Validação manual

A compilação da imagem, os testes com os livros e a publicação ficam no computador do responsável. O GitHub Actions do leitor só verifica o código.

## Como trabalhar nos livros

Na raiz do leitor, execute `cd ../margem-library`. A pasta `books/` dentro do acervo contém as categorias. O [guia do acervo](https://github.com/caranguejo-mg/tucanuvem-library#readme) traz exemplos completos e comandos de Git.

1. Confira `git status -sb`. Com a árvore limpa, execute `git switch main` e `git pull --ff-only origin main`.
2. Escolha a operação na tabela. Substitua os campos entre `<` e `>` pelos caminhos e commits reais.
3. Revise `git diff --cached` e `git diff --cached --check`. Com os clones lado a lado, rode `npm --prefix ../books run check`. Para reproduzir a revisão fixa da automação ou trabalhar sem clone vizinho, veja as [opções de validação do acervo](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/AGENTS.md#4-validar-mesmo-com-apenas-este-repositório).
4. Com autorização de entrega, faça o commit e o push no acervo. Execute `../books/m publicar-livros`, confira o catálogo confirmado e [interprete o resultado](https://github.com/caranguejo-mg/tucanuvem-library#interpretar-o-resultado). Aguarde cerca de 15 segundos e recarregue a página afetada.

| Operação | O que fazer no acervo |
| --- | --- |
| [Adicionar um livro](https://github.com/caranguejo-mg/tucanuvem-library#adicionar-um-livro) | Crie `books/<categoria>/<livro>/book.json` e uma pasta `pt-br/` ou `en/` com `Sumário.md` e pelo menos um capítulo. O catálogo ordena os livros automaticamente pelo título exibido. Selecione os novos arquivos com `git add`. |
| [Atualizar um livro](https://github.com/caranguejo-mg/tucanuvem-library#atualizar-um-livro) | Edite a pasta do idioma, confira os links relativos e selecione os arquivos alterados com `git add`. Preserve os metadados e os nomes dos capítulos para manter as URLs. |
| [Restaurar um livro](https://github.com/caranguejo-mg/tucanuvem-library#restaurar-um-livro) | Consulte `git log --oneline -- <caminho>`. Para desfazer um commit inteiro, use `git revert --no-commit <SHA>`. Para recuperar um arquivo, use `git restore --source=<SHA-bom> --staged --worktree -- <caminho>`. |

## Configuração de produção

O [contrato do contêiner](docs/publicacao.md) descreve o segredo de leitura, o isolamento e as sondas. O [publicador de livros](docs/entrega-local.md) usa outra credencial e só roda com autorização de publicação. Não coloque credenciais no Git nem no build.

### Quando mudar o formato do acervo

As [categorias e os idiomas](src/library/model.ts), o [catálogo](src/library/catalog.server.ts), o [cliente R2](src/library/r2.server.ts) e a [seleção da fonte de leitura](src/library/source.server.ts) ficam neste repositório. Para mudar o validador, o formato ou o publicador, valide aqui e disponibilize a revisão no GitHub. Se o formato mudar, publique primeiro um leitor compatível com o catálogo ativo e o novo. Depois atualize `READER_REVISION` no workflow do acervo para o SHA completo validado. Uma correção de texto não exige mudar essa revisão.

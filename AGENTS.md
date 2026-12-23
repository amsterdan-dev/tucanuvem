# Tucanuvem · instruções para agentes

**Clones locais.** O repositório `tucanuvem` fica em `tucanuvem/` e `tucanuvem-library` em `tucanuvem-library/`. A pasta de conteúdo é `tucanuvem-library/books/`.

**Marca pública e assinatura editorial.** Use Tucanuvem no leitor e nas edições próprias. Use o prefixo `tucanuvem-` nas skills. Preserve os endereços públicos, os dados dos leitores e as referências históricas de auditorias e entregas anteriores. Consulte o [guia de direitos e identidade](docs/direitos.md).

Este é o repositório público [amsterdan-dev/tucanuvem](https://github.com/amsterdan-dev/tucanuvem), que contém o **programa**. A Tucanuvem em produção é uma biblioteca pública. A autorização de leitura de todas as edições e recursos é explícita em `book.json` com `"access": "public"`. Rascunhos usam `"access": "draft"`. Não inclua obras de terceiros, originais, notas de operação, material de acesso ou histórico de clones anteriores no Git do site. O conteúdo vem de outro repositório público e é lido pelo servidor em um volume persistente da Railway. O operador tem acesso de escrita separado. Responda em português quando o pedido vier em português.

Para a identidade, o movimento e a entrega abra [as skills locais](.agents/skills/) `tucanuvem-design`, `tucanuvem-motion` ou `tucanuvem-deploy`, cada uma em seu `SKILL.md`. Para conteúdo confira `../tucanuvem-library/EDITORIAL.md` e `../tucanuvem-library/docs/metodologia/memoria.md` no acervo, inclusive a restrição de entrega vigente.

## Antes de alterar

1. Leia o pedido atual, [o resumo da arquitetura](docs/README.md) e a seção da tarefa na tabela abaixo. Confirme os caminhos com `pwd` e `git rev-parse --show-toplevel`. Confira `git status -sb`, `git diff --stat` e `git diff --cached --stat` nos clones envolvidos. Verifique as instruções locais do diretório de destino.
2. Para livros, localize o acervo em `../tucanuvem-library` ou no caminho informado. **O texto fica em `tucanuvem-library/books/`.** Antes de editar, leia o [AGENTS.md do acervo](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/AGENTS.md), o [README do acervo](https://github.com/amsterdan-dev/tucanuvem-library#readme) e o arquivo alvo. Não recrie `biblioteca/` neste repositório. Não copie o acervo para `public/` ou para o build.
3. Preserve mudanças de terceiros. Não descarte edições, não misture arquivos alheios no commit e não faça push forçado. Se precisar sincronizar um clone limpo na `main`, use `git pull --ff-only origin main`. Confira se já há commits locais antes de enviar. Uma recuperação começa pela prévia do diff.
4. Verifique os arquivos reais e os workflows da revisão em uso. Identificadores e contagens da entrega são históricos. Não reutilize uma autorização de teste, publicação, troca de credencial ou remoção de uma tarefa anterior em outra tarefa.

## Escolha o destino

**Ordem de leitura.** A [lista de todos os livros públicos](docs/ordem-de-leitura.md) define a ordem padrão da estante. A cada livro novo, inclua o `project` da ficha em [reading-order.ts](src/components/reading-order.ts) na posição pedagógica adequada. Siga [o procedimento de atualização](docs/livros.md#ordem-de-leitura), gere o guia com `node scripts/reading-order.mjs` e execute `npm run check`. Revise a lista também ao retirar, restaurar ou renomear uma obra. Mantenha rascunhos fora do leitor público.

Para retomar a metodologia da Tucanuvem a partir do leitor, abra `../tucanuvem-library/docs/metodologia/plano.md`. O plano reúne as nove etapas, o histórico, as evidências da auditoria e a próxima ação. Atualize o progresso no acervo.

Para criar ou revisar livros, leia também [o padrão didático](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/docs/didatica.md) e [a validação dos projetos](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/docs/validacao.md) em `../tucanuvem-library/docs/`. O arquivo [colecao-dotnet.md](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/docs/colecao-dotnet.md) preserva os volumes 12 a 24. Priorize a didática e a profundidade em todas as disciplinas.

| Pedido | Onde agir | Roteiro |
| --- | --- | --- |
| Adicionar, corrigir, traduzir ou restaurar livro | `tucanuvem-library/books/<categoria>/<pasta>/` | [Receitas com comandos](docs/livros.md) e [conferência do catálogo](docs/agentes.md#alterar-livros) |
| Editar eShopOnWeb ou MyMeetings como software | `tucanuvem-library/books/csharp/<pasta>/project/` | [Testes dos projetos](docs/agentes.md#projetos-de-estudo). Confirme se o pedido é sobre o projeto ou sobre o texto. |
| Busca, interface, Markdown, rotas, acesso público | `tucanuvem/src/` e `tucanuvem/tests/` | [Mapa e receitas](docs/desenvolvimento.md) e [testes](docs/agentes.md#testes-por-área) |
| Novo idioma, categoria, tipo de arquivo ou formato de catálogo | Leitor em `tucanuvem`, depois confirme o deploy e publique o conteúdo em `tucanuvem-library` | [Compatibilidade](docs/desenvolvimento.md#compatibilidade) |
| Publicador de livros | `tucanuvem/scripts/publish.mjs` e `tucanuvem/src/library/`. O [workflow do acervo](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/.github/workflows/acervo.yml) resolve o SHA da main oficial por execução. | [Railway e acessos](docs/operacao.md) e [testes técnicos](docs/agentes.md) |
| Preparação do leitor | [Dockerfile](Dockerfile), [Railway](.railway/railway.ts), [Compose](compose.yaml), [ensaio](scripts/preparar-site.sh) | [Contrato da imagem](docs/publicacao.md) e [testes](docs/agentes.md#testes-por-área) |
| Senha, tokens, SSH, falha de produção | Primeiro identifique serviço, consumidor e escopo | [Painéis e rotação](docs/operacao.md), [diagnóstico](docs/diagnostico.md) |
| Manuais | README e `docs/` do repositório correspondente | Preserve os atalhos, teste os comandos em cópias descartáveis e confira as âncoras. |

## Implementar e conferir

- Prefira [o fluxo local em Docker](docs/entrega-local.md). Execute `./m validar`, acrescente `--livro pasta` para o laboratório e use `./m preparar-site` e `./m publicar-livros --simular` nos ensaios. Não carregue credenciais nos testes.
- Nos testes descartáveis, siga a [manutenção local](docs/entrega-local.md#manutenção-local). Use o validador ou `./m laboratorio` com cópia temporária e dados fictícios. Preserve o estado do estudante, volumes persistentes e recursos de outros projetos. Nunca execute uma limpeza global do Docker.

- Use Node.js 26 e npm. Na raiz do leitor, execute `npm ci` na instalação inicial ou após mudança do lockfile. Use `npm run dev` sem login e `npm run check` para tipos, build e testes. [Preparação local](docs/primeiros-passos.md).
- Na raiz do acervo, `npm --prefix ../tucanuvem run check` testa o leitor vizinho. Compare o SHA dele com o resultado de `node .github/revisao-leitor.mjs` na raiz do acervo. Se diferir ou se só houver o acervo, siga a [seção 4 do acervo](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/AGENTS.md#4-validar-mesmo-com-apenas-este-repositório). Diferencie a conferência local sem rede da validação completa.
- Para interface, leia [PRODUCT.md](PRODUCT.md) e [DESIGN.md](DESIGN.md). Preserve os dois temas, uso no celular e acessibilidade. Use TypeScript estrito, SolidJS e as rotas do TanStack Start. `src/routeTree.gen.ts` é gerado pelo Vite. Mantenha arquivos privados e credenciais no servidor e teste acesso sem sessão.
- Para conteúdo, preserve `book.json`, nomes de arquivo, acentos, URLs, outras línguas e `project/` fora do escopo. Use cópias temporárias nos ensaios. Somente com autorização específica de publicação e restauração, siga a [seção 8 do acervo para o teste real de MyMeetings](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/AGENTS.md#8-teste-reversível-do-mymeetings).
- Para operações, nunca exiba valores de secrets, senhas, cookies ou chaves, inclusive em logs. Mantenha rascunhos locais e pacotes de operação privados. O Git do acervo é público. O Actions do site usa apenas `npm run check:site`, com dados fictícios. Não adicione credenciais nem use código de contribuições sem revisão em operações privilegiadas. O processo HTTP lê `/acervo` sem escrita e sem credenciais. Preparação, transferência e ativação exigem escopo próprio. Não grave `active` à mão, não apague objetos para corrigir texto e preserve hashes, controle da versão anterior e autorização de publicação.

## Concluir

Revise `git diff --cached --check` e o diff selecionado. `./m preparar-site` gera e ensaia a imagem local. Administração do servidor e entrega remota são tarefas separadas. Só com autorização, envie os caminhos aprovados ao GitHub e prepare o pacote local com `./m publicar-livros`. Um push autorizado em `books/` na main do acervo aciona a [entrega automática](docs/operacao.md#quando-publica). Reserve `./m ativar-livros` para instalação ou recuperação autorizada. [Confira o SHA e o destino](docs/agentes.md#acompanhar-uma-entrega).

Informe arquivos, repositório, testes e limitações. Se houve envio, informe commit, comando ou link da execução, etapa executada ou pulada e resultado verificado no destino. Não declare produção atualizada só porque um teste local passou.

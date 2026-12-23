# Tucanuvem · comece aqui

A Tucanuvem e o código do leitor são públicos. Os originais, o histórico do acervo e os pacotes são privados. Os links para o acervo exigem permissão. A partir da abertura, só entram livros com `"access": "public"`. Menções à senha e ao login em registros anteriores se referem ao leitor privado.

**Quero corrigir um livro.** Se você tem apenas o acervo, comece pelo [guia de edição do acervo](https://github.com/caranguejo-mg/tucanuvem-library#atualizar-um-livro). Para abrir a biblioteca no computador, siga a [preparação com os dois clones](primeiros-passos.md) e o [passo a passo de edição](livros.md#2-atualizar-um-livro). Use o [guia de entrega](entrega-local.md).

[Preparar a imagem do leitor](publicacao.md) · [Ver os livros no GitHub](https://github.com/caranguejo-mg/tucanuvem-library/tree/main/books) · [Acompanhar validações](https://github.com/caranguejo-mg/tucanuvem-library/actions/workflows/acervo.yml) · [Painéis e credenciais](operacao.md) · [Instruções para agentes](../AGENTS.md)

## Escolha a tarefa

| Quero… | Onde começar |
| --- | --- |
| Conferir a marca, os créditos, as licenças e a privacidade | [Guia de direitos e identidade](direitos.md) |
| Entender Git, instalar as ferramentas ou abrir a biblioteca no computador | [Primeiros passos](primeiros-passos.md) |
| Fazer a primeira edição sem mexer nos livros reais | [Ensaio local com um livro fictício](primeiros-passos.md#ensaio-local) |
| Cadastrar um livro, escolher a categoria e escrever o sumário | [Adicionar](livros.md#1-adicionar-um-livro) |
| Corrigir texto, incluir capítulo, capa, figura, tradução ou anexo | [Atualizar](livros.md#2-atualizar-um-livro) |
| Trazer de volta um arquivo, uma edição, um livro ou uma publicação inteira | [Restaurar](livros.md#3-restaurar-um-livro) |
| Enviar, acompanhar e confirmar no site | [Publicar](livros.md#4-validar-e-publicar) |
| Mudar a interface, a busca, o login ou a maneira de exibir Markdown | [Desenvolver o leitor](desenvolvimento.md) |
| Compilar e testar o leitor em Docker | [Publicação do site](publicacao.md) |
| Localizar os painéis, configurar serviços ou trocar uma credencial | [Operação da Tucanuvem](operacao.md) |
| Resolver uma falha ou voltar para uma versão que funcionava | [Diagnóstico e recuperação](diagnostico.md) |
| Orientar um agente com pouco contexto | [Instruções do site](../AGENTS.md) · [Instruções do acervo](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/AGENTS.md) · [Roteiros técnicos](agentes.md) |

## O que mudou na migração

O leitor e o acervo têm versões independentes. `tucanuvem` fica em `tucanuvem/` e guarda a aplicação. `tucanuvem-library` fica em `margem-library/` e guarda os textos, capas e projetos em `margem-library/books/`. O navegador só acessa o leitor.

```mermaid
flowchart LR
  A["Git público do leitor"] --> B["Dockerfile na Railway"]
  B --> C["Tucanuvem · Node"]
  D["Acervo privado"] --> E["Publicador autorizado"]
  E -->|pacote via Console ou SSH| O["Operador na Railway"]
  O -->|ativação| V[("Volume persistente")]
  V -->|somente leitura| C
  N["Navegador"] --> P["Proxy HTTPS"] --> C
```

O servidor verifica hashes, permissões e a versão do catálogo. Após a preparação local, [ative a cópia verificada](publicacao.md#atualizar-e-reverter) antes de conferir a página.

## O que um push na main aciona

O GitHub verifica o código do leitor em pull requests selecionados e por solicitação manual. A conexão da Railway ao GitHub pode publicar a aplicação ao receber um push na main. Execute `./m validar` para a conferência geral e `./m preparar-site` para testar a aplicação empacotada. O comando não instala nada em um servidor.

Para os livros, veja [quando o acervo publica](operacao.md#quando-publica). Com `--base`, o publicador considera as diferenças desde o pacote indicado, inclusive exclusões. Um arquivo Markdown de um livro é conteúdo.

## Consulta rápida no terminal

Os comandos desta tabela são lembretes para usar na pasta `margem-library`, com a `main` atualizada e sem trabalho pendente. Substitua os nomes de exemplo e `SHA_BOM` antes de executar. Na primeira vez, abra o passo a passo da tarefa.

| Quero | Comandos principais |
| --- | --- |
| [Adicionar](livros.md#1-adicionar-um-livro) | `mkdir -p books/go/filas-em-go/pt-br`. Prepare `book.json`, `Sumário.md` e um capítulo. Use `git add --` com os três caminhos do exemplo. [Atualize a ordem de leitura](livros.md#ordem-de-leitura) no leitor. |
| [Atualizar](livros.md#2-atualizar-um-livro) | Defina `arquivo='books/csharp/mymeetings/pt-br/Sumário.md'`, edite com `nano "$arquivo"` e confira `git diff -- "$arquivo"` antes de `git add -- "$arquivo"`. |
| [Restaurar](livros.md#3-restaurar-um-livro) | Defina `arquivo` como acima. Consulte `git log --follow --oneline -- "$arquivo"` e `git show "SHA_BOM:$arquivo"`. Após confirmar o conteúdo, use `git restore --source=SHA_BOM --staged --worktree -- "$arquivo"`. O guia explica como recuperar o livro inteiro. |
| [Validar e publicar](livros.md#4-validar-e-publicar) | Confira `git diff --cached` e execute `npm --prefix ../tucanuvem run check`. Se passar, use `git commit -m "Descreva a mudança"` e `git push origin main`. Com autorização, prepare o pacote com `../tucanuvem/m publicar-livros` e siga a [ativação](publicacao.md#atualizar-e-reverter). |

### Exemplo completo de correção de um sumário

**Pare se uma etapa apresentar erro.** Se `git status -sb` listar arquivos que você não esperava, preserve o trabalho antes de continuar. O [guia dos livros](livros.md) inclui a criação dos arquivos e os comandos de restauração.

```sh
cd "$HOME/projetos/margem-library"
git status -sb
```

Com a pasta limpa, atualize a cópia e abra o arquivo no editor de sua preferência.

```sh
git switch main
git pull --ff-only origin main
arquivo='books/csharp/mymeetings/pt-br/Sumário.md'
nano "$arquivo"
```

Depois de salvar, confira e valide. No `nano`, use Ctrl+O, Enter e Ctrl+X. Digite `q` para sair de uma tela paginada do Git.

```sh
git add -- "$arquivo"
git diff --cached --stat
git diff --cached
npm --prefix ../tucanuvem run check
```

Só depois de os testes passarem e você reconhecer todas as alterações selecionadas, envie.

```sh
git commit -m "Corrige o sumário do MyMeetings"
git push origin main
git rev-parse --short HEAD
```

Com autorização, execute `../tucanuvem/m publicar-livros` e confira o SHA da entrega e a cópia do pacote. Após a ativação autorizada na Railway, confira o resultado no leitor. A publicação dos livros é uma operação separada do Actions do site.

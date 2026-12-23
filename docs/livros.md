# Como cuidar dos livros da Tucanuvem

[Início](README.md) · [Preparar o computador](primeiros-passos.md) · [Adicionar](#1-adicionar-um-livro) · [Atualizar](#2-atualizar-um-livro) · [Restaurar](#3-restaurar-um-livro) · [Publicar](#4-validar-e-publicar)

Todos os comandos desta página partem da raiz de **`margem-library`**. Escolha uma das tarefas 1, 2 ou 3 e termine na seção 4. Você pode fazer tudo com um editor e o terminal. A edição local dispensa acesso à hospedagem.

Uma ficha sem `"access": "public"` fica fora do índice. Use `"access": "draft"` em rascunhos locais. Confira direitos, créditos e anexos antes da publicação. O arquivo privado permanece fora do site.

## Antes de cada tarefa

```sh
cd "$HOME/projetos/margem-library"
git status -sb
git -C ../tucanuvem status -sb
```

Pare se houver mudanças desconhecidas. Se ambas as pastas estiverem limpas e sem commits locais pendentes, use a versão mais recente de cada uma.

```sh
git -C ../tucanuvem switch main
git -C ../tucanuvem pull --ff-only origin main
git switch main
git pull --ff-only origin main
pwd
```

A última linha deve terminar em `/margem-library`. Se mudou o `package-lock.json` do leitor ou se acabou de clonar, execute `npm --prefix ../tucanuvem ci`. A automação usa uma [revisão fixa do leitor](operacao.md#quando-publica) que pode diferir da sua cópia. Abra o [guia do próprio acervo](https://github.com/caranguejo-mg/tucanuvem-library#readme) para consultar as convenções junto dos arquivos.

## 1. Adicionar um livro

### Escolher a pasta

| Categoria no site | Pasta em `margem-library` |
| --- | --- |
| Go | `books/go/` |
| C# e .NET | `books/csharp/` |
| Arquitetura | `books/architecture/` |
| Infraestrutura | `books/infrastructure/` |
| IA | `books/ai/` |
| Banco de Dados | `books/databases/` |

Crie cada livro dentro de uma categoria conhecida. Uma pasta de categoria inventada não será indexada sem uma [mudança no leitor](desenvolvimento.md#categorias-e-idiomas). Para descobrir onde está um livro existente, execute `find books -name book.json -not -path '*/project/*' | sort`.

O exemplo usa **Filas em Go**. Em um trabalho real, substitua o nome da pasta, os metadados e o texto. Para experimentar sem risco, use o [ensaio temporário](primeiros-passos.md#ensaio-local).

```text
books/go/
└── filas-em-go/
    ├── book.json
    ├── pt-br/
    │   ├── Sumário.md
    │   ├── 01 - Primeiro consumidor.md
    │   ├── imagens/                 opcional
    │   └── arquivos/                opcional
    ├── en/                          opcional, mesma estrutura
    └── project/                     privado, exigido em novos livros de programação
```

### Criar os três arquivos mínimos

```sh
livro='books/go/filas-em-go'
mkdir -p books/go
mkdir "$livro"
mkdir "$livro/pt-br"
nano "$livro/book.json"
```

Se `mkdir "$livro"` disser que a pasta já existe, pare e verifique se o livro já está cadastrado. No editor, salve o JSON abaixo em UTF-8. Use aspas duplas, sem comentários nem vírgula após o último campo.

```json
{
  "name": "Filas em Go",
  "project": "Fila",
  "access": "draft",
  "edition": "1ª edição",
  "publication": "2026-12-16"
}
```

`edition` usa um número seguido de `ª edição`. A publicação pode ser `2026`, `2026-05` ou `2026-05-12`, conforme a precisão da data conhecida. Use a data da publicação do livro. Nome, edição e data formam o identificador da URL, aqui `filas-em-go-1-edicao-2026`. Duas edições distintas precisam de pastas e identificadores distintos.

Agora abra `nano "$livro/pt-br/Sumário.md"`. Use exatamente esse nome, inclusive o acento. O primeiro título de nível 1 e a linha de autoria alimentam o cartão no catálogo.

```markdown
# Filas em Go

- **Autora:** Tucanuvem

> **Como esta edição foi feita.** Tucanuvem é a assinatura editorial. Esta é uma publicação independente. Descreva aqui quem preparou a edição, o uso real de IA, os testes e os créditos pertinentes.

1. [Primeiro consumidor](01%20-%20Primeiro%20consumidor.md)
```

Abra `nano "$livro/pt-br/01 - Primeiro consumidor.md"` e escreva o capítulo.

```markdown
# Primeiro consumidor

Receba a primeira mensagem da fila.

## Confirmar a entrega

Registre o resultado antes de confirmar o processamento.

[Voltar ao sumário](Sum%C3%A1rio.md)
```

Em Markdown, `#` inicia um título, `##` uma seção e `[texto](destino)` cria um link. No **destino** de um link escreva `%20` para espaço e `%C3%A1` para `á`. No **nome do arquivo no disco** use o espaço e o acento normais. Para apontar a uma seção, acrescente `#confirmar-a-entrega` ao destino do capítulo.

### Ordem de leitura

A [sequência recomendada](ordem-de-leitura.md) é a ordem padrão da estante. Atualize a lista sempre que um livro entrar no catálogo. O sumário de cada edição continua organizando os capítulos.

1. Identifique quais conhecimentos a apresentação do livro pressupõe e quais obras ensinam esses assuntos. Posicione o livro depois delas e antes das que se apoiam nele. A data de publicação não determina a posição.
2. No leitor, edite [reading-order.ts](../src/components/reading-order.ts). Insira o valor exato de `project` de `book.json` uma única vez na etapa escolhida. Uma tradução da mesma obra mantém a posição. Se o projeto mudar de nome, atualize a chave. Ao retirar ou restaurar uma obra, retire ou recoloque a chave.
3. Com as fichas públicas autorizadas no acervo vizinho, rode `node scripts/reading-order.mjs` na raiz de `tucanuvem`. O [gerador](../scripts/reading-order.mjs) refaz os números, títulos e links. Gere o guia novamente se mudar o título ou o endereço de uma edição. Mantenha os rascunhos privados.
4. Execute `npm run check`. A verificação compara o guia com o catálogo público e rejeita projetos ausentes, repetidos ou sem posição. Confira a primeira página e uma categoria. Inclua a lista e o guia gerado na revisão do leitor e coordene a publicação com a do acervo.

### Selecionar os arquivos

Confira o cartão em [cópia descartável](primeiros-passos.md#ensaio-local), com `public` somente na cópia. No original, mantenha `draft` local até a entrega autorizada e revisada. Só então troque para `public` e selecione os arquivos.

```sh
git add -- "$livro/book.json" "$livro/pt-br/Sumário.md" \
  "$livro/pt-br/01 - Primeiro consumidor.md"
```

Inclua separadamente os recursos que realmente criou. [Vá para a validação](#4-validar-e-publicar).

## 2. Atualizar um livro

### Corrigir um sumário ou capítulo

Exemplo com o [MyMeetings](https://github.com/caranguejo-mg/tucanuvem-library/tree/main/books/csharp/mymeetings/pt-br). Para corrigir um capítulo, troque apenas o caminho da primeira linha. Liste os nomes com `ls 'books/csharp/mymeetings/pt-br'`.

```sh
arquivo='books/csharp/mymeetings/pt-br/Sumário.md'
nano "$arquivo"
git diff -- "$arquivo"
git add -- "$arquivo"
```

Salve antes do `git diff`. Se o arquivo contiver outra alteração que você não quer enviar, use `git add -p -- "$arquivo"` no lugar do `git add` para selecionar trechos. [Vá para a validação](#4-validar-e-publicar).

### Incluir, mover ou retirar um capítulo

1. Crie o `.md` diretamente na pasta do idioma. Use uma numeração coerente, por exemplo `02 - Segunda mensagem.md`. Inclua o título e o texto. Acrescente `2. [Segunda mensagem](02%20-%20Segunda%20mensagem.md)` no sumário de Filas em Go.
2. Para reordenar, mova os links no sumário antes de considerar renomear arquivos. Aberturas como `00 - Introdução.md` têm prioridade. Os demais capítulos listados seguem a ordem dos links. Arquivos `.md` restantes também podem ser publicados. Mantenha rascunhos fora da edição.
3. Renomear o arquivo pode quebrar favoritos. Procure referências antigas com `git grep -n -F 'Segunda%20mensagem.md' -- books/go/filas-em-go`. Corrija todos os links para um arquivo movido ou retirado. Só remover o link do sumário **não** retira o texto do catálogo.
4. Selecione os caminhos exatos, inclusive os nomes anteriores em caso de remoção. Use `git add -A -- 'caminho-antigo' 'caminho-novo'` apenas com os caminhos reais. Confira se ainda resta pelo menos um capítulo além do sumário.

### Capa, figura, anexo e projeto de estudo

Exemplo para o livro criado acima. Prepare as pastas que for usar, copie os arquivos pelo gerenciador de arquivos e abra o capítulo para inserir os links.

```sh
edicao='books/go/filas-em-go/pt-br'
mkdir -p "$edicao/imagens" "$edicao/arquivos"
```

| Recurso | Destino e exemplo |
| --- | --- |
| Capa | `imagens/capa.webp`. O cartão a encontra pelo nome. Use WebP de verdade. |
| Figura | `imagens/fila-01.png` e `![Ordem de entrega](imagens/fila-01.png)`. São aceitos GIF, PNG, JPG, JPEG e WebP. |
| Download | `arquivos/exemplo-01.tar.gz` e `[Baixar código](arquivos/exemplo-01.tar.gz)`. Confira o pacote com `tar -tzf "$edicao/arquivos/exemplo-01.tar.gz"` e revise os arquivos antes de compartilhar. |
| Projeto completo | `books/go/filas-em-go/project/` fica ao lado dos idiomas e fora do volume. Para entregar código aos leitores, prepare um anexo separado e revisado. |

Não use subpastas nem links simbólicos em `imagens/` ou `arquivos/`. Comece por letra ou número. Prefira letras minúsculas sem acento, números e hífen. Imagens também aceitam ponto e sublinhado. Evite arquivos ocultos. Cada recurso aceito de um livro público fica disponível a qualquer visitante, mesmo sem um link no texto. Nunca inclua senhas, arquivos `.env`, dados pessoais, a pasta `.git` ou chaves nos pacotes.

Para uma figura nova, por exemplo, selecione a figura e o capítulo que a usa.

```sh
git add -- "$edicao/imagens/fila-01.png" "$edicao/01 - Primeiro consumidor.md"
```

Se só substituiu a imagem no mesmo caminho, basta selecionar a imagem. A atualização usa o conteúdo do arquivo. Recarregue a página após publicar.

### Tradução, nova edição e correção de título

- **Traduzir** — crie `en/` ou `pt-br/` ao lado do idioma existente e compartilhe o mesmo `book.json`. Mesmo em inglês, use `Sumário.md`. Inclua os capítulos e os recursos usados. Preserve os identificadores dos capítulos quando possível. A troca de idioma tenta abrir o mesmo identificador e volta ao sumário se não o encontrar.
- **Nova edição** — crie outra pasta com seu próprio `book.json`. Mantenha a antiga se quiser que as duas coexistam. Reutilizar os três campos gera duplicidade.
- **Corrigir o título exibido** — confira o primeiro `#` do sumário e a autoria na primeira edição disponível, com preferência por `pt-br`. Alterar `book.json` pode mudar o endereço de todo o livro. Trocar o nome de um capítulo pode mudar o endereço dele.

## 3. Restaurar um livro

**Primeiro identifique o que será recuperado.** Prefira restaurar o menor conjunto possível. Faça a preparação inicial e trabalhe com a pasta limpa. As operações seguintes substituem conteúdo nos caminhos escolhidos. Elas preservam o histórico ao criar um novo commit na seção 4.

### Recuperar um arquivo

```sh
arquivo='books/csharp/mymeetings/pt-br/Sumário.md'
git log --follow --oneline -- "$arquivo"
```

Leia a lista e copie o código de uma versão que continha o texto correto. Em vez de escolher automaticamente a versão anterior, inspecione-a. **Substitua `SHA_DA_VERSAO_BOA`** pelo código copiado. Se o nome mudou, identifique o caminho que o arquivo tinha naquela revisão.

```sh
boa=SHA_DA_VERSAO_BOA
git show "$boa:$arquivo"
git diff HEAD "$boa" -- "$arquivo"
```

Se a prévia mostra exatamente a correção desejada e o arquivo existia com esse nome, recupere-o.

```sh
git restore --source="$boa" --staged --worktree -- "$arquivo"
git diff --cached --exit-code "$boa" -- "$arquivo"
git diff --cached -- "$arquivo"
```

A comparação com `"$boa"` deve sair sem diferenças. A última mostra o que mudará em relação ao presente. O arquivo já está selecionado. [Vá para a seção 4](#4-validar-e-publicar).

### Recuperar a parte publicada de um livro

Para uma pasta inteira, não use `--follow`. Consulte o histórico do livro e confirme a versão antes de restaurar. O exemplo recupera metadados e português de MyMeetings, preservando `project/`.

```sh
livro='books/csharp/mymeetings'
git log --oneline -- "$livro/book.json" "$livro/pt-br"
```

```sh
boa=SHA_DA_VERSAO_BOA
git ls-tree --name-only "$boa:$livro"
git diff --stat HEAD "$boa" -- "$livro/book.json" "$livro/pt-br"
```

Revise inclusões e exclusões. Para recuperar também a tradução de um livro bilíngue, inclua `"$livro/en"` na comparação e na restauração. Para recuperar só uma edição, selecione a pasta do idioma e avalie se os metadados compartilhados precisam mudar.

```sh
git restore --source="$boa" --staged --worktree -- "$livro/book.json" "$livro/pt-br"
git diff --cached --stat
```

Se o livro foi excluído, confira se a pasta voltou à categoria correta com os metadados, sumários, capítulos e recursos das edições desejadas. Confira também as referências vindas de outros capítulos.

### Desfazer uma publicação inteira

Escolha esta opção quando **todas** as mudanças no commit devem ser desfeitas. Aqui o SHA é o do commit **ruim**, diferente da recuperação por arquivo. Se o commit mistura correções úteis ou um projeto de estudo, volte à recuperação por caminho.

```sh
ruim=SHA_DA_ALTERACAO
git show --stat "$ruim"
```

Para um commit comum, depois da revisão, prepare a reversão. Se for um merge, prefira a recuperação por caminho.

```sh
git revert --no-commit "$ruim"
git diff --cached --stat
```

Em caso de conflito, não faça o push. Resolva os trechos com atenção ou cancele a reversão em andamento com `git revert --abort`. Continue pela seção 4. Não altere `active` manualmente.

## 4. Validar e publicar

### Conferir antes de enviar

```sh
git status -sb
git diff --cached --stat
git diff --cached --check
git diff --cached
npm --prefix ../tucanuvem run check
```

- Confira se a lista contém **só** o que deseja publicar. Para tirar um arquivo da seleção sem apagar a edição, use `git restore --staged -- "caminho-do-arquivo"`. Se ainda faltam arquivos, selecione-os e repita a revisão.
- O Git verifica também espaços no fim de linhas. No Markdown, confira se a quebra de linha foi intencional. A suíte lê o disco, inclusive arquivos novos ainda fora do Git. O GitHub receberá apenas o que entrar no commit.
- Procure o resumo dos testes sem falhas. Para visualizar primeiro, rode `npm --prefix ../tucanuvem run dev`, abra [o site local](http://127.0.0.1:3000) e depois pare com Ctrl+C. Se algo falhar, use o [diagnóstico](diagnostico.md).

### Publicar o que você conferiu

Troque a mensagem por uma descrição sua, como “Adiciona Filas em Go”, “Corrige link do capítulo 2” ou “Restaura o sumário do MyMeetings”. Execute **um** commit e aguarde o resultado antes do push.

```sh
git commit -m "Corrige o sumário do MyMeetings"
git show --stat --oneline HEAD
git push origin main
git rev-parse --short HEAD
git status -sb
```

### Confirmar o que o leitor recebeu

1. Com autorização de publicação, execute `../tucanuvem/m publicar-livros` na raiz do acervo. Consulte o [guia local](entrega-local.md) para configurar o ambiente ou fazer apenas o ensaio.
2. Confira o SHA mostrado, os testes dos projetos selecionados e a confirmação do catálogo e do índice. A seleção inclui qualquer arquivo alterado na pasta de um livro de C# com projeto desde a publicação ativa.
3. Confirme a pasta local e o ID do catálogo. Use `--base PASTA` para selecionar laboratórios desde a versão anterior conferida. Sem base todos os projetos são testados.
4. Após a [ativação na Railway](publicacao.md#atualizar-e-reverter), recarregue a Tucanuvem e verifique a página exata. Para livro novo, pesquise o título, confira a categoria, entre no primeiro capítulo e volte. Para uma restauração, confira a versão recuperada e a ausência do erro. Para imagem ou anexo, abra o recurso. Não é necessário republicar o site.

Se houver uma validação manual, localize a execução com o GitHub CLI em `margem-library`. Ela não envia arquivos à Railway.

```sh
gh run list -R caranguejo-mg/tucanuvem-library -w acervo.yml --commit "$(git rev-parse HEAD)" -L 3
```

[Início](README.md) · [Publicação falhou ou o texto não mudou](diagnostico.md#o-livro-não-mudou) · [Como o volume funciona](operacao.md)

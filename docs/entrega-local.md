# Preparar a Tucanuvem e publicar os livros

O código do site é público. O acervo é privado. O GitHub guarda as revisões. O leitor recebe sua própria imagem Docker e acessa os livros no Cloudflare R2. Depois de atualizar um capítulo, publique o acervo sem recompilar o leitor.

## Antes de publicar

Use Linux com Git, Bash, tar, flock e Docker com Compose. As imagens instalam o Node e as dependências. A primeira execução e os laboratórios podem baixar imagens e pacotes. Execute em `books/` com `../margem-library/` ao lado ou informe a raiz do acervo pela variável `TUCANUVEM_ACERVO`.

```sh
./m validar
./m validar --livro rastro
./m preparar-site
./m publicar-livros --simular
```

- `validar` confere seleção, manual, direitos, versões, capas, tipos, build e testes do leitor. Inclui as alterações locais e arquivos novos que o Git enxerga.
- `--livro` acrescenta o laboratório da pasta em `books/csharp`. `--todos` executa os projetos em sequência. `--consultar` acrescenta a consulta de suporte do .NET pela rede e os contratos com dois SDKs.
- `preparar-site` cria e testa a [imagem do leitor](publicacao.md) localmente, com dados de teste e sem acessar provedores de produção.
- `publicar-livros --simular` monta o catálogo e o índice em memória, confirma os hashes e repete a operação sem reenvios. Ambos os ensaios incluem a validação geral. Não executam todos os laboratórios.
- As provas automáticas complementam o parecer editorial de reconstrução independente exigido para mudanças de livros e projetos.

## Preparação de quem publica

Somente o publicador de livros precisa de acesso de escrita. Guarde o arquivo pessoal fora dos clones. Crie-o sem truncar um arquivo existente.

```sh
pasta="${XDG_CONFIG_HOME:-$HOME/.config}/tucanuvem"
mkdir -p -m 700 "$pasta"
(umask 077 && touch "$pasta/livros.env")
chmod 600 "$pasta/livros.env"
```

Preencha no editor com uma linha `NOME=valor` por campo, sem `export`, aspas ou espaços. Use `R2_ENDPOINT=https://<id-da-conta>.r2.cloudflarestorage.com`, `R2_BUCKET=margem-library`, `R2_ACCESS_KEY_ID` e `R2_SECRET_ACCESS_KEY` do publicador com [leitura e escrita de objetos](https://developers.cloudflare.com/r2/api/tokens/) apenas nesse bucket. O comando recebe o arquivo pela entrada padrão apenas na consulta ou ativação real. Mantenha-o separado do arquivo de leitura do servidor.

## Entrega autorizada

1. Confira os diffs, os testes e a autorização. Faça commit e push dos arquivos aprovados por repositório. `./m publicar-livros` exige os dois clones limpos na `main`, com o mesmo SHA da respectiva `main` no GitHub. O comando nunca faz push.
2. Se mudou o publicador, dependências ou `src/library/`, envie primeiro o leitor. Atualize `READER_REVISION` em `.github/workflows/acervo.yml` do acervo para o SHA completo já enviado e valide antes de enviar o acervo. Se o formato mudar, coloque o leitor compatível no ar antes de alterar o catálogo.
3. Com autorização de produção, execute `./m publicar-livros`. Ele identifica o catálogo ativo, testa os projetos afetados desde a última publicação, envia os objetos necessários e confirma o catálogo e o índice no R2. Se o histórico mudou, todos os projetos podem ser selecionados.
4. Se a base mudar durante a validação, confira as revisões e recomece. Um erro de confirmação pode ocorrer depois de uma gravação. Consulte o destino antes de repetir. O comando exige um catálogo existente com ETag forte e preserva a troca condicional de `current.json`. Nunca edite esse arquivo à mão.
5. Aguarde o cache de cerca de 15 segundos, recarregue o capítulo e confira a busca no endereço público em uso. Registre os SHAs, testes, etapas dispensadas e o resultado observado.

## Transição e contingência

O Actions público executa um único job de tipos e testes isolados em pull requests selecionados ou por solicitação. Builds, projetos e publicação ficam no computador do responsável. O [disparo manual do GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch) pode consumir minutos. No leitor ele apenas valida. Caso o responsável reative a contingência manual no repositório privado, na `main` do acervo, `publicar` inclui todos os laboratórios antes de sincronizar o R2. `projects` sozinho só testa. Evite entregas concorrentes.

# Preparar a Tucanuvem e publicar os livros

O código do site é público. O acervo é privado. O GitHub guarda as revisões. O leitor recebe sua própria imagem Docker e consulta um volume local na VPS. O Cloudflare R2 guarda backups das edições publicáveis. Depois de atualizar um capítulo, publique o acervo sem recompilar o leitor.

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
- `preparar-site` cria e testa a [imagem do leitor](publicacao.md) localmente, com uma cópia das edições públicas dos clones locais, sem acessar provedores de produção.
- `publicar-livros --simular` monta o catálogo e o índice em memória, recupera uma cópia em `entrega.local/simulacao-…`, confirma os hashes e repete a operação sem reenvios. Ambos os ensaios incluem a validação geral. Não executam todos os laboratórios.
- As provas automáticas complementam o parecer editorial de reconstrução independente exigido para mudanças de livros e projetos.

## Preparação de quem publica

Somente o publicador de livros precisa de acesso de escrita. Guarde o arquivo pessoal fora dos clones. Crie-o sem truncar um arquivo existente.

```sh
pasta="${XDG_CONFIG_HOME:-$HOME/.config}/tucanuvem"
mkdir -p -m 700 "$pasta"
(umask 077 && touch "$pasta/livros.env")
chmod 600 "$pasta/livros.env"
```

Preencha no editor com uma linha `NOME=valor` por campo, sem `export`, aspas ou espaços. Use `R2_ENDPOINT=https://<id-da-conta>.r2.cloudflarestorage.com`, `R2_BUCKET=margem-library`, `R2_ACCESS_KEY_ID` e `R2_SECRET_ACCESS_KEY` do publicador com [leitura e escrita de objetos](https://developers.cloudflare.com/r2/api/tokens/) apenas nesse bucket. O comando recebe o arquivo pela entrada padrão apenas na operação real. Para restaurar, use um segundo arquivo `restaurar.env` no mesmo diretório, com as mesmas quatro chaves de configuração, permissão 600 e credencial de somente leitura. Não envie nenhum desses arquivos ao servidor.

## Entrega autorizada

1. Confira os diffs, os testes e a autorização. Faça commit e push dos arquivos aprovados por repositório. `./m publicar-livros` exige os dois clones limpos na `main`, com o mesmo SHA da respectiva `main` no GitHub. O comando nunca faz push.
2. Se mudou o publicador, dependências ou `src/library/`, envie primeiro o leitor. Atualize `READER_REVISION` em `.github/workflows/acervo.yml` do acervo para o SHA completo já enviado e valide antes de enviar o acervo. Se o formato mudar, coloque o leitor compatível no ar antes de alterar o catálogo.
3. Com autorização, execute `./m publicar-livros`. O publicador trabalha apenas em `backups/v1/`. No primeiro backup, o prefixo ainda não tem base. Isso seleciona todos os projetos. Depois, o Git identifica os projetos alterados desde a revisão registrada nesse prefixo. A atualização reutiliza conteúdos por hash e interpreta apenas as páginas necessárias para o índice.
4. O publicador baixa e verifica o conjunto inteiro, inclusive arquivos reaproveitados, antes de confirmar a nova versão. A primeira escrita de `backups/v1/current.json` exige ausência. As demais exigem o ETag forte observado antes dos testes. Se a base mudar, interrompa e confira o destino. Nunca edite o apontador. Não altere o `current.json` da raiz usado pela instalação anterior.
5. Guarde o SHA de cada repositório, o ID da imagem, a versão do catálogo e o resultado dos testes. O comando entrega uma pasta privada `entrega.local/backup-…` com os arquivos recuperados. Confira `sha256sum --quiet -c SHA256SUMS` dentro da pasta. Se a entrega for interrompida depois de confirmar o backup, recupere a versão pelo ID.
6. Só após a [ativação na VPS](publicacao.md#quando-houver-um-ambiente-de-destino) a alteração chega ao leitor. Confira a versão pelo operador, a prontidão, a busca e a página exata no domínio. Guarde o ID que ficou ativo. Pode ser diferente do último backup.

## Recuperar uma versão

Com autorização de leitura do backup, use o ID completo de 64 dígitos hexadecimais guardado no registro de entrega. O SHA do Git e o ID da imagem identificam outras coisas.

```sh
./m restaurar-livros ID_DO_CATALOGO
```

A recuperação exige os mesmos clones confiáveis, limpos, sincronizados e compatíveis da publicação. O comando faz apenas leituras no R2. Confere objetos, catálogo e índice e compara livros, edições e caminhos com as permissões da revisão atual. Se uma obra ou arquivo saiu de circulação, faça a correção no acervo privado e gere um backup novo. Revise o conteúdo antes da reativação, inclusive se uma correção de direitos manteve o mesmo nome de arquivo.

O resultado fica em `entrega.local/recuperacao-…`. Verifique as somas, confirme a versão pedida e [instale a cópia em separado](publicacao.md#atualizar-e-reverter). A recuperação não substitui os originais privados, as configurações do servidor ou o histórico do Git. Preserve essas fontes separadamente. Ensaie a recuperação em uma pasta vazia após mudanças no formato e periodicamente, inclusive antes de descarte de cópias.

## Transição e contingência

O Actions público executa um único job de tipos e testes isolados em pull requests selecionados ou por solicitação. Builds, projetos e publicação ficam no computador do responsável. O [disparo manual do GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch) pode consumir minutos. No leitor ele apenas valida. Caso o responsável reative a contingência manual no repositório privado, na `main` do acervo, `publicar` inclui todos os laboratórios antes de sincronizar o R2. `projects` sozinho só testa. Uma revisão antiga do workflow pode apontar para a raiz do R2. Antes de qualquer contingência, confirme a revisão do publicador e o prefixo. O workflow não instala nada na VPS. Evite entregas concorrentes.

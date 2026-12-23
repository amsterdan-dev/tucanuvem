# Preparar o leitor e os livros

[Primeira instalação na Railway](publicacao.md) · [Diagnóstico](diagnostico.md) · [Acessos](operacao.md)

Use Node 26, Git, Bash, tar, flock, Docker com Compose e gzip. A [entrega incremental](operacao.md#quando-publica) ocorre no push do acervo. Para a primeira instalação ou recuperação, use o Console da Railway ou OpenSSH. Execute os comandos na raiz do leitor com o acervo em `../tucanuvem-library` ou informe a raiz do acervo em `TUCANUVEM_ACERVO`. O programa usa `books/` dentro desse clone.

## Ensaios

| Comando | O que verifica |
| --- | --- |
| `./m validar` | Seleção, direitos, projetos, versões, capas, tipos, build e testes. |
| `./m validar --livro rastro` | Acrescenta o laboratório do livro indicado. Use `--todos` para todos ou `--consultar` para consultar versões e contratos. |
| `./m publicar-livros --simular` | Prepara um pacote privado de teste e confere os objetos e o índice. |
| `./m preparar-site` | Valida, cria o pacote e testa a imagem Docker com o volume. |

As prévias trabalham em cópias descartáveis, inclusive com mudanças locais e arquivos novos visíveis ao Git. As imagens e dependências podem exigir rede. Os testes do catálogo não precisam de credenciais. Os pacotes ficam em `entrega.local/` fora do Git. Não compartilhe a pasta inteira nem a envie como contexto do build.

## Entrega autorizada

1. Confira as duas origens, os commits locais e o escopo autorizado. As branches `main` devem estar limpas e sincronizadas com o GitHub. O comando fixa o SHA das duas branches e confere as origens novamente antes de concluir o pacote. Em caso de diferença siga a [compatibilidade](desenvolvimento.md#compatibilidade).
2. Execute `./m publicar-livros` para testar todos os projetos e gerar um pacote local. Em atualizações, `./m publicar-livros --base entrega.local/volume-ANTERIOR` usa a origem Git do pacote ativo para selecionar os laboratórios desde essa versão, inclusive exclusões e renomeações. Confirme que a base é a instalada. Sem histórico comum, todos os projetos voltam à seleção.
3. Confira os resultados, o catálogo, o SHA dos dois clones e a soma de `SHA256SUMS`. Os originais no GitHub permitem reconstruir a entrega. Guardar o pacote privado é opcional e permite usar `--base`. `LEITOR` e `ORIGEM` identificam as revisões. `BASE`, quando existe, fixa a versão a substituir. `acervo/VERSAO` identifica o catálogo que foi reaberto e verificado no disco. Somente a pasta `volume-…` serve para entrega.
4. A [ativação autorizada](publicacao.md#instalar-os-livros) aceita SSH ou [Console](publicacao.md#pelo-console). Ambos os caminhos conferem revisões e somas e transferem apenas `catalogs/` e `objects/`. Com `--console`, a preparação local termina antes do envio. O [receptor](../scripts/receber.sh) usa uma pasta temporária. O [operador](../scripts/volume.mjs) compara a edição anterior, confere os objetos, reaproveita os idênticos, relê o destino e só então troca `active` atomicamente sob trava. Não há rota HTTP de escrita.
5. Compare o ID ativo com a versão preparada, confira a prontidão, a página e a busca. Registre o resultado em local privado.

## Recuperar uma versão

Para uma correção parcial siga [Restaurar um livro](livros.md#3-restaurar-um-livro). Revalide direitos, anexos e links na revisão atual. Para substituir um volume perdido, prepare o pacote dos dois clones atuais e repita a [primeira instalação](publicacao.md#primeira-instalação) em volume vazio, ainda sem domínio. Preserve o volume anterior até a conferência. Nunca reative uma edição retirada.

# Operação da Tucanuvem · contas, publicação e credenciais

[Início](README.md) · [Tarefas com livros](livros.md) · [Publicação do site](publicacao.md) · [Diagnóstico](diagnostico.md) · [Roteiros para agentes](agentes.md)

**Para corrigir um livro, use o Git e siga a [entrega local](entrega-local.md).** Os painéis abaixo servem para conferir o resultado, diagnosticar falhas e fazer manutenção. A Tucanuvem oferece leitura pública sem senha. Quem mantém o projeto precisa das contas administrativas correspondentes.

## Painéis da instalação atual

Os atalhos são da instalação da Tucanuvem, com login obrigatório nos serviços privados. Se um atalho abrir o login ou retornar 404, confira a conta selecionada. Se o fornecedor mudar a navegação, abra a página do projeto ou bucket e use o nome da seção indicado ao lado.

### GitHub · conta caranguejo-mg

| Preciso de… | Site `tucanuvem` | Acervo `tucanuvem-library` |
| --- | --- | --- |
| Arquivos e versões | [Código](https://github.com/caranguejo-mg/tucanuvem/tree/main) · [Histórico](https://github.com/caranguejo-mg/tucanuvem/commits/main/) | [Livros](https://github.com/caranguejo-mg/tucanuvem-library/tree/main/books) · [Histórico](https://github.com/caranguejo-mg/tucanuvem-library/commits/main/) |
| Acompanhar ou repetir uma execução | [Validar Tucanuvem](https://github.com/caranguejo-mg/tucanuvem/actions/workflows/validar-margem.yml) | [Validar e publicar acervo](https://github.com/caranguejo-mg/tucanuvem-library/actions/workflows/acervo.yml) |
| Ler a automação | [Workflow do leitor](../.github/workflows/validar-margem.yml) | [Workflow do acervo](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/.github/workflows/acervo.yml) · [Filtro](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/.github/precisa-publicar.sh) |
| Secrets and variables → Actions | [Secrets do repositório](https://github.com/caranguejo-mg/tucanuvem/settings/secrets/actions) · [Variáveis](https://github.com/caranguejo-mg/tucanuvem/settings/variables/actions) | [Secrets do publicador](https://github.com/caranguejo-mg/tucanuvem-library/settings/secrets/actions) · [Variáveis do R2](https://github.com/caranguejo-mg/tucanuvem-library/settings/variables/actions) |
| Deploy keys, chaves públicas de leitura | [Quem pode ler o site](https://github.com/caranguejo-mg/tucanuvem/settings/keys) | [Quem pode ler o acervo](https://github.com/caranguejo-mg/tucanuvem-library/settings/keys) |

A aplicação é preparada localmente. Confira [a imagem, a chave de leitura e os testes de prontidão](publicacao.md).

### Cloudflare · R2

| Atalho | O que conferir |
| --- | --- |
| [Visão geral do R2](https://dash.cloudflare.com/) | Selecione a conta que contém `margem-library`. |
| [Objetos de margem-library](https://dash.cloudflare.com/) | Abra `backups/v1/` para os novos backups. Preserve os objetos da raiz usados pela hospedagem anterior. Os nomes no R2 são hashes. |
| [Settings do bucket](https://dash.cloudflare.com/) | `r2.dev` desativado, sem domínios públicos. Se precisar do endpoint S3, copie apenas a origem do endpoint da conta. |
| [R2 API Tokens](https://dash.cloudflare.com/) | Confira o nome, a permissão e o bucket de cada token antes de qualquer troca. |

Não habilite acesso público nem configure o navegador para falar diretamente com o S3. O publicador e a ferramenta de recuperação assinam as requisições ao R2 no computador do responsável. Não há Worker da Tucanuvem a publicar. Referências oficiais da Cloudflare sobre [credenciais S3 do R2](https://developers.cloudflare.com/r2/api/tokens/) e [acesso público](https://developers.cloudflare.com/r2/buckets/public-buckets/).

## Quando publica

| Comando | Resultado |
| --- | --- |
| `./m validar` | Testa os dois clones sem acessar produção. |
| `./m preparar-site` | Compila e testa a imagem local. Não administra o servidor. |
| `./m publicar-livros --simular` | Gera catálogo e índice em memória. |
| `./m publicar-livros` | Com autorização, testa os projetos afetados e cria um backup verificado. |
| `./m restaurar-livros ID` | Recupera uma versão permitida em pasta local separada. |
| Execução manual do GitHub | O leitor verifica tipos e testes isolados. Se a contingência privada for habilitada no acervo, `projects` inclui todos os laboratórios e `publicar` na `main` habilita a publicação após os testes. |

### Caminho do site

A imagem funciona sem o clone do acervo. Ela recebe a cópia instalada em `/acervo` somente para leitura. O [ensaio da imagem](publicacao.md) usa uma instância simulada sem acesso externo.

### Caminho do acervo

O comando local compara o SHA do acervo com `sourceV1` do catálogo ativo, inclusive após uma publicação que falhou. O filtro e a seleção usam os arquivos compartilhados da pasta `.github` do acervo. Sem histórico comum, todos os projetos passam pelos laboratórios. Uma troca do catálogo durante os testes interrompe a entrega.

O [publicador](../scripts/publish.mjs) verifica os objetos pelo hash e atualiza o catálogo de backup por escrita condicional. A ativação do site é uma etapa separada. A contingência privada, quando habilitada, usa o publicador da revisão `READER_REVISION` e exige a opção `publicar`. Antes de usar a contingência, confirme a revisão fixa e as permissões de escrita do job **Publicar no R2 privado**.

O filtro do acervo dispensa a documentação do repositório. Os capítulos e os sumários em `books/` são conteúdo.

## Como o R2 guarda os livros

Todas as chaves da tabela começam com **`backups/v1/`**. O cliente limita as operações a esse prefixo. A credencial continua restrita ao bucket, por isso mantenha-a apenas no computador autorizado. A raiz pertence à hospedagem anterior. Para os catálogos e objetos, o envio usa `If-None-Match: *` e uma colisão exige releitura e verificação. Veja as [operações condicionais do R2](https://developers.cloudflare.com/r2/api/s3/api/). Se optar por [retenção protegida](https://developers.cloudflare.com/r2/buckets/bucket-locks/), avalie as obrigações de remoção antes de configurar regras nos dois prefixos imutáveis. Deixe o apontador mutável de fora.

| Chave no bucket | Conteúdo | Por que importa |
| --- | --- | --- |
| `objects/<hash>` | Bytes de um Markdown, figura, anexo ou índice | Conteúdos idênticos compartilham o hash SHA-256. |
| `catalogs/<hash>` | Catálogo JSON com livros, edições, capítulos e mapa entre caminhos e hashes | O servidor consegue localizar todos os arquivos de uma versão. O indexador ordena os livros pelo título ao gerar o catálogo. |
| `current.json` | `id` do catálogo ativo, `previous` da publicação anterior e, quando disponível, `sourceV1` com o commit do acervo | O operador identifica o último backup. A versão em uso na VPS está em `dados/active`. O publicador usa a origem para identificar livros inalterados. A troca de apontador vem por último. |

O programa compara com o catálogo **ativo**, sem listar o histórico inteiro do bucket. Restaurar uma versão anterior pode enviar novamente o arquivo restaurado. `uploaded` inclui o índice de busca se ele mudou, mas exclui o catálogo e `current.json`. O publicador não remove automaticamente objetos de versões passadas. Não aplique limpeza por idade a esses prefixos. Um arquivo antigo ainda pode estar no catálogo atual.

O [publicador incremental](../scripts/publication-cache.mjs) informa quantos livros pôde reaproveitar (`reusedBooks`) e quantas páginas precisou interpretar para a busca (`indexed`). Por exemplo, ao acrescentar um livro com dez capítulos e sumário, espere onze páginas indexadas se o acervo anterior já tinha índice e as demais páginas continuam iguais. A validação editorial e a conferência de links continuam abrangendo a biblioteca inteira.

Para aproveitar o catálogo, o publicador confere o checkout limpo do acervo e compara o commit que chegou ao R2 com o atual. Se um envio falhou, a próxima comparação inclui as alterações pendentes. Ele sempre relê as permissões em `book.json`. Sem histórico suficiente, sem `sourceV1` ou com alterações locais, ele volta a conferir os arquivos do disco. A primeira publicação com alteração efetiva e revisão confiável registra a origem. Um catálogo idêntico não provoca escrita para acrescentar essa informação.

Para a busca, o programa reaproveita o índice inteiro quando os caminhos, a ordem e os hashes das páginas continuam iguais. Se um texto mudou, ele confere o SHA-256 do índice anterior antes de reutilizar trechos. Só entram páginas do novo catálogo público. O resultado continua em um único objeto gzip. A mudança de uma página exige recomprimir esse objeto, mas só a página alterada passa novamente pelo interpretador de Markdown.

Na primeira gravação, o publicador exige ausência do apontador. Nas próximas, lê o ETag forte da versão de `current.json`. Se outro processo o alterar antes da troca, a condição da escrita falha. Isso protege o catálogo em uso. Não force a gravação. O [guia de diagnóstico](diagnostico.md) explica como retomar o fluxo.

## Quem tem acesso a quê

`Secret` é um valor sigiloso entregue à automação quando necessário. `Variable` é configuração comum. Os nomes a seguir permitem localizar o cadastro sem mostrar seus valores. Não coloque credenciais nos dois repositórios, em exemplos de terminal, tickets, capturas ou conversas com agentes.

| Acesso | Local de configuração | Finalidade |
| --- | --- | --- |
| Leitura do R2 | `restaurar.env` no computador do responsável | Somente leitura de objetos no bucket autorizado. |
| Publicação de livros | [Arquivo do operador](entrega-local.md) | `livros.env` fica fora do Git e da imagem. |
| Escrita do R2 pelo Actions | `tucanuvem-library` → Actions → Variables `R2_ENDPOINT` e `R2_BUCKET`. Secrets `R2_ACCESS_KEY_ID` e `R2_SECRET_ACCESS_KEY` | `margem-github-publisher`, **Object Read & Write**, só no mesmo bucket |
| Verificar o site no Actions | Somente o repositório público, com `contents: read` | Tipos e dados fictícios, sem acesso ao acervo ou ao armazenamento |
| Validar o site com livros privados | Computador do responsável | `./m validar` usa os dois clones. O acervo fixa o commit público em `READER_REVISION`. |
| Git no seu computador | Chave SSH pessoal e alias local ou GitHub CLI | Fazer pull e push. Não use essa chave nas automações. |

O endpoint S3 tem a forma `https://<conta>.r2.cloudflarestorage.com`, sem o nome do bucket no final. A aplicação acrescenta o bucket e a chave do objeto. O par de leitura e o de escrita têm **valores diferentes**, apesar de os nomes das variáveis serem iguais.

## Trocar uma configuração sem perder o acesso

Faça uma mudança por vez. Combine a janela com os leitores, confirme o destino e registre apenas o nome, a data e o resultado da verificação. Guarde valores em um gerenciador de senhas aprovado. Se uma chave vazar, trate como incidente, restrinja o acesso e avalie imediatamente a revogação com o responsável.

### Acesso público aos livros

A revisão pública dispensa `MARGEM_PASSWORD` e `MARGEM_SESSION_SECRET`. A permissão é por obra, em `book.json`. Só atribua `"access": "public"` depois de verificar os direitos de distribuição do texto, das imagens e dos anexos. Uma edição sem esse campo ou marcada como rascunho fica fora do índice. Preserve o arquivo pessoal e o histórico do acervo em repositórios privados.

Em janela anônima, abra um livro publicado e confira também a recusa de URLs de obras arquivadas. Para retirar uma obra, publique a mudança no acervo e valide os endereços diretos após a atualização do catálogo. Não restaure catálogos anteriores à separação.

### Credenciais S3 do R2

1. Identifique qual consumidor precisa da troca na tabela. Confirme se há outros consumidores antes de aposentar uma credencial. Verifique permissões e validade em [R2 API Tokens](https://dash.cloudflare.com/).
2. Se a troca estiver autorizada, crie uma credencial substituta limitada ao bucket e à função correta. Guarde o **Access Key ID** e a **Secret Access Key** diretamente em local seguro na criação. [A Cloudflare só mostra o segredo nessa etapa](https://developers.cloudflare.com/r2/api/tokens/). Não confunda esse par com um token genérico da API.
3. **Leitura** — atualize `restaurar.env` e ensaie uma recuperação autorizada. Preserve qualquer acesso independente da hospedagem anterior. A VPS dispensa essa chave.
4. **Escrita** — pause as entregas durante a troca. Atualize `livros.env` e, se aplicável, os dois secrets da contingência no GitHub do acervo. Na primeira configuração, defina a variável `R2_BUCKET` por último. Faça uma execução manual para conferir acesso. `changed: false` testa leitura e comparação. Para confirmar **escrita**, use uma alteração de conteúdo autorizada com verificação de ida e volta, conforme o [procedimento de teste](agentes.md#teste-reversível).
5. Só retire a credencial antiga após confirmar todos os usos, validar a nova e ter autorização para revogar. Preserve o outro par. Nenhum valor real precisa passar por um agente.

### Chaves de leitura entre repositórios

O código do leitor é público. O acervo pode conferir a revisão fixa sem chave de implantação. O Actions do leitor jamais deve baixar o acervo, receber chaves de SSH ou acessar o R2. Mantenha [os testes com os livros](entrega-local.md) no computador do responsável.

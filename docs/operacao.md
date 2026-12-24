# Operação da Tucanuvem

[Início](README.md) · [Railway](publicacao.md) · [Entrega local](entrega-local.md) · [Diagnóstico](diagnostico.md)

## Painéis

| Destino | O que conferir |
| --- | --- |
| [Railway](https://railway.com/dashboard) | Projeto, ambiente, serviço, commit implantado, montagem de `/acervo`, memória, armazenamento e sondas. |
| [Código do leitor](https://github.com/amsterdan-dev/tucanuvem) | Programa público e [validação isolada](https://github.com/amsterdan-dev/tucanuvem/actions/workflows/validar-tucanuvem.yml). |
| [Acervo público](https://github.com/amsterdan-dev/tucanuvem-library) | Histórico dos originais, testes dos projetos e [revisão do leitor](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/.github/workflows/acervo.yml). |

## Quando publica

O push na main do leitor atualiza o programa pela integração da Railway, salvo mudanças restritas à documentação e aos testes excluídos pelos [Watch Paths](publicacao.md#pelo-painel). Um push autorizado em `books/**` na main do acervo aciona [Publicar livros na Railway](https://github.com/amsterdan-dev/tucanuvem-library/actions/workflows/entregar.yml). Mudanças apenas em documentação externa aos livros e pull requests ficam fora da entrega.

1. A seleção compara o commit com a última versão ativada. Um push posterior inclui o trabalho de uma execução que falhou. O primeiro ponto de partida é o par de revisões conferido após a instalação pelo Console.
2. Um job sem permissão de entrega confere os livros alterados e seus laboratórios. O segundo job recebe um [token OIDC do GitHub](https://docs.github.com/en/actions/reference/security/oidc) vinculado ao SHA-256 do pacote. O operador verifica assinatura, validade, repositório e proprietário por ID, workflow, evento, branch e commit. Somente o operador pode escrever no volume.
3. O envio contém as fichas selecionadas, os arquivos inéditos e os trechos de busca alterados. O operador reutiliza os objetos anteriores, recompõe o índice, confere os hashes, verifica colisões e troca a edição sob trava. O leitor continua sem escrita. Confira o resumo, o total de bytes e a página afetada.
4. Se a prontidão local falhar após uma atualização comum, o operador restaura a versão anterior conferida. Se houve retirada de livro ou arquivo, a proteção contra republicação impede esse retorno. Uma falha na conferência externa exige conferir a edição ativa antes de repetir.

Em **Run workflow**, mantenha a verificação marcada para ensaiar a identidade sem alterar a edição. Desmarque para entregar mudanças pendentes da main. O workflow `acervo.yml` continua disponível para validação completa manual. O limite de cada envio automático é 16 MiB compactados. Para instalação inicial, recuperação ou lotes maiores, use o [Console](publicacao.md#pelo-console). Depois de uma intervenção manual, confirme a nova base em `.github/planejar.mjs` do acervo.

A integração exige os IDs do projeto, do ambiente e do serviço de produção definidos em [bridge.mjs](../scripts/bridge.mjs), domínio HTTPS e o volume em `/acervo`. Os nomes podem mudar. Se o recurso for recriado, confira os novos IDs e atualize os testes de entrega e o ensaio em Docker. Se o usuário ou o repositório mudar no GitHub, confira também **Settings → Source** na Railway, a branch `main` e a identidade aceita por [operator.mjs](../scripts/operator.mjs).

A cada entrega, o [planejador](https://github.com/amsterdan-dev/tucanuvem-library/blob/main/.github/planejar.mjs) consulta o SHA completo da main oficial do leitor com `git ls-remote` e compara com o valor informado pela Railway. Se forem diferentes, o planejador exige que o commit implantado seja ancestral da main e que a diferença se limite aos caminhos excluídos do deploy. Os dois jobs usam o SHA implantado. Uma mudança de código pendente bloqueia o envio. Aguarde o deploy e repita a entrega. Se a versão mudar durante os testes, o envio é recusado.

A validação manual fixa a main do leitor no início e independe da disponibilidade da Railway. A instalação de um pacote pelo Console ou por SSH continua exigindo o SHA exato da imagem. Se o último push foi ignorado pelo filtro, confira a versão antes de preparar uma recuperação. Preserve as restrições de origem de [operator.mjs](../scripts/operator.mjs). Nunca adicione segredos de longa duração ao workflow.

## Quem tem acesso a quê

- O navegador recebe as rotas públicas de leitura. Os originais, o histórico e `project/` ficam no Git público do acervo.
- A Railway recebe apenas o repositório público do leitor. A imagem não contém o acervo ou chaves de acesso. O programa lê os arquivos do volume sem permissão de escrita.
- O operador autenticado pelo [Console](publicacao.md#pelo-console) ou por [SSH](https://docs.railway.com/cli/ssh) pode instalar a edição. Restrinja o acesso ao projeto, cadastre apenas a chave pública e mantenha a privada no computador do responsável. Revalide as permissões da equipe e remova acessos dispensados somente com autorização. Não grave tokens em logs, no Git, no serviço ou no Actions.

## Como o volume guarda os livros

| Caminho | Finalidade |
| --- | --- |
| `/acervo/objects/<hash>` | Capítulo, recurso ou índice compactado da busca, identificado por SHA-256. |
| `/acervo/catalogs/<hash>` | Metadados das edições públicas e mapa de caminhos para hashes. |
| `/acervo/active` | ID do catálogo selecionado pelo operador. |
| `/acervo/.origem` | Recibo da última entrega automática, válido apenas para o catálogo correspondente. |
| `/acervo/.ativando` | Trava de instalação. Uma segunda instalação deve aguardar. |

Uma retirada entra em vigor na próxima consulta ao leitor depois da ativação. Arquivos de versões passadas podem continuar no disco sem rota pública. Não aplique limpeza por idade. Outras versões podem referenciar os mesmos arquivos. Monitore o espaço, inclusive o necessário para a próxima publicação.

## Cópias de segurança

O GitHub é o backup dos originais já enviados. Guarde o trabalho em andamento antes de trocar de máquina. O Git não registra a configuração da Railway nem o estado do volume. Para [recriar o catálogo](entrega-local.md#recuperar-uma-versão), use as revisões aprovadas dos dois repositórios. Uma cópia privada do pacote e de suas somas é opcional. A [Railway oferece backups de volumes](https://docs.railway.com/volumes/backups). Verifique custo e retenção antes de ativar um agendamento. Teste a recuperação em ambiente isolado e confira as autorizações atuais antes de liberar leitura pública.

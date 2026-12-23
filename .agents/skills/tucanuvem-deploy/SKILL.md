---
name: tucanuvem-deploy
description: Preparar a imagem do leitor Tucanuvem em Docker e verificar a integração com o catálogo de leitura.
---

# Tucanuvem · preparar o leitor

Confira o pedido vigente, os dois clones e seus diffs em [AGENTS](../../../AGENTS.md). Consulte [o contrato da imagem](../../../docs/publicacao.md), [a operação](../../../docs/operacao.md) e [os filtros do acervo](../../../docs/agentes.md#filtros-de-publicação).

Nos ensaios, use o fluxo de [manutenção local](../../../docs/entrega-local.md#manutenção-local) do leitor. Deixe a desmontagem com o gerenciador. Confira sobras com `./m manutencao`, preserve a imagem aprovada e nunca aplique uma limpeza global.

1. Separe a preparação local da imagem, a publicação do acervo e a administração do servidor. Sem autorização de entrega, não consulte painéis nem use credenciais de produção.
2. Execute `./m preparar-site` sem credenciais. Confira o ID da imagem, o SHA-256 do catálogo e as sondas durante a interrupção e a recuperação. Para testar o pacote exportado, use o [percurso com Caddy](../../../docs/publicacao.md#ensaiar-a-imagem-sem-credenciais).
3. Mantenha o acervo fora da imagem e do Git do leitor. Preserve rascunhos, credenciais e diretórios de entrega fora dos dois repositórios. O leitor usa `/acervo` somente para leitura. Na Railway, o operador valida a [identidade temporária do Actions](../../../docs/operacao.md#quando-publica) antes de gravar. O Console e o SSH continuam disponíveis para recuperação. A opção `--console` prepara o arquivo e a instrução no computador. A ativação exige o envio e a execução no serviço correto. Siga o [fluxo separado de livros](../../../docs/entrega-local.md).
4. O ensaio termina no pacote local. Um push autorizado em books/ na main do acervo inicia a entrega automática. Preserve o serviço em uso. Diferencie a preparação com `./m publicar-livros`, a ativação na Railway com `./m ativar-livros` e a conferência no domínio. Cada operação real exige escopo autorizado. Não edite apontadores nem recoloque em circulação uma edição retirada.

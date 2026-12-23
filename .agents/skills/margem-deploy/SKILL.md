---
name: margem-deploy
description: Preparar a imagem do leitor Tucanuvem em Docker e verificar a integração com o catálogo privado.
---

# Tucanuvem · preparar o leitor

Confira o pedido vigente, os dois clones e seus diffs em [AGENTS](../../../AGENTS.md). Consulte [o contrato da imagem](../../../docs/publicacao.md), [a operação](../../../docs/operacao.md) e [os filtros do acervo](../../../docs/agentes.md#filtros-de-publicação).

1. Separe a preparação local da imagem, a publicação do acervo e a administração do servidor. Sem autorização de entrega, não consulte painéis nem use credenciais de produção.
2. Execute `./m preparar-site` sem credenciais. Confira o ID da imagem, o SHA-256 do catálogo e as sondas durante a interrupção e a recuperação. Para testar o pacote exportado, use o [percurso com Caddy](../../../docs/publicacao.md#ensaiar-a-imagem-sem-credenciais).
3. Mantenha originais, credenciais e diretórios de entrega fora da imagem e do Git público. O leitor usa `/acervo` somente para leitura. Na Railway, somente o operador autenticado pelo Console ou por SSH escreve no volume. A opção `--console` prepara o arquivo e a instrução no computador. A ativação exige o envio e a execução no serviço correto. Siga o [fluxo separado de livros](../../../docs/entrega-local.md).
4. A preparação termina no pacote local de ensaio. Preserve o serviço em uso. Diferencie a preparação com `./m publicar-livros`, a ativação na Railway com `./m ativar-livros` e a conferência no domínio. Cada operação real exige escopo autorizado. Não edite apontadores nem recoloque em circulação uma edição retirada.

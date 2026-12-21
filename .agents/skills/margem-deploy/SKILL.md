---
name: margem-deploy
description: Preparar a imagem do leitor Tucanuvem em Docker e verificar a integração com o catálogo privado.
---

# Tucanuvem · preparar o leitor

Confira o pedido vigente, os dois clones e seus diffs em [AGENTS](../../../AGENTS.md). Consulte [o contrato da imagem](../../../docs/publicacao.md), [a operação](../../../docs/operacao.md) e [os filtros do acervo](../../../docs/agentes.md#filtros-de-publicação).

1. Separe a preparação local da imagem, a publicação do acervo e a administração do servidor. Sem autorização de entrega, não consulte painéis nem use credenciais de produção.
2. Execute `./m preparar-site` sem `TEST_R2`. O comando inclui `npm run check`, compila o leitor e exercita a imagem com o acervo simulado. Confira as respostas das sondas na indisponibilidade e na recuperação. Informe o identificador da imagem aprovada.
3. A imagem usa somente uma chave de leitura. Mantenha o arquivo de escrita no computador do publicador. Consulte o [fluxo separado de livros](../../../docs/entrega-local.md).
4. A preparação termina na imagem local. Uma entrega futura precisa de um destino confirmado, consentimento e verificação no ambiente real. Preserve o serviço em uso. Não crie ou altere infraestrutura por conta de uma tarefa limitada ao leitor.

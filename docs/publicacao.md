# Preparar o leitor para outro servidor

[Início](README.md) · [Livros e R2](entrega-local.md) · [Diagnóstico](diagnostico.md)

A entrega do site é uma imagem Linux. O [Dockerfile](../Dockerfile) compila o leitor com o lockfile e o Nitro para Node. A etapa final inclui o servidor, os arquivos públicos compilados e os dois scripts de inicialização e saúde. O acervo, os testes e os segredos ficam fora dela. O [Compose](../compose.yaml) descreve apenas o leitor.

## Ensaiar a imagem sem credenciais

Com os dois clones vizinhos, na pasta do leitor, execute

```sh
./m preparar-site
```

O [comando](../m) começa pela validação geral. O [ensaio](../scripts/preparar-site.sh) monta uma cópia de leitura dos livros em um segundo contêiner apenas para criar um armazenamento S3 simulado. Os serviços usam uma rede interna descartável, HTTPS com certificado de teste e dados de acesso fictícios. O teste visita a estante, uma edição e uma capa, abre um capítulo, verifica os avisos e faz uma busca. Também verifica a falha sem credenciais, interrompe a leitura de objetos, reinicia o leitor e prova a recuperação. Pode ser necessário baixar imagens e dependências na etapa de construção.

Ao final, procure `Imagem aprovada · tucanuvem:local` e o identificador da imagem. Só a imagem aprovada recebe essa etiqueta. O atalho anterior `./m publicar-site --simular` chama o mesmo ensaio. Não há comando de publicação remota do site. O [workflow público](../.github/workflows/validar-margem.yml) confere tipos e testes isolados. O build da imagem acontece localmente.

## Contrato da aplicação

| Item | Como funciona |
| --- | --- |
| Serviço | `leitor`, HTTP na porta 3000 dentro do contêiner. O Compose não publica portas no computador. |
| Leitura | Requer `/run/secrets/r2_leitura` acessível ao usuário `node` da imagem. A ausência ou formato inválido encerra o processo com erro. |
| Processo | `GET /health/live` responde 200 se o servidor estiver atendendo. |
| Prontidão | `GET /health/ready` devolve 200 se há catálogo público válido ou 503 se a leitura falhou. Usa o cache de até 15 segundos do leitor. Não é um teste de todos os arquivos. |
| Saúde | O Docker executa [a sonda](../scripts/health.mjs) a cada 30 segundos. Um estado `unhealthy` exige diagnóstico. O reinício automático se aplica à saída do processo. |
| Isolamento | Usuário sem privilégios, sistema de arquivos somente leitura, área temporária em memória, limites de recursos e rotação de logs. |

## Quando houver um ambiente de destino

Use uma chave separada do publicador, com [leitura de objetos](https://developers.cloudflare.com/r2/api/tokens/) apenas no bucket `margem-library`. Guarde o arquivo fora do projeto. Ele contém quatro linhas, sem `export`. Substitua os campos de exemplo em um editor privado.

```text
R2_ENDPOINT=https://<id-da-conta>.r2.cloudflarestorage.com
R2_BUCKET=margem-library
R2_ACCESS_KEY_ID=<identificador-de-leitura>
R2_SECRET_ACCESS_KEY=<chave-de-leitura>
```

O [segredo do Compose](https://docs.docker.com/compose/how-tos/use-secrets/) vem de um arquivo do host. Conceda leitura ao UID do contêiner sem tornar o arquivo público. Na imagem atual o usuário `node` usa UID 1000. As permissões efetivas precisam ser verificadas no ambiente de destino. Não use o arquivo `livros.env` do publicador. O leitor não consegue inferir os privilégios de uma chave apenas pelo seu formato.

O caminho desse arquivo vai em `TUCANUVEM_R2_FILE`. A variável `TUCANUVEM_IMAGE` seleciona a imagem já presente no Docker. O exemplo abaixo ilustra a execução do leitor quando a imagem e a chave de leitura estiverem disponíveis. Ele usa o R2 real e exige autorização para isso.

```sh
export TUCANUVEM_R2_FILE=/caminho/privado/leitura.env
export TUCANUVEM_IMAGE=tucanuvem:local
docker compose config --quiet
docker compose up -d --wait --wait-timeout 120
docker compose exec -T leitor node scripts/health.mjs
```

Para uma entrega versionada, identifique o commit limpo, registre o ID da imagem aprovada e use uma etiqueta própria por versão. Guarde a versão anterior enquanto verifica a nova. Voltar à imagem anterior não altera o catálogo. Antes de qualquer mudança no formato do catálogo, confirme a [compatibilidade](desenvolvimento.md#compatibilidade).

A transferência da imagem, o endereço público, a terminação HTTPS, o monitoramento externo e a configuração do servidor são etapas separadas. Preserve a instalação em uso enquanto a nova é preparada. Antes de enviar a mudança ao Git, confira se integrações externas ainda acompanham a branch. Uma mudança de origem também separa os salvos do navegador. Nenhuma transferência automática está habilitada.

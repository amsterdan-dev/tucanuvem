# Tucanuvem na Railway

[Início](README.md) · [Pacote dos livros](entrega-local.md) · [Operação](operacao.md) · [Diagnóstico](diagnostico.md)

A Railway compila o [Dockerfile](../Dockerfile) do repositório público. Somente o serviço `tucanuvem` recebe o volume persistente `acervo`, montado em `/acervo`. Uma atualização de texto dispensa outro build. Um novo deploy do programa pode causar uma breve interrupção porque há uma única réplica com [volume](https://docs.railway.com/volumes/reference).

## Ensaiar a imagem sem credenciais

Com os dois clones lado a lado, na raiz do leitor, rode `./m preparar-site`. Se o Docker esgotou as faixas automáticas de rede, informe uma sub-rede privada livre pela variável `TUCANUVEM_REDE_ENSAIO` apenas neste comando. Confira antes as rotas locais e as redes do Docker.

O [ensaio](../scripts/preparar-site.sh) valida o leitor e o catálogo local. O [teste da Railway](../tests/vps/railway.sh) usa a imagem sem rede, uma porta diferente de 3000 e um volume descartável. Testa a primeira instalação, uma cópia incompleta, a separação de permissões e o reinício. O Compose testa também busca, capas, interrupção e recuperação. Para testar o pacote exportado pelo Caddy, com a imagem indicada em [pacote.sh](../tests/vps/pacote.sh) já no Docker, use `bash tests/vps/pacote.sh entrega.local/ensaio-IDENTIFICADOR`.

O ensaio pode conter alterações locais. A entrega usa exclusivamente uma pasta `entrega.local/volume-…` gerada por [publicar-livros](entrega-local.md#entrega-autorizada).

## Primeira instalação

1. Com autorização, disponibilize no GitHub a revisão testada do leitor. No clone privado, adote o SHA completo em `READER_REVISION` de `.github/workflows/acervo.yml`. Valide e envie essa mudança com autorização. Confira as duas branches `main` limpas e sincronizadas. Na raiz do leitor, rode `./m publicar-livros` e guarde a pasta indicada e o ID do catálogo.
2. Em **New Project**, crie um **Empty Project** dedicado. Deixe o serviço sem domínio público até a conferência. Autorize na Railway o acesso ao repositório público `caranguejo-mg/tucanuvem`. O clone privado permanece fora da plataforma.
3. Configure pelo painel ou pelo [CLI da Railway](https://docs.railway.com/cli/config). O arquivo TypeScript é avaliado pelo CLI. Conectar o GitHub sozinho não cria o volume.

### Pelo painel

Adicione um serviço pelo **GitHub Repository** do leitor, branch `main`. Use o Dockerfile da raiz e o comando padrão da imagem. Anexe um [volume](https://docs.railway.com/volumes) chamado `acervo` em `/acervo`. Configure uma única réplica e a variável `RAILWAY_RUN_UID=0` para o inicializador e o operador. Mantenha `PORT` automático. Não configure uma etapa de pré-deploy. O volume só existe na inicialização.

Na primeira carga privada, selecione **Healthcheck Path** `/health/live` para que o serviço vazio fique acessível por SSH. Aplique as alterações. Se houve uma tentativa anterior sem o volume, refaça o deploy com a montagem correta. Prossiga para [instalar os livros](#instalar-os-livros).

### Pelo CLI

Na raiz do leitor, use Node 26, `npm ci` e o CLI da Railway atualizado. [instalar.ts](../.railway/instalar.ts) usa a mesma configuração de produção com a sonda de vida para a primeira carga privada. Revise o projeto e o ambiente em cada plano. O plano deve criar apenas o leitor e o volume. Pare se houver remoções ou recursos de outras aplicações.

```sh
railway login
railway link
railway config plan --file .railway/instalar.ts
```

Com autorização e o plano conferido, execute `railway config apply --file .railway/instalar.ts`. Verifique a origem GitHub do deploy e o SHA no painel.

### Instalar os livros

Cadastre sua chave pública no [SSH da Railway](https://docs.railway.com/cli/ssh). No serviço, use **Copy Service Instance ID** na paleta de comandos. Esse ID identifica a instância do ambiente escolhido. Use uma chave carregada no agente SSH ou configurada para o host. Confirme a identidade de `ssh.railway.com` por um canal confiável na primeira conexão. O envio exige um host já reconhecido.

```sh
instancia='ID_DA_INSTANCIA'
pacote='entrega.local/volume-IDENTIFICADOR'
ssh -T "$instancia@ssh.railway.com" 'id -u && test -d /acervo'
./m ativar-livros "$pacote" "$instancia" vazio
ssh -T "$instancia@ssh.railway.com" 'cd /app && node operacao/scripts/volume.mjs conferir && node scripts/health.mjs'
```

Confira que o operador tem UID 0 antes de enviar. O receptor exige a [revisão GitHub](https://docs.railway.com/variables/reference) da imagem igual à do pacote. Compare `ativa` com `cat "$pacote/acervo/VERSAO"`. O último comando precisa sair com sucesso.

**Passe o healthcheck para `/health/ready`**, com timeout de 300 segundos. No painel aplique essa mudança ou use `railway config plan` e, após revisão, `railway config apply` com [railway.ts](../.railway/railway.ts). Verifique a sonda e o catálogo após o reinício. Só então gere o domínio da Railway, teste HTTPS, estante, capítulo, busca, capa e anexo. A mudança do domínio ativo é uma operação separada.

## Contrato da aplicação

- A imagem inicia `node scripts/start.mjs --volume` em `0.0.0.0` e usa `PORT` ou 3000. A sonda da imagem usa a mesma porta. Não há login nem credenciais de armazenamento.
- A Railway monta o volume como root. O [inicializador](../scripts/start.mjs) libera a leitura do diretório e abandona grupos e privilégios antes de importar o servidor. O processo HTTP roda como `node` e recusa acesso de escrita. O [Compose local](../compose.yaml) mantém a montagem somente leitura. O operador grava arquivos por hash e é o único responsável por trocar `active`.
- `GET /health/live` indica processo ativo. `GET /health/ready` exige uma edição íntegra e autorizada. Um volume vazio ou catálogo indisponível dá 503. A falta da montagem impede iniciar.
- O servidor confere todos os hashes e o índice gzip ao carregar uma edição, retém os bytes em memória e consulta `active` a cada pedido. Para conferir o disco novamente use `operacao/scripts/volume.mjs conferir`. Monitore a memória durante trocas de edição e o espaço livre para arquivos acumulados.

## Atualizar e reverter

Para outra edição, confirme o ID ativo pelo operador. Com o pacote local que corresponde a esse ID, execute na raiz do leitor, dentro de uma janela autorizada.

```sh
anterior='entrega.local/volume-ANTERIOR'
./m publicar-livros --base "$anterior"
```

Anote a nova pasta e confirme que o catálogo em uso continua igual. Se não tiver a base local, use `./m publicar-livros` para uma validação completa e informe o ID conferido no servidor no último argumento da ativação.

```sh
novo='entrega.local/volume-NOVO'
./m ativar-livros "$novo" "$instancia" "$(cat "$anterior/acervo/VERSAO")"
ssh -T "$instancia@ssh.railway.com" 'cd /app && node operacao/scripts/volume.mjs conferir && node scripts/health.mjs'
```

Confira a página alterada e a busca. Para reverter texto, restaure os arquivos autorizados no Git privado e prepare uma nova edição. Confira a autorização vigente antes de qualquer recuperação. Para reverter código, escolha um leitor compatível com o catálogo instalado. Preserve o volume e a hospedagem anterior até verificar o resultado.

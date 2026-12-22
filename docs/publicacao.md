# Preparar o leitor para outro servidor

[Início](README.md) · [Backup e recuperação](entrega-local.md) · [Diagnóstico](diagnostico.md)

O servidor precisa de duas coisas para abrir um capítulo depois de reiniciar com o R2 fora do ar. A imagem Docker traz o programa. O diretório persistente `dados/` traz a versão aprovada dos livros. Uma atualização de texto não exige recompilar a aplicação.

## Ensaiar a imagem sem credenciais

Na raiz do leitor, com o clone privado ao lado, execute no computador de trabalho.

```sh
env -u TEST_R2 ./m preparar-site
```

O [ensaio](../scripts/preparar-site.sh) roda a validação geral e recupera uma cópia do acervo a partir de um armazenamento simulado. Instala essa cópia com o operador da própria imagem, sem rede. O Compose usa uma rede interna sem portas públicas. Confere leitura, pesquisa, isolamento e as sondas antes e depois de perder o apontador, inclusive com reinício. A imagem sem o volume deve recusar a partida.

A pasta `entrega.local/ensaio-…` é privada e fica fora do Git. Confira o caminho impresso. Guarde a identificação da imagem, a versão do acervo e a soma de `SHA256SUMS` em um registro independente da transferência.

```sh
cd entrega.local/ensaio-IDENTIFICADOR
sha256sum --quiet -c SHA256SUMS
sha256sum SHA256SUMS
cat IMAGEM acervo/VERSAO
```

| Arquivo | Uso |
| --- | --- |
| `leitor.tar.gz` | Imagem para carregar com Docker sem clonar os repositórios na VPS. |
| `IMAGEM` | ID completo da imagem aprovada. Confira também a arquitetura do servidor. |
| `compose.yaml` | Usa uma etiqueta derivada desse ID. Não baixa imagens. |
| `acervo/` | Candidato de ensaio. Contém `VERSAO`, um catálogo e os objetos públicos, inclusive o índice compactado. |
| `SHA256SUMS` | Conferência de cada arquivo. A soma enviada junto com o pacote, sozinha, não autentica a origem. |

Um ensaio pode incluir edições locais ainda sem revisão. Para publicação use o **acervo recuperado do backup real** conforme a [entrega autorizada](entrega-local.md#entrega-autorizada). Compare o ID com o candidato testado. Se divergir, investigue e repita o ensaio com o material correto.

Para verificar também a transferência, use um pacote confiável gerado neste computador e a imagem `caddy:2.11.9-alpine` já presente no Docker. O [percurso completo](../tests/vps/pacote.sh) carrega o arquivo compactado, instala do zero em uma pasta temporária e acessa todas as páginas, imagens e anexos pelo Caddy na rede interna. Execute na raiz do leitor.

```sh
bash tests/vps/pacote.sh entrega.local/ensaio-IDENTIFICADOR
```

## Contrato da aplicação

| Item | Comportamento |
| --- | --- |
| Processo | Node em Linux, usuário sem privilégios, HTTP interno em `leitor:3000`. O Compose limita memória a 1 GiB sem swap e processos a 128. |
| Rede | Rede interna do projeto, sem `ports`. Só o proxy de entrada precisa alcançar o leitor. Preserve a rede de saída do proxy para certificados. |
| Arquivos | Imagem e `/acervo` somente para leitura. O Compose exige a pasta existente. Nenhuma chave do R2 na VPS. `/tmp` é temporário. |
| Vida | `GET /health/live` responde 200 quando o processo atende. |
| Prontidão | `GET /health/ready` responde 200 após carregar uma edição íntegra. Sem apontador válido ou sem conseguir carregar a versão solicitada, responde 503, sem voltar à anterior. |
| Integridade | Cada consulta lê o pequeno arquivo `active`. Na primeira leitura de cada versão, o servidor confere todos os hashes, permissões e índice e mantém os bytes em memória. A sonda não relê todos os objetos do disco. Use `operador conferir` para detectar danos posteriores no disco, inclusive antes de reiniciar. |
| Atualização | O perfil `operacao` só roda sob demanda, sem rede. A operação `ativar` escreve no volume. O processo web não recebe esse acesso. |

O tamanho da edição afeta o uso de memória. Durante uma troca, pedidos em curso podem manter a edição anterior viva. Meça de novo antes de crescer o catálogo ou reduzir o limite. O [Dockerfile](../Dockerfile) mantém os originais e o publicador fora da imagem. O [Compose](../compose.yaml) usa `./dados` por padrão, ajustável por `TUCANUVEM_DADOS`. Monte a **pasta**, pois a troca atômica substitui o arquivo `active` por outro.

## Quando houver um ambiente de destino

Faça estes passos somente em uma janela de entrega autorizada. Na primeira instalação, mantenha a resposta de manutenção do proxy até conferir o serviço interno. Em atualizações, anote a imagem e o catálogo anteriores. Preserve os pacotes verificados.

1. No computador, confirme os hashes do ensaio e do backup. Use SSH com chave e identidade do servidor já verificada. Transfira os dois diretórios separados para uma pasta privada de entrada. Evite enviar o clone, a pasta pessoal ou os arquivos de acesso. No exemplo, os pacotes recebidos se chamam `site` e `backup`. Use uma pasta de entrada nova por entrega.
2. Na VPS, compare as somas de `SHA256SUMS` com as registradas fora da transferência. Confira os arquivos **antes** de carregar a imagem. Interrompa se alguma comparação falhar.

```sh
cd "$HOME/entrada" &&
sha256sum site/SHA256SUMS backup/SHA256SUMS
```

```sh
(cd site && sha256sum --quiet -c SHA256SUMS) &&
(cd backup && sha256sum --quiet -c SHA256SUMS) &&
cmp site/acervo/VERSAO backup/acervo/VERSAO &&
sudo docker image load -i site/leitor.tar.gz
```

3. Na primeira instalação, prepare uma pasta estável, separada da entrada. O usuário do exemplo e o usuário `node` da imagem têm UID 1000. Se forem diferentes, confira a leitura dos arquivos e a permissão de travessia das pastas. Nunca conceda escrita ao leitor. Mantenha o diretório pai privado. Confira o ID com o valor de `site/IMAGEM`.

```sh
mkdir -m 700 "$HOME/tucanuvem" &&
cd "$HOME/tucanuvem" &&
mkdir dados &&
cp "$HOME/entrada/site/compose.yaml" . &&
sudo docker compose -p tucanuvem config --quiet &&
imagem=$(sudo docker compose -p tucanuvem config --images | head -n 1) &&
sudo docker image inspect "$imagem" --format '{{.Id}} {{.Os}}/{{.Architecture}}' &&
cat "$HOME/entrada/site/IMAGEM"
```

4. Instale a cópia verificada. O primeiro argumento após `ativar` identifica o que deve entrar. O segundo é a versão que se espera substituir. Use `vazio` exclusivamente na primeira instalação. O operador recusa divergências e uma segunda instalação simultânea.

```sh
entrada="$HOME/entrada/backup/acervo"
nova=$(cat "$entrada/VERSAO")
anterior=vazio
sudo docker compose -p tucanuvem run --rm --no-deps -T \
  --user "$(id -u):$(id -g)" -v "$entrada:/entrada:ro" \
  operador ativar "$nova" "$anterior" &&
sudo docker compose -p tucanuvem run --rm --no-deps -T operador conferir &&
sudo docker compose -p tucanuvem up -d --wait --wait-timeout 120 leitor &&
sudo docker compose -p tucanuvem exec -T leitor node scripts/health.mjs
```

5. Conecte o proxy existente à rede `tucanuvem_default` como rede externa adicional de seu Compose. Preserve a rede original, os volumes e os demais domínios. Aplique a configuração do proxy apenas depois de conferir que ele alcança `http://leitor:3000/health/ready`. Guarde o arquivo anterior. No Caddy, o bloco do domínio dedicado pode usar a seguinte diretiva.

```caddyfile
reverse_proxy leitor:3000 {
    health_uri /health/ready
    health_interval 10s
    health_timeout 5s
    health_fails 3
    health_passes 2
}
```

Valide a configuração completa do Caddy e recarregue o serviço. Teste HTTPS, a estante, um capítulo, capa, busca e um download a partir de outra máquina. Mantenha a hospedagem anterior independente até confirmar a mudança. Se a entrada falhar, restaure o bloco anterior do proxy. Não publique a porta 3000 para contornar um erro de rede.

## Atualizar e reverter

Para mudar só os livros, confira o novo pacote `backup` em outra pasta. Em `~/tucanuvem`, execute `sudo docker compose -p tucanuvem run --rm --no-deps -T operador conferir`. Use o ID conferido como `anterior`, defina `entrada` e `nova` para a cópia recebida e repita o comando de ativação e a conferência. A próxima consulta já observa a troca. O leitor em execução dispensa reinício.

A instalação confere a entrada, reutiliza objetos idênticos no destino, grava e sincroniza os demais, relê o conjunto completo e só então substitui `active` por renomeação no mesmo sistema de arquivos. Após uma interrupção, confira o ID ativo. Uma trava `dados/.ativando` remanescente exige confirmar que nenhum operador está ativo antes de remover apenas a pasta vazia. Nunca edite o apontador nem apague objetos à mão.

Para reverter conteúdo, [recupere a versão anterior](entrega-local.md#recuperar-uma-versão) com as permissões atuais e instale-a informando a versão problemática como anterior. Se uma obra perdeu autorização, prepare uma edição corrigida sem ela. Para reverter código, reutilize o Compose e a imagem previamente verificados, desde que compatíveis com o catálogo. Se o volume inteiro se perdeu, recupere em pasta nova e use `vazio`. Preserve o volume danificado para investigação.

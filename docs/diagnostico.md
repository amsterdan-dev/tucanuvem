# Quando algo dá errado

[Início](README.md) · [Painéis e acessos](operacao.md) · [Recuperar livros](livros.md#3-restaurar-um-livro) · [Publicar o site](publicacao.md)

Comece pela pergunta que descreve o problema. Guarde o horário, o caminho do arquivo, o identificador do commit, o link da execução e o nome da primeira etapa com erro. Não compartilhe cookies, senhas, chaves, valores de secrets, trechos privados do livro ou logs completos.

## O livro não mudou

1. **Salvei no lugar certo?** No terminal, entre em `margem-library`. Execute `git status -sb` e `git log -1 --oneline --stat`. Se o caminho mudou só no computador, ainda falta [validar e enviar](livros.md#4-validar-e-publicar). Se editou uma cópia fora do clone, traga a alteração para o arquivo correto.
2. **Chegou ao GitHub?** Compare `git rev-parse HEAD` com `git ls-remote origin refs/heads/main` e abra [o histórico](https://github.com/caranguejo-mg/tucanuvem-library/commits/main/). Se outras pessoas publicaram depois, confira os commits posteriores. Evite reenviar por força.
3. **Executou?** Confira se houve [entrega local](entrega-local.md) depois do push. O Actions do leitor não publica o site nem o acervo.
4. **Passou nos testes?** Confira as etapas locais, a seleção dos projetos e a confirmação do catálogo. Na contingência manual, confira **Publicar no R2 privado**.
5. **O catálogo mudou?** Na saída do publicador, `changed: false` indica uma comparação sem mudança. Verifique se o arquivo está no commit, no idioma e na pasta certos. `project/` não entra no catálogo. Os metadados são processados, então uma alteração sem efeito no resultado pode não mudar o hash.
6. **O servidor já está usando a versão?** Compare a versão da entrega com a saída de `sudo docker compose -p tucanuvem run --rm --no-deps -T operador conferir` na pasta do site. O backup no R2 pode estar adiante da [versão instalada](publicacao.md#atualizar-e-reverter). Confira idioma, filtros e prontidão.

**Se o conteúdo foi publicado errado**, [restaure a versão correta no Git do acervo](livros.md#3-restaurar-um-livro). Um deploy novo do leitor não corrige uma edição errada.

## Publicação pulada

| Situação | Como interpretar |
| --- | --- |
| Só fiz push | O GitHub guarda o commit. A publicação é um passo separado. |
| Alterei um livro e o publicador dispensou o envio | Confira a revisão ativa, o filtro e se o livro está em `public`. |
| Mudou a base durante os testes | Verifique o domínio ou o catálogo antes de reiniciar com as duas branches sincronizadas. |
| Só mudou documentação no leitor | O leitor não é publicado automaticamente. Para verificar a imagem, use `./m preparar-site`. |
| O workflow manual só validou | Esse é o comportamento do leitor. Para publicar livros na contingência, o acervo exige `main` e a opção `publicar`. |

## Erros na validação e no site

| Mensagem ou sintoma | Onde olhar e o que fazer |
| --- | --- |
| `ENOENT`, `Sumário ausente` ou `Edição sem capítulos` | Confira acentos, maiúsculas, extensão `.md`, `book.json` na pasta do livro, `Sumário.md` e pelo menos um capítulo na pasta do idioma. Verifique se as pastas dos dois clones são vizinhas. |
| `Confira os metadados` ou catálogo vazio | Confira JSON, número da edição e formato da data. Compare a pasta com as categorias e os idiomas de [model.ts](../src/library/model.ts). |
| Livro duplicado ou capítulos com identificadores repetidos | Acentos, maiúsculas e pontuação podem virar o mesmo identificador. Verifique os três campos de identidade e os nomes dos capítulos. Corrija colisões e links em conjunto. |
| `destino interno ausente` ou `seção ausente` | Abra a página indicada. Confira nome e capitalização, codificação dos espaços e fragmento após `#`. Veja se a figura, o anexo ou o destino foi incluído no commit. |
| `Arquivo inválido` ou `Link simbólico` | Revise formatos, nomes, subpastas e arquivos ocultos. Consulte [recursos permitidos](livros.md#capa-figura-anexo-e-projeto-de-estudo). |
| Testes locais passam e Actions falha | Procure arquivos não selecionados, diferenças de maiúsculas e a revisão `READER_REVISION`. A CI do acervo usa a revisão fixada do leitor. |
| Checkout privado falha | Confirme sua permissão no acervo. O workflow público do leitor deve baixar apenas o próprio site. |
| `R2 retornou HTTP 403` | Identifique se a falha veio da recuperação (leitura) ou do publicador (escrita). Confira endpoint, bucket, validade e escopo do par desse consumidor. Nunca publique o bucket para resolver um 403. |
| `ETag forte`, 412 ou publicação concorrente | O apontador não pôde ser trocado com segurança. Aguarde a execução mais recente. Confira se o publicador fixado usa `accept-encoding: identity`. Compare o catálogo ativo antes de repetir. Preserve a condição de escrita. |
| `Objeto ausente ou divergente` ou `Catálogo incompatível` | Verifique o hash, o objeto e a compatibilidade entre leitor e catálogo. Um novo processamento de catálogo idêntico pode terminar sem regravar um objeto ausente. Não apague objetos nem altere o apontador à mão. Use uma versão íntegra e investigue a causa. |
| A página pede senha | Confira o domínio e o SHA ativo. A leitura é pública. A rota antiga `/entrar` apenas redireciona para um endereço local. |
| `Catálogo sem autorização de leitura pública` | O leitor rejeitou uma revisão antiga ou mista. Confira os direitos e a ficha de cada título antes de reconstruir o catálogo com o publicador atual. Mantenha o arquivo pessoal separado. |
| Prontidão em 503 | Compare com `/health/live`. Confira o volume montado, permissões, apontador e integridade pelo operador. A ausência do volume impede a partida. A indisponibilidade do R2 não afeta a consulta. |

## Git e SSH

Para HTTPS, verifique a conta com `gh auth status` em um terminal privado. Para SSH, use `ssh -T git@github.com` ou substitua o nome do host pelo alias escolhido na sua configuração.

O esperado é o host `github.com` e o usuário SSH `git`. GitHub responde com uma saudação à conta esperada e informa que não fornece um shell. Esse teste pode encerrar com código 1 mesmo com autenticação bem-sucedida. Confirme a leitura dos repositórios com comandos independentes.

```sh
git -C books ls-remote origin refs/heads/main
git -C margem-library ls-remote origin refs/heads/main
```

- Em outra máquina, crie uma chave própria e cadastre a parte pública na [conta correta](https://github.com/settings/keys) ou siga [a instalação por HTTPS](primeiros-passos.md#em-um-computador-novo). Nenhuma chave pessoal vai para os secrets do Actions.
- Se `git push` disser `non-fast-forward`, faça `git fetch origin main` e `git log --oneline --left-right HEAD...origin/main` no repositório afetado. Com a pasta limpa e sem commits locais exclusivos, use `git pull --ff-only origin main`. Se houver alterações dos dois lados, preserve-as e resolva a divergência antes de enviar. Não use push forçado.

## Recuperar o leitor ou o acervo

| O que deu errado | Caminho de recuperação |
| --- | --- |
| Texto, sumário, metadados ou figura publicados errados | Recupere apenas os caminhos afetados na `main` do acervo. Valide, envie e confira o [catálogo](livros.md#3-restaurar-um-livro). |
| Código quebrou o site | Identifique o commit do leitor, confirme que desfazê-lo mantém a leitura do catálogo atual e faça uma correção ou reversão revisada em `books`. Execute a [entrega autorizada](entrega-local.md) e confira a revisão no domínio. |
| Perda dos dados do leitor | [Recupere uma cópia](entrega-local.md#recuperar-uma-versão) no computador, transfira e confirme o ID no novo volume. |
| Recuperação da aplicação | Restaure a etiqueta da imagem anterior somente após conferir a compatibilidade com o catálogo. Confira as duas [sondas](publicacao.md) e abra um capítulo. |
| Mudança incompatível de formato | Primeiro recupere um leitor capaz de ler o catálogo que está ativo. Depois alinhe o publicador fixado e a versão do conteúdo. Veja [compatibilidade](desenvolvimento.md#compatibilidade). |

### Quando parar e pedir ajuda

Se um rascunho ou uma obra arquivada aparecer no leitor, o bucket aparecer público, uma credencial tiver sido exposta ou não houver uma versão íntegra conhecida, interrompa publicações experimentais. Registre apenas evidências sem dados privados. Não apague o histórico nem os objetos remanescentes para tentar corrigir o problema.

Para pedir ajuda, informe o repositório, o horário e fuso, a operação, o identificador do commit, a etapa que falhou, o resultado esperado e o observado. Isso permite que outra pessoa reproduza o problema sem precisar das suas credenciais.

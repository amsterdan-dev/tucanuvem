# Quando algo dá errado

[Início](README.md) · [Painéis e acessos](operacao.md) · [Recuperar livros](livros.md#3-restaurar-um-livro) · [Publicar o site](publicacao.md)

Comece pela pergunta que descreve o problema. Guarde o horário, o caminho do arquivo, o identificador do commit, o link da execução e o nome da primeira etapa com erro. Não compartilhe cookies, senhas, chaves, valores de secrets, trechos privados do livro ou logs completos.

## O livro não mudou

1. **Salvei no lugar certo?** No terminal, entre em `tucanuvem-library`. Execute `git status -sb` e `git log -1 --oneline --stat`. Se o caminho mudou só no computador, ainda falta [validar e enviar](livros.md#4-validar-e-publicar). Se editou uma cópia fora do clone, traga a alteração para o arquivo correto.
2. **Chegou ao GitHub?** Compare `git rev-parse HEAD` com `git ls-remote origin refs/heads/main` e abra [o histórico](https://github.com/amsterdan-dev/tucanuvem-library/commits/main/). Se outras pessoas publicaram depois, confira os commits posteriores. Evite reenviar por força.
3. **Executou?** Confira [Publicar livros na Railway](https://github.com/amsterdan-dev/tucanuvem-library/actions/workflows/entregar.yml) para o SHA enviado.
4. **Passou nos testes?** Confira as etapas de validação, a seleção dos projetos e a confirmação do catálogo.
5. **O catálogo mudou?** Compare o ID do novo pacote com o anterior. Verifique se o arquivo está no commit, no idioma e na pasta certos. `project/` não entra no catálogo. Os metadados são processados, então uma alteração sem efeito no resultado pode não mudar o hash.
6. **O servidor já está usando a versão?** Compare o ID do pacote com a [versão instalada na Railway](publicacao.md#atualizar-e-reverter). Confira idioma, filtros e prontidão.

**Se o conteúdo foi publicado errado**, [restaure a versão correta no Git do acervo](livros.md#3-restaurar-um-livro). Um deploy novo do leitor não corrige uma edição errada.

## Publicação pulada

| Situação | Como interpretar |
| --- | --- |
| Só fiz push | Confira se houve alteração em `books/` na main do acervo e se a revisão do leitor está alinhada. |
| Alterei um livro e o catálogo é idêntico | Confira a revisão ativa, o filtro e se o livro está em `public`. |
| Mudou a base durante os testes | Verifique o domínio ou o catálogo antes de reiniciar com as duas branches sincronizadas. |
| Só mudou documentação no leitor | Confira se há deploy automático da Railway. Para verificar a imagem, use `./m preparar-site`. |
| O workflow manual só validou | Em `entregar.yml`, desmarque a opção de só verificar para publicar a main. O fluxo `acervo.yml` continua dedicado à validação. |

## Erros na validação e no site

| Mensagem ou sintoma | Onde olhar e o que fazer |
| --- | --- |
| `ENOENT`, `Sumário ausente` ou `Edição sem capítulos` | Confira acentos, maiúsculas, extensão `.md`, `book.json` na pasta do livro, `Sumário.md` e pelo menos um capítulo na pasta do idioma. Verifique se as pastas dos dois clones são vizinhas. |
| `Confira os metadados` ou catálogo vazio | Confira JSON, número da edição e formato da data. Compare a pasta com as categorias e os idiomas de [model.ts](../src/library/model.ts). |
| Livro duplicado ou capítulos com identificadores repetidos | Acentos, maiúsculas e pontuação podem virar o mesmo identificador. Verifique os três campos de identidade e os nomes dos capítulos. Corrija colisões e links em conjunto. |
| `destino interno ausente` ou `seção ausente` | Abra a página indicada. Confira nome e capitalização, codificação dos espaços e fragmento após `#`. Veja se a figura, o anexo ou o destino foi incluído no commit. |
| `Arquivo inválido` ou `Link simbólico` | Revise formatos, nomes, subpastas e arquivos ocultos. Consulte [recursos permitidos](livros.md#capa-figura-anexo-e-projeto-de-estudo). |
| Testes locais passam e Actions falha | Procure arquivos não selecionados, diferenças de maiúsculas e o SHA registrado no início da execução. Se a Railway ainda estiver implantando a main do leitor, aguarde e repita a entrega. |
| Checkout falha | Confirme sua permissão no acervo. O workflow público do leitor deve baixar apenas o próprio site. |
| Acesso SSH negado | Confira a chave registrada, a identidade do host e o ID de instância do serviço e do ambiente corretos. |
| O leitor implantado diverge do pacote | Confira se o serviço veio do GitHub e se a revisão publicada corresponde à do pacote. |
| A versão ativa mudou | Outra ativação pode ter ocorrido. Verifique a edição no volume antes de preparar outra entrega. |
| `Objeto ausente ou divergente` ou `Catálogo incompatível` | Verifique o hash, o objeto e a compatibilidade entre leitor e catálogo. Um novo processamento de catálogo idêntico pode terminar sem regravar um objeto ausente. Não apague objetos nem altere o apontador à mão. Use uma versão íntegra e investigue a causa. |
| A página pede senha | Confira o domínio e o SHA ativo. A leitura é pública. A rota antiga `/entrar` apenas redireciona para um endereço local. |
| `Catálogo sem autorização de leitura pública` | O leitor rejeitou uma revisão antiga ou mista. Confira os direitos e a ficha de cada título antes de reconstruir o catálogo com o publicador atual. Mantenha o arquivo pessoal separado. |
| Prontidão em 503 | Compare com `/health/live`. Confira o volume montado, permissões, apontador e integridade pelo operador. A ausência do volume impede a partida. A primeira carga exige a sonda de vida em ambiente privado. |

## Git e SSH

Para HTTPS, verifique a conta com `gh auth status` em um terminal privado. Para SSH, use `ssh -T git@github.com` ou substitua o nome do host pelo alias escolhido na sua configuração.

O esperado é o host `github.com` e o usuário SSH `git`. GitHub responde com uma saudação à conta esperada e informa que não fornece um shell. Esse teste pode encerrar com código 1 mesmo com autenticação bem-sucedida. Confirme a leitura dos repositórios com comandos independentes.

```sh
git -C tucanuvem ls-remote origin refs/heads/main
git -C tucanuvem-library ls-remote origin refs/heads/main
```

- Em outra máquina, crie uma chave própria e cadastre a parte pública na [conta correta](https://github.com/settings/keys) ou siga [a instalação por HTTPS](primeiros-passos.md#em-um-computador-novo). Nenhuma chave pessoal vai para os secrets do Actions.
- Se `git push` disser `non-fast-forward`, faça `git fetch origin main` e `git log --oneline --left-right HEAD...origin/main` no repositório afetado. Com a pasta limpa e sem commits locais exclusivos, use `git pull --ff-only origin main`. Se houver alterações dos dois lados, preserve-as e resolva a divergência antes de enviar. Não use push forçado.

## Recuperar o leitor ou o acervo

| O que deu errado | Caminho de recuperação |
| --- | --- |
| Texto, sumário, metadados ou figura publicados errados | Recupere apenas os caminhos afetados na `main` do acervo. Valide, envie e confira o [catálogo](livros.md#3-restaurar-um-livro). |
| Código quebrou o site | Identifique o commit do leitor, confirme que desfazê-lo mantém a leitura do catálogo atual e faça uma correção ou reversão revisada em `tucanuvem`. Execute a [entrega autorizada](entrega-local.md) e confira a revisão no domínio. |
| Perda dos dados do leitor | [Recupere uma cópia](entrega-local.md#recuperar-uma-versão) no computador, transfira e confirme o ID no novo volume. |
| Recuperação da aplicação | Restaure o deploy anterior na Railway somente após conferir a compatibilidade com o catálogo. Confira as duas [sondas](publicacao.md) e abra um capítulo. |
| Mudança incompatível de formato | Primeiro recupere um leitor capaz de ler o catálogo que está ativo. Depois alinhe o publicador fixado e a versão do conteúdo. Veja [compatibilidade](desenvolvimento.md#compatibilidade). |

### Quando parar e pedir ajuda

Se um rascunho ou uma obra arquivada aparecer no leitor, um pacote privado ficar exposto, uma credencial tiver sido exposta ou não houver uma versão íntegra conhecida, interrompa publicações experimentais. Registre apenas evidências sem dados privados. Não apague o histórico nem os objetos remanescentes para tentar corrigir o problema.

Para pedir ajuda, informe o repositório, o horário e fuso, a operação, o identificador do commit, a etapa que falhou, o resultado esperado e o observado. Isso permite que outra pessoa reproduza o problema sem precisar das suas credenciais.

# Primeiros passos sem agente

[Início](README.md) · [Trabalhar nos livros](livros.md) · [Pedir ajuda a partir de um erro](diagnostico.md)

**Objetivo desta página** — abrir a Tucanuvem no seu computador e fazer uma edição de treino sem publicar. Use um terminal Linux com Bash ou Zsh e um editor de texto. Os exemplos usam uma pasta de trabalho. Troque `$HOME/projetos` pela pasta em que escolheu guardar os dois repositórios.

## O vocabulário que você vai encontrar

| Termo | O que significa na prática |
| --- | --- |
| Terminal | Janela onde você digita comandos. Cole um bloco de cada vez e leia a saída. |
| Pasta atual | `pwd` mostra onde você está. `ls` lista os arquivos. `cd pasta` entra em uma pasta. `..` significa a pasta acima. `$HOME` é sua pasta pessoal. |
| Git e GitHub | Git registra versões no computador. GitHub hospeda os repositórios públicos do leitor e do acervo separadamente. |
| Repositório e clone | Um repositório reúne arquivos e histórico. Um clone é sua cópia local desse conjunto. |
| `main` e `origin` | `main` é a linha de versões publicada. `origin` é o nome dado ao repositório remoto no GitHub. |
| `pull` e `push` | `pull` traz versões do GitHub. `push` envia os commits locais. Só salvar no editor não publica nada. |
| `add`, `diff --cached` e `commit` | Selecione o que vai entrar, confira a seleção e grave uma versão local com uma mensagem. Se editar de novo, repita `git add`. |
| SHA | Código que identifica uma versão exata. O Git mostra identificadores curtos como `2fecb39`. O catálogo do volume tem outro identificador, calculado sobre o conteúdo. |
| Actions, workflow, job e step | O GitHub Actions executa uma receita automática chamada workflow. A receita contém grupos de trabalho (jobs), cada um com etapas (steps). |
| Build e deploy | O build prepara o programa para execução. O deploy publica uma versão do programa. Testes também fazem builds locais sem publicar o site. |
| Produção | É a Tucanuvem que os leitores usam. `127.0.0.1` aponta para a sua máquina. |

Nas instruções, texto como `SHA_DA_VERSAO_BOA` deve ser substituído. Copie o conteúdo do bloco de comandos sem as linhas de marcação. Aspas protegem espaços e acentos em nomes de arquivo. Execute os comandos de uma tarefa no mesmo terminal para preservar as variáveis. Se vir `fatal`, `error` ou testes com falha, interrompa a sequência.

## 1. Encontrar as duas pastas

Os repositórios no GitHub se chamam `tucanuvem` e `tucanuvem-library`. Mantemos os clones nas pastas `tucanuvem/` e `tucanuvem-library/` para que os comandos e o caminho padrão do leitor continuem funcionando. Na máquina já configurada, confira primeiro o que existe.

```sh
cd "$HOME/projetos"
pwd
git -C tucanuvem status -sb
git -C tucanuvem-library status -sb
git --version
node --version
npm --version
```

O esperado em cada repositório atualizado é uma linha `## main...origin/main`. Se aparecerem `M`, `A`, `D` ou `??`, existem arquivos modificados, adicionados, removidos ou ainda sem controle de versão. `ahead` significa commits locais pendentes de envio. `behind` indica commits remotos conhecidos que ainda faltam aqui. O comando `status` sozinho não consulta o GitHub.

**Já tem ambas as pastas?** Pule a clonagem. Para editar o texto com segurança, prefira a versão 26 do Node.js usada no projeto. Se necessário, instale [Git](https://git-scm.com/downloads), [Node.js 26 com npm](https://nodejs.org/en/download) e, para os comandos opcionais de acompanhamento, [GitHub CLI](https://cli.github.com/). Confirme as versões em um terminal novo.

### Em um computador novo

Entre na conta com acesso aos dois repositórios. Para HTTPS, use `gh auth login`, selecione GitHub.com e HTTPS e aceite configurar o Git. Confira com `gh auth status` em terminal privado. Em uma pasta sem clones anteriores, faça o seguinte.

```sh
mkdir -p "$HOME/projetos"
cd "$HOME/projetos"
git clone https://github.com/caranguejo-mg/tucanuvem.git tucanuvem
git clone https://github.com/caranguejo-mg/tucanuvem-library.git tucanuvem-library
```

Os exemplos pressupõem duas pastas vizinhas. Só quem mantém o acervo precisa do segundo clone.

```text
projetos/
├── tucanuvem/                 programa, package.json e testes
└── tucanuvem-library/            histórico dos livros
    └── books/                 categorias como go/ e csharp/
```

## 2. Preparar o leitor

Com os dois clones na `main`, sem alterações pendentes, atualize cada cópia. Se estiver em outra branch, confira seu trabalho antes de trocar de branch.

```sh
cd "$HOME/projetos"
git -C tucanuvem pull --ff-only origin main
git -C tucanuvem-library pull --ff-only origin main
cd tucanuvem
npm ci
```

`npm ci` instala as dependências descritas em `package-lock.json` e recria `node_modules/`. Use na primeira instalação e depois de mudanças nas dependências. Para o acervo, execute os scripts do leitor com `npm --prefix ../tucanuvem` a partir de `tucanuvem-library/`. Os arquivos dentro das pastas `project/` servem aos projetos de estudo e têm instalações próprias.

**Se você quer apenas validar os livros**, rode `npm run check` na raiz de `tucanuvem`. A conferência usa a biblioteca vizinha e um acervo temporário de teste.

## 3. Abrir a biblioteca local

Na raiz de `tucanuvem`, rode `npm run dev`. Abra [a Tucanuvem local](http://127.0.0.1:3000) e procure Radar. Não é preciso configurar senha. Use outro terminal para editar. Pare o processo com Ctrl+C. Reinicie após mudanças em sumários ou metadados.

Se o leitor abrir os livros errados, verifique se o terminal ou `.env.local` define `BIBLIOTECA_DIR` ou `TUCANUVEM_STORAGE`. A configuração normal local deixa ambos ausentes. Um caminho alternativo deve apontar para a pasta das categorias. Se estiver usando testes, defina `BIBLIOTECA_DIR` no terminal, pois o comando de teste não carrega `.env.local` por padrão.

## Ensaio local

Este exercício usa uma pasta temporária fora do Git. A cópia usa `public` para aparecer no leitor. Cadastre um livro de verdade em `draft` no acervo. Pode fazê-lo mesmo com receio de publicar por engano. Pare o servidor anterior, permaneça em `tucanuvem` e use o mesmo terminal até terminar. O comando `mkdir` cria a estrutura e os blocos entre os marcadores gravam arquivos de exemplo somente nessa pasta.

```sh
treino=$(mktemp -d)
printf 'Pasta do ensaio: %s\n' "$treino"
mkdir -p "$treino/go/filas-em-go/pt-br"
printf '%s\n' '{"name": "Filas em Go", "project":"Fila","access":"public","edition":"1ª edição","publication":"2026-12-16"}' > "$treino/go/filas-em-go/book.json"
cat > "$treino/go/filas-em-go/pt-br/Sumário.md" <<'SUMARIO'
# Filas em Go

- **Autora:** Tucanuvem

1. [Primeiro consumidor](01%20-%20Primeiro%20consumidor.md)
SUMARIO
cat > "$treino/go/filas-em-go/pt-br/01 - Primeiro consumidor.md" <<'CAPITULO'
# Primeiro consumidor

Receba a primeira mensagem da fila.

[Voltar ao sumário](Sum%C3%A1rio.md)
CAPITULO
```

Agora veja o livro isolado.

```sh
BIBLIOTECA_DIR="$treino" npm run dev
```

1. Abra a página local e confirme que há um único livro. Clique no sumário, no primeiro capítulo e no link de volta.
2. Pare com Ctrl+C. Abra `nano "$treino/go/filas-em-go/pt-br/01 - Primeiro consumidor.md"`, troque a frase e salve com Ctrl+O, Enter e Ctrl+X.
3. Repita `BIBLIOTECA_DIR="$treino" npm run dev`, recarregue o capítulo e confira a nova frase.
4. Pare com Ctrl+C. Volte ao acervo real com `npm run dev`. A variável valia somente para cada comando. A pasta do ensaio fica na área temporária do sistema e pode ser descartada pelo gerenciador de arquivos.

O exemplo é propositalmente pequeno. A suíte completa usa o acervo vizinho e exemplos isolados para conferir a leitura anônima, as imagens, os links e os downloads. Execute `npm run check` com o acervo real.

**Próximo passo** — [adicionar, atualizar ou restaurar um livro](livros.md).

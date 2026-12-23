#!/usr/bin/env bash
set -euo pipefail
origin=$PWD
cd "$(dirname "$0")"

usage() {
  cat <<'HELP'
Na raiz do leitor, com Git e Docker Compose
  ./m validar [--livro pasta | --todos | --consultar]
  ./m laboratorio ARQUIVO_COMPOSE SERVICO [comando e argumentos]
  ./m manutencao [--instalar | --aplicar | --desinstalar]  # sem opção, simula
  ./m preparar-site                 # imagem local e ensaio do leitor
  ./m publicar-livros [--simular | --base PASTA]  # prepara um pacote local
  ./m ativar-livros PASTA INSTANCIA ANTERIOR       # envia por SSH para a Railway
  ./m ativar-livros --console PASTA PROJETO AMBIENTE SERVICO ANTERIOR
      # prepara arquivo e instrução para o Console da Railway, sem envio

Use o ID do catálogo ativo em ANTERIOR ou vazio na primeira instalação.
Com --console, a ativação só ocorre ao executar a instrução na Railway.
Consulte docs/publicacao.md.
HELP
}
fail() { echo "$*" >&2; exit 1; }

check_main() {
  local repo=$1 name=$2 sha=$3 remote latest status
  [[ $(git -C "$repo" branch --show-current) == main && $(git -C "$repo" rev-parse HEAD) == "$sha" ]] ||
    fail "Confira a main de $name. A revisão não pode mudar durante a entrega."
  status=$(git -C "$repo" status --porcelain --untracked-files=normal)
  [[ -z $status ]] || fail "Há alterações locais em $name. Confira git status ou use --simular."
  remote=$(git -C "$repo" remote get-url origin)
  case ${remote%.git} in
    "https://github.com/amsterdan-dev/$name"|"git@github.com:amsterdan-dev/$name"|"git@github-amsterdan:amsterdan-dev/$name") ;;
    *) fail "Origem inesperada em $name." ;;
  esac
  latest=$(GIT_TERMINAL_PROMPT=0 git -C "$repo" ls-remote --exit-code origin refs/heads/main 2>/dev/null) ||
    fail "Não foi possível consultar a main de $name."
  [[ $latest == "$sha"$'\trefs/heads/main' ]] || fail "A main local de $name diverge da remota. Confira os commits."
}
check_heads() {
  check_main "$reader" tucanuvem "$reader_sha"
  check_main "$library" tucanuvem-library "$library_sha"
}

# A prévia inclui arquivos novos e respeita o .gitignore. Nunca monte a pasta
# pessoal, um clone de trabalho ou o socket do Docker no contêiner do leitor.
snapshot() (
  cd "$1"
  git ls-files --cached --others --exclude-standard -z |
    while IFS= read -r -d '' file; do
      [[ ! -L $file ]] || fail 'Link simbólico no material da validação.'
      [[ -f $file ]] || continue
      case ${file##*/} in .env.example) ;; .env|.env.*|*.pem|*.key|.npmrc) continue ;; esac
      printf '%s\0' "$file"
    done | tar --no-recursion -cf - --null -T - | tar -xf - -C "$2"
)

# As dependências ficam na imagem. Até o build e os testes que escrevem em
# disco trabalham em uma cópia descartável da mesma revisão.
reader_run() {
  local -a options=()
  while [[ $1 != -- ]]; do options+=("$1"); shift; done
  shift
  docker run "${common[@]}" "${options[@]}" -v "$site:/fonte:ro" "$image" bash -ec '
    cp -R /fonte /tmp/site
    if [[ $1 == npm ]]; then
      cp -R /opt/leitor/node_modules /tmp/site/node_modules
    else
      ln -s /opt/leitor/node_modules /tmp/site/node_modules
    fi
    cd /tmp/site
    exec "$@"
  ' bash "$@"
}
offline() { reader_run --network none "${books[@]}" -- "$@"; }
# Apenas pacotes de entrega gerados por este leitor. Recuse arquivos extras,
# links e alterações antes de encaminhar qualquer dado ao operador remoto.
check_package() (
  cd "$1"
  [[ $PWD == "$reader"/entrega.local/volume-* && -f LEITOR && -f ORIGEM && -f acervo/VERSAO ]] ||
    fail 'Use um pacote local de entrega.'
  [[ -z $(find . ! -type f ! -type d -print -quit) ]] || fail 'Arquivo irregular no pacote.'
  [[ $(cat LEITOR) =~ ^[0-9a-f]{40}$ && $(cat ORIGEM) =~ ^[0-9a-f]{40}$ &&
     $(cat acervo/VERSAO) =~ ^[0-9a-f]{64}$ ]] || fail 'Identificação inválida.'
  sums | cmp - SHA256SUMS || fail 'Pacote alterado.'
)
sums() {
  find . -type f ! -path ./SHA256SUMS -print0 | LC_ALL=C sort -z | xargs -0 sha256sum
}

console_bundle() (
  local kit=$1 project=$2 environment=$3 service=$4 expected=$5 id=$6
  local name archive digest
  for name in "$project" "$environment" "$service"; do
    [[ $name =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$ ]] || fail 'Nome inválido para o destino do Console.'
  done
  umask 077
  archive=$(mktemp "$reader/entrega.local/tucanuvem-XXXXXXXX.tar.gz")
  trap 'rm -f -- "$archive"' EXIT
  tar -C "$kit/acervo" --format=ustar --sort=name --owner=0 --group=0 --numeric-owner \
    -czf "$archive" catalogs objects
  check_package "$kit"
  check_heads
  digest=$(sha256sum "$archive" | cut -d' ' -f1)
  name=${archive##*/}
  trap - EXIT
  printf 'Arquivo para enviar pelo Console a /tmp/ · %s\n' "$archive"
  printf 'Pendente de envio e ativação em %s / %s / %s. Execute após Upload no Console.\n' "$project" "$environment" "$service"
  cat <<CMD
(set -eo pipefail; test "\$RAILWAY_PROJECT_NAME" = "$project"; test "\$RAILWAY_ENVIRONMENT_NAME" = "$environment"; test "\$RAILWAY_SERVICE_NAME" = "$service"; cd /tmp; test -f "$name"; test ! -L "$name"; echo "$digest  $name" | sha256sum -c -; gzip -dc "$name" | sh /app/operacao/scripts/receber.sh $id $expected $reader_sha; node /app/scripts/health.mjs; unlink "$name"; echo "Catálogo pronto")
CMD
)

activate_railway() {
  local kit expected id instance
  kit=$(cd "$1" && pwd -P)
  if $console; then expected=$5; else expected=$3; fi
  [[ $expected == vazio || $expected =~ ^[a-f0-9]{64}$ ]] || fail 'Confira o catálogo anterior.'
  check_package "$kit"
  [[ $(cat "$kit/ORIGEM") == "$library_sha" && $(cat "$kit/LEITOR") == "$reader_sha" ]] ||
    fail 'As revisões mudaram. Prepare o pacote novamente.'
  if [[ -f $kit/BASE && $(cat "$kit/BASE") != "$expected" ]]; then fail 'O pacote foi preparado para outra base.'; fi
  id=$(cat "$kit/acervo/VERSAO")
  if $console; then
    console_bundle "$kit" "$2" "$3" "$4" "$expected" "$id"
    return
  fi
  instance=$2
  [[ $instance =~ ^[a-zA-Z0-9][a-zA-Z0-9-]{0,99}$ ]] || fail 'Confira a instância.'
  echo "Ativando $id em $instance na Railway…"
  tar -C "$kit/acervo" -cf - catalogs objects |
    ssh -T -o BatchMode=yes -o StrictHostKeyChecking=yes "$instance@ssh.railway.com" \
      "sh /app/operacao/scripts/receber.sh $id $expected $reader_sha"
}

finish_copy() {
  local dest="$reader/entrega.local/$1-${stage##*-}"
  [[ -f $stage/acervo/VERSAO && $(cat "$stage/acervo/VERSAO") =~ ^[0-9a-f]{64}$ ]] ||
    fail 'Material sem identificação do catálogo.'
  (cd "$stage" && sums > SHA256SUMS &&
    sha256sum --quiet -c SHA256SUMS)
  mv -T "$stage" "$dest"
  stage=
  echo "Material local em $dest"
  echo "Versão do acervo $(cat "$dest/acervo/VERSAO")"
  echo "SHA-256 de SHA256SUMS $(sha256sum "$dest/SHA256SUMS" | cut -d' ' -f1)"
}

# O Bash lê a função inteira antes de começar. Uma edição durante os testes
# não troca o trecho que decide se a revisão pode chegar à produção.
main() {
  local manager="$HOME/.local/lib/tucanuvem/laboratorio.py"
  local -a original=("$@") lab_labels=()
  case ${1:-} in
    ''|ajuda|-h|--help|--ajuda) usage; exit 0 ;;
    manutencao)
      shift
      case "$#:${1:-}" in
        1:--instalar|1:--desinstalar) exec bash scripts/instalar-manutencao.sh "$@" ;;
        0:|1:--aplicar) exec /usr/bin/python3 -I scripts/laboratorio.py "$@" ;;
        *) usage >&2; exit 2 ;;
      esac ;;
    laboratorio)
      [[ $# -ge 3 && $3 =~ ^[a-zA-Z0-9][a-zA-Z0-9_.-]*$ ]] || { usage >&2; exit 2; }
      command=$1
      shift ;;
    validar|preparar-site|publicar-livros|ativar-livros) command=$1; shift ;;
    *) usage >&2; exit 2 ;;
  esac
  real=false
  console=false
  all=false
  consult=false
  book=
  previous=
  case "$command:$#:${1:-}" in
    laboratorio:*|validar:0:) ;;
    validar:1:--todos) all=true ;;
    validar:1:--consultar) consult=true ;;
    validar:2:--livro) book=$2; [[ $book =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || fail 'Pasta de livro inválida.' ;;
    publicar-livros:0:) real=true ;;
    publicar-livros:2:--base) real=true; previous=$(cd "$2" && pwd -P) ;;
    ativar-livros:3:--console) usage >&2; exit 2 ;;
    ativar-livros:3:*) real=true ;;
    ativar-livros:6:--console) real=true; console=true; shift ;;
    preparar-site:0:) ;;
    publicar-livros:1:--simular) ;;
    *) usage >&2; exit 2 ;;
  esac

  if [[ $command != ativar-livros && -f $manager && -z ${TUCANUVEM_LAB_ID:-} && ${GITHUB_ACTIONS:-} != true ]]; then
    cd "$origin"
    exec /usr/bin/python3 -I "$manager" executar bash "$reader_root/m" "${original[@]}"
  fi
  if [[ -n ${TUCANUVEM_LAB_ID:-} ]]; then
    [[ $TUCANUVEM_LAB_ID =~ ^tclab-[a-f0-9]{32}$ && ${COMPOSE_PROJECT_NAME:-} == "$TUCANUVEM_LAB_ID" &&
       -f $HOME/.local/state/tucanuvem/$TUCANUVEM_LAB_ID ]] || fail 'Identificador de laboratório inválido.'
    lab_labels=(--label "io.tucanuvem.lab=$TUCANUVEM_LAB_ID")
  fi
  if [[ $command == laboratorio ]]; then
    [[ -n ${TUCANUVEM_LAB_ID:-} ]] || fail 'Execute ./m manutencao --instalar para usar a bancada.'
    cd "$origin"
    exec bash "$reader_root/scripts/bancada.sh" "$@"
  fi
  reader=$PWD
  library=$(cd "${TUCANUVEM_ACERVO:-../tucanuvem-library}" && pwd) || fail 'Configure TUCANUVEM_ACERVO com a raiz do acervo.'
  [[ -f $library/.github/selecionar-livros.sh && -d $library/books ]] || fail 'Clone do acervo inválido.'
  reader_sha=$(git rev-parse HEAD)
  library_sha=$(git -C "$library" rev-parse HEAD)
  if $real; then
    exec 9<"$reader"
    flock -n 9 || fail 'Já existe uma publicação em andamento neste clone.'
    check_heads
    if [[ $command == ativar-livros ]]; then
      activate_railway "$@"
      exit 0
    fi
  fi

  temp=$(mktemp -d)
  stage=
  trap 'rm -rf -- "$temp"; if [[ -n $stage ]]; then rm -rf -- "$stage"; fi' EXIT
  site=$temp/site
  acervo=$temp/acervo
  mkdir "$site" "$acervo"

  if $real; then
    git archive "$reader_sha" | tar -xf - -C "$site"
    # Apenas o acervo precisa de histórico para a seleção e o catálogo incremental.
    git init -q "$acervo"
    git -C "$acervo" fetch -q --no-tags "$library" "$library_sha"
    git -C "$acervo" checkout -q --detach "$library_sha"
    # check_heads fixa as duas mains antes dos testes e as reconfere ao final.
    # Acervos antigos também exigem compatibilidade com o SHA declarado.
    pinned=$(sed -n 's/^  READER_REVISION: //p' "$acervo/.github/workflows/acervo.yml")
    if [[ -n $pinned || ! -f $acervo/.github/revisao-leitor.mjs ]]; then
      [[ $pinned =~ ^[a-f0-9]{40}$ ]] || fail 'READER_REVISION inválida no acervo.'
      git diff --quiet "$pinned" "$reader_sha" -- \
        package.json package-lock.json src/library scripts/{publish,publication-cache,volume}.mjs ||
        fail 'O publicador diverge da revisão fixa do acervo antigo.'
    fi
    echo "Leitor $reader_sha · acervo $library_sha"
  else
    echo 'Prévia local. Sem credenciais, push ou publicação.'
    snapshot "$reader" "$site"
    snapshot "$library" "$acervo"
  fi

  echo 'Preparando ferramentas no Docker…'
  image=$(tar -C "$site" -cf - package.json package-lock.json scripts/entrega.Dockerfile |
    docker build -q "${lab_labels[@]}" -f scripts/entrega.Dockerfile -)
  common=(--rm --init "${lab_labels[@]}" --user "$(id -u):$(id -g)" --cap-drop ALL --security-opt no-new-privileges -e HOME=/tmp)
  books=(-v "$acervo:/acervo:ro" -e BIBLIOTECA_DIR=/acervo/books)
  if [[ $command != validar ]]; then
    [[ ! -L entrega.local ]] || fail 'Diretório de entrega inválido.'
    mkdir -p -m 700 entrega.local
    stage=$(mktemp -d "$reader/entrega.local/.preparando-XXXXXXXX")
    mkdir "$stage/acervo"
  fi
  echo 'Conferindo seleção, direitos, capítulos, projetos, versões e capas…'
  docker run "${common[@]}" --network none "${books[@]}" -w /acervo "$image" bash -ec '
    bash .github/testar-selecao.sh
    node .github/editorial.mjs
    node .github/modernidade.mjs
  '
  docker run "${common[@]}" --network none "${books[@]}" -w /acervo python:3.13-slim python -B .github/casos/avisos.py
  covers=$(docker build -q "${lab_labels[@]}" - < "$acervo/docs/capas/Dockerfile")
  docker run "${common[@]}" --network none "${books[@]}" "$covers" conferir
  echo 'Conferindo tipos, build, leitor e publicador…'
  offline npm run check

  if [[ $command == preparar-site || $command == publicar-livros && $real == false ]]; then
    reader_run --network none "${books[@]}" -v "$stage/acervo:/saida" -- node scripts/publish.mjs
    if [[ $command == preparar-site ]]; then
      bash "$site/scripts/preparar-site.sh" "$site" "$stage" "$image"
      finish_copy ensaio
    else
      finish_copy simulacao
    fi
    exit 0
  fi

  if $consult; then
    docker run "${common[@]}" "${books[@]}" -w /acervo "$image" node .github/modernidade.mjs --consultar
    (cd "$acervo" && bash .github/contratos.sh)
  fi
  if $real; then
    base=0000000000000000000000000000000000000000
    mounts=()
    args=("$library_sha")
    if [[ -n $previous ]]; then
      check_package "$previous"
      base=$(cat "$previous/ORIGEM")
      cp "$previous/acervo/VERSAO" "$stage/BASE"
      mounts=(-v "$previous/acervo:/base:ro")
      args+=("$(cat "$stage/BASE")" "$base")
    fi
    selection=$(cd "$acervo" && bash .github/selecionar-livros.sh "$base" HEAD)
    echo "$selection"
    # Os testes de projetos podem gerar arquivos. O publicador só enxerga a cópia limpa.
    mkdir "$temp/provas"
    git -C "$acervo" archive HEAD | tar -xf - -C "$temp/provas"
    (cd "$temp/provas" && bash "$site/scripts/projetos.sh" --selecao "$selection")
    check_heads
    reader_run --network none "${books[@]}" "${mounts[@]}" -e GIT_OPTIONAL_LOCKS=0 \
      -v "$stage/acervo:/saida" -- node scripts/publish.mjs "${args[@]}"
    check_heads
    echo "$library_sha" > "$stage/ORIGEM"
    echo "$reader_sha" > "$stage/LEITOR"
    finish_copy volume
  elif $all || [[ -n $book ]]; then
    (cd "$acervo" && bash "$site/scripts/projetos.sh" "${book:-todos}")
  else
    echo 'Validação geral concluída. Use --livro PASTA ou --todos para executar os laboratórios.'
  fi
  exit 0
}
reader_root=$PWD
main "$@"

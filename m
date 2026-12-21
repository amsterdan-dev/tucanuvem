#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

usage() {
  cat <<'HELP'
Na raiz do leitor, com Git e Docker Compose
  ./m validar [--livro pasta | --todos | --consultar]
  ./m preparar-site                 # imagem local e ensaio do leitor
  ./m publicar-livros [--simular]

Validar, preparar e simular usam os arquivos locais sem credenciais de publicação.
Publicar exige a main limpa e sincronizada nos dois clones. Não faz push.
Consulte docs/entrega-local.md antes da primeira publicação.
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
    "https://github.com/caranguejo-mg/$name"|"git@github.com:caranguejo-mg/$name"|"git@github-amsterdan:caranguejo-mg/$name") ;;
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
live() {
  $real || fail 'Operação indisponível em ensaio.'
  local -a mounts=()
  if [[ $1 == livros ]]; then mounts=("${books[@]}" -e GIT_OPTIONAL_LOCKS=0); fi
  reader_run -i "${mounts[@]}" -- node scripts/entrega.mjs "$@" < "$config"
}

# O Bash lê a função inteira antes de começar. Uma edição durante os testes
# não troca o trecho que decide se a revisão pode chegar à produção.
main() {
  case ${1:-} in
    ''|ajuda|-h|--help|--ajuda) usage; exit 0 ;;
    validar|preparar-site|publicar-site|publicar-livros) command=$1; shift ;;
    *) usage >&2; exit 2 ;;
  esac
  real=false
  all=false
  consult=false
  book=
  case "$command:$#:${1:-}" in
    validar:0:) ;;
    validar:1:--todos) all=true ;;
    validar:1:--consultar) consult=true ;;
    validar:2:--livro) book=$2; [[ $book =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || fail 'Pasta de livro inválida.' ;;
    publicar-livros:0:) real=true ;;
    preparar-site:0:|publicar-site:1:--simular) command=preparar-site ;;
    publicar-livros:1:--simular) ;;
    *) usage >&2; exit 2 ;;
  esac

  reader=$PWD
  library=$(cd "${TUCANUVEM_ACERVO:-../margem-library}" && pwd) || fail 'Configure TUCANUVEM_ACERVO com a raiz do acervo.'
  [[ -f $library/.github/selecionar-livros.sh && -d $library/books ]] || fail 'Clone do acervo inválido.'
  reader_sha=$(git rev-parse HEAD)
  library_sha=$(git -C "$library" rev-parse HEAD)
  config=${XDG_CONFIG_HOME:-"$HOME/.config"}/tucanuvem/livros.env

  if $real; then
    [[ -f $config && ! -L $config && -O $config && $(stat -c %a "$config") == 600 ]] ||
      fail "Configure $config em arquivo pessoal com permissão 600. Consulte docs/entrega-local.md."
    exec 9<"$reader"
    flock -n 9 || fail 'Já existe uma publicação em andamento neste clone.'
    check_heads
  fi

  temp=$(mktemp -d)
  trap 'rm -rf -- "$temp"' EXIT
  site=$temp/site
  acervo=$temp/acervo
  mkdir "$site" "$acervo"

  if $real; then
    git archive "$reader_sha" | tar -xf - -C "$site"
    # Apenas o acervo precisa de histórico para a seleção e o catálogo incremental.
    git init -q "$acervo"
    git -C "$acervo" fetch -q --no-tags "$library" "$library_sha"
    git -C "$acervo" checkout -q --detach "$library_sha"
    pinned=$(sed -n 's/^  READER_REVISION: //p' "$acervo/.github/workflows/acervo.yml")
    [[ $pinned =~ ^[a-f0-9]{40}$ ]] || fail 'READER_REVISION inválida no acervo.'
    git diff --quiet "$pinned" "$reader_sha" -- \
      package.json package-lock.json src/library scripts/{publish,publication-cache}.mjs ||
      fail 'O publicador diverge da revisão fixa. Confira READER_REVISION no acervo.'
    echo "Leitor $reader_sha · acervo $library_sha"
  else
    echo 'Prévia local. Sem credenciais, push ou publicação.'
    snapshot "$reader" "$site"
    snapshot "$library" "$acervo"
  fi

  echo 'Preparando ferramentas no Docker…'
  image=$(tar -C "$site" -cf - package.json package-lock.json scripts/entrega.Dockerfile |
    docker build -q -f scripts/entrega.Dockerfile -)
  common=(--rm --init --user "$(id -u):$(id -g)" --cap-drop ALL --security-opt no-new-privileges -e HOME=/tmp)
  books=(-v "$acervo:/acervo:ro" -e BIBLIOTECA_DIR=/acervo/books)
  echo 'Conferindo seleção, direitos, capítulos, projetos, versões e capas…'
  docker run "${common[@]}" --network none "${books[@]}" -w /acervo "$image" bash -ec '
    bash .github/testar-selecao.sh
    node .github/editorial.mjs
    node .github/modernidade.mjs
  '
  docker run "${common[@]}" --network none "${books[@]}" -w /acervo python:3.13-slim python -B .github/casos/avisos.py
  covers=$(docker build -q - < "$acervo/docs/capas/Dockerfile")
  docker run "${common[@]}" --network none "${books[@]}" "$covers" conferir
  echo 'Conferindo tipos, build, leitor e publicador…'
  offline npm run check

  case "$command:$real" in
    preparar-site:false)
      bash "$site/scripts/preparar-site.sh" "$site" "$acervo" "$image"
      exit ;;
    publicar-livros:false) offline node scripts/entrega.mjs simular-livros; exit ;;
  esac

  if $consult; then
    docker run "${common[@]}" "${books[@]}" -w /acervo "$image" node .github/modernidade.mjs --consultar
    (cd "$acervo" && bash .github/contratos.sh)
  fi
  if $real; then
    checkpoint=$(live base-livros)
    [[ $checkpoint =~ ^([a-f0-9]{40})\ ([a-f0-9]{64})$ ]] || fail 'Base do acervo inválida.'
    base=${BASH_REMATCH[1]}
    tag=${BASH_REMATCH[2]}
    if git -C "$acervo" cat-file -e "$base^{commit}" 2>/dev/null; then
      needed=$(cd "$acervo" && bash .github/precisa-publicar.sh "$base" HEAD)
      if [[ $needed == false ]]; then
        echo "Sem mudanças publicáveis desde $base. Envio dispensado."
        exit 0
      fi
    else
      echo 'Sem base Git comum com o R2. Todos os projetos serão testados.'
    fi
    selection=$(cd "$acervo" && bash .github/selecionar-livros.sh "$base" HEAD)
    echo "$selection"
    # Os testes de projetos podem gerar arquivos. O publicador só enxerga a cópia limpa.
    mkdir "$temp/provas"
    git -C "$acervo" archive HEAD | tar -xf - -C "$temp/provas"
    (cd "$temp/provas" && bash "$site/scripts/projetos.sh" --selecao "$selection")
    check_heads
    echo "Publicando o acervo $library_sha no R2…"
    live livros "$library_sha" "$tag"
  elif $all || [[ -n $book ]]; then
    (cd "$acervo" && bash "$site/scripts/projetos.sh" "${book:-todos}")
  else
    echo 'Validação geral concluída. Use --livro PASTA ou --todos para executar os laboratórios.'
  fi
  exit 0
}
main "$@"

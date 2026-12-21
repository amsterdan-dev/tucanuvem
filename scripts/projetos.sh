#!/usr/bin/env bash
# Executar na cópia descartável do acervo, sem as credenciais da entrega.
set -euo pipefail
projects=()
if [[ $1 == todos ]]; then
  for dir in books/csharp/*/project; do
    [[ -d $dir ]] || exit 1
    path=${dir%/project}
    projects+=("${path##*/}")
  done
elif [[ $1 == --selecao ]]; then
  # Formato do seletor compartilhado com o Actions. Nunca use eval ou source.
  mapfile -t lines <<< "$2"
  [[ ${#lines[@]} == 3 && ${lines[0]} =~ ^shop=(true|false)$ && ${lines[1]} =~ ^meetings=(true|false)$ ]] || exit 1
  matrix='^livros=\[("[a-z0-9-]+"(,"[a-z0-9-]+")*)?\]$'
  [[ ${lines[2]} =~ $matrix ]] || exit 1
  list=${BASH_REMATCH[1]:-}
  IFS=, read -ra projects <<< "${list//\"/}"
  if [[ ${lines[0]} == shop=true ]]; then projects+=(eshop-on-web); fi
  if [[ ${lines[1]} == meetings=true ]]; then projects+=(mymeetings); fi
else
  projects=("$1")
fi

contracts=false
for project in "${projects[@]}"; do
  [[ $project =~ ^[a-z0-9]+(-[a-z0-9]+)*$ && -d books/csharp/$project/project ]] ||
    { echo 'Confira a pasta do projeto em books/csharp.' >&2; exit 1; }
  echo "Laboratório · $project"
  bash .github/validar-livro.sh "$project"
  case "$project" in
    circula) bash .github/oidc.sh ;;
    expedicao) (cd books/csharp/expedicao/project && bash scripts/load.sh) ;;
    eshop-on-web|mymeetings)
      if ! $contracts; then bash .github/contratos.sh; contracts=true; fi
      (
        cd "books/csharp/$project/project"
        bash m test
        if [[ $project == eshop-on-web ]]; then
          docker run --rm --init --user "$(id -u):$(id -g)" -v "$PWD:/origem:ro" -e HOME=/tmp \
            node:26-bookworm-slim bash -ec '
              cp -R /origem /tmp/loja && cd /tmp/loja
              npm ci && npm run build && npm run check'
        fi
        bash m web
      ) ;;
  esac
done
echo "Laboratórios concluídos · ${#projects[@]}"

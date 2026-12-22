#!/usr/bin/env bash
# Apenas para pacotes confiáveis gerados localmente. Não usa o projeto da VPS.
set -euo pipefail
kit=$(cd "${1:?Informe a pasta de ensaio}" && pwd)
test_dir=$(cd "$(dirname "$0")" && pwd)
(cd "$kit" && sha256sum --quiet -c SHA256SUMS)
version=$(cat "$kit/acervo/VERSAO")
[[ $version =~ ^[a-f0-9]{64}$ ]]
export COMPOSE_DISABLE_ENV_FILE=1
unset TUCANUVEM_IMAGE TUCANUVEM_DADOS
project="ensaio-pacote-$$-$RANDOM"
dir=$(mktemp -d)
compose() { docker compose -p "$project" -f "$dir/compose.yaml" "$@"; }
cleanup() {
  if [[ -n ${proxy:-} ]]; then docker stop -t 3 "$proxy" >/dev/null || true; fi
  compose down --timeout 5 || true
  rm -rf -- "$dir"
}
cp "$kit/compose.yaml" "$dir/compose.yaml"
trap cleanup EXIT
mkdir "$dir/dados"
docker image load -i "$kit/leitor.tar.gz"
image=$(compose config --images | head -n 1)
[[ $(docker image inspect "$image" --format '{{.Id}}') == "$(cat "$kit/IMAGEM")" ]]
compose run --rm --no-deps -T --user "$(id -u):$(id -g)" -v "$kit/acervo:/entrada:ro" operador ativar "$version" vazio
compose run --rm --no-deps -T operador conferir
compose up -d --wait --wait-timeout 120 leitor
compose exec -T leitor node scripts/health.mjs
cat > "$dir/Caddyfile" <<'CADDY'
:8080 {
  reverse_proxy leitor:3000 {
    header_down X-Proxy caddy
    health_uri /health/ready
    health_interval 10s
    health_timeout 5s
    health_fails 3
    health_passes 2
  }
}
CADDY
network=${project}_default
[[ $(docker network inspect "$network" --format '{{.Internal}}') == true ]]
options=(--rm --pull=never --network "$network" --cap-drop ALL --security-opt no-new-privileges)
proxy=$(docker run -d "${options[@]}" --network-alias proxy -v "$dir/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2.11.9-alpine)
docker run "${options[@]}" --read-only -v "$kit/acervo/catalogs/$version:/catalogo:ro" \
  -v "$test_dir/percurso.mjs:/teste.mjs:ro" "$image" node /teste.mjs
docker stats --no-stream --format 'Memória do leitor após o percurso · {{.MemUsage}}' "$(compose ps -q leitor)"

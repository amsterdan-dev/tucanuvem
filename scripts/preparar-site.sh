#!/usr/bin/env bash
# Executa a própria imagem final em um Compose isolado. Nenhuma chave real.
set -euo pipefail
lab_labels=()
if [[ -n ${TUCANUVEM_LAB_ID:-} ]]; then lab_labels=(--label "io.tucanuvem.lab=$TUCANUVEM_LAB_ID"); fi
site=$1
stage=$2
tools=$3
project="${TUCANUVEM_LAB_ID:-tucanuvem-ensaio-$$-$RANDOM}"
export LAB_DIR
LAB_DIR=$(mktemp -d)
export LAB_UID
LAB_UID=$(id -u):$(id -g)
export LAB_TOOLS="tucanuvem-testes:$project" TUCANUVEM_IMAGE="tucanuvem:$project"
export TUCANUVEM_DADOS="$LAB_DIR/dados" COMPOSE_DISABLE_ENV_FILE=1
mkdir "$TUCANUVEM_DADOS"
version=$(cat "$stage/acervo/VERSAO")
[[ $version =~ ^[0-9a-f]{64}$ ]]
export TOTAL
TOTAL=$(docker run --rm "${lab_labels[@]}" --network none --user "$LAB_UID" -v "$stage/acervo:/entrada:ro" "$tools" \
  node -e "console.log(JSON.parse(require('node:fs').readFileSync('/entrada/catalogs/$version')).books.length)")
network=()
if [[ -n ${TUCANUVEM_REDE_ENSAIO:-} ]]; then
  [[ $TUCANUVEM_REDE_ENSAIO =~ ^[0-9.]+/[0-9]+$ ]]
  printf 'networks:\n  default:\n    ipam:\n      config:\n        - subnet: %s\n' "$TUCANUVEM_REDE_ENSAIO" > "$LAB_DIR/rede.yaml"
  network=(-f "$LAB_DIR/rede.yaml")
fi
lab() {
  docker compose -p "$project" -f "$site/compose.yaml" -f "$site/tests/vps/compose.yaml" "${network[@]}" "$@"
}
cleanup() {
  local code=$?
  if ((code)); then lab logs --tail 10 dados leitor >&2 || true; fi
  lab down --volumes --timeout 6 || true
  docker image rm "$LAB_TOOLS" "$TUCANUVEM_IMAGE" >/dev/null 2>&1 || true
  rm -rf -- "$LAB_DIR"
}
trap cleanup EXIT
echo 'Compilando a imagem do leitor…'
docker image tag "$tools" "$LAB_TOOLS"
docker build -q -t "$TUCANUVEM_IMAGE" "$site"
if docker run --rm "${lab_labels[@]}" --network none "$TUCANUVEM_IMAGE" >/dev/null 2>"$LAB_DIR/erro" ||
   ! grep -q 'Monte /acervo' "$LAB_DIR/erro"; then
  echo 'A imagem precisa recusar a inicialização sem o volume.' >&2
  exit 1
fi
bash "$site/tests/vps/railway.sh" "$TUCANUVEM_IMAGE" "$stage/acervo"
lab run --rm --no-deps -T --user "$LAB_UID" -v "$stage/acervo:/entrada:ro" operador ativar "$version" vazio
lab run --rm --no-deps -T operador conferir
lab up -d --wait --wait-timeout 150
lab exec -T leitor node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { existsSync, writeFileSync } from 'node:fs'
assert.notEqual(process.getuid(), 0)
assert.throws(() => writeFileSync('/acervo/active', 'teste'), /EROFS|EACCES/)
for (const path of ['.git', 'books', 'src', '.env', 'node_modules', 'scripts/publish.mjs']) assert.ok(!existsSync(path))
assert.throws(() => writeFileSync('/app/.output/public/indevido', 'teste'), /EROFS|EACCES/)
JS
search_id=$(lab exec -T leitor node --input-type=module <<'JS'
import { readdirSync, readFileSync } from 'node:fs'
const folder = '.output/server/_ssr'
const source = readdirSync(folder).filter(file => /^queries-.*\.mjs$/.test(file))
  .map(file => readFileSync(folder + '/' + file, 'utf8')).join('\n')
const [, id] = source.match(/createServerRpc\(\{\s*id:\s*"([^"]+)",\s*name:\s*"searchBooks"/)
console.log(id)
JS
)
probe() { lab exec -T -e "SEARCH_ID=$search_id" dados node /tmp/sondar.mjs; }
probe
mv "$TUCANUVEM_DADOS/active" "$LAB_DIR/pausa"
lab exec -T dados touch /tmp/fora
probe
lab restart -t 8 leitor
probe
mv "$LAB_DIR/pausa" "$TUCANUVEM_DADOS/active"
lab exec -T dados unlink /tmp/fora
probe
image_id=$(docker image inspect "$TUCANUVEM_IMAGE" --format '{{.Id}}')
tag="tucanuvem:vps-${image_id:7:16}"
docker image tag "$TUCANUVEM_IMAGE" "$tag"
docker image save "$tag" | gzip -1 > "$stage/leitor.tar.gz"
printf '%s\n' "$image_id" > "$stage/IMAGEM"
sed "s/tucanuvem:local/$tag/g" "$site/compose.yaml" > "$stage/compose.yaml"
docker image tag "$TUCANUVEM_IMAGE" tucanuvem:local
docker image inspect "$tag" --format 'Imagem aprovada · {{.Id}}'

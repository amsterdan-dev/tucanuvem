#!/usr/bin/env bash
# Executa a própria imagem final em um Compose isolado. Nenhuma chave real.
set -euo pipefail
site=$1
export LAB_BOOKS="$2/books"
tools=$3
project="tucanuvem-ensaio-$$-$RANDOM"
export LAB_DIR
LAB_DIR=$(mktemp -d)
export LAB_UID
LAB_UID=$(id -u):$(id -g)
export LAB_TOOLS="tucanuvem-testes:$project" TUCANUVEM_IMAGE="tucanuvem:$project"
export TUCANUVEM_R2_FILE="$LAB_DIR/leitura" COMPOSE_DISABLE_ENV_FILE=1
lab() {
  docker compose -p "$project" -f "$site/compose.yaml" -f "$site/tests/vps/compose.yaml" "$@"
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
docker run --rm --network none --user "$LAB_UID" -v "$LAB_DIR:/material" "$LAB_TOOLS" bash -ec '
  cd /material
  host=00000000000000000000000000000000.r2.cloudflarestorage.com
  openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=$host" \
    -addext "subjectAltName=DNS:$host" -keyout teste.key -out teste.crt 2>/dev/null
  printf "%s\n" "R2_ENDPOINT=https://$host" R2_BUCKET=margem-library R2_ACCESS_KEY_ID=ensaio \
    R2_SECRET_ACCESS_KEY=ficticia > leitura
  chmod 444 teste.crt leitura
'
# Um contêiner sem a configuração de leitura precisa falhar antes de escutar.
if docker run --rm --network none "$TUCANUVEM_IMAGE" >/dev/null 2>"$LAB_DIR/erro"; then
  echo 'A imagem iniciou sem o segredo de leitura.' >&2
  exit 1
fi
if ! grep -q '/run/secrets/r2_leitura' "$LAB_DIR/erro"; then
  echo 'A imagem falhou antes de validar a configuração de leitura. Confira se o usuário node consegue ler os scripts.' >&2
  exit 1
fi
lab up -d --wait --wait-timeout 150
lab exec -T leitor node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { existsSync, writeFileSync } from 'node:fs'
assert.notEqual(process.getuid(), 0)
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
probe() { lab exec -T -e "SEARCH_ID=$search_id" dados node /tmp/teste/tests/vps/sondar.mjs; }
probe
lab exec -T dados touch /tmp/fora
lab restart -t 8 leitor
probe
lab exec -T dados unlink /tmp/fora
probe
docker image tag "$TUCANUVEM_IMAGE" tucanuvem:local
docker image inspect tucanuvem:local --format 'Imagem aprovada · tucanuvem:local · {{.Id}}'

#!/usr/bin/env bash
# Volume descartável gravável pelo operador, com a mesma imagem usada no Compose.
set -euo pipefail
lab_labels=()
if [[ -n ${TUCANUVEM_LAB_ID:-} ]]; then lab_labels=(--label "io.tucanuvem.lab=$TUCANUVEM_LAB_ID"); fi
image=$1
package=$2
version=$(cat "$package/VERSAO")
revision=$(printf '%040d' 1)
id=$(docker run "${lab_labels[@]}" -d --network none --user 0 --volume /acervo \
  -e PORT=4917 -e RAILWAY_VOLUME_MOUNT_PATH=/acervo \
  -e RAILWAY_PROJECT_ID=df202f55-92e2-4528-87e0-4c8b062adb4f \
  -e RAILWAY_ENVIRONMENT_ID=c7a4735e-3161-4050-b6d0-50f85867f008 \
  -e RAILWAY_SERVICE_ID=3c94f362-a50a-4010-b943-a34c05d8e1e2 \
  -e RAILWAY_GIT_COMMIT_SHA="$revision" "$image")
trap 'docker rm -fv "$id" >/dev/null || true' EXIT
run() { docker exec -i "$id" "$@"; }
run node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
const status = async path => (await fetch('http://127.0.0.1:4917/health/' + path)).status
for (let i = 0; i < 40; i++) {
  if (await status('live').catch(() => 0) === 200) break
  await wait(300)
}
assert.equal(await status('live'), 200)
assert.equal(await status('ready'), 503)
assert.match(readFileSync('/proc/1/status', 'utf8'), /^Uid:\s+1000\s+1000\s+1000\s+1000$/m)
JS
receive() { run sh /app/operacao/scripts/receber.sh "$version" vazio "$1"; }
if erro=$(receive diferente </dev/null 2>&1); then exit 1; fi
[[ "$erro" == *"diverge do pacote"* ]]
if tar -C "$package" -cf - catalogs | receive "$revision" 2>/dev/null; then exit 1; fi
run test ! -e /acervo/active
tar -C "$package" -cf - catalogs objects | receive "$revision"
run node scripts/health.mjs
run node --input-type=module - "$version" <<'JS'
import assert from 'node:assert/strict'
const url = 'http://127.0.0.1:4917/_acervo'
const response = await fetch(url)
assert.equal(response.status, 200)
assert.equal((await response.json()).active, process.argv[2])
assert.equal((await fetch(url, {method:'POST',body:'{}'})).status, 401)
JS
docker exec --user node "$id" node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { accessSync, constants } from 'node:fs'
for (const path of ['', '/active', '/objects', '/catalogs']) {
  assert.throws(() => accessSync('/acervo' + path, constants.W_OK), /EACCES/)
}
JS
# Um operador ocioso não pode reter o servidor depois de SIGTERM. O restart
# sozinho esconderia uma saída forçada pelo Docker ao esgotar o prazo.
stop_reader() {
  docker stop -t 5 "$id" >/dev/null
  test "$(docker wait "$id")" = 0
}
stop_reader
docker start "$id" >/dev/null
for i in {1..30}; do
  if docker logs "$id" 2>&1 | grep -E '^Catálogo pronto em [0-9]+ ms' && run node scripts/health.mjs; then
    stop_reader
    echo 'Railway simulada · volume vazio, versão, interrupção, ativação, porta, permissões, aquecimento e desligamento conferidos.'
    exit 0
  fi
  sleep 1
done
exit 1

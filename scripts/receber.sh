#!/bin/sh
# Executado pelo operador via SSH. Apenas a entrada temporária recebe o tar.
set -eu
test "${RAILWAY_VOLUME_MOUNT_PATH:-}" = /acervo
test "$(id -u)" = 0
test "${RAILWAY_GIT_COMMIT_SHA:-}" = "$3" || { echo "O leitor implantado diverge do pacote." >&2; exit 1; }
test -d /acervo
test ! -L /acervo
entrada=$(mktemp -d /tmp/edicao.XXXXXXXX)
trap 'rm -rf -- "$entrada"' EXIT
tar --extract --file=- --directory="$entrada" --no-same-owner --no-same-permissions
cd /app
node operacao/scripts/volume.mjs ativar "$1" "$2" "$entrada"
node operacao/scripts/volume.mjs conferir

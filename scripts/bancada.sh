#!/usr/bin/env bash
# Uma composição por tentativa. Só recebe uma receita local de confiança.
set -euo pipefail
[[ ${TUCANUVEM_LAB_ID:-} =~ ^tclab-[a-f0-9]{32}$ && ${COMPOSE_PROJECT_NAME:-} == "$TUCANUVEM_LAB_ID" &&
   -f $HOME/.local/state/tucanuvem/$TUCANUVEM_LAB_ID ]]
file=$(realpath -e -- "$1")
shift
args=(-p "$TUCANUVEM_LAB_ID" -f "$file")
temp=$(mktemp -d)
trap 'rm -f -- "$temp/rede.yaml"; rmdir "$temp" 2>/dev/null || true' EXIT
if [[ -n ${TUCANUVEM_REDE_ENSAIO:-} ]]; then
  [[ $TUCANUVEM_REDE_ENSAIO =~ ^[0-9.]+/[0-9]+$ ]]
  printf 'networks:\n  default:\n    ipam:\n      config:\n        - subnet: %s\n' "$TUCANUVEM_REDE_ENSAIO" > "$temp/rede.yaml"
  args+=(-f "$temp/rede.yaml")
fi
lab() { docker compose "${args[@]}" "$@"; }
# Compose expande nomes automáticos em <projeto>_<recurso>.
lab config --format json | /usr/bin/python3 -I -c '
import json,sys
config=json.load(sys.stdin)
for service in config.get("services", {}).values():
    if service.get("container_name") or (service.get("build") and service.get("image")):
        sys.exit("A bancada exige nomes automáticos de contêiner e de imagem construída.")
for group in ("volumes","networks"):
    driver = "local" if group=="volumes" else "bridge"
    for key,v in config.get(group,{}).items():
        if (v.get("external") or v.get("driver_opts") or v.get("driver") not in (None, driver)
                or v.get("name") != sys.argv[1]+"_"+key):
            sys.exit("A bancada exige redes e volumes locais exclusivos do teste.")
' "$TUCANUVEM_LAB_ID"
cleanup() {
  local status=$?
  lab down --volumes --rmi local --remove-orphans || status=1
  rm -f -- "$temp/rede.yaml"
  rmdir "$temp"
  exit "$status"
}
trap cleanup EXIT
lab run --build --rm -T "$@"

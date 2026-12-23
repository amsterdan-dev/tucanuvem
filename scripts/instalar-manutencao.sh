#!/usr/bin/env bash
# Instala uma cópia revisada. O timer não executa código do checkout.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
bin="$HOME/.local/lib/tucanuvem"
units="$HOME/.config/systemd/user"
builder="tucanuvem-labs-$(id -u)"
[[ $# == 1 && $EUID != 0 ]] || exit 2
case "$1" in
  --desinstalar)
    systemctl --user disable --now tucanuvem-limpeza.timer
    rm -f -- "$units/tucanuvem-limpeza.service" "$units/tucanuvem-limpeza.timer" "$bin/laboratorio.py"
    systemctl --user daemon-reload
    echo 'Agendamento removido. Builder, registros e dados preservados.'
    exit 0 ;;
  --instalar) ;;
  *) exit 2 ;;
esac
systemctl --user show-environment >/dev/null
[[ -z ${DOCKER_HOST:-} && $(docker context show) == default &&
   $(docker context inspect default --format '{{.Endpoints.docker.Host}}') == unix:///var/run/docker.sock ]]
if ! docker --context default buildx inspect "$builder" >/dev/null 2>&1; then
  docker --context default buildx create --name "$builder" --driver docker-container \
    --driver-opt default-load=true --driver-opt restart-policy=no --driver-opt network=bridge --bootstrap default
fi
/usr/bin/python3 -I laboratorio.py
mkdir -p "$bin" "$units"
install -m 600 laboratorio.py "$bin/laboratorio.py.novo"
mv -f "$bin/laboratorio.py.novo" "$bin/laboratorio.py"
install -m 600 tucanuvem-limpeza.{service,timer} "$units/"
systemctl --user daemon-reload
systemctl --user enable --now tucanuvem-limpeza.timer
systemctl --user list-timers tucanuvem-limpeza.timer --no-pager

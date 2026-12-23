"""Ciclo dos testes locais da Tucanuvem. Só usa a CLI do Docker local."""
import fcntl
import json
import os
from pathlib import Path
import re
import signal
import subprocess
import sys
import time
import uuid
from datetime import datetime

ROOT = Path.home() / ".local/state/tucanuvem"
BUILDER = f"tucanuvem-labs-{os.getuid()}"
PROJECT = "com.docker.compose.project"
MARK = "io.tucanuvem.lab"
LAB = re.compile(r"tclab-[0-9a-f]{32}")
DAY = 86400


def docker(*args):
    return subprocess.check_output(["docker", "--context", "default", *args],
                                   text=True).strip()


def local():
    if (os.getenv("DOCKER_HOST") or os.getenv("DOCKER_CONTEXT", "default") != "default"
            or subprocess.check_output(["docker", "context", "show"], text=True).strip() != "default"):
        raise RuntimeError("O laboratório gerenciado exige o contexto local default.")
    endpoint = docker("context", "inspect", "default", "--format", "{{.Endpoints.docker.Host}}")
    if endpoint != "unix:///var/run/docker.sock":
        raise RuntimeError("O contexto default não aponta para o Docker local.")


def builder():
    info = docker("buildx", "inspect", BUILDER)
    if not all(re.search(pattern, info, re.M) for pattern in (
        r"^Driver:\s+docker-container$",
        r"^Endpoint:\s+unix:///var/run/docker\.sock$",
        r'^Driver Options:.*default-load="true"',
        r'^Driver Options:.*restart-policy="no"',
        r'^Driver Options:.*network="bridge"',
    )) or len(re.findall(r"^Endpoint:", info, re.M)) != 1:
        raise RuntimeError("Confira o builder exclusivo " + BUILDER)
    status = re.search(r"^Status:\s+(running|stopped)$", info, re.M)
    if not status:
        raise RuntimeError("Estado desconhecido do builder " + BUILDER)
    return status.group(1)


def trim_cache(status):
    # Após reiniciar o computador, o BuildKit pode estar parado.
    if status == "stopped":
        docker("buildx", "inspect", "--bootstrap", BUILDER)
    try:
        result = docker("buildx", "prune", "--builder", BUILDER, "--force",
                        "--max-used-space", "30GB")
        if result:
            print(result.splitlines()[-1])
    finally:
        if status == "stopped":
            docker("buildx", "stop", BUILDER)


def candidates(kind, name):
    # O nome da pasta ou do recurso, sozinho, nunca autoriza uma remoção.
    labels = (PROJECT, MARK) if kind in ("image", "container") else (PROJECT,)
    extra = [] if kind == "volume" else ["--no-trunc"]
    if kind in ("container", "image"):
        extra.append("-a")
    ids = set()
    for label in labels:
        ids.update(docker(kind, "ls", "-q", *extra, "--filter", f"label={label}={name}").splitlines())
    for ident in sorted(ids):
        fmt = {
            "container": '[{{json .Config.Labels}},{{json .Created}},{{json .State}}]',
            "volume": '[{{json .Labels}},{{json .CreatedAt}},{{json .Driver}},{{json .Options}}]',
            "network": '[{{json .Labels}},{{json .Created}},{{json .Name}},{{json .Containers}}]',
            "image": '[{{json .Config.Labels}},{{json .Created}},{{json .RepoTags}},{{json .RepoDigests}}]',
        }[kind]
        labels, created, *fields = json.loads(docker(kind, "inspect", "--format", fmt, ident))
        labels = labels or {}
        if labels.get(PROJECT, name) != name or labels.get(MARK, name) != name:
            continue
        if name not in (labels.get(PROJECT), labels.get(MARK)):
            continue
        if kind in ("network", "volume"):
            key = labels.get("com.docker.compose." + kind)
            actual = ident if kind == "volume" else fields[0]
            if not key or actual != name + "_" + key:
                continue
            if kind == "volume" and (fields[0] != "local" or fields[1]):
                continue
        yield ident, created, fields


def age(timestamp, now):
    return now - datetime.fromisoformat(timestamp.replace("Z", "+00:00")).timestamp()


def cleanup(record, *, immediate=False, apply=False, now=None):
    name = record.name
    if not LAB.fullmatch(name) or record.is_symlink() or not record.is_file():
        return
    now = time.time() if now is None else now
    if not immediate and now - record.stat().st_mtime < 2 * DAY:
        return
    pending = False
    for kind in ("container", "network", "volume", "image"):
        for ident, created, fields in candidates(kind, name):
            if not immediate and age(created, now) < (7 if kind == "image" else 2) * DAY:
                pending = True
                continue
            if kind == "container":
                state = fields[0]
                if not immediate and state.get("Running"):
                    # Preserve serviços que alguém reiniciou recentemente.
                    if age(state["StartedAt"], now) < 2 * DAY:
                        pending = True
                        continue
                if state.get("Paused") or state.get("Restarting"):
                    pending = True
                    continue
                if state.get("Running") and apply:
                    docker("container", "stop", "--timeout", "30", ident)
                    # Um contêiner --rm desaparece ao parar.
                    if not docker("container", "ls", "-aq", "--filter", "id=" + ident):
                        continue
                args = ["--volumes"]  # Só anônimos associados a este contêiner de teste.
            elif kind == "network":
                if fields[1]:
                    pending = True
                    continue
                args = []
            elif kind == "volume":
                if docker("container", "ls", "-aq", "--filter", "volume=" + ident):
                    pending = True
                    continue
                args = []
            else:
                if any(fields) or docker("container", "ls", "-aq", "--filter", "ancestor=" + ident):
                    pending = True
                    continue
                if ident not in docker("image", "ls", "-q", "--no-trunc", "--filter", "dangling=true").splitlines():
                    pending = True
                    continue
                args = ["--no-prune"]
            print("Removendo" if apply else "Candidato", kind, ident, flush=True,
                  file=sys.stderr if immediate else sys.stdout)
            if apply:
                docker(kind, "rm", *args, ident)
    if apply and not pending:
        record.unlink()


def execute(command, lock):
    builder()
    name = "tclab-" + uuid.uuid4().hex
    record = ROOT / name
    record.touch(mode=0o600, exist_ok=False)
    env = dict(os.environ, DOCKER_CONTEXT="default", TUCANUVEM_LAB_ID=name, COMPOSE_PROJECT_NAME=name,
               COMPOSE_DISABLE_ENV_FILE="1", BUILDX_BUILDER=BUILDER)
    # Alguns validadores entregam JSON na saída padrão.
    print("Laboratório descartável", name, file=sys.stderr, flush=True)
    try:
        proc = subprocess.Popen(command, env=env, pass_fds=(lock.fileno(),), start_new_session=True)
    except OSError:
        record.unlink()
        raise

    def forward(signum, _frame):
        if proc.poll() is None:
            try:
                os.killpg(proc.pid, signum)
            except ProcessLookupError:
                pass

    for sig in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
        signal.signal(sig, forward)
    code = proc.wait()
    for sig in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
        signal.signal(sig, signal.SIG_IGN)
    try:
        cleanup(record, immediate=True, apply=True)
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        print("Limpeza pendente para a manutenção semanal.", exc, file=sys.stderr)
        return code or 1
    return code if code >= 0 else 128 - code


def main(args):
    execute_lab = len(args) > 1 and args[0] == "executar"
    if not execute_lab and args not in ([], ["--aplicar"]):
        return 2
    local()
    ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (ROOT / "trava").open("a") as lock:
        try:
            fcntl.flock(lock, (fcntl.LOCK_SH if execute_lab else fcntl.LOCK_EX) | fcntl.LOCK_NB)
        except BlockingIOError:
            print("Há um teste ou manutenção em andamento. Tente mais tarde.", file=sys.stderr)
            return 1 if execute_lab else 0
        if execute_lab:
            return execute(args[1:], lock)
        status = builder()
        apply = bool(args)
        print("Manutenção local" if apply else "Simulação sem remoção")
        failed = False
        for record in sorted(ROOT.glob("tclab-*")):
            try:
                cleanup(record, apply=apply)
            except (OSError, ValueError, subprocess.CalledProcessError) as exc:
                print("Laboratório pendente", record.name, exc, file=sys.stderr)
                failed = True
        print("Cache exclusivo", BUILDER, "· meta de 30 GB")
        if apply:
            trim_cache(status)
        return int(failed)


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except (OSError, RuntimeError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

// O Git e os dois históricos são reais. Substituímos só o transporte remoto e
// o Docker. Mesmo fora da suíte isolada, o Git só pode usar arquivos locais.
test('o envio de livros revalida a main e para antes de enviar uma revisão superada', t => {
  const root = mkdtempSync(join(tmpdir(), 'tucanuvem-fluxo-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  const site = join(root, 'books')
  const library = join(root, 'margem-library')
  const git = (cwd, ...args) => execFileSync('git', args, {cwd, encoding:'utf8'}).trim()
  const commit = cwd => {
    git(cwd, 'add', '.')
    git(cwd, '-c', 'user.name=Teste', '-c', 'user.email=teste@example.org', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'Versão')
    return git(cwd, 'rev-parse', 'HEAD')
  }
  for (const [dir, repo] of [[site, 'tucanuvem'], [library, 'tucanuvem-library']]) {
    mkdirSync(dir)
    git(dir, 'init', '-q', '-b', 'main')
    git(dir, 'remote', 'add', 'origin', 'https://github.com/caranguejo-mg/' + repo + '.git')
  }
  mkdirSync(join(site, 'scripts'))
  for (const path of ['m', 'scripts/projetos.sh', 'scripts/entrega.Dockerfile', 'package.json', 'package-lock.json']) {
    copyFileSync(path, join(site, path))
  }
  const revision = commit(site)
  mkdirSync(join(library, 'books/csharp/rastro/project'), {recursive:true})
  mkdirSync(join(library, '.github/workflows'), {recursive:true})
  writeFileSync(join(library, '.github/workflows/acervo.yml'), '  READER_REVISION: ' + revision)
  writeFileSync(join(library, '.github/selecionar-livros.sh'), 'printf \'shop=false\\nmeetings=false\\nlivros=["rastro"]\\n\'')
  writeFileSync(join(library, '.github/validar-livro.sh'), 'echo "teste $1" >> "$LOG"')
  writeFileSync(join(library, 'books/csharp/rastro/project/teste'), 'projeto')
  mkdirSync(join(library, 'docs/capas'), {recursive:true})
  writeFileSync(join(library, 'docs/capas/Dockerfile'), 'FROM scratch')
  const content = commit(library)
  mkdirSync(join(root, 'tucanuvem'))
  writeFileSync(join(root, 'tucanuvem', 'livros.env'), 'privado-livros', {mode:0o600})
  writeFileSync(join(root, 'git'), `#!/bin/bash
set -eu
if [[ " $* " == *" ls-remote "* ]]; then
  sha=$("$GIT" -C "$2" rev-parse HEAD)
  if [[ -f $LOG && $STALE == sim ]]; then sha=desatualizado; fi
  printf '%s\\trefs/heads/main\\n' "$sha"
else
  exec "$GIT" "$@"
fi
`, {mode:0o700})
  writeFileSync(join(root, 'docker'), `#!/bin/bash
set -eu
[[ "$*" != *privado-* ]]
case "$*" in
  build*) cat >/dev/null; echo imagem ;;
  *"npm run check") echo validar >>"$LOG" ;;
  *"entrega.mjs base-livros") [[ $(cat) == privado-livros ]]; printf '%040d %064d\\n' 0 0 ;;
  *"entrega.mjs livros "*) [[ $(cat) == privado-livros && "$*" == *"$CONTENT"* ]]; echo livros >>"$LOG" ;;
esac
`, {mode:0o700})
  const log = join(root, 'log')
  const run = (target, extra = {}) => {
    rmSync(log, {force:true})
    const env = {
      HOME:root, XDG_CONFIG_HOME:root, PATH:root + ':' + process.env.PATH,
      GIT:execFileSync('sh',['-c','command -v git'], {encoding:'utf8'}).trim(), GIT_ALLOW_PROTOCOL:'file',
      LOG:log,
      CONTENT:content, STALE:'nao', ...extra,
    }
    return spawnSync('bash', ['m', 'publicar-' + target], {cwd:site, encoding:'utf8', env})
  }
  let result = run('livros')
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(log, 'utf8'), 'validar\nteste rastro\nlivros\n')
  result = run('livros', {STALE:'sim'})
  assert.match(result.stderr, /diverge da remota/)
  assert.equal(readFileSync(log, 'utf8'), 'validar\nteste rastro\n')
  writeFileSync(join(site, 'novo'), 'pendente')
  assert.match(run('livros').stderr, /alterações locais/)
})

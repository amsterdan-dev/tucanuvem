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
  writeFileSync(join(site, '.gitignore'), '*.local\n')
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
case "$*" in
  build*) cat >/dev/null; echo imagem ;;
  *"npm run check") echo validar >>"$LOG" ;;
  *"scripts/publish.mjs "*) [[ "$*" == *"$CONTENT"* ]]; echo pacote >>"$LOG" ;;
  *) exit 0 ;;
esac
for arg; do
  if [[ "$arg" == *:/saida ]]; then
    dir="\${arg%:/saida}"
    mkdir "$dir/catalogs" "$dir/objects"
    printf '%064d\\n' 1 > "$dir/VERSAO"
  fi
done
`, {mode:0o700})
  writeFileSync(join(root, 'ssh'), `#!/bin/bash
set -eu
[[ "$*" == *"instancia@ssh.railway.com sh /app/operacao/scripts/receber.sh "* ]]
tar -tf - >> "$LOG"
echo ativado >> "$LOG"
`, {mode:0o700})
  const log = join(root, 'log')
  const run = (args, extra = {}) => {
    rmSync(log, {force:true})
    const env = {
      HOME:root, XDG_CONFIG_HOME:root, PATH:root + ':' + process.env.PATH,
      GIT:execFileSync('sh',['-c','command -v git'], {encoding:'utf8'}).trim(), GIT_ALLOW_PROTOCOL:'file',
      LOG:log,
      CONTENT:content, STALE:'nao', ...extra,
    }
    return spawnSync('bash', ['m', ...args], {cwd:site, encoding:'utf8', env})
  }
  const build = ['publicar-livros']
  let result = run(build)
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(log, 'utf8'), 'validar\nteste rastro\npacote\n')
  const kit = result.stdout.match(/Material local em (.+)/)[1]
  const install = ['ativar-livros', kit, 'instancia', 'vazio']
  assert.equal(run(install).status, 0)
  assert.equal(readFileSync(log, 'utf8'), 'catalogs/\nobjects/\nativado\n')
  assert.notEqual(run(['ativar-livros', kit, 'outra@instancia', 'vazio']).status, 0)
  result = run([...build, '--base', kit])
  assert.equal(result.status, 0, result.stderr)
  const next = result.stdout.match(/Material local em (.+)/)[1]
  assert.match(run(['ativar-livros', next, 'instancia', 'vazio']).stderr, /outra base/)
  writeFileSync(join(kit, 'acervo/objects/extra'), 'alterado')
  assert.match(run(install).stderr, /Pacote alterado/)
  result = run(build, {STALE:'sim'})
  assert.match(result.stderr, /diverge da remota/)
  assert.equal(readFileSync(log, 'utf8'), 'validar\nteste rastro\n')
  writeFileSync(join(site, 'novo'), 'pendente')
  assert.match(run(build).stderr, /alterações locais/)
})

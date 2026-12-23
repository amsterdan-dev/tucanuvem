import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import test from 'node:test'

// O Git e os dois históricos são reais. Substituímos só o transporte remoto e
// o Docker. Mesmo fora da suíte isolada, o Git só pode usar arquivos locais.
test('o envio de livros revalida a main e para antes de enviar uma revisão superada', t => {
  const root = mkdtempSync(join(tmpdir(), 'tucanuvem-fluxo-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  const site = join(root, 'tucanuvem')
  const library = join(root, 'tucanuvem-library')
  const git = (cwd, ...args) => execFileSync('git', args, {cwd, encoding:'utf8'}).trim()
  const commit = cwd => {
    git(cwd, 'add', '.')
    git(cwd, '-c', 'user.name=Teste', '-c', 'user.email=teste@example.org', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'Versão')
    return git(cwd, 'rev-parse', 'HEAD')
  }
  for (const [dir, repo] of [[site, 'tucanuvem'], [library, 'tucanuvem-library']]) {
    mkdirSync(dir)
    git(dir, 'init', '-q', '-b', 'main')
    git(dir, 'remote', 'add', 'origin', 'https://github.com/amsterdan-dev/' + repo + '.git')
  }
  writeFileSync(join(site, '.gitignore'), '*.local\n')
  mkdirSync(join(site, 'scripts'))
  for (const path of ['m', 'scripts/projetos.sh', 'scripts/entrega.Dockerfile', 'package.json', 'package-lock.json']) {
    copyFileSync(path, join(site, path))
  }
  const revision = commit(site)
  mkdirSync(join(library, 'books/csharp/rastro/project'), {recursive:true})
  mkdirSync(join(library, '.github/workflows'), {recursive:true})
  writeFileSync(join(library, '.github/workflows/acervo.yml'), 'name: Validar acervo\n')
  writeFileSync(join(library, '.github/revisao-leitor.mjs'), '// resolução na CI\n')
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
  if [[ $STALE == sempre || ( -f $LOG && $STALE == sim ) ]]; then sha=desatualizado; fi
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
  assert.equal(readFileSync(join(kit, 'LEITOR'), 'utf8').trim(), revision)
  const install = ['ativar-livros', kit, 'instancia', 'vazio']
  assert.equal(run(install).status, 0)
  assert.equal(readFileSync(log, 'utf8'), 'catalogs/\nobjects/\nativado\n')
  const dashboard = ['ativar-livros', '--console', relative(site, kit), 'meu_projeto', 'production', 'tucanuvem', 'vazio']
  result = run(dashboard)
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Pendente de envio e ativação/)
  assert.match(result.stdout, /RAILWAY_PROJECT_NAME/)
  assert.match(result.stdout, /RAILWAY_ENVIRONMENT_NAME/)
  assert.match(result.stdout, /RAILWAY_SERVICE_NAME/)
  assert.ok(result.stdout.includes('vazio ' + revision))
  const file = result.stdout.match(/Arquivo para enviar pelo Console a .* · (.+)/)[1]
  assert.equal(statSync(file).mode & 0o777, 0o600)
  assert.equal(spawnSync('bash', ['-n'], {input:result.stdout.trim().split('\n').at(-1)}).status, 0)
  assert.throws(() => readFileSync(log), {code:'ENOENT'})
  const sum = execFileSync('sha256sum', [file], {encoding:'utf8'}).split(' ')[0]
  assert.ok(result.stdout.includes(sum))
  assert.equal(execFileSync('tar', ['tzf',file], {encoding:'utf8'}), 'catalogs/\nobjects/\n')
  assert.match(run(dashboard, {STALE:'sempre'}).stderr, /diverge da remota/)
  assert.equal(run(dashboard.slice(0,4)).status, 2)
  assert.match(run([...dashboard.slice(0,-1), 'id']).stderr, /catálogo anterior/)
  assert.notEqual(run([...dashboard.slice(0,5), 'a;b', 'vazio']).status, 0)
  assert.notEqual(run(['ativar-livros', kit, 'outra@instancia', 'vazio']).status, 0)
  result = run([...build, '--base', kit])
  assert.equal(result.status, 0, result.stderr)
  const next = result.stdout.match(/Material local em (.+)/)[1]
  assert.match(run(['ativar-livros', next, 'instancia', 'vazio']).stderr, /outra base/)
  assert.match(run([...dashboard.slice(0,2), next, ...dashboard.slice(3)]).stderr, /outra base/)
  writeFileSync(join(kit, 'acervo/objects/extra'), 'alterado')
  assert.match(run(install).stderr, /Pacote alterado/)
  assert.match(run(dashboard).stderr, /Pacote alterado/)
  result = run(build, {STALE:'sim'})
  assert.match(result.stderr, /diverge da remota/)
  assert.equal(readFileSync(log, 'utf8'), 'validar\nteste rastro\n')
  git(library, 'remote', 'set-url', 'origin', 'git@github-amsterdan:outro/tucanuvem-library.git')
  assert.match(run(build).stderr, /Origem inesperada em tucanuvem-library/)
  git(library, 'remote', 'set-url', 'origin', 'git@github-amsterdan:amsterdan-dev/tucanuvem-library.git')
  git(site, 'remote', 'set-url', 'origin', 'git@github-amsterdan:amsterdan-dev/tucanuvem.git')
  assert.equal(run(build).status, 0)
  writeFileSync(join(site, 'novo'), 'pendente')
  assert.match(run(build).stderr, /alterações locais/)
})

import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import instalar from '../.railway/instalar.ts'
import railway from '../.railway/railway.ts'
import { disk, loadEdition } from '../src/library/volume.server.ts'
import { publish } from '../scripts/publish.mjs'

function work(t) {
  const dir = mkdtempSync(join(tmpdir(), 'tucanuvem-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

test('a Railway usa o leitor público, um único volume e a sonda do catálogo', async () => {
  const { resources } = await railway({})
  assert.deepEqual(resources.map(r => r.type), ['service', 'volume'])
  const [reader, volume] = resources
  assert.equal(reader.source.repo, 'amsterdan-dev/tucanuvem')
  assert.equal(reader.build.dockerfilePath, 'Dockerfile')
  assert.deepEqual(reader.build.watchPatterns, [
    '**', '!/docs/**', '!/tests/**', '!/*.md', '!/.agents/skills/*/SKILL.md',
  ])
  const dockerfile = readFileSync(reader.build.dockerfilePath, 'utf8')
  assert.doesNotMatch(dockerfile, /^\s*RUN\s+(?:--\S+\s+)*--network\b/im,
    'A Railway rejeita a opção --network nas instruções RUN')
  assert.equal(reader.deploy.healthcheckPath, '/health/ready')
  const initial = await instalar({})
  assert.equal(initial.resources[0].deploy.healthcheckPath, '/health/live')
  initial.resources[0].deploy.healthcheckPath = '/health/ready'
  assert.deepEqual(initial.resources, resources)
  assert.equal(reader.deploy.numReplicas, 1)
  assert.equal(reader.volumeAttachments.acervo.volume, volume.address)
  assert.equal(reader.volumeAttachments.acervo.mountPath, '/acervo')
  assert.deepEqual(Object.keys(reader.variables), ['RAILWAY_RUN_UID'])
})

test('o ensaio gera uma cópia verificável e repetível sem modificar a anterior', async t => {
  const root = work(t)
  const dir = join(root, 'csharp', 'livro')
  mkdirSync(join(dir, 'pt-br'), { recursive: true })
  writeFileSync(join(dir, 'book.json'), JSON.stringify({name:'Livro', edition:'1ª edição', publication:'2026', access:'public'}))
  writeFileSync(join(dir, 'pt-br/Sumário.md'), '# Livro\n\n[Início](01.md)')
  writeFileSync(join(dir, 'pt-br/01.md'), '# Início\n\nPrimeira página')
  const out = work(t)
  const first = await publish(root, out)
  const again = await publish(root, work(t), undefined, {dir:out, id:first.id})
  assert.equal(again.id, first.id)
  assert.equal(again.indexed, 0)
  assert.equal((await loadEdition(disk(out), first.id)).catalog.books.length, 1)
  await assert.rejects(publish(root, out), /EEXIST/)
})

test('os comandos recusam opções inválidas e o workflow público roda isolado', () => {
  for (const args of [['publicar'], ['publicar-site'], ['publicar-site','--simula'], ['validar','--livro','../outro'], ['publicar-livros','--forcar'], ['ativar-livros'], ['publicar-livros','--base']]) {
    assert.notEqual(spawnSync('bash', ['m', ...args]).status, 0)
  }
  const workflow = readFileSync('.github/workflows/validar-tucanuvem.yml', 'utf8')
  assert.match(workflow, /^  workflow_dispatch:/m)
  assert.match(workflow, /^  pull_request:\n    branches: \[main\]\n    paths:/m)
  assert.match(workflow, /^  contents: read$/m)
  assert.match(workflow, /persist-credentials: false/)
  assert.match(workflow, /timeout-minutes: 5/)
  assert.doesNotMatch(workflow, /^  (push|pull_request_target|schedule):|: write|secrets|ssh-key|tucanuvem-library|self-hosted/im)
  assert.deepEqual([...workflow.matchAll(/- run: (.+)$/gm)].map(m => m[1]), [
    'npm ci --ignore-scripts --no-audit --no-fund', 'npm run check:site',
  ])
})

test('a seleção dos laboratórios é interpretada como dados, inclusive as listas vazias', t => {
  const cwd = work(t)
  const runner = join(process.cwd(), 'scripts/projetos.sh')
  mkdirSync(join(cwd, '.github'))
  mkdirSync(join(cwd, 'books/csharp/rastro/project'), { recursive: true })
  writeFileSync(join(cwd, '.github/validar-livro.sh'), 'echo "executado $1"')
  const run = data => execFileSync('bash', [runner, '--selecao', data], {cwd, encoding:'utf8', stdio:'pipe'})
  const flags = 'shop=false\nmeetings=false\nlivros='
  assert.match(run(flags + '[]'), /concluídos · 0/)
  assert.match(run(flags + '["rastro"]'), /executado rastro/)
  assert.throws(() => run(flags + '["rastro","ausente"]'))
  assert.throws(() => run(flags + '["$(touch indevido)"]'))
  assert.throws(() => run(flags + '[]\ninvalido'))
  assert.equal(existsSync(join(cwd, 'indevido')), false)
})

test('os laboratórios de Arquitetura entram na seleção e exigem um identificador único', t => {
  const cwd = work(t)
  const runner = join(process.cwd(), 'scripts/projetos.sh')
  const run = (...args) => execFileSync('bash', [runner, ...args], { cwd, encoding: 'utf8', stdio: 'pipe' })
  mkdirSync(join(cwd, '.github'))
  writeFileSync(join(cwd, '.github/validar-livro.sh'), 'echo "executado $1"')
  mkdirSync(join(cwd, 'books/architecture/oficina/project'), { recursive: true })
  assert.match(run('oficina'), /executado oficina/)
  assert.match(run('--selecao', 'shop=false\nmeetings=false\nlivros=["oficina"]'), /executado oficina/)
  mkdirSync(join(cwd, 'books/csharp/exemplo/project'), { recursive: true })
  const all = run('todos')
  assert.match(all, /executado exemplo/)
  assert.match(all, /executado oficina/)
  mkdirSync(join(cwd, 'books/csharp/oficina/project'), { recursive: true })
  assert.throws(() => run('oficina'), /ambíguo/)
})

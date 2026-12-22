import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { confirmCatalog, credentials, currentRelease, simulateBooks } from '../scripts/entrega.mjs'
import { publish } from '../scripts/publish.mjs'
import { digest } from '../src/library/catalog.server.ts'

function work(t) {
  const dir = mkdtempSync(join(tmpdir(), 'tucanuvem-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

test('a publicação só aceita o arquivo de acesso do destino, sem opções extras', () => {
  const books = 'R2_ENDPOINT=https://' + 'a'.repeat(32) + '.r2.cloudflarestorage.com\nR2_BUCKET=margem-library\nR2_ACCESS_KEY_ID=id\nR2_SECRET_ACCESS_KEY=teste'
  assert.equal(credentials(books).R2_BUCKET, 'margem-library')
  for (const bad of ['', books + '\nNODE_OPTIONS=opcao', books + '\nR2_ENDPOINT=duplicado',
    books.replace('margem-library', 'outro'), books.replace('https://', 'http://')]) {
    assert.throws(() => credentials(bad))
  }
})

test('o publicador exige uma base confiável e detecta trocas antes de enviar objetos', async () => {
  const pointer = JSON.stringify({ id: 'c'.repeat(64) })
  const store = etag => async (key, options) => {
    assert.equal(key, 'current.json')
    assert.equal(options.headers['accept-encoding'], 'identity')
    return new Response(pointer, { headers: { etag } })
  }
  const first = await currentRelease(store('"um"'))
  assert.equal(first.source, '0'.repeat(40))
  await assert.rejects(currentRelease(store('W/"fraco"')), /ETag/)
  await assert.rejects(publish(store('"dois"'), '', undefined, first.tag), /mudou durante/)
  await assert.rejects(publish(async () => new Response(null, {status: 404}), '', undefined, first.tag), /mudou durante/)
  await assert.rejects(publish(async () => new Response(null, {status: 403}), ''), /consultar/)
  await assert.rejects(confirmCatalog(store('"um"'), 'd'.repeat(64)), /não está ativo/)
})

test('o ensaio verifica a busca e o catálogo ativo, inclusive na repetição sem alterações', async t => {
  const root = work(t)
  const dir = join(root, 'csharp', 'livro')
  mkdirSync(join(dir, 'pt-br'), { recursive: true })
  writeFileSync(join(dir, 'book.json'), JSON.stringify({name:'Livro', edition:'1ª edição', publication:'2026', access:'public'}))
  writeFileSync(join(dir, 'pt-br/Sumário.md'), '# Livro\n\n[Início](01.md)')
  writeFileSync(join(dir, 'pt-br/01.md'), '# Início\n\nPrimeira página')
  await simulateBooks(root)
  const bytes = Buffer.from(JSON.stringify({version:1, books:[{}], files:{}, passagesV1:'0'.repeat(64)}))
  const id = digest(bytes)
  const broken = async key => key === 'current.json'
    ? new Response(JSON.stringify({id}), {headers: {etag:'"um"'}})
    : new Response(bytes)
  await assert.rejects(confirmCatalog(broken, id), /divergente/)
})

test('os comandos recusam opções inválidas e o workflow público roda isolado', () => {
  for (const args of [['publicar'], ['publicar-site'], ['publicar-site','--simula'], ['validar','--livro','../outro'], ['publicar-livros','--forcar'], ['restaurar-livros','..'], ['restaurar-livros']]) {
    assert.notEqual(spawnSync('bash', ['m', ...args]).status, 0)
  }
  const workflow = readFileSync('.github/workflows/validar-margem.yml', 'utf8')
  assert.match(workflow, /^  workflow_dispatch:/m)
  assert.match(workflow, /^  pull_request:\n    branches: \[main\]\n    paths:/m)
  assert.match(workflow, /^  contents: read$/m)
  assert.match(workflow, /persist-credentials: false/)
  assert.match(workflow, /timeout-minutes: 5/)
  assert.doesNotMatch(workflow, /^  (push|pull_request_target|schedule):|: write|secrets|ssh-key|tucanuvem-library|R2_|self-hosted/im)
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

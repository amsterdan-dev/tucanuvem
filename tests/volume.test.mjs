import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { mkdir, mkdtemp, readFile, rm, symlink, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { currentRelease, exportEdition, restore } from '../scripts/entrega.mjs'
import { backup, emptyTag, readBackup } from '../scripts/publish.mjs'
import { activate } from '../scripts/volume.mjs'
import { digest } from '../src/library/catalog.server.ts'
import { bucket } from '../src/library/r2.server.ts'
import { activeId, disk, loadEdition } from '../src/library/volume.server.ts'

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'tucanuvem-volume-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const root = join(dir, 'books')
  const volume = join(dir, 'volume')
  await mkdir(volume)
  const book = async (name, access = 'public') => {
    const base = join(root, 'csharp', name)
    await mkdir(join(base, 'pt-br'), {recursive:true})
    await writeFile(join(base, 'book.json'), JSON.stringify({name, access, edition:'1ª edição', publication:'2026'}))
    await writeFile(join(base, 'pt-br/Sumário.md'), '# ' + name + '\n\n[Teste](01.md)')
    await writeFile(join(base, 'pt-br/01.md'), '# Teste\n\n' + name)
  }
  await book('um')
  await book('dois')
  await book('tres', 'draft')
  const data = new Map()
  const store = async (key, options = {}) => {
    const old = data.get(key)
    const etag = old && '"' + digest(old) + '"'
    if (options.method === 'PUT') {
      if (key !== 'current.json') assert.equal(options.headers['if-none-match'], '*')
      if (old ? options.headers['if-match'] !== etag : options.headers['if-none-match'] !== '*') {
        return new Response(null, {status: 412})
      }
      data.set(key, Buffer.from(options.body))
      return new Response(null)
    }
    return old ? new Response(old, {headers:{etag}}) : new Response(null, {status:404})
  }
  return { dir, volume, root, book, data, store }
}

test('backup assinado usa somente backups/v1 e recupera com GET sem tocar a raiz do bucket', async t => {
  const { root, dir, store } = await fixture(t)
  const requests = []
  const server = createServer(async (req, res) => {
    requests.push([req.method, req.url, Boolean(req.headers.authorization?.startsWith('AWS4-HMAC-SHA256 '))])
    const body = []
    for await (const chunk of req) body.push(chunk)
    const result = await store(req.url.slice('/teste/backups/v1/'.length), {
      headers: req.headers, method:req.method, body:Buffer.concat(body),
    })
    res.writeHead(result.status, Object.fromEntries(result.headers)).end(Buffer.from(await result.arrayBuffer()))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const client = bucket({
    R2_ENDPOINT: 'http://127.0.0.1:' + server.address().port,
    R2_BUCKET: 'teste', R2_ACCESS_KEY_ID: 'id', R2_SECRET_ACCESS_KEY: 'teste',
  })
  await assert.rejects(currentRelease(client), /ETag/)
  const { tag } = await currentRelease(client, true)
  assert.equal(tag, emptyTag)
  const first = await backup(client, root, undefined, tag)
  await assert.rejects(backup(client, root, undefined, tag), /mudou/)
  const after = requests.length
  await restore(client, first.id, root, join(dir, 'restaurado'))
  assert.ok(requests.length > after)
  assert.ok(requests.slice(after).every(([method]) => method === 'GET'))
  assert.ok(requests.every(([, path, signed]) => signed && path.startsWith('/teste/backups/v1/')))
  await assert.rejects(client('../current.json'), /inválida/)
})

test('falha ao reler um objeto reaproveitado preserva o apontador e permite retomar o backup', async t => {
  const { root, book, data, store } = await fixture(t)
  const first = await backup(store, root)
  const edition = await readBackup(store, first.id)
  const key = 'objects/' + edition.catalog.files['csharp/um/pt-br/01.md']
  const saved = data.get(key)
  await book('dois', 'draft')
  data.set(key, Buffer.from('bytes errados'))
  await assert.rejects(backup(store, root), /divergente/)
  assert.equal((await currentRelease(store)).id, first.id)
  data.set(key, saved)
  const next = await backup(store, root)
  assert.notEqual(next.id, first.id)
  assert.equal((await readBackup(store, first.id)).catalog.books.length, 2)
  assert.equal((await readBackup(store, next.id)).catalog.books.length, 1)
  await assert.rejects(restore(store, first.id, root, 'invalido'), /autorização atual/)
})

test('ativação e reversão por versão esperada, sem reaproveitar bytes corrompidos nem links', async t => {
  const { dir, root, volume, store } = await fixture(t)
  const prepare = async () => {
    const { id } = await backup(store, root)
    const copy = join(dir, id)
    const edition = await readBackup(store, id)
    await exportEdition(copy, id, edition)
    return { id, copy, edition }
  }
  const first = await prepare()
  await activate(volume, first.copy, first.id, 'vazio')
  assert.equal((await activate(volume, first.copy, first.id, first.id)).gravados, 0)
  await writeFile(join(root, 'csharp/um/pt-br/01.md'), '# Novo texto')
  const next = await prepare()
  const install = expected => activate(volume, next.copy, next.id, expected)
  await assert.rejects(install('vazio'), /mudou/)
  await assert.rejects(install('../'), /inválido/)
  const path = join(next.copy, 'objects', next.edition.search)
  const saved = await readFile(path)
  await unlink(path)
  await assert.rejects(install(first.id), /ENOENT/)
  await symlink(join(first.copy, 'objects', first.edition.search), path)
  await assert.rejects(install(first.id), /ELOOP/)
  await unlink(path)
  await writeFile(path, 'incompleto')
  await assert.rejects(install(first.id), /divergente/)
  assert.equal(await activeId(volume), first.id)
  await writeFile(path, saved)
  await mkdir(join(volume, '.ativando'))
  await assert.rejects(install(first.id), /EEXIST/)
  await rm(join(volume, '.ativando'), {recursive:true})
  assert.equal((await install(first.id)).ativa, next.id)
  await writeFile(join(volume, 'objects', first.edition.search), 'falha posterior')
  await assert.rejects(loadEdition(disk(volume), first.id), /divergente/)
  const recovery = join(dir, 'recuperacao')
  await restore(store, first.id, root, recovery)
  assert.equal((await activate(volume, recovery, first.id, next.id)).gravados, 1)
  assert.equal(await activeId(volume), first.id)
  assert.deepEqual((await loadEdition(disk(volume), first.id)).objects, first.edition.objects)
})

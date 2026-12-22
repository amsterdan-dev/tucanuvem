import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { activate } from '../scripts/volume.mjs'
import { exportEdition } from '../scripts/entrega.mjs'
import { readBackup, publish } from '../scripts/publish.mjs'
import { buildCatalog, digest } from '../src/library/catalog.server.ts'
import { get, start, search } from './support/server.mjs'

test('ordena livros pelo título exibido e preserva a sequência de capítulos de cada sumário', async t => {
  const root = await mkdtemp(join(tmpdir(), 'margem-catalog-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (const [folder, title] of [['go/a', 'Volume 10'], ['go/b', 'Álgebra'], ['csharp/c', 'Volume 2']]) {
    const dir = join(root, folder)
    await mkdir(join(dir, 'pt-br'), { recursive: true })
    await writeFile(join(dir, 'book.json'), JSON.stringify({ name: title, edition: '1ª edição', publication: '2026', access: 'public' }))
    await writeFile(join(dir, 'pt-br/Sumário.md'), `# ${title}\n\n[Começo](02.md)\n[Final](01.md)`)
    await writeFile(join(dir, 'pt-br/01.md'), '# Final')
    await writeFile(join(dir, 'pt-br/02.md'), '# Começo')
  }
  const { books } = await buildCatalog(root)
  assert.deepEqual(books.map(book => book.summary.title), ['Álgebra', 'Volume 2', 'Volume 10'])
  for (const book of books) {
    assert.deepEqual(book.editions['pt-br'].chapters.map(chapter => chapter.title), ['Sumário', 'Começo', 'Final'])
  }
})

test('publica só alterações e troca a edição no mesmo servidor após a validação', { timeout: 40_000 }, async t => {
  const root = await mkdtemp(join(tmpdir(), 'margem-test-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const dir = join(root, 'csharp', 'teste')
  const chapter = join(dir, 'pt-br/01.md')
  await mkdir(join(dir, 'pt-br'), { recursive: true })
  await mkdir(join(dir, 'project'))
  await writeFile(join(dir, 'project/privado.md'), 'projeto fora do bucket')
  await writeFile(join(dir, 'book.json'), JSON.stringify({ name: 'Teste', edition: '1ª edição', publication: '2026', access: 'public' }))
  await writeFile(join(dir, 'pt-br/Sumário.md'), '# Teste\n\n[Uma página](01.md)')
  await writeFile(chapter, '# Capítulo\n\nPrimeira versão')
  const objects = new Map()
  const store = async (key, options = {}) => {
    const old = objects.get(key)
    if (options.method === 'PUT') {
      if (key === 'current.json') {
        assert.equal(options.headers['cache-control'], 'no-store, no-transform')
        assert.equal(options.headers['content-type'], 'application/octet-stream')
        if (old) assert.equal(options.headers['if-match'], `"${digest(old)}"`)
        else assert.equal(options.headers['if-none-match'], '*')
      }
      objects.set(key, Buffer.from(options.body))
      return new Response(null)
    }
    if (key === 'current.json' && old && options.headers?.['accept-encoding'] !== 'identity') {
      return new Response(old, { headers: { etag: `W/"${digest(old)}"` } })
    }
    return old ? new Response(old, { headers: { etag: `"${digest(old)}"` } }) : new Response(null, { status: 404 })
  }
  const original = await publish(store, root)
  assert.equal(original.uploaded, 3) // sumário, capítulo e índice de busca
  assert.equal((await publish(store, root)).changed, false)

  const rootVolume = join(root, 'volume')
  await mkdir(rootVolume)
  const install = async (id, expected) => {
    const dir = join(root, id)
    await exportEdition(dir, id, await readBackup(store, id))
    return activate(rootVolume, dir, id, expected)
  }
  const base = await start(t, {
    TUCANUVEM_STORAGE: 'volume', TUCANUVEM_VOLUME: rootVolume, BIBLIOTECA_DIR: join(root, 'ausente'),
  })
  const route = '/livros/teste-1-edicao-2026/pt-br/01'
  // Um apontador restaurado por engano não deve reabrir o catálogo antigo.
  const legacy = JSON.parse(objects.get('catalogs/' + original.id))
  delete legacy.books[0].access
  const raw = Buffer.from(JSON.stringify(legacy))
  objects.set('catalogs/' + digest(raw), raw)
  await assert.rejects(readBackup(store, digest(raw)), /autorização/)
  await mkdir(join(rootVolume, 'catalogs'))
  await writeFile(join(rootVolume, 'catalogs', digest(raw)), raw)
  await writeFile(join(rootVolume, 'active'), digest(raw) + '\n')
  const refused = await get(base, route)
  assert(refused.status >= 400)
  assert.doesNotMatch(await refused.text(), /Primeira versão/)
  await install(original.id, digest(raw))
  const page = async () => (await get(base, route)).text()
  assert.match(await page(), /Primeira versão/)
  const searchKey = 'objects/' + JSON.parse(objects.get('catalogs/' + original.id)).passagesV1
  const savedIndex = objects.get(searchKey)
  objects.set(searchKey, Buffer.from('divergente'))
  await assert.rejects(readBackup(store, original.id), /divergente/)
  assert.match(await search(base, 'versao'), /Primeira versão/)
  objects.set(searchKey, savedIndex)
  assert.match(await search(base, 'versao'), /Primeira versão/)
  assert.doesNotMatch(await search(base, 'projeto'), /fora do bucket/)

  await writeFile(chapter, '# Capítulo\n\nSegunda versão')
  const weak = async (key, options = {}) => {
    assert.equal(key, 'current.json')
    assert.equal(options.method, undefined)
    return new Response(objects.get(key), { headers: { etag: 'W/"fraco"' } })
  }
  await assert.rejects(publish(weak, root), /ETag forte/)
  const failed = async (key, options) => {
    if (key.startsWith('objects/')) throw new Error('Falha simulada')
    return store(key, options)
  }
  await assert.rejects(publish(failed, root), /Falha simulada/)
  assert.equal(JSON.parse(objects.get('current.json')).id, original.id)
  const release = await publish(store, root)
  assert.equal(release.uploaded, 2) // capítulo e novo índice
  assert.equal(JSON.parse(objects.get('current.json')).previous, original.id)
  assert.match(await page(), /Primeira versão/)
  const changed = await install(release.id, original.id)
  assert.equal(changed.gravados, 3) // capítulo, índice e catálogo
  assert.match(await page(), /Segunda versão/)
  const updated = await search(base, 'versao')
  assert.match(updated, /Segunda versão/)
  assert.doesNotMatch(updated, /Primeira versão/)

  // A retirada deve atingir inclusive o índice já em memória, sem reinício nem TTL.
  const replacement = join(root, 'csharp', 'outro')
  await mkdir(join(replacement, 'pt-br'), { recursive: true })
  await writeFile(join(replacement, 'book.json'), JSON.stringify({ name: 'Outro', edition: '1ª edição', publication: '2026', access: 'public' }))
  await writeFile(join(replacement, 'pt-br/Sumário.md'), '# Outro')
  await writeFile(join(replacement, 'pt-br/01.md'), '# Uma página nova')
  await writeFile(join(dir, 'book.json'), JSON.stringify({ access: 'draft' }))
  const withdrawn = await publish(store, root)
  await install(withdrawn.id, release.id)
  assert.equal((await get(base, route)).status, 404)
  assert.doesNotMatch(await search(base, 'versao'), /Segunda versão/)
})

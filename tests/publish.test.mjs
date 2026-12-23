import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { activate } from '../scripts/volume.mjs'
import { disk, loadEdition } from '../src/library/volume.server.ts'
import { publish } from '../scripts/publish.mjs'
import { buildCatalog, digest } from '../src/library/catalog.server.ts'
import { get, start, search } from './support/server.mjs'

test('ordena livros pelo título exibido e preserva a sequência de capítulos de cada sumário', async t => {
  const root = await mkdtemp(join(tmpdir(), 'tucanuvem-catalog-'))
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
  const root = await mkdtemp(join(tmpdir(), 'tucanuvem-test-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const dir = join(root, 'csharp', 'teste')
  const chapter = join(dir, 'pt-br/01.md')
  await mkdir(join(dir, 'pt-br'), { recursive: true })
  await mkdir(join(dir, 'project'))
  await writeFile(join(dir, 'project/privado.md'), 'projeto fora do volume')
  await writeFile(join(dir, 'book.json'), JSON.stringify({ name: 'Teste', edition: '1ª edição', publication: '2026', access: 'public' }))
  await writeFile(join(dir, 'pt-br/Sumário.md'), '# Teste\n\n[Uma página](01.md)')
  await writeFile(chapter, '# Capítulo\n\nPrimeira versão')
  const packageDir = () => mkdtemp(join(root, 'copia-'))
  const copy = await packageDir()
  const original = await publish(root, copy)
  assert.equal(original.objetos, 3)
  const rootVolume = join(root, 'volume')
  await mkdir(rootVolume)
  const base = await start(t, {
    TUCANUVEM_STORAGE: 'volume', TUCANUVEM_VOLUME: rootVolume, BIBLIOTECA_DIR: join(root, 'ausente'),
  })
  const route = '/livros/teste-1-edicao-2026/pt-br/01'
  // Um apontador restaurado por engano não deve reabrir o catálogo antigo.
  const legacy = JSON.parse(await readFile(join(copy, 'catalogs', original.id)))
  delete legacy.books[0].access
  const raw = Buffer.from(JSON.stringify(legacy))
  await writeFile(join(copy, 'catalogs', digest(raw)), raw)
  await assert.rejects(loadEdition(disk(copy), digest(raw)), /autorização/)
  await mkdir(join(rootVolume, 'catalogs'))
  await writeFile(join(rootVolume, 'catalogs', digest(raw)), raw)
  await writeFile(join(rootVolume, 'active'), digest(raw) + '\n')
  const refused = await get(base, route)
  assert(refused.status >= 400)
  assert.doesNotMatch(await refused.text(), /Primeira versão/)
  await activate(rootVolume, copy, original.id, digest(raw))
  const page = async () => (await get(base, route)).text()
  assert.match(await page(), /Primeira versão/)
  const searchKey = join(copy, 'objects', legacy.passagesV1)
  const savedIndex = await readFile(searchKey)
  await writeFile(searchKey, 'divergente')
  await assert.rejects(loadEdition(disk(copy), original.id), /divergente/)
  assert.match(await search(base, 'versao'), /Primeira versão/)
  await writeFile(searchKey, savedIndex)
  assert.doesNotMatch(await search(base, 'projeto'), /fora do volume/)

  await writeFile(chapter, '# Capítulo\n\nSegunda versão')
  const updatedCopy = await packageDir()
  const release = await publish(root, updatedCopy, undefined, {dir:copy, id:original.id})
  assert.equal(release.indexed, 1)
  assert.match(await page(), /Primeira versão/)
  const changed = await activate(rootVolume, updatedCopy, release.id, original.id)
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
  const lastCopy = await packageDir()
  const withdrawn = await publish(root, lastCopy)
  await activate(rootVolume, lastCopy, withdrawn.id, release.id)
  assert.equal((await get(base, route)).status, 404)
  assert.doesNotMatch(await search(base, 'versao'), /Segunda versão/)
})

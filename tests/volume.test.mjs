import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, symlink, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { gzipSync } from 'node:zlib'
import { publish } from '../scripts/publish.mjs'
import { activate } from '../scripts/volume.mjs'
import { digest } from '../src/library/catalog.server.ts'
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
  return { dir, volume, root, book }
}

test('a carga paralela só libera uma edição com índice e arquivos válidos', async t => {
  const { root, dir } = await fixture(t)
  const copy = join(dir, 'pacote')
  const { id } = await publish(root, copy)
  const read = disk(copy)
  const catalog = JSON.parse(await read('catalogs', id))
  const reads = new Set()
  const edition = await loadEdition(async (prefix, key) => {
    assert.ok(!reads.has(key))
    reads.add(key)
    return read(prefix, key)
  }, id)
  assert.deepEqual(reads, new Set([id, catalog.passagesV1, ...Object.values(catalog.files)]))
  assert.equal(edition.objects.size, reads.size - 1)
  // Mesmo com hashes corretos, um índice vazio não pode liberar os capítulos.
  const index = gzipSync('{}')
  const manifest = Buffer.from(JSON.stringify({...catalog, passagesV1:digest(index)}))
  await assert.rejects(loadEdition(async (prefix, key) => {
    if (prefix === 'catalogs') return manifest
    return key === digest(index) ? index : read(prefix, key)
  }, digest(manifest)), /Índice incompatível/)
})

test('um pacote corrompido não serve de base e a recuperação respeita a autorização atual', async t => {
  const { root, book, dir } = await fixture(t)
  const first = join(dir, 'primeira')
  const { id } = await publish(root, first)
  const edition = await loadEdition(disk(first), id)
  assert.equal(edition.catalog.books.length, 2)
  const key = join(first, 'objects', edition.catalog.files['csharp/um/pt-br/01.md'])
  const saved = await readFile(key)
  await book('dois', 'draft')
  await writeFile(key, 'bytes errados')
  const out = join(dir, 'saida')
  const rebuild = () => publish(root, out, undefined, {dir:first, id})
  await assert.rejects(rebuild(), /divergente/)
  await assert.rejects(readFile(join(out, 'VERSAO')), /ENOENT/)
  await writeFile(key, saved)
  const next = await rebuild()
  assert.notEqual(next.id, id)
  assert.equal((await loadEdition(disk(out), next.id)).catalog.books.length, 1)
})

test('ativação e reversão por versão esperada, sem reaproveitar bytes corrompidos nem links', async t => {
  const { dir, root, volume } = await fixture(t)
  const prepare = async () => {
    const copy = await mkdtemp(join(dir, 'copia-'))
    const { id } = await publish(root, copy)
    const edition = await loadEdition(disk(copy), id)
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
  const recovery = first.copy
  assert.equal((await activate(volume, recovery, first.id, next.id)).gravados, 1)
  assert.equal(await activeId(volume), first.id)
  assert.deepEqual((await loadEdition(disk(volume), first.id)).objects, first.edition.objects)
})

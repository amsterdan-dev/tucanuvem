import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { gunzipSync } from 'node:zlib'
import { publish } from '../scripts/publish.mjs'
import { disk, loadEdition } from '../src/library/volume.server.ts'

async function setup(t) {
  const cwd = await mkdtemp(join(tmpdir(), 'tucanuvem-incremental-'))
  t.after(() => rm(cwd, {recursive: true, force: true}))
  const root = join(cwd, 'books')
  const git = (...args) => execFileSync('git', args, {cwd, encoding: 'utf8'}).trim()
  git('init', '-q')
  function commit() {
    git('add', 'books')
    git('-c', 'user.name=Tucanuvem', '-c', 'user.email=teste@example.invalid', '-c', 'commit.gpgSign=false',
      'commit', '-qm', 'Edição')
    return git('rev-parse', 'HEAD')
  }
  async function write(file, text) {
    const path = join(root, 'csharp', file)
    await mkdir(dirname(path), {recursive: true})
    await writeFile(path, text)
  }
  const meta = (name, access = 'public') => write(name+'/book.json',
    JSON.stringify({name, access, edition: '1ª edição', publication: '2026'}))
  async function add(name) {
    await meta(name)
    await write(name+'/pt-br/Sumário.md', '# ' + name + '\n\n[Início](01.md)')
    await write(name+'/pt-br/01.md', '# Início\n\nExemplo de ' + name)
    await write(name+'/pt-br/imagens/capa.webp', 'Capa de ' + name)
  }
  let base
  let current
  const generate = async (revision, previous) => {
    const dir = await mkdtemp(join(cwd, 'edicao-'))
    const result = await publish(root, dir, revision, previous)
    const edition = await loadEdition(disk(dir), result.id)
    return { dir, result, edition }
  }
  async function release() {
    const sourceV1 = commit()
    const {dir, result, edition} = await generate(sourceV1, base)
    // A geração do zero precisa produzir exatamente os mesmos bytes.
    const fresh = await generate()
    assert.equal(result.id, fresh.result.id)
    assert.deepEqual(edition.objects, fresh.edition.objects)
    current = edition
    base = {dir, id:result.id, sourceV1}
    return result
  }
  return {root, commit, add, meta, write, release, generate, base: () => base,
    catalog: () => current.catalog,
    index: () => gunzipSync(current.objects.get(current.search)).toString()}
}

test('reaproveita livros e trechos e preserva o índice em trocas de capa', async t => {
  const lib = await setup(t)
  await lib.add('Radar')
  const first = await lib.release()
  assert.equal(first.indexed, 2)
  const {result} = await lib.generate(lib.base().sourceV1, lib.base())
  assert.equal(result.id, first.id)
  assert.equal(result.indexed, 0)
  assert.equal(result.reusedBooks, 1)
  await lib.add('Escala')
  const second = await lib.release()
  assert.equal(second.indexed, 2)
  assert.equal(second.reusedBooks, 1)
  assert.equal(second.objetos, 7)
  await lib.write('Radar/pt-br/01.md', '# Início\n\nUma correção')
  const correction = await lib.release()
  assert.equal(correction.indexed, 1)
  assert.match(lib.index(), /Uma correção/)
  assert.doesNotMatch(lib.index(), /Exemplo de Radar/)
  const before = lib.catalog().passagesV1
  await lib.write('Escala/pt-br/imagens/capa.webp', 'Capa alterada')
  const cover = await lib.release()
  assert.equal(cover.indexed, 0)
  assert.equal(lib.catalog().passagesV1, before)
})

test('retira rascunhos, exclusões e caminhos antigos do catálogo e do índice', async t => {
  const lib = await setup(t)
  for (const name of ['Radar', 'Escala', 'Sonda']) await lib.add(name)
  await lib.release()
  await lib.meta('Radar', 'draft')
  await rm(join(lib.root, 'csharp/Escala'), {recursive:true})
  const reduced = await lib.release()
  assert.equal(reduced.indexed, 0)
  assert.equal(reduced.reusedBooks, 1)
  assert.doesNotMatch(lib.index() + JSON.stringify(lib.catalog()), /Radar|Escala/)
  assert.match(lib.index(), /Sonda/)
  await rename(join(lib.root, 'csharp/Sonda'), join(lib.root, 'csharp/nova-pasta'))
  const moved = await lib.release()
  assert.equal(moved.indexed, 2)
  assert.doesNotMatch(lib.index(), /csharp\/Sonda/)
  assert.match(lib.index(), /nova-pasta/)
})

test('compara com a última publicação bem-sucedida e recusa reaproveitar índice adulterado', async t => {
  const lib = await setup(t)
  await lib.add('Sonda')
  const first = await lib.release()
  await lib.add('Escala')
  const pending = lib.commit()
  const base = lib.base()
  const key = join(base.dir, 'objects', lib.catalog().passagesV1)
  const bytes = await disk(base.dir)('objects', lib.catalog().passagesV1)
  await writeFile(key, 'divergente')
  await assert.rejects(lib.generate(pending, base), /divergente/)
  assert.equal(lib.base().id, first.id)
  await writeFile(key, bytes)
  await lib.add('Radar')
  const result = await lib.release()
  assert.equal(result.reusedBooks, 1)
  assert.equal(result.indexed, 4)
  assert.match(lib.index(), /Escala/)
  assert.match(lib.index(), /Radar/)
})

test('sem base Git confiável, confere o disco e reaproveita só os trechos com hash igual', async t => {
  const lib = await setup(t)
  await lib.add('Radar')
  await lib.release()
  const base = lib.base()
  const missing = await lib.generate(base.sourceV1, {...base, sourceV1:'a'.repeat(40)})
  assert.equal(missing.result.reusedBooks, 0)
  assert.equal(missing.result.id, base.id)
  await lib.write('Radar/pt-br/02.md', '# Uma página\n\nTexto fora do commit')
  const {result, edition} = await lib.generate(base.sourceV1, base)
  assert.equal(result.reusedBooks, 0)
  assert.equal(result.indexed, 1)
  assert.match(gunzipSync(edition.objects.get(edition.search)).toString(), /Texto fora do commit/)
})

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { gunzipSync } from 'node:zlib'
import { publish } from '../scripts/publish.mjs'
import { digest } from '../src/library/catalog.server.ts'

async function setup(t) {
  const cwd = await mkdtemp(join(tmpdir(), 'margem-incremental-'))
  t.after(() => rm(cwd, {recursive: true, force: true}))
  const root = join(cwd, 'books')
  const git = (...args) => execFileSync('git', args, {cwd, encoding: 'utf8'}).trim()
  git('init', '-q')
  function commit() {
    git('add', 'books')
    git('-c', 'user.name=Margem', '-c', 'user.email=teste@example.invalid', '-c', 'commit.gpgSign=false',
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
  const objects = new Map()
  const reads = []
  const storage = (objects, reads) => async (key, options) => {
    const old = objects.get(key)
    if (options?.method === 'PUT') {
      if (key === 'current.json' && old) assert.equal(options.headers['if-match'], '"' + digest(old) + '"')
      objects.set(key, Buffer.from(options.body))
      return new Response(null)
    }
    reads.push(key)
    return old ? new Response(old, {headers: {etag: '"' + digest(old) + '"'}}) : new Response(null, {status:404})
  }
  const store = storage(objects, reads)
  const pointer = () => JSON.parse(objects.get('current.json'))
  const catalog = () => JSON.parse(objects.get('catalogs/' + pointer().id))
  const index = () => gunzipSync(objects.get('objects/' + catalog().passagesV1)).toString()
  async function release() {
    const result = await publish(store, root, commit())
    // A fresh, non-Git publication must produce byte-identical catalogs and indexes.
    const clean = new Map()
    const fresh = await publish(storage(clean, []), root)
    assert.equal(result.id, fresh.id)
    assert.deepEqual(objects.get('objects/' + catalog().passagesV1), clean.get('objects/' + catalog().passagesV1))
    return result
  }
  return {root, commit, add, meta, write, release, store, reads, objects, pointer, catalog, index}
}

test('reaproveita livros, indexa só novos textos e dispensa o índice em trocas de capa', async t => {
  const lib = await setup(t)
  await lib.add('Radar')
  const first = await lib.release()
  assert.equal(first.indexed, 2)
  const head = lib.pointer().sourceV1
  assert.match(head, /^[a-f0-9]{40}$/)
  lib.reads.length = 0
  const same = await publish(lib.store, lib.root, head)
  assert.deepEqual(same, {id:first.id, uploaded:0, changed:false, indexed:0, reusedBooks:1})
  assert.deepEqual(lib.reads, ['current.json', 'catalogs/' + first.id])

  await lib.add('Escala')
  const second = await lib.release()
  assert.equal(second.indexed, 2)
  assert.equal(second.reusedBooks, 1)
  assert.equal(second.uploaded, 4)
  await lib.write('Radar/pt-br/01.md', '# Início\n\nUma correção')
  const correction = await lib.release()
  assert.equal(correction.indexed, 1)
  assert.equal(correction.uploaded, 2)
  assert.match(lib.index(), /Uma correção/)
  assert.doesNotMatch(lib.index(), /Exemplo de Radar/)
  lib.reads.length = 0
  await lib.write('Escala/pt-br/imagens/capa.webp', 'Capa alterada')
  const cover = await lib.release()
  assert.equal(cover.indexed, 0)
  assert.equal(cover.uploaded, 1)
  assert.equal(lib.reads.some(key => key.startsWith('objects/')), false)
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
  const key = 'objects/' + lib.catalog().passagesV1
  const broken = (path, options) => path === key ? new Response('divergente') : lib.store(path, options)
  await assert.rejects(publish(broken, lib.root, pending), /divergente/)
  assert.equal(lib.pointer().id, first.id)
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
  const head = lib.pointer().sourceV1
  lib.objects.set('current.json', Buffer.from(JSON.stringify({...lib.pointer(), sourceV1:'a'.repeat(40)})))
  const missing = await publish(lib.store, lib.root, head)
  assert.equal(missing.reusedBooks, 0)
  assert.equal(missing.changed, false)
  lib.objects.set('current.json', Buffer.from(JSON.stringify({...lib.pointer(), sourceV1:head})))
  await lib.write('Radar/pt-br/02.md', '# Uma página\n\nTexto fora do commit')
  const dirty = await publish(lib.store, lib.root, head)
  assert.equal(dirty.reusedBooks, 0)
  assert.equal(dirty.indexed, 1)
  assert.match(lib.index(), /Texto fora do commit/)
  assert.equal(lib.pointer().sourceV1, undefined)
})

test('após a troca de histórico, a primeira alteração cria uma nova base incremental', async t => {
  const lib = await setup(t)
  await lib.add('Rastro')
  await lib.release()
  lib.objects.set('current.json', Buffer.from(JSON.stringify({...lib.pointer(), sourceV1:'a'.repeat(40)})))
  await lib.add('Doca')
  const head = lib.commit()
  const fresh = await publish(lib.store, lib.root, head)
  assert.equal(fresh.reusedBooks, 0)
  assert.equal(fresh.changed, true)
  assert.equal(lib.pointer().sourceV1, head)
  assert.equal((await publish(lib.store, lib.root, head)).reusedBooks, 2)
})

test('migra o catálogo sem referência Git e sem índice, depois reutiliza as duas informações', async t => {
  const lib = await setup(t)
  await lib.add('Sonda')
  const first = await lib.release()
  const {sourceV1} = lib.pointer()
  const legacy = lib.catalog()
  delete legacy.passagesV1
  const data = Buffer.from(JSON.stringify(legacy))
  lib.objects.set('catalogs/' + digest(data), data)
  lib.objects.set('current.json', Buffer.from(JSON.stringify({id:digest(data)})))
  const migrated = await publish(lib.store, lib.root, sourceV1)
  assert.equal(migrated.id, first.id)
  assert.equal(migrated.uploaded, 1)
  assert.equal(migrated.indexed, 2)
  assert.equal(migrated.reusedBooks, 0)
  assert.equal(lib.pointer().sourceV1, sourceV1)
  await lib.add('Radar')
  const next = await lib.release()
  assert.equal(next.reusedBooks, 1)
  assert.equal(next.indexed, 2)
})

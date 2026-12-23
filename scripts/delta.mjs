import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync, gunzipSync } from 'node:zlib'
import { collections, languages } from '../src/library/model.ts'
import { activeId, contentId, disk, loadEdition } from '../src/library/volume.server.ts'
import { install, receipt } from './volume.mjs'

const directories = Object.values(collections).map(value => value.directory)
const order = new Intl.Collator('pt-BR', {numeric:true})
const folder = path => path.split('/', 2).join('/')
const key = book => folder(Object.values(book.editions)[0].folder)
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const pages = books => books.flatMap(book => Object.values(book.editions)
  .flatMap(edition => edition.chapters.map(page => page.file)))

export function bookPath(path) {
  if (!/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*$/.test(path) || !directories.includes(path.split('/')[0])) {
    throw new Error('Pasta de livro inválida')
  }
  return path
}

export async function status(root, reader) {
  const active = await activeId(root)
  const manifest = await disk(root)('catalogs', active)
  if (hash(manifest) !== active) throw new Error('Catálogo divergente')
  const saved = await readFile(join(root, '.origem'), 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error
    return 'null'
  })
  const last = JSON.parse(saved)
  const source = last?.active === active ? last.source : null
  const {files, books} = JSON.parse(manifest)
  return {active, source, reader, hashes: [...new Set(Object.values(files))],
    chapters: [...new Set(pages(books).map(file => files[file]))]}
}

// O cliente manda fichas só das pastas substituídas. O operador recompõe a
// ordem do indexador local, inclusive depois de retirar ou mover uma edição.
function merge(old, {replace, books, files}) {
  const touched = new Set(replace.map(bookPath))
  const parts = new Map()
  for (const book of old.books) if (!touched.has(key(book))) parts.set(key(book), {book, files:{}})
  for (const [path, sha] of Object.entries(old.files)) {
    const part = parts.get(folder(path))
    if (part) part.files[path] = sha
  }
  for (const book of books) {
    const base = key(book)
    if (!touched.has(base) || parts.has(base) || book.access !== 'public' ||
        collections[book.summary.collection]?.directory !== base.split('/')[0]) throw new Error('Ficha incompatível')
    for (const [lang, edition] of Object.entries(book.editions)) {
      if (!Object.hasOwn(languages, lang) || edition.folder !== base + '/' + lang ||
          edition.chapters.some(p => !p.file.startsWith(edition.folder + '/') || !p.file.endsWith('.md'))) {
        throw new Error('Edição incompatível')
      }
    }
    parts.set(base, {book, files:{}})
  }
  for (const [path, sha] of Object.entries(files)) {
    const base = folder(path)
    if (!touched.has(base) || !parts.has(base) || !/^[^/]+\/[^/]+\/(pt-br|en)\/([^/]+\.md|(imagens|arquivos)\/[a-zA-Z0-9._-]+)$/.test(path)) {
      throw new Error('Arquivo fora da seleção')
    }
    parts.get(base).files[path] = contentId(sha)
  }
  const sorted = [...parts].sort(([a], [b]) =>
    directories.indexOf(a.split('/')[0]) - directories.indexOf(b.split('/')[0]) ||
    order.compare(a.split('/')[1], b.split('/')[1]))
  const result = sorted.map(([, part]) => part.book).sort((a,b) => order.compare(a.summary.title,b.summary.title))
  if (!result.length || new Set(result.map(b => b.summary.id)).size !== result.length) throw new Error('Catálogo vazio ou duplicado')
  return { version:1, books:result, files:Object.assign({}, ...sorted.map(([, part]) => part.files)) }
}

export async function applyDelta(root, reader, source, delta, check) {
  const {active, previous, objects, passages} = delta
  const guard = async () => {
    const live = await status(root, reader)
    if (reader !== delta.reader || active !== live.active || live.source !== previous) throw new Error('A base mudou')
  }
  await guard()
  const prior = await loadEdition(disk(root), active)
  const catalog = merge(prior.catalog, delta)
  const available = new Set(Object.values(prior.catalog.files))
  const added = new Map()
  for (const sha of new Set(Object.values(catalog.files))) {
    if (available.has(sha)) continue
    const bytes = Buffer.from(objects[sha], 'base64')
    if (hash(bytes) !== sha) throw new Error('Objeto divergente')
    added.set(sha, bytes)
  }
  if (added.size !== Object.keys(objects).length) throw new Error('Objetos excedentes')
  const old = JSON.parse(gunzipSync(prior.objects.get(prior.search)))
  const reused = new Map(Object.entries(old).map(([file, entries]) => [prior.catalog.files[file], entries]))
  const index = Object.fromEntries(pages(catalog.books).map(file => {
    const sha = catalog.files[file]
    const entries = reused.get(sha) ?? passages[sha]
    if (!Array.isArray(entries)) throw new Error('Trechos ausentes')
    return [file, entries]
  }))
  const search = gzipSync(JSON.stringify(index))
  catalog.passagesV1 = hash(search)
  const manifest = Buffer.from(JSON.stringify(catalog))
  const id = hash(manifest)
  const read = async (kind, sha) => {
    if (kind === 'catalogs') return manifest
    if (sha === catalog.passagesV1) return search
    return added.get(sha) ?? prior.objects.get(sha)
  }
  // Uma retirada nunca pode ser desfeita por falha da sonda.
  const rollback = Object.keys(prior.catalog.files).every(path => Object.hasOwn(catalog.files, path)) &&
    prior.catalog.books.every(b => catalog.books.some(next => next.summary.id === b.summary.id))
  const result = await install(root, read, id, active, {
    before: guard, rollback,
    after: async () => {
      await check()
      await receipt(root, id, source)
    },
  })
  return {...result, livros:catalog.books.length, recebidos:added.size}
}

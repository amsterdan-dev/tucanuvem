import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { digest } from '../src/library/catalog.server.ts'
import { checkedBytes } from '../src/library/r2.server.ts'
import { buildPassages, chapterFiles } from '../src/library/search.server.ts'

const commit = /^[0-9a-f]{40}$/
const bookPath = file => file.split('/', 2).join('/')

// Only the clean, identified library checkout can supply a checkpoint. Compare
// against the release that reached storage, not the previous push or HEAD^.
export function catalogCache(root, revision, previous, existing) {
  if (!commit.test(revision)) return {}
  const git = (...args) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024,
  })
  let changes
  try {
    if (git('rev-parse', '--show-prefix').trim() !== 'books/' ||
        git('rev-parse', 'HEAD').trim() !== revision ||
        git('status', '--porcelain', '--ignored', '--untracked-files=normal', '--', '.')) return {}
    if (!existing || !commit.test(previous?.sourceV1)) return {sourceV1: revision}
  } catch {
    return {}
  }
  try {
    changes = git('diff', '--name-only', '--relative', '--no-renames', '--no-ext-diff', '-z',
      previous.sourceV1, revision, '--', '.')
  } catch {
    // No common history. Rebuild everything and keep the new, clean checkpoint.
    return {sourceV1: revision}
  }
  const touched = new Set(changes.split('\0').filter(Boolean).map(bookPath))
  const books = new Map()
  for (const book of existing.books) {
    const base = bookPath(Object.values(book.editions)[0].folder)
    if (book.access === 'public' && !touched.has(base)) books.set(base, {book, files: {}})
  }
  for (const [file, hash] of Object.entries(existing.files)) {
    const cached = books.get(bookPath(file))
    if (cached) cached.files[file] = hash
  }
  return {sourceV1: revision, books}
}

// Keep one gzip object for the reader, even when only one paragraph changed.
export async function searchIndex(store, root, catalog, existing) {
  const key = existing?.passagesV1
  const files = chapterFiles(catalog)
  const same = file => catalog.files[file] === existing?.files[file]
  if (key && files.every(same)) {
    const before = chapterFiles(existing)
    if (files.length === before.length && files.every((file, i) => file === before[i])) {
      return {hash: key, indexed: 0}
    }
  }
  const prior = key && files.some(same)
    ? JSON.parse(gunzipSync(await checkedBytes(store, 'objects', key)).toString('utf8'))
    : undefined
  let indexed = 0
  // Iterate only the new allowlist. A deleted or unpublished chapter leaves
  // no text behind, including when the only change was its book's permission.
  const passages = await buildPassages(catalog, async file => {
    const bytes = await readFile(join(root, file))
    if (digest(bytes) !== catalog.files[file]) throw new Error('O acervo mudou durante a publicação')
    indexed++
    return bytes.toString('utf8')
  }, file => prior && same(file) ? prior[file] : undefined)
  const data = gzipSync(JSON.stringify(passages))
  return {hash: digest(data), data, indexed}
}

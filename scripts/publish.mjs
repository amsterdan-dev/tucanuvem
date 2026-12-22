import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { buildCatalog, digest, localRoot } from '../src/library/catalog.server.ts'
import { bucket, checkedBytes, publishedCatalog } from '../src/library/r2.server.ts'
import { loadEdition } from '../src/library/volume.server.ts'
import { catalogCache, searchIndex } from './publication-cache.mjs'

export const emptyTag = '0'.repeat(64)

export async function publish(store, root, revision, expectedTag, beforeCommit) {
  // If-Match requires the strong ETag of the stored bytes, not a compressed variant.
  const current = await store('current.json', { headers: { 'accept-encoding': 'identity' } })
  if (!current.ok) await current.body?.cancel()
  if (!current.ok && current.status !== 404) throw new Error('Falha ao consultar o catálogo ativo')
  const etag = current.headers.get('etag')
  const actualTag = current.ok ? etag && digest(Buffer.from(etag)) : emptyTag
  if (expectedTag !== undefined && actualTag !== expectedTag) {
    await current.body?.cancel()
    throw new Error('O catálogo ativo mudou durante os testes. Recomece a validação.')
  }
  const previous = current.ok ? await current.json() : null
  if (current.ok && !previous?.id) throw new Error('Ponteiro do catálogo inválido')
  if (previous && (!etag || etag.startsWith('W/'))) {
    throw new Error('Versão atual sem ETag forte para atualização condicional')
  }

  const existing = previous ? await publishedCatalog(store, previous.id) : null
  const cache = catalogCache(root, revision, previous, existing)
  const catalog = await buildCatalog(root, cache.books)
  const index = await searchIndex(store, root, catalog, existing)
  catalog.passagesV1 = index.hash
  const data = Buffer.from(JSON.stringify(catalog))
  const id = digest(data)
  const stats = {indexed: index.indexed, reusedBooks: cache.books?.size ?? 0}
  if (previous?.id === id) {
    await beforeCommit?.(id)
    return { id, uploaded: 0, changed: false, ...stats }
  }

  const known = new Set(Object.values(existing?.files ?? {}))
  const unique = new Map(Object.entries(catalog.files).map(([file, hash]) => [hash, file]))
  const queue = [...unique].filter(([hash]) => !known.has(hash))
  const newIndex = existing?.passagesV1 !== catalog.passagesV1
  const uploaded = queue.length + Number(newIndex)
  const put = async (key, body, headers = {}) => {
    const immutable = key !== 'current.json'
    if (immutable) headers['if-none-match'] = '*'
    const response = await store(key, { method: 'PUT', headers, body })
    if (immutable && response.status === 412) {
      await response.body?.cancel()
      const [prefix, hash] = key.split('/')
      await checkedBytes(store, prefix, hash)
      return
    }
    if (!response.ok) throw new Error('Falha ao gravar no bucket privado')
    await response.body?.cancel()
  }

  async function worker() {
    while (queue.length) {
      const [hash, file] = queue.pop()
      const bytes = await readFile(join(root, file))
      if (digest(bytes) !== hash) throw new Error('O acervo mudou durante a publicação')
      await put('objects/' + hash, bytes)
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker))
  if (newIndex) await put('objects/' + catalog.passagesV1, index.data)
  await put('catalogs/' + id, data)
  if (beforeCommit) await beforeCommit(id)
  else await publishedCatalog(store, id)

  // A failed or concurrent upload must never replace the active release.
  await put('current.json', JSON.stringify({ id, previous: previous?.id ?? null, sourceV1: cache.sourceV1 }), {
    'content-type': 'application/octet-stream', 'cache-control': 'no-store, no-transform',
    ...(previous ? { 'if-match': etag } : { 'if-none-match': '*' }),
  })
  return { id, uploaded, changed: true, ...stats }
}

export function readBackup(store, id) {
  return loadEdition(async (prefix, key) => {
    const response = await store(prefix + '/' + key)
    if (!response.ok) {
      await response.body?.cancel()
      throw new Error('Arquivo ausente no backup')
    }
    return Buffer.from(await response.arrayBuffer())
  }, id)
}

// Releia inclusive os objetos reaproveitados antes de avançar o ponteiro do backup.
export function backup(store, root, revision, expectedTag, exportCopy) {
  return publish(store, root, revision, expectedTag, async id => {
    const edition = await readBackup(store, id)
    await exportCopy?.(id, edition)
  })
}

if (import.meta.main) console.log(await backup(bucket(), localRoot(), process.env.GITHUB_SHA))

import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { buildCatalog, digest, localRoot } from '../src/library/catalog.server.ts'
import { disk, loadEdition } from '../src/library/volume.server.ts'
import { catalogCache, searchIndex } from './publication-cache.mjs'
import { saveEdition } from './volume.mjs'

// A base é um pacote local já validado. Cada saída continua autossuficiente,
// mesmo quando foi possível reaproveitar o trabalho de indexação.
export async function publish(root, out, revision, base) {
  const previous = base && await loadEdition(disk(base.dir), base.id)
  const cache = catalogCache(root, revision, base, previous?.catalog)
  const catalog = await buildCatalog(root, cache.books)
  const index = await searchIndex(root, catalog, previous)
  catalog.passagesV1 = index.hash
  const manifest = Buffer.from(JSON.stringify(catalog))
  const id = digest(manifest)
  const objects = new Map([[index.hash, index.data]])
  for (const [file, hash] of Object.entries(catalog.files)) {
    if (objects.has(hash)) continue
    const bytes = await readFile(join(root, file))
    if (digest(bytes) !== hash) throw new Error('O acervo mudou durante a preparação')
    objects.set(hash, bytes)
  }

  await saveEdition(out, id, {manifest, objects})
  // Reabrir pelo mesmo caminho do leitor antes de identificar a saída.
  await loadEdition(disk(out), id)
  await writeFile(join(out, 'VERSAO'), id + '\n', { flag: 'wx' })
  return { id, livros: catalog.books.length, objetos: objects.size,
    indexed: index.indexed, reusedBooks: cache.books?.size ?? 0 }
}

if (import.meta.main) {
  const [revision, id, sourceV1] = process.argv.slice(2)
  const base = id ? {dir: '/base', id, sourceV1} : undefined
  console.log('Pacote local conferido.', await publish(localRoot(), '/saida', revision, base))
}

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { buildCatalog, localRoot, type Catalog } from './catalog.server'
import { bucket, checkedBytes, publishedCatalog } from './r2.server'

function snapshot(catalog: Catalog, load: (file: string, hash: string) => Promise<Buffer>, passages?: () => Promise<Buffer>) {
  // Versões antigas do acervo contêm obras sem permissão de redistribuição.
  if (catalog.books.some(book => book.access !== 'public')) {
    throw new Error('Catálogo sem autorização de leitura pública')
  }
  const binary = async (file: string) => {
    const hash = catalog.files[file]
    return hash ? load(file, hash) : null
  }
  return {
    catalog, binary, passages,
    async read(file: string) {
      const bytes = await binary(file)
      if (!bytes) throw new Error('Capítulo ausente no catálogo')
      return bytes.toString('utf8')
    },
  }
}

export type Source = ReturnType<typeof snapshot>
let cached: { id: string; source: Source; until: number } | undefined
let pending: Promise<Source> | undefined

async function refresh(): Promise<Source> {
  if (!process.env.R2_ENDPOINT && process.env.TUCANUVEM_STORAGE !== 'r2') {
    const root = localRoot()
    const source = snapshot(await buildCatalog(root), file => readFile(join(root, file)))
    cached = { source, id: 'local', until: Infinity }
    return source
  }
  const store = bucket()
  const response = await store('current.json')
  if (!response.ok) throw new Error('O acervo ainda não foi publicado')
  const { id } = await response.json()
  // Pin the catalog and all its objects for the lifetime of each reader request.
  let source = cached?.id === id ? cached?.source : undefined
  if (!source) {
    const catalog = await publishedCatalog(store, id)
    const key = catalog.passagesV1
    source = snapshot(catalog, (_, hash) => checkedBytes(store, 'objects', hash),
      key ? () => checkedBytes(store, 'objects', key) : undefined)
  }
  cached = { id, source, until: Date.now() + 15_000 }
  return source
}

export async function getSource() {
  if (cached && cached.until > Date.now()) return cached.source
  pending ??= refresh().catch(error => {
    // Não estenda autorizações vencidas se a atualização falhar.
    cached = undefined
    throw error
  }).finally(() => { pending = undefined })
  return pending
}

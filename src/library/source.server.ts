import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Catalog } from './catalog.server'
import { activeId, disk, loadEdition } from './volume.server'

function snapshot(catalog: Catalog, load: (file: string, hash: string) => Promise<Buffer>, passages?: () => Promise<Buffer>) {
  if (catalog.books.some(book => book.access !== 'public')) throw new Error('Catálogo sem autorização de leitura pública')
  const binary = async (file: string) => {
    const hash = Object.hasOwn(catalog.files, file) && catalog.files[file]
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
let cached: { id: string; source: Promise<Source> } | undefined

async function fromVolume(root: string, id: string) {
  const { catalog, objects, search } = await loadEdition(disk(root), id)
  return snapshot(catalog, async (_, key) => objects.get(key)!, async () => objects.get(search)!)
}

async function fromLocal() {
  // Só a leitura dos originais precisa carregar o compilador de Markdown.
  const { buildCatalog, localRoot } = await import('./catalog.server')
  const root = localRoot()
  return snapshot(await buildCatalog(root), file => readFile(join(root, file)))
}

export async function getSource(): Promise<Source> {
  const mode = process.env.TUCANUVEM_STORAGE
  const root = process.env.TUCANUVEM_VOLUME || '/acervo'
  if (mode && mode !== 'volume') throw new Error('Modo de leitura não suportado')
  // A troca de versão não espera um TTL. Uma falha nunca reabre a versão anterior.
  const id = mode === 'volume' ? await activeId(root) : 'dev'
  if (cached?.id === id) return cached.source
  const source = mode === 'volume' ? fromVolume(root, id) : fromLocal()
  cached = { id, source }
  try {
    return await source
  } catch (error) {
    if (cached?.source === source) cached = undefined
    throw error
  }
}

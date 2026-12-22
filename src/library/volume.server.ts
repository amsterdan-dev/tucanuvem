import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { lstat, open } from 'node:fs/promises'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import type { Catalog } from './catalog.server.ts'

export function contentId(id: unknown): string {
  if (typeof id !== 'string' || !/^[a-f0-9]{64}$/.test(id)) throw new Error('Identificador de conteúdo inválido')
  return id
}

async function regularFile(path: string) {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
  try {
    if (!(await file.stat()).isFile()) throw new Error('Arquivo irregular no acervo')
    return await file.readFile()
  } finally {
    await file.close()
  }
}

export async function activeId(root: string) {
  const value = await regularFile(join(root, 'active'))
  if (value.length !== 65 || value[64] !== 10) throw new Error('Versão ativa inválida')
  return contentId(value.toString('utf8', 0, 64))
}

export type LoadBytes = (prefix: 'objects' | 'catalogs', id: string) => Promise<Buffer>
export function disk(root: string): LoadBytes {
  return async (prefix, id) => {
    const dir = join(root, prefix)
    if (!(await lstat(dir)).isDirectory()) throw new Error('Diretório inválido no volume')
    return regularFile(join(dir, contentId(id)))
  }
}

// Um catálogo só entra em uso depois que todos os seus bytes foram conferidos.
// O leitor conserva a versão em memória enquanto houver requisições usando-a.
export async function loadEdition(load: LoadBytes, id: string) {
  async function verified(prefix: 'objects' | 'catalogs', key: string) {
    const bytes = await load(prefix, contentId(key))
    if (createHash('sha256').update(bytes).digest('hex') !== key) throw new Error('Conteúdo divergente do SHA-256')
    return bytes
  }
  const manifest = await verified('catalogs', id)
  const catalog: Catalog = JSON.parse(manifest.toString())
  if (catalog.version !== 1 || !Array.isArray(catalog.books) || !catalog.books.length ||
      !catalog.files || catalog.books.some(book => book.access !== 'public')) {
    throw new Error('Catálogo incompatível ou sem autorização pública')
  }
  const chapters = new Set<string>()
  const paths = new Set<string>()
  for (const book of catalog.books) {
    const editions = Object.values(book.editions)
    if (!book.summary.id || !editions.length) throw new Error('Livro sem edição')
    for (const { folder, chapters: pages } of editions) {
      if (!pages.length) throw new Error('Edição sem páginas')
      for (const { file } of pages) {
        if (!file.startsWith(folder + '/') || !Object.hasOwn(catalog.files, file)) throw new Error('Capítulo ausente')
        chapters.add(file)
        paths.add(file)
      }
      for (const file of Object.keys(catalog.files)) {
        if (file.startsWith(folder + '/') && /^(imagens|arquivos)\/[^/]+$/.test(file.slice(folder.length + 1))) paths.add(file)
      }
    }
  }
  if (paths.size !== Object.keys(catalog.files).length) throw new Error('Arquivo fora das edições autorizadas')
  const search = contentId(catalog.passagesV1)
  const queue = [...new Set([...Object.values(catalog.files).map(contentId), search])]
  const objects = new Map<string, Buffer>()
  async function worker() {
    while (queue.length) {
      const key = queue.pop()!
      objects.set(key, await verified('objects', key))
    }
  }
  await Promise.all(Array.from({length: 8}, worker))
  const index = JSON.parse(gunzipSync(objects.get(search)!).toString())
  if (Object.keys(index).length !== chapters.size || [...chapters].some(file => !Array.isArray(index[file]))) {
    throw new Error('Índice incompatível com os capítulos autorizados')
  }
  return { catalog, manifest, objects, search }
}

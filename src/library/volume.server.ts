import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { lstat, open } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { gunzip } from 'node:zlib'
import type { Catalog } from './catalog.server.ts'
import type { Passage } from './markdown.server.ts'
import { collections, languages } from './model.ts'

const decompress = promisify(gunzip)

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

function validPassages(entries: unknown) {
  return Array.isArray(entries) && entries.every((entry: Partial<Passage> | null) =>
    typeof entry?.text === 'string' && typeof entry.anchor === 'string' && entry.anchor.length > 0 &&
    (entry.heading === undefined || typeof entry.heading === 'boolean') &&
    (entry.code === undefined || typeof entry.code === 'boolean'))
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
      !catalog.files || catalog.books.some(book => book?.access !== 'public')) {
    throw new Error('Catálogo incompatível ou sem autorização pública')
  }
  const books = new Set<string>()
  const chapters = new Set<string>()
  const paths = new Set<string>()
  const files = Object.keys(catalog.files)
  for (const book of catalog.books) {
    const {summary, editions} = book
    if (!summary || typeof summary.id !== 'string' || !/^[a-z0-9-]+$/.test(summary.id) ||
        typeof summary.title !== 'string' || !summary.title.trim() || typeof summary.authors !== 'string' ||
        typeof summary.edition !== 'string' || typeof summary.publication !== 'string' ||
        (summary.project !== undefined && typeof summary.project !== 'string') ||
        (summary.cover !== undefined && typeof summary.cover !== 'string') ||
        typeof summary.collection !== 'string' || !Object.hasOwn(collections, summary.collection)) {
      throw new Error('Ficha de livro inválida')
    }
    const {id} = summary
    if (books.has(id)) throw new Error('Livro duplicado no catálogo')
    books.add(id)
    // A estante usa o resumo e o leitor usa o mapa de edições. Ambos
    // precisam apontar para os mesmos idiomas e o mesmo número de capítulos.
    if (!editions || !Array.isArray(summary.editions) || !summary.editions.length ||
        summary.editions.length !== Object.keys(editions).length ||
        new Set(summary.editions.map(item => item?.language)).size !== summary.editions.length) {
      throw new Error('Edições incompatíveis com a ficha')
    }
    for (const item of summary.editions) {
      if (typeof item?.language !== 'string' || !Object.hasOwn(languages, item.language) ||
          editions[item.language]?.language !== item.language) throw new Error('Idioma de edição inválido')
      const { folder, chapters: pages } = editions[item.language]!
      if (typeof folder !== 'string' || !folder || !Array.isArray(pages) || pages.length < 2 ||
          pages[0]?.id !== 'sumario' || pages.some(page => typeof page?.id !== 'string' ||
            !/^[a-z0-9-]+$/.test(page.id) || typeof page.title !== 'string' || typeof page.file !== 'string')) {
        throw new Error('Capítulos inválidos na edição')
      }
      if (new Set(pages.map(page => page.id)).size !== pages.length) throw new Error('Capítulo duplicado na edição')
      if (item.sections !== pages.length - 1) throw new Error('Contagem de capítulos incompatível com a ficha')
      for (const { file } of pages) {
        if (!file.startsWith(folder + '/') || !Object.hasOwn(catalog.files, file)) throw new Error('Capítulo ausente')
        chapters.add(file)
        paths.add(file)
      }
      for (const file of files) {
        if (file.startsWith(folder + '/') && /^(imagens|arquivos)\/[^/]+$/.test(file.slice(folder.length + 1))) paths.add(file)
      }
    }
  }
  if (paths.size !== files.length) throw new Error('Arquivo fora das edições autorizadas')
  const search = contentId(catalog.passagesV1)
  const keys = new Set(Object.values(catalog.files).map(contentId))
  keys.delete(search)
  // O primeiro dos oito leitores descompacta o índice enquanto os demais
  // conferem os arquivos. A edição só é liberada quando todos terminam.
  const queue = [...keys, search]
  const objects = new Map<string, Buffer>()
  async function worker() {
    while (queue.length) {
      const key = queue.pop()!
      const bytes = await verified('objects', key)
      objects.set(key, bytes)
      if (key === search) {
        const index = JSON.parse((await decompress(bytes, {chunkSize: 256 * 1024})).toString())
        if (Object.keys(index).length !== chapters.size || [...chapters].some(file => !validPassages(index[file]))) {
          throw new Error('Índice incompatível com os capítulos autorizados')
        }
      }
    }
  }
  try {
    await Promise.all(Array.from({length: 8}, worker))
  } catch (error) {
    queue.length = 0
    throw error
  }
  return { catalog, manifest, objects, search }
}

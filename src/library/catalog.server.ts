import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { bookImageUrl, collections, languages, type BookSummary, type Chapter, type Collection, type Language } from './model.ts'
import { decoded, readTitle, slug } from './markdown.server.ts'

interface ChapterFile extends Chapter { file: string }
interface Edition { folder: string; language: Language; isbn: string; chapters: ChapterFile[] }
export interface Book {
  access: 'public'
  summary: BookSummary
  editions: Partial<Record<Language, Edition>>
}

export interface Catalog {
  version: 1
  passagesV1?: string
  books: Book[]
  files: Record<string, string>
}

export const digest = (data: Uint8Array) => createHash('sha256').update(data).digest('hex')
export const localRoot = () => process.env.BIBLIOTECA_DIR || '../tucanuvem-library/books'
const summaryFile = 'Sumário.md'
const coverFile = 'capa.webp'
const languageOrder = Object.keys(languages) as Language[]
const markdownReference = /\[([^\]\n]+)\]\(([^)\n]+\.md)\)/giu
export const imageFilename = /^[a-z0-9][a-z0-9._-]*\.(gif|png|jpe?g|webp)$/i
export const projectFilename = /^[a-z0-9][a-z0-9-]*\.tar\.gz$/
const collator = new Intl.Collator('pt-BR', { numeric: true })

async function entries(path: string) {
  const entries = await readdir(path, { withFileTypes: true })
  if (entries.some(e => e.isSymbolicLink())) throw new Error('Link simbólico em ' + path)
  return entries.sort((a, b) => collator.compare(a.name, b.name))
}

function readToc(source: string) {
  const names = new Map<string, string>()
  let part = ''
  for (const row of source.split('\n')) {
    if (row.startsWith('### ')) part = row.slice(4).trim()
    for (const [, label, destination] of row.matchAll(markdownReference)) {
      const file = decoded(destination)
      if (file.includes('/')) continue
      names.set(file, label === 'Abertura da parte' && part ? part : label)
    }
  }
  return names
}

function chapterTitle(name: string, toc: Map<string, string>) {
  return toc.get(name) ?? name.replace(/^(?:00p|00-)?\d+ - /, '').replace(/\.md$/i, '')
}

async function bookEdition(root: string, folder: string, language: Language, files: Catalog['files']) {
  const paths: string[] = []
  const chaptersOnDisk: string[] = []
  for (const entry of await entries(join(root, folder))) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      paths.push(entry.name)
      if (entry.name !== summaryFile) chaptersOnDisk.push(entry.name)
    }
    if (!entry.isDirectory() || !['imagens', 'arquivos'].includes(entry.name)) continue
    const allowed = entry.name === 'imagens' ? imageFilename : projectFilename
    for (const item of await entries(join(root, folder, entry.name))) {
      if (!item.isFile() || !allowed.test(item.name)) throw new Error('Arquivo inválido em ' + folder + '/' + entry.name + '/' + item.name)
      paths.push(entry.name + '/' + item.name)
    }
  }
  // Only the reader's allowlist enters the manifest. Never traverse project/.
  for (const name of paths) {
    const file = folder + '/' + name
    files[file] = digest(await readFile(join(root, file)))
  }
  const path = folder + '/' + summaryFile
  const text = await readFile(join(root, path), 'utf8')
  const toc = readToc(text)
  const available = new Set(chaptersOnDisk)
  const hasCover = paths.includes('imagens/' + coverFile)
  const orderedFiles = new Set([
    ...chaptersOnDisk.filter((name) => /^00(?:-\d+)? - /.test(name)),
    ...[...toc.keys()].filter((name) => available.has(name)),
    ...chaptersOnDisk,
  ])
  const chapters: ChapterFile[] = [{
    id: 'sumario', title: language === 'en' ? 'Contents' : 'Sumário', file: path,
  }]
  for (const name of orderedFiles) {
    const id = slug(name.replace(/\.md$/i, ''))
    if (!id) throw new Error(`Capítulo sem identificador em ${folder}/${name}`)
    chapters.push({
      id,
      title: chapterTitle(name, toc),
      file: folder + '/' + name,
    })
  }
  if (new Set(chapters.map((chapter) => chapter.id)).size !== chapters.length) {
    throw new Error(`Os capítulos têm identificadores repetidos em ${folder}`)
  }
  return {
    chapters,
    hasCover,
    isbn: text.match(/^\s*[-*] \*\*(?:Digital )?ISBN(?: digital)?:\*\*\s*(\d{13})\b/im)?.[1] ?? '',
    title: readTitle(text),
    authors: text.match(/^\s*[-*] \*\*Autor(?:a|es|as)?:\*\*\s*([^\n]+)/m)?.[1].trim() ?? '',
  }
}

type ReusableBooks = ReadonlyMap<string, { book: Book; files: Catalog['files'] }>

async function indexCollection(root: string, collection: Collection, files: Catalog['files'], reuse?: ReusableBooks, only?: ReadonlySet<string>) {
  const { directory } = collections[collection]
  const books: Book[] = []
  for (const entry of await entries(join(root, directory))) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue
    const base = directory + '/' + entry.name
    if (only && !only.has(base)) continue
    const { name, edition, publication, access, project } = JSON.parse(await readFile(join(root, base, 'book.json'), 'utf8'))
    // Ignore obras sem autorização antes de percorrer arquivos e edições.
    if (access !== 'public') {
      if (only && access !== 'draft') throw new Error('Autorização inválida em ' + base)
      continue
    }
    if (typeof name !== 'string' || !name.trim() || (project !== undefined && typeof project !== 'string') ||
        typeof edition !== 'string' || !/^\d+ª edição$/.test(edition) ||
        typeof publication !== 'string' || !/^\d{4}(?:-\d{2}){0,2}$/.test(publication)) {
      throw new Error('Confira os metadados em ' + base)
    }
    const id = slug([name, edition, publication].join(' - '))
    // Always check today's permission, even when reusing a verified catalog entry.
    const cached = reuse?.get(base)
    if (cached?.book.access === 'public' && cached.book.summary.id === id) {
      books.push(cached.book)
      Object.assign(files, cached.files)
      continue
    }
    const book: Book = {
      access,
      summary: { id, project, title: name, authors: '', edition, publication, collection, editions: [] },
      editions: {},
    }
    const folders = (await entries(join(root, base))).filter(e => e.isDirectory()).map(e => e.name)
    for (const language of languageOrder) {
      if (!folders.includes(language)) continue
      const folder = base + '/' + language
      const doc = await bookEdition(root, folder, language, files)
      if (doc.chapters.length < 2) throw new Error('Edição sem capítulos em ' + folder)
      if (!book.summary.editions.length) {
        book.summary.title = doc.title || name
        book.summary.authors = doc.authors
      }
      book.summary.editions.push({ language, sections: doc.chapters.length - 1 })
      book.editions[language] = { folder, language, isbn: doc.isbn, chapters: doc.chapters }
      if (doc.hasCover) book.summary.cover = bookImageUrl(id, language, coverFile)
    }
    if (!book.summary.editions.length) throw new Error('Livro sem edições em ' + base)
    books.push(book)
  }
  return books
}

export async function buildCatalog(root = localRoot(), reuse?: ReusableBooks, only?: ReadonlySet<string>): Promise<Catalog> {
  const files: Catalog['files'] = {}
  const books: Book[] = []
  const directories = new Set((await entries(root)).filter(e => e.isDirectory()).map(e => e.name))
  for (const collection of Object.keys(collections) as Collection[]) {
    if (directories.has(collections[collection].directory)) books.push(...await indexCollection(root, collection, files, reuse, only))
  }
  books.sort((a, b) => collator.compare(a.summary.title, b.summary.title))
  if ((!only && !books.length) || new Set(books.map(b => b.summary.id)).size !== books.length) {
    throw new Error('Catálogo vazio ou livro duplicado')
  }
  return { version: 1, books, files }
}

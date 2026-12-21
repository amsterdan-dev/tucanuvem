import { posix } from 'node:path'

import {
  bookImageUrl, bookProjectUrl, defaultLanguage, languages, readerUrl,
  type Language, type ReaderData,
} from './model'
import { decoded, readTitle, renderMarkdown, slug } from './markdown.server'
import { imageFilename, projectFilename, type Book } from './catalog.server'
import { getSource, type Source } from './source.server'

const languageOrder = Object.keys(languages) as Language[]

function indexLibrary(source: Source) {
  const { books } = source.catalog
  const byId = new Map<string, Book>()
  const urlsByFile = new Map<string, string>()

  for (const book of books) {
    if (byId.has(book.summary.id)) throw new Error(`Edição duplicada: ${book.summary.id}`)
    byId.set(book.summary.id, book)
    for (const edition of Object.values(book.editions)) {
      for (const chapter of edition.chapters) {
        urlsByFile.set(chapter.file, readerUrl(book.summary.id, edition.language, chapter.id))
      }
    }
  }
  return { books, byId, urlsByFile, source }
}

let library: ReturnType<typeof indexLibrary> | undefined
async function getLibrary() {
  const source = await getSource()
  if (library?.source !== source) library = indexLibrary(source)
  return library
}

export async function listBooks() {
  return (await getLibrary()).books.map(({ summary }) => summary)
}

function internalHref(href: string, source: string, urls: Map<string, string>, book: Book) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(href)) return href
  const [target, anchor] = href.split('#', 2)
  const file = posix.normalize(posix.join(posix.dirname(source), decoded(target)))
  const url = urls.get(file)
  if (url) return url + (anchor ? '#' + slug(decoded(anchor)) : '')
  const filename = posix.basename(file)
  if (!projectFilename.test(filename)) return href
  const directory = posix.dirname(file)
  const owner = languageOrder.find((language) => {
    const edition = book.editions[language]
    return edition && directory === `${edition.folder}/arquivos`
  })
  return owner ? bookProjectUrl(book.summary.id, owner, filename) : href
}

function internalImage(src: string, source: string, book: Book) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(src)) return src
  const path = posix.join(posix.dirname(source), decoded(src))
  const filename = posix.basename(path)
  if (!imageFilename.test(filename)) return src
  const directory = posix.dirname(path)
  const owner = languageOrder.find((language) => {
    const edition = book.editions[language]
    return edition && directory === `${edition.folder}/imagens`
  })
  return owner ? bookImageUrl(book.summary.id, owner, filename) : src
}

export interface ChapterRequest {
  book: string
  language: string
  chapter: string
}

export async function readChapter(request: ChapterRequest): Promise<ReaderData | null> {
  const index = await getLibrary()
  const book = index.byId.get(request.book)
  const lang = languageOrder.find((language) => language === request.language)
  const edition = book && lang ? book.editions[lang] : undefined
  if (!book || !edition || !lang) return null

  const chapterIndex = edition.chapters.findIndex((chapter) => chapter.id === request.chapter)
  if (chapterIndex === -1) return null
  const chapter = edition.chapters[chapterIndex]
  const source = await index.source.read(chapter.file)
  const { html, outline } = await renderMarkdown(
    source,
    (href) => {
      // Edições antigas gravaram o endereço completo no expediente do sumário.
      // As duas páginas pertencem ao próprio leitor, inclusive em uma prévia.
      if (chapter.id === 'sumario') {
        const local = /^https:\/\/tucanuvem\.[a-z0-9.-]+(\/(?:codigo-mit\.txt|termos))$/.exec(href)
        if (local) return local[1]
      }
      return internalHref(href, chapter.file, index.urlsByFile, book)
    },
    (src) => internalImage(src, chapter.file, book),
  )

  const otherEditions = languageOrder.flatMap((language) => {
    const other = book.editions[language]
    if (!other || language === lang) return []
    return [{
      language,
      chapter: other.chapters.some((item) => item.id === chapter.id) ? chapter.id : 'sumario',
    }]
  })

  const chapters = edition.chapters.map(({ id, title }) => ({ id, title }))

  return {
    book: book.summary, language: lang, chapter: { id: chapter.id, title: readTitle(source) || chapter.title },
    chapters,
    previous: chapters[chapterIndex - 1],
    next: chapters[chapterIndex + 1],
    otherEditions, outline, html,
  }
}

export async function readBookImage(bookId: string, language: string, file: string) {
  const extension = imageFilename.exec(file)?.[1].toLowerCase()
  const lang = languageOrder.find((item) => item === language)
  if (!extension || !lang) return null
  const index = await getLibrary()
  const edition = index.byId.get(bookId)?.editions[lang]
  if (!edition) return null
  const bytes = await index.source.binary(`${edition.folder}/imagens/${file}`)
  return bytes && { bytes, type: `image/${extension === 'jpg' ? 'jpeg' : extension}` }
}

export async function readBookProject(bookId: string, language: string, file: string) {
  const lang = languageOrder.find((item) => item === language)
  if (!lang || !projectFilename.test(file)) return null
  const index = await getLibrary()
  const edition = index.byId.get(bookId)?.editions[lang]
  return edition ? index.source.binary(`${edition.folder}/arquivos/${file}`) : null
}

export async function defaultEdition(book: string) {
  const found = (await getLibrary()).byId.get(book)
  return found?.editions[defaultLanguage]?.language ?? found?.summary.editions[0]?.language
}

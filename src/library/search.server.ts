import { gunzipSync } from 'node:zlib'
import { fauna } from '../components/fauna.ts'
import { categories, categoriesFor } from './categories.ts'
import { collections, searchKey, type SearchHit } from './model.ts'
import { markdownPassages, readTitle, type Passage } from './markdown.server.ts'
import type { Catalog } from './catalog.server.ts'
import type { Source } from './source.server.ts'

type Passages = Record<string, Passage[]>
const nameKey = (text: string) => searchKey(text).replace(/[-\s]+/g, ' ').trim()

export function chapterFiles(catalog: Catalog) {
  return catalog.books.flatMap(book => Object.values(book.editions)
    .flatMap(edition => edition.chapters.map(chapter => chapter.file)))
}

// Preserve catalog order irrespective of read latency. This also supports
// local libraries and published revisions that predate the compressed index.
export async function buildPassages(
  catalog: Catalog, read: (path: string) => Promise<string>, reuse?: (path: string) => Passage[] | undefined,
) {
  const files = chapterFiles(catalog)
  const passages: Passages = Object.fromEntries(files.map(file => [file, []]))
  async function worker() {
    while (files.length) {
      const file = files.pop()!
      passages[file] = reuse?.(file) ?? markdownPassages(await read(file))
    }
  }
  await Promise.all(Array.from({length: 8}, worker))
  return passages
}

async function prepare(source: Source) {
  // O H1 exibido pode diferir do rótulo do sumário. O índice V1 omite esse
  // título, por isso o lemos uma vez por revisão, dos mesmos bytes do leitor.
  const titles = new Map<string, string>()
  const read = async (file: string) => {
    const text = await source.read(file)
    titles.set(file, readTitle(text))
    return text
  }
  let blocks: Passages
  if (source.passages) {
    blocks = JSON.parse(gunzipSync(await source.passages()).toString('utf8'))
    for (const file of chapterFiles(source.catalog)) {
      const text = await read(file)
      // V1 omite os H1, então uma colisão pode parecer única. Só o sufixo
      // numérico de uma seção repetida pode disputar uma âncora antiga.
      if (blocks[file].some(p => /-\d+$/.test(p.anchor))) {
        blocks[file] = markdownPassages(text)
      }
    }
  } else {
    blocks = await buildPassages(source.catalog, read)
  }
  return source.catalog.books.flatMap(({ summary: book, editions }) => {
    const shared = [book.title, book.project || '', fauna(book.project).animal]
    return Object.values(editions).map(({language, chapters}) => {
      const editionTitle = titles.get(chapters[0].file) || book.title
      const names = [...shared, editionTitle].map(nameKey).filter(Boolean)
      const fields = nameKey([...names, book.authors,
        collections[book.collection].name, ...categoriesFor(book).map(key => categories[key])].join(' '))
      const pages = chapters.map(({file, id, title}) => {
        const label = id === 'sumario' ? editionTitle : title
        const heading = titles.get(file) || label
        return {
          chapter: {id, title: label}, key: searchKey(label), heading, headingKey: searchKey(heading),
          paragraphs: blocks[file].map(p => ({...p, key: searchKey(p.text)})),
        }
      })
      return {book, fields, names, language, chapters: pages}
    })
  })
}

// One immutable index per authorized snapshot, including concurrent cold starts.
const indexes = new WeakMap<Source, ReturnType<typeof prepare>>()
function index(source: Source) {
  const cached = indexes.get(source)
  if (cached) return cached
  const pending = prepare(source).catch(error => {
    indexes.delete(source)
    throw error
  })
  indexes.set(source, pending)
  return pending
}

function excerpt(text: string, offset: number, length: number) {
  const limit = Math.max(155, length + 42)
  if (text.length <= limit) return text
  // Prefer whole sentences, keeping the matched phrase inside the window.
  const before = text.lastIndexOf('. ', offset)
  const after = text.indexOf('. ', offset + length)
  let from = before < 0 ? 0 : before + 2
  let to = after < 0 ? text.length : after + 1
  if (to - from <= limit) {
    const previous = text.lastIndexOf('. ', before - 1)
    const next = text.indexOf('. ', to)
    if (to - (previous < 0 ? 0 : previous + 2) <= limit) from = previous < 0 ? 0 : previous + 2
    if ((next < 0 ? text.length : next + 1) - from <= limit) to = next < 0 ? text.length : next + 1
    return text.slice(from, to)
  }
  const start = Math.max(0, Math.min(offset - Math.floor((limit - length) / 2), text.length - limit))
  const end = start + limit
  const left = start ? Math.min(offset, text.indexOf(' ', start) + 1 || offset) : 0
  const right = end >= text.length ? text.length : Math.max(offset + length, text.lastIndexOf(' ', end))
  return (left ? '…' : '') + text.slice(left, right).trim() + (right < text.length ? '…' : '')
}

export async function searchLibrary(source: Source, query: string): Promise<SearchHit[]> {
  const needle = searchKey(query.trim().slice(0, 120))
  if (!needle) return source.catalog.books.map(({summary: book, editions}) => {
    const language = book.editions[0].language
    const {id} = editions[language]!.chapters[0]
    return {book, language, chapter: {id, title: book.title}}
  })
  const name = nameKey(needle)
  const words = name.split(' ').filter(Boolean)
  const hits: {hit: SearchHit; score: number}[] = []
  for (const {book, language, fields, names, chapters} of await index(source)) {
    const metadata = words.length > 0 && words.every(word => fields.includes(word))
    const subject = metadata && searchKey(book.title).includes(needle) && needle.length > 2
    for (const [index, {chapter, key, heading, headingKey, paragraphs}] of chapters.entries()) {
      const summary = chapter.id === 'sumario'
      const byHeading = !summary && headingKey.includes(needle)
      const title = byHeading || (!summary && key.includes(needle))
      const target = byHeading ? {id: chapter.id, title: heading} : chapter
      const hit = {book, language, chapter: target, next: chapters[index + 1]?.chapter}
      // Um nome exato abre o sumário. Um título exato abre o início do capítulo.
      if (summary && names.includes(name)) {
        hits.push({hit, score: 200})
        continue
      }
      if (!summary && (headingKey === needle || key === needle)) {
        hits.push({hit, score: 150})
        continue
      }
      let score = summary && metadata ? 60 : title ? 50 : 0
      let match
      let best = 0
      for (const p of paragraphs) {
        const offset = p.key.indexOf(needle)
        if (offset < 0) continue
        const weight = p.code ? 2 : p.heading ? 9 : p.text.length < 60 ? 6 : p.text.includes('./') ? 8 : 12
        if (weight > best) {
          best = weight
          match = {anchor: p.anchor, excerpt: excerpt(p.text, offset, needle.length)}
        }
      }
      if (!score && !match) continue
      // Prefer a matching passage from the relevant book over its table of contents.
      if (!summary) score += best + (subject ? 55 : metadata ? 15 : 0)
      hits.push({hit: {...hit, ...match}, score})
    }
  }
  // First visit each island, then offer the remaining chapters in relevance order.
  const first: SearchHit[] = [], more: SearchHit[] = []
  const seen = new Set<string>()
  for (const {hit} of hits.sort((a, b) => b.score - a.score)) {
    const key = hit.book.id + '/' + hit.language
    ;(seen.has(key) ? more : first).push(hit)
    seen.add(key)
  }
  return first.concat(more)
}

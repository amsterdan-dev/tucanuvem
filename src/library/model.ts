export const collections = {
  go: { name: 'Go', directory: 'go' },
  csharp: { name: 'C# e .NET', directory: 'csharp' },
  arquitetura: { name: 'Arquitetura', directory: 'architecture' },
  infraestrutura: { name: 'Infraestrutura', directory: 'infrastructure' },
  ia: { name: 'IA', directory: 'ai' },
  'banco-de-dados': { name: 'Banco de Dados', directory: 'databases' },
} as const

export type Collection = keyof typeof collections

export const languages = {
  'pt-br': 'Português',
  en: 'Inglês',
} as const

export type Language = keyof typeof languages
export const defaultLanguage: Language = 'pt-br'

export interface Chapter {
  id: string
  title: string
}

export interface EditionSummary {
  language: Language
  sections: number
}

export interface BookSummary {
  id: string
  title: string
  authors: string
  project?: string
  edition: string
  publication: string
  collection: Collection
  editions: EditionSummary[]
  cover?: string
}

export interface OutlineHeading {
  id: string
  title: string
  depth: number
}

export interface SearchHit {
  book: BookSummary
  language: Language
  chapter: Chapter
  anchor?: string
  excerpt?: string
  next?: Chapter
}

export interface ReaderData {
  book: BookSummary
  language: Language
  chapters: Chapter[]
  chapter: Chapter
  previous?: Chapter
  next?: Chapter
  otherEditions: { language: Language; chapter: string }[]
  outline: OutlineHeading[]
  html: string
}

export const readerRoute = '/livros/$livro/$idioma/$capitulo' as const

export function readerParams(book: string, language: Language, chapter = 'sumario') {
  return { livro: book, idioma: language, capitulo: chapter }
}

export function readerUrl(book: string, language: Language, chapter: string) {
  return `/livros/${book}/${language}/${chapter}`
}

export function bookImageUrl(book: string, language: Language, file: string) {
  return `/livros/${book}/${language}/imagens/${encodeURIComponent(file)}`
}

export function bookProjectUrl(book: string, language: Language, file: string) {
  return `/livros/${book}/${language}/arquivos/${encodeURIComponent(file)}`
}

export function searchKey(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

import { createServerFn } from '@tanstack/solid-start'
import type { ChapterRequest } from './repository.server'

export const searchBooks = createServerFn({ method: 'GET' })
  .validator((term: string) => typeof term === 'string' ? term.slice(0, 120).trim() : '')
  .handler(async ({ data }) => {
    const { getSource } = await import('./source.server')
    const { searchLibrary } = await import('./search.server')
    return searchLibrary(await getSource(), data)
  })

export const getBooks = createServerFn({ method: 'GET' })
  .handler(async () => {
    const { listBooks } = await import('./repository.server')
    return listBooks()
  })

export const getChapter = createServerFn({ method: 'GET' })
  .validator((input: ChapterRequest) => ({
    book: typeof input?.book === 'string' ? input.book : '',
    language: typeof input?.language === 'string' ? input.language : '',
    chapter: typeof input?.chapter === 'string' ? input.chapter : '',
  }))
  .handler(async ({ data }) => {
    const { readChapter } = await import('./repository.server')
    return readChapter(data)
  })

export const getDefaultEdition = createServerFn({ method: 'GET' })
  .validator((book: string) => typeof book === 'string' ? book : '')
  .handler(async ({ data }) => {
    const { defaultEdition } = await import('./repository.server')
    return defaultEdition(data)
  })

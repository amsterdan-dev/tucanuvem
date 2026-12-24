import { createServerFn } from '@tanstack/solid-start'
import type { ChapterRequest } from './repository.server'

// Both the SSR payload and the RPC response serialize the message of a thrown
// Error. Do not pass on filesystem paths or details of the active volume.
function unavailable(error: unknown): never {
  const code = error instanceof Error && 'code' in error ? error.code : undefined
  console.error('Falha ao consultar o acervo', typeof code === 'string' && /^E[A-Z]+$/.test(code) ? code : '')
  throw new Error('Acervo temporariamente indisponível')
}

export const searchBooks = createServerFn({ method: 'GET' })
  .validator((term: string) => typeof term === 'string' ? term.slice(0, 120).trim() : '')
  .handler(async ({ data }) => {
    const { getSource } = await import('./source.server')
    const { searchLibrary } = await import('./search.server')
    return getSource().then(source => searchLibrary(source, data)).catch(unavailable)
  })

export const getBooks = createServerFn({ method: 'GET' })
  .handler(async () => {
    const { listBooks } = await import('./repository.server')
    return listBooks().catch(unavailable)
  })

export const getChapter = createServerFn({ method: 'GET' })
  .validator((input: ChapterRequest) => ({
    book: typeof input?.book === 'string' ? input.book : '',
    language: typeof input?.language === 'string' ? input.language : '',
    chapter: typeof input?.chapter === 'string' ? input.chapter : '',
  }))
  .handler(async ({ data }) => {
    const { readChapter } = await import('./repository.server')
    return readChapter(data).catch(unavailable)
  })

export const getDefaultEdition = createServerFn({ method: 'GET' })
  .validator((book: string) => typeof book === 'string' ? book : '')
  .handler(async ({ data }) => {
    const { defaultEdition } = await import('./repository.server')
    return defaultEdition(data).catch(unavailable)
  })

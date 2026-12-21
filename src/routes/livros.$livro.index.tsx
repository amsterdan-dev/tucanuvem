import { createFileRoute, notFound, redirect } from '@tanstack/solid-router'
import { readerParams, readerRoute } from '../library/model'
import { getDefaultEdition } from '../library/queries'

export const Route = createFileRoute('/livros/$livro/')({
  async beforeLoad({ params }) {
    const language = await getDefaultEdition({ data: params.livro })
    if (!language) throw notFound()
    throw redirect({ to: readerRoute, params: readerParams(params.livro, language) })
  },
})

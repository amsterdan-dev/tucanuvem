import { createFileRoute, notFound, redirect } from '@tanstack/solid-router'
import { readerRoute } from '../library/model'
import { getDefaultEdition } from '../library/queries'

export const Route = createFileRoute('/livros/$livro/$idioma/')({
  async beforeLoad({ params }) {
    if (!await getDefaultEdition({ data: params.livro })) throw notFound()
    throw redirect({ to: readerRoute, params: { ...params, capitulo: 'sumario' } })
  },
})

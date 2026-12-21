import { createFileRoute, notFound } from '@tanstack/solid-router'
import readingFont from '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2?url'
import { Reader } from '../components/reader'
import { getChapter } from '../library/queries'

export const Route = createFileRoute('/livros/$livro/$idioma/$capitulo')({
  async loader({ params }) {
    const book = await getChapter({
      data: { book: params.livro, language: params.idioma, chapter: params.capitulo },
    })
    if (!book) throw notFound()
    return book
  },
  head: ({ loaderData }) => ({
    links: [{ rel: 'preload', href: readingFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' }],
    meta: [{
      title: loaderData
        ? loaderData.chapter.id === 'sumario'
          ? `${loaderData.book.title} · Tucanuvem`
          : `${loaderData.chapter.title} · ${loaderData.book.title} · Tucanuvem`
        : 'Tucanuvem',
    }],
  }),
  component: ChapterPage,
})

function ChapterPage() {
  const data = Route.useLoaderData()
  return <Reader data={data()} />
}

import { createFileRoute } from '@tanstack/solid-router'
import { Catalog } from '../components/catalog'
import type { CatalogSearch } from '../components/catalog-filters'
import { categories, type Category } from '../library/categories'
import { collections, type Collection } from '../library/model'
import { getBooks } from '../library/queries'

export const Route = createFileRoute('/')({
  validateSearch: (raw): CatalogSearch & { lista?: never; salvos?: never } => {
    const categoria = (Object.keys(categories) as Category[]).find(key => key === raw.categoria)
    const colecao = categoria ? undefined : (Object.keys(collections) as Collection[]).find(key => key === raw.colecao)
    const lendo = !categoria && !colecao && raw.lendo === true
    return {
      lendo: lendo || undefined,
      favoritos: !categoria && !colecao && !lendo && (raw.favoritos === true || raw.salvos === true) || undefined,
      salvos: undefined, // Migrate existing links to the favorites filter.
      ordem: raw.ordem === 'alfabetica' || raw.ordem === 'recentes' || raw.ordem === 'projeto' ? raw.ordem : undefined,
      lista: undefined, // Strip the retired layout flag from bookmarked URLs.
      q: typeof raw.q === 'string' ? raw.q.slice(0, 120) : undefined,
      categoria,
      colecao,
      idioma: raw.idioma === 'pt-br' || raw.idioma === 'en' ? raw.idioma : undefined,
    }
  },
  loader: () => getBooks(),
  component: LibraryPage,
})

function LibraryPage() {
  const books = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return <Catalog books={books()} search={search()} update={(patch) => {
    void navigate({
      search: previous => ({ ...previous, ...patch }), replace: true, resetScroll: false,
    })
  }} />
}

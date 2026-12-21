import { createFileRoute } from '@tanstack/solid-router'
import { Catalog } from '../components/catalog'
import type { CatalogSearch } from '../components/catalog-filters'
import { categories, type Category } from '../library/categories'
import { collections, type Collection } from '../library/model'
import { usePreferences } from '../components/preferences'
import { getBooks } from '../library/queries'

export const Route = createFileRoute('/')({
  validateSearch: (raw): CatalogSearch => {
    const categoria = (Object.keys(categories) as Category[]).find(key => key === raw.categoria)
    const colecao = categoria ? undefined : (Object.keys(collections) as Collection[]).find(key => key === raw.colecao)
    return {
      salvos: !categoria && !colecao && raw.salvos === true || undefined,
      ordem: raw.ordem === 'recentes' || raw.ordem === 'projeto' ? raw.ordem : undefined,
      lista: raw.lista === true || undefined,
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
  const prefs = usePreferences()
  return <Catalog books={books()} search={search()} update={(patch) => {
    void navigate({
      search: previous => ({ ...previous, ...patch }), replace: true, resetScroll: false,
      viewTransition: prefs.moving() && 'lista' in patch,
    })
  }} />
}

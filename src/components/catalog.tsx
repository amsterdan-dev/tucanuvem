import { Button } from '@kobalte/core/button'
import { Bookmark, ChevronDown, Heart, ListOrdered, SearchX } from 'lucide-solid'
import { spring } from 'motion'
import { createMemo, For, Show } from 'solid-js'
import { categories } from '../library/categories'
import { collections, type BookSummary } from '../library/model'
import { BookCard } from './book-card'
import { LanguageFilter, CatalogSearchField, type CatalogSearch } from './catalog-filters'
import { Forest } from './forest'
import { categoryOptions, type Filter } from './category-options'
import { CategoryPicker } from './category-picker'
import { usePreferences } from './preferences'
import { PaperShapes } from './paper-scene'
import { useShelfKeyboard } from './shelf-keyboard'
import { useShelfMotion } from './shelf-motion'

// Sample once for the whole shelf. CSS can reverse the spring mid-flight.
const unfold = spring({ keyframes: [0, 1], duration: 680, bounce: .32 }).toString()

export function Catalog(props: { books: BookSummary[]; search: CatalogSearch; update: (patch: Partial<CatalogSearch>) => void }) {
  const prefs = usePreferences()
  let shelf!: HTMLDivElement
  const idiomas = createMemo(() => new Set(props.books.flatMap(book => book.editions.map(e => e.language))))
  const reading = (id: string) => !!prefs.progress(id)?.place
  const options = createMemo(() => categoryOptions(props.books, props.search, prefs.favorite, reading))
  const selected = (): Filter | undefined => props.search.lendo ? 'lendo' : props.search.favoritos ? 'favoritos'
    : props.search.categoria ?? (props.search.colecao ? undefined : 'todas')
  const results = createMemo(() => {
    const { colecao } = props.search
    if (colecao) return options()[0].books.filter(book => book.collection === colecao)
    return options().find(option => option.key === selected())!.books
  })
  function choose(key: Filter) {
    props.update({
      categoria: key === 'todas' || key === 'favoritos' || key === 'lendo' ? undefined : key,
      favoritos: key === 'favoritos' || undefined,
      lendo: key === 'lendo' || undefined,
      colecao: undefined,
    })
  }
  const keyboard = useShelfKeyboard(() => shelf, results)
  const displayed = useShelfMotion(() => shelf, results)
  const personal = () => props.search.favoritos || props.search.lendo
  const emptyShelf = () => personal() && !props.books.some(b => props.search.lendo ? reading(b.id) : prefs.favorite(b.id))
  const collectionName = () => {
    if (props.search.lendo) return 'Lendo'
    if (props.search.favoritos) return 'Favoritos'
    if (props.search.colecao) return collections[props.search.colecao].name
    if (props.search.categoria) return categories[props.search.categoria]
    return props.search.q ? 'Resultados' : 'Todos os livros'
  }

  return (
    <main id="conteudo" class="catalog" tabIndex={-1}>
      <header class="catalog-masthead">
        <Forest />
        <div class="page-width">
          <div class="catalog-intro">
            <h1 tabIndex={-1}>Biblioteca<svg class="spark" viewBox="0 0 60 68" aria-hidden="true">
              <path fill="#ffd458" d="M20 15Q22 39 40 41Q22 44 20 67Q17 44 0 41Q17 38 20 15M45 0Q47 14 57 16Q47 18 45 31Q43 18 33 16Q43 14 45 0"/>
            </svg></h1>
            <p>Livros de engenharia de software em português, com projetos práticos e acesso livre.</p>
          </div>
        </div>
      </header>
      <section class="catalog-results page-width" id="acervo" aria-labelledby="shelf-title">
        <div class="shelf-heading">
          <div class="shelf-title">
            <h2 tabIndex={-1} id="shelf-title">{collectionName()}</h2>
            <span role="status" aria-atomic="true">
              <span class="visually-hidden">{collectionName()}, </span>
              {results().length}<span class="visually-hidden">{results().length === 1 ? ' livro' : ' livros'}</span>
            </span>
          </div>
          <CategoryPicker options={options()} selected={selected()} choose={choose} />
          <CatalogSearchField value={props.search} change={props.update} enterResults={keyboard.enter} />
          <label class="sorting">
            <ListOrdered size={18} aria-hidden="true" />
            <select aria-label="Ordenar livros"
              onChange={event => props.update({ordem: (event.currentTarget.value || undefined) as CatalogSearch['ordem']})}>
              <option value="" selected={!props.search.ordem}>Ordem de leitura</option>
              <option value="alfabetica" selected={props.search.ordem === 'alfabetica'}>Ordem alfabética</option>
              <option value="recentes" selected={props.search.ordem === 'recentes'}>Mais recentes</option>
              <option value="projeto" selected={props.search.ordem === 'projeto'}>Por projeto</option>
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
        </div>
        <LanguageFilter idiomas={idiomas()} value={props.search} change={props.update} />
        <PaperShapes />
        <span id="shelf-help" hidden>Use as setas para percorrer os livros. Enter abre o livro. Escape volta aos filtros.</span>
        <span id="shelf-not-favorite" hidden>Espaço para adicionar aos favoritos.</span>
        <span id="shelf-favorite" hidden>Favorito. Espaço para remover dos favoritos.</span>
        <span class="visually-hidden" role="status">{keyboard.notice()}</span>
        <div ref={shelf} class="book-list" style={{ '--unfold': unfold }}
          role="toolbar" aria-label="Livros" aria-describedby="shelf-help" aria-orientation="vertical"
          onKeyDown={keyboard.navigate} onFocusIn={keyboard.remember}>
          <For each={displayed()}>{(book, index) => (
            <BookCard book={book} search={props.search} eager={index() < 6} index={index()}
              current={book === keyboard.current()} announce={keyboard.setNotice}/>
          )}</For>
        </div>
        <div class="shelf-hints" aria-hidden="true">
          <span><kbd>← ↑ ↓ →</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span>
          <span><kbd>Espaço</kbd> {prefs.favorite(keyboard.current()?.id) ? 'remover dos favoritos' : 'favoritar'}</span>
          <span><kbd>Esc</kbd> filtros</span>
        </div>
        <Show when={!results().length && (prefs.ready() || !personal())}>
          <div class="catalog-empty">
            <Show when={emptyShelf()} fallback={<>
              <SearchX size={32} aria-hidden="true" />
              <h3>Nenhum livro encontrado</h3>
              <p>Tente outra busca ou mude os filtros.</p>
            </>}>
              <Show when={props.search.lendo} fallback={<>
                <Heart size={32} aria-hidden="true" />
                <h3>Você ainda não tem favoritos</h3>
                <p>Use o coração para adicionar livros aos favoritos neste navegador.</p>
              </>}>
                <Bookmark size={32} aria-hidden="true" />
                <h3>Você ainda não marcou uma parada</h3>
                <p>Use o marcador ao lado de um parágrafo para continuar a leitura por aqui.</p>
              </Show>
            </Show>
            <Button class="outline-button" onClick={() => {
              shelf.parentElement?.querySelector<HTMLElement>('.category-trigger')?.focus()
              props.update({ q: undefined, categoria: undefined, colecao: undefined, idioma: undefined, favoritos: undefined, lendo: undefined })
            }}>{emptyShelf() ? 'Ver todos os livros' : 'Limpar filtros'}</Button>
          </div>
        </Show>
      </section>
    </main>
  )
}

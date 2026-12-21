import { Button } from '@kobalte/core/button'
import { ArrowDownAZ, Bookmark, ChevronDown, LayoutGrid, List, SearchX } from 'lucide-solid'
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
  let grid!: HTMLDivElement
  const idiomas = createMemo(() => new Set(props.books.flatMap(book => book.editions.map(e => e.language))))
  const options = createMemo(() => categoryOptions(props.books, props.search, prefs.saved))
  const selected = (): Filter | undefined => props.search.salvos ? 'salvos'
    : props.search.categoria ?? (props.search.colecao ? undefined : 'todas')
  const results = createMemo(() => {
    const { colecao } = props.search
    if (colecao) return options()[0].books.filter(book => book.collection === colecao)
    return options().find(option => option.key === selected())!.books
  })
  function choose(key: Filter) {
    props.update({
      categoria: key === 'todas' || key === 'salvos' ? undefined : key,
      salvos: key === 'salvos' || undefined,
      colecao: undefined,
    })
  }
  const keyboard = useShelfKeyboard(() => grid, results)
  const displayed = useShelfMotion(() => grid, results, () => !!props.search.lista)
  const onlySaved = () => props.search.salvos
  const emptyShelf = () => onlySaved() && !props.books.some(b => prefs.saved(b.id))
  const collectionName = () => {
    if (onlySaved()) return 'Livros salvos'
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
            <CatalogSearchField value={props.search} change={props.update} enterResults={keyboard.enter} />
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
          <div class="shelf-controls">
            <label class="sorting">
              <ArrowDownAZ size={18} aria-hidden="true" />
              <select aria-label="Ordenar livros"
                onChange={event => props.update({ordem: (event.currentTarget.value || undefined) as CatalogSearch['ordem']})}>
                <option value="" selected={!props.search.ordem}>Ordem alfabética</option>
                <option value="recentes" selected={props.search.ordem === 'recentes'}>Mais recentes</option>
                <option value="projeto" selected={props.search.ordem === 'projeto'}>Por projeto</option>
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </label>
            <div class="view-switch" role="group" aria-label="Visualização">
              <button type="button" aria-label="Ver em grade" title="Grade" aria-pressed={!props.search.lista}
                onClick={() => props.update({lista: undefined})}><LayoutGrid size={19}/></button>
              <button type="button" aria-label="Ver em lista" title="Lista" aria-pressed={!!props.search.lista}
                onClick={() => props.update({lista: true})}><List size={20}/></button>
            </div>
          </div>
        </div>
        <LanguageFilter idiomas={idiomas()} value={props.search} change={props.update} />
        <PaperShapes list={!!props.search.lista} />
        <span id="shelf-help" hidden>Use as setas para percorrer os livros. Enter abre o livro. Escape volta aos filtros.</span>
        <span id="shelf-unsaved" hidden>Espaço para salvar.</span>
        <span id="shelf-saved" hidden>Salvo. Espaço para remover dos salvos.</span>
        <span class="visually-hidden" role="status">{keyboard.notice()}</span>
        <div ref={grid} class="book-grid" style={{ '--unfold': unfold }} classList={{ 'as-list': !!props.search.lista }}
          role="toolbar" aria-label="Livros" aria-describedby="shelf-help" aria-orientation={props.search.lista ? 'vertical' : 'horizontal'}
          onKeyDown={keyboard.navigate} onFocusIn={keyboard.remember}>
          <For each={displayed()}>{(book, index) => (
            <BookCard book={book} search={props.search} eager={index() < 6} index={index()}
              current={book === keyboard.current()} announce={keyboard.setNotice}/>
          )}</For>
        </div>
        <div class="shelf-hints" aria-hidden="true">
          <span><kbd>← ↑ ↓ →</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span>
          <span><kbd>Espaço</kbd> {prefs.saved(keyboard.current()?.id) ? 'remover' : 'salvar'}</span>
          <span><kbd>Esc</kbd> filtros</span>
        </div>
        <Show when={!results().length && (prefs.ready() || !onlySaved())}>
          <div class="catalog-empty">
            <Show when={emptyShelf()} fallback={<SearchX size={32} aria-hidden="true" />}><Bookmark size={32} aria-hidden="true" /></Show>
            <h3>{emptyShelf() ? 'Você ainda não salvou livros' : 'Nenhum livro encontrado'}</h3>
            <p>{emptyShelf() ? 'Use o marcador em uma capa para salvar o livro neste navegador.' : 'Tente outra busca ou mude os filtros.'}</p>
            <Button class="outline-button" onClick={() => {
              grid.parentElement?.querySelector<HTMLElement>('.category-trigger')?.focus()
              props.update({ q: undefined, categoria: undefined, colecao: undefined, idioma: undefined, salvos: undefined })
            }}>{emptyShelf() ? 'Ver todos os livros' : 'Limpar filtros'}</Button>
          </div>
        </Show>
      </section>
    </main>
  )
}

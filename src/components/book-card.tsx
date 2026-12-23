import { Link, useLocation } from '@tanstack/solid-router'
import { ArrowUpRight, Bookmark, BookOpen, CircleCheck, Heart } from 'lucide-solid'
import { animate, inView } from 'motion'
import { onCleanup, createEffect, Show } from 'solid-js'
import { categories, categoriesFor } from '../library/categories'
import { defaultLanguage, readerParams, readerRoute, type BookSummary } from '../library/model'
import type { CatalogSearch } from './catalog-filters'
import { usePreferences } from './preferences'
import { fauna } from './fauna'
import { PaperScene } from './paper-scene'
import { ListLandscape } from './paper/river'

export function FavoriteBook(props: { book: BookSummary; label?: boolean; announce?: (message: string) => void }) {
  const prefs = usePreferences()
  const favorite = () => prefs.favorite(props.book.id)
  const action = () => favorite() ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
  return (
    <button class="favorite-book" type="button" aria-label={action() + ' — ' + props.book.title} aria-pressed={favorite()}
      tabIndex={!props.label && prefs.ready() ? -1 : undefined}
      title={action()} onClick={e => {
        prefs.toggleFavorite(props.book.id)
        props.announce?.(props.book.title + (favorite() ? ' foi adicionado aos favoritos.' : ' foi removido dos favoritos.'))
        if (prefs.moving()) animate(e.currentTarget, { scale: [1, .85, 1.12, 1] }, {duration: .36})
      }}>
      <Heart size={19} fill={favorite() ? 'currentColor' : 'none'} aria-hidden="true"/>
      <Show when={props.label}>
        <span class="favorite-label" aria-hidden="true"><span>Favoritar</span><span>Favorito</span></span>
      </Show>
    </button>
  )
}

export function BookCard(props: {
  book: BookSummary; search: CatalogSearch; eager: boolean; index: number
  current: boolean; announce: (message: string) => void
}) {
  const prefs = usePreferences()
  const shelfKey = useLocation({select: location => location.state.shelfKey || location.state.__TSR_key || location.href})
  const landing = useLocation({ select: location => location.state.returningBook === props.book.id })
  let item!: HTMLDivElement
  const edition = () => props.book.editions.find(({ language }) => language === (props.search.idioma ?? defaultLanguage))
    ?? props.book.editions[0]
  const progress = () => prefs.progress(props.book.id)
  const place = () => progress()?.place
  const language = () => place()?.language ?? edition().language
  const art = () => fauna(props.book.project)
  let seen = false
  createEffect(() => {
    if (seen || !prefs.moving()) return
    // CSS already started the entrance at first paint. Only defer unseen rows.
    if (landing() || item.dataset.flight || item.getBoundingClientRect().top < window.innerHeight + 32) {
      seen = true
      return
    }
    item.setAttribute('data-waiting', '')
    const stop = inView(item, () => {
      seen = true
      item.removeAttribute('data-waiting')
    })
    onCleanup(() => {
      stop()
      item.removeAttribute('data-waiting')
    })
  })

  return (
    <div ref={item} class="volume" data-book={props.book.id} style={{'--volume': art().color, '--entry-delay': (props.index % 5) * 55 + 'ms'}}>
      <Link to={readerRoute} params={readerParams(props.book.id, language(), place()?.chapter)}
        hash={place()?.anchor} hashScrollIntoView={{block: 'center', behavior: 'instant'}}
        class="book-card" viewTransition={prefs.moving()}
        state={{shelf: { search: props.search, key: shelfKey() }}}
        tabIndex={prefs.ready() ? (props.current ? 0 : -1) : undefined}
        aria-keyshortcuts="Space" aria-describedby={prefs.favorite(props.book.id) ? 'shelf-favorite' : 'shelf-not-favorite'}>
        <div class="book-card-art" data-landing={landing() ? '' : undefined}
          style={{'--cover-name': 'cover-' + props.book.id}} aria-hidden="true">
          <Show when={props.book.cover} fallback={<BookOpen size={42}/>}>
            {(src) => (
              <div class="binding">
                <div class="sheets" />
                <PaperScene project={art().scene} />
                <div class="jacket">
                  <img class="book-card-cover" width="1024" height="1536" src={src()} alt="" loading={props.eager || landing() ? 'eager' : 'lazy'} decoding="async" />
                </div>
              </div>
            )}
          </Show>
        </div>
        <div class="book-card-body">
          <h3>{props.book.title}</h3>
          <Show when={props.book.project}>{project => <p>Projeto {project()}</p>}</Show>
          <Show when={props.book.authors}>{authors => <p>{authors()}</p>}</Show>
          <div class="book-card-meta">
            <span>{categoriesFor(props.book).map(key => categories[key]).join(' · ')}</span>
            <span>{props.book.edition} · {props.book.publication.slice(0, 4)}</span>
            <span>{props.search.idioma ? edition().language.toUpperCase() : props.book.editions.map(({ language }) => language.toUpperCase()).join(' / ')}</span>
            <Show when={place()}>
              <span><Bookmark size={14} fill="currentColor" aria-hidden="true" /> Lendo</span>
            </Show>
            <Show when={progress()?.completed}>
              <span><CircleCheck size={15} aria-hidden="true" /> Concluído</span>
            </Show>
          </div>
        </div>
        <span class="visually-hidden">{place() ? 'Retomar leitura no marcador' : 'Abrir edição'} em {language() === 'en' ? 'inglês' : 'português'}.</span>
        <ArrowUpRight class="open-volume" aria-hidden="true"/>
        <ListLandscape/>
      </Link>
      <FavoriteBook book={props.book} announce={props.announce} />
    </div>
  )
}

import { Link, useLocation, useNavigate, useRouter, type HistoryState } from '@tanstack/solid-router'
import { ArrowLeft, ArrowRight, ArrowUp, Bookmark, CircleCheck, Languages } from 'lucide-solid'
import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js'

import { languages, readerParams, readerRoute, type ReaderData } from '../library/model'
import { ChapterMap } from './chapter-map'
import { ChapterContent } from './chapter-content'
import { ChapterOutline } from './chapter-outline'
import { fauna } from './fauna'
import { Forest } from './forest'
import { focusLink, plainKey, skipId } from './keyboard'
import { FavoriteBook } from './book-card'
import { usePreferences } from './preferences'
import { ReadingDay } from './reading-day'
import { useReadingMotion } from './reading-motion'
import { chapterAnchor, focusParagraph, markedParagraph, resumeFragment, type ReadingPlace } from './reading-state'

function useShelfOrigin() {
  const router = useRouter()
  const shelf = useLocation({select: location => location.state.shelf})
  const [restored, setRestored] = createSignal<HistoryState['shelf']>()
  onMount(() => {
    // SSR cannot see the per-tab history state on a reload.
    setRestored(window.history.state?.shelf ?? shelf())
    function preserveOrigin() {
      // Native #section links create a history entry without the reader's state.
      const origin = shelf() ?? restored()
      if (origin && !window.history.state?.shelf) {
        router.history.replace(location.pathname + location.search + location.hash, { shelf: origin })
      }
    }
    window.addEventListener('hashchange', preserveOrigin)
    onCleanup(() => window.removeEventListener('hashchange', preserveOrigin))
  })
  return restored
}

export function Reader(props: { data: ReaderData }) {
  const navigate = useNavigate()
  const origin = useShelfOrigin()
  const prefs = usePreferences()
  const data = () => props.data
  const book = () => data().book
  const locale = () => data().language === 'pt-br' ? 'pt-BR' : 'en'
  const summary = () => data().chapter.id === 'sumario'
  const progress = () => prefs.progress(book().id)
  const completed = () => progress()?.completed ?? false
  const place = () => progress()?.place
  const [chapterBody, setChapterBody] = createSignal<HTMLDivElement>()
  const [resumeError, setResumeError] = createSignal('')
  createEffect(() => {
    const mark = place()
    const body = chapterBody()
    setResumeError('')
    if (!mark || !body) return
    if (!book().editions.some(edition => edition.language === mark.language)) {
      setResumeError('A edição marcada não está mais disponível.')
    } else if (mark.language === data().language && !data().chapters.some(chapter => chapter.id === mark.chapter)) {
      setResumeError('O capítulo marcado não está mais disponível.')
    } else if (chapterAnchor(data(), mark) && !markedParagraph(body, mark)) {
      setResumeError('O parágrafo mudou. Marque uma nova parada neste livro.')
    }
  })
  const fragment = useLocation({ select: location => location.hash })
  createEffect(() => {
    if (!prefs.ready() || !summary() || fragment() !== resumeFragment || !chapterBody()) return
    const mark = place()
    if (mark && mark.language === data().language && data().chapters.some(c => c.id === mark.chapter)) {
      if (mark.chapter !== 'sumario') return resume(mark, true)
      resume(mark)
    }
    // A shared link without a matching local bookmark stays on the summary.
    void navigate({ to: '.', hash: '', replace: true, resetScroll: false })
  })
  function resume(mark: ReadingPlace, replace = false) {
    if (!chapterAnchor(data(), mark)) {
      void navigate({
        to: readerRoute, params: readerParams(book().id, mark.language, mark.chapter),
        state: { shelf: origin(), resume: { book: book().id, place: mark } },
        hash: mark.anchor, hashScrollIntoView: false, replace,
      })
      return
    }
    const body = chapterBody()
    const target = body && markedParagraph(body, mark)
    if (target) focusParagraph(target)
  }
  const chapterCount = () => {
    const total = book().editions.find(e => e.language === data().language)?.sections ?? 0
    return total === 1 ? '1 capítulo' : `${total} capítulos`
  }
  const canReturnCover = () => prefs.moving() && !!book().cover && !!origin()
    && (!origin()?.search.favoritos || prefs.favorite(book().id))
    && (!origin()?.search.lendo || !!place())
  // The rendered Markdown contains native anchors rather than router links.
  function followChapter(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest('a')
    if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin) return
    if (link.pathname === location.pathname || !link.pathname.startsWith('/livros/' + book().id + '/')) return
    const [, , , language, chapter, extra] = link.pathname.split('/')
    if (!chapter || extra || (language !== 'pt-br' && language !== 'en')) return
    event.preventDefault()
    void navigate({href: link.pathname + link.search + link.hash, state: true})
  }

  let reader!: HTMLElement
  const showTop = useReadingMotion(() => reader, data, chapterBody)
  function readingKeys(event: KeyboardEvent) {
    if (!plainKey(event) || !(event.target instanceof HTMLElement) || event.target.closest('dialog')) return
    if (event.key === 'Escape' && event.target.closest('.reading-pane, .chapter-heading h1')) {
      const toggle = reader.querySelector<HTMLElement>('.outline-toggle')
      const target = toggle?.offsetWidth ? toggle : reader.querySelector<HTMLElement>('#chapter-sections a[tabindex="0"]')
      event.preventDefault()
      focusLink(target ?? reader.querySelector<HTMLElement>('.map-button')!)
    } else if (event.target.matches('.pagination-link') && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const target = reader.querySelector<HTMLElement>(event.key === 'ArrowRight' ? '.pagination-link.next' : '.pagination-link:not(.next)')
      event.preventDefault()
      if (target) focusLink(target)
    }
  }
  return (
    <main tabIndex={-1} id={skipId('conteudo', data().html)} class="reader" classList={{'is-summary': summary()}} ref={reader} onKeyDown={readingKeys}
      data-reader-ready={prefs.ready() ? '' : undefined}
      style={{'--volume': fauna(book().project).color}}>
      <div class="reading-progress" aria-hidden="true"><div /></div>
      <header class="chapter-sky">
        <Forest reader />
        <div class="chapter-heading page-width">
          <div class="chapter-intro">
            <Link to="/" class="reader-return" search={origin()?.search ?? {}}
              state={{ shelfKey: origin()?.key, returningBook: origin() ? book().id : undefined }} replace
              viewTransition={canReturnCover() && { types: ['shelf-return'] }}>
              <ArrowLeft size={17} aria-hidden="true" /> Voltar
            </Link>
            <h1 tabIndex={-1} lang={locale()}>{data().chapter.title}</h1>
            <p class="document-edition">
              <Show when={!summary()}>{book().title} · </Show>
              <Show when={summary() && book().project}>Projeto {book().project} · </Show>
              <Show when={summary() && book().authors}>{book().authors} · </Show>
              {book().edition} · {book().publication.slice(0, 4)}
              <Show when={summary()}> · {chapterCount()}</Show>
            </p>
            <div class="reader-actions">
              <Show when={!resumeError() && place()} fallback={
                <Show when={summary() && data().next}>{chapter =>
                  <Link to={readerRoute} state={true} params={readerParams(book().id, data().language, chapter().id)} class="start-reading" viewTransition>
                    Começar a ler <ArrowRight size={18} aria-hidden="true" />
                  </Link>}
                </Show>
              }>{mark =>
                <button type="button" class="start-reading" title="Voltar à última parada" onClick={() => void resume(mark())}>
                  Retomar leitura <Bookmark size={17} fill="currentColor" aria-hidden="true" />
                </button>}
              </Show>
              <ChapterMap data={data()} />
              <FavoriteBook book={book()} label />
              <button type="button" class="complete-book" aria-pressed={completed()}
                title={completed() ? 'Desmarcar livro concluído' : 'Marcar livro como concluído'}
                aria-label="Livro concluído" onClick={() => prefs.toggleProgress(book().id, 'completed')}>
                <CircleCheck size={20} aria-hidden="true" /><span>Concluído</span>
              </button>
            </div>
            <Show when={!!resumeError() && place()}>{mark =>
              <p role="alert">{resumeError()}{' '}
                <button class="outline-button" type="button" onClick={() => {
                  prefs.toggleProgress(book().id, mark())
                  reader.querySelector('h1')?.focus({preventScroll: true})
                }}>Remover marcador</button>
              </p>}
            </Show>
          </div>
          <Show when={book().cover}>{cover =>
            <div class="summary-cover" style={{'view-transition-name': 'cover-' + book().id}}>
              <img src={cover()} alt="" width="1024" height="1536" decoding="async" draggable="false" />
            </div>}
          </Show>
        </div>
      </header>

      <div class="reader-width">
        <div class="reader-languages" role="group" aria-label="Idioma da edição">
          <Languages size={16} aria-hidden="true" />
          <span>{languages[data().language]}</span>
          <For each={data().otherEditions}>{edition => (
            <Link to={readerRoute} state={true} params={readerParams(book().id, edition.language, edition.chapter)}>{languages[edition.language]}</Link>
          )}</For>
        </div>
        <div class="reader-layout">
          <aside class="outline-sidebar" aria-label="Índice do capítulo" aria-hidden={data().outline.length < 2 || undefined}>
            <ReadingDay />
            <Show when={data().outline.length > 1}>
              <ChapterOutline headings={data().outline} body={chapterBody()} />
            </Show>
          </aside>
          <div class="reading-pane">
            <article lang={locale()} class="book-document" aria-label="Texto do capítulo" tabIndex={-1} onClick={followChapter}>
              <ChapterContent data={data()} bodyRef={setChapterBody} />
            </article>
            <nav class="chapter-pagination" id={skipId('navegacao', data().html)} aria-label="Capítulo anterior ou próximo">
              <Show when={data().previous}>{chapter => (
                <Link to={readerRoute} state={true} params={readerParams(book().id, data().language, chapter().id)} class="pagination-link" viewTransition>
                  <span><ArrowLeft size={16} /> Anterior</span>
                  <strong>{chapter().title}</strong>
                </Link>
              )}</Show>
              <Show when={data().next}>{chapter => (
                <Link to={readerRoute} state={true} params={readerParams(book().id, data().language, chapter().id)} class="pagination-link next" viewTransition>
                  <span>Próximo <ArrowRight size={16} /></span>
                  <strong>{chapter().title}</strong>
                </Link>
              )}</Show>
            </nav>
          </div>
        </div>
      </div>
      <button type="button" aria-label="Voltar ao início do capítulo" class="back-top" hidden={!showTop()}
        onClick={() => {
          reader.querySelector('h1')?.focus({preventScroll: true})
          window.scrollTo({top: 0})
        }}><ArrowUp size={20}/></button>
    </main>
  )
}

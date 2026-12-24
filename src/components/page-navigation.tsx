import { useLocation, useMatch, useRouter } from '@tanstack/solid-router'
import { onCleanup, onMount, Show } from 'solid-js'
import { readerRoute } from '../library/model'
import { focusLink, skipId } from './keyboard'
import { focusParagraph, markedParagraph, resumePlace } from './reading-state'

interface Origin {
  link?: { href: string; index: number }
  book?: string
  passage?: string
  pagination?: 'previous' | 'next'
}

// When the next chapter is reloaded the router keeps its scroll history, but
// our in-memory focus history is lost. Keep just IDs for recent visits in this tab.
function focusHistory() {
  const origins = new Map<string, Origin>()
  const storageKey = 'tucanuvem-navigation'
  const limit = 50
  try {
    const data = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(data)) for (const item of data.slice(-limit)) {
      if (!Array.isArray(item) || typeof item[0] !== 'string') continue
      const [key, book, passage, pagination] = item
      origins.set(key, {
        book: typeof book === 'string' ? book : undefined,
        passage: typeof passage === 'string' ? passage : undefined,
        pagination: pagination === 'previous' || pagination === 'next' ? pagination : undefined,
      })
    }
  } catch { /* Storage is optional. */ }
  function save() {
    const entries = Array.from(origins).slice(-limit).map(([key, item]) =>
      [key, item.book, item.passage, item.pagination])
    try { sessionStorage.setItem(storageKey, JSON.stringify(entries)) } catch { /* In-memory only. */ }
  }
  window.addEventListener('pagehide', save)
  onCleanup(() => window.removeEventListener('pagehide', save))
  return origins
}

// Distinguish a return to a history entry from a fresh visit to the same URL.
// Keep only references to destinations, never detached chapters or their DOM.
export function PageNavigation() {
  const router = useRouter()
  const path = useLocation({ select: location => location.pathname })
  const html = useMatch({ from: readerRoute, shouldThrow: false, select: match => match.loaderData?.html })
  onMount(() => {
    const origins = focusHistory()
    const linksTo = (href: string) => Array.from(document.querySelectorAll<HTMLAnchorElement>('main a[href], .site-footer a[href]'))
      .filter(link => link.href === href && !link.closest('[inert]'))
    onCleanup(router.subscribe('onBeforeNavigate', ({ fromLocation, pathChanged, hashChanged }) => {
      const key = fromLocation?.state.__TSR_key
      if (!key || (!pathChanged && !hashChanged)) return
      const focus = document.querySelector('[data-map-origin]') ?? document.activeElement
      // Even a departure by shortcut is a history entry. Returning to it must
      // preserve the scroll position instead of replaying the original resume.
      origins.delete(key)
      origins.set(key, {
        link: focus instanceof HTMLAnchorElement && focus.closest('main, .site-footer')
          ? {href: focus.href, index: linksTo(focus.href).indexOf(focus)} : undefined,
        book: focus?.closest<HTMLElement>('[data-book]')?.dataset.book,
        passage: focus?.closest('.book-document .markdown-body [id][tabindex]')?.id,
        pagination: focus?.matches('.pagination-link') ? (focus.matches('.next') ? 'next' : 'previous') : undefined,
      })
    }))
    onCleanup(router.subscribe('onRendered', ({ fromLocation, toLocation, pathChanged, hashChanged }) => {
      if (!fromLocation) return
      const { state, hash } = toLocation
      const origin = state.__TSR_key ? origins.get(state.__TSR_key) : undefined
      // A new fragment has its own focus behavior. Only restore a known visit.
      if (!pathChanged && !(hashChanged && origin)) return
      const link = origin?.link && linksTo(origin.link.href)[origin.link.index]
      const mark = !origin && resumePlace(toLocation)
      if (mark) {
        const body = document.querySelector('.book-document .markdown-body')
        const paragraph = body && markedParagraph(body, mark)
        if (paragraph) focusParagraph(paragraph)
        else {
          document.querySelector<HTMLElement>('main h1')?.focus({preventScroll: true})
          window.scrollTo({top: 0, behavior: 'instant'})
        }
        if (paragraph?.id !== hash) {
          const fragment = paragraph ? '#' + paragraph.id : ''
          void router.navigate({
            href: toLocation.pathname + toLocation.searchStr + fragment,
            state: { shelf: state.shelf }, replace: true, resetScroll: false, hashScrollIntoView: false,
          })
        }
        return
      }
      // Marking another paragraph changes the href of the same shelf card.
      const book = origin?.book ?? state.returningBook
      let card = book && document.querySelector<HTMLElement>(`[data-book="${CSS.escape(book)}"]:not([inert]) .book-card`)
      // Removing a favorite or the last bookmark can take the current book
      // out of a filtered shelf. Keep the same row, or the new last one.
      const position = fromLocation.state.shelf?.position
      if (book && !card && position !== undefined && toLocation.pathname === '/') {
        const cards = document.querySelectorAll<HTMLElement>('.volume:not([inert]) .book-card')
        card = cards[Math.min(position, cards.length - 1)]
      }
      const passage = origin?.passage && document.querySelector<HTMLElement>(
        `.book-document .markdown-body #${CSS.escape(origin.passage)}`,
      )
      const anchor = !origin && hash && document.getElementById(hash)
      const pagination = origin?.pagination && document.querySelector<HTMLElement>(
        origin.pagination === 'next' ? '.pagination-link.next' : '.pagination-link:not(.next)',
      )
      const target = link || card || passage || pagination || anchor ||
        ((book || origin) && document.querySelector<HTMLElement>('.catalog-empty button, .book-card[tabindex="0"]')) ||
        document.querySelector<HTMLElement>('main h1')
      if (!target || document.querySelector('.map-panel')) return
      if (fromLocation.pathname === '/' && target === anchor && target instanceof HTMLParagraphElement) {
        return focusParagraph(target)
      }
      target.focus({ preventScroll: true })
      // The router restores scroll independently. A removed bookmark can leave
      // the fallback action outside the restored viewport.
      if (target.matches('.catalog-empty button:focus-visible')) {
        target.scrollIntoView({block: 'nearest', behavior: 'instant'})
      }
    }))
  })
  function skip(event: MouseEvent, selector: string) {
    const target = document.querySelector<HTMLElement>(selector)
    if (!target || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    if (target.matches('article')) {
      target.focus({ preventScroll: true })
      target.scrollIntoView({block: 'start', behavior: 'instant'})
    } else focusLink(target)
  }
  return (
    <Show when={path().startsWith('/livros/')} fallback={
      <>
        <a class="skip-link" href="#conteudo" onClick={event => skip(event, 'main h1')}>Ir para o conteúdo</a>
        <Show when={path() === '/'}>
          <a class="skip-link" href="#acervo" onClick={event =>
            skip(event, '.book-card[tabindex="0"], .catalog-empty button')}>Ir para os livros</a>
        </Show>
      </>
    }>
      <a class="skip-link" href={'#' + skipId('conteudo', html())} onClick={event => skip(event, '.book-document, .message-page h1')}>Ir para o conteúdo</a>
      <a class="skip-link" href={'#' + skipId('navegacao', html())} onClick={event => skip(event, '.pagination-link')}>Ir para os capítulos vizinhos</a>
    </Show>
  )
}

import { useLocation, useRouter } from '@tanstack/solid-router'
import { onCleanup, onMount, Show } from 'solid-js'
import { focusLink } from './keyboard'
import { focusParagraph } from './reading-state'

// Distinguish a return to a history entry from a fresh visit to the same URL.
// Keep only references to destinations, never detached chapters or their DOM.
export function PageNavigation() {
  const router = useRouter()
  const path = useLocation({ select: location => location.pathname })
  onMount(() => {
    const origins = new Map<string, { href: string; index: number }>()
    const linksTo = (href: string) => Array.from(document.querySelectorAll<HTMLAnchorElement>('main a[href], .site-footer a[href]'))
      .filter(link => link.href === href && !link.closest('[inert]'))
    onCleanup(router.subscribe('onBeforeNavigate', ({ fromLocation, pathChanged }) => {
      const key = fromLocation?.state.__TSR_key
      const link = document.activeElement
      if (!key || !pathChanged) return
      origins.delete(key)
      if (link instanceof HTMLAnchorElement && link.closest('main, .site-footer')) {
        origins.set(key, {href: link.href, index: linksTo(link.href).indexOf(link)})
      }
    }))
    onCleanup(router.subscribe('onRendered', ({ fromLocation, toLocation, pathChanged }) => {
      // Leave initial load, search, filters, and native fragment navigation alone.
      if (!fromLocation || !pathChanged) return
      const { state, hash } = toLocation
      const origin = state.__TSR_key ? origins.get(state.__TSR_key) : undefined
      const link = origin && linksTo(origin.href)[origin.index]
      const book = state.returningBook
      const card = book && document.querySelector<HTMLElement>(`[data-book="${CSS.escape(book)}"]:not([inert]) .book-card`)
      const anchor = hash && document.getElementById(hash)
      const target = link || card || anchor ||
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
      <a class="skip-link" href="#conteudo" onClick={event => skip(event, '.book-document, .message-page h1')}>Ir para o conteúdo</a>
      <a class="skip-link" href="#navegacao" onClick={event => skip(event, '.pagination-link')}>Ir para os capítulos vizinhos</a>
    </Show>
  )
}

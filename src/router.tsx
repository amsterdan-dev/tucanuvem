import { createRouter, useLocation } from '@tanstack/solid-router'
import { BookOpen } from 'lucide-solid'
import { Show } from 'solid-js'
import type { CatalogSearch } from './components/catalog-filters'
import type { ReadingDestination } from './components/reading-state'
import { routeTree } from './routeTree.gen'

declare module '@tanstack/solid-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }

  interface HistoryState {
    shelf?: { search: CatalogSearch; key: string; position?: number }
    resume?: ReadingDestination
    shelfKey?: string
    returningBook?: string
  }
}

function Unavailable() {
  const home = useLocation({ select: location => location.pathname === '/' })
  return (
    <main id="conteudo" class="message-page" tabIndex={-1}>
      <BookOpen size={34} aria-hidden="true" />
      <h1 tabIndex={-1}>Não foi possível abrir esta página</h1>
      <p>Confira sua conexão e tente novamente em instantes.</p>
      <div class="message-actions">
        <a class="outline-button" href="" onClick={event => {
          event.preventDefault()
          window.location.reload()
        }}>Tentar novamente</a>
        <Show when={!home()}>
          <a class="outline-button" href="/">Voltar à biblioteca</a>
        </Show>
      </div>
    </main>
  )
}

export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: Unavailable,
    defaultPreload: 'intent',
    scrollRestoration: true,
    // The reader's return link restores the same shelf entry, including its scroll position.
    getScrollRestorationKey: location => location.state.shelfKey || location.state.__TSR_key || location.href,
    scrollRestorationBehavior: 'instant',
    scrollToTopSelectors: ['#chapter-sections'],
  })
}

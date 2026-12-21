import { createRouter } from '@tanstack/solid-router'
import type { CatalogSearch } from './components/catalog-filters'
import { routeTree } from './routeTree.gen'

declare module '@tanstack/solid-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }

  interface HistoryState {
    shelf?: { search: CatalogSearch; key: string }
    shelfKey?: string
    returningBook?: string
  }
}

export function getRouter() {
  return createRouter({
    routeTree,
    defaultPreload: 'intent',
    scrollRestoration: true,
    // The reader's return link restores the same shelf entry, including its scroll position.
    getScrollRestorationKey: location => location.state.shelfKey || location.state.__TSR_key || location.href,
    scrollRestorationBehavior: 'instant',
    scrollToTopSelectors: ['#chapter-sections'],
  })
}

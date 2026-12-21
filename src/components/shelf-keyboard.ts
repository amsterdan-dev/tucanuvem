import { animate, type AnimationPlaybackControls } from 'motion'
import { createEffect, createMemo, createSignal, on, onCleanup, type Accessor } from 'solid-js'
import type { BookSummary } from '../library/model'
import { columnsOf, focusLink, plainKey, shelfPosition } from './keyboard'
import { usePreferences } from './preferences'

export function useShelfKeyboard(grid: Accessor<HTMLElement>, results: Accessor<BookSummary[]>) {
  const { moving } = usePreferences()
  const [cursor, setCursor] = createSignal<string>()
  const [notice, setNotice] = createSignal('')
  const current = createMemo(() => results().find(book => book.id === cursor()) ?? results()[0])
  const card = (index: number) => grid().querySelectorAll<HTMLElement>('.volume:not([inert]) .book-card')[index]
  let slide: AnimationPlaybackControls | undefined
  onCleanup(() => slide?.stop())

  // Repeated native smooth scrolls restart their acceleration on each keypress.
  // Follow the latest row from the current position, keeping the focus ring and hints clear.
  function revealRow(link: HTMLElement) {
    slide?.stop()
    const box = link.getBoundingClientRect()
    const style = getComputedStyle(link)
    const top = box.top - parseFloat(style.scrollMarginTop)
    const bottom = box.bottom + parseFloat(style.scrollMarginBottom) - window.innerHeight
    if (top <= 0 && bottom >= 0) return
    const distance = Math.min(0, top) || Math.max(0, bottom)
    if (!distance) return
    let last = window.scrollY
    slide = animate(last, last + distance, {
      duration: .2, ease: [.22, .65, .32, 1],
      onUpdate(y) {
        // Yield to manual scrolling and to navigation away from the shelf.
        if (document.activeElement !== link || window.scrollY !== last || !moving()) {
          slide?.stop()
          return
        }
        window.scrollTo({top: y, behavior: 'instant'})
        last = window.scrollY
      },
    })
  }

  function enter() {
    const target = grid().querySelector<HTMLElement>('.volume:not([inert]) .book-card[tabindex="0"]')
      ?? grid().parentElement?.querySelector<HTMLElement>('.catalog-empty button')
    if (target) focusLink(target)
  }

  // Run before the motion effect makes departing cards inert, including when
  // another tab removes the focused book from the saved shelf.
  createEffect(on(results, (books, previous) => {
    const item = document.activeElement?.closest<HTMLElement>('[data-book]')
    if (!previous || !item || !grid().contains(item) || books.some(b => b.id === item.dataset.book)) return
    const index = previous.findIndex(b => b.id === item.dataset.book)
    setCursor(books[Math.min(index, books.length - 1)]?.id)
    queueMicrotask(() => {
      if (grid().isConnected && (document.activeElement === document.body || item.contains(document.activeElement))) enter()
    })
  }))

  function navigate(event: KeyboardEvent) {
    if (!plainKey(event) || !(event.target instanceof HTMLElement)) return
    const item = event.target.closest<HTMLElement>('[data-book]')
    if (!item || item.inert) return
    if (event.key === ' ' && event.target.matches('.book-card')) {
      event.preventDefault()
      if (!event.repeat) item.querySelector('button')?.click()
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      grid().parentElement?.querySelector<HTMLElement>('.category-trigger')?.focus()
      return
    }
    const books = results()
    const index = books.findIndex(b => b.id === item.dataset.book)
    if (index < 0) return
    const next = shelfPosition(event.key, index, books.length, columnsOf(grid()))
    if (next === undefined) return
    event.preventDefault()
    // The focus handler scrolls once, after the card has landed.
    card(next).focus({preventScroll: true})
  }

  function remember(event: FocusEvent) {
    if (!(event.target instanceof HTMLElement)) return
    const item = event.target.closest<HTMLElement>('[data-book]')
    if (!item || item.inert) return
    setCursor(item.dataset.book)
    if (event.target.matches(':focus-visible')) {
      const withinShelf = event.relatedTarget instanceof Node && grid().contains(event.relatedTarget)
      if (withinShelf && moving()) revealRow(event.target)
      else event.target.scrollIntoView({block: 'nearest', behavior: 'instant'})
    }
  }

  return { current, notice, setNotice, enter, navigate, remember }
}

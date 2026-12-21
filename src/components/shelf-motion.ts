import { animate } from 'motion/mini'
import { createEffect, createSignal, on, onCleanup, onMount, type Accessor } from 'solid-js'
import type { BookSummary } from '../library/model'
import { usePreferences } from './preferences'

interface Position {
  item: HTMLElement
  box: DOMRect
  opacity: number
}

function positions(shelf: HTMLElement) {
  const layout = new Map<string, Position>()
  for (const item of shelf.querySelectorAll<HTMLElement>('[data-book]')) {
    layout.set(item.dataset.book!, {
      item, box: item.getBoundingClientRect(), opacity: Number(getComputedStyle(item).opacity),
    })
  }
  return layout
}

function visible(box: DOMRect) {
  return box.top < window.innerHeight && box.bottom > 0
}

const translate = (x: number, y: number) => `translate3d(${x}px, ${y}px, 0)`
const rest = translate(0, 0)

// Alternate sides so successive rows never have to cross each other.
function edge(box: DOMRect, index: number) {
  return translate(index % 2 === 0 ? -box.right - 12 : window.innerWidth - box.left + 12, 0)
}

export function useShelfMotion(getShelf: Accessor<HTMLElement>, results: Accessor<BookSummary[]>) {
  const { moving } = usePreferences()
  const [displayed, setDisplayed] = createSignal(results())
  const flights = new Map<HTMLElement, ReturnType<typeof animate>>()
  let first: Map<string, Position> | undefined

  function reset(item: HTMLElement) {
    flights.get(item)?.cancel()
    flights.delete(item)
    item.inert = false
    delete item.dataset.flight
    for (const name of ['left', 'top', 'width', 'transform', 'opacity', '--arrival']) item.style.removeProperty(name)
  }

  function stop() {
    first = undefined
    flights.forEach((_, item) => reset(item))
  }
  onCleanup(stop)
  onMount(() => {
    // A quick keyboard jump can reach a book that is still off screen in transit.
    const shelf = getShelf()
    function land(event: FocusEvent) {
      const item = event.target instanceof Element && event.target.closest<HTMLElement>('[data-flight]')
      if (item && !item.inert && flights.has(item)) reset(item)
    }
    shelf.addEventListener('focusin', land)
    onCleanup(() => shelf.removeEventListener('focusin', land))
  })

  function fly(item: HTMLElement, kind: 'exit' | 'move' | 'enter', from: string, to: string, opacity: number, delay: number) {
    const exit = kind === 'exit'
    item.dataset.flight = kind
    if (kind === 'enter') item.style.setProperty('--arrival', delay + 's')
    item.removeAttribute('data-waiting')
    const flight = animate(item, {
      transform: [from, to],
      ...(exit || opacity < 1 ? { opacity: [opacity, exit ? 0 : 1] } : {}),
    }, {
      duration: exit ? .32 : .48, delay,
      ease: exit ? [.3, .18, .64, .88] : [.24, .65, .22, 1],
      opacity: { duration: exit ? .28 : .3, delay, ease: 'easeInOut' },
    })
    flights.set(item, flight)
    void flight.finished.then(() => {
      if (flights.get(item) !== flight) return
      if (exit) setDisplayed(books => books.filter(book => book.id !== item.dataset.book))
      reset(item)
    })
  }

  // Stage the next list so the first read still sees the painted positions,
  // including an unfinished move or a card returning halfway through its exit.
  createEffect(on([results, moving], ([next, enabled], previous) => {
    if (!enabled || !previous?.[1]) {
      stop()
      setDisplayed(next)
      return
    }
    const old = previous[0]
    if (old.length === next.length && old.every((book, i) => book === next[i])) return

    const shelf = getShelf()
    const before = positions(shelf)
    first = before
    const origin = shelf.getBoundingClientRect()
    shelf.dataset.filtered = ''
    const keep = new Set(next.map(book => book.id))
    const exiting: BookSummary[] = []
    displayed().forEach((book, index) => {
      const { item, box, opacity } = before.get(book.id)!
      if (item.inert && !keep.has(book.id)) {
        exiting.push(book)
        return
      }
      if (flights.has(item)) reset(item)
      if (keep.has(book.id) || !visible(box) || opacity === 0) return
      // Take outgoing cards out of the list and the tab order immediately.
      exiting.push(book)
      item.inert = true
      item.style.left = box.left - origin.left + 'px'
      item.style.top = box.top - origin.top + 'px'
      item.style.width = box.width + 'px'
      fly(item, 'exit', rest, edge(box, index), opacity, 0)
    })
    setDisplayed([...next, ...exiting])
  }))

  // Solid has reconciled <For> before this effect. Read all destinations
  // together, then invert the displacement and play it back before paint.
  createEffect(on(displayed, () => {
    if (!first) return
    const before = first
    first = undefined
    const after = positions(getShelf())
    const exiting = [...after.values()].some(({ item }) => item.inert)
    results().forEach((book, index) => {
      const { item, box } = after.get(book.id)!
      const start = before.get(book.id)
      if (!visible(box) && (!start || !visible(start.box))) return
      if (!start) {
        const stagger = .02 * (index % 4)
        fly(item, 'enter', edge(box, index), rest, 0, (exiting ? .14 : 0) + stagger)
        return
      }
      const dx = start.box.left - box.left
      const dy = Math.min(start.box.top, window.innerHeight + 32) - box.top
      if (!dx && !dy && start.opacity === 1) return
      fly(item, 'move', translate(dx, dy), rest, start.opacity, exiting ? .055 : 0)
    })
  }))

  return displayed
}

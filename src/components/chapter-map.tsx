import { Dialog } from '@kobalte/core/dialog'
import { Link, useRouter } from '@tanstack/solid-router'
import { BookOpen, Map, X } from 'lucide-solid'
import { animate, stagger } from 'motion'
import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js'
import { readerParams, readerRoute, type Chapter, type ReaderData } from '../library/model'
import { fauna } from './fauna'
import { columnsOf, focusLink, mapColumn, mapPosition, plainKey } from './keyboard'
import { foldMap, zoomToChapter } from './map-motion'
import { usePreferences } from './preferences'
import { easeOut } from './scene-motion'

function waypointNumber(chapters: Chapter[], index: number) {
  // A split chapter keeps the original URL for part A, followed by e.g. 02b-…
  const match = /^(\d{2})([a-z]?)-/.exec(chapters[index].id)
  if (!match) return String(index).padStart(2, '0')
  const [, number, suffix] = match
  const part = suffix || (chapters[index + 1]?.id.startsWith(number + 'b-') ? 'a' : '')
  return part ? Number(number) + part.toUpperCase() : number
}

function Path(props: { data: ReaderData; select: (event: MouseEvent, chapter: string) => void }) {
  let scroller!: HTMLDivElement
  let map!: HTMLOListElement
  let line!: SVGPathElement
  const prefs = usePreferences()
  const [focused, setFocused] = createSignal<string>()
  function navigate(event: KeyboardEvent) {
    if (!plainKey(event)) return
    const links = Array.from(map.querySelectorAll('a'))
    const index = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (index < 0) return
    const next = mapPosition(event.key, index, links.length, columnsOf(map))
    if (next === undefined) return
    event.preventDefault()
    focusLink(links[next])
  }
  createEffect(() => {
    props.data.chapters
    const markers = Array.from(map.querySelectorAll<HTMLElement>('.waypoint'))
    const resize = new ResizeObserver(() => {
      // Keep the trail attached to the markers after font changes and line wrapping.
      const width = map.clientWidth
      const points = markers.map(dot => ({
        x: dot.offsetLeft + dot.offsetWidth / 2,
        y: dot.offsetTop + dot.offsetHeight / 2,
      }))
      const path = points.map(({x,y},i) => {
        if (!i) return 'M' + x + ' ' + y
        const prev = points[i-1]
        const bend = (x < width / 2 ? -x : width - x) * 1.17
        return Math.abs(prev.y - y) < 1
          ? `Q${(x+prev.x)/2} ${y-21} ${x} ${y}`
          : `C${x+bend} ${prev.y} ${x+bend} ${y} ${x} ${y}`
      }).join(' ')
      line.setAttribute('d',path)
    })
    resize.observe(map)
    for (const child of map.children) resize.observe(child)
    const here = map.querySelector<HTMLElement>('[aria-current]')
    if (here) scroller.scrollTop = here.offsetTop - scroller.clientHeight * .35
    const reveal = prefs.moving() ? animate(markers, { opacity: [0,1], scale: [.55,1] },
      { duration: .35, ease: easeOut, delay: stagger(Math.min(.04, .38/markers.length), { startDelay: .13 }) }) : undefined
    onCleanup(() => {
      resize.disconnect()
      reveal?.cancel()
    })
  })
  return (
    <div ref={scroller} class="trail-scroll">
      <div class="trail-sheet">
        <svg class="trail" aria-hidden="true"><path ref={line} /></svg>
        <ol ref={map} class="stops" onKeyDown={navigate}>
          <For each={props.data.chapters}>{(chapter,i) => (
            <li style={{'--column':mapColumn(i(),3),'--row':Math.floor(i()/3)+1,'--small-column':mapColumn(i(),2),'--small-row':Math.floor(i()/2)+1}}>
              <Link to={readerRoute} state={true} params={readerParams(props.data.book.id, props.data.language, chapter.id)}
                tabIndex={(focused() ?? props.data.chapter.id) === chapter.id ? 0 : -1} onFocus={() => setFocused(chapter.id)}
                aria-current={props.data.chapter.id === chapter.id ? 'page' : undefined} onClick={event => props.select(event, chapter.id)}>
                <span class="waypoint">
                  <Show when={chapter.id !== 'sumario'} fallback={<BookOpen size={19} aria-hidden="true"/>}>{waypointNumber(props.data.chapters, i())}</Show>
                </span>
                <span lang={props.data.language}>{chapter.title.replace(/^(?:Capítulo )?\d+[. —–:-]+/i,'')}</span>
              </Link>
            </li>
          )}</For>
        </ol>
      </div>
    </div>
  )
}

export function ChapterMap(props: { data: ReaderData }) {
  const [open, setOpen] = createSignal(false)
  const router = useRouter()
  const { moving } = usePreferences()
  let button!: HTMLButtonElement
  let panel!: HTMLDivElement
  let overlay!: HTMLDivElement
  let zoom!: HTMLDivElement
  let leaving = false
  let navigating = false
  let returnTo: HTMLElement | undefined
  function forgetOrigin() {
    returnTo?.removeAttribute('data-map-origin')
    returnTo = undefined
  }
  onCleanup(forgetOrigin)

  function buttonInView() {
    const rect = button.getBoundingClientRect()
    return rect.top < window.innerHeight && rect.bottom > 0
  }

  async function change(next: boolean) {
    if (leaving) return
    if (next) {
      navigating = false
      // The command palette can open the map far below its header button.
      const focus = document.activeElement
      returnTo = focus instanceof HTMLElement && (focus.closest('.book-document') || !buttonInView()) ? focus : undefined
      // Navigation starts while Kobalte still owns focus inside the dialog.
      returnTo?.setAttribute('data-map-origin', '')
      return setOpen(true)
    }
    if (!moving() || !buttonInView()) return setOpen(false)
    // Keep the focus trap and scroll lock until the panel reaches its button.
    leaving = true
    await foldMap(button, panel, overlay, false)
    setOpen(false)
    leaving = false
  }

  async function select(event: MouseEvent, chapter: string) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (leaving) return event.preventDefault()
    navigating = true
    if (!moving()) return setOpen(false)
    event.preventDefault()
    leaving = true
    const dot = (event.currentTarget as HTMLAnchorElement).querySelector<HTMLElement>('.waypoint')!
    const from = router.state.location.href
    const params = readerParams(props.data.book.id, props.data.language, chapter)
    const destination = { to: readerRoute, params, state: true } as const
    void router.preloadRoute(destination)
    try {
      await zoomToChapter(dot, panel, zoom)
      if (!panel.isConnected || router.state.location.href !== from) return
      await router.navigate(destination)
      if (!panel.isConnected) return
      panel.style.visibility = overlay.style.visibility = 'hidden'
      if (moving()) await animate(zoom, { opacity: [1, 0] }, { duration: .33, ease: 'easeInOut' }).finished
    } finally {
      setOpen(false)
      leaving = false
    }
  }

  return (
    <Dialog open={open()} onOpenChange={change}>
      <Dialog.Trigger ref={button} class="map-button" aria-label="Mapa do livro">
        <Map size={18} aria-hidden="true" />Mapa<span> do livro</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay ref={overlay} class="map-overlay" />
        <Dialog.Content ref={panel} class="map-panel" style={{'--volume':fauna(props.data.book.project).color}}
          onOpenAutoFocus={event => {
            const here = panel.querySelector<HTMLElement>('.stops [aria-current]')
            if (here) {
              event.preventDefault()
              here.focus({preventScroll: true})
            }
            if (moving() && buttonInView()) void foldMap(button, panel, overlay, true)
          }}
          onCloseAutoFocus={event => {
            const target = navigating ? document.querySelector<HTMLElement>('.chapter-intro h1') : returnTo
            forgetOrigin()
            if (!target) return
            event.preventDefault()
            // Kobalte always restores the modal trigger after this callback.
            queueMicrotask(() => {
              if (document.activeElement !== button) return
              if (target === document.body || !target.isConnected) button.blur()
              else target.focus({preventScroll: true})
            })
          }}>
          <div class="map-heading">
            <Show when={props.data.book.cover}><img alt="" src={props.data.book.cover}/></Show>
            <div>
              <Dialog.Title>Mapa do livro</Dialog.Title>
              <Dialog.Description>{props.data.book.title}
                <span class="visually-hidden">. Use as setas para percorrer o mapa, Enter para abrir e Escape para fechar.</span>
              </Dialog.Description>
            </div>
            <Dialog.CloseButton class="icon-button" aria-label="Fechar mapa"><X size={21} /></Dialog.CloseButton>
          </div>
          <Path data={props.data} select={select} />
          <div class="map-hints" aria-hidden="true">
            <span><kbd>← ↑ ↓ →</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> fechar</span>
          </div>
        </Dialog.Content>
        <div ref={zoom} class="map-zoom" aria-hidden="true" hidden>
          <div class="map-zoom-dot" />
          <span />
        </div>
      </Dialog.Portal>
    </Dialog>
  )
}

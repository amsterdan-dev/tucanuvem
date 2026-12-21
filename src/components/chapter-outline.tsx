import { ChevronDown, ListTree } from 'lucide-solid'
import { createEffect, createSignal, For, onCleanup } from 'solid-js'

import type { OutlineHeading } from '../library/model'
import { focusLink, plainKey, shelfPosition } from './keyboard'

export function ChapterOutline(props: { headings: OutlineHeading[]; body?: HTMLElement }) {
  const [activeId, setActiveId] = createSignal<string>()
  const [expanded, setExpanded] = createSignal(false)
  const [focused, setFocused] = createSignal<string>()
  let navigation!: HTMLElement
  let toggle!: HTMLButtonElement

  function move(event: KeyboardEvent) {
    if (!plainKey(event)) return
    const links = Array.from(navigation.querySelectorAll('a'))
    if (event.key === 'Escape' && toggle.offsetWidth) {
      event.preventDefault()
      setExpanded(false)
      focusLink(toggle)
      return
    }
    const index = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (index < 0) return
    const next = shelfPosition(event.key, index, links.length, 1)
    if (next === undefined) return
    event.preventDefault()
    focusLink(links[next])
  }

  createEffect(() => {
    const body = props.body
    const headings = props.headings
    if (!body) return

    const sections = headings.flatMap(({ id }) => {
      const heading = body.querySelector<HTMLElement>(`#${CSS.escape(id)}`)
      return heading ? [heading] : []
    })
    setActiveId(undefined)
    setFocused(undefined)
    setExpanded(false)
    let frame: number | undefined

    function update() {
      frame = undefined
      const { scrollHeight, clientHeight, scrollTop } = document.documentElement
      if (scrollTop > 0 && scrollHeight - clientHeight - scrollTop <= 1) {
        setActiveId(sections.at(-1)?.id)
        return
      }

      const readingLine = Math.min(72, clientHeight * 0.15)
      let current: string | undefined
      for (const heading of sections) {
        if (heading.getBoundingClientRect().top > readingLine) break
        current = heading.id
      }
      setActiveId(current)
    }

    function scheduleUpdate() {
      frame ??= requestAnimationFrame(update)
    }

    const resize = new ResizeObserver(scheduleUpdate)
    resize.observe(body)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    scheduleUpdate()

    onCleanup(() => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    })
  })

  createEffect(() => {
    expanded()
    if (focused() || !activeId()) return
    const link = navigation.querySelector('[aria-current="location"]')
    if (!link) return
    const item = link.getBoundingClientRect()
    const panel = navigation.getBoundingClientRect()
    if (item.top < panel.top) navigation.scrollTop += item.top - panel.top
    else if (item.bottom > panel.bottom) navigation.scrollTop += item.bottom - panel.bottom
  })

  return (
    <>
      <h2><ListTree size={18} aria-hidden="true" /> Neste capítulo</h2>
      <span hidden id="section-help">Use as setas para escolher uma seção e Enter para ir ao texto. Escape no texto volta ao índice.</span>
      <button type="button" ref={toggle} class="outline-button outline-toggle" aria-expanded={expanded()} aria-controls="chapter-sections"
        onClick={() => setExpanded(!expanded())} onKeyDown={event => {
          if (!plainKey(event)) return
          if (event.key === 'Escape') setExpanded(false)
          if (event.key !== 'ArrowDown') return
          event.preventDefault()
          setExpanded(true)
          focusLink(navigation.querySelector<HTMLElement>('a[tabindex="0"]')!)
        }}>
        Neste capítulo <ChevronDown size={17} aria-hidden="true" />
      </button>
      <nav id="chapter-sections" aria-label="Seções do capítulo" aria-describedby="section-help" ref={navigation}
        onKeyDown={move} onFocusOut={e => {
          if (!(e.relatedTarget instanceof Node) || !navigation.contains(e.relatedTarget)) setFocused(undefined)
        }}>
        <ul>
          <For each={props.headings}>{heading => (
            <li classList={{ nested: heading.depth === 3 }}>
              <a href={`#${heading.id}`} aria-current={activeId() === heading.id ? 'location' : undefined}
                tabIndex={(focused() ?? activeId() ?? props.headings[0].id) === heading.id ? 0 : -1}
                onFocus={() => setFocused(heading.id)} onClick={() => setExpanded(false)}>
                {heading.title}
              </a>
            </li>
          )}</For>
        </ul>
      </nav>
    </>
  )
}

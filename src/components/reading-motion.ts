import { animate, inView, scroll, type AnimationPlaybackControls } from 'motion'
import { createEffect, createSignal, onCleanup } from 'solid-js'
import { usePreferences } from './preferences'
import { easeOut } from './scene-motion'
import { readerUrl, type ReaderData } from '../library/model'

function visible(element: Element) {
  const rect = element.getBoundingClientRect()
  return rect.top < window.innerHeight && rect.bottom > 0
}

// The document stays readable at every frame. Only the scenery and section ornaments move.
export function useReadingMotion(root: () => HTMLElement, chapter: () => ReaderData, content: () => HTMLElement | undefined) {
  const prefs = usePreferences()
  const [showTop, setShowTop] = createSignal(false)
  let previousPage: string | undefined
  createEffect(() => {
    const body = content()
    if (!body || !prefs.ready()) return
    const reader = root()
    const progress = CSS.supports('animation-timeline: scroll(root)') ? null :
      reader.querySelector<HTMLElement>('.reading-progress div')
    const stop = scroll(amount => {
      if (progress) progress.style.transform = `scaleX(${amount})`
      setShowTop(window.scrollY > window.innerHeight * .78)
    })
    onCleanup(stop)
  })
  createEffect(() => {
    const body = content()
    const { book, language, chapter: current } = chapter()
    const page = readerUrl(book.id, language, current.id)
    const changed = previousPage !== undefined && previousPage !== page
    previousPage = page
    if (!body || !prefs.ready()) return
    const reader = root()
    // Only horizontally overflowing examples need an extra keyboard stop.
    const overflow = new ResizeObserver(entries => {
      for (const {target} of entries) {
        if (target.scrollWidth > target.clientWidth) target.setAttribute('tabindex', '0')
        else target.removeAttribute('tabindex')
      }
    })
    body.querySelectorAll('pre, table, .katex-display').forEach(el => overflow.observe(el))
    body.querySelectorAll<HTMLElement>('.footnote-item').forEach(note => { note.tabIndex = -1 })
    onCleanup(() => overflow.disconnect())
    if (!prefs.moving()) return
    const animations: AnimationPlaybackControls[] = []
    // CSS handles new elements. Only a different chapter reuses the existing header.
    if (changed) {
      const intro = reader.querySelector<HTMLElement>('.chapter-intro')!
      const cover = reader.querySelector<HTMLElement>('.summary-cover')
      animations.push(animate(intro, { opacity: [.2,1], y: [16,0] }, {duration: .53, ease: easeOut}))
      if (cover) {
        animations.push(animate(cover, { rotate: [-10,7], y: [28,0], opacity: [.1,1] }, {duration: .85, ease: easeOut}))
      }
    }
    const sections = body.querySelectorAll<HTMLElement>('h2')
    const marks = body.querySelectorAll<HTMLElement>('.code-block-toolbar')
    const last = reader.querySelector<HTMLElement>('.chapter-pagination')!
    // The first intersection report also includes content already on screen.
    const painted = new Set<Element>(changed ? [] : [...sections, ...marks, last].filter(visible))
    const stop = inView(sections, heading => {
      if (!painted.delete(heading)) heading.classList.add('section-in-view')
      return () => heading.classList.remove('section-in-view')
    }, { margin: '0px 0px -9% 0px' })
    const reveal = inView(last, () => {
      if (painted.has(last)) return
      animations.push(animate(last, { opacity: [.4, 1], y: [26, 0] }, {duration: .55, ease: easeOut}))
    })
    const showCode = inView(marks, el => {
      if (!painted.has(el)) el.classList.add('code-visible')
    })
    onCleanup(() => {
      stop()
      reveal()
      showCode()
      animations.forEach(a => a.cancel())
      sections.forEach(el => el.classList.remove('section-in-view'))
      marks.forEach(el => el.classList.remove('code-visible'))
    })
  })
  return showTop
}

import { animate, inView, scroll, type AnimationPlaybackControls } from 'motion'
import { createEffect, onCleanup } from 'solid-js'
import { usePreferences } from './preferences'
import { toucanLids } from './toucan'

export const easeOut = [0.16, 1, 0.3, 1] as const

export function useForestMotion(getSvg: () => SVGSVGElement, reader: boolean) {
  const prefs = usePreferences()
  createEffect(() => {
    if (!prefs.moving()) return
    const svg = getSvg()
    const find = (selector: string) => svg.querySelector<SVGElement>(selector)!
    const loops: AnimationPlaybackControls[] = []
    // A restored reading position can leave the header offscreen from the start.
    const loop = { autoplay: false, repeat: Infinity }
    const wave = (duration: number, delay = 0) => ({
      ...loop, duration, delay, ease: 'easeInOut' as const, repeatType: 'mirror' as const,
    })
    svg.querySelectorAll<SVGElement>('.frond').forEach((el, i) => {
      loops.push(animate(el, { rotate: [0, (i % 2 ? 1 : -1) * (3 + i % 5)] }, wave(2.3 + i % 6 * .27)))
    })
    svg.querySelectorAll<SVGElement>('.firefly').forEach((el, i) => {
      loops.push(animate(el, { x: [0, (i % 3 - 1) * 18, 6], y: [0, -22, 3], opacity: [1, .2, .85] }, wave(2 + i % 5, i * .27)))
    })
    svg.querySelectorAll<SVGElement>('.glint').forEach((el, i) => {
      loops.push(animate(el, { opacity: [1, .2] }, wave(.9 + i % 3 * .68, i * .32)))
    })
    loops.push(animate(find('.clouds'), { x: [0, 50] }, wave(22)),
      animate(find('.distant-birds'), { x: [0, -64], y: [0, -16, 1] }, wave(12)))
    if (!reader) {
      const eye = find('.toucan .eye')
      const pupil = find('.toucan .pupil')
      const lids = find('#toucan-lids path')
      const { open, closed } = toucanLids
      // Close the aperture over the moving pupil without flattening the eye.
      loops.push(
        animate(lids, { d: [open, closed, open, open, closed, open] },
          { ...loop, duration: 4.6, times: [0, .022, .055, .945, .967, 1], delay: 2.3, repeatDelay: 3.5 }),
        animate(find('.toucan .wing'), { rotate: [0, -5, .7, 0] },
          { ...loop, duration: 2.6, times: [0, .39, .83, 1], ease: 'easeInOut', repeatDelay: 2.3 }),
        animate(find('.toucan .tail'), { rotate: [0, -7] }, wave(3.6, .45)),
      )
      const frame = svg.closest('header')!
      const search = frame.parentElement?.querySelector<HTMLElement>('.catalog-search')
      function lookAt(x: number, y: number) {
        const rect = eye.getBoundingClientRect()
        const dx = x - (rect.left + rect.width / 2)
        const dy = y - (rect.top + rect.height / 2)
        const distance = Math.max(54, Math.hypot(dx, dy))
        pupil.style.transform = `translate(${5 + dx / distance * 6}px,${dy / distance * 6}px)`
        svg.style.setProperty('--drift', `${(x / innerWidth - .5) * 16}px`)
      }
      function watch(e: PointerEvent) {
        if (e.pointerType === 'mouse') lookAt(e.clientX, e.clientY)
      }
      function followFocus(e: FocusEvent) {
        if (!(e.target instanceof HTMLElement) || !e.target.matches(':focus-visible')) return
        const rect = e.target.getBoundingClientRect()
        lookAt(rect.left + rect.width / 2, rect.top + rect.height / 2)
      }
      frame.addEventListener('pointermove', watch)
      frame.addEventListener('focusin', followFocus)
      search?.addEventListener('pointermove', watch)
      search?.addEventListener('focusin', followFocus)
      onCleanup(() => {
        frame.removeEventListener('pointermove', watch)
        frame.removeEventListener('focusin', followFocus)
        search?.removeEventListener('pointermove', watch)
        search?.removeEventListener('focusin', followFocus)
        pupil.style.removeProperty('transform')
        svg.style.removeProperty('--drift')
      })
    }
    const dispose = inView(svg, () => {
      loops.forEach(a => a.play())
      return () => loops.forEach(a => a.pause())
    })
    // CSS follows a restored scroll position even before hydration.
    const scrolling = CSS.supports('(animation-timeline: view()) and (animation-range: exit)') ? [] :
      ['.moon', '.stars', '.hills'].map((selector, i) =>
        scroll(animate(find(selector), { y: [0, [100, 60, 31][i]] }, { ease: 'linear' }),
          { target: svg, offset: ['start start', 'end start'] }))
    onCleanup(() => {
      dispose()
      loops.forEach(a => a.cancel())
      scrolling.forEach(stop => stop())
    })
  })
}

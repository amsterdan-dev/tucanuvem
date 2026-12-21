import { animate, inView, scroll, type AnimationPlaybackControls } from 'motion'
import { createEffect, onCleanup } from 'solid-js'
import { usePreferences } from './preferences'

export const easeOut = [0.16, 1, 0.3, 1] as const

export function useForestMotion(getSvg: () => SVGSVGElement, reader: boolean) {
  const prefs = usePreferences()
  createEffect(() => {
    if (!prefs.moving()) return
    const svg = getSvg()
    const find = (selector: string) => svg.querySelector<SVGElement>(selector)!
    const loops: AnimationPlaybackControls[] = []
    const wave = (duration: number, delay = 0) => ({
      duration, delay, ease: 'easeInOut' as const, repeat: Infinity, repeatType: 'mirror' as const,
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
      const head = find('.bird-head')
      const pupil = find('.pupil')
      // The fruit arcs into the open bill. All three tracks share the same clock.
      const catchFruit = { duration: 10, repeat: Infinity, times: [0,.22,.45,.51,.545,.572,.607,.63,.7,.76,1], ease: 'easeInOut' as const }
      loops.push(
        animate(find('.eye'), { scaleY: [1, 1, .06, 1, 1, .1, 1, 1] },
          { duration: 6.8, times: [0,.4,.413,.43,.48,.495,.51,1], repeat: Infinity }),
        animate(find('.wing'), { rotate: [0, 4] }, wave(2.1)),
        animate(find('.tail'), { rotate: [0, -7] }, wave(3.6)),
        animate(head, { rotate: [0,-1,0,4,1,-2,-2,3,0,-2,0] }, catchFruit),
        animate(find('.lower-bill'), { rotate: [0,-2,0,-3,-9,-10,5,5,0,-3,0] }, catchFruit),
        animate(find('.berry'), {
          x: [0,2,0,18,51,96,151,155,0,0,0],
          y: [0,9,1,-27,-9,25,37,37,-26,0,0],
          scale: [1,1,1,1,.89,.74,0,0,0,1,1],
          rotate: [0,7,-6,18,32,83,109,120,-10,4,0],
        }, catchFruit),
      )
      const frame = svg.closest('header')!
      function lookAt(x: number, y: number) {
        const rect = head.getBoundingClientRect()
        const dx = x - (rect.left + rect.width * .72)
        const dy = y - (rect.top + rect.height * .4)
        const distance = Math.max(54, Math.hypot(dx, dy))
        pupil.style.transform = `translate(${4 + dx / distance * 5}px,${dy / distance * 6}px)`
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
      onCleanup(() => {
        frame.removeEventListener('pointermove', watch)
        frame.removeEventListener('focusin', followFocus)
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

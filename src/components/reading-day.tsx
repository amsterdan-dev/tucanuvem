import { animate, scroll } from 'motion'
import { createEffect, onCleanup } from 'solid-js'
import { usePreferences } from './preferences'

// The sun crosses the miniature landscape with the chapter, even when scrolling backwards.
export function ReadingDay() {
  const prefs = usePreferences()
  let sun!: SVGGElement
  let sky!: SVGRectElement
  let birds!: SVGGElement
  createEffect(() => {
    if (!prefs.moving() || CSS.supports('animation-timeline: scroll(root)')) return
    const day = animate(sun, { x: [0, 43, 86, 129, 172], y: [0, -17, -23, -17, 0] }, {ease: 'linear'})
    const dusk = animate(sky, { opacity: [0, .86, 1] }, {ease: 'linear'})
    const flight = animate(birds, { x: [0, -116], y: [0, 11, -3, 4] }, {ease: 'linear'})
    const clean = [day, dusk, flight].map(animation => scroll(animation))
    onCleanup(() => clean.forEach(cancel => cancel()))
  })
  return (
    <svg viewBox="0 0 220 60" aria-hidden="true" class="reading-day">
      <defs>
        <linearGradient id="mata:noon" x2="0" y2="1">
          <stop stop-color="var(--sky-tint)"/><stop offset=".97" stop-color="#ffbc88"/>
        </linearGradient>
        <linearGradient id="mata:dusk" x2="0" y2="1">
          <stop stop-color="var(--ridge-near)"/><stop offset=".52" stop-color="var(--sky-tint)"/><stop offset="1" stop-color="#ff996c"/>
        </linearGradient>
      </defs>
      <rect fill="url(#mata:noon)" width="220" height="60"/>
      <rect ref={sky} class="day-dusk" opacity="0" fill="url(#mata:dusk)" width="220" height="60"/>
      <g ref={sun} class="day-sun">
        <circle fill="#ffefa5" opacity=".35" cx="24" cy="43" r="23"/>
        <circle fill="#fff9bc" cx="24" cy="43" r="14"/>
      </g>
      <path fill="#fff" opacity=".55" d="M24 25q13 -1 19 -4q7 -7 18 0q12 -1 17 4ZM130 30q9 -5 21 -4q12 -11 25 0q18 -1 24 4Z"/>
      <g ref={birds} class="day-birds" fill="none" stroke="#23244d" stroke-width="1.6" stroke-linecap="round">
        <path d="M158 13q4 0 6 4q1 -5 6 -6m4 8q3 0 4 2q1 -3 4 -4"/>
      </g>
      <path fill="var(--ridge-mid)" d="M0 29q22 13 42 7t40 0q19 7 36 0q33 -13 62 0t40 -8v32H0"/>
      <path fill="var(--ridge-near)" d="M0 39q19 0 33 6q16 6 57 -5t75 2q23 4 55 -12v30H0"/>
      <path fill="#101638" d="M0 60V20q12 -1 17 19Q5 33 1 28q6 11 25 16q24 -2 50 7q26 7 55 -1q21 -9 42 -4q11 2 22 -4q8 -16 16 -16q-3 12 -10 14q10 1 19 -27v47Z"/>
    </svg>
  )
}

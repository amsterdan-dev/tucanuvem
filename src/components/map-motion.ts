import { animate } from 'motion/mini'

// The panel and the zoom layer are fixed at the center of the viewport.
function fromCenter(rect: DOMRect) {
  const x = rect.left + (rect.width - window.innerWidth) / 2
  const y = rect.top + (rect.height - window.innerHeight) / 2
  return `translate3d(${x}px, ${y}px, 0)`
}

export function foldMap(button: HTMLElement, panel: HTMLElement, overlay: HTMLElement, opening: boolean) {
  const rect = button.getBoundingClientRect()
  // Layout dimensions stay constant even when Escape interrupts the opening.
  const x = rect.width / panel.offsetWidth
  const y = rect.height / panel.offsetHeight
  const folded = `${fromCenter(rect)} scale(${x}, ${y})`
  const pill = `${rect.height / (2 * x)}px / ${rect.height / (2 * y)}px`
  const duration = opening ? .57 : .44
  const ease = opening ? [.28, .67, .23, 1] as const : [.56, .02, .75, .45] as const
  animate(overlay, { opacity: opening ? [0, 1] : 0 }, { duration, ease: 'easeInOut' })
  animate(panel.querySelectorAll('.map-heading, .trail-scroll'), { opacity: opening ? [0, 1] : 0 }, {
    duration: opening ? .24 : .16, delay: opening ? .025 : .24, ease: 'easeInOut',
  })
  return animate(panel, {
    transform: opening ? [folded, 'none'] : folded,
    borderRadius: opening ? [pill, getComputedStyle(panel).borderRadius] : pill,
    opacity: opening ? [0, 1] : 0,
  }, {
    duration, ease,
    borderRadius: { duration: .18, delay: opening ? 0 : duration - .18, ease },
    opacity: { duration: .055, delay: opening ? 0 : duration - .055 },
  }).finished
}

export function zoomToChapter(dot: HTMLElement, panel: HTMLElement, zoom: HTMLElement) {
  // A copy can leave the scrollable trail without being clipped by the panel.
  const rect = dot.getBoundingClientRect()
  const style = getComputedStyle(dot)
  const circle = zoom.querySelector<HTMLElement>('.map-zoom-dot')!
  const label = zoom.querySelector('span')!
  label.replaceChildren(...Array.from(dot.childNodes, node => node.cloneNode(true)))
  circle.style.backgroundColor = style.backgroundColor
  circle.style.borderColor = style.borderColor
  label.style.color = style.color
  dot.style.visibility = 'hidden'
  zoom.hidden = false
  const start = rect.width / circle.offsetWidth
  const offset = fromCenter(rect)
  const duration = .66
  const center = 'translate3d(0px, 0px, 0)'
  animate(zoom, { transform: [offset, center] }, { duration, ease: [.45, .04, .17, 1] })
  animate(panel, { transform: 'scale(1.35)' }, { duration, ease: 'easeIn' })
  // The number keeps getting closer, but stays legible as the rim leaves the screen.
  animate(label, { transform: [`scale(${start})`, 'scale(.24)'] }, {
    duration, ease: [.39, .02, .29, 1],
  })
  return animate(circle, { transform: [`scale(${start})`, 'scale(1)'] }, {
    duration, ease: [.63, 0, .47, 1],
  }).finished
}

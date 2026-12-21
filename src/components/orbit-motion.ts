import { animate, cubicBezier, type AnimationPlaybackControls } from 'motion'

const travel = cubicBezier(.38, 0, .18, 1)
const expand = cubicBezier(.36, .02, .21, 1.09)
const phase = (t: number, start: number, end: number) => Math.max(0, Math.min(1, (t - start) / (end - start)))

// The ring has a radius of 9 in a 24-unit glyph. Move the whole constellation
// together so the central globe and every satellite land on their own circles.
export function orbitFrame(t: number, icon: DOMRect, path: DOMRect) {
  const dx = icon.left + icon.width / 2 - (path.left + path.width / 2)
  const dy = icon.top + icon.height / 2 - (path.top + path.height / 2)
  const start = icon.width * 18 / 24 / path.width
  const p = travel(t)
  const arc = p === 1 ? 0 : Math.sin(p * Math.PI)
  return {
    x: dx * (1 - p),
    y: dy * (1 - p) - Math.min(56, Math.hypot(dx, dy) * .16) * arc,
    scale: start + (1 - start) * expand(t),
    turn: -24 * arc,
    portraits: phase(t, .08, .31),
    labels: phase(t, .43, .81),
    sky: travel(phase(t, .06, .92)),
  }
}

function orbitPainter(dialog: HTMLDialogElement, icon: DOMRect) {
  const path = dialog.querySelector<HTMLElement>('.orbit-path')!.getBoundingClientRect()
  const scene = dialog.querySelector<HTMLElement>('.category-orbit')!.getBoundingClientRect()
  const cx = path.left + path.width / 2 - scene.left
  const cy = path.top + path.height / 2 - scene.top
  const radius = Math.hypot(Math.max(cx, scene.width - cx), Math.max(cy, scene.height - cy)) + 1
  return (t: number) => {
    const frame = orbitFrame(t, icon, path)
    const style = dialog.style
    style.setProperty('--orbit-flight', `translate3d(${frame.x}px,${frame.y}px,0) scale(${frame.scale})`)
    style.setProperty('--orbit-turn', frame.turn + 'deg')
    style.setProperty('--orbit-portraits', String(frame.portraits))
    style.setProperty('--orbit-labels', String(frame.labels))
    style.setProperty('--orbit-sky', `circle(${radius * frame.sky}px at ${cx + frame.x}px ${cy + frame.y}px)`)
  }
}

// The index replaces the ring, so fold the visible panel without flashing the orbit.
function indexPainter(dialog: HTMLDialogElement, icon: DOMRect) {
  const box = dialog.getBoundingClientRect()
  const dx = icon.left + icon.width / 2 - box.left - box.width / 2
  const dy = icon.top + icon.height / 2 - box.top - box.height / 2
  return (t: number) => {
    const p = travel(t)
    const scale = Math.max(icon.width / box.width, p)
    dialog.style.transform = `translate3d(${dx * (1 - p)}px,${dy * (1 - p)}px,0) scale(${scale})`
    dialog.style.opacity = String(phase(t, .07, .5))
  }
}

export function createOrbitMotion() {
  let progress = 1
  let animation: AnimationPlaybackControls | undefined
  let finish: (() => void) | undefined

  function reset(dialog: HTMLDialogElement) {
    delete dialog.dataset.orbitMotion
    for (const property of ['--orbit-flight', '--orbit-turn', '--orbit-portraits', '--orbit-labels', '--orbit-sky', 'transform', 'opacity']) {
      dialog.style.removeProperty(property)
    }
  }

  function play(trigger: HTMLButtonElement, dialog: HTMLDialogElement, onClose?: () => void) {
    // Escape can arrive on any frame. Reuse its progress, but measure the
    // untransformed layout again in case the viewport changed while open.
    if (animation) {
      animation.stop()
      reset(dialog)
    }
    const icon = trigger.querySelector('.orbit-glyph')!.getBoundingClientRect()
    const index = dialog.classList.contains('show-index')
    const paint = index ? indexPainter(dialog, icon) : orbitPainter(dialog, icon)
    dialog.dataset.orbitMotion = onClose ? 'closing' : 'opening'
    if (!onClose) progress = 0
    paint(progress)
    function done() {
      finish = undefined
      animation = undefined
      progress = 1
      reset(dialog)
      onClose?.()
    }
    finish = done
    animation = animate(progress, onClose ? 0 : 1, {
      ease: 'linear', duration: onClose ? progress * (index ? .36 : .53) : .74,
      onUpdate(t) { progress = t; paint(t) },
      onComplete: done,
    })
  }

  return {
    play,
    finish() { animation?.stop(); finish?.() },
    dispose() { animation?.stop() },
  }
}

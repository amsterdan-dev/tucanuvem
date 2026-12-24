// A chapter heading can already own the public fragment used by a skip link.
// Keep that heading's URL, disambiguating only the reader's control.
export function skipId(name: 'conteudo' | 'navegacao', html?: string) {
  return html?.includes(` id="${name}"`) ? 'leitor:' + name : name
}

// Leave browser shortcuts, selection, composition and native field editing alone.
export function plainKey(event: KeyboardEvent) {
  return !event.defaultPrevented && !event.isComposing && !event.ctrlKey && !event.metaKey &&
    !event.altKey && !event.shiftKey
}

export function shelfPosition(key: string, index: number, count: number, columns: number) {
  const last = count - 1
  switch (key) {
    case 'Home': return 0
    case 'End': return last
    case 'ArrowLeft': return Math.max(0, index - 1)
    case 'ArrowRight': return Math.min(last, index + 1)
    case 'ArrowUp': return index < columns ? index : index - columns
    case 'ArrowDown': return Math.floor(index / columns) === Math.floor(last / columns)
      ? index : Math.min(last, index + columns)
  }
}

// The path changes direction on alternate rows. Its last row may be incomplete.
export function mapColumn(index: number, columns: number) {
  return Math.floor(index / columns) % 2 ? columns - index % columns : index % columns + 1
}

export function mapPosition(key: string, index: number, count: number, columns: number) {
  const row = Math.floor(index / columns)
  const col = mapColumn(index, columns) - 1
  const position = shelfPosition(key, row * columns + col, Math.ceil(count / columns) * columns, columns)
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (position === undefined) return
  const nextRow = Math.floor(position / columns)
  if ((key === 'ArrowLeft' || key === 'ArrowRight') && nextRow !== row) return index
  const next = nextRow * columns + mapColumn(position, columns) - 1
  return Math.min(next, count - 1)
}

export function columnsOf(grid: HTMLElement) {
  return getComputedStyle(grid).gridTemplateColumns.split(' ').length
}

export function focusLink(link: HTMLElement) {
  link.focus({preventScroll: true})
  link.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'})
}

export function loopDialogTab(event: KeyboardEvent, dialog: HTMLDialogElement) {
  if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey) return
  const stops = Array.from(dialog.querySelectorAll<HTMLElement>('button:enabled, input:enabled, a[href], [tabindex="0"]'))
    .filter(el => el.tabIndex >= 0 && el.getClientRects().length)
  const first = stops[0], last = stops[stops.length - 1]
  if (document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target.focus()
  }
}

// Signed displacement in the wrapping carousel. With four items, the fourth
// island belongs on the right. The text cursor keeps horizontal arrow keys.
export function islandOffset(index: number, active: number, count: number) {
  const left = Math.floor((count - 1) / 2)
  return (index - active + left + count) % count - left
}

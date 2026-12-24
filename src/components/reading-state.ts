import { readerUrl, type BookSummary, type Language, type ReaderData } from '../library/model.ts'

export interface ReadingPlace {
  language: Language
  chapter: string
  anchor: string
  signature?: string
}

export type ReadingDestination = { book: string; place: ReadingPlace }
export const resumeFragment = 'leitor:retomar'

interface Progress {
  completed: boolean
  place?: ReadingPlace
}

function isPlace(place: unknown): place is ReadingPlace {
  if (!place || typeof place !== 'object') return false
  const {language, chapter, anchor, signature} = place as Partial<ReadingPlace>
  return (language === 'pt-br' || language === 'en')
    && typeof chapter === 'string' && /^[a-z0-9-]+$/.test(chapter)
    && typeof anchor === 'string' && /^trecho:\d+$/.test(anchor)
    && (signature === undefined || (typeof signature === 'string' && /^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(signature)))
}

export function readProgress(raw: string | null) {
  const books = new Map<string, Progress>()
  try {
    for (const [id, value] of Object.entries<Partial<Progress>>(JSON.parse(raw ?? '{}'))) {
      const completed = value?.completed === true
      let place: ReadingPlace | undefined
      if (isPlace(value?.place)) {
        const { language, chapter, anchor, signature } = value.place
        place = { language, chapter, anchor }
        if (signature) place.signature = signature
      }
      if (completed || place) books.set(id, {completed, place})
    }
  } catch { /* Ignore a damaged local preference. */ }
  return books
}

export function chapterAnchor(data: ReaderData, place?: ReadingPlace) {
  return place?.language === data.language && place.chapter === data.chapter.id ? place.anchor : undefined
}

export function shelfDestination(book: BookSummary, language?: Language, place?: ReadingPlace): ReadingDestination | undefined {
  if (!place || (language && language !== place.language)) return
  if (book.editions.some(edition => edition.language === place.language)) return { book: book.id, place }
}

// The history state distinguishes an explicit resume from shared fragments,
// search results and later chapter links that preserve the shelf's state.
export function resumePlace(location: {pathname: string; hash: string; state: {resume?: ReadingDestination}}) {
  const destination = location.state.resume
  if (!destination || !isPlace(destination.place)) return
  const { book, place } = destination
  if (location.hash === place.anchor && location.pathname === readerUrl(book, place.language, place.chapter)) return place
}

// A positional fragment can point to a different paragraph after an edit.
// Keep only a small text fingerprint locally, never the paragraph itself.
export function paragraphSignature(paragraph: HTMLParagraphElement) {
  const text = (paragraph.textContent ?? '').normalize('NFC').trim().replace(/\s+/g, ' ')
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  return text.length.toString(36) + '-' + (hash >>> 0).toString(36)
}

export function markedParagraph(body: ParentNode, place: ReadingPlace) {
  const original = body.querySelector<HTMLParagraphElement>(`p[id="${place.anchor}"]`)
  if (!place.signature || (original && paragraphSignature(original) === place.signature)) return original ?? undefined
  let moved: HTMLParagraphElement | undefined
  for (const paragraph of body.querySelectorAll<HTMLParagraphElement>('p[id^="trecho:"]')) {
    if (paragraphSignature(paragraph) !== place.signature) continue
    if (moved) return // Multiple identical paragraphs. Don't silently choose one.
    moved = paragraph
  }
  return moved
}

export function focusParagraph(target: HTMLParagraphElement) {
  const center = () => target.scrollIntoView({block: 'center', behavior: 'instant'})
  target.focus({preventScroll: true})
  center()
  // On a first visit the serif font can reflow every paragraph above the mark.
  // Recenter only if the reader hasn't moved or changed focus in the meantime.
  const top = window.scrollY
  void document.fonts.ready.then(() => {
    if (document.activeElement === target && window.scrollY === top) center()
  })
}

export function toggleProgress(books: Map<string, Progress>, id: string, action: 'completed' | ReadingPlace) {
  const next = new Map(books)
  let {completed = false, place} = books.get(id) ?? {}
  if (action === 'completed') completed = !completed
  else place = samePlace(place, action) ? undefined : action
  if (completed || place) next.set(id, {completed, place})
  else next.delete(id)
  return next
}

function samePlace(a?: ReadingPlace, b?: ReadingPlace) {
  return a === b || (!!a && !!b && a.language === b.language && a.chapter === b.chapter
    && a.anchor === b.anchor && a.signature === b.signature)
}

// Apply only fields changed in this tab since the last successful read or write.
// Removing a stale bookmark must never remove a newer one from another tab.
export function mergeProgress(
  saved: Map<string, Progress>, edited: Map<string, Progress>, latest: Map<string, Progress>, freshMark?: string,
) {
  let merged = latest
  for (const id of new Set([...saved.keys(), ...edited.keys()])) {
    const before = saved.get(id)
    const after = edited.get(id)
    const current = latest.get(id)
    let { completed = false, place } = current ?? {}
    if (!!before?.completed !== !!after?.completed) completed = !!after?.completed
    // Only a fresh, explicit bookmark can supersede a newer position from
    // another tab. Retrying a failed save must leave that position intact.
    if ((freshMark === id && after?.place) || (
      !samePlace(before?.place, after?.place) && samePlace(place, before?.place)
    )) {
      place = after?.place
    }
    if (completed === !!current?.completed && samePlace(place, current?.place)) continue
    if (merged === latest) merged = new Map(latest)
    if (completed || place) merged.set(id, { completed, place })
    else merged.delete(id)
  }
  return merged
}

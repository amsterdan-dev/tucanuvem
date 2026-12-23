import type { Language, ReaderData } from '../library/model'

export interface ReadingPlace {
  language: Language
  chapter: string
  anchor: string
}

interface Progress {
  completed: boolean
  place?: ReadingPlace
}

function isPlace(place: unknown): place is ReadingPlace {
  if (!place || typeof place !== 'object') return false
  const {language, chapter, anchor} = place as Partial<ReadingPlace>
  return (language === 'pt-br' || language === 'en')
    && typeof chapter === 'string' && /^[a-z0-9-]+$/.test(chapter)
    && typeof anchor === 'string' && /^trecho:\d+$/.test(anchor)
}

export function readProgress(raw: string | null) {
  const books = new Map<string, Progress>()
  try {
    for (const [id, value] of Object.entries<Partial<Progress>>(JSON.parse(raw ?? '{}'))) {
      const completed = value?.completed === true
      const place = isPlace(value?.place) ? value.place : undefined
      if (completed || place) books.set(id, {completed, place})
    }
  } catch { /* Ignore a damaged local preference. */ }
  return books
}

export function chapterAnchor(data: ReaderData, place?: ReadingPlace) {
  return place?.language === data.language && place.chapter === data.chapter.id ? place.anchor : undefined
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
  else {
    const same = place?.chapter === action.chapter && place.language === action.language && place.anchor === action.anchor
    place = same ? undefined : action
  }
  if (completed || place) next.set(id, {completed, place})
  else next.delete(id)
  return next
}

import { categories, categoriesFor, type Category } from '../library/categories.ts'
import { collections, searchKey, type BookSummary } from '../library/model.ts'
import type { CatalogSearch } from './catalog-filters'
import { fauna, type IllustratedProject } from './fauna.ts'
import { readingPosition } from './reading-order.ts'

export type Filter = Category | 'favoritos' | 'lendo' | 'todas'
export interface CategoryOption {
  key: Filter
  label: string
  books: BookSummary[]
  cover?: string
  color: string
}

const portraits: Partial<Record<Category, IllustratedProject>> = {
  csharp: 'Radar', apis: 'Pauta', testes: 'Expedição', arquitetura: 'Reembolsos',
  'banco-de-dados': 'Almoxarifado', infraestrutura: 'Virada',
}

// Count the exact books that would be shown when replacing the current filter.
// Keep portraits and categories stable even when the search yields no matches.
export function categoryOptions(books: BookSummary[], search: CatalogSearch,
  favorite: (id: string) => boolean, reading: (id: string) => boolean) {
  const words = searchKey(search.q ?? '').split(/\s+/).filter(Boolean).map(word => word.replaceAll('-', ' '))
  const matches = books.filter(book => {
    if (search.idioma && !book.editions.some(e => e.language === search.idioma)) return false
    if (!words.length) return true
    const animal = fauna(book.project).animal.replaceAll('-', ' ')
    const fields = searchKey([
      book.title, book.project, book.authors, collections[book.collection].name, animal,
      ...categoriesFor(book).map(key => categories[key]),
    ].join(' '))
    return words.every(word => fields.includes(word))
  })
  // The catalog arrives in title order. Stable sorts preserve it for ties.
  if (!search.ordem) matches.sort((a, b) => readingPosition(a) - readingPosition(b))
  else if (search.ordem === 'recentes') matches.sort((a, b) => b.publication.localeCompare(a.publication))
  else if (search.ordem === 'projeto') matches.sort((a, b) => (a.project || a.title).localeCompare(b.project || b.title, 'pt-BR'))
  const options: CategoryOption[] = [
    { key: 'todas', label: 'Todas', books: matches, color: '#a487ff' },
    { key: 'favoritos', label: 'Favoritos', books: matches.filter(book => favorite(book.id)), color: '#ff6f9c' },
    { key: 'lendo', label: 'Lendo', books: matches.filter(book => reading(book.id)), color: '#e79b36' },
  ]
  for (const key of Object.keys(categories) as Category[]) {
    const belongs = (book: BookSummary) => categoriesFor(book).includes(key)
    const group = books.filter(belongs)
    if (!group.length && key !== search.categoria) continue
    const portrait = group.find(book => book.cover && book.project === portraits[key]) ?? group.find(book => book.cover)
    options.push({ key, label: categories[key], books: matches.filter(belongs),
      cover: portrait?.cover, color: fauna(portrait?.project).color })
  }
  return options
}

export const pageSize = 8

// Unit circle, clockwise from twelve o'clock, shared by the glyph and its portraits.
export function orbitPoint(index: number, count: number) {
  const angle = 2 * Math.PI * index / count
  return { x: Math.sin(angle), y: -Math.cos(angle) }
}

export function nextPosition(key: string, current: number, total: number) {
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp': return (current + total - 1) % total
    case 'ArrowRight':
    case 'ArrowDown': return (current + 1) % total
    case 'Home': return 0
    case 'End': return total - 1
    case 'PageUp': return Math.max(0, current - pageSize)
    case 'PageDown': return Math.min(total - 1, current + pageSize)
  }
}

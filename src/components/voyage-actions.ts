import { useLocation, useMatch, useNavigate } from '@tanstack/solid-router'
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, Heart, Home, Map, Moon, Pause, Play, Search, Sun, Volume2, VolumeX,
} from 'lucide-solid'
import { readerParams, readerRoute, type Chapter, type ReaderData, type SearchHit } from '../library/model'
import type { CatalogSearch } from './catalog-filters'
import { usePreferences } from './preferences'

export interface Command {
  title: string
  detail: string
  icon: typeof BookOpen
  run: () => void
}

export function useVoyageActions(close: () => void, resume: () => void) {
  const navigate = useNavigate()
  const location = useLocation()
  const prefs = usePreferences()
  const page = useMatch({ from: readerRoute, shouldThrow: false, select: match => match.loaderData })
  const shelf = () => {
    const { pathname, search, state, href } = location()
    return pathname === '/' ? {search: search as CatalogSearch, key: state.shelfKey || state.__TSR_key || href} : state.shelf
  }

  async function read(hit: SearchHit) {
    close()
    await navigate({
      to: readerRoute, params: readerParams(hit.book.id, hit.language, hit.chapter.id),
      hash: hit.anchor ?? '', hashScrollIntoView: false, state: {shelf: shelf()},
      viewTransition: prefs.moving(),
    })
    // Also handle a second visit to the same URL and jumps within one chapter.
    const target = hit.anchor && document.querySelector<HTMLElement>(`article .markdown-body #${CSS.escape(hit.anchor)}`)
    if (target) {
      target.focus({preventScroll: true})
      target.setAttribute('data-search-hit', '')
      target.addEventListener('blur', () => target.removeAttribute('data-search-hit'), {once: true})
      target.scrollIntoView({block: 'center', behavior: 'instant'})
    } else {
      document.querySelector<HTMLElement>('main h1')?.focus({preventScroll: true})
      window.scrollTo({top: 0, behavior: 'instant'})
    }
  }

  async function library(search: CatalogSearch) {
    close()
    await navigate({to: '/', search, hash: '', state: {}, viewTransition: prefs.moving()})
    const target = document.getElementById('shelf-title')
    target?.focus({preventScroll: true})
    target?.scrollIntoView({block: 'start', behavior: 'instant'})
  }

  function commands(selected?: SearchHit) {
    const reading: ReaderData | undefined = page()
    const context = reading ?? selected
    const results: Command[] = []
    if (context) {
      const {book, language, next} = context
      const chapter = (chapter: Chapter) => () => { void read({book, language, chapter}) }
      if (next) results.push({
        title: 'Ir para o próximo capítulo', detail: [book.project, next.title].filter(Boolean).join(' · '),
        icon: ArrowRight, run: chapter(next),
      })
      results.push({
        title: 'Abrir o sumário do livro', detail: book.title, icon: BookOpen,
        run: chapter({id: 'sumario', title: 'Sumário'}),
      })
    }
    results.push(
      {title: 'Abrir livros favoritos', detail: 'Biblioteca', icon: Heart, run: () => library({favoritos: true})},
      {title: 'Abrir livros que estou lendo', detail: 'Biblioteca', icon: Bookmark, run: () => library({lendo: true})},
      {title: prefs.light() ? 'Usar tema escuro' : 'Usar tema claro', detail: 'Aparência',
        icon: prefs.light() ? Moon : Sun, run: prefs.toggleTheme},
      {title: prefs.soundLabel(), detail: 'Som ambiente', icon: prefs.sound() ? VolumeX : Volume2, run: prefs.toggleSound},
      {title: 'Voltar à pesquisa', detail: 'Busca', icon: Search, run: resume},
    )
    if (reading) {
      const previous = reading.previous
      if (previous) results.push({
        title: 'Ir para o capítulo anterior', detail: previous.title, icon: ArrowLeft,
        run: () => read({book: reading.book, language: reading.language, chapter: previous}),
      })
      results.push({
        title: 'Abrir mapa do livro', detail: reading.book.title, icon: Map,
        run() {
          close()
          document.querySelector<HTMLButtonElement>('.map-button')?.click()
        },
      })
    }
    if (context) {
      const {book} = context
      results.push({
        title: prefs.favorite(book.id) ? 'Remover livro dos favoritos' : 'Adicionar livro aos favoritos',
        detail: book.title, icon: Heart, run: () => prefs.toggleFavorite(book.id),
      })
    }
    if (!prefs.reduced()) results.push({
      title: prefs.moving() ? 'Pausar animações' : 'Ativar animações', detail: 'Aparência',
      icon: prefs.moving() ? Pause : Play, run: prefs.toggleMotion,
    })
    results.push({title: 'Voltar à estante', detail: 'Todos os livros', icon: Home, run: () => library({})})
    return results
  }
  return {read, commands}
}

import { createContext, createEffect, createSignal, onCleanup, onMount, useContext, type ParentProps } from 'solid-js'
import { createForestAudio, type ForestState } from './forest-audio'
import { readProgress, toggleProgress, type ReadingPlace } from './reading-state'

const storage = {
  get(key: string) {
    try { return localStorage.getItem('margem-' + key) } catch { return null }
  },
  set(key: string, value: string) {
    try { localStorage.setItem('margem-' + key, value) } catch { /* Private browsing: keep this session's state. */ }
  },
}

export const restorePreferencesScript = `
  try {
    if (localStorage.getItem('margem-theme') === 'light') document.documentElement.dataset.theme = 'light';
    if (localStorage.getItem('margem-motion') === 'off') document.documentElement.dataset.paused = '';
    if (localStorage.getItem('margem-sound') === 'off') document.documentElement.dataset.muted = '';
    const [, route, book] = location.pathname.split('/');
    if (route === 'livros' && book) {
      const favorites = JSON.parse(localStorage.getItem('margem-shelf') || '[]');
      if (Array.isArray(favorites) && favorites.includes(book)) document.documentElement.dataset.readerFavorite = '';
      const reading = JSON.parse(localStorage.getItem('margem-reading') || '{}');
      if (reading?.[book]?.completed === true) document.documentElement.dataset.readerCompleted = '';
    }
  } catch {}
`

function preferences() {
  const [light, setLight] = createSignal(false)
  const [moving, setMoving] = createSignal(false)
  const [sound, setSound] = createSignal(true)
  const [soundState, setSoundState] = createSignal<ForestState>('off')
  const [reduced, setReduced] = createSignal(false)
  const [shelf, setShelf] = createSignal<string[]>([])
  const [progress, setProgress] = createSignal(readProgress(null))
  const [searchShortcut, setSearchShortcut] = createSignal(true)
  const [ready, setReady] = createSignal(false)

  function applySound(enabled: boolean) {
    document.documentElement.toggleAttribute('data-muted', !enabled)
    setSound(enabled)
  }
  function restoreBooks() {
    try {
      const ids: unknown = JSON.parse(storage.get('shelf') ?? '[]')
      if (Array.isArray(ids)) setShelf(ids.filter(id => typeof id === 'string'))
    } catch { setShelf([]) }
  }
  onMount(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (media.matches && document.activeElement?.matches('.motion-toggle')) {
        document.querySelector<HTMLElement>('.theme-toggle')?.focus()
      }
      setReduced(media.matches)
      setMoving(!media.matches && !document.documentElement.hasAttribute('data-paused'))
    }
    function syncStorage(event: StorageEvent) {
      if (event.key === 'margem-shelf' || !event.key) restoreBooks()
      if (event.key === 'margem-reading' || !event.key) setProgress(readProgress(storage.get('reading')))
      if (event.key === 'margem-sound' || !event.key) applySound(storage.get('sound') !== 'off')
    }
    setLight(document.documentElement.dataset.theme === 'light')
    applySound(storage.get('sound') !== 'off')
    const forest = createForestAudio(setSoundState)
    createEffect(() => forest.set(sound(), light()))
    setSearchShortcut(storage.get('search-shortcut') !== 'off')
    restoreBooks()
    setProgress(readProgress(storage.get('reading')))
    // The reactive controls take over from the initial local preferences.
    delete document.documentElement.dataset.readerFavorite
    delete document.documentElement.dataset.readerCompleted
    sync()
    media.addEventListener('change', sync)
    window.addEventListener('storage', syncStorage)
    onCleanup(() => {
      forest.dispose()
      media.removeEventListener('change', sync)
      window.removeEventListener('storage', syncStorage)
    })
    setReady(true)
  })
  return {
    light, moving, reduced, ready, searchShortcut, sound, soundState,
    soundLabel: () => sound() ? 'Desligar sons da mata' : 'Ligar sons da mata',
    toggleSound() {
      const enabled = !sound()
      applySound(enabled)
      storage.set('sound', enabled ? 'on' : 'off')
    },
    toggleSearchShortcut() {
      storage.set('search-shortcut', setSearchShortcut(value => !value) ? 'on' : 'off')
    },
    toggleTheme() {
      const change = () => {
        const next = setLight(v => !v) ? 'light' : 'dark'
        document.documentElement.dataset.theme = next
        storage.set('theme', next)
      }
      if (!moving() || !document.startViewTransition) return change()
      document.documentElement.classList.add('changing-light')
      const transition = document.startViewTransition(change)
      const done = () => document.documentElement.classList.remove('changing-light')
      transition.finished.then(done, done)
    },
    toggleMotion() {
      const enabled = setMoving(v => !v)
      document.documentElement.toggleAttribute('data-paused', !enabled)
      storage.set('motion', enabled ? 'on' : 'off')
    },
    favorite: (id: string) => shelf().includes(id),
    progress: (id: string) => progress().get(id),
    toggleProgress(id: string, action: 'completed' | ReadingPlace) {
      const next = setProgress(books => toggleProgress(books, id, action))
      storage.set('reading', JSON.stringify(Object.fromEntries(next)))
    },
    importFavorites(ids: string[]) {
      try {
        const previous: unknown = JSON.parse(localStorage.getItem('margem-shelf') ?? '[]')
        if (!Array.isArray(previous) || !previous.every(id => typeof id === 'string')) return false
        const merged = [...new Set([...previous, ...shelf(), ...ids])]
        localStorage.setItem('margem-shelf', JSON.stringify(merged))
        setShelf(merged)
        return true
      } catch { return false }
    },
    toggleFavorite(id: string) {
      const next = setShelf(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id])
      storage.set('shelf', JSON.stringify(next))
    },
  }
}

const Preferences = createContext<ReturnType<typeof preferences>>()
export const usePreferences = () => useContext(Preferences)!
export function PreferenceProvider(props: ParentProps) {
  return <Preferences.Provider value={preferences()}>{props.children}</Preferences.Provider>
}

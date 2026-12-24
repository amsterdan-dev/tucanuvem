import { createContext, createEffect, createSignal, onCleanup, onMount, useContext, type ParentProps } from 'solid-js'
import { createForestAudio, type ForestState } from './forest-audio'
import { bookPreferences, preferencePrefix, storage } from './preference-storage'

export { restorePreferencesScript } from './preference-storage'

function preferences() {
  const [light, setLight] = createSignal(false)
  const [moving, setMoving] = createSignal(false)
  const [sound, setSound] = createSignal(true)
  const [soundState, setSoundState] = createSignal<ForestState>('off')
  const [reduced, setReduced] = createSignal(false)
  const {syncFavorites, syncProgress, ...books} = bookPreferences(report)
  const [searchShortcut, setSearchShortcut] = createSignal(true)
  const [ready, setReady] = createSignal(false)
  const [temporary, setTemporary] = createSignal(false)
  const unsaved = new Set<string>()
  let timeout: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timeout))

  function save(key: string, value: string) {
    report(key, storage.set(key, value))
  }

  function report(key: string, saved: boolean) {
    if (saved) {
      unsaved.delete(key)
      if (!unsaved.size) setTemporary(false)
      return
    }
    unsaved.add(key)
    setTemporary(true)
    clearTimeout(timeout)
    timeout = setTimeout(() => setTemporary(false), 6500)
  }

  function applySound(enabled: boolean) {
    document.documentElement.toggleAttribute('data-muted', !enabled)
    setSound(enabled)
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
    function syncStorage(event?: StorageEvent) {
      if (event?.storageArea && event.storageArea !== localStorage) return
      const changed = (key: string) => event?.key == null || event.key === preferencePrefix + key
      if (changed('shelf')) syncFavorites(event?.key === null)
      if (changed('reading')) syncProgress(event?.key === null)
      if (changed('sound')) applySound(storage.get('sound') !== 'off')
      if (changed('search-shortcut')) setSearchShortcut(storage.get('search-shortcut') !== 'off')
      if (changed('theme')) {
        const isLight = storage.get('theme') === 'light'
        document.documentElement.dataset.theme = isLight ? 'light' : 'dark'
        setLight(isLight)
      }
      if (changed('motion')) {
        document.documentElement.toggleAttribute('data-paused', storage.get('motion') === 'off')
        sync()
      }
    }
    syncStorage()
    const forest = createForestAudio(setSoundState)
    createEffect(() => forest.set(sound(), light()))
    // The reactive controls take over from the initial local preferences.
    delete document.documentElement.dataset.readerFavorite
    delete document.documentElement.dataset.readerCompleted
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
    ...books, light, moving, reduced, ready, searchShortcut, sound, soundState, temporary,
    soundLabel: () => sound() ? 'Desligar sons da mata' : 'Ligar sons da mata',
    toggleSound() {
      const enabled = !sound()
      applySound(enabled)
      save('sound', enabled ? 'on' : 'off')
    },
    toggleSearchShortcut() {
      save('search-shortcut', setSearchShortcut(value => !value) ? 'on' : 'off')
    },
    toggleTheme() {
      const change = () => {
        const next = setLight(v => !v) ? 'light' : 'dark'
        document.documentElement.dataset.theme = next
        save('theme', next)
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
      save('motion', enabled ? 'on' : 'off')
    },
  }
}

const Preferences = createContext<ReturnType<typeof preferences>>()
export const usePreferences = () => useContext(Preferences)!
export function PreferenceNotice() {
  const prefs = usePreferences()
  return <span role="status" class="preference-notice">
    {prefs.temporary() && 'O navegador não conseguiu salvar. Esta mudança vale só até recarregar a página.'}
  </span>
}

export function PreferenceProvider(props: ParentProps) {
  const prefs = preferences()
  return <Preferences.Provider value={prefs}>
    {props.children}
    <PreferenceNotice />
  </Preferences.Provider>
}

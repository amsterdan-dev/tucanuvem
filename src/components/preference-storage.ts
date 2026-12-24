import { createSignal } from 'solid-js'
import { mergeProgress, readProgress, toggleProgress, type ReadingPlace } from './reading-state.ts'

export const preferencePrefix = 'tucanuvem-'
const legacyPrefix = 'margem-'

export function readPreference(key: string) {
  return localStorage.getItem(preferencePrefix + key) ?? localStorage.getItem(legacyPrefix + key)
}

export function savePreference(key: string, value: string) {
  localStorage.setItem(preferencePrefix + key, value)
}

export function readFavorites(raw: string | null) {
  try {
    const ids: unknown = JSON.parse(raw ?? '[]')
    if (Array.isArray(ids)) return [...new Set(ids.filter((id): id is string => typeof id === 'string' && !!id))]
  } catch { /* Ignore malformed favorites without affecting other preferences. */ }
  return []
}

export const storage = {
  get(key: string) {
    // An unreadable key is different from a missing one. Never write an
    // incomplete list over a snapshot we could not read.
    try { return readPreference(key) } catch { return undefined }
  },
  set(key: string, value: string) {
    try {
      savePreference(key, value)
      return true
    } catch { return false }
  },
}

function mergeFavorites(saved: string[], edited: string[], latest: string[]) {
  const merged = new Set(latest)
  const before = new Set(saved)
  const after = new Set(edited)
  for (const id of before) if (!after.has(id)) merged.delete(id)
  for (const id of after) if (!before.has(id)) merged.add(id)
  if (merged.size === latest.length && latest.every(id => merged.has(id))) return latest
  return [...merged]
}

// A storage event can arrive after two tabs have both read the old list.
// Lock the whole read/merge/write, including imports, whenever possible.
async function withBookLock<T>(key: 'shelf' | 'reading', write: () => T) {
  let entered = false
  try {
    const locks = globalThis.navigator?.locks
    if (locks) return await locks.request(preferencePrefix + key, () => {
      entered = true
      return write()
    })
  } catch (error) {
    if (entered) throw error
    // Some browsers expose the API but deny access to it in private contexts.
  }
  return write()
}

type Edit<T> = (value: T) => T
type Report = (key: string, saved: boolean) => void

function bookList<T>(
  key: 'shelf' | 'reading', report: Report, read: (raw: string | null) => T, serialize: (value: T) => string,
  merge: (saved: T, edited: T, latest: T) => T,
) {
  let saved = read(null)
  let edited = saved // Includes failed writes, which can be retried on the next edit.
  const pending = new Set<Edit<T>>()
  const [visible, setVisible] = createSignal(saved)

  // Show every click immediately, but only commit it when its own lock is granted.
  function display() {
    let next = edited
    for (const edit of pending) next = edit(next)
    setVisible(() => next)
  }

  function update(edit?: Edit<T>) {
    const raw = storage.get(key)
    if (raw !== undefined) {
      const latest = read(raw)
      edited = merge(saved, edited, latest)
      saved = latest
    }
    if (edit) edited = edit(edited)
    if (edited === saved) report(key, true)
    else if (edit) {
      const success = raw !== undefined && storage.set(key, serialize(edited))
      if (success) saved = edited
      report(key, success)
    }
    display()
  }

  return {
    visible,
    sync(cleared = false) {
      if (cleared) {
        pending.clear()
        edited = saved
      }
      update()
    },
    change(edit: Edit<T>) {
      pending.add(edit)
      setVisible(edit)
      return withBookLock(key, () => {
        if (pending.delete(edit)) update(edit)
      })
    },
    // Imports are confirmed only after a successful write under the same lock.
    importValues(latest: T, add: Edit<T>) {
      const next = add(merge(saved, edited, latest))
      if (!storage.set(key, serialize(next))) return false
      saved = edited = next
      report(key, true)
      display()
      return true
    },
  }
}

export function bookPreferences(report: Report) {
  const shelf = bookList('shelf', report, readFavorites, ids => JSON.stringify(ids), mergeFavorites)
  const progress = bookList('reading', report, readProgress, books => JSON.stringify(Object.fromEntries(books)), mergeProgress)
  return {
    syncFavorites: shelf.sync,
    syncProgress: progress.sync,
    favorite: (id: string) => shelf.visible().includes(id),
    progress: (id: string) => progress.visible().get(id),
    toggleProgress(id: string, action: 'completed' | ReadingPlace) {
      const before = progress.visible()
      const after = toggleProgress(before, id, action)
      return progress.change(latest => mergeProgress(before, after, latest, action === 'completed' ? undefined : id))
    },
    toggleFavorite(id: string) {
      const before = shelf.visible()
      const after = before.includes(id) ? before.filter(item => item !== id) : [...before, id]
      return shelf.change(latest => mergeFavorites(before, after, latest))
    },
    importFavorites(ids: string[]) {
      return withBookLock('shelf', () => {
        try {
          const previous: unknown = JSON.parse(readPreference('shelf') ?? '[]')
          if (!Array.isArray(previous) || !previous.every(id => typeof id === 'string')) return false
          return shelf.importValues(previous, current => [...new Set([...current, ...ids])])
        } catch { return false }
      })
    },
  }
}

export const restorePreferencesScript = `
  try {
    const get = key => {
      const name = '${preferencePrefix}' + key;
      const current = localStorage.getItem(name);
      if (current !== null) return current;
      const previous = localStorage.getItem('${legacyPrefix}' + key);
      if (previous !== null) {
        try { localStorage.setItem(name, previous); } catch {}
      }
      return previous;
    };
    get('search-shortcut');
    const shelf = get('shelf');
    const progress = get('reading');
    if (get('theme') === 'light') document.documentElement.dataset.theme = 'light';
    if (get('motion') === 'off') document.documentElement.dataset.paused = '';
    if (get('sound') === 'off') document.documentElement.dataset.muted = '';
    const [, route, book] = location.pathname.split('/');
    if (route === 'livros' && book) {
      const parse = raw => { try { return JSON.parse(raw); } catch { return null; } };
      const favorites = parse(shelf);
      if (Array.isArray(favorites) && favorites.includes(book)) document.documentElement.dataset.readerFavorite = '';
      const reading = parse(progress);
      if (reading?.[book]?.completed === true) document.documentElement.dataset.readerCompleted = '';
    }
  } catch {}
`

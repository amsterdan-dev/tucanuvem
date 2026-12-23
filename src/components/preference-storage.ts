export const preferencePrefix = 'tucanuvem-'
const legacyPrefix = 'margem-'

export function readPreference(key: string) {
  return localStorage.getItem(preferencePrefix + key) ?? localStorage.getItem(legacyPrefix + key)
}

export function savePreference(key: string, value: string) {
  localStorage.setItem(preferencePrefix + key, value)
}

export const storage = {
  get(key: string) {
    try { return readPreference(key) } catch { return null }
  },
  set(key: string, value: string) {
    try { savePreference(key, value) } catch { /* Private browsing: keep this session's state. */ }
  },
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
      const favorites = JSON.parse(shelf || '[]');
      if (Array.isArray(favorites) && favorites.includes(book)) document.documentElement.dataset.readerFavorite = '';
      const reading = JSON.parse(progress || '{}');
      if (reading?.[book]?.completed === true) document.documentElement.dataset.readerCompleted = '';
    }
  } catch {}
`

import { createSignal, onMount, Show } from 'solid-js'
import { getBooks } from '../library/queries'
import { usePreferences } from './preferences'

const prefix = '#tucanuvem-salvos='

export function ShelfTransfer() {
  const prefs = usePreferences()
  const [message, setMessage] = createSignal('')
  const [books, setBooks] = createSignal<string[]>([])
  let dialog!: HTMLDialogElement

  async function transfer() {
    setMessage('Reunindo favoritos…')
    if (await prefs.importFavorites(books())) {
      setMessage('Favoritos reunidos nesta estante. A lista antiga continua disponível.')
    } else {
      setMessage('Não foi possível salvar neste navegador. Verifique o armazenamento do site e tente novamente pela estante antiga.')
    }
  }

  onMount(async () => {
    if (!location.hash.startsWith(prefix)) return
    const data = new URLSearchParams(location.hash.slice(prefix.length))
    const section = data.get('section') || ''
    const url = new URL(location.href)
    url.hash = section.startsWith('#') && !section.startsWith(prefix) ? section : ''
    history.replaceState(history.state, '', url.href)
    if (url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView()
    const pending = new Set(data.get('ids')?.split(','))
    try {
      const catalog = await getBooks()
      const ids = catalog.map(book => book.id).filter(id => pending.has(id))
      if (!ids.length) return
      setBooks(ids)
    } catch {
      setMessage('Não foi possível conferir os livros. Tente novamente pela estante antiga.')
    }
    dialog.showModal()
  })

  return <dialog class="shelf-transfer" ref={dialog} aria-labelledby="transfer-title">
    <h2 id="transfer-title">Importar favoritos</h2>
    <Show when={!message()} fallback={<p role="status">{message()}</p>}>
      <p>Vamos juntar {books().length === 1 ? '1 livro' : books().length + ' livros'} aos seus favoritos. A lista antiga fica intacta.</p>
      <button type="button" onClick={transfer}>Juntar favoritos</button>
    </Show>
    <button type="button" onClick={() => dialog.close()}>{message() ? 'Fechar' : 'Continuar aqui'}</button>
  </dialog>
}

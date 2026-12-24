import { useLocation } from '@tanstack/solid-router'
import { Keyboard, X } from 'lucide-solid'
import { For, Show } from 'solid-js'
import { loopDialogTab } from './keyboard'
import { PreferenceNotice, usePreferences } from './preferences'

const shelf = [
  ['↓ ou Enter', 'Sair da busca e ir aos resultados'],
  ['← ↑ ↓ →', 'Percorrer os livros ou as categorias'],
  ['Home / End', 'Ir ao primeiro ou ao último item'],
  ['Enter', 'Abrir o livro ou aplicar o filtro'],
  ['Espaço', 'Adicionar ou remover o livro dos favoritos'],
  ['Esc', 'Voltar aos filtros ou cancelar a escolha'],
]
const reader = [
  ['← ↑ ↓ →', 'Percorrer o mapa na direção da seta'],
  ['↑ ↓', 'Escolher uma seção no índice'],
  ['Home / End', 'Ir ao início ou ao fim do mapa ou índice'],
  ['Enter', 'Abrir o capítulo ou ir à seção'],
  ['↑ ↓ no texto', 'Percorrer os parágrafos em foco'],
  ['Enter no texto', 'Ampliar o parágrafo em foco'],
  ['Tab no texto', 'Acessar links, lupa e marcador do parágrafo'],
  ['Esc', 'Voltar do texto ao índice ou fechar o mapa'],
  ['← →', 'Alternar entre Anterior e Próximo no fim do texto'],
]

export function KeyboardGuide() {
  const prefs = usePreferences()
  const reading = useLocation({select: location => location.pathname.startsWith('/livros/')})
  let dialog!: HTMLDialogElement
  return (
    <>
      <button type="button" class="scene-control keyboard-guide" aria-label="Atalhos de teclado" title="Atalhos de teclado"
        aria-haspopup="dialog" aria-controls="keyboard-dialog" onClick={() => dialog.showModal()}>
        <Keyboard size={21} aria-hidden="true"/>
      </button>
      <dialog id="keyboard-dialog" aria-labelledby="keyboard-title" ref={dialog}
        onKeyDown={event => loopDialogTab(event, dialog)}
        onClick={event => { if (event.target === dialog) dialog.close() }}>
        <div>
          <div class="guide-title">
            <h2 id="keyboard-title">Atalhos de teclado</h2>
            <button type="button" class="icon-button" aria-label="Fechar atalhos" onClick={() => dialog.close()}>
              <X size={19} aria-hidden="true"/>
            </button>
          </div>
          <p>Use <kbd>Tab</kbd> para avançar entre controles e <kbd>Shift + Tab</kbd> para voltar.</p>
          <h3>Travessia</h3>
          <dl>
            <div><dt><kbd>Ctrl / ⌘ + K</kbd></dt><dd>Abrir ou fechar a busca em todos os livros</dd></div>
            <div><dt><kbd>↑ ↓</kbd></dt><dd>Escolher uma ilha e conferir o trecho encontrado</dd></div>
            <div><dt><kbd>&gt;</kbd></dt><dd>Na busca, mostrar os comandos do farol</dd></div>
            <div><dt><kbd>Enter</kbd></dt><dd>Abrir o trecho ou executar o comando</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>Voltar à busca ou fechar a Travessia</dd></div>
          </dl>
          <h3>{reading() ? 'Durante a leitura' : 'Na estante'}</h3>
          <dl>
            <For each={reading() ? reader : shelf}>{([key, action]) => (
              <div><dt><kbd>{key}</kbd></dt><dd>{action}</dd></div>
            )}</For>
          </dl>
          <label>
            <input type="checkbox" checked={prefs.searchShortcut()} onChange={prefs.toggleSearchShortcut}/>
            <span>Usar <kbd>/</kbd> para buscar livros e categorias</span>
          </label>
          <Show when={!reading() && prefs.searchShortcut()}>
            <small>Na estante, a barra leva à busca de livros. Na Órbita, abre o Índice de categorias.</small>
          </Show>
        </div>
        <PreferenceNotice />
      </dialog>
    </>
  )
}

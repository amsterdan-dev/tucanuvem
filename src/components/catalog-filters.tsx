import { Button } from '@kobalte/core/button'
import { TextField } from '@kobalte/core/text-field'
import { ChevronDown, Languages, Search, X } from 'lucide-solid'
import { For, onMount, onCleanup, Show } from 'solid-js'

import type { Category } from '../library/categories'
import { languages, type Collection, type Language } from '../library/model'
import { plainKey } from './keyboard'
import { usePreferences } from './preferences'

export interface CatalogSearch {
  favoritos?: boolean
  lendo?: boolean
  ordem?: 'alfabetica' | 'recentes' | 'projeto'
  q?: string
  categoria?: Category
  colecao?: Collection
  idioma?: Language
}

interface FilterProps {
  value: CatalogSearch
  change: (patch: Partial<CatalogSearch>) => void
}

export function CatalogSearchField(props: FilterProps & { enterResults: () => void }) {
  let input!: HTMLInputElement
  const prefs = usePreferences()

  onMount(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== '/' || !prefs.searchShortcut() || event.isComposing || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        (event.target instanceof Element && event.target.closest('dialog, input, select, textarea, [contenteditable]'))) return
      event.preventDefault()
      input.focus()
    }
    document.addEventListener('keydown', focusSearch)
    onCleanup(() => document.removeEventListener('keydown', focusSearch))
  })
  return (
    <TextField class="catalog-search" value={props.value.q ?? ''} onChange={(q) => props.change({ q: q || undefined })}>
      <Search size={19} aria-hidden="true" />
      <TextField.Input ref={input} type="search" autocomplete="off" placeholder="Buscar livro, projeto ou animal"
        aria-keyshortcuts={prefs.searchShortcut() ? '/' : undefined} maxLength={120}
        aria-label="Buscar livro, projeto ou animal" aria-describedby="search-help" onKeyDown={event => {
          if (plainKey(event) && (event.key === 'ArrowDown' || event.key === 'Enter')) {
            event.preventDefault()
            props.enterResults()
          }
        }}/>
      <span class="compact-search-hint" aria-hidden="true">Buscar</span>
      <span id="search-help" hidden>Também aceita autor e categoria. Seta para baixo ou Enter leva aos resultados.</span>
      <Show when={props.value.q} fallback={<Show when={prefs.searchShortcut()}><kbd aria-hidden="true">/</kbd></Show>}>
        <Button class="clear-query" aria-label="Limpar busca" onClick={() => {
          props.change({ q: undefined })
          input.focus()
        }}><X size={17} aria-hidden="true" /></Button>
      </Show>
    </TextField>
  )
}

export function LanguageFilter(props: FilterProps & { idiomas: Set<Language> }) {
  return (
    <Show when={props.idiomas.size > 1 || props.value.idioma}>
      <label class="language-filter">
        <span class="visually-hidden" id="catalog-edition-language">Idioma da edição</span>
        <Languages size={16} aria-hidden="true" />
        <select aria-labelledby="catalog-edition-language" onChange={event => {
          const idioma = (event.currentTarget.value || undefined) as Language | undefined
          if (!idioma && props.idiomas.size < 2) document.querySelector<HTMLElement>('.category-trigger')?.focus()
          props.change({ idioma })
        }}>
          <option value="" selected={!props.value.idioma}>Todos os idiomas</option>
          <For each={Object.entries(languages).filter(([key]) => props.idiomas.has(key as Language) || key === props.value.idioma)}>{([code, name]) =>
            <option value={code} selected={props.value.idioma === code}>{name}</option>}
          </For>
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </label>
    </Show>
  )
}

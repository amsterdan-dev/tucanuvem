import { useRouter } from '@tanstack/solid-router'
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, CircleX, CornerDownLeft, List, Moon, Search, Sun, X } from 'lucide-solid'
import { animate, type AnimationPlaybackControls } from 'motion'
import { batch, createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, type ParentProps } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { searchBooks } from '../library/queries'
import { searchKey, type SearchHit } from '../library/model'
import { fauna } from './fauna'
import { islandOffset, loopDialogTab, plainKey } from './keyboard'
import { PreferenceNotice, usePreferences } from './preferences'
import { easeOut } from './scene-motion'
import { useVoyageActions, type Command } from './voyage-actions'
import { Bank, Coast, Island, Lighthouse } from './voyage-scene'

type Option = SearchHit | Command
const optionId = (index: number) => 'voyage-result-' + index
const bookName = (hit: SearchHit) => hit.book.project || hit.book.title
const title = (hit: SearchHit) => hit.chapter.id === 'sumario' ? hit.chapter.title : hit.chapter.title.replace(/^\d+\.\s+/, '')
function detail(hit: SearchHit) {
  const number = hit.chapter.id.match(/^(\d+[a-z]?)(?:-|$)/)?.[1]
  const chapter = hit.chapter.id === 'sumario' ? fauna(hit.book.project).animal : number ? 'Capítulo ' + number : ''
  return [bookName(hit), chapter, hit.book.editions.length > 1 && hit.language.toUpperCase()].filter(Boolean).join(' · ')
}

function Highlight(props: {text: string; term: string}) {
  const text = () => props.text.normalize('NFC')
  const range = createMemo(() => {
    const term = searchKey(props.term.trim())
    const normalized = searchKey(text())
    const start = term ? normalized.indexOf(term) : -1
    return start < 0 || normalized.length !== text().length ? undefined : {start, end: start + term.length}
  })
  return <Show when={range()} fallback={props.text}>{r => <>
    {text().slice(0, r().start)}<mark>{text().slice(r().start, r().end)}</mark>{text().slice(r().end)}
  </>}</Show>
}

function Cover(props: {hit: SearchHit; lazy?: boolean}) {
  const [failed, setFailed] = createSignal(false)
  return <Show when={!failed() && props.hit.book.cover} fallback={<BookOpen size={32} aria-hidden="true"/>}>
    {url => <img alt="" src={url()} loading={props.lazy ? 'lazy' : 'eager'} draggable={false} onError={() => setFailed(true)}/>}
  </Show>
}

// Only five illustrated options are mounted, even for a term with hundreds of matches.
export function Voyage(props: ParentProps) {
  const router = useRouter()
  const prefs = usePreferences()
  let dialog!: HTMLDialogElement
  let input!: HTMLInputElement
  let preview: HTMLDivElement | undefined
  let openFirst = false
  const [opened, setOpened] = createSignal(false)
  const [query, setQuery] = createSignal('')
  const [command, setCommand] = createSignal<string>()
  const [commandHit, setCommandHit] = createSignal<SearchHit>()
  const [compact, setCompact] = createSignal(false)
  const [listChoice, setListChoice] = createSignal<boolean>()
  const asList = () => listChoice() ?? compact()
  const [cursor, setCursor] = createSignal(0)
  const [action, setAction] = createSignal(0)
  const [hits, setHits] = createSignal<SearchHit[]>([])
  const [pending, setPending] = createSignal(false)
  const [failed, setFailed] = createSignal(false)
  const [retry, setRetry] = createSignal(0)
  const [beam, setBeam] = createSignal(0)
  const [announcement, setAnnouncement] = createSignal('')
  const [mac, setMac] = createSignal(false)
  const commands = () => command() !== undefined
  const searching = () => !commands() && pending()
  const plain = () => commands() || asList()
  const selection = () => hits()[cursor()]
  const {read, commands: available} = useVoyageActions(close, resume)
  const options = createMemo<Option[]>(() => {
    if (!commands()) return hits()
    const needle = searchKey(command()!.trim())
    return available(commandHit())
      .filter(item => searchKey(item.title + ' ' + item.detail).includes(needle))
  })
  const total = () => options().length
  const current = () => commands() ? Math.min(action(), Math.max(0, total() - 1)) : cursor()
  const distance = (index: number) => islandOffset(index, current(), total())
  const visible = createMemo(() => plain() ? options() : options().filter((_, i) => Math.abs(distance(i)) <= 2))
  const status = () => {
    if (announcement()) return announcement()
    if (searching()) return 'Buscando nos livros…'
    if (!commands() && failed()) return 'Não foi possível consultar a biblioteca.'
    if (commands()) return total() ? total() + (total() === 1 ? ' ação' : ' ações') : 'Nenhum comando encontrado.'
    return total() ? total() + (total() === 1 ? ' resultado' : ' resultados') : 'Nenhum resultado. Tente outro termo.'
  }

  createEffect(() => {
    if (!opened()) return
    const term = query().trim()
    retry()
    const controller = new AbortController()
    openFirst = false
    setFailed(false)
    setPending(true)
    // Leave the islands in place between keystrokes. Never activate stale hits.
    const timer = setTimeout(async () => {
      try {
        const result = await searchBooks({data: term, signal: controller.signal})
        if (controller.signal.aborted) return
        batch(() => { setCursor(0); setHits(result); setPending(false) })
        if (openFirst && result.length && !commands() && document.activeElement === input) execute(result[0])
      } catch {
        if (!controller.signal.aborted) batch(() => { setHits([]); setPending(false); setFailed(true) })
      }
    }, term ? 140 : 0)
    onCleanup(() => { clearTimeout(timer); controller.abort() })
  })

  function aim() {
    if (!commands()) return
    const row = document.getElementById(optionId(current()))
    const light = dialog.querySelector<SVGCircleElement>('.lantern')
    if (!row || !light) return
    const target = row.getBoundingClientRect()
    const lamp = light.getBoundingClientRect()
    setBeam(Math.atan2(target.top + target.height / 2 - lamp.top - lamp.height / 2,
      target.left - lamp.left - lamp.width / 2) * 180 / Math.PI)
  }

  createEffect(() => {
    if (!opened() || !plain() || !total()) return
    const id = optionId(current())
    options()
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({block: 'nearest', behavior: 'instant'})
      aim()
    })
    onCleanup(() => cancelAnimationFrame(frame))
  })
  createEffect(() => {
    if (!opened() || plain() || !selection() || !prefs.moving()) return
    let motion: AnimationPlaybackControls | undefined
    const frame = requestAnimationFrame(() => {
      if (preview) motion = animate(preview, {opacity: [.48, 1], y: [8, 0]}, {duration: .3, ease: easeOut})
    })
    onCleanup(() => { cancelAnimationFrame(frame); motion?.cancel() })
  })

  function focusSearch() { input.focus({preventScroll: true}) }
  function open() {
    if (document.querySelector('dialog[open], .map-panel')) return
    setOpened(true)
    dialog.showModal()
    focusSearch()
    input.select()
  }
  function close() {
    dialog.close()
    setOpened(false)
    setCommand(undefined)
    setCommandHit(undefined)
    setQuery('')
    setHits([])
    setAnnouncement('')
  }
  function resume() {
    setCommand(undefined)
    setAnnouncement('')
    focusSearch()
  }
  function lighthouse(filter = '') {
    openFirst = false
    // Keep the same actions under the cursor even if a search finishes while typing.
    if (!commands()) setCommandHit(!pending() && query().trim() ? selection() : undefined)
    setCommand(filter)
    setAction(0)
    setAnnouncement('')
    focusSearch()
  }
  function edit(value: string) {
    setAnnouncement('')
    if (value.startsWith('>')) lighthouse(value.slice(1))
    else if (commands() && !value) resume()
    else { setCommand(undefined); setQuery(value) }
  }
  function choose(index: number) {
    if (!total() || searching()) return
    setAnnouncement('')
    const next = (index % total() + total()) % total()
    if (commands()) setAction(next)
    else setCursor(next)
  }
  function execute(option?: Option) {
    if (!option || searching()) return
    if ('book' in option) void read(option)
    else {
      option.run()
      if (commands()) {
        setAnnouncement(prefs.temporary() ? '' : 'Comando executado. ' + option.title + '.')
        focusSearch()
      }
    }
  }
  function keys(event: KeyboardEvent) {
    loopDialogTab(event, dialog)
    if (event.isComposing || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.target === input && event.key === '>' && !commands()) {
      event.preventDefault()
      lighthouse()
      return
    }
    if (!plainKey(event)) return
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault()
      if (searching()) openFirst = true
      else execute(options()[current()])
      return
    }
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 }
    if (Object.hasOwn(steps, event.key)) {
      event.preventDefault()
      choose(current() + steps[event.key])
      focusSearch()
    }
  }
  onMount(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform))
    const shortScreen = matchMedia('(max-height: 560px)')
    const fit = () => setCompact(shortScreen.matches)
    fit()
    shortScreen.addEventListener('change', fit)
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.shiftKey || event.altKey ||
          !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
      if (!opened() && document.querySelector('dialog[open], .map-panel')) return
      event.preventDefault()
      if (!event.repeat) opened() ? close() : open()
    }
    document.addEventListener('keydown', shortcut)
    window.addEventListener('resize', aim)
    onCleanup(router.subscribe('onBeforeNavigate', () => { if (opened()) close() }))
    onCleanup(() => {
      shortScreen.removeEventListener('change', fit)
      document.removeEventListener('keydown', shortcut)
      window.removeEventListener('resize', aim)
    })
  })

  return <>
    <button class="scene-control voyage-trigger" type="button" title="Buscar nos livros e executar comandos"
      aria-label="Buscar nos livros e executar comandos" aria-keyshortcuts="Control+k Meta+k"
      aria-haspopup="dialog" aria-controls="voyage" aria-expanded={opened()} onClick={open}>
      <Search size={19} aria-hidden="true"/><kbd aria-hidden="true">{mac() ? '⌘ K' : 'Ctrl K'}</kbd>
    </button>
    <dialog ref={dialog} id="voyage" aria-label="Travessia · Busca e comandos"
      classList={{'as-index': plain(), 'command-mode': commands(), 'searching': searching()}}
      onCancel={event => {event.preventDefault(); commands() ? resume() : close()}} onKeyDown={keys}>
      <Show when={opened()}>
        <Coast/>
        <Show when={commands()} fallback={<Bank/>}>
          <div class="beacon-frame" style={{'--facing': beam() + 'deg'}}><Lighthouse/></div>
        </Show>
        <div class="voyage-hud">
          <div class="voyage-logo">{props.children}</div>
          <div class="voyage-tools">
            <Show when={!commands()}>
              <button type="button" onClick={() => {setListChoice(!asList()); focusSearch()}}>
                <Show when={asList()} fallback={<List size={18} aria-hidden="true"/>}><BookOpen size={18} aria-hidden="true"/></Show>
                {asList() ? 'Ilhas' : 'Lista'}
              </button>
            </Show>
            <button type="button" aria-label={prefs.light() ? 'Usar tema escuro' : 'Usar tema claro'} onClick={prefs.toggleTheme}>
              <Sun class="sun-icon" size={20}/><Moon class="moon-icon" size={20}/>
            </button>
            <button type="button" aria-label="Fechar busca" onClick={close}>
              <Show when={!commands()}><kbd>Esc</kbd></Show><X size={19} aria-hidden="true"/>
            </button>
          </div>
        </div>
        <div class="voyage-field">
          <Show when={!commands()}><Search size={24} aria-hidden="true"/></Show>
          <input ref={input} type="text" role="combobox" autocomplete="off" spellcheck={false} maxLength={120}
            aria-label={commands() ? 'Buscar comando' : 'Buscar livros, capítulos e trechos'}
            aria-expanded="true" aria-autocomplete="list" aria-controls="voyage-options" aria-describedby="voyage-help"
            aria-activedescendant={total() && !searching() ? optionId(current()) : undefined}
            placeholder="Buscar livro, animal ou trecho…" value={commands() ? '>' + command() : query()}
            onInput={event => edit(event.currentTarget.value)}/>
          <Show when={commands() && !command()}><span aria-hidden="true">Buscar um comando…</span></Show>
          <Show when={query() || commands()}>
            <button type="button" aria-label={commands() ? 'Voltar à pesquisa' : 'Limpar busca'}
              onClick={() => {if (commands()) resume(); else {edit(''); focusSearch()}}}><CircleX size={19}/></button>
          </Show>
        </div>
        <span id="voyage-help" hidden>Setas para cima e para baixo escolhem um resultado. Enter abre. Digite o sinal de maior para acessar os comandos. Escape volta ou fecha.</span>
        <div class="voyage-tray">
          <div class="voyage-count"><strong>{commands() ? 'Comandos' : 'Resultados'}</strong><span role="status" aria-atomic="true">{status()}</span></div>
          <div id="voyage-options" role="listbox" aria-label={commands() ? 'Comandos' : 'Resultados'}
            onScroll={aim} aria-busy={searching()}>
            <For each={visible()}>{(item, i) => {
              const index = () => plain() ? i() : options().indexOf(item)
              const offset = () => distance(index())
              const selected = () => current() === index()
              const label = 'book' in item ? title(item) : item.title
              const meta = 'book' in item ? detail(item) : item.detail
              return <div role="option" id={optionId(index())} aria-selected={selected()}
                aria-posinset={index()+1} aria-setsize={total()}
                aria-label={label + '. ' + meta + ('book' in item && item.excerpt ? '. ' + item.excerpt : '')}
                class={plain() ? 'voyage-line' : 'voyage-spot'} data-position={offset()}
                style={{'--x': offset(), '--mag': Math.abs(offset())}}
                onPointerMove={event => {
                  if (plain() && event.pointerType === 'mouse' && !selected()) choose(index())
                }}
                onClick={() => {
                  if (plain() || selected()) execute(item)
                  else {choose(index()); focusSearch()}
                }}>
                <Show when={plain()} fallback={'book' in item && <>
                  <div class="voyage-port"><div class="voyage-arch"><Cover hit={item}/></div>
                    <Island variant={index()}/></div>
                  <span>{bookName(item)}</span>
                </>}>
                  {'book' in item ? <Cover hit={item} lazy/> : <div class="voyage-symbol"><Dynamic component={item.icon} size={23} aria-hidden="true"/></div>}
                  <div class="voyage-info"><strong><Highlight text={label} term={command() ?? query()}/></strong><small>{meta}</small></div>
                  <CornerDownLeft size={20} aria-hidden="true"/>
                </Show>
              </div>
            }}</For>
          </div>
          <Show when={!total()}>
            <div class="voyage-message">
              {status()}
              <Show when={!commands() && failed()}>
                <button type="button" onClick={() => {setRetry(v => v+1); focusSearch()}}>Tentar novamente</button>
              </Show>
            </div>
          </Show>
        </div>
        <Show when={!plain() && selection()}>{hit =>
          <div class="voyage-cross">
            <button type="button" aria-label="Resultado anterior" disabled={total() < 2} onClick={() => choose(current()-1)}><ChevronLeft/></button>
            <div class="voyage-page" ref={preview}>
              <div class="voyage-meta">{detail(hit())}<svg viewBox="-10 -11 20 22" width="13" height="14" fill="currentColor" aria-hidden="true"><use href="#mata:star"/></svg>{current()+1} de {total()}</div>
              <h2 classList={{long: title(hit()).length > 33}}>{title(hit())}</h2>
              <Show when={hit().excerpt || (hit().chapter.id !== 'sumario' && hit().book.title)}>{text =>
                <p lang={hit().language}><Highlight text={text()} term={query()}/></p>}
              </Show>
              <button type="button" class="voyage-go" onClick={() => execute(hit())}>
                {searching() ? 'Buscando…' : hit().anchor ? 'Ler neste ponto' : hit().chapter.id === 'sumario' ? 'Abrir livro' : 'Abrir capítulo'} <ArrowRight size={20}/>
              </button>
            </div>
            <button type="button" aria-label="Próximo resultado" disabled={total() < 2} onClick={() => choose(current()+1)}><ChevronRight/></button>
          </div>}
        </Show>
        <div class="voyage-keys">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navegar</span><span><kbd>Enter <CornerDownLeft size={14}/></kbd> {commands() ? 'Executar' : 'Abrir'}</span>
          <button type="button" onClick={() => commands() ? resume() : lighthouse()}>
            <kbd>{commands() ? 'Esc' : '>'}</kbd>{commands() ? 'Voltar à busca' : 'Comandos'}
          </button>
        </div>
      </Show>
      <PreferenceNotice />
    </dialog>
  </>
}

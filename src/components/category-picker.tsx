import { ArrowLeft, Bookmark, BookOpen, Check, ChevronLeft, ChevronRight, Heart, Library, Search, X } from 'lucide-solid'
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { searchKey } from '../library/model'
import { nextPosition, orbitPoint, pageSize, type CategoryOption, type Filter } from './category-options'
import { loopDialogTab } from './keyboard'
import { createOrbitMotion } from './orbit-motion'
import { OrbitForest, OrbitSky } from './orbit-scene'
import { usePreferences } from './preferences'

interface PickerProps {
  options: CategoryOption[]
  selected?: Filter
  choose: (key: Filter) => void
}

function quantity(option: CategoryOption) {
  return option.books.length === 1 ? '1 livro' : option.books.length + ' livros'
}

function OrbitIcon(props: { count: number }) {
  return (
    <svg class="orbit-glyph" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="3.3"/>
      <For each={Array.from({length: props.count}, (_, i) => orbitPoint(i, props.count))}>{({x,y}) =>
        <circle cx={12 + 9 * x} cy={12 + 9 * y} r="1.85"/>
      }</For>
    </svg>
  )
}

function Portrait(props: { option: CategoryOption }) {
  return (
    <span class="category-portrait" aria-hidden="true" style={{ '--tone': props.option.color }}>
      <Show when={props.option.cover} fallback={
        props.option.key === 'todas' ? <Library/> : props.option.key === 'favoritos' ? <Heart/>
          : props.option.key === 'lendo' ? <Bookmark/> : <BookOpen/>
      }>{src => <img src={src()} alt="" loading="lazy"/>}</Show>
    </span>
  )
}

function Hints(props: { index?: boolean }) {
  return (
    <div class="category-hints" aria-hidden="true">
      <span><kbd>{props.index ? '↑' : '←'}</kbd><kbd>{props.index ? '↓' : '→'}</kbd> explorar</span>
      <span><kbd>Enter</kbd> filtrar</span><span><kbd>Esc</kbd> fechar</span>
    </div>
  )
}

function CategoryIndex(props: PickerProps & { back: () => void; close: () => void }) {
  let input!: HTMLInputElement
  const [query, setQuery] = createSignal('')
  const [cursor, setCursor] = createSignal(Math.max(0, props.options.findIndex(o => o.key === props.selected)))
  const matches = createMemo(() => {
    const term = searchKey(query().trim())
    return props.options.filter(o => searchKey(o.label).includes(term))
  })
  const activeId = () => matches()[cursor()] ? 'category-' + matches()[cursor()].key : undefined
  function move(position: number) {
    setCursor(position)
    const id = activeId()
    if (id) document.getElementById(id)?.scrollIntoView({block: 'nearest'})
  }
  onMount(() => {
    input.focus({ preventScroll: true })
    move(cursor())
  })

  function navigate(event: KeyboardEvent) {
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !matches().length) return
    if (event.key === 'Enter') {
      event.preventDefault()
      props.choose(matches()[cursor()].key)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      move(nextPosition(event.key, cursor(), matches().length)!)
    }
  }

  return (
    <div class="category-index">
      <header>
        <button type="button" class="category-icon" aria-label="Voltar à órbita" onClick={props.back}><ArrowLeft aria-hidden="true"/></button>
        <h2 id="category-title">Categorias</h2>
        <button type="button" class="category-icon" aria-label="Fechar categorias" onClick={props.close}><X aria-hidden="true"/></button>
      </header>
      <div class="category-field">
        <Search size={21} aria-hidden="true"/>
        <input ref={input} role="combobox" autocomplete="off" aria-label="Buscar categoria" placeholder="Buscar categoria"
          aria-controls="category-list" aria-expanded="true" aria-autocomplete="list" aria-activedescendant={activeId()}
          onInput={event => { setQuery(event.currentTarget.value); move(0) }} onKeyDown={navigate}/>
      </div>
      <div id="category-list" role="listbox" aria-label="Categorias">
        <For each={matches()}>{(option, i) => (
          <div role="option" id={'category-' + option.key} classList={{ highlighted: i() === cursor() }}
            aria-selected={option.key === props.selected}
            onPointerMove={event => { if (event.pointerType === 'mouse') setCursor(i()) }}
            onMouseDown={event => event.preventDefault()} onClick={() => props.choose(option.key)}>
            <Portrait option={option}/>
            <strong>{option.label}</strong>
            <span class="category-count">{quantity(option)}</span>
            <span class="category-covers" aria-hidden="true">
              <For each={option.books.filter(book => book.cover).slice(0,3)}>{book => <img alt="" src={book.cover} loading="lazy"/>}</For>
            </span>
            <span class="category-check" aria-hidden="true"><Show when={option.key === props.selected}><Check size={17}/></Show></span>
          </div>
        )}</For>
      </div>
      <span class="category-notice" role="status">{matches().length ? '' : 'Nenhuma categoria encontrada.'}</span>
      <Hints index />
    </div>
  )
}

export function CategoryPicker(props: PickerProps) {
  let trigger!: HTMLButtonElement
  let dialog!: HTMLDialogElement
  const prefs = usePreferences()
  const [open, setOpen] = createSignal(false)
  const [index, setIndex] = createSignal(false)
  const [position, setPosition] = createSignal<number>()
  const [hover, setHover] = createSignal<CategoryOption>()
  const selected = () => props.options.findIndex(o => o.key === props.selected)
  const current = () => position() ?? Math.max(0, selected())
  const preview = () => hover() ?? props.options[current()]
  const page = () => Math.floor(current() / pageSize)
  const pages = () => Math.ceil(props.options.length / pageSize)
  const ring = createMemo(() => props.options.slice(page() * pageSize, (page() + 1) * pageSize))
  const motion = createOrbitMotion()
  let closing = false
  let prefix = ''
  let lastKey = 0

  createEffect(() => { if (!prefs.moving()) motion.finish() })
  onMount(() => {
    window.addEventListener('resize', motion.finish)
    onCleanup(() => {
      window.removeEventListener('resize', motion.finish)
      document.body.style.removeProperty('--category-scrollbar')
      motion.dispose()
    })
  })

  function focusPosition(n: number) {
    setHover(undefined)
    setPosition(n)
    dialog.querySelector<HTMLButtonElement>('.orbit-choice[tabindex="0"]')?.focus()
  }

  function show() {
    if (open()) return
    // A root scrollbar-gutter would change the vw units used by the masthead.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.setProperty('--category-scrollbar', scrollbar + 'px')
    setOpen(true)
    dialog.showModal()
    focusPosition(current())
    if (prefs.moving()) motion.play(trigger, dialog)
  }
  function showIndex() {
    if (closing) return
    motion.finish()
    setIndex(true)
  }
  function dismiss(key?: Filter) {
    if (closing || !open()) return
    closing = true
    function restore() {
      dialog.close()
      document.body.style.removeProperty('--category-scrollbar')
      setOpen(false)
      setIndex(false)
      setPosition(undefined)
      setHover(undefined)
      prefix = ''
      closing = false
      trigger.focus({preventScroll: true})
      if (key && key !== props.selected) props.choose(key)
    }
    if (prefs.moving()) motion.play(trigger, dialog, restore)
    else restore()
  }
  const close = () => dismiss()
  function navigate(event: KeyboardEvent) {
    if (closing || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
    const next = nextPosition(event.key, current(), props.options.length)
    if (next !== undefined) {
      event.preventDefault()
      prefix = ''
      focusPosition(next)
    } else if (event.key.length === 1 && event.key !== ' ' && event.key !== '/') {
      event.preventDefault()
      const letter = searchKey(event.key)
      prefix = event.timeStamp - lastKey < 800 ? prefix + letter : letter
      lastKey = event.timeStamp
      const found = props.options.findIndex(o => searchKey(o.label).startsWith(prefix))
      if (found >= 0) focusPosition(found)
    }
  }
  function dialogKeys(event: KeyboardEvent) {
    if (closing) return event.preventDefault()
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === '/' && !index() && prefs.searchShortcut()) {
      event.preventDefault()
      showIndex()
    } else loopDialogTab(event, dialog)
  }
  return (
    <>
      <button ref={trigger} type="button" class="category-trigger" aria-haspopup="dialog" aria-expanded={open()}
        aria-controls="category-dialog" aria-describedby="category-current" aria-label="Categorias" onClick={show}>
        <OrbitIcon count={ring().length}/><span>Categorias</span>
      </button>
      <span id="category-current" hidden>{props.options[selected()]?.label}</span>
      <dialog ref={dialog} id="category-dialog" class="category-dialog" classList={{'show-index': index()}}
        aria-labelledby="category-title" onKeyDown={dialogKeys}
        on:cancel={event => { event.preventDefault(); close() }}
        onClick={event => { if (event.target === dialog) close() }}>
        <Show when={!index()} fallback={
          <CategoryIndex options={props.options} selected={props.selected} choose={dismiss} close={close}
            back={() => { setIndex(false); focusPosition(current()) }}/>
        }>
          <div class="category-orbit" onClick={event => { if (event.target === event.currentTarget) close() }}>
            <div class="orbit-scenery" aria-hidden="true"><Show when={open()}><OrbitForest/></Show></div>
            <header>
              <h2 id="category-title"><OrbitIcon count={ring().length}/>Categorias</h2>
              <button type="button" class="open-index" aria-label="Buscar categoria" aria-keyshortcuts={prefs.searchShortcut() ? '/' : undefined} onClick={showIndex}>
                <Search size={18} aria-hidden="true"/><span>Buscar categoria</span>
              </button>
              <button type="button" class="category-icon" aria-label="Fechar categorias" onClick={close}><X aria-hidden="true"/></button>
            </header>
            <div class="orbit-path">
              <OrbitIcon count={ring().length}/>
              <div class="orbit-globe" aria-hidden="true" style={{'--hue': preview().color}}>
                <Show when={open()}><OrbitSky/></Show>
                <div class="orbit-caption" classList={{long: preview().label.length > 9}}>
                  <strong>{preview().label}</strong><span>{quantity(preview())}</span>
                </div>
              </div>
              <p class="visually-hidden" id="orbit-help">Use as setas para explorar e Enter para filtrar. {prefs.searchShortcut() && 'Barra para buscar. '}Escape fecha sem alterar.</p>
              <div role="toolbar" aria-label="Categorias" aria-describedby="orbit-help" onKeyDown={navigate}>
                <For each={ring()}>{(option,i) => {
                  const point = () => orbitPoint(i(), ring().length)
                  const applied = () => option.key === props.selected
                  return (
                    <button type="button" class="orbit-choice" classList={{ 'favorite-filter': option.key === 'favoritos' }}
                      style={{left: (50 + 50 * point().x) + '%', top: (50 + 50 * point().y) + '%'}}
                      tabIndex={i() === current() % pageSize ? 0 : -1} aria-pressed={applied()}
                      onPointerMove={e => { if (!closing && e.pointerType === 'mouse') setHover(option) }}
                      onPointerLeave={() => { if (!closing) setHover(undefined) }} onClick={() => dismiss(option.key)}>
                      <span class="orbit-face">
                        <Portrait option={option}/>
                        <Show when={applied()}><span class="category-check"><Check size={16} aria-hidden="true"/></span></Show>
                      </span>
                      <span class="orbit-name">{option.label}</span>
                      <span class="visually-hidden">, {quantity(option)}</span>
                    </button>
                  )
                }}</For>
              </div>
            </div>
            <Show when={pages() > 1} fallback={<Hints/>}>
              <div class="orbit-pages">
                <button type="button" class="category-icon" aria-label="Página anterior" onClick={() => focusPosition(((page()+pages()-1) % pages()) * pageSize)}>
                  <ChevronLeft aria-hidden="true"/>
                </button>
                <span role="status">Página {page()+1} de {pages()}</span>
                <button type="button" class="category-icon" aria-label="Próxima página" onClick={() => focusPosition(((page()+1) % pages()) * pageSize)}>
                  <ChevronRight aria-hidden="true"/>
                </button>
              </div>
            </Show>
          </div>
        </Show>
      </dialog>
    </>
  )
}

import { ArrowLeft, Bookmark, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Library, Search, X } from 'lucide-solid'
import { animate } from 'motion/mini'
import { createMemo, createSignal, For, onMount, Show } from 'solid-js'
import { searchKey } from '../library/model'
import { nextPosition, pageSize, type CategoryOption, type Filter } from './category-options'
import { loopDialogTab } from './keyboard'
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

function OrbitIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
      <circle cx="12" cy="12" r="3"/>
      <For each={[[12,3],[12,21],[4,7.5],[20,7.5],[4,16.5],[20,16.5]]}>{([x,y]) =>
        <circle cx={x} cy={y} r="2"/>
      }</For>
    </svg>
  )
}

function Portrait(props: { option: CategoryOption }) {
  return (
    <span class="category-portrait" aria-hidden="true" style={{ '--tone': props.option.color }}>
      <Show when={props.option.cover} fallback={
        props.option.key === 'todas' ? <Library/> : props.option.key === 'salvos' ? <Bookmark/> : <BookOpen/>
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
  let prefix = ''
  let lastKey = 0

  function focusPosition(n: number) {
    setHover(undefined)
    setPosition(n)
    dialog.querySelector<HTMLButtonElement>('.orbit-choice[tabindex="0"]')?.focus()
  }

  function unfold() {
    if (!prefs.moving()) return
    const origin = trigger.getBoundingClientRect()
    const parts = dialog.querySelectorAll<HTMLElement>('.orbit-globe,.orbit-choice')
    const boxes = Array.from(parts, el => el.getBoundingClientRect())
    parts.forEach((el, i) => {
      const rect = boxes[i]
      const x = origin.left + origin.width/2 - rect.left - rect.width/2
      const y = origin.top + origin.height/2 - rect.top - rect.height/2
      animate(el, { transform: [`translate(${x}px,${y}px) scale(.14)`, 'none'], opacity: [0, 1] },
        { duration: .54, delay: i * .022, ease: [.16,.82,.22,1] })
    })
  }

  function show() {
    setOpen(true)
    dialog.showModal()
    focusPosition(current())
    unfold()
  }
  function close() {
    dialog.close()
    setOpen(false)
    setIndex(false)
    setPosition(undefined)
    setHover(undefined)
    prefix = ''
    trigger.focus({preventScroll: true})
  }
  function choose(key: Filter) {
    close()
    if (key !== props.selected) props.choose(key)
  }
  function navigate(event: KeyboardEvent) {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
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
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === '/' && !index() && prefs.searchShortcut()) {
      event.preventDefault()
      setIndex(true)
    } else loopDialogTab(event, dialog)
  }
  return (
    <>
      <button ref={trigger} type="button" class="category-trigger" aria-haspopup="dialog" aria-expanded={open()}
        aria-controls="category-dialog" aria-describedby="category-current" onClick={show}>
        <OrbitIcon/>Categorias<ChevronDown size={16} aria-hidden="true"/>
      </button>
      <span id="category-current" hidden>{props.options[selected()]?.label}</span>
      <dialog ref={dialog} id="category-dialog" class="category-dialog" classList={{'show-index': index()}}
        aria-labelledby="category-title" onKeyDown={dialogKeys}
        on:cancel={event => { event.preventDefault(); close() }}
        onClick={event => { if (event.target === dialog) close() }}>
        <Show when={!index()} fallback={
          <CategoryIndex options={props.options} selected={props.selected} choose={choose} close={close}
            back={() => { setIndex(false); focusPosition(current()) }}/>
        }>
          <div class="category-orbit" onClick={event => { if (event.target === event.currentTarget) close() }}>
            <Show when={open()}><OrbitForest/></Show>
            <header>
              <h2 id="category-title"><OrbitIcon/>Categorias</h2>
              <button type="button" class="open-index" aria-label="Buscar categoria" aria-keyshortcuts={prefs.searchShortcut() ? '/' : undefined} onClick={() => setIndex(true)}>
                <Search size={18} aria-hidden="true"/><span>Buscar categoria</span>
              </button>
              <button type="button" class="category-icon" aria-label="Fechar categorias" onClick={close}><X aria-hidden="true"/></button>
            </header>
            <div class="orbit-path">
              <div class="orbit-globe" aria-hidden="true" style={{'--hue': preview().color}}>
                <Show when={open()}><OrbitSky/></Show>
                <div class="orbit-caption" classList={{long: preview().label.length > 9}}>
                  <strong>{preview().label}</strong><span>{quantity(preview())}</span>
                </div>
              </div>
              <p class="visually-hidden" id="orbit-help">Use as setas para explorar e Enter para filtrar. {prefs.searchShortcut() && 'Barra para buscar. '}Escape fecha sem alterar.</p>
              <div role="toolbar" aria-label="Categorias" aria-describedby="orbit-help" onKeyDown={navigate}>
                <For each={ring()}>{(option,i) => {
                  const angle = () => 2 * Math.PI * i() / ring().length
                  const applied = () => option.key === props.selected
                  return (
                    <button type="button" class="orbit-choice" classList={{ 'saved-filter': option.key === 'salvos' }}
                      style={{left: (50 + 50 * Math.sin(angle())) + '%', top: (50 - 50 * Math.cos(angle())) + '%'}}
                      tabIndex={i() === current() % pageSize ? 0 : -1} aria-pressed={applied()}
                      onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(option) }}
                      onPointerLeave={() => setHover(undefined)} onClick={() => choose(option.key)}>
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

import { Bookmark, Search, X } from 'lucide-solid'
import { createEffect, createSignal, on, onCleanup, Show } from 'solid-js'
import { Portal } from 'solid-js/web'
import type { ReaderData } from '../library/model'
import { loopDialogTab, plainKey } from './keyboard'
import { usePreferences } from './preferences'
import { chapterAnchor, markedParagraph, paragraphSignature } from './reading-state'

export function ParagraphActions(props: {body: HTMLDivElement; data: ReaderData}) {
  const prefs = usePreferences()
  const [current, setCurrent] = createSignal<HTMLParagraphElement>()
  const [notice, setNotice] = createSignal('')
  const place = () => prefs.progress(props.data.book.id)?.place
  const [marked, setMarked] = createSignal<HTMLParagraphElement>()
  const selected = () => !!current() && current() === marked()
  const action = () => selected() ? 'Remover marcador' : 'Marcar onde parei'
  let dialog!: HTMLDialogElement
  let enlarged!: HTMLDivElement
  let flight: Animation | undefined
  let source: HTMLParagraphElement | undefined

  function bookmark(paragraph: HTMLParagraphElement) {
    const {book, chapter, language} = props.data
    const saved = place()
    const remove = selected() && saved
    prefs.toggleProgress(book.id, remove || {
      language, chapter: chapter.id, anchor: paragraph.id, signature: paragraphSignature(paragraph),
    })
    setNotice(remove ? 'Marcador removido.' : 'Última parada marcada neste parágrafo.')
  }

  function finish() {
    flight?.cancel()
    flight = undefined
    // Keep the trigger visible until the browser has restored focus to it.
    dialog.close()
    source?.removeAttribute('data-enlarged')
    source = undefined
    enlarged.replaceChildren()
  }

  function close() {
    if (!flight || !prefs.moving()) return finish()
    if (flight.playbackRate < 0) return
    flight.onfinish = finish
    flight.reverse()
  }

  function zoom(paragraph: HTMLParagraphElement) {
    if (dialog.open) return
    source = paragraph
    // Keep inline formatting and links, without duplicating anchors or reader controls.
    const copy = paragraph.cloneNode(true) as HTMLParagraphElement
    copy.querySelector('.paragraph-tools')?.remove()
    copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'))
    enlarged.replaceChildren(...copy.childNodes)
    dialog.showModal()
    enlarged.scrollTop = 0
    enlarged.tabIndex = enlarged.scrollHeight > enlarged.clientHeight ? 0 : -1
    paragraph.setAttribute('data-enlarged', '')
    if (!prefs.moving()) return

    const from = paragraph.getBoundingClientRect()
    const to = enlarged.getBoundingClientRect()
    const x = from.left + from.width / 2 - (to.left + to.width / 2)
    const y = from.top + from.height / 2 - (to.top + to.height / 2)
    const scale = parseFloat(getComputedStyle(paragraph).fontSize) / parseFloat(getComputedStyle(enlarged).fontSize)
    flight = dialog.animate([
      {transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: .5},
      {transform: 'none', opacity: 1},
    ], {duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)'})
  }

  createEffect(() => {
    if (prefs.moving() || !flight) return
    if (flight.playbackRate < 0) finish()
    else {
      flight.cancel()
      flight = undefined
    }
  })

  createEffect(() => {
    const saved = place()
    const paragraph = saved && chapterAnchor(props.data, saved) ? markedParagraph(props.body, saved) : undefined
    setMarked(paragraph)
    if (!paragraph) return
    paragraph.setAttribute('data-bookmarked', '')
    onCleanup(() => paragraph.removeAttribute('data-bookmarked'))
  })

  // One moving pair of controls and a single Tab stop, even in long chapters.
  createEffect(on(() => props.data, () => {
    const body = props.body
    const paragraphs = Array.from(body.querySelectorAll<HTMLParagraphElement>('p[id^="trecho:"]'))
      .filter(p => p.textContent?.trim())
    if (!paragraphs.length) return
    let cursor = paragraphs[0]
    cursor.tabIndex = 0
    function setCursor(paragraph: HTMLParagraphElement) {
      if (cursor === paragraph) return
      cursor.tabIndex = -1
      cursor = paragraph
      cursor.tabIndex = 0
    }
    function activate(event: PointerEvent | FocusEvent) {
      if (dialog.open || !(event.target instanceof Element)) return
      const p = event.target.closest('p')
      if (p === current() && event.type !== 'focusin') return
      if (event.type === 'pointermove') {
        if (event instanceof PointerEvent && event.buttons) return
        // Moving the portal would detach the control being used by keyboard.
        const focus = document.activeElement
        if (focus?.matches(':focus-visible') && current()?.contains(focus)) return
      }
      if (event.type === 'focusin' && event.target.matches('h1,h2,h3,h4,h5,h6')) {
        // After a section jump, Tab should reach that section's paragraphs.
        const heading = event.target
        const next = paragraphs.find(p => heading.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING)
        if (next) setCursor(next)
        return
      }
      if (!p || !paragraphs.includes(p)) return
      if (event.type === 'focusin') setCursor(p)
      setCurrent(p)
    }
    function move(event: KeyboardEvent) {
      if (!plainKey(event) || event.target !== cursor) return
      if (event.key === 'Enter') {
        event.preventDefault()
        zoom(cursor)
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const next = paragraphs[paragraphs.indexOf(cursor) + (event.key === 'ArrowDown' ? 1 : -1)]
        if (!next) return
        event.preventDefault()
        next.focus({preventScroll: true})
        next.scrollIntoView({block: 'nearest', behavior: 'instant'})
      }
    }
    // Scrolling with the keyboard can send pointerover to a stationary mouse.
    body.addEventListener('pointermove', activate)
    body.addEventListener('pointerdown', activate)
    body.addEventListener('focusin', activate)
    body.addEventListener('keydown', move)
    onCleanup(() => {
      body.removeEventListener('pointermove', activate)
      body.removeEventListener('pointerdown', activate)
      body.removeEventListener('focusin', activate)
      body.removeEventListener('keydown', move)
      if (dialog.open) finish()
      setCurrent(undefined)
      setNotice('')
    })
  }))

  return <>
    <Show when={current()}>{paragraph =>
      <Portal mount={paragraph()} ref={el => { el.className = 'paragraph-tools' }}>
        <div lang="pt-BR" role="group" aria-label="Ações do parágrafo">
          <button type="button" aria-label="Ampliar parágrafo" title="Ampliar parágrafo" aria-haspopup="dialog"
            onClick={() => zoom(paragraph())}><Search size={18} aria-hidden="true" /></button>
          <button type="button" aria-label={action()} title={action()} aria-pressed={selected()}
            onClick={() => bookmark(paragraph())}><Bookmark size={18} fill={selected() ? 'currentColor' : 'none'} aria-hidden="true" /></button>
        </div>
      </Portal>}
    </Show>
    <span class="visually-hidden" role="status" lang="pt-BR">{notice()}</span>
    <dialog class="paragraph-dialog" aria-label="Parágrafo ampliado" ref={dialog}
      onCancel={event => { event.preventDefault(); close() }}
      onKeyDown={event => loopDialogTab(event, dialog)}
      onClick={event => {
        if (event.target === dialog) close()
        else if (event.target instanceof Element && event.target.closest('a')) finish()
      }}>
      <div>
        <button type="button" class="icon-button" aria-label="Fechar ampliação" onClick={close}>
          <X size={20} aria-hidden="true" />
        </button>
        <div class="markdown-body enlarged-text" ref={enlarged} />
      </div>
    </dialog>
  </>
}

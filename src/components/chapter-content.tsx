import { createSignal, onCleanup } from 'solid-js'

export function ChapterContent(props: { html: string; bodyRef: (element: HTMLDivElement) => void }) {
  const [status, setStatus] = createSignal('')
  let lastAttempt = 0
  let feedbackButton: HTMLButtonElement | undefined
  let resetTimer: ReturnType<typeof setTimeout> | undefined

  function resetFeedback() {
    clearTimeout(resetTimer)
    if (feedbackButton) {
      feedbackButton.textContent = 'Copiar'
      delete feedbackButton.dataset.copyState
      feedbackButton = undefined
    }
    setStatus('')
  }

  async function copyCode(event: MouseEvent) {
    const target = event.target
    if (!(target instanceof HTMLButtonElement) || !target.classList.contains('code-copy-button')) return
    const code = target.closest('.code-block')?.querySelector('pre > code')?.textContent
    if (code == null) return

    resetFeedback()
    const attempt = ++lastAttempt
    let copied = true
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      copied = false
    }
    if (attempt !== lastAttempt || !target.isConnected) return

    feedbackButton = target
    target.dataset.copyState = copied ? 'copied' : 'failed'
    target.textContent = copied ? 'Copiado' : 'Falha ao copiar'
    setStatus(copied ? 'Código copiado.' : 'Falha ao copiar. Selecione o código para copiar manualmente.')
    resetTimer = setTimeout(resetFeedback, 2400)
  }

  onCleanup(() => clearTimeout(resetTimer))

  return (
    <>
      <div class="markdown-body" innerHTML={props.html} ref={props.bodyRef} on:click={copyCode} />
      <span class="visually-hidden" role="status" lang="pt-BR">{status()}</span>
    </>
  )
}

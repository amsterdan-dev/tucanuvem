import MarkdownIt, { type Env, type MarkdownIt as MarkdownEngine, type Token } from 'markdown-it'
import footnote from 'markdown-it-footnote'
import { katex } from '@mdit/plugin-katex'
import highlight from 'highlight.js/lib/common'

import type { OutlineHeading } from './model'

interface RenderContext extends Env {
  href: (original: string) => string
  imageSrc: (original: string) => string
}

interface MarkdownHeadings {
  outline: OutlineHeading[]
  aliases: Map<string, string>
}

const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  highlight(code, language) {
    if (!language || !highlight.getLanguage(language)) return ''
    return highlight.highlight(code, { language, ignoreIllegals: true }).value
  },
}).use(footnote).use(katex, { trust: false, throwOnError: false })

for (const type of ['fence', 'code_block'] as const) {
  const render = markdown.renderer.rules[type]!
  markdown.renderer.rules[type] = (...args) =>
    `<div class="code-block" id="trecho:${args[1]}" tabindex="-1"><div class="code-block-toolbar">` +
    '<button type="button" class="code-copy-button" aria-label="Copiar bloco de código" lang="pt-BR">Copiar</button></div>' +
    render(...args) + '</div>\n'
}

markdown.core.ruler.after('inline', 'reference-links', ({ tokens }) => {
  const links = new Map<string, Token>()
  for (const token of tokens) {
    for (const child of token.children ?? []) {
      const href = child.type === 'link_open' ? child.attrGet('href') : null
      if (typeof href === 'string' && /^#reference-\d+(?:-source)?$/.test(href) && !links.has(href)) {
        links.set(href, child)
      }
    }
  }

  // A bibliography entry links back to the first citation, like the source edition.
  for (const [href, citation] of links) {
    if (href.endsWith('-source')) continue
    const entry = links.get(`${href}-source`)
    if (!entry) continue
    citation.attrSet('id', `${href.slice(1)}-source`)
    entry.attrSet('id', href.slice(1))
  }
})

export function slug(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function inlineText(tokens: Token['children']): string {
  return (tokens ?? []).map((node) =>
    node.type === 'softbreak' ? ' ' : node.children ? inlineText(node.children) : node.content,
  ).join('').trim()
}

const callouts: Record<string, string> = {
  info: 'Informação', note: 'Nota', tip: 'Dica', warning: 'Atenção',
  important: 'Importante', example: 'Exemplo', caution: 'Atenção',
}

markdown.core.ruler.after('inline', 'library-callouts', (state) => {
  state.tokens.forEach((token, index) => {
    if (token.type !== 'blockquote_open') return
    const firstInline = state.tokens[index + 2]
    const firstText = firstInline?.children?.[0]
    const match = firstText?.content.match(/^\[!([\w-]+)\]\s*(.*)$/)
    if (!match || !firstText || !firstInline.children) return
    token.attrJoin('class', 'callout')
    token.attrSet('data-kind', match[1].toLowerCase())
    firstText.content = match[2] || callouts[match[1].toLowerCase()] || match[1]
    const open = new MarkdownIt.Token('strong_open', 'strong', 1)
    open.attrSet('class', 'callout-title')
    const close = new MarkdownIt.Token('strong_close', 'strong', -1)
    firstInline.children.splice(0, 1, open, firstText, close)
    if (firstInline.children[3]?.type === 'softbreak') firstInline.children.splice(3, 1)
  })
})

function links(markdown: MarkdownEngine) {
  const link = markdown.renderer.rules.link_open
  markdown.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
    const token = tokens[index]
    const href = token.attrGet('href')
    if (typeof href === 'string' && href) token.attrSet('href', (env as RenderContext).href(href))
    return link ? link(tokens, index, options, env, renderer)
      : renderer.renderToken(tokens, index, options)
  }

  const image = markdown.renderer.rules.image!
  markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
    const token = tokens[index]
    const src = token.attrGet('src')
    if (typeof src === 'string') token.attrSet('src', (env as RenderContext).imageSrc(src))
    token.attrSet('loading', 'lazy')
    token.attrSet('decoding', 'async')
    token.attrSet('referrerpolicy', 'no-referrer')
    return image(tokens, index, options, env, renderer)
  }
}

markdown.use(links)

function indexHeadings(tokens: Token[]): MarkdownHeadings {
  const headings: MarkdownHeadings = { outline: [], aliases: new Map() }
  const counts = new Map<string, number>()
  const sections = tokens.flatMap((token, index) => {
    if (token.type !== 'heading_open') return []
    const title = inlineText(tokens[index + 1]?.children)
    const depth = Number(token.tag[1])
    const base = slug(title) || 'secao'
    const count = (counts.get(base) ?? 0) + 1
    counts.set(base, count)
    return [{token, title, depth, base, original: count === 1 ? base : `${base}-${count}`}]
  })
  // "Uso 2" e a segunda seção "Uso" disputam o mesmo endereço. Reserve
  // todos os destinos antigos antes de atribuir outro ID à segunda ocorrência.
  const reserved = new Set(sections.map(section => section.original))
  const used = new Set<string>()
  for (const {token, title, depth, base, original} of sections) {
    let id = original
    if (used.has(id)) {
      let count = counts.get(base)!
      do { id = `${base}-${++count}` } while (reserved.has(id))
      counts.set(base, count)
      reserved.add(id)
    }
    used.add(id)
    token.attrSet('id', id)
    token.attrSet('tabindex', '-1')
    const nativeSlug = title.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s+/g, '-')
    if (!reserved.has(nativeSlug) && !headings.aliases.has(nativeSlug)) headings.aliases.set(nativeSlug, id)
    if (depth >= 2 && depth <= 3 && title) headings.outline.push({ id, title, depth })
  }
  return headings
}

export interface Passage { anchor: string; text: string; heading?: boolean; code?: boolean }

// Both the reader and the search index walk the same parsed blocks. A colon
// cannot occur in a heading slug. Tight lists have no rendered <p> of their own.
function passages(tokens: Token[], collect?: Passage[]) {
  // The reader supplies the title as H1. Keep its ID available for incoming links.
  const first = tokens.findIndex((token) => token.type === 'heading_open')
  if (first >= 0 && tokens[first].tag === 'h1') {
    const id = tokens[first].attrGet('id')
    const anchor = new MarkdownIt.Token('html_block', '', 0)
    anchor.content = id ? `<span id="${id}" class="document-anchor" aria-hidden="true"></span>` : ''
    tokens.splice(first, 3, anchor)
  }

  tokens.forEach((token, i) => {
    if (token.type === 'fence' || token.type === 'code_block') {
      collect?.push({anchor: `trecho:${i}`, text: token.content.trim().replace(/\s+/g, ' ').normalize('NFC'), code: true})
      return
    }
    if (token.type !== 'inline') return
    const parent = tokens[i - 1]
    if (!parent) return
    const heading = parent.type === 'heading_open'
    if (heading && parent.tag === 'h1') return
    const block = parent.hidden ? tokens[i - 2] : parent
    if (!block || !['paragraph_open', 'list_item_open', 'heading_open', 'td_open', 'th_open'].includes(block.type)) return
    const anchor = String(block.attrGet('id') || `trecho:${i}`)
    if (!heading) {
      block.attrSet('id', anchor)
      block.attrSet('tabindex', '-1')
    }
    if (!collect) return
    const text = inlineText(token.children).replace(/\s+/g, ' ').normalize('NFC')
    if (text) collect.push(heading ? { anchor, text, heading } : { anchor, text })
  })
}

export function markdownPassages(source: string) {
  const tokens = markdown.parse(source, {})
  indexHeadings(tokens)
  const result: Passage[] = []
  passages(tokens, result)
  return result
}

export async function renderMarkdown(
  source: string,
  href: RenderContext['href'],
  imageSrc: RenderContext['imageSrc'],
) {
  const env: RenderContext = { href: (value) => value, imageSrc }
  const tokens = markdown.parse(source, env)
  const headings = indexHeadings(tokens)

  env.href = (target) => {
    if (!target.startsWith('#') || target.startsWith('#fn')) return href(target)
    const fragment = decoded(target.slice(1))
    return `#${headings.aliases.get(fragment) ?? (slug(fragment) || fragment)}`
  }

  passages(tokens)
  return { html: markdown.renderer.render(tokens, markdown.options, env), outline: headings.outline }
}

export function decoded(value: string) {
  try { return decodeURIComponent(value) } catch { return value }
}

export function readTitle(source: string) {
  // A abertura habitual pode ser lida isoladamente. Referências, títulos
  // sublinhados e preâmbulos precisam do contexto completo do Markdown.
  const opening = source.match(/^(?:[ \t]*\r?\n)* {0,3}#[ \t]+[^\r\n]*/)?.[0]
  const tokens = markdown.parse(opening && !opening.includes('[') ? opening : source, {})
  const first = tokens.findIndex(token => token.type === 'heading_open' && token.tag === 'h1')
  return first < 0 ? '' : inlineText(tokens[first + 1]?.children)
}

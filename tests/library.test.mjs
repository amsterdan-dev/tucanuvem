import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, stat, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { parse } from 'parse5'

import { readingGuide } from '../scripts/reading-order.mjs'
import { categoryOptions, nextPosition, pageSize } from '../src/components/category-options.ts'
import { orbitFrame } from '../src/components/orbit-motion.ts'
import { fauna } from '../src/components/fauna.ts'
import { islandOffset, mapColumn, mapPosition, plainKey, shelfPosition } from '../src/components/keyboard.ts'
import { chapterAnchor, readProgress, toggleProgress } from '../src/components/reading-state.ts'
import { decoded, markdownPassages, renderMarkdown, slug } from '../src/library/markdown.server.ts'
import { bookImageUrl, bookProjectUrl, collections, languages, readerUrl } from '../src/library/model.ts'
import { get, noStore, start } from './support/server.mjs'

const library = process.env.BIBLIOTECA_DIR || '../tucanuvem-library/books'
const summary = 'Sumário.md'
const imageTypes = new Map([
  ['.gif', 'image/gif'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
])

async function entries(directory) {
  return readdir(directory, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') return []
    throw error
  })
}

async function inventory() {
  const editions = []
  const chapters = new Map()
  const assets = new Map()

  for (const { directory } of Object.values(collections)) {
    const shelf = join(library, directory)
    for (const folder of await entries(shelf)) {
      if (!folder.isDirectory() || folder.name.startsWith('.')) continue
      const info = JSON.parse(await readFile(join(shelf, folder.name, 'book.json'), 'utf8'))
      if (info.access !== 'public') continue
      const id = slug([info.name, info.edition, info.publication].join(' - '))
      for (const language of Object.keys(languages)) {
        const path = join(shelf, folder.name, language)
        const files = await entries(path)
        if (!files.length) continue
        assert(files.some((file) => file.isFile() && file.name === summary), `Sumário ausente em ${path}`)
        editions.push(readerUrl(id, language, 'sumario'))

        for (const file of files) {
          if (!file.isFile() || !file.name.endsWith('.md')) continue
          const route = readerUrl(id, language, file.name === summary ? 'sumario' : slug(file.name.slice(0, -3)))
          assert(!chapters.has(route), `Rota duplicada em ${path}/${file.name}`)
          chapters.set(route, { language, file: join(path, file.name) })
        }

        for (const [category, getUrl] of [['imagens', bookImageUrl], ['arquivos', bookProjectUrl]]) {
          const directory = join(path, category)
          for (const file of await entries(directory)) {
            if (!file.isFile()) continue
            const type = category === 'imagens'
              ? imageTypes.get(file.name.match(/\.[^.]+$/)?.[0].toLowerCase())
              : file.name.endsWith('.tar.gz') && 'application/gzip'
            if (!type) continue
            const { size } = await stat(join(directory, file.name))
            assets.set(getUrl(id, language, file.name), { size, type })
          }
        }
      }
    }
  }

  return { editions, chapters, assets }
}

const attr = (node, key) => node.attrs?.find((item) => item.name === key)?.value
const hasClass = (node, name) => attr(node, 'class')?.split(/\s+/).includes(name)

function* elements(node) {
  if (node.tagName) yield node
  for (const child of node.childNodes ?? []) yield* elements(child)
}

async function checkInBatches(items, check, failures) {
  const batchSize = 12
  for (let offset = 0; offset < items.length; offset += batchSize) {
    await Promise.all(items.slice(offset, offset + batchSize).map(async (item) => {
      try {
        await check(...item)
      } catch (error) {
        failures.push(`${item[0]} — ${error.message}`)
      }
    }))
  }
}

test('cada livro público tem uma posição única e o guia de leitura está atualizado', async () => {
  const expected = await readingGuide()
  assert.equal(await readFile('docs/ordem-de-leitura.md', 'utf8'), expected,
    'Atualize a lista em src/components/reading-order.ts e rode node scripts/reading-order.mjs')
})

test('a espécie da cena coincide com a ficha editorial quando o clone está disponível', t => {
  const dir = library
  const path = join(dir, '../docs/capas/colecao.json')
  if (!existsSync(path)) return t.skip('amostra sem registro de capas')
  const animals = new Set()
  for (const { projeto, animal } of Object.values(JSON.parse(readFileSync(path, 'utf8')))) {
    const scene = fauna(projeto)
    assert.equal(scene.scene, projeto, 'cena de ' + projeto)
    assert.equal(scene.animal, animal, 'animal de ' + projeto)
    assert(!animals.has(animal), animal)
    animals.add(animal)
  }
})

test('a abertura e todas as seções formam um único texto na ordem do índice', async () => {
  const source = '# Capítulo\n\nAbertura.\n\n## Primeira\n\nInício.\n\n### Exemplo\n\nMeio.\n\n## Segunda\n\nFim.'
  const { html, outline } = await renderMarkdown(source, url => url, url => url)
  const blocks = [...elements(parse(html))].filter(node => ['p', 'h2', 'h3'].includes(node.tagName))
  assert.deepEqual(blocks.map(node => node.childNodes[0].value),
    ['Abertura.', 'Primeira', 'Início.', 'Exemplo', 'Meio.', 'Segunda', 'Fim.'])
  assert.deepEqual(blocks.filter(node => node.tagName !== 'p').map(node => attr(node, 'id')),
    outline.map(section => section.id))
  assert(blocks.filter(node => node.tagName !== 'p').every(node => attr(node, 'tabindex') === '-1'))
})

test('a Travessia centraliza a ilha ativa e oferece até dois vizinhos de cada lado, inclusive nas pontas', () => {
  for (const count of [1, 2, 3, 4, 5, 6, 127]) {
    for (let active = 0; active < count; active++) {
      const offsets = Array.from({length: count}, (_, i) => islandOffset(i, active, count))
      assert.equal(offsets[active], 0)
      assert.equal(new Set(offsets).size, count)
      assert.equal(offsets.filter(x => Math.abs(x) <= 2).length, Math.min(5, count))
      if (count > 2) assert.equal(offsets[(active - 1 + count) % count], -1)
      if (count > 1) assert.equal(offsets[(active + 1) % count], 1)
    }
  }
})

test('as setas percorrem a lista um livro por vez e respeitam os limites de cada eixo no mapa', () => {
  for (const key of ['ArrowDown', 'ArrowRight']) {
    assert.equal(shelfPosition(key, 8, 21, 1), 9)
    assert.equal(shelfPosition(key, 20, 21, 1), 20)
  }
  for (const key of ['ArrowUp', 'ArrowLeft']) {
    assert.equal(shelfPosition(key, 8, 21, 1), 7)
    assert.equal(shelfPosition(key, 0, 21, 1), 0)
  }
  for (const columns of [1, 2, 3, 4, 5]) {
    assert.equal(shelfPosition('ArrowDown', 0, 21, columns), columns)
    assert.equal(shelfPosition('ArrowUp', columns, 21, columns), 0)
    assert.equal(shelfPosition('ArrowUp', 0, 21, columns), 0)
    assert.equal(shelfPosition('ArrowRight', columns - 1, 21, columns), columns)
    assert.equal(shelfPosition('ArrowLeft', columns, 21, columns), columns - 1)
    assert.equal(shelfPosition('Home', 11, 21, columns), 0)
    assert.equal(shelfPosition('End', 3, 21, columns), 20)
    assert.equal(shelfPosition('Tab', 0, 21, columns), undefined)
  }
  assert.equal(shelfPosition('ArrowDown', 19, 21, 5), 20)
  assert.equal(shelfPosition('ArrowDown', 20, 21, 5), 20)
  for (const flag of ['altKey', 'ctrlKey', 'shiftKey', 'metaKey', 'isComposing', 'defaultPrevented']) {
    assert.equal(plainKey({ [flag]: true }), false)
  }
})

test('o mapa segue a posição dos pontos mesmo nas linhas invertidas e incompletas', () => {
  assert.deepEqual(Array.from({length: 8}, (_, i) => mapColumn(i, 3)), [1, 2, 3, 3, 2, 1, 1, 2])
  assert.equal(mapPosition('ArrowDown', 0, 8, 3), 5)
  assert.equal(mapPosition('ArrowRight', 5, 8, 3), 4)
  assert.equal(mapPosition('ArrowLeft', 4, 8, 3), 5)
  assert.equal(mapPosition('ArrowRight', 3, 8, 3), 3)
  assert.equal(mapPosition('ArrowDown', 3, 8, 3), 7)
  assert.equal(mapPosition('ArrowUp', 7, 8, 3), 4)
  assert.equal(mapPosition('ArrowDown', 0, 4, 2), 3)
  assert.equal(mapPosition('ArrowRight', 3, 4, 2), 2)
  assert.equal(mapPosition('Home', 3, 4, 2), 0)
  assert.equal(mapPosition('End', 0, 4, 2), 3)
  assert.equal(mapPosition('Enter', 3, 4, 2), undefined)
})

test('a última parada é única por livro, sobrevive à recarga e independe da conclusão', () => {
  const place = { language: 'pt-br', chapter: '01-inicio', anchor: 'trecho:3' }
  const page = { language: place.language, chapter: { id: place.chapter } }
  let books = toggleProgress(readProgress(null), 'a', place)
  books = toggleProgress(books, 'a', 'completed')
  books = toggleProgress(books, 'b', place)
  const second = { ...place, chapter: '02-fim' }
  books = toggleProgress(books, 'a', second)
  books = readProgress(JSON.stringify(Object.fromEntries(books)))
  assert.deepEqual(books.get('a'), { completed: true, place: second })
  assert.equal(chapterAnchor(page, books.get('a').place), undefined)
  assert.equal(chapterAnchor(page, books.get('b').place), place.anchor)
  assert.equal(chapterAnchor({ ...page, language: 'en' }, place), undefined)
  books = toggleProgress(books, 'a', second)
  assert.deepEqual(books.get('a'), { completed: true, place: undefined })
  books = toggleProgress(books, 'a', 'completed')
  assert.equal(books.has('a'), false)
  assert.deepEqual(books.get('b'), { completed: false, place })
})

test('dados locais inválidos não viram destinos de navegação', () => {
  assert.equal(readProgress('{').size, 0)
  const place = { language: 'pt-br', chapter: 'sumario', anchor: 'trecho:4' }
  const books = readProgress(JSON.stringify({
    a: { place: { ...place, language: 'outro' } },
    b: { place: { ...place, chapter: '../livro' } },
    c: { completed: true, place: { ...place, anchor: 'conteudo' } },
    d: null,
  }))
  assert.deepEqual([...books], [['c', { completed: true, place: undefined }]])
})

test('a órbita e o índice contam a busca por categoria, favoritos e livros com marcador', () => {
  const books = ['Pauta', 'Expedição', 'Circula'].map((project, id) => ({
    id: String(id), project, title: project, collection: 'csharp', cover: '/' + project + '.webp',
    editions: [{ language: id === 2 ? 'en' : 'pt-br' }],
  }))
  const byProject = (search) => categoryOptions(books, search, id => id === '1', id => id === '0')
  const options = byProject({ categoria: 'testes', idioma: 'pt-br', ordem: 'projeto' })
  assert.equal(options[1].label, 'Favoritos')
  assert.deepEqual(options.map(o => [o.key, o.books.map(b => b.project)]), [
    ['todas', ['Expedição', 'Pauta']], ['favoritos', ['Expedição']], ['lendo', ['Pauta']], ['csharp', []],
    ['apis', ['Expedição', 'Pauta']], ['testes', ['Expedição']],
  ])
  const matching = byProject({ q: 'pinguim api', favoritos: true })
  assert.deepEqual(matching.map(o => o.books.length), [1, 1, 0, 0, 1, 1])
  assert.deepEqual(byProject({ q: 'pauta', lendo: true }).find(o => o.label === 'Lendo').books, [books[0]])
  assert.equal(matching.find(o => o.key === 'apis').cover, '/Pauta.webp')
  assert.deepEqual(byProject({ q: 'c# perereca-de-olhos-vermelhos' })[0].books, [books[0]])
  assert.equal(byProject({ categoria: 'go' }).find(o => o.key === 'go').books.length, 0)
  const personal = categoryOptions(books, {}, () => true, id => id !== '1')
  assert.deepEqual(personal[1].books.map(b => b.project), ['Circula', 'Pauta', 'Expedição'])
  assert.deepEqual(personal[2].books.map(b => b.project), ['Circula', 'Pauta'])
  assert.deepEqual(books.map(b => b.project), ['Pauta', 'Expedição', 'Circula'])
})

test('a órbita se recolhe no centro e no diâmetro do ícone em telas largas e estreitas', () => {
  for (const [left, top, size, iconX, iconY] of [[420, 148, 440, 406, 475], [45, 220, 230, 38, 180]]) {
    const path = { left, top, width: size, height: size }
    const icon = { left: iconX - 11, top: iconY - 11, width: 22, height: 22 }
    const folded = orbitFrame(0, icon, path)
    assert.equal(left + size / 2 + folded.x, iconX)
    assert.equal(top + size / 2 + folded.y, iconY)
    assert.equal(size * folded.scale, 22 * 18 / 24)
    assert.equal(folded.sky, 0)
    assert.equal(folded.portraits, 0)
    const open = orbitFrame(1, icon, path)
    assert(Math.abs(open.x) + Math.abs(open.y) + Math.abs(open.turn) < 1e-6)
    assert.deepEqual([open.scale, open.portraits, open.labels, open.sky], [1, 1, 1, 1])
  }
})

test('a navegação por setas é circular e a última página pode ter menos de oito categorias', () => {
  assert.equal(pageSize, 8)
  assert.equal(nextPosition('ArrowDown', 7, 10), 8)
  assert.equal(nextPosition('ArrowUp', 8, 10), 7)
  assert.equal(nextPosition('ArrowRight', 9, 10), 0)
  assert.equal(nextPosition('ArrowLeft', 0, 10), 9)
  assert.equal(nextPosition('PageDown', 0, 10), 8)
  assert.equal(nextPosition('PageDown', 4, 10), 9)
  assert.equal(nextPosition('PageUp', 9, 10), 1)
  assert.equal(nextPosition('Home', 9, 10), 0)
  assert.equal(nextPosition('End', 0, 10), 9)
  assert.equal(nextPosition('Tab', 0, 10), undefined)
})

test('uma coleção e um idioma ainda oferecem categorias, com livros em vários assuntos', async t => {
  const root = await mkdtemp(join(tmpdir(), 'tucanuvem-categorias-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (const project of ['Pauta', 'Expedição', 'Novo']) {
    const dir = join(root, 'csharp', project)
    await mkdir(join(dir, 'pt-br'), { recursive: true })
    await writeFile(join(dir, 'book.json'), JSON.stringify({
      name: project, project, access: 'public', edition: '1ª edição', publication: project === 'Novo' ? '2026' : '2025',
    }))
    await writeFile(join(dir, 'pt-br', summary), '# ' + project + '\n\n[Início](01.md)')
    await writeFile(join(dir, 'pt-br', '01.md'), '# Início\n\nTexto.')
  }
  const base = await start(t, { BIBLIOTECA_DIR: root })
  const single = await get(base, '/livros/novo-1-edicao-2026/pt-br/sumario')
  assert.equal(single.status, 200)
  const info = [...elements(parse(await single.text()))].find(node => hasClass(node, 'document-edition'))
  const label = info.childNodes.map(n => n.value ?? '').join('').trim()
  assert.match(label, /1 capítulo$/)

  async function shelf(query) {
    const response = await get(base, '/' + query)
    assert.equal(response.status, 200)
    const nodes = [...elements(parse(await response.text()))]
    const header = nodes.find(node => hasClass(node, 'site-header'))
    const links = [...elements(header)].filter(node => node.tagName === 'a')
    assert.deepEqual(links.map(node => attr(node, 'href')), ['/'])
    assert(hasClass(links[0], 'wordmark'))
    const heading = nodes.find(node => hasClass(node, 'shelf-heading'))
    const order = ['category-trigger', 'catalog-search', 'sorting']
    const controls = [...elements(heading)].filter(node => order.some(name => hasClass(node, name)))
    assert.equal(controls.length, order.length)
    order.forEach((name, i) => assert(hasClass(controls[i], name), name))
    const [trigger, search, sorting] = controls
    const sortOptions = [...elements(sorting)].filter(node => node.tagName === 'option')
    assert.deepEqual(sortOptions.map(node => node.childNodes[0].value),
      ['Ordem de leitura', 'Ordem alfabética', 'Mais recentes', 'Por projeto'])
    assert.deepEqual(sortOptions.filter(node => attr(node, 'selected') !== undefined).map(node => attr(node, 'value')),
      [new URLSearchParams(query).get('ordem') ?? ''])
    assert.equal(attr(trigger, 'aria-haspopup'), 'dialog')
    assert.equal(attr(trigger, 'aria-expanded'), 'false')
    const dialog = nodes.find(node => attr(node, 'id') === attr(trigger, 'aria-controls'))
    assert.equal(dialog.tagName, 'dialog')
    assert.equal(attr(dialog, 'open'), undefined)
    const group = [...elements(dialog)].find(node => attr(node, 'role') === 'toolbar')
    assert.equal(attr(group, 'aria-label'), 'Categorias')
    const choices = [...elements(group)].filter(node => node.tagName === 'button')
    assert.equal(choices.length, 6)
    const icons = [...elements(trigger)].filter(node => node.tagName === 'svg')
    assert.equal(icons.length, 1)
    assert(hasClass(icons[0], 'orbit-glyph'))
    assert.equal([...elements(icons[0])].filter(node => node.tagName === 'circle').length, choices.length + 1)
    assert.equal(choices.filter(node => attr(node, 'tabindex') === '0').length, 1)
    const active = [...elements(group)].filter(node => attr(node, 'aria-pressed') === 'true')
    assert.equal(active.length, new URLSearchParams(query).has('colecao') ? 0 : 1)
    const favorites = [...elements(group)].filter(node => hasClass(node, 'favorite-filter'))
    assert.equal(favorites.length, 1)
    assert.equal(attr(favorites[0], 'aria-pressed'), String(new URLSearchParams(query).get('favoritos') === 'true'))
    const list = nodes.filter(node => hasClass(node, 'book-list'))
    assert.equal(list.length, 1)
    assert.equal(attr(list[0], 'role'), 'toolbar')
    assert.equal(attr(list[0], 'aria-orientation'), 'vertical')
    assert.equal(attr(list[0], 'aria-describedby'), 'shelf-help')
    assert(!nodes.some(node => ['Ver em grade', 'Ver em lista'].includes(attr(node, 'aria-label'))))
    assert(nodes.some(node => hasClass(node, 'skip-link') && attr(node, 'href') === '#acervo'))
    const fields = nodes.filter(node => attr(node, 'type') === 'search')
    assert.equal(fields.length, 1)
    assert([...elements(search)].includes(fields[0]))
    assert.equal(attr(fields[0], 'aria-label'), 'Buscar livro, projeto ou animal')
    const cards = nodes.filter(node => hasClass(node, 'volume'))
    assert.equal(new Set(cards.map(card => attr(card, 'data-book'))).size, cards.length)
    return cards.map(card => {
      const link = [...elements(card)].find(node => hasClass(node, 'book-card'))
      assert.equal(attr(link, 'aria-keyshortcuts'), 'Space')
      assert.equal(attr(link, 'tabindex'), undefined, 'Antes da hidratação todo link de livro aceita Tab')
      assert(![...elements(link)].some(node => hasClass(node, 'paper-scene')), 'Livro sem capa usa apenas o ícone')
      assert.equal(attr(card, 'data-book'), attr(link, 'href').split('/')[2])
      assert.equal(attr(card, 'data-flight'), undefined)
      assert.equal(attr(card, 'inert'), undefined)
      const title = [...elements(link)].find(node => node.tagName === 'h3')
      assert.equal(attr(link, 'aria-label'), undefined, 'O nome acessível inclui a ficha visível')
      return title.childNodes.map(n => n.value ?? '').join('').trim()
    })
  }
  assert.deepEqual(await shelf(''), ['Pauta', 'Expedição', 'Novo'])
  assert.deepEqual(await shelf('?ordem=alfabetica'), ['Expedição', 'Novo', 'Pauta'])
  assert.deepEqual(await shelf('?ordem=recentes'), ['Novo', 'Expedição', 'Pauta'])
  assert.deepEqual(await shelf('?categoria=apis'), ['Pauta', 'Expedição'])
  assert.deepEqual(await shelf('?categoria=apis&ordem=alfabetica'), ['Expedição', 'Pauta'])
  assert.deepEqual(await shelf('?categoria=testes'), ['Expedição'])
  assert.deepEqual(await shelf('?categoria=apis&q=pauta'), ['Pauta'])
  assert.deepEqual(await shelf('?categoria=testes&q=pauta'), [])
  assert.deepEqual(await shelf('?categoria=csharp'), ['Novo'])
  assert.deepEqual(await shelf('?colecao=csharp'), ['Pauta', 'Expedição', 'Novo'])
  // The server knows the selected filters, but only the browser knows personal lists.
  assert.deepEqual(await shelf('?favoritos=true'), [])
  assert.deepEqual(await shelf('?lendo=true'), [])
  for (const [query, canonical] of [
    ['?salvos=true', '?favoritos=true'],
    ['?lendo=true&favoritos=true&q=api', '?lendo=true&q=api'],
    ['?lendo=true&categoria=apis', '?categoria=apis'],
    ['?favoritos=true&categoria=apis', '?categoria=apis'],
    ['?lista=true', ''],
    ['?lista=false', ''],
    ['?lista=true&categoria=apis&q=pauta', '?categoria=apis&q=pauta'],
    ['?categoria=csharp&salvos=true', '?categoria=csharp'],
    ['?salvos=true&categoria=apis&q=pauta', '?categoria=apis&q=pauta'],
    ['?colecao=csharp&salvos=true', '?colecao=csharp'],
  ]) {
    const response = await get(base, '/' + query)
    assert([302, 307, 308].includes(response.status), 'Endereço antigo deve redirecionar')
    assert.equal(new URL(response.headers.get('location'), base).href, base + '/' + canonical)
  }
  const filtered = await get(base, '/?ordem=projeto&idioma=pt-br')
  const selected = [...elements(parse(await filtered.text()))]
    .filter(node => node.tagName === 'option' && attr(node, 'selected') !== undefined)
  assert.deepEqual(selected.map(node => attr(node, 'value')), ['projeto', 'pt-br'])
})

test('cada capa tem seu animal e todas as linhas usam a paisagem na cor do livro', async t => {
  const base = await start(t)
  const gestures = new Map()
  for (const query of ['', '?ordem=projeto']) {
    const response = await get(base, '/' + query)
    assert.equal(response.status, 200)
    const nodes = [...elements(parse(await response.text()))]
    const ids = nodes.map(node => attr(node, 'id')).filter(Boolean)
    const drawings = new Set(ids)
    assert.equal(drawings.size, ids.length, 'Desenho ou elemento com id repetido')
    assert(drawings.has('river-bend'))
    for (const use of nodes.filter(node => node.tagName === 'use')) {
      const ref = attr(use, 'href')
      assert(ref?.startsWith('#') && drawings.has(ref.slice(1)), 'Desenho ausente: ' + ref)
    }
    const cards = nodes.filter(node => hasClass(node, 'book-card'))
    assert(cards.length)
    for (const card of cards) {
      const children = [...elements(card)]
      const landscape = children.find(node => hasClass(node, 'list-landscape'))
      assert(landscape)
      assert.equal(attr(landscape, 'aria-hidden'), 'true')
      const layers = [...elements(landscape)].filter(node => node.tagName === 'use').map(node => attr(node, 'href'))
      for (const name of ['river-bend', 'river-sun', 'river-bird', 'river-light', 'river-leaves']) {
        assert(layers.includes('#' + name), 'Camada ausente: ' + name)
      }
      const cover = children.find(node => hasClass(node, 'book-card-art'))
      assert.equal(attr(cover, 'aria-hidden'), 'true')
      const art = [...elements(cover)]
      const images = art.filter(node => node.tagName === 'img')
      assert(images.length <= 1)
      assert.equal(art.filter(node => hasClass(node, 'paper-scene')).length, images.length)
      if (!images.length) continue
      const project = children.find(node => node.tagName === 'p')?.childNodes
        .map(node => node.value).join('').match(/^Projeto (.+)$/)?.[1]
      assert.equal(attr(card.parentNode, 'style').match(/--volume:\s*(#[\da-f]+)/i)?.[1], fauna(project).color)
      const scene = art.find(node => hasClass(node, 'paper-scene'))
      const expected = fauna(project).scene
      assert.equal(attr(scene, 'data-scene'), expected)
      if (!expected) continue
      const animal = art.find(node => hasClass(node, 'paper-sky'))
      assert(animal, 'Animal ausente em ' + project)
      const joints = [...elements(animal)].slice(1).map(node => attr(node, 'class')).filter(Boolean).join(' ')
      assert(joints, 'Animal sem articulações em ' + project)
      if (gestures.has(project)) assert.equal(joints, gestures.get(project))
      gestures.set(project, joints)
    }
    assert.equal(new Set(gestures.values()).size, gestures.size, 'Dois projetos repetiram as mesmas articulações')
  }
})

test('valida todas as edições, páginas, links internos e arquivos da biblioteca', { timeout: 180_000 }, async (t) => {
  const { editions, chapters, assets } = await inventory()
  assert(editions.length && chapters.size > editions.length, 'A biblioteca deve conter edições e capítulos')
  const base = await start(t)
  const failures = []
  const pages = new Map()
  let passageCount = 0
  await checkInBatches([...chapters], async (route, { language, file }) => {
    const response = await get(base, route)
    assert.equal(response.status, 200)
    noStore(response)
    assert(!response.headers.has('set-cookie'))
    const document = parse(await response.text())
    const markup = [...elements(document)]
    const heading = markup.find(node => hasClass(node, 'chapter-heading'))
    assert(heading && [...elements(heading)].some(node => node.tagName === 'h1' && attr(node, 'tabindex') === '-1'),
      'O título deve receber o foco de chegada sem criar uma parada de Tab')
    const returns = [...elements(heading)].filter(node => hasClass(node, 'reader-return'))
    assert.equal(returns.length, 1, 'Abertura do livro deve ter um único retorno')
    assert.equal(attr(returns[0], 'href'), '/', 'Um acesso direto volta à biblioteca')
    assert([...elements(heading)].some(node => attr(node, 'aria-label') === 'Mapa do livro'))
    for (const name of ['favorite-book', 'complete-book']) {
      const toggle = [...elements(heading)].find(node => hasClass(node, name))
      assert.equal(attr(toggle, 'aria-pressed'), 'false')
    }
    assert(markup.some(node => node.tagName === 'dialog' && attr(node, 'aria-label') === 'Parágrafo ampliado'))
    assert(!markup.some(node => hasClass(node, 'chapter-list') || hasClass(node, 'chapter-drawer')))
    const sidebars = markup.filter(node => node.tagName === 'aside' && hasClass(node, 'outline-sidebar'))
    assert.equal(sidebars.length, 1)
    const sidebar = [...elements(sidebars[0])]
    const landscape = sidebar.findIndex(node => hasClass(node, 'reading-day'))
    assert(landscape >= 0, 'A paisagem deve permanecer mesmo sem seções')
    const article = markup.find((node) => hasClass(node, 'book-document'))
    assert(article, 'Leitor ausente')
    assert.equal(attr(article, 'lang'), language === 'pt-br' ? 'pt-BR' : 'en')
    const body = [...elements(article)].find((node) => hasClass(node, 'markdown-body'))
    assert(body, 'Conteúdo da página ausente')
    assert(!markup.some(node => hasClass(node, 'reading-mode') || hasClass(node, 'passages')))
    const pagination = markup.find(node => hasClass(node, 'chapter-pagination'))
    assert(pagination && attr(pagination, 'hidden') === undefined, 'Navegação ao fim do capítulo ausente')

    const ids = new Set()
    const focusable = new Set()
    const references = new Set()
    for (const node of elements(article)) {
      const id = attr(node, 'id')
      if (id) ids.add(id)
      if (id && attr(node, 'tabindex') === '-1') focusable.add(id)
      const reference = node.tagName === 'a' ? attr(node, 'href') : node.tagName === 'img' && attr(node, 'src')
      if (reference) references.add(reference)
    }
    for (const {anchor} of markdownPassages(await readFile(file, 'utf8'))) {
      assert(focusable.has(anchor), `Trecho sem destino de foco no leitor: ${route}#${anchor}`)
      passageCount++
    }

    const sections = [...elements(body)].filter(node => ['h2', 'h3'].includes(node.tagName) && attr(node, 'id'))
    if (sections.length > 1) {
      assert.equal(sidebar.filter(node => node.tagName === 'a' && attr(node, 'tabindex') === '0').length, 1)
      assert(sidebar.findIndex(node => attr(node, 'id') === 'chapter-sections') > landscape)
      const anchors = sidebar.filter(node => node.tagName === 'a').map(node => attr(node, 'href'))
      assert.deepEqual(anchors, sections.map(section => '#' + attr(section, 'id')))
    }

    if (route.endsWith('/sumario')) {
      assert(references.size, 'Sumário sem links')
    }
    // The cover and the first-chapter link now sit above the reading column.
    for (const node of elements(heading)) {
      if (node.tagName === 'img') {
        assert(!['a', 'button'].includes(node.parentNode.tagName), 'A capa no leitor deve ser apenas ilustrativa')
        const cover = attr(node, 'src')
        assert(assets.has(cover), 'Capa ausente do inventário')
        references.add(cover)
      } else if (node.tagName === 'a' && attr(node, 'href')?.startsWith('/livros/')) {
        references.add(attr(node, 'href'))
      }
    }
    pages.set(route, { ids, references })
  }, failures)

  let links = 0
  const notices = new Set(['/codigo-mit.txt', '/termos'])
  for (const path of notices) {
    const response = await get(base, path)
    assert.equal(response.status, 200, path)
    await response.body?.cancel()
  }
  for (const [route, { references }] of pages) {
    for (const reference of references) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(reference)) continue
      const target = new URL(reference, base + route)
      links++
      const path = target.pathname
      if (assets.has(path) || notices.has(reference)) continue
      if (!chapters.has(path)) {
        failures.push(`${route} — destino interno ausente: ${reference}`)
      } else if (target.hash && pages.has(path) && !pages.get(path).ids.has(decoded(target.hash.slice(1)))) {
        failures.push(`${route} — seção ausente: ${reference}`)
      }
    }
  }

  await checkInBatches([...assets], async (route, { size, type }) => {
    const response = await get(base, route)
    assert.equal(response.status, 200)
    noStore(response)
    assert(!response.headers.has('set-cookie'))
    assert.equal(response.headers.get('content-type'), type)
    const content = await response.arrayBuffer()
    assert(size > 0, 'Arquivo vazio')
    assert.equal(content.byteLength, size, 'Tamanho do arquivo servido diferente do arquivo local')
  }, failures)

  t.diagnostic(`${editions.length} edições · ${pages.size} páginas · ${passageCount} trechos · ${links} links internos · ${assets.size} arquivos`)
  assert.equal(failures.length, 0, failures.slice(0, 40).join('\n'))
})

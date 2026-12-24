import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { gzipSync } from 'node:zlib'
import { buildCatalog, digest } from '../src/library/catalog.server.ts'
import { markdownPassages, readTitle, renderMarkdown } from '../src/library/markdown.server.ts'
import { searchLibrary } from '../src/library/search.server.ts'
import { loadEdition } from '../src/library/volume.server.ts'

function fixture(translated = false) {
  const files = {}
  function book(id, project, title, pages, language = 'pt-br') {
    const folder = `csharp/${id}/${language}`
    const chapters = [['Sumário', '# ' + title], ...pages].map(([label, text], i) => {
      const file = `${folder}/${i}.md`
      files[file] = text
      return {file, id: i ? String(i) : 'sumario', title: label}
    })
    return {
      access: 'public', editions: {[language]: {language, folder, chapters}},
      summary: {id, project, title, collection: 'csharp', authors: 'Ana', edition: '1ª edição', publication: '2026',
        editions: [{language, sections: pages.length}]},
    }
  }
  const books = [
    book('outro', 'Balcão', 'Outros exemplos', [
      ['Circula', '# Circula\n\nO texto cita Circula, Tucano-toco e Primeiras lições em várias passagens.'],
      ['Tucano-toco', '# Tucano-toco\n\nTucano toco'],
      ['Primeiras lições', '# Primeiras lições'],
    ]),
    book('alvo', 'Circula', 'Primeiras lições', [
      ['Tipos', '# 2A. Tipos **numéricos**\n\nPrimeira explicação.'],
      ['Guia de estudo', '# Acompanhamento do projeto\n\n## Uso\n\n## Uso\n\n## Uso 2'],
      ['Anexo', '# Exemplo A 2\n\n## Exemplo A\n\n## Exemplo-A'],
    ]),
  ]
  if (translated) {
    const english = book('alvo', 'Circula', 'First lessons', [['Types', '# Numeric types']], 'en')
    books[1].editions.en = english.editions.en
    books[1].summary.editions.push(english.summary.editions[0])
  }
  const catalog = {version: 1, books, files: {}}
  const blocks = {}
  const objects = new Map()
  function save(data) {
    const bytes = Buffer.from(data)
    const key = digest(bytes)
    objects.set(key, bytes)
    return key
  }
  for (const [file, text] of Object.entries(files)) {
    catalog.files[file] = save(text)
    blocks[file] = markdownPassages(text)
  }
  const volume = async () => {
    catalog.passagesV1 = save(gzipSync(JSON.stringify(blocks)))
    return loadEdition(async (_, key) => objects.get(key), save(JSON.stringify(catalog)))
  }
  return {catalog, files, blocks, volume}
}

for (const compressed of [false, true]) {
  test(`o título traduzido encontra o sumário no idioma certo ${compressed ? 'no volume V1' : 'local'}`, async () => {
    const {catalog, files, volume} = fixture(true)
    const edition = compressed && await volume()
    const source = {
      catalog, read: async file => files[file],
      passages: edition ? async () => edition.objects.get(edition.search) : undefined,
    }
    const empty = await searchLibrary(source, '')
    assert.deepEqual(empty[1].chapter, {id: 'sumario', title: 'Primeiras lições'})
    for (const term of ['first lessons', 'LESSONS']) {
      const results = await searchLibrary(source, term)
      assert.equal(results.length, 1)
      assert.equal(results[0].language, 'en')
      assert.deepEqual(results[0].chapter, {id: 'sumario', title: 'First lessons'})
      assert.equal(results[0].next.title, 'Types')
    }
  })

  test(`busca o título exibido e o rótulo sem duplicar a leitura ${compressed ? 'no volume V1' : 'local'}`, async () => {
    const {catalog, files, blocks, volume} = fixture()
    const last = 'csharp/alvo/pt-br/2.md'
    // O V1 anterior podia ter duas seções "uso-2" e não contém os títulos H1.
    blocks[last].at(-1).anchor = 'uso-2'
    const edition = compressed && await volume()
    let reads = 0
    const source = {
      catalog,
      passages: edition ? async () => edition.objects.get(edition.search) : undefined,
      read: async file => { reads++; return files[file] },
    }
    assert.equal((await searchLibrary(source, '')).length, 2)
    assert.equal(reads, 0)
    const [[numbered], [heading], [label]] = await Promise.all(
      ['2a. tipos numericos', 'Acompanhamento do projeto', 'Guia de estudo'].map(term => searchLibrary(source, term)))
    assert.deepEqual(numbered.chapter, {id: '1', title: '2A. Tipos numéricos'})
    assert.equal(numbered.anchor, undefined)
    assert.equal(heading.chapter.id, '2')
    assert.equal(heading.chapter.title, 'Acompanhamento do projeto')
    assert.equal(label.chapter.id, '2')
    assert.equal(label.chapter.title, 'Guia de estudo')
    const [section] = await searchLibrary(source, 'Uso 2')
    assert.equal(section.anchor, 'uso-2-2')
    assert.equal(reads, Object.keys(files).length)
  })
}

test('o título exibido segue o primeiro H1 do Markdown, inclusive depois de exemplos de código', () => {
  for (const source of [
    '# **Título** ##\n\nOutra linha.',
    'Título\n======\n\nContinua.',
    '~~~sh\n# comentário\n~~~\n\n# Título',
    '# [Título][ref]\n\n[ref]: https://example.org',
    '\n\n  # Título\n\n# Outro',
  ]) assert.equal(readTitle(source), 'Título')
  assert.equal(readTitle('    # comentário\n\nSem título.'), '')
})

test('o indexador recusa metadados com tipos incorretos e preserva o projeto opcional', async t => {
  const root = await mkdtemp(join(tmpdir(), 'tucanuvem-ficha-'))
  t.after(() => rm(root, {recursive: true, force: true}))
  const folder = join(root, 'go', 'livro')
  await mkdir(join(folder, 'pt-br'), {recursive: true})
  await writeFile(join(folder, 'pt-br/Sumário.md'), '# Livro')
  await writeFile(join(folder, 'pt-br/01.md'), '# Início')
  async function index(extra) {
    const info = {name: 'Livro', edition: '1ª edição', access: 'public', publication: '2026', ...extra}
    await writeFile(join(folder, 'book.json'), JSON.stringify(info))
    return buildCatalog(root)
  }
  for (const bad of [{project: 42}, {name: []}, {publication: 2026}, {edition: ['1ª edição']}]) {
    await assert.rejects(index(bad), /metadados/)
  }
  assert.equal((await index({})).books[0].summary.project, undefined)
  await writeFile(join(folder, 'pt-br/---.md'), '# Sem endereço')
  await assert.rejects(index({}), /sem identificador/)
})

test('a prontidão exige fichas compatíveis com páginas, idiomas e campos da busca', async () => {
  const {catalog, volume} = fixture(true)
  const book = catalog.books[1]
  const summary = book.summary
  for (const bad of [
    {project: 42}, {publication: 2026}, {collection: 'ignorada'}, {title: null}, {editions: []},
    {editions: [summary.editions[0], summary.editions[0]]},
    {editions: [summary.editions[0], {language: 'es', sections: 1}]},
    {editions: [summary.editions[0], {language: 'en', sections: 7}]},
  ]) {
    book.summary = {...summary, ...bad}
    await assert.rejects(volume(), /ficha|idioma/i)
  }
  book.summary = summary
  delete summary.project
  await volume()
  const chapter = book.editions.en.chapters[0]
  for (const bad of [{id: 'outra'}, {title: 1}, {file: null}]) {
    book.editions.en.chapters[0] = {...chapter, ...bad}
    await assert.rejects(volume(), /Capítulos inválidos/)
  }
})

test('nomes exatos de projeto, animal e livro abrem o sumário antes de capítulos de outra obra', async () => {
  const {catalog, files} = fixture()
  const source = {catalog, read: async file => files[file]}
  for (const query of [' CIRCULA ', 'Tucano-toco', 'tucano toco', 'Primeiras licoes']) {
    const [first, second] = await searchLibrary(source, query)
    assert.equal(first.book.id, 'alvo', query)
    assert.equal(first.chapter.id, 'sumario')
    assert.equal(first.anchor, undefined)
    assert.equal(first.next.id, '1')
    assert.equal(second.book.id, 'outro')
  }
})

test('títulos numerados e repetidos têm destinos distintos e mantêm as âncoras já ocupadas', async () => {
  const text = '## Uso\n\n## Uso\n\n## Uso 2\n\n[segundo](#uso-2)'
  const {html, outline} = await renderMarkdown(text, url => url, url => url)
  assert.deepEqual(outline.map(item => item.id), ['uso', 'uso-2', 'uso-2-2'])
  assert.match(html, /href="#uso-2"/)
  assert.deepEqual(markdownPassages(text).filter(item => item.heading).map(item => item.anchor), outline.map(item => item.id))
  const aliases = await renderMarkdown('## A.B\n\n## AB\n\n[segundo](#ab)', url => url, url => url)
  assert.match(aliases.html, /href="#ab"/)
  const later = await renderMarkdown(text + '\n\n## Uso 2 2', url => url, url => url)
  assert.deepEqual(later.outline.map(item => item.id), ['uso', 'uso-2', 'uso-2-3', 'uso-2-2'])
})

test('uma seção que dividia a âncora com o H1 no volume V1 passa a apontar para a própria seção', async () => {
  const {catalog, files, blocks, volume} = fixture()
  blocks['csharp/alvo/pt-br/3.md'].at(-1).anchor = 'exemplo-a-2'
  const edition = await volume()
  const source = {catalog, passages: async () => edition.objects.get(edition.search), read: async path => files[path]}
  const result = (await searchLibrary(source, 'Exemplo-A')).find(hit => hit.book.id === 'alvo')
  assert.equal(result.anchor, 'exemplo-a-3')
})

test('o índice antigo também corrige colisões com um segundo H1 omitido', async () => {
  const {catalog, files, blocks} = fixture()
  const file = 'csharp/alvo/pt-br/3.md'
  files[file] = '# Introdução\n\n## Parte\n\n# Parte 2\n\n## Parte!'
  blocks[file] = markdownPassages(files[file])
  blocks[file].at(-1).anchor = 'parte-2'
  const local = {catalog, read: async path => files[path]}
  const volume = {...local, passages: async () => gzipSync(JSON.stringify(blocks))}
  const [match] = await searchLibrary(volume, 'Parte!')
  assert.equal(match.anchor, 'parte-3')
  assert.deepEqual(match, (await searchLibrary(local, 'Parte!'))[0])
})

test('a carga do volume rejeita fichas e capítulos duplicados e trechos incompletos antes de ficar pronta', async () => {
  const {catalog, blocks, volume} = fixture()
  const [first] = catalog.books
  catalog.books.push(first)
  await assert.rejects(volume(), /Livro duplicado/)
  catalog.books.pop()
  const {chapters} = first.editions['pt-br']
  chapters.push(chapters[0])
  await assert.rejects(volume(), /Capítulo duplicado/)
  chapters.pop()
  for (const value of [null, {anchor: 'trecho:2'}, {text: 'sem destino'}]) {
    blocks[chapters[0].file] = [value]
    await assert.rejects(volume(), /Índice incompatível/)
  }
})

import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { buildCatalog } from '../src/library/catalog.server.ts'
import { renderMarkdown } from '../src/library/markdown.server.ts'
import { get, post, start, search, serverFunctionPaths } from './support/server.mjs'

async function library(t) {
  const root = await mkdtemp(join(tmpdir(), 'tucanuvem-leitura-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (const [name, access] of [['Oficial', 'public'], ['Arquivo', undefined], ['Rascunho', 'draft']]) {
    const book = join(root, 'csharp', name.toLowerCase())
    await mkdir(join(book, 'project'), { recursive: true })
    await writeFile(join(book, 'book.json'), JSON.stringify({ name, access, edition: '1ª edição', publication: '2026' }))
    await writeFile(join(book, 'project', 'privado.md'), 'interno')
    for (const lang of ['pt-br', 'en']) {
      const dir = join(book, lang)
      await mkdir(join(dir, 'imagens'), { recursive: true })
      await mkdir(join(dir, 'arquivos'))
      await writeFile(join(dir, 'Sumário.md'), '# ' + name + '\n\n[Início](01.md)')
      await writeFile(join(dir, '01.md'), '# Abertura\n\nExemplo ' + lang + ' [voltar](Sum%C3%A1rio.md)')
      await writeFile(join(dir, 'imagens/capa.webp'), 'imagem ' + lang)
      await writeFile(join(dir, 'arquivos/aula.tar.gz'), 'aula ' + lang)
    }
  }
  return root
}

test('a estante e a função de catálogo só exibem obras autorizadas, sem login', async t => {
  const root = await library(t)
  const catalog = await buildCatalog(root)
  assert.deepEqual(catalog.books.map(b => b.summary.title), ['Oficial'])
  assert.equal(Object.keys(catalog.files).length, 8)
  assert(Object.keys(catalog.files).every(f => /^csharp\/oficial\/(pt-br|en)\//.test(f)))
  const base = await start(t, { BIBLIOTECA_DIR: root })
  const paths = await serverFunctionPaths()
  for (const path of ['/', paths.get('getBooks'), paths.get('searchBooks')]) {
    const res = await get(base, path, { Origin: base, 'x-tsr-serverFn': 'true' })
    assert.equal(res.status, 200)
    assert(!res.headers.has('set-cookie'))
    assert(!res.headers.has('x-robots-tag'))
    const html = await res.text()
    assert.match(html, /Oficial/)
    if (path === '/') {
      assert.match(html, /<title[^>]*>Tucanuvem · Biblioteca de engenharia<\/title>/)
      assert.match(html, /property="og:site_name" content="Tucanuvem"/)
      assert.match(html, /aria-label="Tucanuvem, página inicial"/)
    }
    assert.doesNotMatch(html, /Rascunho|arquivo-1-edicao|Entre na (Margem|Tucanuvem)|logout-button/)
  }
  const matches = await search(base, 'exemplo')
  assert.match(matches, /Exemplo pt-br/)
  assert.match(matches, /Exemplo en/)
  assert.doesNotMatch(matches, /Rascunho|arquivo-1-edicao|privado.md|csharp\/oficial/)
  assert.equal((await get(base, '/tucanuvem-icon-32.png')).status, 200)
})

test('edições, imagens e downloads respeitam a mesma decisão de leitura', async t => {
  const base = await start(t, { BIBLIOTECA_DIR: await library(t) })
  for (const lang of ['pt-br', 'en']) {
    const path = '/livros/oficial-1-edicao-2026/' + lang
    const chapter = await get(base, path + '/01')
    assert.equal(chapter.status, 200)
    const html = await chapter.text()
    assert.match(html, /<title[^>]*>Abertura · Oficial · Tucanuvem<\/title>/)
    assert(html.includes('Exemplo ' + lang))
    assert(html.includes(path + '/sumario'))
    const cover = await get(base, path + '/imagens/capa.webp')
    assert.equal(cover.headers.get('content-type'), 'image/webp')
    assert.equal(await cover.text(), 'imagem ' + lang)
    const download = await get(base, path + '/arquivos/aula.tar.gz')
    assert.equal(download.headers.get('content-type'), 'application/gzip')
    assert.match(download.headers.get('content-disposition'), /attachment/)
    assert.equal(await download.text(), 'aula ' + lang)
    for (const folder of ['rascunho', 'arquivo', 'learning-go-2-edicao-2024-01-11']) {
      const book = folder.startsWith('learning') ? folder : folder + '-1-edicao-2026'
      for (const end of ['sumario', '01', 'imagens/capa.webp', 'arquivos/aula.tar.gz']) {
        const res = await get(base, '/livros/' + book + '/' + lang + '/' + end, { Cookie: 'margem-session=antiga' })
        assert.equal(res.status, 404, book + '/' + end)
        await res.body?.cancel()
      }
    }
  }
  for (const path of ['/books/csharp/oficial/project/privado.md', '/books/csharp/oficial/pt-br/imagens/capa.webp',
    '/livros/oficial-1-edicao-2026/pt-br/imagens/privado.md', '/livros/oficial-1-edicao-2026/pt-br/arquivos/aula.zip']) {
    assert.equal((await get(base, path)).status, 404)
  }
})

test('favoritos antigos continuam locais e o formulário de senha foi retirado', async t => {
  const base = await start(t, { BIBLIOTECA_DIR: await library(t) })
  const chapter = '/livros/oficial-1-edicao-2026/pt-br/01'
  for (const destino of [chapter, '//outro.example', 'https://outro.example', '/..//outro.example', '/sair']) {
    const res = await get(base, '/entrar?destino=' + encodeURIComponent(destino))
    assert([301, 302, 303, 307, 308].includes(res.status))
    const location = new URL(res.headers.get('location'), base)
    assert.equal(location.origin, base)
    assert.equal(location.pathname, destino === chapter ? chapter : '/')
  }
  const login = await post(base, '/entrar', { senha: 'sem-efeito' })
  assert(!login.headers.has('set-cookie'))
  assert.equal((await post(base, '/entrar', {}, { Origin: 'https://outro.example' })).status, 403)
})

test('notas, referências, matemática e blocos de workflow independem das obras arquivadas', async () => {
  const md = ['Consulte [1](#reference-1) e a nota[^1].', '', '[1](#reference-1-source) Fonte.',
    '', '[^1]: Detalhe.', '', '$$','x^2 + y^2', '$$', '', '```yaml', 'run: ${{ github.sha }}', '```'].join('\n')
  const { html } = await renderMarkdown(md, url => url, url => url)
  for (const marker of ['id="reference-1"', 'id="reference-1-source"', 'id="fn1"', 'id="fnref1"',
    'class="katex-display"', 'language-yaml']) assert(html.includes(marker), marker)
  assert.doesNotMatch(html, /katex-error/)
})

test('oferece cópia para blocos delimitados e indentados e preserva seu conteúdo', async () => {
  const source = [
    'Use `go test`.', '', '```', '\tgo test && go vet  ', '', '  echo "<feito>"', '```', '',
    '    linha indentada  ', '    segunda linha', '',
  ].join('\n')
  const { html } = await renderMarkdown(source, (url) => url, (url) => url)

  assert.match(html, /<p id="trecho:\d+" tabindex="-1">Use <code>go test<\/code>\.<\/p>/)
  const blocks = [...html.matchAll(/<div class="code-block" id="trecho:\d+" tabindex="-1">.*?<button[^>]+aria-label="Copiar bloco de código"[^>]*>Copiar<\/button><\/div><pre><code>(.*?)<\/code><\/pre>/gs)]
  assert.deepEqual(blocks.map((match) => match[1]), [
    '\tgo test &amp;&amp; go vet  \n\n  echo &quot;&lt;feito&gt;&quot;\n',
    'linha indentada  \nsegunda linha\n',
  ])
})

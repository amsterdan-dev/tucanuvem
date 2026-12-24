import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { serverFunctionPaths, start } from '../support/server.mjs'

// Optional tools installed separately from the reader. See docs/agentes.md.
const require = createRequire(import.meta.url)
const { chromium } = require('playwright-core')

async function library(t) {
  const root = await mkdtemp(join(tmpdir(), 'tucanuvem-browser-'))
  t.after(() => rm(root, {recursive: true, force: true}))
  const paragraphs = Array.from({length: 48}, (_, n) => 'Parágrafo de leitura ' + n + '. ' + 'Conteúdo de exemplo. '.repeat(10))
  for (const [project, name] of [['Circula', 'Bicicletas'], ['Sonda', 'Observatório'], ['Pauta', 'Planejamento']]) {
    const book = join(root, 'csharp', project)
    const dir = join(book, 'pt-br')
    await mkdir(dir, {recursive: true})
    await writeFile(join(book, 'book.json'), JSON.stringify({project, name, access: 'public', edition: '1ª edição', publication: '2026'}))
    await writeFile(join(dir, 'Sumário.md'), '# ' + name + '\n\n[Começo](01.md)\n\n[Final](02.md)')
    await writeFile(join(dir, '01.md'), '# Início\n\n## Navegação\n\nPrimeiro.\n\n## Conteúdo\n\n' +
      paragraphs.join('\n\n') + '\n\nPonto de leitura ' + project + '.\n\n~~~js\nconst exemplo = 1\n~~~\n\n## Cloud\n\n## Tree')
    await writeFile(join(dir, '02.md'), '# Final\n\nÚltima página.')
  }
  return root
}

async function accessible(page) {
  await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')})
  const problems = await page.evaluate(async () => {
    const tags = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']
    const {violations} = await window.axe.run({runOnly: {type: 'tag', values: tags}})
    return violations.map(rule => [rule.id, rule.nodes.map(node => node.target)])
  })
  assert.deepEqual(problems, [])
}

test('navegação local no Chromium', async t => {
  const base = await start(t, { BIBLIOTECA_DIR: await library(t) })
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN, chromiumSandbox: true,
    args: ['--mute-audio', '--disable-background-networking'],
  })
  t.after(() => browser.close())

  async function open(t, width, height, theme = 'dark') {
    const context = await browser.newContext({ viewport: {width, height}, reducedMotion: 'reduce', locale: 'pt-BR' })
    const page = await context.newPage()
    const errors = []
    context.on('weberror', event => errors.push(event.error().message))
    t.after(async () => { await context.close(); assert.deepEqual(errors, []) })
    context.setDefaultTimeout(15000)
    await context.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort())
    await context.addInitScript(theme => {
      if (location.protocol !== 'http:') return
      localStorage.setItem('tucanuvem-sound', 'off')
      localStorage.setItem('tucanuvem-theme', theme)
    }, theme)
    await page.goto(base)
    await page.waitForSelector('.theme-toggle[title]')
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    return page
  }

  await t.test('busca em tela baixa e comandos durante uma consulta pendente', async t => {
    const page = await open(t, 568, 320, 'light')
    await page.keyboard.press('Control+k')
    const input = page.locator('#voyage input')
    await input.fill('Circula')
    const chosen = page.locator('#voyage:not(.searching) .voyage-line[aria-selected=true]')
    await chosen.filter({hasText: 'Bicicletas'}).waitFor()
    await accessible(page)
    const search = (await serverFunctionPaths()).get('searchBooks')
    const gate = Promise.withResolvers()
    await page.route(base + search + '*', async route => { await gate.promise; await route.continue() })
    const pending = page.waitForRequest(base + search + '*')
    await input.fill('Sonda')
    await pending
    const reply = page.waitForResponse(base + search + '*')
    await input.press('>')
    const actions = page.locator('.command-mode .voyage-line')
    const before = await actions.allTextContents()
    gate.resolve()
    assert.ok(before.length)
    assert.ok(before.every(label => !label.includes('Bicicletas')))
    await reply
    await page.waitForFunction(() => !document.querySelector('#voyage [aria-busy=true]'))
    assert.deepEqual(await actions.allTextContents(), before)
    await input.press('Escape')
    await chosen.filter({hasText: 'Observatório'}).waitFor()
    await input.press('Enter')
    await page.waitForSelector('.is-summary')
    assert.equal(await page.locator('main h1').innerText(), 'Observatório')
  })

  await t.test('índice, foco, marcador e histórico de um livro fora da primeira posição', async t => {
    const page = await open(t, 1380, 840)
    const cards = page.locator('.book-card')
    const card = cards.nth(1)
    const summary = await card.getAttribute('href')
    const book = summary.split('/')[2]
    const chapter = summary.replace(/sumario$/, '01')
    const key = 'tucanuvem-reading'
    await page.goto(base + chapter)
    assert.equal(await page.locator('#conteudo').count(), 1)
    assert.equal(await page.locator('#navegacao').count(), 1)
    for (const id of ['cloud', 'tree']) {
      assert.equal(await page.locator('#' + id).count(), 1)
      assert.equal(await page.locator('#' + id).evaluate(el => el.tagName), 'H2')
    }
    await page.getByRole('button', {name: /^Favoritar — /}).waitFor()
    await page.locator('#chapter-sections a').nth(1).click()
    await page.waitForSelector('h2:focus')
    await page.keyboard.press('Tab')
    const first = page.locator('article p:focus')
    assert.match(await first.innerText(), /Parágrafo de leitura 0/)
    const anchor = await first.getAttribute('id')
    await page.keyboard.press('Tab')
    const zoom = page.locator('button[aria-label="Ampliar parágrafo"]:focus')
    await zoom.waitFor()
    await page.locator('article p[id]').nth(3).hover()
    assert.equal(await zoom.count(), 1)
    await page.keyboard.press('Enter')
    await page.waitForSelector('.paragraph-dialog[open]')
    await page.keyboard.press('Escape')
    await zoom.waitFor()
    await page.getByRole('button', { name: 'Marcar onde parei' }).click()
    await page.waitForFunction(key => localStorage.getItem(key), key)
    await page.evaluate(({key, book}) => {
      const state = JSON.parse(localStorage.getItem(key))
      state[book].place.anchor = 'trecho:99999'
      localStorage.setItem(key, JSON.stringify(state))
    }, {key, book})
    await page.goto(base)
    await page.waitForSelector('a[href$="#leitor:retomar"]')
    const opened = page.context().waitForEvent('page')
    await card.click({ modifiers: ['Control'] })
    const other = await opened
    await other.waitForSelector('article p[data-bookmarked]:focus')
    assert.equal(await other.locator('article p:focus').getAttribute('id'), anchor)
    await other.close()
    await card.press('Enter')
    await page.waitForSelector('article p[data-bookmarked]:focus')
    assert.equal(await first.getAttribute('id'), anchor)
    await page.waitForURL(url => url.hash === '#' + anchor)
    await page.locator('article p[id]').nth(31).evaluate(async p => {
      await document.fonts.ready
      const scrolled = new Promise(resolve => document.addEventListener('scroll', () => resolve(), {once: true}))
      p.focus()
      p.scrollIntoView({block: 'center', behavior: 'instant'})
      await scrolled
    })
    const previous = await page.evaluate(() => ({y: scrollY, id: document.activeElement.id}))
    for (const command of ['>próximo', '>mapa']) {
      await page.keyboard.press('Control+k')
      await page.locator('#voyage input').fill(command)
      await page.keyboard.press('Enter')
      if (command === '>mapa') {
        await page.waitForSelector('.map-panel a:focus')
        await page.getByRole('link', {name: /01.*Começo/}).waitFor()
        await page.keyboard.press('End')
        await page.keyboard.press('Enter')
      }
      await page.waitForURL('**/02')
      await page.locator('main h1:focus').filter({hasText: 'Final'}).waitFor()
      if (command === '>mapa') {
        await page.reload()
        await page.waitForSelector('.reader[data-reader-ready]')
      }
      await page.goBack()
      await page.waitForFunction(({id, y}) => document.activeElement.id === id && Math.abs(scrollY - y) < 5, previous)
    }
    await page.getByRole('button', {name: 'Marcar onde parei'}).click()
    await page.goBack()
    await page.waitForSelector('.book-card:focus')
    assert.ok((await card.getAttribute('href')).endsWith('#leitor:retomar'))
    assert.equal(await page.evaluate(({key, book}) => JSON.parse(localStorage.getItem(key))[book].place.anchor,
      {key, book}), previous.id)
    assert.ok(await card.evaluate(el => el === document.activeElement))
  })

  await t.test('voltar após uma busca no mesmo capítulo preserva a posição após o marcador', async t => {
    const page = await open(t, 1280, 760)
    const card = page.locator('.book-card[href*="bicicletas-"]')
    const summary = await card.getAttribute('href')
    await page.goto(base + summary.replace(/sumario$/, '01'))
    await page.waitForSelector('.reader[data-reader-ready]')
    const paragraphs = page.locator('article p[id]')
    await paragraphs.nth(2).focus()
    await page.getByRole('button', {name: 'Marcar onde parei'}).click()
    await page.waitForFunction(() => localStorage.getItem('tucanuvem-reading'))
    await page.goto(base)
    await page.waitForSelector('a.book-card[href$="#leitor:retomar"]')
    await card.press('Enter')
    await page.waitForSelector('article p[data-bookmarked]:focus')
    await paragraphs.nth(25).focus()
    const origin = await paragraphs.nth(25).getAttribute('id')
    await page.keyboard.press('Control+k')
    await page.locator('#voyage input').fill('Ponto de leitura Circula')
    await page.keyboard.press('Enter')
    await page.waitForSelector('article p[data-search-hit]:focus')
    await page.locator('.reader-return').click()
    await page.waitForSelector('.book-card')
    await page.goBack()
    await page.waitForFunction(id => document.activeElement.id === id, origin)
  })

  await t.test('uma nova aba com capítulo removido oferece o sumário e a paginação sobrevive à recarga', async t => {
    const page = await open(t, 1280, 760)
    const card = page.locator('.book-card').first()
    const summary = await card.getAttribute('href')
    await page.evaluate(book => localStorage.setItem('tucanuvem-reading', JSON.stringify({
      [book]: { completed: true, place: { language: 'pt-br', chapter: 'retirado', anchor: 'trecho:2' } },
    })), summary.split('/')[2])
    await page.reload()
    await page.waitForSelector('a.book-card[href$="#leitor:retomar"]')
    const other = await page.context().newPage()
    await other.goto(base + await card.getAttribute('href'))
    await other.waitForSelector('.is-summary [role=alert]')
    await other.waitForURL(base + summary)
    await other.getByRole('button', {name: 'Remover marcador'}).click()
    await other.waitForSelector('.complete-book[aria-pressed=true]')
    await other.goto(base + summary.replace(/sumario$/, '01'))
    await other.locator('.pagination-link.next').press('Enter')
    await other.locator('main h1:focus').filter({hasText: 'Final'}).waitFor()
    await other.reload()
    await other.waitForSelector('.reader[data-reader-ready]')
    await other.goBack()
    await other.waitForSelector('.pagination-link.next:focus')
  })

  await t.test('o histórico mantém o foco tanto em títulos como em blocos de código', async t => {
    const page = await open(t, 1280, 760)
    const summary = await page.locator('.book-card').first().getAttribute('href')
    await page.goto(base + summary.replace(/sumario$/, '01'))
    await page.waitForSelector('.reader[data-reader-ready]')
    for (const selector of ['article h2#conteudo', 'article .code-block']) {
      await page.locator(selector).focus()
      await page.keyboard.press('Control+k')
      await page.locator('#voyage input').fill('>próximo')
      await page.keyboard.press('Enter')
      await page.locator('main h1:focus').filter({hasText: 'Final'}).waitFor()
      await page.goBack()
      await page.waitForSelector(selector + ':focus')
    }
  })

  await t.test('as referências dos desenhos funcionam e as áreas de navegação têm nomes distintos', async t => {
    const page = await open(t, 1280, 840)
    const missing = await page.locator('svg use[href]').evaluateAll(elements =>
      elements.map(el => el.getAttribute('href')).filter(ref => !document.getElementById(ref.slice(1))))
    assert.deepEqual(missing, [])
    await page.goto(base + '/privacidade')
    const labels = await page.locator('nav').evaluateAll(items => items.map(el => el.getAttribute('aria-label')))
    assert.equal(new Set(labels).size, labels.length)
    await accessible(page)
  })

  await t.test('retirar um favorito no leitor mantém a posição ao voltar à estante', async t => {
    const page = await open(t, 1280, 760)
    const cards = page.locator('.book-card')
    const ids = await cards.evaluateAll(items => items.map(link => link.pathname.split('/')[2]))
    for (const native of [false, true]) {
      await page.evaluate(ids => localStorage.setItem('tucanuvem-shelf', JSON.stringify(ids)), ids)
      await page.goto(base + '/?favoritos=true')
      await cards.nth(2).waitFor()
      await cards.nth(1).press('Enter')
      await page.locator('.reader-actions .favorite-book[aria-pressed=true]').click()
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('tucanuvem-shelf')).length === 2)
      if (native) await page.goBack()
      else await page.locator('.reader-return').click()
      await page.waitForSelector('.book-card:focus')
      assert.equal(await page.locator('.book-card:focus').evaluate(link => link.pathname.split('/')[2]), ids[2])
    }
  })

  await t.test('retirar uma marca em Lendo seleciona o vizinho ao voltar', async t => {
    const page = await open(t, 1280, 760)
    const cards = page.locator('.book-card')
    const ids = await cards.evaluateAll(items => items.map(link => link.pathname.split('/')[2]))
    await page.evaluate(ids => {
      const place = {language: 'pt-br', chapter: 'retirado', anchor: 'trecho:2'}
      localStorage.setItem('tucanuvem-reading', JSON.stringify(Object.fromEntries(ids.map(id => [id, {place}]))))
    }, ids)
    await page.goto(base + '/?lendo=true')
    await cards.nth(2).waitFor()
    await cards.nth(1).press('Enter')
    await page.getByRole('button', {name: 'Remover marcador'}).click()
    await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('tucanuvem-reading'))).length === 2)
    await page.locator('.reader-return').click()
    await page.waitForSelector('.book-card:focus')
    assert.equal(await page.locator('.book-card:focus').evaluate(link => link.pathname.split('/')[2]), ids[2])
  })

  await t.test('duas abas gravam livros diferentes sem perder favoritos nem conclusões', async t => {
    const a = await open(t, 1280, 800)
    const b = await a.context().newPage()
    const links = await a.locator('.book-card').evaluateAll(cards => cards.map(card => card.href))
    await Promise.all([a.goto(links[0]), b.goto(links[1])])
    // Hold both locks until the two tabs have made their optimistic edits.
    await a.evaluate(() => Promise.all(['shelf', 'reading'].map(key => new Promise(ready => {
      navigator.locks.request('tucanuvem-' + key, () => new Promise(release => {
        window[key] = release
        ready()
      }))
    }))))
    await Promise.all([a, b].map(async page => {
      await page.waitForSelector('.reader[data-reader-ready]')
      await page.locator('.reader-actions .favorite-book').click()
      await page.locator('.complete-book').click()
      await page.waitForSelector('.reader-actions .favorite-book[aria-pressed=true]')
      await page.waitForSelector('.complete-book[aria-pressed=true]')
    }))
    await a.evaluate(() => { window.shelf(); window.reading() })
    await b.waitForFunction(() => {
      const shelf = JSON.parse(localStorage.getItem('tucanuvem-shelf') ?? '[]')
      const reading = JSON.parse(localStorage.getItem('tucanuvem-reading') ?? '{}')
      return new Set(shelf).size === 2 && shelf.every(id => reading[id]?.completed)
    })
  })

  await t.test('tela estreita, tema escuro e falha de gravação dentro de um diálogo', async t => {
    const page = await open(t, 320, 568)
    await accessible(page)
    await page.evaluate(() => {
      Storage.prototype.setItem = () => { throw new DOMException('Cota', 'QuotaExceededError') }
    })
    await page.keyboard.press('Control+k')
    await page.locator('#voyage input').fill('>tema')
    await page.keyboard.press('Enter')
    await page.waitForSelector('#voyage .preference-notice:not(:empty)')
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog[open]').count(), 0)
  })
})

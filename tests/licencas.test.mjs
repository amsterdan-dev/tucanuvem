import assert from 'node:assert/strict'
import test from 'node:test'
import { readdirSync, readFileSync } from 'node:fs'
import { avisos } from '../scripts/licencas.mjs'
import { start, get } from './support/server.mjs'

test('a distribuição do leitor entrega os avisos dos módulos do cliente e das fontes', async t => {
  const notices = avisos('.output/public/dependencias.json')
  assert.equal(readFileSync('public/licencas.txt', 'utf8'), notices,
    'Após conferir as dependências, execute node scripts/licencas.mjs e refaça o build')
  const base = await start(t)
  const response = await get(base, '/licencas.txt')
  assert.equal(response.status, 200)
  assert.equal(await response.text(), notices)
  for (const marker of ['Lucide Icons and Contributors', 'Cole Bemis', 'Motion](https://motion.dev)',
    'Design Science', 'Khan Academy', 'SIL OPEN FONT LICENSE', 'Ryan Carniato', 'Source Serif 4 Project Authors', 'Figtree', 'source-serif-4'])
    assert.ok(notices.includes(marker), marker)
  assert(!notices.includes('source-serif)\\n'))
  const assets = '.output/public/assets/'
  const scripts = readdirSync(assets).filter(name => name.match(/\.(js|css)$/))
  assert.ok(scripts.length)
  for (const name of scripts)
    assert.match(readFileSync(assets + name, 'utf8'), /\/licencas\.txt/, name)
})

test('créditos, uso e privacidade são legíveis sem scripts, conta ou cookies', async t => {
  const base = await start(t)
  for (const [path, title, marker] of [
    ['/creditos', 'Créditos e licenças', 'inteligência artificial'],
    ['/privacidade', 'Privacidade', 'armazenamento local'],
    ['/termos', 'Termos de uso', 'Lei de Direitos Autorais'],
  ]) {
    const res = await get(base, path)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer')
    assert(!res.headers.has('set-cookie'))
    const html = await res.text()
    assert.match(html, /<main [^>]*id="conteudo"/)
    assert.match(html, /Tucanuvem, página inicial/)
    assert.ok(html.includes(title) && html.includes(marker), path)
    const rodape = html.match(/<footer[^>]*class="site-footer[^>]*>([\s\S]*?)<\/footer>/)?.[1]
    for (const route of ['/creditos','/termos','/privacidade']) assert.ok(rodape?.includes('href="' + route + '"'))
    assert.match(html, /Alternar sons da mata/)
    if (path === '/creditos') {
      assert.match(html, /href="\/licencas\.txt"/)
      for (const source of ['408048', '777702', '479588', '751473', '607888', '607887'])
        assert.ok(html.includes('/sounds/' + source + '/'))
      assert.ok(html.includes('José de Mattos Neto') && html.includes('creativecommons.org/licenses/by/3.0/'))
    }
  }
})

test('as duas paisagens sonoras são servidas localmente pelo leitor', async t => {
  const base = await start(t)
  for (const file of ['amanhecer', 'noite-da-mata']) {
    const response = await get(base, '/sons/' + file + '.mp3')
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /^audio\/mpeg/)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync('public/sons/' + file + '.mp3'))
  }
})

test('as licenças distinguem texto, ilustração e código, com contato aprovado', async t => {
  const base = await start(t)
  const res = await get(base, '/codigo-mit.txt')
  assert.equal(res.status, 200)
  const code = await res.text()
  assert.match(code, /Copyright \(c\) 2026 Amsterdan Vasconcelos/)
  assert.match(code, /Permission is hereby granted/)
  for (const path of ['/creditos', '/termos', '/privacidade']) {
    const html = await (await get(base, path)).text()
    assert.match(html, /mailto:amsterdan.email@gmail.com/)
    assert.match(html, /Amsterdan Vasconcelos/)
    assert(!html.includes('Esta prévia'))
    if (path === '/termos') for (const value of ['by-nc-nd/4.0', '/codigo-mit.txt', 'direitos reservados'])
      assert(html.includes(value))
  }
})

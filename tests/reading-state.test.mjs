import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate } from 'node:timers/promises'
import { runInNewContext } from 'node:vm'
import { categoryOptions } from '../src/components/category-options.ts'
import { bookPreferences, readFavorites, restorePreferencesScript } from '../src/components/preference-storage.ts'
import {
  markedParagraph, paragraphSignature, readProgress, resumePlace, shelfDestination, toggleProgress,
} from '../src/components/reading-state.ts'
import { markdownPassages } from '../src/library/markdown.server.ts'

const book = {
  id: 'livro', project: 'Pauta', title: 'Multi-tenancy', authors: 'Ana', collection: 'csharp',
  editions: [{ language: 'pt-br' }, { language: 'en' }],
}
const mark = { language: 'pt-br', chapter: '01', anchor: 'trecho:5' }

function chapter(...text) {
  const paragraphs = markdownPassages(['# Capítulo', ...text].join('\n\n'))
    .map(({anchor, text}) => ({id: anchor, textContent: text}))
  return {
    querySelector: selector => paragraphs.find(p => selector === `p[id="${p.id}"]`),
    querySelectorAll: () => paragraphs,
  }
}

test('a marca acompanha o texto quando uma revisão desloca o parágrafo', () => {
  const original = chapter('Primeiro.', 'Segundo.')
  const updated = chapter('Inserido.', 'Primeiro.', 'Segundo.')
  const paragraph = markedParagraph(original, mark)
  assert.equal(paragraph.textContent, 'Segundo.')
  const signed = { ...mark, signature: paragraphSignature(paragraph) }
  const saved = JSON.stringify({ livro: { completed: true, place: signed } })
  assert(!saved.includes('Segundo.'))
  const progress = readProgress(saved)
  const place = progress.get('livro').place
  assert.equal(markedParagraph(updated, place).id, 'trecho:8')
  assert.equal(markedParagraph(updated, place).textContent, 'Segundo.')
  assert.equal(markedParagraph(chapter('Segundo.', 'Primeiro.', 'Segundo.'), place), undefined)
  assert.equal(markedParagraph(chapter('Primeiro.', 'Reescrito.'), place), undefined)
  assert.equal(markedParagraph(chapter('Primeiro.'), place), undefined)
  const removed = toggleProgress(progress, 'livro', place)
  assert.deepEqual(removed.get('livro'), { completed: true, place: undefined })
  const changed = { ...mark, signature: paragraphSignature({ textContent: 'Primeiro.' }) }
  assert.deepEqual(toggleProgress(progress, 'livro', changed).get('livro').place, changed)
})

test('marcas antigas continuam legíveis e uma assinatura inválida não apaga a conclusão', () => {
  const progress = readProgress(JSON.stringify({
    a: { place: mark },
    b: { place: { ...mark, signature: {} }, completed: true },
    c: { place: { ...mark, signature: 'texto do capítulo' } },
  }))
  assert.deepEqual(progress.get('a').place, mark)
  assert.deepEqual(progress.get('b'), { completed: true, place: undefined })
  assert(!progress.has('c'))
})

test('a capa respeita a edição pedida e só retoma um marcador da mesma obra e capítulo', () => {
  const resume = shelfDestination(book, undefined, mark)
  assert.deepEqual(resume, { book: book.id, place: mark })
  assert.deepEqual(shelfDestination(book, 'pt-br', mark), resume)
  assert.equal(shelfDestination(book, 'en', mark), undefined)
  assert.equal(shelfDestination({ ...book, editions: [{language: 'en'}] }, undefined, mark), undefined)
  const location = { pathname: '/livros/livro/pt-br/01', hash: mark.anchor, state: {resume} }
  assert.deepEqual(resumePlace(location), mark)
  assert.equal(resumePlace({ ...location, state: {} }), undefined)
  assert.equal(resumePlace({ ...location, hash: 'trecho:8' }), undefined)
  assert.equal(resumePlace({ ...location, pathname: '/livros/outro/pt-br/01' }), undefined)
  assert.equal(resumePlace({ ...location, pathname: '/livros/livro/en/01' }), undefined)
  assert.equal(resumePlace({ ...location, pathname: '/livros/livro/pt-br/02' }), undefined)
})

test('a busca da estante reconhece hífens em títulos e animais', () => {
  for (const q of ['multi-tenancy', 'MULTI TENANCY', 'multi-tenancy perereca-de-olhos-vermelhos']) {
    const options = categoryOptions([book], {q}, () => false, () => false)
    assert.deepEqual(options[0].books, [book])
  }
})

test('favoritos corrompidos não escondem conclusões antes da hidratação', () => {
  const dataset = {}
  runInNewContext(restorePreferencesScript, {
    document: { documentElement: { dataset } },
    location: { pathname: '/livros/livro/pt-br/01' },
    localStorage: { getItem: key => ({
      'tucanuvem-shelf': '{', 'tucanuvem-reading': '{"livro":{"completed":true}}',
    })[key] ?? null },
  })
  assert.deepEqual(dataset, {readerCompleted: ''})
  assert.deepEqual(readFavorites('["a",null,42,"","b","a"]'), ['a', 'b'])
  for (const raw of [null, '{', '{}', 'null']) assert.deepEqual(readFavorites(raw), [])
})

function browser(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const items = new Map()
  const blocked = { read: false, write: false }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) {
      if (blocked.read) throw new Error('sem acesso')
      return items.get(key) ?? null
    },
    setItem(key, value) {
      if (blocked.write) throw new Error('sem espaço')
      items.set(key, value)
    },
  } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  function tab() {
    const unsaved = new Set()
    const prefs = bookPreferences((key, saved) => saved ? unsaved.delete(key) : unsaved.add(key))
    prefs.syncFavorites()
    prefs.syncProgress()
    return { ...prefs, unsaved }
  }
  return { items, blocked, tab }
}

test('o bloqueio protege a releitura e a gravação de favoritos, importação e progresso',
  { skip: !globalThis.navigator?.locks }, async t => {
  const { items, tab } = browser(t)
  const a = tab(), b = tab()
  let writes
  await navigator.locks.request('tucanuvem-shelf', async () => {
    writes = [a.toggleFavorite('meu'), b.toggleFavorite('outro'), b.importFavorites(['importado'])]
    assert.ok(a.favorite('meu') && b.favorite('outro'))
    await setImmediate()
    assert.equal(items.size, 0)
    // Simula a alteração de quem já tinha o bloqueio quando as duas abas clicaram.
    items.set('tucanuvem-shelf', '["existente"]')
  })
  assert.equal((await Promise.all(writes)).at(-1), true)
  await navigator.locks.request('tucanuvem-reading', async () => {
    writes = [a.toggleProgress('meu', mark), b.toggleProgress('outro', mark), a.toggleProgress('meu', 'completed')]
    assert.deepEqual(a.progress('meu'), {completed: true, place: mark})
    await setImmediate()
    assert.ok(!items.has('tucanuvem-reading'))
    items.set('tucanuvem-reading', JSON.stringify({
      existente: {completed: true}, meu: {place: {...mark, anchor: 'trecho:2'}},
    }))
    a.syncProgress()
  })
  await Promise.all(writes)
  const reloaded = tab()
  for (const id of ['meu', 'outro', 'importado', 'existente']) assert.ok(reloaded.favorite(id))
  assert.deepEqual(reloaded.progress('meu'), {completed: true, place: mark})
  assert.deepEqual(reloaded.progress('outro').place, mark)
  assert.equal(reloaded.progress('existente').completed, true)
})

test('cada gravação aplica só o clique da sua vez, mesmo com duas abas na fila',
  { skip: !globalThis.navigator?.locks }, async t => {
  const { tab } = browser(t)
  const a = tab(), b = tab()
  const previous = { ...mark, anchor: 'trecho:2' }
  const snapshots = []
  let writes
  await navigator.locks.request('tucanuvem-reading', () => {
    writes = [
      a.toggleProgress('livro', 'completed'),
      navigator.locks.request('tucanuvem-reading', () => snapshots.push(tab().progress('livro'))),
      b.toggleProgress('livro', previous),
      b.toggleProgress('livro', 'completed'),
      navigator.locks.request('tucanuvem-reading', () => {
        a.syncProgress()
        snapshots.push(tab().progress('livro'), a.progress('livro'))
      }),
      a.toggleProgress('livro', mark),
      a.toggleProgress('livro', 'completed'),
    ]
    assert.deepEqual(a.progress('livro'), {completed: false, place: mark})
  })
  await Promise.all(writes)
  assert.deepEqual(snapshots, [
    {completed: true, place: undefined},
    {completed: true, place: previous},
    {completed: false, place: mark},
  ])
  assert.deepEqual(tab().progress('livro'), {completed: false, place: mark})
})

test('desfavoritar depois de uma importação na fila mantém os demais favoritos',
  { skip: !globalThis.navigator?.locks }, async t => {
  const { tab } = browser(t)
  const a = tab(), b = tab()
  let snapshot
  let writes
  await navigator.locks.request('tucanuvem-shelf', () => {
    writes = [
      a.toggleFavorite('livro'),
      b.importFavorites(['livro', 'outro']),
      navigator.locks.request('tucanuvem-shelf', () => {
        a.syncFavorites()
        snapshot = [tab().favorite('livro'), a.favorite('livro'), a.favorite('outro')]
      }),
      a.toggleFavorite('livro'),
    ]
    assert.ok(!a.favorite('livro'))
  })
  await Promise.all(writes)
  assert.deepEqual(snapshot, [true, false, true])
  const reloaded = tab()
  assert.ok(!reloaded.favorite('livro') && reloaded.favorite('outro'))
})

test('sem Web Locks ou com acesso negado, a gravação local continua disponível', async t => {
  let locks
  t.mock.getter(globalThis, 'navigator', () => ({locks}))
  const { tab } = browser(t)
  const a = tab()
  await a.toggleFavorite('meu')
  locks = { request: async () => { throw new Error('bloqueado') } }
  await a.toggleProgress('meu', mark)
  assert.ok(await a.importFavorites(['outro']))
  const reloaded = tab()
  assert.ok(reloaded.favorite('meu') && reloaded.favorite('outro'))
  assert.deepEqual(reloaded.progress('meu').place, mark)
})

test('duas abas podem concluir ou desmarcar o mesmo livro antes do evento de sincronização', async t => {
  const { tab } = browser(t)
  const a = tab(), b = tab()
  for (const page of [a, b]) await page.toggleProgress('livro', 'completed')
  for (const page of [a, b]) await page.toggleProgress('livro', mark)
  assert.deepEqual(tab().progress('livro'), { completed: true, place: mark })
  for (const page of [a, b]) await page.toggleProgress('livro', mark)
  assert.deepEqual(tab().progress('livro'), { completed: true, place: undefined })
  for (const page of [a, b]) await page.toggleProgress('livro', 'completed')
  assert.equal(tab().progress('livro'), undefined)
})

test('remover uma parada antiga preserva a nova e a conclusão da outra aba', async t => {
  const { tab } = browser(t)
  const a = tab()
  const oldMark = { ...mark, signature: '1-a' }
  await a.toggleProgress('livro', oldMark)
  const b = tab()
  const newMark = { ...mark, signature: '1-b' }
  await a.toggleProgress('livro', 'completed')
  await a.toggleProgress('livro', newMark)
  await b.toggleProgress('livro', oldMark)
  assert.deepEqual(tab().progress('livro'), { completed: true, place: newMark })
})

test('uma marca temporária não apaga o avanço posterior de outra aba', async t => {
  for (const sync of [true, false]) {
    const { blocked, tab } = browser(t)
    const a = tab()
    await a.toggleProgress('livro', { ...mark, anchor: 'trecho:2' })
    const b = tab()
    blocked.write = true
    await a.toggleProgress('livro', mark)
    blocked.write = false
    const advanced = { ...mark, anchor: 'trecho:8' }
    await b.toggleProgress('livro', advanced)
    if (sync) a.syncProgress()
    await a.toggleProgress('outro', 'completed')
    assert.deepEqual(tab().progress('livro').place, advanced)
    assert.equal(a.unsaved.size, 0)
  }
})

test('a nova tentativa combina edições temporárias com as que outra aba salvou', async t => {
  const { blocked, tab } = browser(t)
  const a = tab(), b = tab()
  blocked.write = true
  await a.toggleProgress('livro', mark)
  await a.toggleFavorite('meu')
  assert.deepEqual(a.unsaved, new Set(['reading', 'shelf']))
  assert.equal(await a.importFavorites(['importado']), false)
  assert.equal(a.favorite('importado'), false)
  blocked.write = false
  await b.toggleProgress('livro', 'completed')
  await b.toggleFavorite('outro')
  a.syncProgress()
  a.syncFavorites()
  assert.deepEqual(a.progress('livro'), { completed: true, place: mark })
  assert(a.favorite('meu') && a.favorite('outro'))
  assert.equal(await a.importFavorites(['importado']), true)
  assert.deepEqual(a.unsaved, new Set(['reading']))
  await a.toggleProgress('segundo', mark)
  assert.equal(a.unsaved.size, 0)
  const reloaded = tab()
  assert.deepEqual(reloaded.progress('livro'), { completed: true, place: mark })
  assert.deepEqual(reloaded.progress('segundo').place, mark)
  for (const id of ['meu', 'outro', 'importado']) assert(reloaded.favorite(id))
})

test('importar respeita remoções locais e de outra aba, mesmo com a estante desatualizada', async t => {
  const { blocked, tab } = browser(t)
  const a = tab()
  assert(await a.importFavorites(['primeiro', 'segundo']))
  const b = tab()
  blocked.write = true
  await a.toggleFavorite('primeiro')
  blocked.write = false
  await b.toggleFavorite('segundo')
  await b.toggleFavorite('terceiro')
  assert(await a.importFavorites(['quarto']))
  const reloaded = tab()
  assert(!reloaded.favorite('primeiro') && !reloaded.favorite('segundo'))
  assert(reloaded.favorite('terceiro') && reloaded.favorite('quarto'))
})

test('sincronizar reconhece a gravação de outra aba e descarta pendências ao limpar os dados', async t => {
  const { items, blocked, tab } = browser(t)
  const a = tab(), b = tab()
  blocked.write = true
  await a.toggleFavorite('livro')
  await a.toggleProgress('livro', mark)
  blocked.write = false
  await b.toggleFavorite('livro')
  await b.toggleProgress('livro', mark)
  a.syncFavorites()
  a.syncProgress()
  assert.equal(a.unsaved.size, 0)
  blocked.write = true
  await a.toggleFavorite('outro')
  await a.toggleProgress('outro', 'completed')
  items.clear()
  a.syncFavorites(true)
  a.syncProgress(true)
  assert.equal(a.unsaved.size, 0)
  for (const id of ['livro', 'outro']) {
    assert(!a.favorite(id))
    assert.equal(a.progress(id), undefined)
  }
})

test('falha de leitura não apaga o que já estava salvo', async t => {
  const { items, blocked, tab } = browser(t)
  const a = tab()
  await a.toggleProgress('a', mark)
  await a.toggleFavorite('a')
  const original = new Map(items)
  blocked.read = true
  await a.toggleProgress('b', 'completed')
  await a.toggleFavorite('b')
  assert.deepEqual(items, original)
  assert(a.favorite('a') && a.favorite('b'))
  assert.deepEqual(a.progress('a').place, mark)
  blocked.read = false
  await a.toggleProgress('c', mark)
  await a.toggleFavorite('c')
  const reloaded = tab()
  assert.equal(reloaded.progress('b').completed, true)
  for (const id of ['a', 'b', 'c']) assert(reloaded.favorite(id))
})

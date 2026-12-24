import assert from 'node:assert/strict'
import test from 'node:test'
import { get, start, search, serverFunctionPaths } from './support/server.mjs'

test('o processo continua vivo e a prontidão depende de um catálogo autorizado', async t => {
  const base = await start(t, { TUCANUVEM_STORAGE: 'volume', TUCANUVEM_VOLUME: '/volume-ausente' })
  const live = await get(base, '/health/live')
  assert.equal(live.status, 200)
  assert.deepEqual(await live.json(), {status:'ativo'})
  const ready = await get(base, '/health/ready')
  assert.equal(ready.status, 503)
  assert.equal(ready.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await ready.json(), {status:'indisponivel'})
  for (const path of ['/', '/livros/indisponivel/pt-br/sumario']) {
    const page = await get(base, path)
    assert.equal(page.status, 500)
    const html = await page.text()
    assert.match(html, /Não foi possível abrir esta página/)
    assert.match(html, /Tentar novamente/)
    assert.doesNotMatch(html, /Something went wrong|Show Error|volume-ausente/)
  }
  const rpc = (await serverFunctionPaths()).get('getBooks')
  const response = await get(base, rpc, { Origin: base, 'x-tsr-serverFn': 'true' })
  for (const data of [await response.text(), await search(base, 'livro')]) {
    assert.match(data, /Acervo temporariamente indisponível/)
    assert.doesNotMatch(data, /volume-ausente|ENOENT/)
  }
})

test('a verificação de saúde aceita o catálogo real em modo local', async t => {
  const base = await start(t)
  const ready = await get(base, '/health/ready')
  assert.equal(ready.status, 200)
  assert.deepEqual(await ready.json(), {status:'pronto'})
})

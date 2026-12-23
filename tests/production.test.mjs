import assert from 'node:assert/strict'
import test from 'node:test'
import { get, start } from './support/server.mjs'

test('o processo continua vivo e a prontidão depende de um catálogo autorizado', async t => {
  const base = await start(t, { TUCANUVEM_STORAGE: 'volume', TUCANUVEM_VOLUME: '/volume-ausente' })
  const live = await get(base, '/health/live')
  assert.equal(live.status, 200)
  assert.deepEqual(await live.json(), {status:'ativo'})
  const ready = await get(base, '/health/ready')
  assert.equal(ready.status, 503)
  assert.equal(ready.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await ready.json(), {status:'indisponivel'})
})

test('a verificação de saúde aceita o catálogo real em modo local', async t => {
  const base = await start(t)
  const ready = await get(base, '/health/ready')
  assert.equal(ready.status, 200)
  assert.deepEqual(await ready.json(), {status:'pronto'})
})

import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { toJSONAsync } from 'seroval'

const base = 'http://leitor:3000'
const page = (path, headers = {}) => fetch(new URL(path, base), {
  redirect: 'error', headers, signal: AbortSignal.timeout(10000),
})
async function get(path, headers) {
  const response = await page(path, headers)
  assert.equal(response.status, 200, path)
  return response.text()
}
const unavailable = existsSync('/tmp/fora')
for (let i = 0; i < 30; i++) {
  try {
    const live = await page('/health/live')
    if (live.ok) break
  } catch {}
  await wait(400)
}
assert.deepEqual(JSON.parse(await get('/health/live')), {status:'ativo'})
const ready = await page('/health/ready')
assert.equal(ready.status, unavailable ? 503 : 200)
assert.deepEqual(await ready.json(), {status:unavailable ? 'indisponivel' : 'pronto'})
if (unavailable) {
  console.log('Falha simulada de armazenamento. Processo ativo, prontidão 503.')
  process.exit(0)
}
const home = await get('/')
const books = new Set([...home.matchAll(/href="(\/livros\/[^/"]+)/g)].map(match => match[1]))
assert.equal(books.size, Number(readFileSync('/tmp/total')))
assert.ok(books.size)
const toc = await get([...books][0] + '/pt-br/sumario')
assert.match(toc, /href="\/codigo-mit\.txt"/)
assert.match(toc, /href="\/termos"/)
const chapter = [...toc.matchAll(/href="(\/livros\/[^/"]+\/pt-br\/[^"/?#]+)/g)]
  .map(match => match[1]).find(path => !path.endsWith('/sumario'))
assert.ok(chapter)
assert.match(await get(chapter), /<article/)
const cover = home.match(/src="(\/livros\/[^"]+\/imagens\/[^"]+)"/)?.[1]
assert.ok(cover)
const image = await page(cover)
assert.equal(image.status, 200)
assert.match(image.headers.get('content-type'), /^image\//)
assert.ok((await image.arrayBuffer()).byteLength)
assert.match(await get('/codigo-mit.txt'), /MIT License/)
const payload = encodeURIComponent(JSON.stringify(await toJSONAsync({data:'docker'})))
const results = await get('/_serverFn/' + process.env.SEARCH_ID + '?payload=' + payload, {
  Origin:base, 'x-tsr-serverFn':'true',
})
assert.match(results, /docker/i)
assert.ok(existsSync('/tmp/indice'))
for (const path of ['/.env', '/run/secrets/r2_leitura', '/scripts/start.mjs', '/.git/config']) {
  assert.equal((await page(path)).status, 404, path)
}
console.log(books.size + ' livros. Estante, sumário, capítulo, capa, licença, busca e isolamento conferidos.')

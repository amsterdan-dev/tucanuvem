import { createServer } from 'node:https'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { publish } from '../../scripts/publish.mjs'
import { localRoot } from '../../src/library/catalog.server.ts'

// A gravação só existe em memória, antes de abrir a porta de leitura.
const data = new Map()
const { id } = await publish(async (key, options) => {
  if (options?.method === 'PUT') {
    data.set(key, Buffer.from(options.body))
    return new Response(null)
  }
  return data.has(key) ? new Response(data.get(key)) : new Response(null, { status: 404 })
}, localRoot())
const catalog = JSON.parse(data.get('catalogs/' + id))
writeFileSync('/tmp/total', String(catalog.books.length))
createServer({
  key: readFileSync('/material/teste.key'),
  cert: readFileSync('/material/teste.crt'),
}, (req, res) => {
  if (req.method !== 'GET' || !req.headers.authorization?.startsWith('AWS4-HMAC-SHA256 Credential=ensaio/')) {
    return res.writeHead(403).end()
  }
  const key = req.url.replace(/^\/margem-library\//, '')
  if (existsSync('/tmp/fora') || !data.has(key)) return res.writeHead(404).end()
  if (key === 'objects/' + catalog.passagesV1) writeFileSync('/tmp/indice', '')
  res.writeHead(200).end(data.get(key))
}).listen(443, '0.0.0.0', () => writeFileSync('/tmp/pronto', ''))

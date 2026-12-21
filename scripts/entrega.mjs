import { readFileSync } from 'node:fs'
import { publish } from './publish.mjs'
import { digest, localRoot } from '../src/library/catalog.server.ts'
import { bucket, checkedBytes, publishedCatalog } from '../src/library/r2.server.ts'

const sha = /^[a-f0-9]{40}$/
const hash = /^[a-f0-9]{64}$/
const keys = ['R2_ENDPOINT', 'R2_BUCKET', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']

// O arquivo chega pela entrada padrão só no contêiner do destino escolhido.
// Nunca execute o arquivo como shell nem permita opções de Node ou do Git.
export function credentials(input) {
  const values = {}
  for (const line of input.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const [, name, value] = /^([A-Z0-9_]+)=([^\s"'`]+)$/.exec(line) ?? []
    if (!keys.includes(name) || values[name]) throw new Error('Arquivo de credenciais inválido.')
    values[name] = value
  }
  for (const name of keys) {
    if (!values[name]) throw new Error('Falta configurar ' + name)
  }
  if ((values.R2_BUCKET !== 'margem-library' ||
      !/^https:\/\/[a-f0-9]{32}\.r2\.cloudflarestorage\.com\/?$/.test(values.R2_ENDPOINT))) {
    throw new Error('Confira o endereço e o bucket privado do acervo.')
  }
  return values
}

export async function currentRelease(store) {
  const response = await store('current.json', { headers: { 'accept-encoding': 'identity' } })
  const tag = response.headers.get('etag')
  if (!response.ok || !tag || tag.startsWith('W/')) {
    await response.body?.cancel()
    throw new Error('Não foi possível identificar o catálogo ativo com ETag forte.')
  }
  const pointer = await response.json()
  if (!hash.test(pointer?.id)) throw new Error('Ponteiro do catálogo inválido.')
  return { id: pointer.id, tag: digest(Buffer.from(tag)), source: sha.test(pointer.sourceV1) ? pointer.sourceV1 : '0'.repeat(40) }
}

export async function confirmCatalog(store, id) {
  if ((await currentRelease(store)).id !== id) throw new Error('O catálogo esperado não está ativo.')
  const catalog = await publishedCatalog(store, id)
  await checkedBytes(store, 'objects', catalog.passagesV1)
  return catalog.books.length
}

export async function simulateBooks(root) {
  const files = new Map()
  const store = async (key, options) => {
    const bytes = files.get(key)
    const etag = bytes && '"' + digest(bytes) + '"'
    if (options?.method === 'PUT') {
      if (key === 'current.json' && (bytes ? options.headers['if-match'] !== etag : options.headers['if-none-match'] !== '*')) {
        return new Response(null, { status: 412 })
      }
      files.set(key, Buffer.from(options.body))
      return new Response(null)
    }
    return bytes ? new Response(bytes, { headers: { etag } }) : new Response(null, { status: 404 })
  }
  const first = await publish(store, root)
  const count = await confirmCatalog(store, first.id)
  const again = await publish(store, root, undefined, (await currentRelease(store)).tag)
  if (again.changed || again.uploaded || again.indexed || again.id !== first.id) throw new Error('Repetição divergente.')
  console.log('Ensaio em memória concluído.', count, count === 1 ? 'livro.' : 'livros.', first.indexed, 'páginas. Segunda passagem sem envios.')
}

async function main([action, revision, base]) {
  const input = () => readFileSync(0, 'utf8')
  if (action === 'simular-livros') return simulateBooks(localRoot())
  if (action === 'base-livros' || action === 'livros') {
    Object.assign(process.env, credentials(input()))
    const store = bucket()
    if (action === 'base-livros') {
      const { source, tag } = await currentRelease(store)
      return console.log(source, tag)
    }
    if (!sha.test(revision) || !hash.test(base)) throw new Error('Revisão ou base inválida.')
    const result = await publish(store, localRoot(), revision, base)
    const count = await confirmCatalog(store, result.id)
    console.log('Catálogo e índice confirmados no R2.', count, 'livros.', result)
    return
  }
  throw new Error('Operação desconhecida.')
}

if (import.meta.main) {
  try {
    await main(process.argv.slice(2))
  } catch (error) {
    // Respostas externas e erros da CLI podem conter dados do ambiente.
    let message = error instanceof SyntaxError ? 'Resposta ou arquivo inválido.' : error.message.split('\n')[0]
    for (const name of keys) {
      if (process.env[name]) message = message.replaceAll(process.env[name], '[privado]')
    }
    console.error(message.replace(/https?:\S+/g, '[endereço]'))
    process.exitCode = 1
  }
}

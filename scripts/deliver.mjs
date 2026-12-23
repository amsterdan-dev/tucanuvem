// Executado pelo job de entrega, que nunca executa os projetos dos livros.
import { readFile, lstat } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { buildCatalog, digest } from '../src/library/catalog.server.ts'
import { markdownPassages } from '../src/library/markdown.server.ts'
import { bookPath } from './delta.mjs'

const origin = 'https://tucanuvem.up.railway.app'
const endpoint = origin + '/_acervo'

export async function prepareDelta(root, folders, live) {
  const replace = [...new Set(folders.map(bookPath))]
  const {books, files} = await buildCatalog(root, undefined, new Set(replace))
  for (const base of replace) {
    const dir = await lstat(join(root, base)).catch(error => {
      if (error.code !== 'ENOENT') throw error
    })
    if (dir && !dir.isDirectory()) throw new Error('Pasta de livro inválida')
  }
  const objects = {}
  const passages = {}
  const known = new Set(live.hashes)
  const indexed = new Set(live.chapters)
  for (const [path, sha] of Object.entries(files)) {
    const add = !known.has(sha) && !objects[sha]
    const index = path.endsWith('.md') && !indexed.has(sha) && !passages[sha]
    if (!add && !index) continue
    const bytes = await readFile(join(root, path))
    if (digest(bytes) !== sha) throw new Error('Arquivo alterado durante a entrega')
    if (add) objects[sha] = bytes.toString('base64')
    if (index) passages[sha] = markdownPassages(bytes.toString('utf8'))
  }
  return {active:live.active, previous:live.source, reader:live.reader, replace, books, files, objects, passages}
}

async function request(url, options = {}) {
  const result = await fetch(url, {...options, redirect:'error', signal:AbortSignal.timeout(60000)})
  if (!result.ok) throw new Error('Falha na entrega · HTTP ' + result.status)
  return result
}

async function main() {
  const {BASE, PREVIOUS, READER, FOLDERS, GITHUB_SHA, DRY_RUN,
    ACTIONS_ID_TOKEN_REQUEST_URL, ACTIONS_ID_TOKEN_REQUEST_TOKEN} = process.env
  const live = await (await request(endpoint)).json()
  if (live.active !== BASE || (live.source ?? '') !== PREVIOUS || live.reader !== READER) {
    throw new Error('A versão ativa mudou desde os testes. Refaça o planejamento.')
  }
  const dryRun = DRY_RUN === 'true'
  const delta = dryRun ? {dryRun} : await prepareDelta(process.argv[2], JSON.parse(FOLDERS), live)
  const body = gzipSync(JSON.stringify(delta))
  if (body.length > 16 * 1024 * 1024) throw new Error('Lote acima de 16 MiB. Use a instalação pelo Console.')
  const sha = digest(body)
  const url = new URL(ACTIONS_ID_TOKEN_REQUEST_URL)
  url.searchParams.set('audience', 'urn:tucanuvem:acervo:' + sha)
  const {value} = await (await request(url, {headers:{authorization:'Bearer ' + ACTIONS_ID_TOKEN_REQUEST_TOKEN}})).json()
  const result = await (await request(endpoint, {method:'POST', body, headers:{
    authorization:'Bearer ' + value, 'x-content-sha256':sha, 'content-type':'application/octet-stream',
  }})).json()
  if (dryRun) {
    if (!result.verified || result.reader !== READER) throw new Error('Não foi possível validar a conexão')
    console.log('Identidade do Actions e prontidão verificadas sem alterar o catálogo.')
    return
  }
  const current = await (await request(endpoint)).json()
  if (result.anterior !== BASE || result.ativa !== current.active || current.source !== GITHUB_SHA ||
      current.reader !== READER || (await (await request(origin + '/health/ready')).json()).status !== 'pronto') {
    throw new Error('A entrega não foi confirmada')
  }
  for (const book of delta.books) {
    for (const lang of Object.keys(book.editions)) {
      const response = await request(origin + '/livros/' + encodeURIComponent(book.summary.id) + '/' + lang + '/sumario')
      await response.body.cancel()
    }
  }
  console.log('Catálogo confirmado', { ...result, bytes:body.length, pastas:delta.replace, indexados:Object.keys(delta.passages).length })
}

if (import.meta.main) await main()

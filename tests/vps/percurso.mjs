// Exercita a imagem carregada do pacote, passando pelo proxy em rede interna.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const manifest = JSON.parse(readFileSync('/catalogo'))
const tasks = []
let pages = 0, images = 0, downloads = 0
for (const book of manifest.books) {
  for (const edition of Object.values(book.editions)) {
    const base = '/livros/' + book.summary.id + '/' + edition.language + '/'
    for (const chapter of edition.chapters) {
      tasks.push({ path: base + chapter.id })
      pages++
    }
    for (const [file, hash] of Object.entries(manifest.files)) {
      if (!file.startsWith(edition.folder + '/')) continue
      const [kind, name] = file.slice(edition.folder.length + 1).split('/')
      if (kind === 'imagens') images++
      else if (kind === 'arquivos') downloads++
      else continue
      tasks.push({ path: base + kind + '/' + encodeURIComponent(name), hash })
    }
  }
}
assert.equal(tasks.length, Object.keys(manifest.files).length)
async function worker() {
  while (tasks.length) {
    const { path, hash } = tasks.pop()
    const response = await fetch('http://proxy:8080' + path, {redirect:'error', signal:AbortSignal.timeout(15000)})
    assert.equal(response.status, 200, path)
    assert.equal(response.headers.get('x-proxy'), 'caddy')
    if (hash) {
      assert.equal(createHash('sha256').update(new Uint8Array(await response.arrayBuffer())).digest('hex'), hash, path)
    } else {
      assert.ok((await response.text()).includes('<article'), path)
    }
  }
}
await Promise.all(Array.from({length:4}, worker))
console.log('Percurso via Caddy conferido.', { livros: manifest.books.length, paginas: pages, imagens: images, anexos: downloads })

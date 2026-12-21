import assert from 'node:assert/strict'
import test from 'node:test'
import { searchLibrary } from '../src/library/search.server.ts'

function fixture() {
  const edition = (project, titles) => ({
    access: 'public',
    summary: {
      id: project.toLowerCase(), project, title: 'Backend com C#', authors: 'Ana', collection: 'csharp',
      editions: [{language: 'pt-br', sections: titles.length}],
    },
    editions: {
      'pt-br': {language: 'pt-br', chapters: ['Sumário', ...titles].map((title, i) => ({
        title, id: i ? String(i) : 'sumario', file: project + i,
      }))},
    },
  })
  const catalog = {books: [edition('Radar', ['Uma prova de concorrência', 'A fila']), edition('Escala', ['As duas reservas'])]}
  const files = {
    Radar0: '# Backend com C#',
    Radar1: '# Uma prova de concorrência\n\n' + 'Antes. '.repeat(50) + 'Há **concorrência** entre os pedidos. ' + 'Depois. '.repeat(50),
    Radar2: '# A fila\n\n## Saída\n\nConcorrência na fila.\n\n~~~csharp\nawait Task.WhenAll(tarefas);\n~~~',
    Escala0: '# Backend com C#',
    Escala1: '# As duas reservas\n\nUma linha com concorrência.',
  }
  let reads = 0
  return {catalog, read: async file => {reads++; return files[file]}, reads: () => reads}
}

test('a busca intercala livros, conserva o termo no trecho e compartilha o índice da mesma revisão', async () => {
  const source = fixture()
  assert.equal((await searchLibrary(source, '')).length, 2)
  assert.equal(source.reads(), 0)
  const [results, byAnimal] = await Promise.all([searchLibrary(source, ' CONCORRENCIA '), searchLibrary(source, 'polvo')])
  assert.deepEqual(results.map(hit => hit.book.project), ['Radar', 'Escala', 'Radar'])
  assert.equal(results[0].chapter.id, '1')
  assert.equal(results[0].next.id, '2')
  assert.match(results[0].excerpt, /Há concorrência entre os pedidos/)
  assert(results[0].excerpt.length < 160)
  assert.match(results[0].anchor, /^trecho:/)
  assert.equal(byAnimal[0].book.project, 'Radar')
  assert.equal(byAnimal[0].chapter.id, 'sumario')
  assert.equal((await searchLibrary(source, 'saida'))[0].anchor, 'saida')
  assert.match((await searchLibrary(source, 'WhenAll'))[0].excerpt, /Task\.WhenAll/)
  assert.deepEqual(await searchLibrary(source, 'xxxx'), [])
  assert.equal(source.reads(), 5)
})

test('uma leitura interrompida não envenena o índice da próxima tentativa', async () => {
  const source = fixture()
  const read = source.read
  source.read = async () => {throw new Error('Leitura interrompida')}
  await assert.rejects(searchLibrary(source, 'fila'), /Leitura interrompida/)
  source.read = read
  assert.equal((await searchLibrary(source, 'fila'))[0].chapter.id, '2')
})

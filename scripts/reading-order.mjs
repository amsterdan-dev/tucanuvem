import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { readingStages } from '../src/components/reading-order.ts'
import { buildCatalog } from '../src/library/catalog.server.ts'
import { readerUrl } from '../src/library/model.ts'

export async function readingGuide() {
  const { books } = await buildCatalog()
  const remaining = new Map()
  for (const { summary } of books) {
    assert(summary.project, `Falta o projeto de “${summary.title}” em book.json.`)
    assert(!remaining.has(summary.project), `Projeto repetido no catálogo: ${summary.project}`)
    remaining.set(summary.project, summary)
  }

  const lines = [
    '# Ordem de leitura da Tucanuvem',
    '',
    'A [biblioteca](https://tucanuvem.up.railway.app/) abre nesta sequência. Comece pelo primeiro livro se estiver aprendendo C#. Se já domina um assunto, vá direto à etapa que quer praticar. Cada projeto funciona por conta própria.',
    '',
    'Você começa com C#, acompanha uma requisição HTTP e constrói uma API com banco de dados. Depois, aprende a testar e organizar o código, proteger operações concorrentes e integrar serviços. Na última etapa, pode usar a saída do capítulo 35 de Doca no capítulo 40 de Rastro para acompanhar uma carga.',
    '',
    '**Manutenção obrigatória.** Ao incluir um livro, coloque o projeto na [lista do leitor](../src/components/reading-order.ts) conforme os conhecimentos que ele exige. Depois rode `node scripts/reading-order.mjs` e `npm run check` na raiz do leitor. O comando gera este guia a partir das fichas públicas. Veja [como atualizar a sequência](livros.md#ordem-de-leitura).',
  ]
  let position = 0
  for (const { topic, projects } of readingStages) {
    lines.push('', '## ' + topic, '')
    for (const project of projects) {
      const book = remaining.get(project)
      assert(book, `Projeto repetido ou ausente do catálogo público em reading-order.ts: ${project}`)
      remaining.delete(project)
      const path = readerUrl(book.id, book.editions[0].language, 'sumario')
      lines.push(`${++position}. [${book.title}](https://tucanuvem.up.railway.app${path}) · ${project}`)
    }
  }
  assert(!remaining.size, 'Inclua na ordem de leitura em src/components/reading-order.ts: ' + [...remaining.keys()].join(', '))
  return lines.join('\n') + '\n'
}

if (import.meta.main) {
  await writeFile(new URL('../docs/ordem-de-leitura.md', import.meta.url), await readingGuide())
}

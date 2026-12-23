import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

test('os três procedimentos locais do leitor abrem seus guias', () => {
  for (const role of ['design', 'motion', 'deploy']) {
    const name = 'tucanuvem-' + role
    const path = '.agents/skills/' + name + '/SKILL.md'
    const body = readFileSync(path, 'utf8')
    assert(body.startsWith('---\nname: ' + name + '\ndescription: ') && /\ndescription: .{35,}\n---\n/.test(body), name)
    for (const [, link] of body.matchAll(/\]\(([^)]+)\)/g)) {
      const [file, heading] = link.split('#')
      const target = resolve(dirname(path), file)
      assert(existsSync(target), link)
      if (heading) {
        const titles = [...readFileSync(target,'utf8').matchAll(/^#+ +(.+)$/gm)]
        assert(titles.some(m => m[1].toLowerCase().replaceAll(' ','-') === heading), link)
      }
    }
  }
})

test('o cadastro do guia mantém a obra fora da estante até a prévia na cópia', async t => {
  const { buildCatalog } = await import('../src/library/catalog.server.ts')
  const { mkdtemp, mkdir, writeFile, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const root = await mkdtemp(join(tmpdir(), 'tucanuvem-guia-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const guia = readFileSync('docs/livros.md', 'utf8')
  const exemplo = JSON.parse(guia.match(/```json\n([^]*?)\n```/)[1])
  assert.equal(exemplo.access, 'draft')
  assert.equal(exemplo.project, 'Fila')
  for (const pasta of ['controle', 'filas-em-go']) {
    const dir = join(root, 'go', pasta)
    await mkdir(join(dir, 'pt-br', 'arquivos'), { recursive: true })
    const ficha = pasta === 'controle' ? {...exemplo, name:'Controle', access:'public', project:'Controle'} : exemplo
    const ordem = guia.match(/```markdown\n(# Filas em Go[^]*?)\n```/)[1]
    await writeFile(join(dir, 'book.json'), JSON.stringify(ficha))
    await writeFile(join(dir, 'pt-br', 'Sumário.md'), ordem.replace('Filas em Go', ficha.name))
    await writeFile(join(dir, 'pt-br', '01 - Primeiro consumidor.md'), '# Primeiro consumidor')
    await writeFile(join(dir, 'pt-br', 'arquivos', 'teste.tar.gz'), 'ensaio')
  }
  const draft = await buildCatalog(root)
  assert.deepEqual(draft.books.map(b => b.summary.title), ['Controle'])
  assert(!Object.keys(draft.files).some(file => file.includes('filas-em-go')))
  await writeFile(join(root, 'go', 'filas-em-go', 'book.json'), JSON.stringify({...exemplo,access:'public'}))
  const previa = await buildCatalog(root)
  assert.equal(previa.books.length, 2)
  const livro = previa.books.find(b => b.summary.project === 'Fila')
  assert.equal(livro.summary.authors, 'Tucanuvem')
  assert.equal(livro.editions['pt-br'].chapters.length, 2)
})

test('a troca de marca preserva a leitura antes da hidratação e prioriza escolhas recentes', async () => {
  const { runInNewContext } = await import('node:vm')
  const { restorePreferencesScript } = await import('../src/components/preference-storage.ts')
  const previous = {
    theme: 'light', motion: 'off', sound: 'off', 'search-shortcut': 'off',
    shelf: '["circula"]', reading: '{"circula":{"completed":true}}',
  }
  const items = new Map(Object.entries(previous).map(([key, value]) => ['margem-' + key, value]))
  function visit(pathname, setItem) {
    const dataset = {}
    runInNewContext(restorePreferencesScript, {
      document: { documentElement: { dataset } },
      location: { pathname },
      localStorage: { getItem: key => items.get(key) ?? null, setItem },
    })
    return dataset
  }
  const blocked = () => { throw new Error('sem espaço') }
  assert.deepEqual(visit('/livros/circula', blocked), {
    theme: 'light', paused: '', muted: '', readerFavorite: '', readerCompleted: '',
  })
  assert.deepEqual(visit('/', (k, v) => items.set(k, v)), { theme: 'light', paused: '', muted: '' })
  for (const [key, value] of Object.entries(previous)) {
    assert.equal(items.get('tucanuvem-' + key), value)
    assert.equal(items.get('margem-' + key), value)
  }
  items.set('tucanuvem-theme', 'dark')
  items.set('tucanuvem-shelf', '[]')
  items.set('tucanuvem-reading', '{}')
  assert.deepEqual(visit('/livros/circula', (k, v) => items.set(k, v)), { paused: '', muted: '' })
  assert.doesNotThrow(() => runInNewContext(restorePreferencesScript, {}))
})

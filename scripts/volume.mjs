// Operador sem rede nem dependências externas. Executar fora do processo HTTP.
import { randomUUID } from 'node:crypto'
import { lstat, mkdir, open, rename, rmdir, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { activeId, contentId, disk, loadEdition } from '../src/library/volume.server.ts'

async function syncDir(path) {
  const dir = await open(path, 'r')
  try { await dir.sync() } finally { await dir.close() }
}

async function atomicWrite(folder, name, bytes) {
  const temporary = join(folder, '.' + randomUUID())
  const file = await open(temporary, 'wx', 0o644)
  try {
    try {
      await file.writeFile(bytes)
      await file.sync()
    } finally { await file.close() }
    await rename(temporary, join(folder, name))
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error })
  }
}

// Os nomes vêm exclusivamente dos hashes. Não copie a árvore recebida.
export async function saveEdition(root, id, { manifest, objects }) {
  contentId(id)
  const read = disk(root)
  let written = 0
  for (const [kind, entries] of [['objects', objects], ['catalogs', [[id, manifest]]]]) {
    const folder = join(root, kind)
    await mkdir(folder, { recursive: true })
    if (!(await lstat(folder)).isDirectory()) throw new Error('Diretório de destino inválido')
    for (const [key, bytes] of entries) {
      const previous = await read(kind, key).catch(error => {
        if (error.code !== 'ENOENT') throw error
      })
      if (previous?.equals(bytes)) continue
      await atomicWrite(folder, contentId(key), bytes)
      written++
    }
    await syncDir(folder)
  }
  await syncDir(root)
  return written
}

async function current(root) {
  try { return await activeId(root) }
  catch (error) {
    if (error.code !== 'ENOENT') throw error
    return 'vazio'
  }
}

export async function activate(root, input, id, expected) {
  return install(root, disk(input), id, expected)
}

// A ativação pelo Console e pelo Actions compartilha a trava, o leitor e a troca atômica.
export async function install(root, load, id, expected, {before, after, rollback = false} = {}) {
  contentId(id)
  if (expected !== 'vazio') contentId(expected)
  const lock = join(root, '.ativando')
  await mkdir(lock)
  try {
    if (await current(root) !== expected) throw new Error('A versão ativa mudou. Confira o destino.')
    await before?.()
    const edition = await loadEdition(load, id)
    const written = await saveEdition(root, id, edition)
    await loadEdition(disk(root), id)
    if (await current(root) !== expected) throw new Error('A versão ativa mudou durante a instalação.')
    if (id !== expected) await atomicWrite(root, 'active', id + '\n')
    try {
      await syncDir(root)
      await after?.()
    } catch (error) {
      if (rollback && expected !== 'vazio' && expected !== id && await current(root) === id) {
        await loadEdition(disk(root), expected)
        await atomicWrite(root, 'active', expected + '\n')
        await syncDir(root)
      }
      throw error
    }
    return { anterior: expected, ativa: await activeId(root), gravados: written }
  } finally { await rmdir(lock) }
}

export async function receipt(root, active, source) {
  if (!/^[a-f0-9]{40}$/.test(source)) throw new Error('Revisão inválida')
  await atomicWrite(root, '.origem', JSON.stringify({ active: contentId(active), source }))
  await syncDir(root)
}

if (import.meta.main) {
  const [action, id, expected, input = '/entrada'] = process.argv.slice(2)
  const root = '/acervo'
  if (action === 'ativar') {
    process.umask(0o022)
    console.log(await activate(root, input, id, expected))
  } else if (action === 'conferir') {
    const active = await activeId(root)
    const { catalog, objects } = await loadEdition(disk(root), active)
    console.log({ ativa: active, livros: catalog.books.length, objetos: objects.size })
  } else throw new Error('Use conferir ou ativar ID ID_ANTERIOR. Na primeira ativação use vazio.')
}

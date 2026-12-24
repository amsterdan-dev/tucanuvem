import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import test from 'node:test'
import { generateKeyPair, SignJWT } from 'jose'
import { prepareDelta } from '../scripts/deliver.mjs'
import { applyDelta, status } from '../scripts/delta.mjs'
import { publish } from '../scripts/publish.mjs'
import { activate } from '../scripts/volume.mjs'
import { authorize } from '../scripts/operator.mjs'
import { bridge, isProduction } from '../scripts/bridge.mjs'

const reader = 'a'.repeat(40)
const revision = i => String(i).repeat(40)
const ready = async () => {}

test('o operador acompanha renomeações e recusa destinos com os mesmos nomes e IDs diferentes', () => {
  const env = {
    RAILWAY_PROJECT_ID: 'df202f55-92e2-4528-87e0-4c8b062adb4f',
    RAILWAY_ENVIRONMENT_ID: 'c7a4735e-3161-4050-b6d0-50f85867f008',
    RAILWAY_SERVICE_ID: '3c94f362-a50a-4010-b943-a34c05d8e1e2',
    RAILWAY_VOLUME_MOUNT_PATH: '/acervo',
    RAILWAY_GIT_COMMIT_SHA: reader,
  }
  assert.equal(isProduction(env), true)
  const renamed = {...env, RAILWAY_PROJECT_NAME:'Tucanuvem', RAILWAY_ENVIRONMENT_NAME:'production', RAILWAY_SERVICE_NAME:'tucanuvem'}
  assert.equal(isProduction(renamed), true)
  for (const key of Object.keys(env)) {
    assert.equal(isProduction({...renamed, [key]:undefined}), false, key)
    assert.equal(isProduction({...renamed, [key]:'outra-instancia'}), false, key)
  }
})

async function setup(t) {
  const temp = await mkdtemp(join(tmpdir(), 'entrega-'))
  t.after(() => rm(temp, {recursive:true,force:true}))
  const root = join(temp, 'books')
  const volume = join(temp, 'volume')
  await mkdir(volume)
  const book = async (name, text, access = 'public') => {
    const path = join(root, name)
    await mkdir(join(path, 'pt-br/imagens'), {recursive:true})
    await mkdir(join(path, 'project'), {recursive:true})
    await writeFile(join(path, 'project/privado'), 'privado')
    await writeFile(join(path, 'book.json'), JSON.stringify({name,edition:'1ª edição',publication:'2026',access}))
    await writeFile(join(path,'pt-br/Sumário.md'), '# ' + name + '\n\n[Início](01.md)')
    await writeFile(join(path,'pt-br/01.md'), '# Início\n\n' + text)
    await writeFile(join(path,'pt-br/imagens/capa.webp'), 'capa de ' + name)
  }
  await book('csharp/um', 'original')
  await book('csharp/dois', 'inalterado')
  const full = async () => {
    const copy = await mkdtemp(join(temp, 'full-'))
    return {copy, ...await publish(root, copy)}
  }
  const first = await full()
  await activate(volume, first.copy, first.id, 'vazio')
  const live = () => status(volume, reader)
  const delta = async (...names) => prepareDelta(root, names, await live())
  const apply = (n, change, check=ready) => applyDelta(volume,reader,revision(n),change,check)
  return {root, book, full, live, delta, apply}
}

test('um capítulo envia só um objeto e produz a mesma edição da publicação completa', async t => {
  const {book, full, live, delta, apply} = await setup(t)
  await book('csharp/um','corrigido')
  const change = await delta('csharp/um')
  assert.equal(change.books.length, 1)
  assert.equal(Object.keys(change.objects).length, 1)
  assert.equal(Object.keys(change.passages).length, 1)
  assert.doesNotMatch(JSON.stringify(change), /privado|inalterado|csharp\/dois/)
  const result = await apply(1, change)
  assert.equal(result.livros, 2)
  assert.equal(result.ativa, (await full()).id)
  assert.equal(result.recebidos, 1)
  assert.equal((await live()).source, revision(1))
  await assert.rejects(apply(2, change), /base mudou/)
  const same = await delta('csharp/um')
  assert.equal((await apply(2, same)).gravados, 0)
  await assert.rejects(apply(3, same), /base mudou/)
})

test('adição, retirada e exclusão não reindexam livros vizinhos nem deixam páginas antigas', async t => {
  const {root, book, full, delta, apply} = await setup(t)
  await book('architecture/tres','novo')
  const add = await delta('architecture/tres')
  assert.equal(Object.keys(add.objects).length, 3)
  assert.equal((await apply(1,add)).ativa, (await full()).id)
  await book('csharp/um','rascunho','draft')
  await rm(join(root,'csharp/dois'),{recursive:true})
  const remove = await delta('csharp/um','csharp/dois')
  assert.deepEqual(remove.objects,{})
  assert.equal((await apply(2,remove)).ativa,(await full()).id)
  await assert.rejects(delta('../privado'), /inválida/)
})

test('a troca rejeita bytes incorretos e desfaz uma atualização se falhar a sonda', async t => {
  const {book, live, delta, apply} = await setup(t)
  const old = await live()
  await book('csharp/um','nova edição')
  const change = await delta('csharp/um')
  const corrupt = structuredClone(change)
  corrupt.objects[Object.keys(corrupt.objects)[0]] = 'YQ=='
  await assert.rejects(apply(1,corrupt), /divergente/)
  await assert.rejects(apply(1,change, async () => { throw new Error('sonda') }), /sonda/)
  assert.deepEqual(await live(),old)
  await book('csharp/um','retirado','draft')
  await assert.rejects(apply(2,await delta('csharp/um'),async () => { throw new Error('sonda') }), /sonda/)
  assert.notEqual((await live()).active,old.active)
})

test('identidade do GitHub vinculada ao pacote, à main e ao workflow de entrega', async () => {
  const {privateKey, publicKey} = await generateKeyPair('RS256')
  const sha = '9'.repeat(64)
  const repository = 'amsterdan-dev/tucanuvem-library'
  const sign = overrides => new SignJWT({
    repository, repository_id:'1499815417', repository_owner_id:'334107585', ref:'refs/heads/main',
    workflow_ref:repository + '/.github/workflows/entregar.yml@refs/heads/main', workflow_sha:reader,
    runner_environment:'github-hosted', sha:reader, event_name:'push', ...overrides,
  }).setProtectedHeader({alg:'RS256'}).setIssuedAt().setNotBefore('0s').setExpirationTime('5m')
    .setIssuer('https://token.actions.githubusercontent.com').setAudience('urn:tucanuvem:acervo:'+sha).sign(privateKey)
  const token = await sign({})
  assert.equal(await authorize(token,sha,publicKey), reader)
  await assert.rejects(authorize(token,'8'.repeat(64),publicKey))
  for (const override of [
    {repository:'outro/tucanuvem-library'}, {repository_owner_id:'1'}, {repository_id:'1'},
    {ref:'refs/heads/outra'}, {workflow_ref:'outro'}, {event_name:'pull_request'},
  ]) {
    await assert.rejects(authorize(await sign(override),sha,publicKey))
  }
  const post = bridge(() => assert.fail('sem identidade'))
  assert.equal((await post(new Request('https://teste/_acervo',{method:'POST'}))).status,401)
})

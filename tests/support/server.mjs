import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readdir, readFile } from 'node:fs/promises'
import { toJSONAsync } from 'seroval'

export async function serverFunctionPaths() {
  const folder = '.output/server/_ssr'
  const files = (await readdir(folder)).filter((name) => /^queries-.*\.mjs$/.test(name))
  const code = (await Promise.all(files.map((file) => readFile(`${folder}/${file}`, 'utf8')))).join('\n')
  const paths = [...code.matchAll(/createServerRpc\(\{\s*id:\s*"([^"]+)",\s*name:\s*"(getBooks|getChapter|getDefaultEdition|searchBooks)"/g)]
  assert.equal(paths.length, 4, 'As quatro funções de leitura devem estar no build')
  return new Map(paths.map(([, id, name]) => [name, `/_serverFn/${id}`]))
}

export async function search(base, data) {
  const path = (await serverFunctionPaths()).get('searchBooks')
  const payload = encodeURIComponent(JSON.stringify(await toJSONAsync({data})))
  const response = await get(base, path + '?payload=' + payload, {Origin: base, 'x-tsr-serverFn': 'true'})
  return response.text()
}

export async function start(t, config = {}) {
  const env = { ...process.env, NODE_ENV: 'production', NITRO_PORT: '0', NITRO_HOST: '127.0.0.1' }
  delete env.MARGEM_PASSWORD
  delete env.MARGEM_SESSION_SECRET
  delete env.TUCANUVEM_STORAGE
  if (!process.env.TEST_R2) {
    for (const key of Object.keys(env)) if (key.startsWith('R2_')) delete env[key]
  }

  const child = spawn(process.execPath, ['scripts/start.mjs'], {
    env: { ...env, ...config },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const exit = once(child, 'exit')
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill()
    await exit
  })

  return new Promise((resolve, reject) => {
    let output = ''
    const timeout = setTimeout(() => reject(new Error(`Servidor não iniciou: ${output}`)), 10_000)
    const log = (chunk) => {
      output += chunk.toString()
      const match = /http:\/\/127\.0\.0\.1:(\d+)\//.exec(output)
      if (!match) return
      clearTimeout(timeout)
      resolve(match[0].slice(0, -1))
    }
    child.stdout.on('data', log)
    child.stderr.on('data', log)
    child.once('error', (error) => { clearTimeout(timeout); reject(error) })
    child.once('exit', (code) => { clearTimeout(timeout); reject(new Error(`Servidor saiu (${code}): ${output}`)) })
  })
}

export const get = (base, path, headers = {}) => fetch(base + path, { redirect: 'manual', headers, signal: AbortSignal.timeout(30_000) })
export const post = (base, path, fields, headers = {}) => fetch(base + path, {
  method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(30_000), headers: { Origin: base, ...headers }, body: new URLSearchParams(fields),
})

export function noStore(response) {
  assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/)
}

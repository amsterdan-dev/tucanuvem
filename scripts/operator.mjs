// Processo separado, sem porta TCP, credenciais, shell ou extração de arquivos.
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { applyDelta, status } from './delta.mjs'

const issuer = 'https://token.actions.githubusercontent.com'
const keys = createRemoteJWKSet(new URL(issuer + '/.well-known/jwks'))
const repo = 'amsterdan-dev/tucanuvem-library'
const workflow = repo + '/.github/workflows/entregar.yml@refs/heads/main'
const root = '/acervo'
const reader = process.env.RAILWAY_GIT_COMMIT_SHA

export async function authorize(token, digest, jwks = keys) {
  if (!/^[a-f0-9]{64}$/.test(digest)) throw new Error('Soma inválida')
  const {payload} = await jwtVerify(token, jwks, {
    algorithms:['RS256'], issuer, audience:'urn:tucanuvem:acervo:' + digest,
    maxTokenAge:'3m', requiredClaims:['exp','iat','nbf'],
  })
  if (payload.repository !== repo || payload.repository_id !== '1499815417' ||
      payload.repository_owner_id !== '334107585' || payload.ref !== 'refs/heads/main' ||
      payload.workflow_ref !== workflow || payload.workflow_sha !== payload.sha ||
      !['push','workflow_dispatch'].includes(payload.event_name) || payload.runner_environment !== 'github-hosted' ||
      !/^[a-f0-9]{40}$/.test(payload.sha)) throw new Error('Origem recusada')
  return payload.sha
}

async function ready() {
  const response = await fetch('http://127.0.0.1:' + (process.env.PORT || '3000') + '/health/ready', {
    redirect:'error', signal:AbortSignal.timeout(8000),
  })
  if (!response.ok || (await response.json()).status !== 'pronto') throw new Error('Sonda falhou')
}

if (import.meta.main) {
  process.umask(0o022)
  let busy = false
  let ticket
  process.on('disconnect', () => process.exit())
  process.on('message', async ({id, action, token, digest, body}) => {
    const reply = (code, data) => process.send({id, code, data})
    if (busy) return reply(409)
    busy = true
    try {
      if (action === 'status') return reply(200, await status(root, reader))
      if (action === 'authorize') {
        const source = await authorize(token, digest)
        ticket = {source, digest, expires:Date.now() + 60000}
        return reply(200)
      }
      const approval = ticket
      ticket = null
      if (action !== 'apply' || !approval || Date.now() > approval.expires ||
          !Buffer.isBuffer(body) || body.length > 16 * 1024 * 1024 ||
          createHash('sha256').update(body).digest('hex') !== approval.digest) return reply(403)
      const delta = JSON.parse(gunzipSync(body, {maxOutputLength:64 * 1024 * 1024}))
      if (delta.dryRun === true) {
        await ready()
        return reply(200, {verified:true, reader})
      }
      const result = await applyDelta(root, reader, approval.source, delta, ready)
      reply(200, result)
    } catch {
      reply(action === 'authorize' ? 403 : 422)
    } finally { busy = false }
  })
}

import { fork } from 'node:child_process'
import { randomUUID } from 'node:crypto'

// O painel permite renomear os recursos. Só os IDs de produção habilitam o operador.
export function isProduction(env) {
  return env.RAILWAY_PROJECT_ID === 'df202f55-92e2-4528-87e0-4c8b062adb4f' &&
    env.RAILWAY_ENVIRONMENT_ID === 'c7a4735e-3161-4050-b6d0-50f85867f008' &&
    env.RAILWAY_SERVICE_ID === '3c94f362-a50a-4010-b943-a34c05d8e1e2' &&
    env.RAILWAY_VOLUME_MOUNT_PATH === '/acervo' &&
    /^[a-f0-9]{40}$/.test(env.RAILWAY_GIT_COMMIT_SHA)
}

export function startOperator() {
  const env = process.env
  if (!isProduction(env)) return
  const worker = fork('/app/operacao/scripts/operator.mjs', [], {
    serialization:'advanced', env:{PORT:env.PORT, RAILWAY_GIT_COMMIT_SHA:env.RAILWAY_GIT_COMMIT_SHA},
  })
  worker.on('error', () => console.error('Operador de entrega indisponível'))
  // Ao fechar o HTTP o operador ocioso não deve reter o processo principal.
  // Cada chamada pendente ainda mantém seu timer até a resposta ou o limite.
  // O operador encerra ao receber disconnect do processo principal.
  worker.unref()
  worker.channel?.unref()
  const call = (action, args = {}) => new Promise((resolve, reject) => {
    const id = randomUUID()
    const receive = result => { if (result.id === id) finish(result) }
    function finish(result) {
      clearTimeout(timer)
      worker.off('message', receive)
      if (result) resolve(result)
      else reject(new Error('Operador indisponível'))
    }
    const timer = setTimeout(() => finish(), 45000)
    worker.on('message', receive)
    worker.send({id, action, ...args}, error => { if (error) finish() })
  })
  globalThis.tucanuvemDelivery = bridge(call)
}

export function bridge(call) {
  let busy = false
  const response = (status, data = {}) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}})
  return async request => {
    if (busy) return response(409)
    busy = true
    try {
      if (request.method === 'GET') {
        const {code, data} = await call('status')
        return response(code, data)
      }
      if (request.method !== 'POST') return response(405)
      const token = /^Bearer ([\w.-]{100,8192})$/.exec(request.headers.get('authorization'))?.[1]
      const digest = request.headers.get('x-content-sha256')
      if (!token || !/^[a-f0-9]{64}$/.test(digest)) return response(401)
      const size = Number(request.headers.get('content-length'))
      if (!Number.isSafeInteger(size) || size < 1 || size > 16 * 1024 * 1024) return response(413)
      const auth = await call('authorize', {token, digest})
      if (auth.code !== 200) return response(auth.code)
      const body = Buffer.from(await request.arrayBuffer())
      if (body.length !== size) return response(400)
      const {code, data} = await call('apply', {body})
      return response(code, data)
    } catch { return response(503) }
    finally { busy = false }
  }
}

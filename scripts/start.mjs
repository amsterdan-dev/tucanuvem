import { accessSync, chmodSync, constants, lstatSync } from 'node:fs'
import { get } from 'node:http'

if (process.argv.includes('--volume')) {
  const root = '/acervo'
  const mount = process.env.RAILWAY_VOLUME_MOUNT_PATH
  if (!lstatSync(root, { throwIfNoEntry: false })?.isDirectory() ||
      ((mount || process.env.RAILWAY_SERVICE_ID) && mount !== root)) {
    console.error('Monte /acervo como volume persistente do leitor.')
    process.exit(1)
  }

  // Na Railway somente o operador pode escrever. No Compose o volume já é :ro.
  if (process.getuid() === 0) {
    if (mount !== root) throw new Error('O leitor não pode executar como root.')
    chmodSync(root, 0o755)
    const { startOperator } = await import('./bridge.mjs')
    startOperator()
    process.setgroups([])
    process.setgid('node')
    process.setuid('node')
  }
  accessSync(root, constants.R_OK | constants.X_OK)
  for (const path of [root, root + '/active', root + '/objects', root + '/catalogs']) {
    try {
      accessSync(path, constants.W_OK)
    } catch (error) {
      if (['EACCES', 'EROFS', 'ENOENT'].includes(error.code)) continue
      throw error
    }
    throw new Error('O volume deve permitir somente leitura ao processo HTTP.')
  }
  process.env.TUCANUVEM_STORAGE = 'volume'
  process.env.TUCANUVEM_VOLUME = root
  process.env.NITRO_HOST = '0.0.0.0'
  process.env.NITRO_PORT = process.env.PORT || '3000'
}
process.env.HOST ??= '127.0.0.1'
await import('../.output/server/index.mjs')

// Antecipe a primeira consulta da Railway. A própria rota compartilha a
// carga em andamento e volta a conferir active em cada pedido, mesmo após erro.
if (process.argv.includes('--volume')) {
  const warmup = get({
    hostname: '127.0.0.1', port: Number(process.env.NITRO_PORT), path: '/health/ready',
    agent: false, signal: AbortSignal.timeout(30_000),
  }, response => {
    response.resume()
    if (response.statusCode === 200) {
      console.log(`Catálogo pronto em ${Math.round(process.uptime() * 1000)} ms desde o início do processo.`)
    }
  })
  warmup.on('error', () => console.warn('Aguardando a próxima sonda do catálogo.'))
}

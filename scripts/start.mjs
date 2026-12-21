import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

if (process.argv.includes('--r2')) {
  try {
    const config = parseEnv(readFileSync('/run/secrets/r2_leitura', 'utf8'))
    const allowed = ['R2_ENDPOINT', 'R2_BUCKET', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']
    if (Object.keys(config).some(key => !allowed.includes(key)) ||
        allowed.some(key => !config[key]?.trim()) ||
        !/^https:\/\/[a-f0-9]{32}\.r2\.cloudflarestorage\.com\/?$/.test(config.R2_ENDPOINT) ||
        config.R2_BUCKET !== 'margem-library') throw new Error()
    Object.assign(process.env, config, { TUCANUVEM_STORAGE: 'r2' })
  } catch {
    console.error('Configuração de leitura do R2 ausente, inválida ou inacessível em /run/secrets/r2_leitura.')
    process.exit(1)
  }
}
process.env.HOST ??= '127.0.0.1'
await import('../.output/server/index.mjs')

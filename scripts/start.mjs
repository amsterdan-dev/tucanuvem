import { statSync } from 'node:fs'

if (process.argv.includes('--volume')) {
  if (!statSync('/acervo', { throwIfNoEntry: false })?.isDirectory() ||
      Object.keys(process.env).some(key => key.startsWith('R2_'))) {
    console.error('Monte /acervo para leitura e remova as variáveis R2 do leitor.')
    process.exit(1)
  }
  process.env.TUCANUVEM_STORAGE = 'volume'
  process.env.TUCANUVEM_VOLUME = '/acervo'
}
process.env.HOST ??= '127.0.0.1'
await import('../.output/server/index.mjs')

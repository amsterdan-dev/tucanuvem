import { AwsClient } from 'aws4fetch'
import { digest, type Catalog } from './catalog.server.ts'

const hash = /^[a-f0-9]{64}$/

export function bucket(config: NodeJS.ProcessEnv = process.env) {
  const { R2_ENDPOINT, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = config
  if (!R2_ENDPOINT || !R2_BUCKET || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error('Configuração incompleta do armazenamento privado')
  }
  const url = new URL(R2_ENDPOINT)
  const local = url.hostname === '127.0.0.1' && config !== process.env
  if ((!local && (url.protocol !== 'https:' || !url.hostname.endsWith('.r2.cloudflarestorage.com'))) ||
      !/^[a-z0-9][a-z0-9-]+$/.test(R2_BUCKET)) throw new Error('Confira o endpoint e o bucket do R2')

  const client = new AwsClient({
    service: 's3', region: 'auto', retries: 2, accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY,
  })
  return async (key: string, options: RequestInit = {}) => {
    if (!/^(?:current\.json|(?:catalogs|objects)\/[a-f0-9]{64})$/.test(key)) throw new Error('Chave inválida')
    const response = await client.fetch(url.origin + '/' + R2_BUCKET + '/backups/v1/' + key, {
      redirect: 'error', signal: AbortSignal.timeout(20_000), ...options,
    })
    if (!response.ok && response.status !== 404 && response.status !== 412) {
      await response.body?.cancel()
      throw new Error('R2 retornou HTTP ' + response.status)
    }
    return response
  }
}

export type Bucket = ReturnType<typeof bucket>

export async function checkedBytes(store: Bucket, prefix: 'catalogs' | 'objects', id: string) {
  if (!hash.test(id)) throw new Error('Identificador de conteúdo inválido')
  const response = await store(prefix + '/' + id)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (!response.ok || digest(bytes) !== id) throw new Error('Objeto ausente ou divergente no R2')
  return bytes
}

export async function publishedCatalog(store: Bucket, id: string): Promise<Catalog> {
  const bytes = await checkedBytes(store, 'catalogs', id)
  const catalog = JSON.parse(bytes.toString())
  if (catalog.version !== 1 || !catalog.books?.length || !catalog.files) throw new Error('Catálogo incompatível')
  return catalog
}

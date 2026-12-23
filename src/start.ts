import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/solid-start'

const freshness = createMiddleware().server(async ({ next, request }) => {
  const { setResponseHeader } = await import('@tanstack/solid-start/server')
  setResponseHeader('Referrer-Policy', 'no-referrer')
  setResponseHeader('Cache-Control', 'no-store')
  const { pathname } = new URL(request.url)
  if (pathname === '/_acervo') {
    const { tucanuvemDelivery } = globalThis as typeof globalThis & {
      tucanuvemDelivery?: (request: Request) => Promise<Response>
    }
    return tucanuvemDelivery ? tucanuvemDelivery(request) : new Response(null, { status: 404 })
  }
  if (request.method === 'GET' && (pathname === '/health/live' || pathname === '/health/ready')) {
    const headers = { 'Cache-Control': 'no-store' }
    if (pathname === '/health/live') return Response.json({ status: 'ativo' }, { headers })
    try {
      const { getSource } = await import('./library/source.server')
      await getSource()
      return Response.json({ status: 'pronto' }, { headers })
    } catch {
      return Response.json({ status: 'indisponivel' }, { status: 503, headers })
    }
  }
  return next()
})

export const startInstance = createStart(() => ({
  requestMiddleware: [
    freshness,
    createCsrfMiddleware({
      filter: ({ handlerType, request }) =>
        handlerType === 'serverFn' || !['GET', 'HEAD', 'OPTIONS'].includes(request.method),
    }),
  ],
}))

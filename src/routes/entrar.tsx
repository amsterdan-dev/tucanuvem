import { createFileRoute } from '@tanstack/solid-router'
import { libraryDestination } from '../auth/paths'

// Preserve favoritos salvos quando a biblioteca ainda exigia login.
export const Route = createFileRoute('/entrar')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const destino = new URL(request.url).searchParams.get('destino')
        return new Response(null, { status: 303, headers: { Location: libraryDestination(destino) } })
      },
    },
  },
})

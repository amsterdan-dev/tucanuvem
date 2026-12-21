import { createFileRoute } from '@tanstack/solid-router'

export const Route = createFileRoute('/livros/$livro/$idioma/arquivos/$arquivo')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { readBookProject } = await import('../library/repository.server')
        const bytes = await readBookProject(params.livro, params.idioma, params.arquivo)
        if (!bytes) return new Response(null, { status: 404 })
        return new Response(Uint8Array.from(bytes), {
          headers: {
            'Content-Type': 'application/gzip',
            'Content-Disposition': `attachment; filename="${params.arquivo}"`,
            'Content-Length': String(bytes.byteLength),
            'X-Content-Type-Options': 'nosniff',
            'Cross-Origin-Resource-Policy': 'same-origin',
          },
        })
      },
    },
  },
})

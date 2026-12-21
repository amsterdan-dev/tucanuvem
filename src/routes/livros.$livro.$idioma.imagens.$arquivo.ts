import { createFileRoute } from '@tanstack/solid-router'

export const Route = createFileRoute('/livros/$livro/$idioma/imagens/$arquivo')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { readBookImage } = await import('../library/repository.server')
        const image = await readBookImage(params.livro, params.idioma, params.arquivo)
        if (!image) return new Response(null, { status: 404 })
        return new Response(Uint8Array.from(image.bytes), {
          headers: {
            'Content-Type': image.type,
            'Content-Length': String(image.bytes.byteLength),
            'X-Content-Type-Options': 'nosniff',
            'Cross-Origin-Resource-Policy': 'same-origin',
          },
        })
      },
    },
  },
})

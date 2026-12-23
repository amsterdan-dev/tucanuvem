import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/solid-router'
import { Suspense, type JSX } from 'solid-js'
import { HydrationScript } from 'solid-js/web'
import { ArrowLeft, BookOpen } from 'lucide-solid'

import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import '@fontsource-variable/source-serif-4'
import displayFont from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url'
import interfaceFont from '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url'
import 'katex/dist/katex.min.css'
import { SiteHeader } from '../components/site-header'
import { SiteFooter } from '../components/expediente'
import { ShelfTransfer } from '../components/shelf-transfer'
import { PageNavigation } from '../components/page-navigation'
import { PreferenceProvider, restorePreferencesScript } from '../components/preferences'
import '../styles/theme.css'
import '../styles/base.css'
import '../styles/catalog.css'
import '../styles/category-picker.css'
import '../styles/binding.css'
import '../styles/paper-animals.css'
import '../styles/reader.css'
import '../styles/paragraph.css'
import '../styles/seasons.css'
import '../styles/journey.css'
import '../styles/voyage.css'
import '../styles/expediente.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'referrer', content: 'no-referrer' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, interactive-widget=resizes-content' },
      { name: 'application-name', content: 'Tucanuvem' },
      { property: 'og:site_name', content: 'Tucanuvem' },
      { name: 'description', content: 'Biblioteca pública de engenharia de software com livros em português e projetos práticos.' },
      { title: 'Tucanuvem · Biblioteca de engenharia' },
    ],
    links: [
      { rel: 'preload', href: displayFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', href: interfaceFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'icon', href: '/tucanuvem.svg', type: 'image/svg+xml' },
    ],
  }),
  component: Root,
  notFoundComponent: NotFound,
})

function Root() {
  return (
    <Document>
      <PageNavigation />
      <PreferenceProvider>
        <SiteHeader />
        <Outlet />
        <SiteFooter />
        <ShelfTransfer />
      </PreferenceProvider>
    </Document>
  )
}

function Document(props: { children: JSX.Element }) {
  return (
    <html lang="pt-BR">
      <head>
        <script innerHTML={restorePreferencesScript} />
        <HydrationScript />
      </head>
      <body>
        {/* Full-document hydration needs HeadContent in the reactive tree for route titles. */}
        <HeadContent />
        <Suspense>{props.children}</Suspense>
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <main id="conteudo" class="message-page">
      <BookOpen size={34} />
      <h1 tabIndex={-1}>Página fora da estante</h1>
      <p>Este livro ou capítulo não foi encontrado.</p>
      <Link to="/" class="outline-button"><ArrowLeft size={16} /> Voltar à biblioteca</Link>
    </main>
  )
}

import { Link } from '@tanstack/solid-router'
import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-solid'
import { For, type ParentProps } from 'solid-js'
import { Forest } from './forest'

const pages = [
  { path: '/creditos', title: 'Créditos e licenças' },
  { path: '/termos', title: 'Termos de uso' },
  { path: '/privacidade', title: 'Privacidade' },
] as const

// Apenas informações explicitamente autorizadas para exibição pública.
const contato = { responsavel: 'Amsterdan Vasconcelos', email: 'amsterdan.email@gmail.com' }

function Links(props: { label: string }) {
  return <nav aria-label={props.label}>
    <For each={pages}>{page => <Link to={page.path} activeOptions={{ exact: true }}>{page.title}</Link>}</For>
  </nav>
}

export function SiteFooter() {
  return <footer class="site-footer page-width">
    <Link to="/" class="footer-brand">Tucanuvem</Link>
    <Links label="Rodapé da biblioteca" />
  </footer>
}

export function InfoPage(props: ParentProps<{ title: string }>) {
  return <main id="conteudo" class="info-page" tabIndex={-1}>
    <header class="catalog-masthead info-sky">
      <Forest />
      <div class="page-width">
        <Link to="/" class="info-back"><ArrowLeft size={17} aria-hidden="true"/> Biblioteca</Link>
        <h1 tabIndex={-1}>{props.title}</h1>
      </div>
    </header>
    <div class="info-layout page-width">
      <aside><Links label="Informações da biblioteca" /></aside>
      <article>
        {props.children}
        <h2 id="contato">Contato</h2>
        <p>{contato.responsavel} responde pela biblioteca e pelo tratamento de dados.
          {' '}Escreva para <a href={'mailto:' + contato.email}>{contato.email}</a> para pedir uma correção, comunicar uso indevido de uma obra ou exercer seus direitos sobre dados pessoais.</p>
        <p>Para identificar um trecho, informe o livro, o capítulo e o endereço da página. Evite enviar documentos pessoais, senhas ou dados de terceiros.</p>
      </article>
    </div>
  </main>
}

export function LicenseLink() {
  return <a class="license-link" href="/licencas.txt">
    <FileText size={22} aria-hidden="true"/> Licenças completas do leitor (TXT)
    <ArrowUpRight size={17} aria-hidden="true"/>
  </a>
}

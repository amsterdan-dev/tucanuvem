import { createFileRoute, Link } from '@tanstack/solid-router'
import { InfoPage, LicenseLink } from '../components/expediente'

export const Route = createFileRoute('/creditos')({
  head: () => ({ meta: [{ title: 'Créditos e licenças · Tucanuvem' }] }),
  component: Credits,
})

function Credits() {
  return <InfoPage title="Créditos e licenças">
    <p>Tucanuvem é a assinatura editorial da biblioteca. Cada livro reúne uma história, um projeto de software e exercícios que você pode reproduzir.</p>
    <h2>Como os livros são feitos</h2>
    <p>A direção editorial define os temas, os critérios de escrita e as escolhas visuais. Usamos ferramentas de inteligência artificial da OpenAI para pesquisar, escrever e revisar textos, programar exemplos e criar as ilustrações das capas.</p>
    <p>Os testes em Docker verificam o comportamento dos projetos. Eles não garantem que toda explicação esteja correta. Os capítulos trazem referências para que você possa conferir as decisões e comparar versões.</p>
    <h2>Projetos que deram origem aos estudos</h2>
    <p>O <strong>Balcão</strong> parte do <a href="https://github.com/MicrosoftLearning/eShopOnWeb">eShopOnWeb</a>, da .NET Foundation e colaboradores. O catálogo de demonstração usa as imagens do projeto original.</p>
    <p>O <strong>Encontros</strong> parte de <a href="https://github.com/kgrzybek/modular-monolith-with-ddd">Modular Monolith with DDD</a>, de Kamil Grzybek. O livro identifica os diagramas de referência e apresenta suas próprias explicações.</p>
    <p>Os dois projetos de referência adotam a licença MIT. Os sumários e os pacotes de estudo trazem os respectivos avisos. Veja também os <Link to="/termos">termos de uso dos materiais</Link>.</p>
    <h2>Sons da mata</h2>
    <p>De dia, você ouve o <a href="https://freesound.org/people/felix.blume/sounds/408048/">amanhecer em Tefé, no Amazonas</a>. À noite, os <a href="https://freesound.org/people/felix.blume/sounds/777702/">sapos e grilos de Rio Acima, em Minas Gerais</a>, tomam a cena. Félix Blume gravou as duas paisagens. A <a href="https://freesound.org/people/craigsmith/sounds/479588/">coruja</a> é uma gravação de craigsmith e o <a href="https://freesound.org/people/Borgory/sounds/751473/">vento nas folhas</a>, de Borgory. Os quatro áudios estão no Freesound sob <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a>.</p>
    <p>José de Mattos Neto (joseneto.sound) gravou o bem-te-vi em Tremembé, São Paulo. Usamos <a href="https://freesound.org/people/joseneto.sound/sounds/607888/">Bem-te-vi bird 1.wav</a> e <a href="https://freesound.org/people/joseneto.sound/sounds/607887/">Bem-te-vi bird 2.wav</a>, disponíveis no Freesound sob a licença <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</p>
    <p>Para compor as duas trilhas, recortamos e equalizamos as gravações, variamos levemente o tempo de alguns cantos e distribuímos os sons entre os canais esquerdo e direito.</p>
    <h2>O leitor</h2>
    <p>A interface usa Solid, TanStack, Kobalte, ícones Lucide e animações Motion. Bricolage Grotesque, Figtree e Source Serif 4 compõem os textos. As fórmulas usam KaTeX.</p>
    <LicenseLink />
    <h2>Independência editorial</h2>
    <p>A Tucanuvem é uma publicação independente, sem vínculo, autorização, patrocínio ou aprovação da Microsoft ou das demais organizações mencionadas. As marcas pertencem aos respectivos titulares.</p>
  </InfoPage>
}

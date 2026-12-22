import { createFileRoute } from '@tanstack/solid-router'
import { InfoPage } from '../components/expediente'

export const Route = createFileRoute('/privacidade')({
  head: () => ({ meta: [{ title: 'Privacidade · Tucanuvem' }] }),
  component: Privacy,
})

function Privacy() {
  return <InfoPage title="Privacidade">
    <p>Você pode ler sem criar uma conta. Os livros salvos ficam no navegador em que você marcou as capas. Em outro aparelho, a estante de salvos começa vazia.</p>
    <h2>O que fica neste navegador</h2>
    <p>A Tucanuvem usa o armazenamento local para lembrar o tema, as preferências de som e animações, o atalho de busca e os identificadores dos livros salvos. Essas escolhas podem continuar disponíveis depois que você fecha a aba.</p>
    <p>Para remover um livro, desmarque o marcador da capa. Para apagar todas as preferências e os salvos, limpe os dados deste site nas configurações de privacidade do navegador e recarregue a página. Se o aparelho for compartilhado, outra pessoa que use o mesmo perfil poderá ver seus salvos.</p>
    <h2>Ao mudar de endereço</h2>
    <p>Cada endereço tem seu próprio armazenamento. Os salvos do endereço anterior continuam naquele navegador. Se você receber um link de transferência, pode confirmar ou recusar a importação. Os identificadores ficam temporariamente no trecho após #. Evite compartilhar esse link.</p>
    <h2>Buscas e histórico</h2>
    <p>A busca da estante e os filtros podem aparecer no endereço da página e no histórico do navegador. A busca no texto dos livros envia o termo ao servidor da Tucanuvem para localizar passagens. Evite pesquisar dados pessoais ou segredos. Confira o endereço antes de compartilhar um link.</p>
    <h2>Como as páginas chegam até você</h2>
    <p>Para entregar as páginas e diagnosticar falhas, o servidor de hospedagem pode processar o endereço IP, a data, o caminho solicitado e informações do navegador. O servidor lê os livros em seu próprio disco. As cópias de segurança das edições ficam no armazenamento privado da <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a>. Parte dessa infraestrutura pode operar fora do Brasil.</p>
    <p>Usamos os dados técnicos necessários para disponibilizar a leitura, manter o serviço seguro e corrigir falhas com base no interesse legítimo de operar a biblioteca. Se você escrever para o endereço de contato, usaremos sua mensagem para atender ao pedido e cumprir obrigações legais. Guardamos a correspondência pelo tempo necessário para essas finalidades.</p>
    <h2>Seus direitos</h2>
    <p>Você pode solicitar confirmação de tratamento, acesso, correção, informações sobre compartilhamento e, nos casos aplicáveis, exclusão de dados ou revogação de consentimento. Consulte o <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm">artigo 18 da LGPD</a>. Somente quem tem acesso ao seu navegador pode apagar os dados locais por ele.</p>
  </InfoPage>
}

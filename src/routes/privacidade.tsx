import { createFileRoute } from '@tanstack/solid-router'
import { InfoPage } from '../components/expediente'

export const Route = createFileRoute('/privacidade')({
  head: () => ({ meta: [{ title: 'Privacidade · Tucanuvem' }] }),
  component: Privacy,
})

function Privacy() {
  return <InfoPage title="Privacidade">
    <p>Você pode ler sem criar uma conta. Seus favoritos, livros concluídos e marcadores ficam só no navegador em que você fez cada escolha.</p>
    <h2>O que fica neste navegador</h2>
    <p>A Tucanuvem usa o armazenamento local para lembrar o tema, o som, as animações e o atalho de busca. Também guarda os identificadores dos livros que você adicionou aos favoritos ou marcou como concluídos. Para retomar a leitura, guarda o idioma, o capítulo e a referência do último parágrafo que você marcou em cada livro.</p>
    <p>Para desfazer uma escolha, clique de novo no coração, em Concluído ou no marcador do parágrafo. Para apagar todas as escolhas, limpe os dados deste site nas configurações de privacidade do navegador e recarregue a página. Quem usa o mesmo perfil do navegador pode ver essas informações.</p>
    <h2>Ao mudar de endereço</h2>
    <p>Cada endereço tem seu próprio armazenamento. Se você receber um link de transferência de favoritos, pode confirmar ou recusar a importação. A lista original continua disponível no endereço anterior. Os identificadores ficam temporariamente no trecho após #. Evite compartilhar esse link.</p>
    <h2>Buscas e histórico</h2>
    <p>Para restaurar a posição ao voltar, a aba guarda referências aos livros e trechos visitados recentemente. Essas referências não incluem o texto dos parágrafos e ficam no armazenamento da sessão.</p>
    <p>A busca da estante e os filtros podem aparecer no endereço da página e no histórico do navegador. A busca no texto dos livros envia o termo ao servidor da Tucanuvem para localizar passagens. Evite pesquisar dados pessoais ou segredos. Confira o endereço antes de compartilhar um link.</p>
    <h2>Como as páginas chegam até você</h2>
    <p>Para entregar as páginas e diagnosticar falhas, o servidor de hospedagem pode processar o endereço IP, a data, o caminho solicitado e informações do navegador. O servidor lê as edições publicadas em um volume persistente da Railway. Parte dessa infraestrutura pode operar fora do Brasil.</p>
    <p>Usamos os dados técnicos necessários para disponibilizar a leitura, manter o serviço seguro e corrigir falhas com base no interesse legítimo de operar a biblioteca. Se você escrever para o endereço de contato, usaremos sua mensagem para atender ao pedido e cumprir obrigações legais. Guardamos a correspondência pelo tempo necessário para essas finalidades.</p>
    <h2>Seus direitos</h2>
    <p>Você pode solicitar confirmação de tratamento, acesso, correção, informações sobre compartilhamento e, nos casos aplicáveis, exclusão de dados ou revogação de consentimento. Consulte o <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm">artigo 18 da LGPD</a>. Somente quem tem acesso ao seu navegador pode apagar os dados locais por ele.</p>
  </InfoPage>
}

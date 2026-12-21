import { createFileRoute, Link } from '@tanstack/solid-router'
import { InfoPage } from '../components/expediente'

export const Route = createFileRoute('/termos')({
  head: () => ({ meta: [{ title: 'Termos de uso · Tucanuvem' }] }),
  component: Terms,
})

function Terms() {
  return <InfoPage title="Termos de uso">
    <p>Você pode ler gratuitamente, compartilhar links para as aulas, baixar os anexos oferecidos e acompanhar os exercícios no seu próprio ambiente.</p>
    <h2>Compartilhar os textos</h2>
    <p>Você pode redistribuir o texto original dos livros sem alterações e para fins não comerciais, conforme a <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/deed.pt-br">CC BY-NC-ND 4.0</a>. Mantenha os créditos e avisos, indique a origem e inclua um link para a licença. Não imponha restrições adicionais.</p>
    <p>Por exemplo, ao compartilhar uma aula com sua turma, informe o título do livro e do capítulo, o nome de Amsterdan Vasconcelos, a edição da Tucanuvem, o endereço da aula e a licença. Para distribuir uma tradução, adaptação ou versão comercial, peça autorização.</p>
    <h2>Usar o código nos seus projetos</h2>
    <p>O código próprio dos exemplos e projetos dos livros está disponível sob a <a href="/codigo-mit.txt">licença MIT</a>. Você pode modificá-lo, distribuí-lo e usá-lo comercialmente. Inclua os avisos de autoria e de licença nas cópias ou partes substanciais. O código é fornecido sem garantia.</p>
    <h2>Capas, ilustrações e materiais de terceiros</h2>
    <p>As capas e ilustrações próprias têm direitos reservados. Se quiser compartilhar um livro com as imagens, envie o link da edição. Para reproduzir as artes, peça autorização. Permanecem válidas as exceções da <a href="https://www.planalto.gov.br/ccivil_03/leis/l9610.htm">Lei de Direitos Autorais</a>, inclusive a citação com crédito na medida justificada pela finalidade.</p>
    <p>Consulte os <Link to="/creditos">créditos</Link>, as legendas, o sumário e os arquivos de licença que acompanham o projeto. Preserve os avisos exigidos ao redistribuir código ou partes derivadas. Os direitos concedidos por essas licenças continuam valendo.</p>
    <h2>Antes de executar um exemplo</h2>
    <p>Leia os comandos e confira os caminhos. Use dados fictícios e ambientes isolados. Uma instrução que apaga o volume de um laboratório também pode apagar dados reais se você apontá-la para outro projeto.</p>
    <p>Confira as versões, os custos e as permissões antes de aplicar um exercício em um serviço externo. Para entender como a biblioteca usa informações da navegação, consulte a página de <Link to="/privacidade">privacidade</Link>.</p>
  </InfoPage>
}

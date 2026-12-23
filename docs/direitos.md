# Tucanuvem · marca, créditos e privacidade

[Início](README.md) · [Guia editorial de direitos](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/docs/direitos/README.md) · [Pesquisa do nome](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/docs/direitos/marca.md)

## Marca pública

Escreva **Tucanuvem** em uma palavra, sem acento, com a inicial maiúscula. O tucano já está na paisagem da estante e a nuvem remete ao acesso pela internet. A assinatura do site é **Tucanuvem · Biblioteca de engenharia**. Preserve o ícone de livro, os dois temas, as espécies e a paleta de cada volume.

O nome aparece na aba do navegador, no nome do aplicativo, no campo de compartilhamento `og:site_name`, no cabeçalho, na busca por Ctrl+K, no rodapé e nos títulos de leitura. Os cartões obtêm a autoria dos sumários do acervo. Atualize a assinatura editorial lá, preservando nomes de pessoas e créditos de terceiros. Confira a tela a partir de 320 px com todos os controles ativos.

Os caminhos de leitura independem do domínio. As chaves atuais usam o prefixo `tucanuvem-`. Na primeira visita, o leitor copia as preferências anteriores para as chaves ausentes, sem substituir escolhas mais recentes. Os favoritos e as marcas de leitura são específicos de cada origem. Um link de importação válido exige confirmação e combina apenas IDs presentes no catálogo atual.

## Páginas públicas

O [rodapé e a área de contato](../src/components/expediente.tsx) ligam as três páginas. Confirme que cada uma funciona por URL direta, teclado e toque, inclusive sem abrir um livro.

| Página | Responsabilidade de manutenção |
| --- | --- |
| [Créditos e licenças](../src/routes/creditos.tsx) | Confirmar a participação real da IA, os estudos de caso, as atribuições e o arquivo de licenças servido em `/licencas.txt`. |
| [Termos de uso](../src/routes/termos.tsx) | Explicar a leitura pública, os downloads e as condições específicas de cada material. Não conceder uma licença geral sem decisão de quem detém os direitos. |
| [Privacidade](../src/routes/privacidade.tsx) | Refletir a configuração efetiva de busca, registros, dados locais, infraestrutura e contato. Revisar se entrar telemetria, cadastro, cookies ou outro operador. |

**Contato autorizado em 19/12/2026.** Amsterdan Vasconcelos responde pela biblioteca e pelo tratamento de dados. Consulte o link de contato no componente de expediente. O teste confere o endereço e a presença da identificação nas três páginas. O recebimento de e-mail depende do provedor e da caixa de entrada. Não envie mensagens de teste sem autorização.

## Dados e conferência operacional

- **Navegador.** `tucanuvem-theme`, `tucanuvem-motion`, `tucanuvem-sound`, `tucanuvem-search-shortcut` e `tucanuvem-shelf` guardam preferências e favoritos. A chave `tucanuvem-reading` guarda a conclusão e o último marcador de cada livro por identificador. Confira a [implementação](../src/components/preferences.tsx). Recarregar a página deve manter as escolhas na mesma origem. Limpar dados do site remove as escolhas.
- **Sons da mata.** As [mixagens](../public/sons/) são servidas pelo próprio site. Preserve os autores, links, licenças e a descrição das adaptações nos [créditos](../src/routes/creditos.tsx) ao trocar qualquer gravação.
- **Busca.** O endereço da estante pode revelar consultas e filtros. A busca de passagens envia a consulta ao servidor. A política `no-referrer` reduz o compartilhamento do endereço em navegações. O histórico do navegador e os registros de quem processa a requisição continuam sendo considerações distintas.
- **Infraestrutura.** Na Railway o servidor lê os livros do volume persistente. Os pacotes de recuperação são privados. Antes de publicar em outra hospedagem, confira localização, finalidade dos registros, acesso, retenção e exclusão. Atualize a página pública conforme o serviço efetivo.
- **Atendimento.** Registrar apenas o necessário para localizar o livro ou a operação. Distinguir correção editorial, dúvida de autoria e exercício de direitos de dados. Responder em canal privado. Rever a necessidade de conservar os registros após resolver o pedido.

O leitor não registra termos de busca nos eventos de saúde. A política de logs do ambiente e dos provedores deve ser confirmada separadamente.

**Coleção.** O texto original é distribuído em CC BY-NC-ND 4.0. Capas e ilustrações próprias têm direitos reservados. A [MIT do código dos livros](../public/codigo-mit.txt) é mantida igual à cópia do acervo em `docs/direitos/codigo-mit.txt`. Preserve as licenças individuais dos materiais de terceiros.

## Licenças do cliente

O [build](../vite.config.ts) lista os componentes enviados ao navegador em `.output/public/dependencias.json` e acrescenta uma referência a `/licencas.txt` nos JS e CSS. O [gerador](../scripts/licencas.mjs) complementa os avisos de Motion e das fontes de KaTeX. O pacote `@solidjs/meta` 0.29.8 informa autor e MIT no manifesto, sem texto de licença incluído. O gerador identifica o autor declarado e utiliza o texto MIT de Solid. Verifique esse caso nas atualizações. O aviso de [Source Serif 4](https://github.com/google/fonts/blob/main/ofl/sourceserif4/OFL.txt) inclui a atribuição do projeto.

Após trocar versões, execute no ambiente Node 26 do leitor com as dependências do lockfile e sem credenciais de produção. Compare a lista nova com os pacotes e avisos na distribuição. Confira os termos dos [ícones Lucide](https://lucide.dev/license), de [Motion](https://github.com/motiondivision/motion/blob/main/LICENSE.md) e das [fontes OFL](https://openfontlicense.org/open-font-license-official-text/).

```bash
npm run build
node scripts/licencas.mjs
git diff -- public/licencas.txt
npm run check
```

O [teste de distribuição](../tests/licencas.test.mjs) compara o arquivo gerado ao versionado, verifica a resposta de leitura pública, os links do rodapé e os avisos do cliente. O teste de acesso verifica a marca na estante e nos capítulos. Validar em conjunto com o [inventário do acervo](https://github.com/caranguejo-mg/tucanuvem-library/blob/main/docs/direitos/inventario.json). A verificação local não altera o site ativo, o volume nem o registro de marca.

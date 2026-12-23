# Ordem de leitura da Tucanuvem

A [biblioteca](https://tucanuvem.up.railway.app/) abre nesta sequência. Comece pelo primeiro livro se estiver aprendendo C#. Se já domina um assunto, vá direto à etapa que quer praticar. Cada projeto funciona por conta própria.

A sequência parte de uma requisição HTTP, passa pelo código que a processa e chega às transações no banco. Depois de construir e testar APIs, você vai organizar o código, integrar serviços e operar sistemas que precisam continuar funcionando durante falhas.

**Manutenção obrigatória.** Ao incluir um livro, coloque o projeto na [lista do leitor](../src/components/reading-order.ts) conforme os conhecimentos que ele exige. Depois rode `node scripts/reading-order.mjs` e `npm run check` na raiz do leitor. O comando gera este guia a partir das fichas públicas. Veja [como atualizar a sequência](livros.md#ordem-de-leitura).

## Fundamentos de C#, redes e dados

1. [C# para Backends](https://tucanuvem.up.railway.app/livros/c-para-backends-1-edicao-2026-12-14/pt-br/sumario) · Circula
2. [Redes de computadores e HTTP para quem desenvolve APIs](https://tucanuvem.up.railway.app/livros/redes-de-computadores-e-http-para-quem-desenvolve-apis-1-edicao-2026-12-17/pt-br/sumario) · Sonda
3. [Processadores, concorrência e paralelismo com C#](https://tucanuvem.up.railway.app/livros/processadores-concorrencia-e-paralelismo-com-c-1-edicao-2026-12-18/pt-br/sumario) · Radar
4. [Transações, ACID e concorrência com PostgreSQL e C#](https://tucanuvem.up.railway.app/livros/transacoes-acid-e-concorrencia-com-postgresql-e-c-1-edicao-2026-12-18/pt-br/sumario) · Escala

## Construção, testes e segurança de APIs

5. [APIs REST com ASP.NET Core](https://tucanuvem.up.railway.app/livros/apis-rest-com-asp-net-core-1-edicao-2026-12-17/pt-br/sumario) · Pauta
6. [EF Core e PostgreSQL](https://tucanuvem.up.railway.app/livros/ef-core-e-postgresql-1-edicao-2026-12-17/pt-br/sumario) · Almoxarifado
7. [TDD e refatoração em C#](https://tucanuvem.up.railway.app/livros/tdd-e-refatoracao-em-c-1-edicao-2026-12-17/pt-br/sumario) · Tarifa
8. [Testes de APIs em .NET](https://tucanuvem.up.railway.app/livros/testes-de-apis-em-net-1-edicao-2026-12-17/pt-br/sumario) · Expedição
9. [Identidade e autorização com ASP.NET Core](https://tucanuvem.up.railway.app/livros/identidade-e-autorizacao-com-asp-net-core-1-edicao-2026-12-17/pt-br/sumario) · Arquivo
10. [Segurança de APIs com ASP.NET Core](https://tucanuvem.up.railway.app/livros/seguranca-de-apis-com-asp-net-core-1-edicao-2026-12-18/pt-br/sumario) · Cofre

## Modelagem e organização do código

11. [Padrões de projeto para backends em C#](https://tucanuvem.up.railway.app/livros/padroes-de-projeto-para-backends-em-c-1-edicao-2026-12-17/pt-br/sumario) · Cotador
12. [DDD aplicado com C#](https://tucanuvem.up.railway.app/livros/ddd-aplicado-com-c-1-edicao-2026-12-17/pt-br/sumario) · Oficina
13. [Clean Architecture em ASP.NET Core](https://tucanuvem.up.railway.app/livros/clean-architecture-em-asp-net-core-1-edicao-2026-12-17/pt-br/sumario) · Reembolsos
14. [Carrinho, estoque e pedidos com ASP.NET Core](https://tucanuvem.up.railway.app/livros/do-catalogo-ao-checkout-com-asp-net-core-1-edicao-2026-12-15/pt-br/sumario) · Balcão

## Processamento assíncrono, eventos e arquitetura

15. [Programação assíncrona, concorrência e internals do .NET](https://tucanuvem.up.railway.app/livros/programacao-assincrona-concorrencia-e-internals-do-net-1-edicao-2026-12-19/pt-br/sumario) · Esteira
16. [Integrações, filas e processamento assíncrono](https://tucanuvem.up.railway.app/livros/integracoes-filas-e-processamento-assincrono-1-edicao-2026-12-17/pt-br/sumario) · Avisos
17. [Arquitetura de software com ASP.NET Core](https://tucanuvem.up.railway.app/livros/arquitetura-de-software-com-asp-net-core-1-edicao-2026-12-20/pt-br/sumario) · Doca
18. [CQRS e Event Sourcing com C# e PostgreSQL](https://tucanuvem.up.railway.app/livros/cqrs-e-event-sourcing-com-c-e-postgresql-1-edicao-2026-12-17/pt-br/sumario) · Ingressos
19. [Monólito modular com DDD em C#](https://tucanuvem.up.railway.app/livros/mymeetings-arquitetura-de-um-monolito-modular-com-ddd-1-edicao-2026-12-15/pt-br/sumario) · Encontros

## Contratos de APIs e aplicações com vários clientes

20. [Design avançado de APIs e integrações públicas](https://tucanuvem.up.railway.app/livros/design-avancado-de-apis-e-integracoes-publicas-1-edicao-2026-12-19/pt-br/sumario) · Conector
21. [GraphQL com ASP.NET Core](https://tucanuvem.up.railway.app/livros/graphql-com-asp-net-core-1-edicao-2026-12-19/pt-br/sumario) · Galeria
22. [Comunicação em tempo real com SignalR, WebSockets e SSE](https://tucanuvem.up.railway.app/livros/comunicacao-em-tempo-real-com-signalr-websockets-e-sse-1-edicao-2026-12-19/pt-br/sumario) · Central
23. [Aplicações SaaS e Multi-tenancy com ASP.NET Core](https://tucanuvem.up.railway.app/livros/aplicacoes-saas-e-multi-tenancy-com-asp-net-core-1-edicao-2026-12-19/pt-br/sumario) · Condomínio

## Operação e infraestrutura

24. [Desempenho, observabilidade e operação de APIs](https://tucanuvem.up.railway.app/livros/desempenho-observabilidade-e-operacao-de-apis-1-edicao-2026-12-17/pt-br/sumario) · Vitrine
25. [Publicação, CI/CD e infraestrutura de APIs .NET](https://tucanuvem.up.railway.app/livros/publicacao-ci-cd-e-infraestrutura-de-apis-net-1-edicao-2026-12-18/pt-br/sumario) · Virada
26. [Minha primeira VPS em produção](https://tucanuvem.up.railway.app/livros/minha-primeira-vps-em-producao-1-edicao-2026-12-18/pt-br/sumario) · Pátio
27. [Infraestrutura distribuída no meu Linux](https://tucanuvem.up.railway.app/livros/infraestrutura-distribuida-no-meu-linux-1-edicao-2026-12-18/pt-br/sumario) · Travessa

## Sistemas distribuídos, consistência e evolução

28. [Sistemas distribuídos e microsserviços com .NET](https://tucanuvem.up.railway.app/livros/sistemas-distribuidos-e-microsservicos-com-net-1-edicao-2026-12-19/pt-br/sumario) · Viagem
29. [Redis avançado e sistemas de cache distribuído](https://tucanuvem.up.railway.app/livros/redis-avancado-e-sistemas-de-cache-distribuido-1-edicao-2026-12-19/pt-br/sumario) · Placar
30. [Busca e indexação com OpenSearch](https://tucanuvem.up.railway.app/livros/busca-e-indexacao-com-opensearch-1-edicao-2026-12-19/pt-br/sumario) · Acervo
31. [Kubernetes para aplicações .NET](https://tucanuvem.up.railway.app/livros/kubernetes-para-aplicacoes-net-1-edicao-2026-12-19/pt-br/sumario) · Frota
32. [Sistemas intensivos em dados com ASP.NET Core](https://tucanuvem.up.railway.app/livros/sistemas-intensivos-em-dados-com-asp-net-core-1-edicao-2026-12-20/pt-br/sumario) · Rastro
33. [Processamento financeiro e consistência de dados](https://tucanuvem.up.railway.app/livros/processamento-financeiro-e-consistencia-de-dados-1-edicao-2026-12-19/pt-br/sumario) · Razão
34. [Arquitetura evolutiva e modernização de sistemas legados](https://tucanuvem.up.railway.app/livros/arquitetura-evolutiva-e-modernizacao-de-sistemas-legados-1-edicao-2026-12-19/pt-br/sumario) · Legado

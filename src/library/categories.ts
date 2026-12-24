import { collections, type BookSummary } from './model.ts'

// A shelf topic can span several collections. Keep the source collection and book URLs intact.
export const categories = {
  csharp: collections.csharp.name,
  apis: 'APIs',
  testes: 'Testes',
  arquitetura: collections.arquitetura.name,
  'banco-de-dados': collections['banco-de-dados'].name,
  infraestrutura: collections.infraestrutura.name,
  go: collections.go.name,
  ia: collections.ia.name,
}

export type Category = keyof typeof categories

const topics: Record<string, Category[]> = {
  Circula: ['csharp'],
  Pauta: ['apis'],
  Almoxarifado: ['banco-de-dados'],
  Expedição: ['testes', 'apis'],
  Arquivo: ['apis'],
  Tarifa: ['testes', 'csharp'],
  Cotador: ['arquitetura', 'csharp'],
  Oficina: ['arquitetura'],
  Reembolsos: ['arquitetura', 'apis'],
  Avisos: ['arquitetura', 'csharp'],
  Vitrine: ['infraestrutura', 'apis'],
  Ingressos: ['arquitetura', 'banco-de-dados'],
  Balcão: ['arquitetura', 'apis'],
  Resma: ['ia', 'apis', 'banco-de-dados'],
  Encontros: ['arquitetura'],
  Sonda: ['apis', 'infraestrutura'],
  Radar: ['csharp'],
  Escala: ['banco-de-dados'],
  Virada: ['infraestrutura'],
  Pátio: ['infraestrutura'],
  Travessa: ['infraestrutura'],
  Cofre: ['apis', 'csharp'],
  Esteira: ['csharp'],
  Conector: ['apis'],
  Condomínio: ['arquitetura', 'apis', 'banco-de-dados'],
  Viagem: ['arquitetura', 'apis', 'infraestrutura'],
  Central: ['apis', 'csharp'],
  Placar: ['banco-de-dados', 'infraestrutura'],
  Acervo: ['banco-de-dados', 'apis'],
  Galeria: ['apis', 'csharp'],
  Frota: ['infraestrutura', 'apis'],
  Razão: ['banco-de-dados', 'arquitetura'],
  Legado: ['arquitetura', 'csharp'],
  Doca: ['arquitetura', 'apis'],
  Rastro: ['banco-de-dados', 'arquitetura', 'apis'],
}

export function categoriesFor(book: Pick<BookSummary, 'collection' | 'project'>): Category[] {
  const project = book.project
  return project && Object.hasOwn(topics, project) ? topics[project] : [book.collection]
}

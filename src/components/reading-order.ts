import type { BookSummary } from '../library/model.ts'

// Use book.json's project once per book. Regenerate docs/ordem-de-leitura.md
// with node scripts/reading-order.mjs whenever the public catalog changes.
export const readingStages = [
  {
    topic: 'Fundamentos',
    projects: ['Circula', 'Sonda', 'Pauta', 'Almoxarifado'],
  },
  {
    topic: 'Testes e organização do código',
    projects: ['Expedição', 'Tarifa', 'Cotador', 'Reembolsos'],
  },
  {
    topic: 'Concorrência e segurança',
    projects: ['Radar', 'Escala', 'Arquivo', 'Cofre', 'Balcão', 'Resma'],
  },
  {
    topic: 'Domínio e operação',
    projects: ['Oficina', 'Esteira', 'Avisos', 'Vitrine', 'Virada'],
  },
  {
    topic: 'Eventos e consistência',
    projects: ['Ingressos', 'Razão', 'Encontros'],
  },
  {
    topic: 'APIs e dados especializados',
    projects: ['Conector', 'Galeria', 'Placar', 'Central', 'Acervo', 'Condomínio'],
  },
  {
    topic: 'Evolução e infraestrutura',
    projects: ['Legado', 'Viagem', 'Pátio', 'Travessa', 'Frota'],
  },
  {
    topic: 'Arquitetura e sistemas intensivos em dados',
    projects: ['Doca', 'Rastro'],
  },
] as const

const positions = new Map<string, number>(
  readingStages.flatMap(stage => stage.projects).map((project, index) => [project, index]),
)

// Keep a new book visible at the end during a staggered reader/catalog rollout.
export function readingPosition(book: BookSummary) {
  return positions.get(book.project ?? '') ?? positions.size
}

import type { BookSummary } from '../library/model.ts'

// Use book.json's project once per book. Regenerate docs/ordem-de-leitura.md
// with node scripts/reading-order.mjs whenever the public catalog changes.
export const readingStages = [
  {
    topic: 'Fundamentos de C#, redes e dados',
    projects: ['Circula', 'Sonda', 'Radar', 'Escala'],
  },
  {
    topic: 'Construção, testes e segurança de APIs',
    projects: ['Pauta', 'Almoxarifado', 'Tarifa', 'Expedição', 'Arquivo', 'Cofre'],
  },
  {
    topic: 'Modelagem e organização do código',
    projects: ['Cotador', 'Oficina', 'Reembolsos', 'Balcão'],
  },
  {
    topic: 'Processamento assíncrono, eventos e arquitetura',
    projects: ['Esteira', 'Avisos', 'Doca', 'Ingressos', 'Encontros'],
  },
  {
    topic: 'Contratos de APIs e aplicações com vários clientes',
    projects: ['Conector', 'Galeria', 'Central', 'Condomínio'],
  },
  {
    topic: 'Operação e infraestrutura',
    projects: ['Vitrine', 'Virada', 'Pátio', 'Travessa'],
  },
  {
    topic: 'Sistemas distribuídos, consistência e evolução',
    projects: ['Viagem', 'Placar', 'Acervo', 'Frota', 'Rastro', 'Razão', 'Legado'],
  },
] as const

const positions = new Map<string, number>(
  readingStages.flatMap(stage => stage.projects).map((project, index) => [project, index]),
)

// Keep a new book visible at the end during a staggered reader/catalog rollout.
export function readingPosition(book: BookSummary) {
  return positions.get(book.project ?? '') ?? positions.size
}

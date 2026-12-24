// The scene colors tint the frame, never the reading text. The catalogue stays independent.
const animals = {
  Circula: ['Tucano-toco', '#21c8a0'], Pauta: ['Perereca-de-olhos-vermelhos', '#2864ed'],
  Almoxarifado: ['Esquilo', '#ffaa2b'], 'Expedição': ['Pinguim', '#f52386'],
  Arquivo: ['Onça-pintada', '#ad67e7'], Tarifa: ['Tartaruga-marinha', '#efc51e'],
  Cotador: ['Beija-flor', '#15c6de'], Oficina: ['Pica-pau', '#de4946'],
  Reembolsos: ['Bicho-preguiça', '#4ca646'], Avisos: ['Lobo-guará', '#d384e1'],
  Vitrine: ['Coruja-suindara', '#4b67a7'], Ingressos: ['Borboleta-azul', '#b32058'],
  Balcão: ['Caranguejo', '#fc9947'], Encontros: ['Baleia-jubarte', '#7acafa'],
  Sonda: ['Tamanduá-bandeira', '#7058fc'], Radar: ['Polvo', '#fd4827'],
  Escala: ['Flamingo', '#27b752'], Virada: ['Raposa-do-ártico', '#ed899c'],
  Pátio: ['Abelha', '#8bc313'], Travessa: ['Formiga-cortadeira', '#fc777c'],
  Cofre: ['Tatu-bola', '#8c3a14'],
  Esteira: ['Salmão-vermelho', '#fdf0b5'],
  Conector: ['Camaleão', '#004a45'],
  Condomínio: ['Castor', '#fd6d0e'],
  Viagem: ['Andorinha', '#cab3fd'],
  Central: ['Golfinho', '#a10265'],
  Placar: ['Lebre', '#b8f5dc'],
  Acervo: ['Panda-vermelho', '#8a23de'],
  Galeria: ['Pavão', '#fdc795'],
  Frota: ['Elefante', '#e6174b'],
  Razão: ['Capivara', '#0097cb'],
  Legado: ['Garça-branca', '#018745'],
  Doca: ['Pelicano-branco', '#5669fe'],
  Rastro: ['Lagartixa', '#661651'],
  Resma: ['Zebra-das-planícies', '#a7982e'],
} as const

export type IllustratedProject = keyof typeof animals

function illustrated(project: string): project is IllustratedProject {
  return Object.hasOwn(animals, project)
}

export function fauna(project?: string) {
  if (!project || !illustrated(project)) return { animal: '', color: '#7976f4' }
  const [animal, color] = animals[project]
  return { animal, color, scene: project }
}

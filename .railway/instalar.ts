import { defineRailway } from 'railway/iac'
import { configurar } from './railway.ts'

// Só para o primeiro acesso por SSH, com volume vazio e sem domínio público.
export default defineRailway(() => configurar('/health/live'))

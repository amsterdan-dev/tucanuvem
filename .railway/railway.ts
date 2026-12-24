import { defineRailway, github, project, service, volume } from 'railway/iac'

// A primeira carga é privada. Só associe um domínio após conferir /health/ready.
export function configurar(sonda: '/health/ready' | '/health/live') {
  const acervo = volume('acervo')
  const leitor = service('tucanuvem', {
    source: github('amsterdan-dev/tucanuvem', { branch: 'main' }),
    build: {
      builder: 'DOCKERFILE', dockerfilePath: 'Dockerfile',
      // O planejador do acervo também verifica essas exceções antes de publicar.
      watchPatterns: ['**', '!/docs/**', '!/tests/**', '!/*.md', '!/.agents/skills/*/SKILL.md'],
    },
    volumeMounts: { '/acervo': acervo },
    replicas: 1,
    healthcheck: sonda,
    healthcheckTimeout: 300,
    // O volume pertence a root. O inicializador troca para node antes de abrir HTTP.
    env: { RAILWAY_RUN_UID: '0' },
  })
  return project('tucanuvem', { resources: [leitor, acervo] })
}

export default defineRailway(() => configurar('/health/ready'))

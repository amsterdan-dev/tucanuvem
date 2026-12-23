import { tanstackStart } from '@tanstack/solid-start/plugin/vite'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

export default defineConfig({
  server: {
    host: '127.0.0.1',
    port: 3000,
    // Old project builds in ignored local folders can exhaust Linux's watcher limit.
    watch: { ignored: ['**/.local/**', '**/*.local/**', '**/.impeccable/**', '**/.output/**'] },
    fs: {
      // Keep the default restrictions and deny direct access to library files and private builds.
      deny: [
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml',
        '**/*.md', '**/.git/**', '**/biblioteca/**', '**/tucanuvem-library/**', '**/tucanuvem-arquivo/**', '**/margem-library/**', '**/margem-arquivo/**', '**/books/**/book.json', '**/.output/**',
      ],
    },
  },
  environments: {
    client: {
      build: {
        license: { fileName: 'dependencias.json' },
      },
    },
  },
  plugins: [
    tanstackStart(),
    nitro(),
    solid({ ssr: true }),
    {
      name: 'tucanuvem:creditos',
      apply: 'build',
      applyToEnvironment: env => env.name === 'client',
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          const notice = '/*! Tucanuvem · Créditos e licenças em /licencas.txt */'
          for (const asset of Object.values(bundle)) {
            if (asset.type === 'chunk') asset.code += '\n' + notice
            else if (asset.fileName.endsWith('.css'))
              asset.source = Buffer.concat([Buffer.from(asset.source), Buffer.from('\n' + notice)])
          }
        },
      },
    },
  ],
})

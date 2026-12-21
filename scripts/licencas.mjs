// O Vite identifica os módulos que de fato chegaram ao navegador, inclusive transitivos.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const read = path => readFileSync(path, 'utf8').trim()
const packageInfo = name => JSON.parse(read('node_modules/' + name + '/package.json'))

export function avisos(inventory) {
  const packages = JSON.parse(read(inventory))
  if (!packages.length) throw Error('Inventário do cliente vazio')
  const solid = read('node_modules/solid-js/LICENSE')
  const ofl = read('node_modules/@fontsource-variable/figtree/LICENSE')
  // O ponto de entrada Motion pode desaparecer por completo na otimização.
  if (!packages.some(p => p.name === 'motion')) {
    const { name, version, license } = packageInfo('motion')
    packages.push({ name, version, identifier: license, text: read('node_modules/motion/LICENSE.md') })
  }
  const notices = packages.map(({name, version, identifier, text}) => {
    if (!text && name === '@solidjs/meta' && identifier === 'MIT') {
      // A versão publicada declara autor e MIT no manifesto, sem arquivo LICENSE.
      const meta = packageInfo(name)
      if (version !== meta.version || meta.author !== 'Ryan Carniato' || meta.license !== identifier)
        throw Error('Revisar a atribuição de ' + name)
      text = 'Autor indicado no pacote: Ryan Carniato\nhttps://github.com/solidjs/solid-meta\n\n' +
        solid.slice(solid.indexOf('Permission is hereby granted'))
    }
    // O pacote Fontsource omite a atribuição do arquivo OFL original.
    if (name === '@fontsource-variable/source-serif-4' && text && !text.includes('Source Serif 4 Project Authors'))
      text = 'Copyright 2014 The Source Serif 4 Project Authors (https://github.com/adobe-fonts/source-serif)\n' + text
    if (!text || !identifier) throw Error('Falta o aviso de ' + name + '@' + version)
    return name + ' ' + version + ' · ' + identifier + '\n\n' + text
  })
  // A licença do código KaTeX não cobre as fontes. Créditos nos TTF da distribuição.
  notices.push('KaTeX · fontes · OFL-1.1\n\nCopyright (c) 2009-2010 Design Science, Inc.\n' +
    'Copyright (c) 2014-2018 Khan Academy\n\n' + ofl.slice(ofl.indexOf('This Font Software')))
  return ['Tucanuvem · Créditos e licenças do leitor\n\nCada aviso vale para o componente indicado.',
    ...notices].join('\n\n' + '─'.repeat(48) + '\n\n') + '\n'
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  writeFileSync('public/licencas.txt', avisos('.output/public/dependencias.json'))

import { Dynamic } from 'solid-js/web'
import type { JSX } from 'solid-js'
import type { IllustratedProject } from './fauna'
import { Toucan, Frog, Squirrel, Woodpecker, Sloth, Armadillo, Chameleon, RedPanda } from './paper/forest'
import { Hummingbird, Butterfly, Flamingo, Bee, Ant, Swallow, Hare, Peacock, Elephant, Zebra } from './paper/meadow'
import { Jaguar, Wolf, Owl, Anteater, Fox } from './paper/night'
import { Penguin, Turtle, Crab, Whale, Octopus, Salmon, Beaver, Dolphin, Capybara, Egret } from './paper/water'
import { Pelican, Gecko } from './paper/terminal'
import { RiverShapes } from './paper/river'

// One set of paper cutouts per shelf. The palms, flowers and stars come from Forest.
export function PaperShapes() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{position: 'absolute'}}>
      <defs>
        <RiverShapes/>
        <g id="forest-back">
          <use href="#mata:stem" transform="translate(29 262) rotate(17) scale(.61)" fill="#07756e" color="#07756e"/>
          <use href="#mata:split-leaf" transform="translate(31 270) rotate(36) scale(.56)" fill="#08b891"/>
          <use href="#mata:palm" transform="translate(20 254) rotate(9) scale(.54)" fill="#2453b2"/>
        </g>
        <g id="forest-front">
          <use href="#mata:bloom" transform="translate(47 253) rotate(17) scale(.64)"/>
          <use href="#mata:palm" transform="translate(27 268) rotate(58) scale(.56)" fill="#0c8a97"/>
          <use href="#mata:palm" transform="translate(26 272) rotate(32) scale(.4)" fill="#16cfac"/>
          <use href="#mata:palm" transform="translate(30 273) rotate(87) scale(.34)" fill="#17427c"/>
        </g>
        <g id="sea-back">
          <path fill="#0676b6" d="M13 265C28 220 8 195 47 153C39 202 78 185 40 262Z"/>
          <path fill="#10ccc4" d="M18 272C38 206 62 180 96 181C69 212 98 225 18 272"/>
          <path fill="#06849f" d="M18 272Q65 203 96 181Q58 222 18 272"/>
          <path d="M34 262Q76 213 73 154Q71 143 77 137M68 193Q83 185 84 164M72 174Q58 164 60 149M51 228Q38 204 43 191"
            stroke="#ff5e61" stroke-width="7" stroke-linecap="round" fill="none"/>
        </g>
        <g id="sea-front">
          <path fill="#164995" d="M15 273Q31 214 67 216Q97 218 96 200Q106 244 48 250Q65 241 90 255Q56 254 49 271Z"/>
          <path fill="#16b7ed" d="M14 270Q37 199 78 211Q91 211 97 198Q97 224 72 224Q30 228 14 270"/>
          <path fill="#78ffec" d="M21 254Q41 198 79 207Q91 208 97 198Q94 217 71 213Q45 210 21 254"/>
        </g>
        <g id="paper-starfish">
          <path fill="#ffc945" d="M67 233L74 244L87 243L78 253L81 266L70 260L59 267L60 254L50 246L63 244Z"/>
          <path fill="#ff8250" d="M67 233L69 251L87 243L78 253L81 266L69 251L59 267L60 254L50 246L69 251Z"/>
        </g>
        <g id="night-back">
          <path fill="#564fbe" d="M12 261L33 179L43 192L61 141L90 224L79 257Z"/>
          <path fill="#302077" d="M61 141L58 178L79 257L90 224Z"/>
          <path fill="#bcbcff" d="M48 178L61 141L74 178L64 170L59 181L56 169Z"/>
          <path fill="#ffe7c0" d="M53 164L61 141L59 162Z"/>
          <use href="#mata:cloud" transform="translate(47 191) scale(.2)" fill="#e4bbfc"/>
        </g>
        <g id="paper-pine">
          <path d="M0 0L-15 -4L-4 -21L-12 -18L-3 -38L-9 -35L0 -66L9 -35L3 -38L12 -18L4 -21L15 -4Z"/>
          <path d="M0 0V-66L9 -35L3 -38L12 -18L4 -21L15 -4Z" fill="#100f42" opacity=".4"/>
        </g>
        <g id="night-front">
          <use href="#paper-pine" transform="translate(43 260) scale(1.25)" fill="#203f8a"/>
          <use href="#paper-pine" transform="translate(78 258) scale(1.05)" fill="#138691"/>
          <use href="#paper-pine" transform="translate(61 273) scale(.87)" fill="#172357"/>
          <path fill="#252264" d="M8 267Q50 242 89 262Q51 263 34 276L8 285Z"/>
          <path fill="#74e8fc" d="M9 269Q48 242 89 262Q51 252 9 269Z"/>
        </g>
        <g id="paper-moon">
          <path fill="#282061" d="M77 87A25 25 0 1 0 90 121Q64 119 77 87"/>
          <path fill="#ffb637" d="M70 88A22 22 0 1 0 86 123Q56 119 70 88"/>
          <path fill="#ffe375" d="M70 88A20 20 0 0 0 86 123Q56 119 70 88"/>
          <use href="#mata:star" x="81" y="103" fill="#ff7b39"/>
        </g>
        <g id="paper-eye">
          <circle r="3.5" fill="#140f36"/><circle cx="1.15" cy="-1.15" r="1.23" fill="#fff"/>
        </g>
        <g id="paper-bubbles" stroke="#06abdc" stroke-width="1.6" fill="#a4faff" fill-opacity=".6">
          <circle cx="89" cy="86" r="4"/><circle cx="77" cy="73" r="6"/><circle cx="54" cy="82" r="2"/>
        </g>
        <g id="paper-branch">
          <path fill="#4a2547" d="M18 155Q55 151 96 134Q93 143 76 149L19 164Z"/>
          <path fill="#984f48" d="M18 155Q57 149 96 134Q57 153 18 158Z"/>
          <path fill="#05a987" d="M81 139Q79 123 94 118Q97 131 81 139M83 140Q89 131 98 136Q92 145 83 140"/>
        </g>
        <g id="paper-pond">
          <path fill="#075969" d="M17 185Q90 155 96 198Q104 242 72 267Q57 277 16 265Z"/>
          <path fill="#05afa3" d="M12 180Q54 151 88 175Q105 191 79 207Q47 222 23 201Z"/>
          <path fill="#76d037" d="M79 225C88 209 8 212 22 235Q55 250 78 232L60 227Z"/>
          <path fill="#35a64a" d="M23 235Q53 250 78 232L60 227Z"/>
          <path fill="#7bedd8" d="M35 201Q48 197 70 201Q55 204 35 201M41 253Q60 249 76 253Q51 256 41 253"/>
        </g>
        <g id="paper-leaf">
          <path fill="currentColor" d="M0 0Q-5 -21 23 -23Q29 0 0 0"/>
          <path fill="#8a2d4a" opacity=".32" d="M0 0L23 -23Q29 0 0 0"/>
        </g>
      </defs>
    </svg>
  )
}

// Keep the shelf drawings out of the reader's fauna lookup.
const scenes = {
  Circula: Toucan, Pauta: Frog, Almoxarifado: Squirrel, Expedição: Penguin,
  Arquivo: Jaguar, Tarifa: Turtle, Cotador: Hummingbird, Oficina: Woodpecker,
  Reembolsos: Sloth, Avisos: Wolf, Vitrine: Owl, Ingressos: Butterfly,
  Balcão: Crab, Encontros: Whale, Sonda: Anteater, Radar: Octopus,
  Escala: Flamingo, Virada: Fox, Pátio: Bee, Travessa: Ant, Cofre: Armadillo,
  Esteira: Salmon,
  Conector: Chameleon,
  Condomínio: Beaver,
  Viagem: Swallow,
  Central: Dolphin,
  Placar: Hare,
  Acervo: RedPanda,
  Galeria: Peacock,
  Frota: Elephant,
  Razão: Capybara,
  Legado: Egret,
  Doca: Pelican,
  Rastro: Gecko,
  Resma: Zebra,
} satisfies Record<IllustratedProject, () => JSX.Element>

function Sapling() {
  return <><use class="paper-back" href="#forest-back"/><use class="paper-front" href="#forest-front"/></>
}

// In this viewBox the open cover ends near x=39, the last sheet near x=90.
// Each scene has separate hinges for the paper folds and the animal's joints.
export function PaperScene(props: { project?: IllustratedProject }) {
  return (
    <svg class="paper-scene" viewBox="0 0 100 300" data-scene={props.project}>
      <Dynamic component={props.project ? scenes[props.project] : Sapling}/>
    </svg>
  )
}

import { For, Show } from 'solid-js'
import { Toucan } from './toucan'
import { useForestMotion } from './scene-motion'

// The colon keeps shared SVG IDs distinct from chapter fragments such as #cloud.
function BotanicalShapes() {
  return (
    <defs>
      <g id="mata:palm">
        <path d="M0 0Q-42 -78 1 -148Q45 -103 19 -35L2 -55L15 -24Z"/>
        <path d="M1 -148Q-12 -61 0 0Q-42 -82 1 -148" fill="#100f42" opacity=".27"/>
        <path d="M0 0Q-10 -80 1 -118Q-4 -69 0 0" fill="#a4ffdf" opacity=".35"/>
      </g>
      <g id="mata:split-leaf">
        <path d="M0 0Q-46 -19 -50 -59L-16 -43Q-59 -65 -51 -104L-13 -73Q-65 -126 -3 -175Q34 -155 40 -122L10 -107L44 -113Q65 -70 11 -56L47 -61Q26 -13 0 0"/>
        <path d="M0 0Q-12 -99 -3 -175Q34 -155 40 -122L10 -107L44 -113Q65 -70 11 -56L47 -61Q26 -13 0 0" fill="#090e44" opacity=".26"/>
        <path d="M0 0Q-17 -62 -4 -154" stroke="#87f3e6" fill="none" stroke-width="2" opacity=".26"/>
      </g>
      <g id="mata:bloom">
        <path fill="#fc3665" d="M0 0C-4 -37 -47 -37 -52 -66Q-7 -63 0 -35Q-17 -83 11 -102Q12 -77 10 -46Q17 -77 52 -74Q21 -59 0 0"/>
        <path fill="#ff804d" d="M0 0Q5 -50 40 -43Q12 -22 0 0M0 0Q-16 -39 -35 -40Q-1 -46 0 0M-8 -60Q-18 -87 11 -102Z"/>
        <path fill="#ffd355" d="M-3 -47Q-18 -62 -15 -83Q-2 -76 -3 -47"/>
      </g>
      <g id="mata:stem">
        <path d="M0 0Q-20 -84 11 -154" stroke="currentColor" stroke-width="3" fill="none"/>
        <path d="M-6 -37Q6 -74 47 -73Q25 -40 -6 -37M-7 -47Q-57 -62 -56 -101Q-19 -92 -7 -47M-8 -77Q-8 -119 34 -117Q23 -87 -8 -77M-5 -103Q-39 -121 -32 -154Q-7 -137 -5 -103M8 -147Q1 -167 28 -187Q31 -166 8 -147"/>
      </g>
      <g id="mata:star"><path d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10"/></g>
      <g id="mata:cloud">
        <path d="M0 0Q6 -9 47 -8Q57 -22 83 -20Q110 -51 156 -26Q189 -30 204 -11Q277 -10 282 0Z"/>
        <path d="M35 9Q79 3 108 9ZM195 13Q246 6 267 13Z"/>
      </g>
      <g id="mata:canopy">
        <path d="M0 92L0 46Q0 24 19 23Q28 9 43 17Q77 -14 100 18Q119 7 130 27Q162 15 170 58L170 92Z"/>
        <path d="M69 30Q87 76 80 131L97 131Q78 91 126 48L89 73Z"/>
      </g>
      <g id="mata:tree">
        <path d="M74 35L83 83Q87 118 81 158H98L93 82L132 43L92 71Z"/>
        <path d="M0 41Q2 13 38 21Q42 4 70 9Q100 -13 121 17Q150 11 154 32Q176 36 169 51Q142 61 119 52Q90 73 57 51Q-2 63 0 41Z"/>
      </g>
    </defs>
  )
}

// Fixed coordinates keep the server render and hydration identical.
const stars = Array.from({length: 122}, (_, i) => ({
  x: (i * 263 + i * i * 41) % 1440, y: (i * 151 + i * i * 23) % 384,
  radius: .55 + (i % 5) * .32,
})).filter(({x,y}) => x < 120 || x > 655 || y < 112 || y > 372)

function Sky() {
  return (
    <>
      <g class="stars">
        <For each={stars}>{s => <circle cx={s.x} cy={s.y} r={s.radius} opacity={s.radius / 2.5} fill="#fdf4ff"/>}</For>
        <For each={[[48,145],[489,69],[672,219],[696,98],[899,52],[1141,89],[1283,156],[1183,257],[908,323],[230,76],[72,314],[1347,226],[761,290]]}>{([x,y]) =>
          <use class="glint" href="#mata:star" transform={`translate(${x} ${y}) scale(${.48 + y % 7 * .095})`} fill={x % 2 ? '#ffe478' : '#72fff3'}/>
        }</For>
      </g>
      <g class="moon">
        <circle cx="991" cy="251" r="155" fill="#e2a2fe" opacity=".10"/>
        <circle cx="991" cy="251" r="138" fill="#ffb8b0" opacity=".16"/>
        <circle cx="991" cy="251" r="120" fill="url(#mata:moonlight)"/>
        <linearGradient id="mata:moonlight" x2=".2" y2="1">
          <stop stop-color="#fff8b9"/><stop offset="1" stop-color="#ff9082"/>
        </linearGradient>
      </g>
      <g class="clouds">
        <use href="#mata:cloud" x="579" y="268" fill="#9576fa" opacity=".25"/>
        <use href="#mata:cloud" x="1111" y="195" fill="#b790ff" opacity=".48"/>
        <use href="#mata:cloud" x="730" y="305" fill="#ff9da5" opacity=".83"/>
        <use href="#mata:cloud" transform="translate(605 345) scale(1.3 1.2)" fill="#fa7eb5" opacity=".43"/>
        <use href="#mata:cloud" x="1030" y="338" fill="#ff85a6" opacity=".72"/>
      </g>
      <g class="distant-birds" fill="#262160">
        <path d="M778 258q16 -4 26 5q0 -14 19 -21q-16 13 -16 29q-8 -11 -29 -13"/>
        <path d="M841 265q11 -3 18 5q3 -12 16 -13q-14 7 -15 18q-5 -7 -19 -10M735 282q9 -3 15 3q1 -7 12 -10q-8 6 -11 14q-5 -6 -16 -7"/>
      </g>
    </>
  )
}

function Hills() {
  return (
    <g class="hills">
      <path fill="#7154d5" d="M-60 372Q129 253 305 366T612 369Q714 307 779 336Q900 397 1060 310T1490 296V530H-60Z"/>
      <path fill="#5242b1" d="M-60 317Q77 279 191 327T480 365Q601 321 664 351T905 367Q1147 270 1206 299T1490 207V530H-60Z"/>
      <g fill="#372c8c">
        <use href="#mata:tree" transform="translate(568 318) scale(.68)"/>
        <use href="#mata:tree" transform="translate(816 313) scale(.75)"/>
        <use href="#mata:tree" transform="translate(755 341) scale(.53)"/>
        <use href="#mata:tree" transform="translate(1190 251) scale(.99)"/>
        <use href="#mata:tree" transform="translate(1270 236) scale(.6)"/>
        <path d="M-60 343Q60 331 183 390T501 394Q565 348 655 373Q800 425 963 354T1192 345L1460 243V530H-60Z"/>
      </g>
      <g fill="#242269">
        <For each={Array.from({length: 14}, (_,i) => i)}>{i =>
          <use href="#mata:canopy" transform={`translate(${i*117-74} ${379+Math.sin(i*3.7)*23-(i>9?(i-9)*22:0)}) scale(1.19 1.1)`}/>
        }</For>
        <use href="#mata:tree" transform="translate(687 347) scale(.78)"/>
        <use href="#mata:tree" transform="translate(620 312) scale(.65)"/>
        <use href="#mata:tree" transform="translate(44 297) scale(.64)"/>
      </g>
      <path fill="#16174d" d="M-50 331Q135 344 251 423T536 428Q604 389 723 406Q822 431 926 393Q1167 349 1266 384L1490 227V520H-50Z"/>
    </g>
  )
}

type Plant = [string, number, number, number, number, string?]
const left: Plant[] = [
  ['stem',0,350,6,1.2,'#155b87'],['palm',-45,365,52,1.16,'#09887f'],
  ['split-leaf',44,475,0,1.1,'#1360a0'],['stem',105,478,25,.73,'#2c5bbe'],
  ['palm',60,505,35,1.1,'#0cbb99'],['palm',96,502,57,1,'#168896'],
  ['bloom',90,468,14,.93],['palm',55,495,-18,1.01,'#0d395b'],
  ['stem',175,517,52,.92,'#185388'],['split-leaf',78,529,37,.84,'#143975'],
  ['palm',30,499,45,.72,'#0c7979'],['palm',78,502,72,.82,'#159d9a'],
]
const right: Plant[] = [
  ['stem',1331,325,8,1.4,'#27245e'],['palm',1411,330,-23,1.28,'#21246d'],
  ['split-leaf',1454,370,-44,1.4,'#076f78'],['palm',1320,399,-30,1.15,'#00a28e'],
  ['palm',1371,361,-3,1.24,'#118584'],['palm',1417,378,18,1.26,'#0e455d'],
  ['stem',1265,464,-2,.91,'#066478'],['bloom',1332,397,-16,1.34],
  ['split-leaf',1426,495,-25,1.14,'#1365ab'],['palm',1440,463,-55,1.2,'#143975'],
  ['split-leaf',1366,510,-54,1.32,'#18aa99'],['palm',1374,514,-12,.95,'#007080'],
  ['palm',1284,508,-65,1.05,'#006d76'],['bloom',1218,495,-25,.86],
  ['palm',1309,520,-68,1.24,'#184780'],['stem',1443,526,-43,1.03,'#099998'],
]
const middle: Plant[] = [
  ['palm',735,508,-62,.75,'#165159'],['stem',758,517,-12,.74,'#098588'],
  ['palm',771,525,8,.73,'#075e75'],['palm',854,500,-38,.91,'#146aaa'],
  ['palm',851,511,23,.93,'#0ca398'],['bloom',854,499,7,.93],
  ['palm',859,510,-58,.74,'#0ebca0'],['split-leaf',987,542,-35,.7,'#0f5f76'],
]
function Plants(props: { plants: Plant[] }) {
  return <For each={props.plants}>{([shape,x,y,angle,size,color]) =>
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <use href={'#mata:' + shape} color={color} fill={color} class="frond" />
    </g>
  }</For>
}

export function Forest(props: { reader?: boolean }) {
  let scene!: SVGSVGElement
  useForestMotion(() => scene, !!props.reader)
  return (
    <div class="landscape" aria-hidden="true">
      <svg ref={scene} viewBox="0 0 1440 480" preserveAspectRatio="none" fill="none" class="canopy">
        <BotanicalShapes />
        <Sky />
        <Hills />
        <Show when={!props.reader}><Toucan /></Show>
        <g class="understory">
          <Plants plants={left} />
          <Plants plants={middle} />
          <Plants plants={right} />
        </g>
        <g class="foreground">
          <For each={[[0,474,25],[153,511,69],[610,512,-47],[667,520,10],[965,523,-29],[1277,520,-44],[1400,511,-12],[1442,515,8]]}>{([x,y,a]) =>
            <use href="#mata:palm" transform={`translate(${x} ${y}) rotate(${a}) scale(.79)`}/>
          }</For>
        </g>
        <path class="treeline" d="M0 413Q91 459 161 449Q245 430 337 451Q460 473 563 455Q648 431 752 461Q814 487 913 457Q986 431 1084 447Q1172 480 1254 463Q1350 464 1440 395V505H0Z"/>
        <g fill="#fdeb66">
          <For each={[[195,415],[54,279],[644,351],[586,411],[774,371],[897,403],[1227,315],[1283,331],[1374,227],[718,443],[1344,422],[94,392]]}>{([x,y]) =>
            <g class="firefly"><circle cx={x} cy={y} r="7" opacity=".15"/><circle cx={x} cy={y} r="2.7"/></g>
          }</For>
        </g>
      </svg>
    </div>
  )
}

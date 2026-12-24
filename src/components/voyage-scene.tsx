import type { JSX } from 'solid-js'

// These cutouts use the shared botanical symbols of the shelf and reader.
const loop = (n: number, draw: (index: number) => JSX.Element) => Array.from({ length: n }, (_, i) => draw(i))
function grove(x: number, y: number, s: number, t = 0) {
  const greens = [
    ['#122059', '#1a4faa', '#08b9ab', '#113271', '#057c85', '#18ca9c', '#152058'],
    ['#382672', '#2b2190', '#6464ed', '#271568', '#3276be', '#1ac9bd', '#181547'],
    ['#172e69', '#086882', '#3ce6b4', '#134270', '#189c96', '#50edb0', '#191952'],
  ][t]
  const p = (name: string, X: number, rot: number, r: number, c: number, Y = 0) => (
    <use
      href={`#mata:${name}`}
      transform={`translate(${X} ${Y}) rotate(${rot}) scale(${r})`}
      fill={greens[c]}
      color={greens[c]}
    />
  )
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${Math.abs(s)})`}>
      {p('stem', 30, -35, 1.25, 0)}
      {p('split-leaf', 5, -12, 1.02, 1)}
      {p('palm', 6, 33, 1.06, 2)}
      {p('stem', 35, 35, 0.82, 4)}
      {p('palm', 72, -25, 0.86, 3)}
      {p('split-leaf', 50, 67, 0.8, 4)}
      {p('palm', 50, 32, 0.82, 5)}
      {p('palm', 35, -54, 0.75, 4)}
      {p('bloom', 92, 22, 0.69, 1, -3)}
      {p('split-leaf', 25, 57, 0.63, 3)}
      {p('palm', 0, 39, 0.86, 6)}
      {p('palm', 85, 61, 0.67, 6)}
      {p('palm', 82, 92, 0.56, 1)}
      {p('palm', 149, 61, 0.4, 4)}
    </g>
  )
}
const starry = (w: number, h: number, n: number) => (
  <g fill="#fff4c4">
    {loop(n, (i) => {
      const x = (i * 397 + i * i * 11 + 193) % w,
        y = (i * 131 + i * i * 7 + 43) % h
      if (w > 400 && y < 95 && (x < 260 || x > 1050)) return ''
      return i % 8 === 0 ? (
        <use
          class="voyage-flash"
          style={`animation-delay:-${(i % 5) * 0.38}s`}
          href="#mata:star"
          transform={`translate(${x} ${y}) scale(${0.28 + (i % 7) * 0.095})`}
        />
      ) : (
        <circle cx={x} cy={y} r={0.55 + 0.42 * (i % 4)} opacity={0.36 + (i % 5) * 0.14} />
      )
    })}
  </g>
)
const wing = (x: number, y: number, s: number) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0Q13 -5 22 5 Q27 -7 45 -7 Q29 -3 24 12 L21 12Q15 3 0 0Z" />
)
export function Coast() {
  return (
    <svg class="coast" aria-hidden="true" viewBox="0 0 1440 840" preserveAspectRatio="none">
      <defs>
        <linearGradient id="mata:voyage-sky" x2="0" y2="1">
          <stop stop-color="var(--s1)" />
          <stop offset=".47" stop-color="var(--s2)" />
          <stop offset=".83" stop-color="var(--s3)" />
          <stop offset="1" stop-color="#ffae73" />
        </linearGradient>
        <radialGradient id="mata:voyage-haze" cx=".5" cy="1" r=".65">
          <stop stop-color="#ffdd6b" stop-opacity=".8" />
          <stop offset=".6" stop-color="#ff4145" stop-opacity=".26" />
          <stop offset="1" stop-color="#ff84c9" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="mata:voyage-ocean" x2=".08" y2="1">
          <stop stop-color="var(--w1)" />
          <stop offset=".55" stop-color="var(--w2)" />
          <stop offset="1" stop-color="var(--w3)" />
        </linearGradient>
        <linearGradient id="mata:voyage-fog" x2="0" y2="1">
          <stop stop-color="#fff1bb" />
          <stop offset="1" stop-color="#ffa299" />
        </linearGradient>
      </defs>
      <path fill="url(#mata:voyage-sky)" d="M0 0h1440v487H0z" />
      <path fill="url(#mata:voyage-haze)" d="M0 0h1440v486H0z" />
      {starry(1435, 390, 188)}
      <g class="lagoon-sun" fill="#ffecaf">
        <circle cx="720" cy="408" r="206" opacity=".08" />
        <circle cx="720" cy="408" r="171" opacity=".15" />
        <circle cx="720" cy="408" r="131" />
      </g>
      <g fill="url(#mata:voyage-fog)" opacity=".37" class="breeze">
        <use href="#mata:cloud" transform="translate(87 219) scale(.98)" />
        <use href="#mata:cloud" transform="translate(0 241) scale(.68)" />
        <use href="#mata:cloud" transform="translate(401 275) scale(.82)" />
        <use href="#mata:cloud" transform="translate(850 255) scale(.68)" />
        <use href="#mata:cloud" transform="translate(1090 198) scale(1.22)" />
      </g>
      <g fill="var(--b1)">
        {wing(334, 162, 0.94)}
        {wing(383, 132, 0.66)}
        {wing(406, 158, 0.43)}
        {wing(1116, 250, 0.69)}
        {wing(1040, 268, 0.43)}
        {wing(1084, 231, 0.46)}
      </g>
      <path
        d="M0 317Q107 285 223 338T434 394Q484 365 573 408L699 460L835 408Q937 344 1060 354Q1108 369 1252 307L1440 267V511H0Z"
        fill="var(--b2)"
      />
      <path
        d="M0 268Q112 293 157 331T282 382Q370 393 446 435T691 479Q834 406 962 403T1184 378Q1381 258 1440 295V519H0Z"
        fill="var(--b3)"
      />
      <g fill="var(--b4)">
        <use href="#mata:tree" transform="translate(71 256) scale(.58)" />
        <use href="#mata:tree" transform="translate(158 346) scale(.29)" />
        <use href="#mata:tree" transform="translate(1261 313) scale(.47)" />
        <use href="#mata:tree" transform="translate(1350 218) scale(.83)" />
        <path d="M0 277Q86 315 149 378Q177 400 304 420T531 487H0ZM1440 274L1340 324Q1263 392 1143 409L893 492H1440Z" />
      </g>
      <path d="M0 478h1440v362H0z" fill="url(#mata:voyage-ocean)" />
      <g fill="#ffac86" opacity=".7">
        {loop(18, (i) => (
          <ellipse
            cx={720 + Math.sin(i * 3.8) * 55}
            cy={482 + i * i * 0.46}
            rx={96 - i * 4}
            ry={1.2 + i * 0.14}
            opacity={1 - i * 0.053}
          />
        ))}
      </g>
      <g fill="#9ad6ff">
        {loop(180, (i) => (
          <ellipse
            cx={(i * 19 + i * i * 7) % 1440}
            cy={((i * 467 + i * i * 3) % 332) + 485}
            rx={2 + (i % 15)}
            ry={0.5 + 0.24 * (i % 4)}
            opacity={0.08 + 0.06 * (i % 5)}
          />
        ))}
      </g>
      <path
        fill="var(--b1)"
        d="M0 302Q57 327 101 426L185 472L330 496L0 503ZM1440 284Q1387 371 1370 412T1227 472L1102 493L1440 506Z"
      />
      <g fill="#141944">
        <path d="M0 465Q95 515 206 524L145 532L0 540ZM1440 417Q1397 503 1285 520L1339 527L1211 537L1440 542Z" />
      </g>
      <path
        d="M173 435C271 379 319 380 441 431S609 506 720 455S938 389 1013 439S1165 507 1272 433"
        fill="none"
        stroke="#fff3bf"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-dasharray="3 11"
        class="voyage-trail"
      />
      <g class="far-shore">
        <path d="M0 575Q102 782 455 842H0ZM1440 598Q1321 800 1008 844H1440Z" fill="#142050" />
        {grove(-23, 812, 1.9, 1)}
        {grove(151, 849, 1.07, 2)}
        {grove(231, 862, 0.71, 1)}
        {grove(1459, 833, -1.88, 0)}
        {grove(1304, 870, -1.29, 1)}
        {grove(1163, 855, -0.68, 2)}
        {grove(-18, 915, 1.32, 2)}
        {grove(1434, 909, -1.4, 1)}
        <g fill="#0d1339">
          <path d="M-5 747Q78 816 177 812T449 861H0ZM1440 742Q1365 811 1256 818T976 855H1440Z" />
        </g>
        <g class="shore-mobile">
          {grove(298, 867, 1.1, 0)}
          {grove(1145, 861, -1.1, 2)}
        </g>
      </g>
      <g fill="#ffed9e">
        {loop(32, (i) => (
          <circle
            class="voyage-flash"
            style={`animation-delay:-${(i % 9) * 0.37}s`}
            cx={i % 2 ? 1440 - ((i * 77) % 341) : (i * 59) % 330}
            cy={((i * 151) % 202) + 557}
            r={1.3 + (i % 3)}
          />
        ))}
      </g>
    </svg>
  )
}
export const Island = (props: { variant: number }) => (
  <svg class="islet" aria-hidden="true" viewBox="0 0 340 136">
    <ellipse cx="170" cy="111" rx="147" ry="15" fill="#0fe3dc" opacity=".54" />
    <path fill="#0d264e" d="M19 101Q58 63 113 71L207 55L286 71L317 108Q273 123 170 112Q47 126 19 101" />
    <path fill="#207e87" d="M25 97Q40 77 116 65L212 66L293 85Q199 98 94 88Z" />
    <path fill="#14315a" d="M58 84L88 72L118 85L96 99Z" />
    {grove(79, 104, -0.49, (props.variant + 2) % 3)}
    {grove(241, 102, 0.48, props.variant % 3)}
    <path d="M8 109Q50 90 103 101L135 104Q201 94 227 100Q293 94 333 110L279 113L197 113L86 111Z" fill="#0e193c" />
    <path d="M70 127Q123 124 152 128M174 123Q249 119 288 123M142 132Q212 127 253 132" fill="#8efde4" opacity=".62" />
  </svg>
)

export function Bank() {
  return (
    <>
      <svg class="shore" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 400">
        <path d="M-5 70C240 115 524 23 685 20S1170 120 1445 24V405H-5Z" fill="var(--rim1)" />
        <path d="M-5 38C240 168 523 19 735 24S1152 135 1445 36V410H-5Z" fill="var(--rim2)" />
        <path d="M-5 63C245 157 506 20 720 35S1157 135 1445 54V410H-5Z" fill="var(--pg)" />
      </svg>
      <svg class="scrub" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 318">
        <path d="M0 30C80 178 161 234 419 338H0ZM1440 56C1366 194 1216 288 1012 338H1440Z" fill="var(--edgeBank)" />
        <path d="M0 72Q151 244 401 324H0ZM1440 101Q1300 277 1055 320H1440Z" fill="var(--rim1)" />
        {grove(-13, 295, 1.53, 1)}
        {grove(71, 325, 1.16, 0)}
        {grove(194, 346, 0.87, 2)}
        {grove(1422, 306, -1.46, 2)}
        {grove(1354, 334, -1.11, 1)}
        {grove(1212, 329, -0.58, 0)}
        {grove(-27, 374, 1.25, 2)}
        {grove(1489, 366, -1.45, 0)}
        <g fill="#10143b">
          <path d="M-20 252Q73 311 172 298T394 335H-20ZM1440 243Q1365 298 1273 295T1025 341H1440Z" />
        </g>
        <g fill="#ffcf60">
          {loop(24, (i) => (
            <circle
              class="voyage-flash"
              style={`animation-delay:-${(i % 9) * 0.37}s`}
              cx={i % 2 ? 1440 - ((i * 77) % 322) : (i * 59) % 330}
              cy={((i * 151) % 150) + 109}
              r={1.4 + (i % 3)}
            />
          ))}
          <use href="#mata:star" transform="translate(115 96) scale(.74)" />
          <use href="#mata:star" transform="translate(1298 137) scale(.79)" />
        </g>
      </svg>
    </>
  )
}
export function Lighthouse() {
  return (
    <svg class="beacon" viewBox="0 0 1440 840" aria-hidden="true" preserveAspectRatio="xMinYMid slice">
      <defs>
        <radialGradient id="mata:voyage-flare">
          <stop stop-color="#fffad4" offset=".12" />
          <stop stop-color="#fff47a" offset=".25" stop-opacity=".8" />
          <stop stop-color="#ff924e" offset=".65" stop-opacity=".29" />
          <stop offset="1" stop-color="#ff547a" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="mata:voyage-beam">
          <stop stop-color="#fffddb" stop-opacity=".98" />
          <stop offset=".52" stop-color="#ffe792" stop-opacity=".78" />
          <stop offset="1" stop-color="#ffc38b" stop-opacity=".05" />
        </linearGradient>
        <linearGradient id="mata:voyage-rock" x2=".22" y2="1">
          <stop stop-color="#50398b" />
          <stop offset="1" stop-color="#151340" />
        </linearGradient>
        <linearGradient id="mata:voyage-cliff" x2=".6" y2="1">
          <stop stop-color="#e64f6f" />
          <stop offset="1" stop-color="#532f85" />
        </linearGradient>
        <linearGradient id="mata:voyage-top" x2="0" y2="1">
          <stop stop-color="#ffb047" />
          <stop offset="1" stop-color="#ec2448" />
        </linearGradient>
        <linearGradient id="mata:voyage-tide" x2="0" y2="1">
          <stop stop-color="#75fff1" />
          <stop offset="1" stop-color="#12a7c0" />
        </linearGradient>
      </defs>
      <g class="beams">
        <path d="M331 247L676 166L681 348L331 257Z" fill="url(#mata:voyage-beam)" />
        <path d="M330 248L664 209L670 306L330 257Z" fill="url(#mata:voyage-beam)" opacity=".68" />
        <path d="M346 248L611 241L401 257Z" fill="#fff9ce" opacity=".85" />
      </g>
      <circle cx="336" cy="251" r="189" fill="#ff8d54" opacity=".08" />
      <circle cx="336" cy="251" r="147" fill="#ff935a" opacity=".1" />
      <circle cx="336" cy="251" r="122" fill="#ffbb65" opacity=".16" />
      <circle cx="336" cy="251" r="94" fill="#ffcb5f" opacity=".2" />
      <g fill="#fff2c1">
        <use href="#mata:star" transform="translate(172 167) scale(.85)" />
        <use href="#mata:star" transform="translate(424 114) scale(.73)" />
        <use href="#mata:star" transform="translate(149 228) scale(.45)" />
        <path d="M61 284L187 230L80 283Z" opacity=".4" />
        <circle cx="60" cy="284" r="3" />
      </g>
      <g fill="#322569">
        {wing(106, 304, 0.83)}
        {wing(171, 283, 0.57)}
        {wing(143, 268, 0.44)}
        {wing(491, 354, 0.67)}
        {wing(531, 381, 0.41)}
      </g>
      <g fill="#ffbd78" opacity=".64">
        {loop(17, (i) => (
          <ellipse
            cx={475 + i * 5.6 + Math.sin(i * 5.8) * 21}
            cy={484 + i * i * 0.9}
            rx={34 + i * 0.8}
            ry={1 + i * 0.09}
            opacity={1 - i * 0.047}
          />
        ))}
      </g>
      <path d="M22 640Q176 616 304 627T629 641L563 646L604 654L461 661L444 655L334 662L182 663Z" fill="#29225e" />
      <path d="M45 639Q231 641 407 636L577 641L428 646L467 649L315 656L357 649L253 651L139 644Z" fill="url(#mata:voyage-tide)" />
      <path
        d="M77 595L157 552L264 493L353 471L413 480L454 508L511 523L554 601L583 628L384 643L195 637L65 643Z"
        fill="url(#mata:voyage-rock)"
      />
      <path
        d="M303 540L403 493L435 526L474 521L514 538L528 585L581 629L505 628L452 607L430 568L419 564L404 627L367 620L391 539Z"
        fill="url(#mata:voyage-cliff)"
      />
      <path d="M115 621L168 539L307 510L268 563L326 534L302 607L360 570L319 632L171 643Z" fill="#26225b" />
      <path fill="#110f3b" d="M344 644L384 606L409 595L441 604L454 627L489 619L506 627L521 644Z" />
      <path fill="#94518a" d="M371 620L386 603L409 595L444 604L456 628L427 614L404 605Z" />
      <path fill="#ffa071" d="M477 620L493 615L511 629L493 623Z" />
      <path fill="#df796d" d="M427 493L514 522L545 563L526 561L501 530L454 520Z" />
      <path d="M126 560L262 478L398 459L448 485L482 506L530 519L475 532L406 520L296 549Z" fill="#108687" />
      <path d="M159 541Q305 431 416 468L448 490L513 518L466 515L416 509L299 519Z" fill="#30c898" />
      <g fill="#054860">
        <use href="#mata:tree" transform="translate(158 380) scale(.77)" />
        <use href="#mata:tree" transform="translate(125 418) scale(.49)" />
      </g>
      <g transform="translate(0 -9)">
        <path d="M293 295L376 295L402 495Q348 517 267 504Z" fill="#fff1be" />
        <path
          d="M286 351Q334 368 382 351L389 404Q337 421 280 405Z M274 448Q340 467 394 445L401 493Q344 513 267 503Z"
          fill="#ff4141"
        />
        <path d="M293 296L343 315L310 508L267 504Z" fill="#4d277a" opacity=".42" />
        <path d="M293 296L308 296L285 505L267 504Z" fill="#3d206f" opacity=".38" />
        <path d="M364 304L376 302L401 493L392 497Z" fill="#ffc230" opacity=".39" />
        <path d="M291 317L279 298L385 298L377 314Q334 331 291 317Z" fill="#ee7554" />
        <path fill="#171443" d="M283 297H389L380 311Q338 324 290 310ZM270 287H401V296Q344 311 270 296Z" />
        <path d="M270 287Q342 298 401 287V294Q352 304 270 294Z" fill="#384094" />
        <path d="M298 233H375V287H298Z" fill="#242360" />
        <path fill="#ffab22" d="M305 236H326V282H305ZM349 236H368V282H349Z" />
        <path d="M327 236H348V282H327Z" fill="#ffe965" />
        <circle cx="337" cy="260" r="79" fill="url(#mata:voyage-flare)" />
        <circle class="lantern" cx="337" cy="260" r="14" fill="#fffde0" />
        <path d="M288 227Q335 160 384 227Z" fill="url(#mata:voyage-top)" />
        <path d="M288 227Q301 200 337 193Q314 199 309 227Z" fill="#b92857" />
        <path d="M335 194Q369 200 383 227H364Q357 205 335 194Z" fill="#ffcc69" />
        <path d="M336 194V161" stroke="#161343" stroke-width="5" />
        <circle cx="336" cy="164" r="6.2" fill="#ffcc57" />
        <path d="M336 174Q356 160 382 174Q365 175 359 186L337 187Z" fill="#ff455b" />
        <path d="M283 225Q336 233 389 225L385 236Q328 242 287 236Z" fill="#221848" />
        <path
          d="M273 289V267Q339 280 398 267V288M286 269V291M308 273V294M333 274V294M357 273V294M384 270V291"
          stroke="#191842"
          fill="none"
          stroke-width="3.6"
        />
        <path d="M342 351V338Q350 326 357 338V350Z M346 442V425Q355 417 362 425V442Z" fill="#242057" />
        <path d="M350 499V475Q365 458 376 475V498Z" fill="#171743" />
        <path d="M366 472L373 476V498L366 499Z" fill="#ffbf4b" />
        <path d="M194 455L244 423L275 451V508H194Z" fill="#ffb764" />
        <path d="M178 453L250 416L254 451L182 458Z" fill="#ce3143" />
        <path d="M245 417L281 451L276 456L242 428L221 455L192 455Z" fill="#ff642c" />
        <path d="M220 456L243 429L274 455V504H220Z" fill="#ffedac" />
        <path d="M235 485V463H252V485Z" fill="#302461" />
        <path d="M239 466H249V479H239Z" fill="#ffaa3f" />
      </g>
      <path d="M181 492Q201 463 224 483Q243 463 257 490Q291 464 327 494L404 500L344 506L268 506L146 559Z" fill="#103456" />
      {grove(226, 543, -0.65, 0)}
      {grove(418, 515, 0.54, 2)}
      {grove(276, 537, 0.46, 1)}
      <path d="M238 537L266 502L337 497L389 501L429 496L466 511L391 507L324 548Z" fill="#166673" />
      <path d="M295 530L337 514L418 505L397 519L360 534Z" fill="#16b699" />
      <path d="M-20 669L157 533L207 564L292 578L314 620L368 624L392 647Z" fill="#131541" />
      <path
        d="M491 637Q536 645 588 636L574 641L606 642L571 647L510 644ZM430 654L527 654L462 659ZM299 669L417 663L363 671Z"
        fill="#48e3da"
      />
      {grove(31, 629, 1.14, 0)}
      {grove(129, 646, 0.78, 1)}
      {grove(232, 655, 0.55, 2)}
      <path d="M0 612Q182 653 358 645L0 759Z" fill="#10143b" />
      {grove(7, 811, 1.51, 2)}
      {grove(157, 828, 1.15, 1)}
      {grove(256, 865, 1.02, 0)}
      <path d="M0 753L87 769Q170 847 428 844H0Z" fill="#101337" />
    </svg>
  )
}

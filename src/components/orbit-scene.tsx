import { For } from 'solid-js'

// Reuse the cutouts defined by Forest, both on the horizon and inside the orbit.
function Grove(props: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${props.x} ${props.y}) scale(${props.size} ${Math.abs(props.size)})`}>
      <use href="#mata:stem" transform="translate(22 0) rotate(-31) scale(.95)" color="#181645" fill="#181645"/>
      <use href="#mata:palm" transform="translate(6 0) rotate(19) scale(.92)" fill="#154782"/>
      <use href="#mata:split-leaf" transform="translate(5 0) rotate(48) scale(.91)" fill="#16477e"/>
      <use href="#mata:stem" transform="translate(56 0) rotate(12) scale(.58)" color="#1c9b9b" fill="#1c9b9b"/>
      <use href="#mata:palm" transform="translate(33 0) rotate(-12) scale(.68)" fill="#0ec5b1"/>
      <use href="#mata:split-leaf" transform="translate(25 0) rotate(84) scale(.67)" fill="#0f2e67"/>
      <use href="#mata:palm" transform="translate(52 0) rotate(46) scale(.61)" fill="#0d7084"/>
      <use href="#mata:bloom" transform="translate(88 0) rotate(16) scale(.54)"/>
      <use href="#mata:palm" transform="translate(62 0) rotate(73) scale(.59)" fill="#122356"/>
      <use href="#mata:palm" transform="translate(115 0) rotate(72) scale(.51)" fill="#14978c"/>
      <use href="#mata:split-leaf" transform="translate(9 0) rotate(66) scale(.65)" fill="#141a47"/>
    </g>
  )
}

const stars = Array.from({length: 103}, (_,i) => ({
  i, x: (i*407+227)%1267+42, y: i*97%574+95,
})).filter(({x}) => x <= 350 || x >= 1016)

export function OrbitForest() {
  return (
    <>
      <svg class="orbit-stars" aria-hidden="true" viewBox="0 0 1366 768" preserveAspectRatio="none" fill="currentColor">
        <For each={stars}>{({i,x,y}) => i%6 === 0
          ? <use href="#mata:star" transform={`translate(${x} ${y}) scale(${.4+i%5*.1})`}/>
          : <circle cx={x} cy={y} r={i%3*.59+.82} opacity={.35+(i%4)*.08}/>}
        </For>
      </svg>
      <svg class="orbit-grove" aria-hidden="true" viewBox="0 0 1366 246" preserveAspectRatio="none">
        <path d="M0 30Q103 226 386 256H0Z M1366 0Q1240 230 975 256H1366Z" fill="#15316b" opacity=".64"/>
        <Grove x={-2} y={244} size={1.66}/><Grove x={52} y={270} size={1.1}/><Grove x={198} y={258} size={.78}/>
        <Grove x={1371} y={245} size={-1.89}/><Grove x={1245} y={251} size={-1.02}/><Grove x={1108} y={261} size={-.64}/>
      </svg>
    </>
  )
}

export function OrbitSky() {
  return (
    <svg viewBox="320 0 360 320" preserveAspectRatio="none">
      <g fill="#ffe892">
        <use href="#mata:star" x="400" y="47"/><use href="#mata:star" transform="translate(598 72) scale(.67)"/>
        <path d="M457 63h2v2h-2zM549 90h2v2h-2zM627 98h2v2h-2zM477 31h2v2h-2zM409 87h2v2h-2z"/>
      </g>
      <g fill="#fff5df" opacity=".43">
        <use href="#mata:cloud" transform="translate(320 90) scale(.29)"/>
        <use href="#mata:cloud" transform="translate(515 50) scale(.26)"/>
      </g>
      <g transform="translate(0 102)">
        <path fill="#7175d6" d="M310 129Q421 82 494 126Q569 145 639 106L690 92V220H310Z"/>
        <path fill="#404a9c" d="M310 161Q383 120 440 137Q534 166 601 132Q653 94 715 133V220H310Z"/>
        <path fill="#23306f" d="M310 167L383 146Q451 138 514 178Q534 146 612 135L700 147V230H310Z"/>
        <path fill="#091b46" d="M310 191Q438 223 521 169Q645 127 753 160V230H310Z"/>
        <g fill="#101942">
          <use href="#mata:tree" transform="translate(561 102) scale(.37)"/>
          <use href="#mata:tree" transform="translate(377 114) scale(.29)"/>
        </g>
        <Grove x={337} y={204} size={.9}/><Grove x={663} y={209} size={-.88}/>
      </g>
    </svg>
  )
}

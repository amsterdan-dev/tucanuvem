// Keep the cutouts on the shelf. Each row moves its own copies and supplies its palette.
export function RiverShapes() {
  return (
    <>
      <g id="river-sun" fill="#fff6ce">
        <circle cx="652" cy="76" r="70" opacity=".09"/>
        <circle cx="652" cy="76" r="54" opacity=".14"/>
        <circle cx="652" cy="76" r="40" opacity=".23"/>
        <circle cx="652" cy="76" r="31" fill="url(#mata:moonlight)"/>
      </g>
      <g id="river-stars" fill="#fff6ce">
        <use href="#mata:star" transform="translate(727 26) scale(.55)"/>
        <use href="#mata:star" transform="translate(467 51) scale(.65)"/>
        <use href="#mata:star" transform="translate(606 20) scale(.37)"/>
        <path d="M520 21h3v3h-3zM574 44h2v2h-2zM558 34h2v2h-2zM679 16h2v2h-2zM774 35h3v3h-3zM812 17h2v2h-2z"/>
      </g>
      <g id="river-clouds" fill="#fff1df">
        <use href="#mata:cloud" transform="translate(327 41) scale(.39 .41)" opacity=".42"/>
        <use href="#mata:cloud" transform="translate(525 73) scale(.41 .39)" opacity=".67"/>
        <use href="#mata:cloud" transform="translate(680 55) scale(.3)" opacity=".58"/>
        <use href="#mata:cloud" transform="translate(747 42) scale(.46 .4)" opacity=".35"/>
      </g>
      <path id="river-bird" d="M599 48q10 0 14 6q1-10 15-13q-12 7-14 19q-6-8-15-12"/>
      <path id="river-bird-high" d="M620 36q6-1 10 2q2-6 10-8q-8 6-8 14q-6-6-12-8"/>
      <path id="river-bird-low" d="M641 47q5 0 7 3q1-5 8-7q-6 4-7 10q-3-4-8-6"/>
      <g id="river-bend">
        <path fill="var(--ridge-far)" d="M-364 58Q-212 81 0 62Q207 93 286 69T451 77Q488 84 526 77T608 81Q651 100 691 79Q752 45 811 69L936 34V132H-364Z"/>
        <g fill="var(--ridge-mid)">
          <path d="M-364 74Q-144 19 0 38Q203 76 279 63T415 75Q445 91 488 83T587 92Q644 109 699 91Q817 48 936 64V120H-364Z"/>
          <use href="#mata:tree" transform="translate(532 68) scale(.15)"/>
          <use href="#mata:tree" transform="translate(554 77) scale(.12)"/>
          <use href="#mata:tree" transform="translate(720 70) scale(.16)"/>
          <use href="#mata:tree" transform="translate(751 59) scale(.24)"/>
        </g>
        <path fill="var(--sky-tint)" d="M-364 103H936V160H-364Z"/>
        <path fill="var(--sky-glow)" d="M539 103H756L668 107L722 109L652 112L686 115L664 118H539L623 110Z"/>
      </g>
      <g id="river-light">
        <path fill="#fff4c6" d="M621 103H685L662 106H622L647 105ZM629 110L655 108L681 110ZM638 113H665L642 115ZM623 117H653L647 119ZM650 121H681L657 123ZM629 127H647L637 129Z"/>
        <path fill="#fff1d7" opacity=".54" d="M582 112h32l-24 2ZM548 126h61l-20 2ZM601 136h30l-21 2ZM674 133h68l-54 2ZM620 151h52l-39 2ZM699 117h28l-22 2ZM648 139h16l-12 2Z"/>
      </g>
      <g id="river-banks">
        <g fill="var(--ridge-near)">
          <use href="#mata:tree" transform="translate(385 25) scale(.55)"/>
          <use href="#mata:tree" transform="translate(459 53) scale(.35)"/>
          <use href="#mata:tree" transform="translate(500 77) scale(.2)"/>
          <path d="M-364 70Q-244 37 0 87Q217 32 309 62T436 80Q458 74 479 89Q521 86 547 101L612 105Q622 110 557 111L503 118H-364Z"/>
          <path d="M936 54Q863 45 799 76Q756 73 722 95L692 102Q713 110 798 107L751 118Q694 125 689 140L651 160H936Z"/>
          <use href="#mata:tree" transform="translate(779 21) scale(.48)"/>
          <use href="#mata:tree" transform="translate(747 58) scale(.26)"/>
          <use href="#mata:canopy" transform="translate(840 27) scale(.48)"/>
        </g>
        <path fill="var(--ridge-near)" d="M-364 110Q-134 82 0 120Q216 105 332 116T481 118Q515 108 548 131Q569 130 601 151L655 160H-364ZM681 160Q701 138 757 139Q815 92 883 111L936 90V160Z"/>
        <path fill="var(--ridge-mid)" d="M-364 150Q-94 65 0 118Q80 166 235 141T414 160H-364Z"/>
      </g>
      <g id="river-leaves" fill="var(--ridge-mid)">
        <use href="#mata:palm" transform="translate(338 171) rotate(-64) scale(.43)"/>
        <use href="#mata:split-leaf" transform="translate(352 176) rotate(26) scale(.35)"/>
        <use href="#mata:palm" transform="translate(303 171) rotate(56) scale(.36)" fill="var(--leaf)"/>
        <use href="#mata:stem" transform="translate(463 167) rotate(-12) scale(.46)" color="var(--ridge-mid)"/>
        <use href="#mata:split-leaf" transform="translate(496 179) rotate(-35) scale(.46)"/>
        <use href="#mata:palm" transform="translate(503 175) rotate(23) scale(.49)" fill="var(--leaf)"/>
        <use href="#mata:bloom" transform="translate(541 162) rotate(12) scale(.42)"/>
        <use href="#mata:palm" transform="translate(518 169) rotate(58) scale(.45)"/>
        <use href="#mata:palm" transform="translate(824 186) rotate(-57) scale(.71)"/>
        <use href="#mata:split-leaf" transform="translate(867 177) rotate(-29) scale(.48)" fill="var(--leaf)"/>
        <use href="#mata:stem" transform="translate(942 177) rotate(-7) scale(.73)" color="var(--ridge-mid)"/>
        <use href="#mata:palm" transform="translate(912 169) rotate(7) scale(.49)" fill="var(--leaf)"/>
        <use href="#mata:bloom" transform="translate(852 176) rotate(-7) scale(.66)"/>
        <use href="#mata:palm" transform="translate(888 176) rotate(-52) scale(.48)"/>
        <use href="#mata:palm" transform="translate(873 177) rotate(48) scale(.61)" fill="var(--ridge-near)"/>
      </g>
      <g id="river-fronds" fill="var(--ridge-mid)">
        <use href="#mata:split-leaf" transform="translate(951 -18) rotate(-139) scale(.59)" fill="var(--ridge-near)"/>
        <use href="#mata:palm" transform="translate(952 -12) rotate(-104) scale(.84)"/>
        <use href="#mata:palm" transform="translate(958 9) rotate(-152) scale(.42)" fill="var(--leaf)"/>
      </g>
    </>
  )
}

export function ListLandscape() {
  return (
    <div class="list-landscape" aria-hidden="true">
      <svg viewBox="-364 0 1300 160">
        <use class="river-sun" href="#river-sun"/>
        <use href="#river-stars"/>
        <use class="river-clouds" href="#river-clouds"/>
        <g class="river-flock" fill="var(--ridge-near)">
          <use href="#river-bird"/>
          <use href="#river-bird-high"/>
          <use href="#river-bird-low"/>
        </g>
        <use href="#river-bend"/>
        <use class="river-light" href="#river-light"/>
        <use href="#river-banks"/>
        <use class="river-leaves" href="#river-leaves"/>
        <use href="#river-fronds"/>
      </svg>
    </div>
  )
}

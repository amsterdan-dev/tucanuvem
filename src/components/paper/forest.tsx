export function Toucan() {
  return <>
    <use class="paper-back" href="#forest-back"/>
    <use class="paper-front" href="#forest-front"/>
    <g class="paper-sky">
      <use href="#paper-branch"/>
      <path fill="#101746" d="M45 121Q47 92 66 103Q87 120 62 143L41 161Z"/>
      <path fill="#faf1cd" d="M56 105L69 98Q84 113 70 131Q61 129 56 105"/>
      <path fill="#3248cf" d="M42 145Q40 109 59 116Q73 123 42 145"/>
      <path fill="#112882" d="M42 145Q48 124 61 124Z"/>
      <path d="M54 148q3 -7 7 -1M64 145q2 -7 6 -1" fill="none" stroke="#689aff" stroke-width="4" stroke-linecap="round"/>
      <g class="beak-toss">
        <circle cx="60" cy="104" r="15" fill="#101746"/>
        <ellipse cx="64" cy="106" rx="11" ry="12" fill="#fff7d8"/>
        <circle cx="62" cy="101" r="6.5" fill="#0bd9c1"/>
        <circle cx="62" cy="101" r="4.8" fill="#ffb610"/>
        <use href="#paper-eye" x="62" y="101"/>
        <path fill="#ffbe0a" d="M68 94Q94 78 99 101Q84 98 72 109Z"/>
        <path fill="#ff6d16" d="M70 102Q86 91 99 101Q86 99 72 109Z"/>
        <path fill="#171740" d="M86 89Q96 90 99 101Q82 98 86 89"/>
        <path class="toucan-jaw" fill="#f74d1a" d="M72 109L98 106L75 114Z"/>
        <g class="toucan-fruit">
          <circle cx="94" cy="104" r="4.2" fill="#f0274d"/>
          <circle cx="95" cy="102.5" r="1.3" fill="#ffeac3"/>
        </g>
      </g>
    </g>
  </>
}

export function Frog() {
  return <>
    <use class="paper-back" href="#paper-pond"/>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(25 266) rotate(57) scale(.55)" fill="#084498"/>
      <use href="#mata:palm" transform="translate(28 275) rotate(40) scale(.45)" fill="#075440"/>
      <path fill="#29bc39" d="M23 161Q58 127 99 159Q86 179 25 169Z"/>
      <path fill="#086d4e" d="M23 161Q62 151 99 159Q86 179 25 169Z"/>
      <g class="frog-drop">
        <path fill="#218aff" d="M91 165Q77 184 91 184Q104 184 91 165"/>
        <ellipse fill="#89ffff" cx="88" cy="178" rx="2" ry="3"/>
      </g>
    </g>
    <g class="paper-sky">
      <g class="frog-leap">
        <path class="frog-legs" d="M61 145Q34 112 50 150M77 145Q104 111 88 149" fill="none" stroke="#66bc03" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="68" cy="136" rx="17" ry="17" fill="#8bd608"/>
        <ellipse cx="68" cy="138" rx="12" ry="14" fill="#fff5bc"/>
        <path d="M54 133L60 151M82 133L76 151" stroke="#74b609" stroke-width="6"/>
        <path fill="#ff7714" d="M45 154Q44 144 55 150Q65 143 65 155ZM71 155Q71 144 81 150Q94 143 94 155Z"/>
        <path fill="#9ee500" d="M44 117Q45 97 68 102Q92 96 92 117Q92 133 67 134Q44 133 44 117"/>
        <path fill="#fdf3b7" d="M46 122Q68 131 90 121Q71 145 46 122"/>
        <g fill="#fd1943" stroke="#87d000" stroke-width="3">
          <circle cx="53" cy="107" r="11"/><circle cx="83" cy="107" r="11"/>
        </g>
        <use href="#paper-eye" transform="translate(54 108) scale(1.45 1.86)"/>
        <use href="#paper-eye" transform="translate(82 108) scale(1.45 1.86)"/>
      </g>
    </g>
  </>
}

export function Squirrel() {
  return <>
    <g class="paper-back">
      <use href="#mata:stem" transform="translate(43 261) rotate(11) scale(.49)" color="#984029" fill="#df5a14"/>
      <use href="#paper-leaf" transform="translate(57 257) scale(1.6)" color="#ffa721"/>
      <use href="#paper-leaf" transform="translate(70 217) rotate(42)" color="#ffca29"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(24 267) rotate(27) scale(.63)" fill="#ff9b1d"/>
      <use href="#mata:palm" transform="translate(31 271) rotate(71) scale(.4)" fill="#b23a27"/>
    </g>
    <g class="paper-sky">
      <use href="#paper-branch"/>
      <g class="squirrel-plume">
        <path fill="#cb3c17" d="M62 141C18 117 49 90 39 84Q76 76 68 103Q62 113 54 104Q47 119 62 141"/>
        <path fill="#ff7a13" d="M47 123Q43 111 54 104Q71 108 62 90Q57 82 39 84Q81 72 68 104Q64 111 54 108Z"/>
      </g>
      <path fill="#f46610" d="M53 139Q49 124 67 114L65 96L73 102Q86 100 94 113L79 120Q85 138 73 143L55 147Z"/>
      <path fill="#ffdfa6" d="M91 112Q76 111 68 130L74 142Q85 136 79 120Z"/>
      <circle fill="#571721" cx="93" cy="113" r="2.5"/>
      <use href="#paper-eye" x="82" y="109"/>
      <path fill="#d84613" d="M53 147Q45 124 62 129Q70 133 66 141Q79 142 68 145Z"/>
      <g class="squirrel-nibble">
        <path d="M79 129Q79 147 89 142Q99 125 79 129" fill="#984028"/>
        <path d="M76 130Q75 119 86 122Q98 119 96 130Z" fill="#ffc03b"/>
        <path d="M68 127Q74 134 82 131" fill="none" stroke="#de461a" stroke-width="6" stroke-linecap="round"/>
      </g>
    </g>
  </>
}

export function Woodpecker() {
  return <>
    <g class="paper-back">
      <path fill="#842830" d="M24 82L51 76L56 252L32 265Z"/>
      <path fill="#d2592d" d="M44 78L51 76L54 177L43 143Z"/>
      <ellipse cx="50" cy="115" rx="4" ry="11" fill="#431536"/>
      <use href="#paper-leaf" transform="translate(48 185) scale(1.6)" color="#fb7620"/>
    </g>
    <use class="paper-front" href="#forest-front"/>
    <g class="paper-sky">
      <path d="M52 134L68 138M53 151L68 148" stroke="#f67921" stroke-width="4"/>
      <path fill="#161331" d="M70 116Q93 130 81 163L89 182Q41 152 70 116"/>
      <path fill="#ffeed3" d="M68 122Q48 140 76 159Q57 137 68 122"/>
      <path fill="#383563" d="M70 126Q66 150 83 161Q84 134 70 126"/>
      <g class="woodpecker-strike">
        <path fill="#1b143d" d="M69 127Q55 99 81 98Q98 100 78 127Z"/>
        <path fill="#fff2d8" d="M65 117Q76 110 87 108Q84 119 73 128L71 123L80 117Z"/>
        <path fill="#fa1639" d="M64 110Q68 98 90 91Q91 101 83 106Q75 103 64 110"/>
        <path fill="#e39248" d="M67 109L53 118L67 116Z"/>
        <use href="#paper-eye" x="71" y="111"/>
      </g>
      <path class="wood-chips" d="M52 111L56 99L60 103ZM53 114L63 110L62 114Z" fill="#ffb72c"/>
    </g>
  </>
}

export function Sloth() {
  return <>
    <use class="paper-back" href="#forest-back"/>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(32 267) rotate(36) scale(.58)" fill="#09483e"/>
      <use href="#mata:split-leaf" transform="translate(22 272) rotate(64) scale(.42)" fill="#4dac39"/>
    </g>
    <g class="paper-sky">
      <use href="#paper-branch" x="-2" y="-49"/>
      <g class="sloth-swing">
        <path fill="#98502d" d="M47 101Q52 132 74 131Q97 120 84 95Q79 91 77 99L69 109Q56 107 54 101Z"/>
        <path d="M72 121Q50 120 52 101" fill="none" stroke="#d88937" stroke-width="10" stroke-linecap="round"/>
        <path class="sloth-reach" d="M67 128Q54 143 73 154" fill="none" stroke="#a25925" stroke-width="9" stroke-linecap="round"/>
        <g transform="rotate(-18 76 126)">
          <circle cx="76" cy="126" r="20" fill="#bd682c"/>
          <ellipse cx="76" cy="130" rx="18" ry="15" fill="#ffdfa1"/>
          <path fill="#692e1b" d="M58 130Q64 118 71 125Q75 133 59 136ZM94 130Q88 118 81 125Q77 133 93 136Z"/>
          <use href="#paper-eye" x="67" y="128"/><use href="#paper-eye" x="85" y="128"/>
          <ellipse cx="76" cy="133" rx="4" ry="3" fill="#30151c"/>
        </g>
      </g>
      <g class="sloth-leaf"><use href="#paper-leaf" transform="translate(76 170) rotate(12) scale(.7)" color="#ffbd17"/></g>
    </g>
  </>
}

export function Armadillo() {
  return <>
    <g class="paper-back">
      <use href="#mata:stem" transform="translate(33 264) rotate(15) scale(.5)" fill="#008d80" color="#06594f"/>
      <use href="#mata:split-leaf" transform="translate(25 274) rotate(45) scale(.52)" fill="#009c8a"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(31 272) rotate(57) scale(.49)" fill="#09584f"/>
      <use href="#mata:palm" transform="translate(28 275) rotate(28) scale(.38)" fill="#19b698"/>
    </g>
    <g class="paper-sky">
      <path fill="#009789" d="M87 84Q48 87 42 54Q78 45 87 84"/>
      <path fill="#00665d" d="M42 54Q69 61 87 84Q48 87 42 54"/>
      <path d="M48 56Q71 65 87 84M66 65L64 54M74 71L58 72" stroke="#55dcc4" stroke-width="2" fill="none"/>
      <g class="armadillo-dew">
        <path fill="#19cbbd" d="M87 83C86 87 78 96 87 96S88 87 87 83"/>
        <ellipse cx="85" cy="92" rx="1.3" ry="2.4" fill="#c2fff9"/>
      </g>
      <path class="armadillo-splash" fill="#00adac" d="M84 104Q72 103 77 99ZM89 103Q91 93 94 98Z"/>
      <path fill="#d45d2d" d="M26 178Q58 160 99 174L89 184Q66 171 26 189Z"/>
      <ellipse cx="66" cy="175" rx="24" ry="3" fill="#92371d"/>
      <g class="armadillo-roll">
        <circle cx="66" cy="148" r="27" fill="#493db1"/>
        <path fill="#9650ba" d="M68 121A27 27 0 0 1 78 172Q49 156 68 121"/>
        <path fill="#6051ce" d="M63 121Q33 145 60 174L76 173Q50 153 68 121Z"/>
        <path fill="#8578f5" d="M55 130L62 127L59 138L53 140L50 136ZM50 141L58 140L59 148L53 152L48 148ZM53 154L59 151L63 159L59 164L52 161Z"/>
        <path fill="#c677dc" d="M75 124L82 128L80 135L73 137L68 131ZM85 132L91 137L90 144L83 146L81 139Z"/>
        <g class="armadillo-tuck">
          <path fill="#4b1a50" d="M65 121Q91 121 93 151Q73 151 65 121"/>
          <g class="armadillo-snout">
            <path fill="#b25466" d="M70 118Q64 97 73 103Q79 108 76 117"/>
            <path fill="#ffac77" d="M72 140Q59 121 70 116Q77 113 93 110Q91 119 80 125Q75 128 76 140Z"/>
            <path fill="#e88683" d="M72 133Q76 116 93 110Q54 112 72 133"/>
            <path fill="#af5369" stroke="#fc997b" stroke-width="2.4" d="M70 117C55 118 53 98 64 106Q70 110 70 117Z"/>
            <use href="#paper-eye" transform="translate(80 117) scale(.76)"/>
            <ellipse cx="92" cy="110" rx="2.9" ry="2.2" fill="#331240" transform="rotate(-26 92 110)"/>
          </g>
          <path fill="#c56969" d="M72 136Q72 125 80 132Q82 123 89 131L86 137L81 135L80 141Z"/>
          <path fill="#ffdeb8" d="M75 135Q80 132 79 140ZM79 133Q83 131 82 139ZM83 131Q87 128 87 136ZM87 130Q91 128 90 136Z"/>
        </g>
        <path fill="#77399f" d="M67 124Q75 142 93 151Q86 169 69 165Q54 147 67 124"/>
        <path fill="#b664d2" d="M67 132L74 139L71 145L64 145L62 140ZM78 142L86 148L82 154H75L72 149ZM64 148H70L74 154L70 160L64 158Z"/>
        <g fill="none" stroke="#d18af4" stroke-width="2.7" stroke-linecap="round">
          <path d="M59 122Q31 145 59 173M67 122Q49 151 76 172M67 123Q76 141 92 149"/>
          <path stroke="#ba6fdf" stroke-width="5" d="M71 166Q90 162 92 149"/>
          <path stroke="#733893" stroke-width="1.8" d="M76 162L78 167M83 159L86 163M88 154L92 156"/>
        </g>
      </g>
    </g>
  </>
}

export function Chameleon() {
  return <>
    <g class="paper-back">
      <path fill="#004a45" d="M38 208Q25 80 90 89Q75 114 97 149Q111 198 38 208"/>
      <path d="M15 183Q43 149 67 156" fill="none" stroke="#8d387a" stroke-linecap="round" stroke-width="7"/>
      <g class="chameleon-leaf">
        <path fill="none" stroke="#853480" stroke-width="5" d="M96 218Q87 195 93 153"/>
        <path fill="#00e8bb" d="M93 155Q76 152 83 133Q100 137 93 155Z"/>
        <path fill="#02b4ab" d="M93 155L83 133Q100 137 93 155"/>
      </g>
    </g>
    <g class="paper-sky">
      <path d="M51 136Q31 158 52 182C72 205 87 166 66 168C53 168 58 184 66 179"
        stroke="#fa7011" fill="none" stroke-linecap="round" stroke-width="8"/>
      <path d="M51 136Q31 158 52 182C72 205 87 166 66 168C53 168 58 184 66 179"
        stroke="#c73f27" stroke-dasharray="6 9" fill="none" stroke-width="8"/>
      <path fill="#ff9e06" d="M42 149Q43 117 66 117L67 103L84 122L92 139Q79 145 69 138Q54 137 42 149"/>
      <path fill="#e2145c" d="M47 130Q54 129 55 142Q60 128 51 125ZM56 121Q64 123 63 136Q71 125 62 118Z"/>
      <path d="M65 117L66 104L83 122Q73 117 65 117" fill="#ff6d10"/>
      <path d="M53 136L47 149L54 154M64 135L58 147L62 153" stroke="#ffaf22" fill="none" stroke-width="6" stroke-linecap="round"/>
      <path class="chameleon-reach" d="M70 137Q72 150 83 148M82 148l3-3M82 148l4 2" stroke="#ff7f14" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="79" cy="128" r="7" fill="#c8501a"/>
      <circle cx="79" cy="128" r="5.7" fill="#ffda1a"/>
      <g class="chameleon-eye">
        <circle cx="81" cy="129" r="3.6" fill="#241c38"/>
        <circle cx="82" cy="127" r="1.3" fill="white"/>
      </g>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(25 251) rotate(40) scale(.56)" fill="#008f98"/>
      <use href="#mata:palm" transform="translate(42 254) rotate(62) scale(.38)" fill="#16cfac"/>
    </g>
  </>
}

export function RedPanda() {
  return <>
    <g class="paper-back">
      <path d="M4 269L44 182L78 216L95 157L135 219V300H2" fill="#c17bfb"/>
      <path d="M10 245L79 199L122 231V300H1" fill="#7142cd"/>
    </g>
    <g class="paper-sky">
      <path d="M32 151Q73 144 111 103" stroke="#461931" stroke-width="8" fill="none"/>
      <path d="M84 112Q106 124 92 147Q80 161 88 174" stroke-linecap="round" stroke="#b73314" stroke-width="10" fill="none"/>
      <path d="M84 112Q106 124 92 147Q80 161 88 174" stroke="#ff7918" stroke-dasharray="5 5" stroke-width="10" fill="none"/>
      <path d="M55 119Q81 75 99 100Q107 122 66 138" fill="#e84b0f"/>
      <path d="M79 112Q97 123 81 134L75 130" fill="#3d2034"/>
      <g class="panda-scoop">
        <path d="M64 131Q55 147 56 155" stroke="#301d34" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M65 144Q44 141 46 123L43 110Q49 106 56 113L68 109Q77 97 81 100L79 118Q90 136 65 144" fill="#fff0cf"/>
        <path d="M47 125Q50 103 75 111Q88 121 80 134L68 137L62 133L57 138Q43 134 47 125" fill="#f05a10"/>
        <path d="M47 125L57 117L58 121M69 118L77 112L81 121M57 136Q59 124 72 130L79 134L68 142L56 140" fill="#fff3d7"/>
        <circle cx="55" cy="127" r="3.2" fill="#281637"/><circle cx="73" cy="123" r="3.2" fill="#281637"/>
        <circle cx="54" cy="126" r="1" fill="white"/><circle cx="72" cy="122" r="1" fill="white"/>
        <path d="M62 134Q62 130 69 132Q69 136 65 137" fill="#241230"/>
      </g>
      <path class="ginkgo-fall" d="M52 162Q56 168 46 168L51 174L55 171L57 175L62 169Q56 169 52 162" fill="#ffdb27"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(22 266) rotate(56) scale(.6)" fill="#36145d"/>
    </g>
  </>
}

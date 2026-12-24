export function Hummingbird() {
  return <>
    <use class="paper-back" href="#forest-back"/>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(27 267) rotate(56) scale(.59)" fill="#097eb3"/>
      <use href="#mata:bloom" transform="translate(70 195) rotate(13) scale(.55)"/>
      <use href="#mata:palm" transform="translate(39 273) rotate(24) scale(.58)" fill="#075c7c"/>
    </g>
    <g class="paper-sky">
      <g class="nectar-dive">
        <path fill="#075e86" d="M59 118L39 156L52 147L57 155L63 126Z"/>
        <path fill="#04c483" d="M44 143Q52 91 69 92Q80 91 84 108Q72 131 44 143"/>
        <path fill="#fffaeb" d="M45 142Q65 118 77 109Q75 130 45 142"/>
        <path fill="#fa1262" d="M64 110L80 105Q77 118 66 121Z"/>
        <path fill="#151841" d="M74 104Q90 105 100 117L75 109Z"/>
        <use href="#paper-eye" x="73" y="101"/>
        <g class="hummingbird-wing">
          <path fill="#173d9b" d="M64 118Q35 106 41 74Q65 95 64 118"/>
          <path fill="#0f9bfb" d="M64 118Q35 106 41 87Q60 100 64 118"/>
          <path fill="#1be6cf" d="M64 118Q43 113 41 100Q60 105 64 118"/>
        </g>
      </g>
    </g>
  </>
}

export function Butterfly() {
  return <>
    <g class="paper-back">
      <use href="#mata:stem" transform="translate(47 257) rotate(8) scale(.53)" color="#820e47" fill="#ac1255"/>
      <use href="#mata:split-leaf" transform="translate(26 265) rotate(40) scale(.55)" fill="#e0165f"/>
      <path fill="#ffc029" d="M77 161Q97 170 75 196Q55 180 77 161"/>
      <path fill="#dc6905" d="M68 183Q69 173 85 170Q82 182 68 183M70 188L83 181L75 196Z"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(40 270) rotate(17) scale(.51)" fill="#6b0c4b"/>
      <use href="#mata:palm" transform="translate(32 271) rotate(72) scale(.44)" fill="#ff215a"/>
    </g>
    <g class="paper-sky">
      <g class="butterfly-flight">
        <path stroke="#28113d" fill="none" stroke-width="1.8" stroke-linecap="round" d="M60 95Q66 94 69 106Q72 94 78 95"/>
        <ButterflyWing/>
        <g transform="translate(138 0) scale(-1 1)"><ButterflyWing/></g>
        <ellipse cx="69" cy="118" rx="3" ry="16" fill="#1e103e"/>
      </g>
    </g>
  </>
}

function ButterflyWing() {
  return <g class="morpho-wing">
    <path fill="#17103b" d="M69 118C66 75 22 75 46 118C28 136 60 159 69 118"/>
    <path fill="#1161ff" d="M68 116Q61 91 46 92Q40 113 68 116M68 119Q42 116 48 133Q62 145 68 119"/>
    <path fill="#00d9ff" d="M68 116Q60 100 49 103Q49 111 68 116M68 119Q51 122 56 134Q65 132 68 119"/>
    <path stroke="#ffedbc" stroke-width="3" stroke-linecap="round" d="M42 95h.2M43 101h.2M49 137h.2M54 139h.2"/>
  </g>
}

export function Flamingo() {
  return <>
    <g class="paper-back">
      <use href="#paper-pond"/>
      <use href="#mata:palm" transform="translate(33 193) rotate(7) scale(.55)" fill="#058452"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(42 270) rotate(58) scale(.4)" fill="#07954c"/>
      <use href="#mata:palm" transform="translate(30 266) rotate(53) scale(.42)" fill="#1b6b41"/>
    </g>
    <g class="paper-sky">
      <ellipse class="flamingo-ring" cx="60" cy="182" rx="18" ry="4" fill="none" stroke="#8df8e4" stroke-width="2"/>
      <path d="M76 124L76 184M80 132L92 151L69 155" fill="none" stroke="#f82666" stroke-width="4" stroke-linecap="round"/>
      <path fill="#ff4772" d="M55 122C69 86 98 98 99 137Q62 144 55 122"/>
      <path fill="#ff9f80" d="M65 124Q76 107 99 133L94 130L96 137L86 130L87 136Z"/>
      <path fill="#231638" d="M87 126L99 137L90 135Z"/>
      <path class="flamingo-neck" fill="none" d="M65 125C38 118 76 80 51 84Q41 86 46 101" stroke="#ff6b86" stroke-width="9" stroke-linecap="round"/>
      <g class="flamingo-dip">
        <circle cx="47" cy="104" r="9" fill="#ff7791"/>
        <path fill="#20153b" d="M44 108L55 106Q65 112 60 127Q57 117 49 118Z"/>
        <path fill="#ffca93" d="M44 108L55 106Q62 108 61 115L49 118Z"/>
        <circle cx="50" cy="103" r="4.5" fill="#ffdf5d"/><use href="#paper-eye" x="50" y="103"/>
      </g>
    </g>
  </>
}

export function Bee() {
  return <>
    <g class="paper-back">
      <use href="#mata:stem" transform="translate(32 276) rotate(23) scale(.6)" fill="#a7c900" color="#659d00"/>
      <use href="#mata:palm" transform="translate(55 277) rotate(32) scale(.43)" fill="#58ad28"/>
    </g>
    <g class="paper-front">
      <g class="daisy-nod">
        <path d="M49 251Q82 234 66 187" fill="none" stroke="#538000" stroke-width="6"/>
        <path fill="#fffdf1" stroke="#ffbd38" stroke-width="1.5" d="M65 162C79 132 95 153 82 168C111 160 106 187 86 186C100 208 75 214 69 193C62 216 38 204 50 185C22 183 33 163 53 168Q38 138 65 162"/>
        <circle cx="68" cy="177" r="16" fill="#ff9200"/>
        <circle cx="65" cy="174" r="12" fill="#ffd321"/>
      </g>
    </g>
    <g class="paper-sky">
      <g class="bee-loop">
        <g class="bee-wings">
          <path fill="#28bdf7" d="M65 108C51 76 89 68 76 95L66 110"/>
          <path fill="#70dbff" d="M66 110C9 94 57 53 66 110"/>
          <path fill="#c0f8ff" d="M62 101Q41 92 49 84Z"/>
        </g>
        <path fill="#241935" d="M47 113L36 111L46 121ZM59 123L56 134L62 132L64 123M69 126L71 138L76 134L74 125"/>
        <ellipse cx="63" cy="115" rx="23" ry="17" fill="#ffcb00"/>
        <path fill="#25183b" d="M52 100Q45 116 53 130L61 132Q52 118 60 98ZM69 98Q59 115 70 131L78 127Q70 110 77 101Z"/>
        <path d="M81 109Q79 97 87 95M88 110Q90 100 96 101" fill="none" stroke="#311639" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="84" cy="120" rx="14" ry="15" fill="#ffb412"/>
        <use href="#paper-eye" transform="translate(88 119) scale(1.6)"/>
        <circle cx="82" cy="126" r="3" fill="#ff6146"/>
      </g>
    </g>
  </>
}

export function Ant() {
  return <>
    <g class="paper-back">
      <use href="#mata:stem" transform="translate(48 278) rotate(16) scale(.6)" color="#bc244e" fill="#fa4e5c"/>
      <use href="#mata:split-leaf" transform="translate(39 277) rotate(25) scale(.46)" fill="#88cc28"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(21 266) rotate(70) scale(.48)" fill="#901247"/>
      <path d="M29 175L99 143L100 151L29 187Z" fill="#963053"/>
    </g>
    <g class="paper-sky">
      <g class="ant-march">
        <g transform="rotate(-24 67 147)">
          <g stroke="#3c1852" stroke-width="2.6" fill="none">
            <path class="ant-step" d="M63 145L51 149L49 161M67 145L74 151L72 161M76 145L86 149L90 161"/>
            <path class="ant-step" d="M62 145L54 151L56 161M68 145L64 151L68 161M75 145L82 152L82 161"/>
            <path d="M80 139Q70 123 64 129M84 139Q81 122 74 124"/>
          </g>
          <ellipse cx="52" cy="142" rx="12" ry="10" fill="#531673"/>
          <ellipse cx="47" cy="140" rx="6" ry="4" fill="#8532ae"/>
          <circle cx="69" cy="144" r="7" fill="#45146b"/>
          <circle cx="84" cy="140" r="10" fill="#49175e"/>
          <use href="#paper-eye" x="87" y="137" stroke="#faf5ff" stroke-width="1.5"/>
        </g>
        <g class="ant-cargo">
          <path fill="#8ac600" d="M91 128Q61 111 42 101Q53 94 42 87L51 73L70 84Q70 98 83 95Q92 112 91 128"/>
          <path fill="#c0e525" d="M91 128L51 73L70 84Q70 98 83 95Q95 115 91 128"/>
          <path d="M92 133L57 84M72 105L73 94M79 115L58 106" stroke="#5ca51a" stroke-width="2" fill="none"/>
        </g>
      </g>
    </g>
  </>
}

export function Swallow() {
  return <>
    <g class="paper-back">
      <path d="M25 183L62 127L73 156L85 136L100 178L96 211H25Z" fill="#b7aaff"/>
      <path d="M42 157L62 127L70 149L61 143L52 155L54 148ZM76 150L85 136L93 158L86 150L85 144Z" fill="#fff6ec"/>
      <path d="M23 206L73 165L88 175L100 165V206Z" fill="#52c6bc"/>
    </g>
    <g class="paper-sky">
      <g class="swallow-bank">
        <path class="swallow-wing" d="M57 138Q49 103 84 81Q71 100 75 134Z" fill="#142855"/>
        <path class="swallow-wing" d="M57 132Q55 104 80 86L70 107L66 119Z" fill="#2049bc"/>
        <path d="M58 131Q67 124 76 120Q89 109 90 123L95 124L88 126Q79 140 57 141L34 159L51 139L32 149Z" fill="#0c204e"/>
        <path d="M46 147L62 134Q74 127 86 127Q78 140 56 140Z" fill="#fffbec"/>
        <path d="M79 128L89 124Q91 129 81 132Z" fill="#fa591b"/>
        <circle cx="84" cy="121" r="2.3" fill="white"/>
        <circle cx="85" cy="121" r="1.8" fill="#16143a"/>
        <g class="swallow-turn">
          <path d="M61 139L78 135Q73 151 93 182Q62 165 61 139Z" fill="#091e52"/>
          <path d="M60 140L70 139Q71 156 88 176Q65 162 60 140Z" fill="#214cc6"/>
          <path d="M60 145L71 150L62 148ZM64 153L74 156L68 156Z" fill="#112c85"/>
        </g>
      </g>
    </g>
    <g class="paper-front">
      <path d="M28 226L53 181L52 192L79 170L99 181V226Z" fill="#2b5589"/>
      <path d="M40 211L63 195L76 202L94 183L100 211" fill="#161e5b"/>
    </g>
  </>
}

export function Hare() {
  return <>
    <g class="paper-back">
      <path d="M24 199Q53 132 96 165V221H24" fill="#68c8bd"/>
      <path d="M31 181Q52 184 98 155V221H27Z" fill="#99c93b"/>
    </g>
    <g class="paper-sky">
      <g class="hare-bound">
        <circle cx="43" cy="155" r="6" fill="#fff0c1"/>
        <path d="M43 166Q37 148 64 141L72 131L79 138Q73 161 43 166" fill="#ba5217"/>
        <path d="M46 165L75 141Q74 158 46 165" fill="#ffefc7"/>
        <path class="hare-kick" d="M61 152Q64 164 47 167L32 184Q25 185 32 177L41 160Q55 140 61 152" fill="#f48623"/>
        <path d="M65 151Q73 142 93 146Q99 153 91 151L82 151L67 157" fill="#ef8115"/>
        <g class="hare-ears">
          <path d="M77 130Q65 115 48 99Q69 97 78 126M73 131Q53 129 39 112Q61 110 73 131Z" fill="#572718"/>
          <path d="M74 126Q68 109 54 104L72 126M70 129Q63 116 47 115L68 128" fill="#f78529"/>
        </g>
        <path d="M66 141Q66 115 84 125L92 136Q90 144 68 145Z" fill="#dd6913"/>
        <path d="M70 143Q77 133 90 136Q88 145 70 143" fill="#fff6db"/>
        <circle cx="81" cy="131" r="3.5" fill="#451522"/>
        <circle cx="82" cy="130" r="1.2" fill="white"/>
        <circle cx="91" cy="136" r="2" fill="#30132b"/>
      </g>
    </g>
    <g class="paper-front">
      <path d="M22 203L94 172L52 199L89 191L92 228H25" fill="#4a9a23"/>
      <path d="M24 220Q44 196 74 188L55 207L93 197L47 222" fill="#0d654a"/>
      <circle cx="86" cy="182" r="4" fill="#ff9b0e"/>
    </g>
  </>
}

export function Peacock() {
  return <>
    <g class="paper-back">
      <path d="M0 210Q70 169 132 193V300H0" fill="#087a71"/>
    </g>
    <g class="paper-sky">
      <g class="peacock-fan">
        {[-55, -36, -17, 2, 21, 40, 59, 78].map(angle => (
          <g transform={`rotate(${angle} 69 176)`}>
            <path d="M69 177Q40 122 69 85Q97 119 69 177" fill="#014f61"/>
            <path d="M69 166Q46 117 69 91Q89 117 69 166" fill="#0dd3a2"/>
            <path d="M69 141Q54 117 69 103Q85 117 69 141" fill="#ffce0c"/>
            <ellipse cx="69" cy="122" rx="5.4" ry="8" fill="#0395eb"/>
            <circle cx="69" cy="124" r="3.9" fill="#072176"/>
          </g>
        ))}
      </g>
      <g class="peacock-crown">
        <path d="M59 129L54 115M59 129L61 111M59 129L67 114" fill="none" stroke="#103696" stroke-width="1.5"/>
        <circle cx="54" cy="115" r="3" fill="#123cf4"/><circle cx="61" cy="111" r="3.2" fill="#1033b0"/>
        <circle cx="67" cy="114" r="3" fill="#112d7d"/>
        <path d="M53 136L40 140L52 130" fill="#ffeeb5"/>
        <path d="M50 135Q61 135 58 148Q40 178 67 200Q93 173 70 152Q69 113 55 127Z" fill="#10288e"/>
        <path d="M52 130Q62 116 68 140Q65 151 55 177Q50 165 60 148Q64 135 52 130" fill="#0864fc"/>
        <path d="M51 134Q59 123 65 129L59 135Z" fill="white"/>
        <circle cx="58" cy="131" r="2.7" fill="#221436"/>
      </g>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(29 264) rotate(55) scale(.54)" fill="#071858"/>
      <use href="#mata:palm" transform="translate(37 274) rotate(29) scale(.5)" fill="#008b85"/>
    </g>
  </>
}

export function Elephant() {
  return <>
    <g class="paper-back">
      <circle cx="56" cy="102" r="24" fill="#ff8a1c"/>
      <path fill="#fe6c18" d="M0 218Q40 176 92 212L133 180V300H0"/>
    </g>
    <g class="paper-sky">
      <path d="M72 143Q81 103 117 128L124 185L104 175L106 204H95L91 171L76 193H64L77 152" fill="#19266e"/>
      <path d="M77 145L66 186L56 198L67 200L90 167L94 198H103L100 141" fill="#3441af"/>
      <path d="M59 143Q54 118 78 116Q94 118 91 148L76 158L69 149" fill="#575dd8"/>
      <path class="elephant-ear" d="M74 128Q87 96 104 114Q114 132 97 143Q90 158 82 154Q87 140 74 128" fill="#8383ff"/>
      <path d="M68 145Q48 167 39 153Q53 157 62 141" fill="#ffe1c1"/>
      <path class="elephant-trunk" fill="none" stroke="#4146ba" stroke-width="9" stroke-linecap="round"
        d="M65 138Q45 146 44 125Q43 115 53 108"/>
      <path d="M74 143Q65 169 43 158Q57 159 67 142" fill="#fff8d7"/>
      <circle cx="67" cy="132" r="3.1" fill="#151535"/><circle cx="66" cy="131" r="1.1" fill="white"/>
      <g class="elephant-shower" fill="#fff9e2">
        <path d="M56 104Q71 88 74 96Q74 101 56 104"/>
        <path d="M55 100Q62 85 66 90Q68 93 55 100"/>
        <circle cx="79" cy="93" r="2.5"/><circle cx="85" cy="98" r="1.7"/>
      </g>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(37 274) rotate(26) scale(.55)" fill="#101343"/>
      <use href="#mata:palm" transform="translate(52 275) rotate(58) scale(.7)" fill="#3044a9"/>
    </g>
  </>
}

export function Zebra() {
  return <>
    <g class="paper-back">
      <circle cx="69" cy="141" r="31" fill="#a7982e"/>
      <path fill="#ffbf31" d="M21 168Q55 151 98 173V212H21Z"/>
      <path fill="#9e550f" d="M44 184Q62 160 95 166V216H44Z"/>
    </g>
    <g class="paper-sky">
      <g class="zebra-graze">
        <path fill="#201e30" d="M25 139Q36 97 60 110L70 125L40 158Z"/>
        <path fill="#ffeac4" d="M24 158Q37 115 59 116Q75 113 81 138L93 158Q97 175 81 171L52 153L43 204H24Z"/>
        <path fill="#201e30" d="M29 144Q39 152 47 184L43 200Q35 158 25 156ZM38 127Q40 140 51 161L49 171Q33 139 33 133ZM55 116Q44 133 56 156Q38 143 45 120ZM61 116Q51 142 65 161Q43 141 61 116M65 116Q68 125 61 134Q60 124 65 116M70 118Q77 129 73 136ZM76 121L86 150Q75 137 76 121M61 139Q64 155 76 168Q59 164 61 139M64 138Q68 149 88 153Q73 141 64 138M67 151Q79 154 85 163Q74 159 67 151"/>
        <g class="zebra-ear">
          <path fill="#ffeac4" d="M55 121Q47 108 62 92Q69 108 55 121"/>
          <path fill="#302337" d="M56 115Q54 108 62 98Q63 108 56 115"/>
        </g>
        <path fill="#342434" d="M81 157Q85 149 92 155Q101 169 90 173Q73 173 81 157"/>
        <ellipse cx="91" cy="161" rx="2" ry="3" fill="#131324"/>
        <use href="#paper-eye" x="69" y="134"/>
        <g class="zebra-grain">
          <path d="M69 183Q85 160 99 168" fill="none" stroke="#ffd24a" stroke-width="2"/>
          <path fill="#ffdb49" d="M86 167L91 160L91 166L98 162L96 167L100 171L93 169L88 171Z"/>
        </g>
      </g>
    </g>
    <path class="paper-front" fill="#ffc638" d="M37 216L32 182L46 203Q46 183 59 173L54 205L72 184L58 217Z"/>
  </>
}

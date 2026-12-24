export function Penguin() {
  return <>
    <g class="paper-back">
      <path fill="#ff4389" d="M23 186L60 144L96 166L85 245L25 258Z"/>
      <path fill="#aca6ed" d="M22 155L74 143L99 149L82 191L54 206Z"/>
      <path fill="#fafaff" d="M22 155L74 141L99 149L76 157L65 172L55 163L44 173Z"/>
    </g>
    <g class="paper-front">
      <use href="#sea-front"/>
      <path fill="#e6f8ff" d="M49 254L62 234L80 230L94 249L71 254Z"/>
      <path fill="#adbfed" d="M49 254L62 234L67 249L80 230L76 254Z"/>
    </g>
    <g class="paper-sky">
      <g class="penguin-hop">
        <path d="M65 144L57 149M74 143L83 146" stroke="#ff8015" stroke-width="7" stroke-linecap="round"/>
        <path class="penguin-fin" fill="#2b1e52" d="M80 113Q101 120 95 130Q79 130 80 113"/>
        <path fill="#151535" d="M52 111Q51 93 70 89Q89 87 88 104L87 116Q95 144 71 146Q37 147 52 111"/>
        <path fill="#fff7f0" d="M67 121Q80 110 87 107Q98 140 71 146Q47 144 67 121"/>
        <path class="penguin-fin near-fin" fill="#322951" d="M59 112Q38 118 39 137Q56 133 59 112"/>
        <circle cx="78" cy="100" r="6" fill="#fff"/>
        <use href="#paper-eye" x="80" y="100"/>
        <path fill="#ff8513" d="M85 104Q83 96 100 95Q94 106 85 104"/>
      </g>
      <path class="ice-chips" d="M49 142L41 139L43 134ZM53 144L50 133L57 136ZM86 142L94 131L96 137Z" fill="#50c5ff"/>
    </g>
  </>
}

export function Turtle() {
  return <>
    <use class="paper-back" href="#sea-back"/>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(36 271) rotate(50) scale(.54)" fill="#007c79"/>
      <use href="#mata:palm" transform="translate(39 272) rotate(31) scale(.38)" fill="#44c682"/>
    </g>
    <g class="paper-sky">
      <g class="turtle-glide">
        <g transform="translate(6 12) scale(.85) rotate(-24 68 119)">
          <path fill="#01baa7" d="M59 113Q65 102 59 95C51 74 86 74 77 95Q73 104 78 113Z"/>
          <use href="#paper-eye" x="64" y="89"/>
          <path fill="#009c8f" d="M56 131Q55 155 64 154L67 134L76 152Q85 147 79 131Z"/>
          <path class="turtle-paddle" fill="#00ceba" d="M55 107Q31 104 43 141Q46 122 58 120Z"/>
          <path class="turtle-paddle" fill="#008883" d="M78 108Q101 104 96 136Q92 122 78 118Z"/>
          <ellipse cx="68" cy="122" rx="19" ry="23" fill="#05bbaf" stroke="#005249" stroke-width="4"/>
          <path d="M58 116L68 108L78 116L75 129L61 129ZM68 108V99M58 116L50 110M78 116L85 110M61 129L55 138M75 129L81 138"
            stroke="#005249" stroke-width="3" fill="none"/>
        </g>
      </g>
    </g>
    <use class="paper-sparks" href="#paper-bubbles"/>
  </>
}

export function Crab() {
  return <>
    <g class="paper-back">
      <path fill="#ffc270" d="M17 164Q62 145 98 163L81 254L24 272Z"/>
      <path fill="#e37a48" d="M27 185Q66 164 94 184Q64 177 33 197ZM25 212Q63 191 89 207Q52 201 27 225Z"/>
      <path fill="#ffedd3" d="M71 183C45 172 61 157 68 165C67 156 83 157 81 167Q96 164 71 183"/>
      <path d="M71 182L64 166M72 181L75 164M73 182L82 168" stroke="#e7965a" stroke-width="2"/>
    </g>
    <g class="paper-front"><use href="#sea-front"/><use href="#paper-starfish"/></g>
    <g class="paper-sky">
      <g class="crab-step">
        <path d="M59 140L45 140L42 151M63 145L54 150L54 157M76 140L91 140L95 149M74 144L83 148L84 156"
          stroke="#ce1b29" fill="none" stroke-width="5" stroke-linecap="round"/>
        <path d="M57 133L47 118M80 133L91 111" stroke="#f2381f" stroke-width="7"/>
        <path fill="#f22227" d="M45 122Q31 116 42 100L47 110L53 101Q63 121 45 122"/>
        <g class="crab-pinch">
          <path fill="#cf102b" d="M91 117Q76 105 96 85Q106 107 91 117"/>
          <path fill="#ff4731" d="M91 115Q70 108 78 88Q84 90 91 115"/>
        </g>
        <ellipse cx="68" cy="134" rx="21" ry="14" fill="#f51b23"/>
        <path fill="#ff8027" d="M51 141Q66 150 85 140Q72 155 51 141"/>
        <circle cx="61" cy="120" r="8" fill="#fff3c8"/><circle cx="76" cy="120" r="8" fill="#fff3c8"/>
        <use href="#paper-eye" x="63" y="121"/><use href="#paper-eye" x="78" y="121"/>
      </g>
    </g>
  </>
}

export function Whale() {
  return <>
    <g class="paper-back">
      <path fill="#254978" d="M16 152Q99 125 97 183L84 263L23 251Z"/>
      <path fill="#1ca6c4" d="M23 172Q71 138 97 170Q93 186 81 195Q66 161 26 198Z"/>
    </g>
    <g class="paper-sky">
      <g class="whale-breach">
        <path fill="#153160" d="M87 173C103 127 89 95 56 93C30 92 41 138 65 146Q80 151 87 173"/>
        <path fill="#e7f8ff" d="M43 105Q59 132 78 137L87 166Q43 145 43 105"/>
        <path d="M47 115Q56 136 77 146M51 114Q66 135 78 141" fill="none" stroke="#70a4c1" stroke-width="1.6"/>
        <path fill="#6397bd" d="M70 133Q98 111 97 132Q80 149 70 133"/>
        <path fill="#183269" d="M69 130Q100 113 97 125Q76 135 69 130"/>
        <use href="#paper-eye" x="62" y="114"/>
        <path d="M48 101h1M54 98h1M55 106h1" stroke="#c2f6ff" stroke-width="3" stroke-linecap="round"/>
        <path class="whale-spout" d="M67 98Q65 75 46 79M68 98Q67 83 81 76M69 98Q75 82 92 87" fill="none" stroke="#18add6" stroke-linecap="round" stroke-width="4"/>
      </g>
    </g>
    <g class="paper-front">
      <path fill="#4c99b9" d="M22 195L30 148Q43 129 60 158Q78 183 97 143Q111 182 74 221Z"/>
      <path fill="#c6f8ff" d="M24 169Q30 140 51 151Q83 179 97 143Q94 183 56 166Q39 155 24 169"/>
      <use href="#sea-front"/>
    </g>
  </>
}

export function Octopus() {
  return <>
    <use class="paper-back" href="#sea-back"/>
    <g class="paper-front"><use href="#sea-front"/><use href="#paper-starfish"/></g>
    <g class="paper-sky">
      <g class="octopus-pulse">
        <g fill="none" stroke-linecap="round" stroke-width="6">
          <path class="octopus-arm" d="M64 122Q68 147 48 144T41 158M71 123Q84 137 96 121Q101 112 94 111" stroke="#007fb3"/>
          <path class="octopus-arm" d="M61 121Q32 135 49 109M67 123Q52 145 66 152Q80 157 77 149" stroke="#0acacb"/>
          <path class="octopus-arm" d="M65 123Q51 122 46 132M76 123Q97 136 81 146Q76 149 79 142" stroke="#0593b6"/>
          <path class="octopus-arm" d="M68 124Q56 156 41 141M72 123Q71 136 87 131Q102 131 95 144" stroke="#16ded4"/>
        </g>
        <path fill="#00cdd6" d="M68 129C34 122 40 81 66 83C99 81 99 136 68 129"/>
        <path fill="#00a6c7" d="M47 110Q41 83 70 83Q49 94 47 110"/>
        <circle cx="58" cy="98" r="5" fill="#0196bd"/><circle cx="70" cy="91" r="3" fill="#0196bd"/>
        <ellipse cx="69" cy="115" rx="7" ry="9" fill="#fff"/>
        <ellipse cx="84" cy="109" rx="6" ry="8" fill="#fff"/>
        <use href="#paper-eye" x="72" y="113"/><use href="#paper-eye" x="86" y="107"/>
      </g>
    </g>
    <g class="paper-sparks"><circle class="octopus-bubble" cx="91" cy="85" r="6" stroke="#28cce4" stroke-width="2" fill="#c6fffd"/></g>
  </>
}

export function Salmon() {
  return <>
    <g class="paper-back">
      <circle cx="68" cy="137" r="29" fill="#fff2be"/>
      <path d="M17 242Q41 175 60 195Q74 201 97 181L93 250Z" fill="#008d99"/>
      <path d="M29 217Q54 170 72 188T95 179Q86 209 63 198T29 217" fill="#52edd1"/>
    </g>
    <g class="paper-sky">
      <g class="salmon-jump">
        <path class="salmon-tail" fill="#202a79" d="M49 176Q50 188 38 205Q59 191 78 195Q70 184 54 175Z"/>
        <path d="M51 149L47 122Q53 119 69 132M61 164L67 173Q74 165 74 151" fill="#252f8a"/>
        <path d="M50 183Q32 156 58 130Q66 122 78 120L83 137Q81 150 62 159Q49 166 55 181Z" fill="#fa2035"/>
        <path d="M50 183Q44 162 62 153L81 137Q81 150 62 159Q49 166 55 181Z" fill="#b41033"/>
        <path d="M59 144Q53 142 49 157Q60 153 66 144Z" fill="#262979"/>
        <path d="M62 127Q74 116 87 114Q92 114 89 119L80 130L91 123Q90 135 77 143Q60 144 62 127Z" fill="#044f57"/>
        <path d="M67 127Q66 143 81 134Q67 148 67 127" fill="#26aca8"/>
        <circle cx="78" cy="124" r="4.8" fill="#ffcb52"/>
        <circle cx="79" cy="123.5" r="3.2" fill="#14152f"/>
        <circle cx="80" cy="122.5" r="1" fill="white"/>
      </g>
    </g>
    <g class="paper-front">
      <path d="M21 255Q36 195 61 210T97 196Q85 259 21 255" fill="#0056ae"/>
      <path d="M32 227Q37 192 67 207T96 191Q96 231 68 215T32 227" fill="#e0fffa"/>
      <path d="M42 246Q56 200 85 228Q58 219 42 246" fill="#0dc9b7"/>
    </g>
    <g class="paper-sparks" fill="#00b6c6">
      <path class="salmon-drop" d="M83 76Q98 86 90 90T83 76"/>
      <path class="salmon-spray" d="M53 189Q35 172 45 172T53 189M62 190Q69 167 73 177T62 190M73 194Q89 181 88 190T73 194"/>
    </g>
  </>
}

export function Beaver() {
  return <>
    <g class="paper-back">
      <circle cx="69" cy="144" r="28" fill="#ffb434"/>
      <path d="M24 201Q49 180 96 176V214H24Z" fill="#135178"/>
      <g class="beaver-tail">
        <path d="M67 174Q64 124 83 105C96 93 100 118 90 132Q76 155 78 174Z" fill="#292052"/>
        <path d="M76 126L91 115L75 130M73 139L87 129L74 142" fill="#100b27"/>
      </g>
    </g>
    <g class="paper-sky">
      <path d="M42 180Q34 146 64 139Q87 137 87 179Z" fill="#842815"/>
      <path d="M49 180Q40 154 62 147Q73 162 62 180Z" fill="#e7660b"/>
      <g class="beaver-head">
        <circle cx="65" cy="128" r="6.4" fill="#6a1912"/>
        <circle cx="65" cy="128" r="4" fill="#42121b"/>
        <path d="M39 140Q49 118 63 130Q84 152 58 157Q36 158 39 140" fill="#9c3016"/>
        <path d="M39 139Q49 129 61 144L70 147Q54 163 41 151Z" fill="#ed7317"/>
        <circle cx="53" cy="136" r="4.3" fill="#301024"/>
        <circle cx="52" cy="134.5" r="1.5" fill="white"/>
        <path d="M38 141Q39 137 46 140Q44 147 38 141" fill="#571322"/>
        <path d="M41 149L44 150V156H42ZM45 150L48 150L47 157H45Z" fill="#fff6db"/>
      </g>
    </g>
    <g class="paper-front">
      <path d="M29 180Q57 174 96 179Q69 201 27 190" fill="#16bade"/>
      <ellipse class="beaver-wave" cx="69" cy="182" rx="22" ry="3" fill="none" stroke="#a8f7fa" stroke-width="1.5"/>
      <g class="beaver-grab">
        <path d="M35 168L75 177" stroke="#ffe1a8" stroke-width="7"/>
        <ellipse cx="75" cy="177" rx="2.6" ry="3.6" fill="#ffad38"/>
        <path d="M43 167L48 168L46 171ZM59 170L62 171L59 176Z" fill="#694545"/>
        <path d="M75 174Q77 163 91 164Q87 177 75 174" fill="#c3e92a"/>
        <path d="M74 175L87 167L76 175Z" fill="#46881a"/>
        <path d="M44 161Q36 162 41 172L47 173Q49 161 44 161M60 164Q48 163 52 175L59 176Q62 169 68 168Z" fill="#531826"/>
      </g>
    </g>
  </>
}

export function Dolphin() {
  return <>
    <g class="paper-back">
      <circle cx="74" cy="151" r="21" fill="#ff995a"/>
      <path d="M15 153Q75 149 100 157V192L37 202Z" fill="#a450c2"/>
      <path d="M15 160L87 160L42 163ZM37 165L95 164L80 168Z" fill="#ff9098"/>
    </g>
    <g class="paper-sky">
      <g class="dolphin-arc">
        <path class="dolphin-tail" d="M83 153Q87 163 70 168Q79 171 86 165Q89 171 93 180Q98 170 88 161L86 151Z" fill="#04246b"/>
        <path d="M58 119Q72 107 82 114Q74 118 74 127" fill="#0c2876"/>
        <path d="M39 129Q43 117 57 117Q88 118 88 160Q74 133 53 135L31 135Q27 131 39 129Z" fill="#0367d1"/>
        <path d="M39 129Q46 115 64 118Q85 124 87 151Q79 126 55 124Z" fill="#00ddfe"/>
        <path d="M31 134L48 130Q71 127 87 160Q69 137 51 138Z" fill="#f9eeed"/>
        <path d="M54 133Q54 145 68 150Q64 137 54 133" fill="#112971"/>
        <circle cx="47" cy="127" r="2.4" fill="#0c1742"/>
        <circle cx="47.6" cy="126" r=".8" fill="white"/>
      </g>
    </g>
    <g class="paper-front">
      <path d="M25 206Q46 163 60 179Q76 190 97 171V226Z" fill="#047cd8"/>
      <path d="M27 196Q59 150 65 177Q53 170 53 187Q66 200 92 184Q83 224 27 196" fill="#00d9ee"/>
      <path d="M41 180Q57 158 65 177Q55 169 48 184Z" fill="white"/>
    </g>
    <g class="paper-sparks">
      <path class="dolphin-spray" d="M79 181Q60 160 69 161T79 181M82 180Q81 151 89 156T82 180M85 182Q91 168 96 170T85 182" fill="#5df3ff"/>
    </g>
  </>
}

export function Capybara() {
  return <>
    <g class="paper-back">
      <path d="M18 151Q53 126 94 153L91 188Q67 196 21 181Z" fill="#025c81"/>
      <path d="M29 148Q62 150 95 162L69 177L21 173Z" fill="#07cbd2"/>
      <path d="M48 149Q39 119 44 119T48 149M49 150Q48 110 54 112T49 150M47 150L33 123Q42 124 47 150" fill="#abce13"/>
    </g>
    <g class="paper-sky">
      <g class="capybara-sniff">
        <path d="M26 155Q31 139 48 138Q55 119 70 125L84 135L82 148L64 146L59 157Z" fill="#cb5b13"/>
        <path d="M41 153L52 135Q58 120 70 125L84 135L72 143L64 141L61 151Z" fill="#ffad38"/>
        <path d="M55 129C48 121 55 115 60 124L60 127" fill="#9c401c"/>
        <path d="M55 125Q52 118 58 124L59 127Z" fill="#fb9538"/>
        <path d="M75 136Q84 132 85 137L84 145Q84 150 74 147Z" fill="#863711"/>
        <circle cx="82" cy="138" r="1.6" fill="#401421"/>
        <circle cx="66" cy="131" r="2.4" fill="#401421"/>
        <circle cx="67" cy="130" r=".85" fill="white"/>
      </g>
    </g>
    <g class="paper-front">
      <path d="M21 150Q58 157 79 152Q50 165 21 157ZM49 170L93 168L59 173Z" fill="#67f4f9"/>
      <g class="capybara-lily">
        <ellipse cx="81" cy="158" rx="14" ry="3.8" fill="#bce514"/>
        <path d="M82 157Q73 158 71 149L79 152L83 146L86 152L93 149Q92 157 82 157" fill="#ff5494"/>
        <path d="M82 157Q75 155 76 150L80 153L82 148L85 153L90 150Q88 157 82 157" fill="#ffd3ed"/>
      </g>
    </g>
  </>
}

export function Egret() {
  return <>
    <g class="paper-back">
      <path d="M22 163Q58 155 93 166L83 196L26 203Z" fill="#046854"/>
      <path d="M33 178L87 174L68 181ZM48 189L79 186L64 190Z" fill="#26cec6"/>
      <path d="M43 190Q23 132 35 140L45 180L55 151Q58 160 43 190Z" fill="#a4d42a"/>
      <path d="M55 173L79 173L76 203L56 204Z" fill="#a55228"/>
      <path d="M55 173L66 174L62 201L55 194Z" fill="#ffac54"/>
      <ellipse cx="67" cy="173" rx="12" ry="3" fill="#ffd989"/>
    </g>
    <g class="paper-sky">
      <path d="M68 140L72 156L67 171L58 174L69 173L75 155L72 140Z" fill="#19253e"/>
      <path class="egret-step" d="M63 140L67 153L52 159L46 168L53 162L70 154L66 141Z" fill="#23395a"/>
      <path d="M42 112C50 100 70 110 57 123C43 137 60 136 65 130L90 147C78 147 68 147 55 142C35 134 56 122 56 116Q55 111 42 115Z" fill="#fffbef"/>
      <path d="M44 111L26 121L45 115L51 110Z" fill="#ffb81a"/>
      <circle cx="48" cy="111" r="1.65" fill="#152840"/>
      <g class="egret-wing">
        <path d="M60 135Q62 111 90 89L81 107L95 99L87 114L96 111Q86 148 60 135Z" fill="#fffdf1"/>
        <path d="M63 135Q70 119 83 110L76 121L90 116L79 128L91 125Q79 139 63 135Z" fill="#bbc5fb"/>
      </g>
    </g>
    <g class="paper-front">
      <path d="M24 196L95 192L76 205L32 209ZM71 183L93 180L79 186Z" fill="#08ae9a"/>
      <path d="M40 188L54 186L51 190ZM63 201L88 197L68 202Z" fill="#ffd04d"/>
    </g>
  </>
}

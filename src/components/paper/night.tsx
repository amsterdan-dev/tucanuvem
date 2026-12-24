export function Jaguar() {
  return <>
    <g class="paper-back">
      <use href="#mata:stem" transform="translate(40 256) rotate(21) scale(.57)" color="#43278d" fill="#6850bf"/>
      <path fill="#3f247d" d="M25 160Q92 147 96 182L79 252L25 273Z"/>
      <path fill="#9065ef" d="M29 164Q93 154 96 182Q85 166 32 174M43 196L84 191L62 201Z"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(27 267) rotate(33) scale(.42)" fill="#181447"/>
      <use href="#mata:palm" transform="translate(26 273) rotate(65) scale(.5)" fill="#563097"/>
    </g>
    <g class="paper-sky">
      <ellipse class="jaguar-ring" cx="68" cy="174" rx="14" ry="3" stroke="#ffb962" fill="none" stroke-width="2"/>
      <path d="M36 154Q39 130 57 141L84 135Q98 138 98 152Q92 156 82 153L57 154Q45 158 36 154Z" fill="#e7820f"/>
      <path d="M44 145l2 -2M89 144l2 2M94 150v1" stroke="#251627" stroke-width="4" stroke-linecap="round"/>
      <g class="jaguar-lap">
        <g fill="#5d302a" stroke="#1f1028" stroke-width="4">
          <circle cx="49" cy="111" r="9"/><circle cx="88" cy="111" r="9"/>
        </g>
        <path d="M45 136Q39 100 68 99Q96 100 93 135L78 149H58Z" fill="#ffb81f"/>
        <path fill="#231329" d="M59 123L67 138L48 129L47 121ZM79 123L71 138L90 129L91 121Z"/>
        <g class="jaguar-eyes">
          <ellipse fill="#fff9d4" cx="56" cy="127" rx="6" ry="5"/>
          <ellipse fill="#fff9d4" cx="81" cy="127" rx="6" ry="5"/>
          <use href="#paper-eye" x="58" y="128"/><use href="#paper-eye" x="79" y="128"/>
        </g>
        <path d="M51 116l1 -2M63 107l-3 4M74 107l3 4M68 116v2M85 115l2 2M49 135l2 3M87 137l2 -3"
          stroke="#251627" stroke-linecap="round" stroke-width="5"/>
        <path d="M68 139C46 128 48 153 68 152C88 153 90 128 68 139" fill="#fff5d4"/>
        <path d="M61 138Q69 135 76 138L69 145Z" fill="#201323"/>
        <path class="jaguar-drop" fill="#fd9170" d="M68 148Q60 160 68 160Q76 160 68 148"/>
      </g>
    </g>
  </>
}

export function Wolf() {
  return <>
    <g class="paper-back">
      <path fill="#6e366b" d="M22 220Q60 179 96 176L78 267L30 274Z"/>
      <use href="#mata:stem" transform="translate(32 263) rotate(16) scale(.42)" color="#391f64" fill="#422263"/>
      <use href="#mata:palm" transform="translate(37 267) rotate(41) scale(.58)" fill="#cf668d"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(23 274) rotate(24) scale(.59)" fill="#69227b"/>
      <use href="#mata:palm" transform="translate(19 266) rotate(68) scale(.55)" fill="#371955"/>
    </g>
    <g class="paper-sky">
      <path d="M67 145L63 212M78 153L75 209" stroke="#261432" stroke-width="7"/>
      <path fill="#f46816" d="M61 121L77 109L93 143L96 185Q65 188 60 156L53 130Z"/>
      <path fill="#ffeed6" d="M54 130L62 143L69 169L61 161L59 168Z"/>
      <path fill="#2f173c" d="M75 110Q89 115 94 131L84 125L97 145L87 141L94 158L78 143Z"/>
      <circle fill="#ffbc44" cx="74" cy="77" r="8"/>
      <g class="wolf-howl">
        <path fill="#ee490a" d="M57 119L62 89L73 105L88 92Q91 107 82 122Z"/>
        <path fill="#ffab80" d="M73 111L85 98Q86 106 81 113Z"/>
        <path fill="#ff7212" d="M82 112L65 134L43 122L56 117L64 106Z"/>
        <path fill="#fff2e5" d="M43 122L59 123L70 130L54 143L54 135Z"/>
        <path fill="#231332" d="M42 120L52 117L49 125ZM48 126L61 127L49 131Z"/>
        <use href="#paper-eye" x="64" y="116"/>
      </g>
      <path class="wolf-echo" d="M42 101Q47 95 54 95M39 95Q44 88 54 87" fill="none" stroke-linecap="round" stroke="#fb634b" stroke-width="3"/>
    </g>
  </>
}

export function Owl() {
  return <>
    <use class="paper-back" href="#night-back"/>
    <use class="paper-front" href="#night-front"/>
    <g class="paper-sky">
      <use href="#paper-branch" y="16"/>
      <path fill="#d18447" d="M47 164L49 123Q68 110 88 124L92 158L82 151Q77 164 55 157Z"/>
      <ellipse cx="68" cy="141" rx="14" ry="18" fill="#ffefd7"/>
      <path d="M60 164l2 -6M71 161l2 -6" stroke="#f7990e" stroke-width="5" stroke-linecap="round"/>
      <path d="M63 144v2M73 142v2M68 150v2" stroke="#c88746" stroke-width="3" stroke-linecap="round"/>
      <g class="owl-tilt">
        <circle cx="68" cy="110" r="26" fill="#a4643f"/>
        <circle cx="69" cy="111" r="24" fill="#ffd289"/>
        <path fill="#fffaf1" d="M68 99C44 76 31 122 68 134C105 122 91 76 68 99"/>
        <g class="owl-blink">
          <use href="#paper-eye" transform="translate(57 111) scale(1.92)"/>
          <use href="#paper-eye" transform="translate(79 111) scale(1.92)"/>
        </g>
        <path fill="#ffac18" d="M62 118L68 115L74 118L68 126Z"/>
      </g>
    </g>
    <g class="paper-sparks">
      <use href="#mata:star" x="48" y="79" fill="#ffb600"/>
      <use href="#mata:star" x="91" y="134" fill="#ffb600"/>
    </g>
  </>
}

export function Anteater() {
  return <>
    <g class="paper-back">
      <use href="#paper-moon" transform="translate(30 20) scale(.58)"/>
      <path fill="#6050be" d="M23 205Q53 111 82 205L93 243L30 263Z"/>
      <path fill="#39318a" d="M34 252L57 166Q73 163 93 243Z"/>
    </g>
    <g class="paper-front">
      <use href="#mata:palm" transform="translate(24 272) rotate(57) scale(.61)" fill="#2c2878"/>
      <use href="#mata:palm" transform="translate(21 270) rotate(82) scale(.49)" fill="#5638b8"/>
    </g>
    <g class="paper-sky">
      <path class="anteater-tail" fill="#28216b" d="M75 141Q76 82 99 104Q86 109 97 125Q110 153 77 153Z"/>
      <path fill="#ae5f1d" d="M57 127Q80 104 90 134L88 161L80 156L78 141L64 160L57 158Z"/>
      <path fill="#fff6db" d="M79 119L60 153L54 137Z"/>
      <path fill="#151338" d="M74 125L64 156L54 143Z"/>
      <g class="anteater-sniff">
        <path fill="#d38a32" d="M66 121Q49 118 43 161L49 159Q55 144 66 141Z"/>
        <circle cx="62" cy="126" r="5" fill="#894118"/>
        <use href="#paper-eye" x="54" y="134"/>
        <circle cx="45" cy="160" r="3" fill="#221638"/>
      </g>
      <path class="ant-trail" d="M46 186l1 -2M53 176l1 -1M62 170h2" stroke="#1d0d3e" stroke-width="4" stroke-linecap="round"/>
    </g>
  </>
}

export function Fox() {
  return <>
    <use class="paper-back" href="#night-back"/>
    <g class="paper-front">
      <use href="#night-front"/>
      <path d="M22 246Q48 227 97 245Q85 270 28 271Z" fill="#bec8fa"/>
      <path d="M22 246Q48 227 97 245L75 258L39 249Z" fill="#fffaff"/>
    </g>
    <g class="paper-sky">
      <path fill="#c3cdf1" stroke="#6e70a4" stroke-width="2" d="M41 153Q46 119 71 115Q96 144 82 175L40 170Z"/>
      <g class="fox-listen">
        <path fill="#fff" stroke="#7379a6" stroke-width="2" d="M45 118L50 89L63 102L78 89L80 114L98 120L78 130L62 144Z"/>
        <path fill="#bbc3ec" d="M51 108L53 96L59 105ZM68 105L76 97L76 109ZM48 122L58 124L64 140Z"/>
        <use href="#paper-eye" x="73" y="116"/><circle cx="96" cy="120" r="3.2" fill="#0e153a"/>
      </g>
      <g class="fox-tail">
        <path fill="#fff" stroke="#8187b5" stroke-width="2" d="M43 150Q55 167 74 153Q89 141 96 151Q91 184 55 181Q31 176 43 150"/>
        <path fill="#e2e4fa" d="M41 167Q56 181 84 164Q56 191 41 167"/>
      </g>
      <g class="fox-leaf"><use href="#paper-leaf" transform="translate(83 98) scale(.67)" color="#ff6912"/></g>
    </g>
  </>
}

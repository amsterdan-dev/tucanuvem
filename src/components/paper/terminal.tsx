export function Pelican() {
  return <>
    <g class="paper-back">
      <path fill="#5669fe" d="M30 178L50 162L63 167L76 151L94 175L93 194L36 201Z"/>
      <path fill="#095fbe" d="M24 170Q55 182 94 167L96 194L40 215Z"/>
      <path fill="#803946" d="M37 157H55L53 192L38 194Z"/>
      <path fill="#d36737" d="M37 158H44L42 188L38 194Z"/>
      <ellipse fill="#ffcb72" cx="46" cy="157" rx="9" ry="3"/>
    </g>
    <g class="paper-sky">
      <g class="pelican-glide">
        <path fill="#ff8412" d="M61 135L50 151L44 150L39 156L52 155L68 139L70 142L60 153L54 152L51 156H63L79 140Z"/>
        <path fill="#edf4ff" d="M51 113Q58 103 62 113C68 126 49 124 60 133L73 123L93 143C75 139 63 155 49 136C42 125 60 120 51 113"/>
        <path fill="#ffaf16" d="M59 115L19 133Q22 120 51 110Z"/>
        <path class="pelican-pouch" fill="#fa613d" d="M20 133L56 114Q53 142 20 133"/>
        <circle fill="#fff7e3" cx="52" cy="111" r="7"/>
        <use href="#paper-eye" transform="translate(50 112) scale(.76)"/>
        <path fill="#1a255e" d="M63 136Q73 118 84 90L85 105L96 94L93 112L98 111Q92 134 73 139Z"/>
        <path fill="#cbd6ff" d="M63 136Q69 116 85 106L81 116L94 111L84 126L94 123Q78 142 63 136"/>
      </g>
    </g>
    <g class="paper-front">
      <path fill="#00c8c1" d="M23 184Q42 169 60 180T96 179L87 203L48 207Z"/>
      <path fill="#8efff4" d="M23 184Q42 169 60 180Q77 189 95 178Q80 194 58 184Q42 176 23 184"/>
      <path class="pelican-spray" fill="#ecffff" d="M33 170Q21 150 27 150Q32 150 33 170M30 174Q13 164 20 162Q23 161 30 174M61 172Q65 151 70 158Q72 162 61 172"/>
    </g>
  </>
}

export function Gecko() {
  return <>
    <g class="paper-back">
      <path fill="#661651" d="M21 167Q39 106 94 95L96 195L35 218Z"/>
      <path fill="#b93575" d="M31 157Q47 111 94 95Q48 101 31 157M46 194Q81 156 96 160L96 174Q72 173 46 194"/>
      <g class="gecko-track" fill="#411044">
        <path d="M45 176l-2-5 5 3 3-6 1 6 5-1-8 8ZM65 165l-2-6 5 3 3-6 1 6 5-1-8 8Z"/>
      </g>
    </g>
    <g class="paper-sky">
      <g class="gecko-dash">
        <path class="gecko-tail" fill="#c0ee2a" d="M52 148C39 170 43 177 60 180C79 184 85 198 40 210C77 194 71 188 54 185C29 181 32 160 49 146Z"/>
        <path stroke="#03bdb1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M57 136L43 127L38 112M70 126L80 138L89 130M45 152L37 142L30 156M53 152L68 149L66 164" fill="none"/>
        <path fill="#c0ee2a" d="M44 151Q47 130 60 125Q63 108 76 105Q93 100 92 110Q88 121 76 122Q70 142 54 154Q42 164 44 151"/>
        <path fill="#16c1a7" d="M48 153Q62 145 76 122Q72 142 52 156Z"/>
        <g fill="#05abac">
          <circle cx="59" cy="134" r="3"/><circle cx="69" cy="121" r="2.4"/><circle cx="52" cy="143" r="1.9"/>
        </g>
        <g stroke="#daf534" stroke-linecap="round" stroke-width="2.6" fill="none">
          <path d="M38 112l-6-1m6 1-2-6m2 6 4-5M89 130l-2-5m2 5 5-5m-5 5 5 2M30 156l-6 1m6-1-2 6m2-6 4 4M66 164l-6 3m6-3 1 6m-1-6 6 1"/>
        </g>
        <circle cx="80" cy="111" r="5" fill="#ffb300"/>
        <ellipse cx="81" cy="111" rx="1.7" ry="4" fill="#2b0d42"/>
      </g>
    </g>
    <path class="paper-front" fill="#193065" d="M30 199L15 182Q32 186 37 208L37 189L48 217Z"/>
  </>
}

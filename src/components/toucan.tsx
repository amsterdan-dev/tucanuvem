// Both poses use the same two curves, relative to the centre of the eye.
export const toucanLids = {
  open: 'M-24 0C-24 -32 24 -32 24 0C24 32 -24 32 -24 0Z',
  closed: 'M-24 0C-12 9 12 9 24 0C12 9 -12 9 -24 0Z',
}

// The perch and the bird share the landscape's 1440 × 480 coordinates.
export function Toucan() {
  return (
    <g class="perch">
      <defs>
        <linearGradient id="bill" x2=".18" y2="1">
          <stop stop-color="#ffed41"/><stop offset=".52" stop-color="#ffb20c"/><stop offset="1" stop-color="#ff771b"/>
        </linearGradient>
        <linearGradient id="breast" x2=".38" y2="1">
          <stop stop-color="#fffef4"/><stop offset=".67" stop-color="#fff3d2"/><stop offset="1" stop-color="#ffbd7e"/>
        </linearGradient>
        <linearGradient id="blue-wing" x2=".52" y2="1">
          <stop stop-color="#388cff"/><stop offset=".51" stop-color="#304ad3"/><stop offset="1" stop-color="#211873"/>
        </linearGradient>
      </defs>
      <path fill="#130f36" d="M860 490Q942 406 1144 377T1490 250V504H1285L1337 360Q1307 375 1154 405T942 490Z"/>
      <path fill="#673459" d="M861 489Q929 408 1134 375Q1366 336 1477 245Q1381 350 1173 380Q998 411 861 489"/>
      <path fill="#32204e" d="M915 459Q1050 397 1165 397Q1244 382 1306 357Q1226 379 1160 389Q1048 387 915 459"/>
      <path fill="#130f36" d="M1325 353Q1288 336 1271 291Q1300 329 1357 334"/>
      <g class="toucan">
        <g class="tail">
          <path fill="#111035" d="M1089 350Q1114 303 1173 352C1222 389 1275 432 1322 486Q1289 485 1257 462L1283 510C1217 480 1128 385 1089 350Z"/>
          <path fill="#3839a5" d="M1115 334Q1183 331 1322 486Q1237 408 1124 378Z"/>
          <path fill="#212572" d="M1113 361Q1226 417 1283 510Q1228 458 1113 361"/>
          <path fill="#ff354f" d="M1093 352L1124 323Q1183 353 1209 395Q1175 370 1142 374L1167 406Z"/>
        </g>

        {/* A continuous outline joins the closed bill, crown, back and chest. */}
        <g class="toucan-body">
          <path fill="#6155ce" d="M1045 355L1061 395L1075 393L1067 353M1101 344L1120 383L1135 381L1125 340"/>
          <path fill="#12133c" d="M773 188C775 148 800 116 838 103Q856 96 877 96C920 96 958 115 987 137C1006 118 1028 108 1056 108C1117 108 1144 152 1150 205C1155 258 1187 309 1219 351C1178 336 1150 357 1113 373C1036 406 955 367 955 296Q955 268 969 243Q849 216 789 182Z"/>
          <path fill="#303880" d="M987 137Q1015 108 1056 108Q1110 108 1134 151C1096 115 1045 115 1011 144Z"/>
          <path fill="#ff4053" d="M976 348Q1018 376 1082 350L1112 372Q1031 404 976 348"/>
          <path fill="url(#breast)" d="M985 163C1016 129 1066 119 1080 161C1094 203 1058 210 1075 251L1113 321C1083 374 1036 378 993 354C952 330 950 283 969 243Z"/>
          <path fill="#ffe1ae" d="M969 243L973 214Q1015 227 1043 210Q1028 242 963 261Z"/>
          <path fill="#ff7430" d="M785 176Q862 161 978 214L969 243Q849 216 785 176"/>
          <path fill="#f43e3b" d="M817 193Q901 218 973 228L969 243Q861 216 817 193"/>
          <path fill="url(#bill)" d="M773 188Q801 130 838 103Q856 96 877 96C920 96 958 115 984 140L972 216Q851 160 773 188"/>
          <path fill="#fff35f" d="M838 103Q856 96 877 96C920 96 958 115 984 140L982 154Q904 97 838 110Z"/>
          <path fill="#ff7021" d="M773 188Q869 145 978 175L972 216Q851 160 773 188"/>
          <path fill="#ec3944" d="M811 178Q904 163 975 196L972 216Q890 178 811 178"/>
          <path fill="#27153d" d="M773 188Q854 157 972 210L980 137L990 140L973 226L971 218Q850 164 773 188"/>
          <path fill="#151637" d="M773 188C775 148 800 116 838 103C869 105 875 149 845 161C826 169 799 166 773 188"/>
          <path fill="#41499c" d="M773 188C775 148 800 116 838 103Q851 104 858 115Q796 115 773 188"/>
          <ellipse cx="953" cy="143" rx="8" ry="3.4" transform="rotate(23 953 143)" fill="#cb551c"/>
          <path stroke="#776bf1" stroke-linecap="round" stroke-width="11" d="M1073 391q-32 -17 -33 17M1067 392q-14 -5 -11 12M1129 381q-26 -16 -29 11M1137 380q-19 -8 -19 10"/>
          <path stroke="#54b2ff" stroke-linecap="round" stroke-width="11" d="M1041 403q3 -19 20 -15M1056 400q1 -13 13 -11M1102 386q5 -14 16 -11M1119 385q3 -11 15 -8"/>
        </g>

        <g class="wing">
          <path fill="url(#blue-wing)" d="M1046 307C1046 236 1112 213 1154 259C1181 288 1205 334 1242 364Q1198 362 1161 341L1194 369C1110 377 1046 365 1046 307"/>
          <path fill="#58aaff" d="M1046 307C1046 236 1112 213 1154 259C1115 227 1059 253 1046 307"/>
          <path fill="#202588" d="M1060 339C1107 251 1155 286 1194 329Q1214 351 1242 364C1171 356 1139 286 1060 339"/>
          <path fill="#3747c5" d="M1060 339Q1104 301 1144 329L1194 369Q1126 358 1060 339"/>
          <path fill="#191958" d="M1100 353Q1143 353 1194 369Q1131 374 1100 353"/>
        </g>

        <g class="eye" transform="translate(1031 178)">
          <circle r="31" fill="#25dfd0"/>
          <path fill="#10b7bf" d="M-31 0A31 31 0 0 0 31 0Q0 44 -31 0"/>
          <path d="M-21 1Q0 13 21 1" stroke="#111335" stroke-width="4" stroke-linecap="round"/>
          <clipPath id="toucan-lids">
            <path d={toucanLids.open}/>
          </clipPath>
          <g clip-path="url(#toucan-lids)">
            <circle r="25" fill="#ffc521"/>
            <g class="pupil">
              <circle cx="-5" r="16" fill="#111335"/>
              <circle cx="-11" cy="-7" r="5" fill="#fff"/>
              <circle cx="1" cy="6" r="2.5" fill="#9befff"/>
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

// Coordinates in the canopy's 1440 × 480 frame. Each hinge is local to the bird.
export function Toucan() {
  return (
    <g class="perch">
      <defs>
        <linearGradient id="bill" x2=".24" y2="1">
          <stop stop-color="#fff257"/><stop offset=".55" stop-color="#ffb416"/><stop offset="1" stop-color="#ff6921"/>
        </linearGradient>
        <linearGradient id="breast" x2=".45" y2="1">
          <stop stop-color="#fffef1"/><stop offset=".62" stop-color="#fff3cd"/><stop offset="1" stop-color="#ffb973"/>
        </linearGradient>
        <linearGradient id="blue-wing" x2=".6" y2=".8">
          <stop stop-color="#3074ff"/><stop offset=".52" stop-color="#2940be"/><stop offset="1" stop-color="#171858"/>
        </linearGradient>
      </defs>
      <path fill="#130f36" d="M860 490Q942 406 1144 377T1490 250V504H1285L1337 360Q1307 375 1154 405T942 490Z"/>
      <path fill="#673459" d="M861 489Q929 408 1134 375Q1366 336 1477 245Q1381 350 1173 380Q998 411 861 489"/>
      <path fill="#32204e" d="M915 459Q1050 397 1165 397Q1244 382 1306 357Q1226 379 1160 389Q1048 387 915 459"/>
      <path fill="#130f36" d="M1325 353Q1288 336 1271 291Q1300 329 1357 334"/>
      <g class="toucan">
        <g class="tail">
          <path fill="#110f38" d="M1099 326Q1198 362 1322 486L1274 510L1129 404L1063 361Z"/>
          <path fill="#30399f" d="M1117 342Q1201 368 1319 482Q1221 410 1125 387"/>
          <path fill="#252076" d="M1119 365L1286 498L1221 486L1088 367"/>
          <path fill="#ff4150" d="M1073 371L1092 329L1176 389Q1118 363 1073 371"/>
        </g>
        <path fill="#7859df" d="M1048 346L1064 397L1080 395L1073 341M1109 333L1124 384L1141 380L1138 331"/>
        <path fill="#121239" d="M984 186C1001 100 1095 93 1133 167C1159 223 1130 225 1182 295L1230 377Q1172 347 1119 365C1025 411 931 360 966 263Z"/>
        <path fill="url(#breast)" d="M1003 164C992 214 971 228 961 268C946 339 1005 387 1085 373C1015 343 1092 279 1057 232C1030 196 1081 169 1003 164"/>
        <path fill="#ff9c29" d="M968 329Q996 368 1058 351L1086 373Q1009 390 968 329"/>
        <path fill="#fc3748" d="M990 355Q1026 377 1068 365L1091 375Q1034 392 990 355"/>
        <g class="wing">
          <path fill="url(#blue-wing)" d="M1062 351C998 275 1105 197 1157 266Q1186 303 1240 369Q1198 368 1164 349Q1177 361 1197 374C1133 375 1092 385 1062 351"/>
          <path fill="#498fff" d="M1046 310C1035 235 1120 208 1157 266Q1108 211 1046 310"/>
          <path fill="#192474" d="M1085 303Q1127 241 1178 308L1236 368Q1186 352 1148 318Q1168 358 1197 374Q1135 365 1085 303"/>
          <path fill="#3138ae" d="M1070 328Q1087 291 1131 312L1180 372Q1115 376 1070 328"/>
          <path fill="#171550" d="M1089 362Q1143 359 1197 374Q1123 383 1089 362"/>
        </g>
        <g class="bird-head">
          <path fill="#131336" d="M968 165C991 118 1034 102 1073 113Q1106 121 1128 156Q1154 199 1123 236L1049 238L977 221Z"/>
          <path fill="#394191" d="M976 153Q1036 76 1109 133Q1041 95 976 153"/>
          <path fill="#fff9e6" d="M979 170Q1028 119 1063 159C1099 202 1041 211 1061 241L979 279L970 227Z"/>
          <path fill="#ffecd0" d="M972 220L1017 214Q993 250 974 254Z"/>
          <g class="eye">
            <circle cx="1031" cy="178" r="31" fill="#25dfd0"/>
            <circle cx="1031" cy="178" r="24" fill="#ffc521"/>
            <g class="pupil">
              <circle cx="1026" cy="177" r="16" fill="#111335"/>
              <circle cx="1020" cy="170" r="5.3" fill="#fff"/>
              <circle cx="1031" cy="184" r="2.7" fill="#9befff"/>
            </g>
          </g>
          <g class="lower-bill">
            <path d="M985 222Q884 189 793 198Q875 238 967 250Z" fill="#ff7723"/>
            <path d="M983 223Q905 214 793 198Q887 223 976 240Z" fill="#d93342"/>
          </g>
          <path d="M775 173C787 90 911 82 997 148L982 230Q871 169 775 173" fill="#241634"/>
          <path d="M773 174C787 85 910 79 991 148L977 222Q875 165 773 174" fill="url(#bill)"/>
          <path d="M783 148Q863 44 991 148L988 163Q869 79 783 148" fill="#ffe246"/>
          <path d="M811 169Q891 152 984 183L977 222Q878 174 811 169" fill="#ff7025"/>
          <path d="M809 168Q897 161 980 202L977 222Q885 173 809 168" fill="#ea3840"/>
          <path d="M773 174Q778 132 832 111C876 105 893 147 850 157Q799 159 773 174" fill="#171739"/>
          <path d="M773 174Q775 128 832 111Q850 108 859 116Q803 117 773 174" fill="#38419b"/>
          <ellipse cx="958" cy="146" rx="8" ry="3.6" transform="rotate(25 958 146)" fill="#cb571a"/>
        </g>
      </g>
      <g fill="none" stroke-linecap="round" stroke-width="11">
        <path stroke="#776bf1" d="M1073 391q-32 -17 -33 17M1067 392q-14 -5 -11 12M1129 381q-26 -16 -29 11M1137 380q-19 -8 -19 10"/>
        <path stroke="#54b2ff" d="M1041 403q3 -19 20 -15M1056 400q1 -13 13 -11M1102 386q5 -14 16 -11M1119 385q3 -11 15 -8"/>
      </g>
      <g class="berry">
        <path fill="#59dd9b" d="M744 156Q716 151 719 129Q742 138 744 156"/>
        <path d="M741 161Q746 150 751 148" fill="none" stroke-width="3" stroke="#192c49"/>
        <circle fill="#ff385d" cx="740" cy="169" r="15"/>
        <path fill="#ba205b" d="M726 173Q739 179 754 166Q751 186 738 184Q729 182 726 173"/>
        <circle fill="#ffbea4" cx="736" cy="163" r="4"/>
      </g>
    </g>
  )
}

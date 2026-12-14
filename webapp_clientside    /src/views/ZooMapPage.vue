<template>
  <div class="zoo-map-page">
    <main id="park-map" class="map-screen" :class="{ 'tour-active': tourActive, 'scene-open': selectedZone, 'arrival-active': arrivalActive }">
      <header class="map-hud">
        <div class="map-brand"><span class="brand-mark">H</span><span><strong>HAPPYZOO</strong><small>WILD WORLD ATLAS</small></span></div>
        <div class="map-hud-title"><span>YOUR ADVENTURE STARTS HERE</span><h1>Choose a world</h1></div>
        <div class="map-hud-actions">
          <div class="map-live" :class="{ offline: loadError }" :title="loadError || 'Live animal and food data'"><span></span>{{ loading ? 'CONNECTING' : loadError ? 'OFFLINE' : 'LIVE DATA' }}</div>
          <button class="tour-button" type="button" @click="playTour">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17.5 9.5 13l3 2 7.5-8M14 7h6v6" /></svg>
            <span>{{ tourActive ? 'Tour in progress' : 'Fly through the park' }}</span>
          </button>
        </div>
      </header>

      <div class="map-hint"><span></span> Select a numbered habitat to enter</div>

      <div class="map-canvas">
            <svg class="park-illustration" viewBox="0 0 1000 640" preserveAspectRatio="none" role="img" aria-label="Illustrated park paths, gardens, and habitats">
              <defs>
                <radialGradient id="park-ground" cx="50%" cy="42%" r="78%">
                  <stop offset="0" stop-color="#dce7bd" />
                  <stop offset=".56" stop-color="#b5ca9d" />
                  <stop offset="1" stop-color="#617e61" />
                </radialGradient>
                <linearGradient id="habitat-ocean" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d8f0eb" /><stop offset=".48" stop-color="#b1dedc" /><stop offset="1" stop-color="#78b6c1" /></linearGradient>
                <linearGradient id="habitat-savannah" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fae9bb" /><stop offset=".48" stop-color="#edcf88" /><stop offset="1" stop-color="#c79f58" /></linearGradient>
                <linearGradient id="habitat-jungle" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dceaba" /><stop offset=".48" stop-color="#bad496" /><stop offset="1" stop-color="#7e9f71" /></linearGradient>
                <linearGradient id="habitat-desert" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8e0bc" /><stop offset=".48" stop-color="#e8be90" /><stop offset="1" stop-color="#c68f68" /></linearGradient>
                <linearGradient id="habitat-arctic" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#edf5ef" /><stop offset=".48" stop-color="#c8e2e5" /><stop offset="1" stop-color="#91bdc9" /></linearGradient>
                <linearGradient id="habitat-outback" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4daba" /><stop offset=".48" stop-color="#dfb08c" /><stop offset="1" stop-color="#bb7e68" /></linearGradient>
                <linearGradient id="habitat-mountain" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eef0e9" /><stop offset=".48" stop-color="#cbd9d9" /><stop offset="1" stop-color="#98adb4" /></linearGradient>
                <linearGradient id="habitat-rainforest" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dfedbe" /><stop offset=".48" stop-color="#bbd697" /><stop offset="1" stop-color="#86a772" /></linearGradient>
                <linearGradient id="habitat-wetlands" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9eee0" /><stop offset=".48" stop-color="#acd5ca" /><stop offset="1" stop-color="#76aaa0" /></linearGradient>
                <linearGradient id="habitat-farm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1f0c9" /><stop offset=".48" stop-color="#d7df9e" /><stop offset="1" stop-color="#9fb45f" /></linearGradient>
                <linearGradient id="park-river" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a9e0db" /><stop offset=".48" stop-color="#78c3c6" /><stop offset="1" stop-color="#579cab" /></linearGradient>
                <pattern id="park-grain" width="38" height="38" patternUnits="userSpaceOnUse">
                  <circle cx="7" cy="8" r="1.2" fill="#6e8c6b" opacity=".24" />
                  <circle cx="29" cy="26" r="1.5" fill="#f9f4dc" opacity=".7" />
                  <path d="M4 31 Q12 27 19 31" fill="none" stroke="#708b6b" stroke-width=".8" opacity=".18" />
                </pattern>
                <pattern id="park-topography" width="190" height="150" patternUnits="userSpaceOnUse">
                  <path d="M-24 48 C10 12 70 11 108 37 S171 65 209 25 M-28 58 C11 24 68 23 105 48 S168 76 212 36 M-25 68 C12 37 66 36 101 59 S165 87 210 47" fill="none" stroke="#f7f2d9" stroke-width="1.2" opacity=".38" />
                  <path d="M14 128 C42 101 86 99 118 119 S167 139 192 115" fill="none" stroke="#536f55" stroke-width="1" opacity=".22" />
                </pattern>
                <pattern id="texture-ocean" width="86" height="58" patternUnits="userSpaceOnUse"><path d="M-12 16q17-13 34 0t34 0 34 0M-12 30q17-13 34 0t34 0 34 0M-12 44q17-13 34 0t34 0 34 0" fill="none" stroke="#347e8d" stroke-width="2" opacity=".42" /><circle cx="18" cy="8" r="2" fill="#fff" opacity=".46" /></pattern>
                <pattern id="texture-savannah" width="72" height="66" patternUnits="userSpaceOnUse"><path d="M13 57q0-17 8-27m-8 17-8-9m8 15 10-10m23 14q0-20 9-31m-9 20-8-8m8 14 10-10" fill="none" stroke="#a77d37" stroke-width="2" opacity=".42" /><circle cx="57" cy="13" r="3" fill="#fff7d3" opacity=".6" /></pattern>
                <pattern id="texture-jungle" width="82" height="70" patternUnits="userSpaceOnUse"><path d="M14 48C15 29 24 18 42 17c0 18-10 30-28 31Zm0 0 22-24M55 65c1-14 8-23 21-24 0 14-8 23-21 24Zm0 0 14-17" fill="none" stroke="#47794d" stroke-width="2" opacity=".42" /></pattern>
                <pattern id="texture-desert" width="92" height="66" patternUnits="userSpaceOnUse"><path d="M-10 36q22-23 46 0t46 0m-92 14q22-23 46 0t46 0m-66-36q18-17 36 0" fill="none" stroke="#a86f43" stroke-width="2" opacity=".38" /><circle cx="68" cy="12" r="3" fill="#fff4d9" opacity=".6" /></pattern>
                <pattern id="texture-arctic" width="76" height="70" patternUnits="userSpaceOnUse"><path d="m9 52 17-27 11 16 11-17 19 28H9Zm17-27 7 11 8-12m-27 34 12-6m21 0 12 5" fill="none" stroke="#568a9a" stroke-width="2" opacity=".4" /></pattern>
                <pattern id="texture-outback" width="94" height="72" patternUnits="userSpaceOnUse"><path d="M-8 50q18-30 38-15t37-3q13-12 33-3m-100 31q22-25 44-10t50-5" fill="none" stroke="#9b5b46" stroke-width="2.5" opacity=".38" /><circle cx="20" cy="14" r="3" fill="#fff1dc" opacity=".52" /></pattern>
                <pattern id="texture-mountain" width="88" height="74" patternUnits="userSpaceOnUse"><path d="m8 56 21-34 13 20 12-26 28 40H8Zm20-34 5 9 5-9m12-6 7 13 6-13" fill="none" stroke="#71868b" stroke-width="2" opacity=".42" /></pattern>
                <pattern id="texture-rainforest" width="78" height="68" patternUnits="userSpaceOnUse"><path d="M10 56C11 37 20 25 37 23c0 17-9 30-27 33Zm0 0 22-27m16 54c1-13 8-22 21-23 0 13-8 22-21 23Zm0 0 13-17" fill="none" stroke="#47764a" stroke-width="2" opacity=".42" /></pattern>
                <pattern id="texture-wetlands" width="86" height="58" patternUnits="userSpaceOnUse"><path d="M-10 22q17-9 34 0t34 0 34 0m-102 18q17-9 34 0t34 0 34 0" fill="none" stroke="#438b7f" stroke-width="2" opacity=".4" /><ellipse cx="60" cy="12" rx="8" ry="3" fill="none" stroke="#438b7f" stroke-width="1.6" opacity=".38" /></pattern>
                <pattern id="texture-farm" width="74" height="62" patternUnits="userSpaceOnUse"><path d="M-8 54q19-19 38 0t38 0m-76-11q19-19 38 0t38 0m-76-11q19-19 38 0t38 0" fill="none" stroke="#778b45" stroke-width="2" opacity=".38" /></pattern>
                <clipPath id="clip-ocean"><use href="#shape-ocean" /></clipPath>
                <clipPath id="clip-savannah"><use href="#shape-savannah" /></clipPath>
                <clipPath id="clip-jungle"><use href="#shape-jungle" /></clipPath>
                <clipPath id="clip-desert"><use href="#shape-desert" /></clipPath>
                <clipPath id="clip-arctic"><use href="#shape-arctic" /></clipPath>
                <clipPath id="clip-outback"><use href="#shape-outback" /></clipPath>
                <clipPath id="clip-mountain"><use href="#shape-mountain" /></clipPath>
                <clipPath id="clip-rainforest"><use href="#shape-rainforest" /></clipPath>
                <clipPath id="clip-wetlands"><use href="#shape-wetlands" /></clipPath>
                <clipPath id="clip-farm"><use href="#shape-farm" /></clipPath>
              </defs>
              <rect width="1000" height="640" fill="url(#park-ground)" />
              <rect width="1000" height="640" fill="url(#park-grain)" opacity=".54" />
              <rect width="1000" height="640" fill="url(#park-topography)" opacity=".48" />

              <!-- Les formes colorées gardent les dix habitats fixes. -->
              <g class="habitat-shadows" aria-hidden="true">
                <use href="#shape-ocean" transform="translate(0 5)" /><use href="#shape-savannah" transform="translate(0 5)" />
                <use href="#shape-jungle" transform="translate(0 5)" /><use href="#shape-desert" transform="translate(0 5)" />
                <use href="#shape-arctic" transform="translate(0 5)" /><use href="#shape-outback" transform="translate(0 5)" />
                <use href="#shape-mountain" transform="translate(0 5)" /><use href="#shape-rainforest" transform="translate(0 5)" />
                <use href="#shape-wetlands" transform="translate(0 5)" /><use href="#shape-farm" transform="translate(0 5)" />
              </g>
              <g class="habitat-shapes">
              <path id="shape-ocean" d="M65 92 Q105 52 190 69 Q258 76 274 137 Q282 194 228 218 Q143 243 83 199 Q48 160 65 92Z" fill="url(#habitat-ocean)" />
              <path id="shape-savannah" d="M303 74 Q368 51 441 76 Q498 105 477 176 Q464 220 394 218 Q321 222 294 175 Q274 119 303 74Z" fill="url(#habitat-savannah)" />
              <path id="shape-jungle" d="M535 70 Q606 42 699 75 Q762 99 755 165 Q745 215 675 221 Q591 230 547 188 Q506 135 535 70Z" fill="url(#habitat-jungle)" />
              <path id="shape-desert" d="M799 228 Q842 198 917 229 Q966 253 953 318 Q943 366 882 373 Q820 377 789 337 Q763 282 799 228Z" fill="url(#habitat-desert)" />
              <path id="shape-arctic" d="M69 345 Q110 309 182 328 Q239 352 227 417 Q217 473 155 479 Q89 480 61 434 Q38 383 69 345Z" fill="url(#habitat-arctic)" />
              <path id="shape-outback" d="M281 443 Q334 405 412 429 Q463 451 451 518 Q439 570 373 580 Q309 581 277 536 Q254 483 281 443Z" fill="url(#habitat-outback)" />
              <path id="shape-mountain" d="M514 333 Q559 298 636 321 Q690 345 681 407 Q671 461 608 467 Q548 468 515 429 Q490 380 514 333Z" fill="url(#habitat-mountain)" />
              <path id="shape-rainforest" d="M753 444 Q805 404 878 432 Q929 453 917 519 Q907 571 842 580 Q779 581 748 538 Q725 486 753 444Z" fill="url(#habitat-rainforest)" />
              <path id="shape-wetlands" d="M393 267 Q445 235 508 260 Q552 281 542 329 Q531 370 475 374 Q423 374 394 341 Q373 302 393 267Z" fill="url(#habitat-wetlands)" />
              <path id="shape-farm" d="M72 225 Q125 199 186 222 Q228 241 220 287 Q211 325 159 330 Q107 330 78 300 Q58 263 72 225Z" fill="url(#habitat-farm)" />
              </g>
              <g class="habitat-textures" aria-hidden="true">
                <rect width="1000" height="640" fill="url(#texture-ocean)" clip-path="url(#clip-ocean)" />
                <rect width="1000" height="640" fill="url(#texture-savannah)" clip-path="url(#clip-savannah)" />
                <rect width="1000" height="640" fill="url(#texture-jungle)" clip-path="url(#clip-jungle)" />
                <rect width="1000" height="640" fill="url(#texture-desert)" clip-path="url(#clip-desert)" />
                <rect width="1000" height="640" fill="url(#texture-arctic)" clip-path="url(#clip-arctic)" />
                <rect width="1000" height="640" fill="url(#texture-outback)" clip-path="url(#clip-outback)" />
                <rect width="1000" height="640" fill="url(#texture-mountain)" clip-path="url(#clip-mountain)" />
                <rect width="1000" height="640" fill="url(#texture-rainforest)" clip-path="url(#clip-rainforest)" />
                <rect width="1000" height="640" fill="url(#texture-wetlands)" clip-path="url(#clip-wetlands)" />
                <rect width="1000" height="640" fill="url(#texture-farm)" clip-path="url(#clip-farm)" />
              </g>

              <g class="habitat-details" aria-hidden="true">
                <g class="detail-contour">
                  <path d="M83 112 Q147 77 236 112 M91 123 Q150 91 228 123 M82 205 Q146 230 222 202" />
                  <path d="M308 108 Q373 76 465 109 M309 121 Q376 91 458 122 M315 190 Q383 217 461 190" />
                  <path d="M548 99 Q623 65 730 102 M552 113 Q628 80 722 115 M553 197 Q635 222 718 192" />
                  <path d="M810 248 Q858 216 932 250 M804 336 Q861 363 936 335 M818 347 Q869 372 924 347" />
                  <path d="M76 363 Q139 327 216 366 M75 450 Q143 475 215 447 M83 461 Q145 484 203 460" />
                  <path d="M291 461 Q356 423 438 461 M292 528 Q359 557 435 527 M303 542 Q364 567 423 541" />
                  <path d="M523 350 Q583 314 668 351 M521 426 Q584 454 665 426 M535 441 Q592 461 650 438" />
                  <path d="M763 463 Q823 425 905 462 M762 535 Q825 563 901 534 M776 550 Q837 570 890 547" />
                  <path d="M400 284 Q462 250 531 285 M400 339 Q467 367 531 339 M409 352 Q469 377 520 352" />
                  <path d="M79 243 Q138 211 209 245 M78 297 Q139 323 207 296 M88 311 Q144 333 196 309" />
                </g>
                <g class="biome-art">
                  <g class="biome-ocean">
                    <path d="M84 210v-19m0 9-7-7m7 12 8-8m151 3v-14m0 8-7-6m7 9 7-6" />
                    <circle cx="106" cy="183" r="3" /><circle cx="119" cy="175" r="2" /><circle cx="231" cy="190" r="3" />
                    <path d="M93 216q14-5 28 0m111-11q12-5 24 0" />
                  </g>
                  <g class="biome-savannah">
                    <path d="M309 192v-14m0 8-6-6m6 11 7-8m145 7v-17m0 9-7-8m7 12 8-8" />
                    <path d="M321 199q11-4 22 0m108-4q12-5 24 0" />
                    <circle cx="454" cy="94" r="8" /><path d="M454 102v14m-12-1q12-8 24 0m-20-4q8-7 16 0" />
                  </g>
                  <g class="biome-jungle">
                    <path d="M726 207V173m0 12q-19-17-24-31 16 4 25 21m-1 0q6-19 21-26-1 17-17 32m-4-7q-15-11-16-23m17 18q13-12 18-21" />
                    <path d="M547 207q10-14 21-19m-15 21q10-14 21-19m150 16q10-13 20-18" />
                  </g>
                  <g class="biome-desert">
                    <path d="M918 348v-33q0-5 5-5t5 5v8m-10 3h-5v-9m15 15h6v-8" />
                    <path d="M789 349q28-16 56 0t56 0m-89 10q22-11 45 0m65-3q18-9 36 0" />
                    <circle cx="908" cy="247" r="7" />
                  </g>
                  <g class="biome-arctic">
                    <path d="m74 448 20-26 13 17 12-15 24 31H74Zm118 3 14-18 10 13 8-9 15 19h-47Z" />
                    <path d="m94 434 7 3-4 5m27-8-4 5 7 2m64 0 6 3-4 5" />
                    <path d="M72 461q18-7 36 0m96-2q12-5 24 0" />
                  </g>
                  <g class="biome-outback">
                    <path d="M286 548q6-28 25-32 11-2 17 8 11-23 28-20 17 3 21 22m-80 22h90" />
                    <path d="M399 551q7-20 22-22 13-1 19 13m-45 9h52" />
                    <circle cx="420" cy="463" r="7" />
                  </g>
                  <g class="biome-mountain">
                    <path d="m525 423 26-40 17 25 20-32 33 47h-96Z" />
                    <path d="m545 393 6-10 7 11m23-2 7-11 8 12m-61 30q31-10 63 0" />
                  </g>
                  <g class="biome-rainforest">
                    <path d="M893 560v-39m0 19q-22-17-25-31 17 4 26 21m-1 0q8-20 24-25-2 17-19 31m-6-6q-18-11-19-25m20 20q13-14 20-22" />
                    <path d="M760 555q12-17 25-20m-18 23q12-17 25-20m85-7q10-14 20-17" />
                  </g>
                  <g class="biome-wetlands">
                    <path d="M410 337v-20m0 11q-11-9-13-17 9 2 14 12m66 13v-25m0 13q10-10 16-10m-16 5q-8-8-9-15" />
                    <path d="M431 347q17-7 34 0m-44 7q13-5 26 0" />
                    <ellipse cx="514" cy="345" rx="8" ry="3" /><circle cx="514" cy="343" r="2" />
                  </g>
                  <g class="biome-farm">
                    <path d="M77 314q18-14 36 0m-33 6q18-14 36 0m-31 6q16-12 32 0" />
                    <path d="M191 304v-22l13-10 13 10v22h-26Zm8 0v-12h10v12" />
                    <path d="M83 284q9-4 18 0m66 35q12-6 24 0" />
                  </g>
                </g>
              </g>

              <!-- Bassin et rivière du parc. -->
              <path d="M-30 279 C95 249 138 302 224 306 C309 310 325 270 382 284 C441 299 433 378 496 390 C559 402 600 346 666 359 C734 372 748 440 823 438 C901 436 932 396 1030 420 L1030 488 C936 469 901 515 820 510 C729 505 711 443 654 434 C594 425 555 477 485 461 C413 445 421 360 366 350 C305 339 285 375 216 370 C126 365 83 322 -30 348Z" fill="url(#park-river)" opacity=".94" />
              <path d="M-20 312 C96 282 140 333 224 337 C309 341 325 301 382 315 C441 330 433 409 496 421 C559 433 600 377 666 390 C734 403 748 471 823 469 C901 467 932 427 1020 451" fill="none" stroke="#e9fbf4" stroke-width="5" stroke-linecap="round" opacity=".8" />
              <g class="river-ripples" aria-hidden="true">
                <path d="M104 297q18-8 36 0m-21 10q16-7 32 0m-7 17q14-6 28 0" />
                <path d="M444 369q19-8 38 0m-25 11q15-6 30 0m-5 18q13-5 26 0" />
                <path d="M704 403q16-7 32 0m-20 12q14-6 28 0m34 32q13-6 26 0" />
              </g>

              <!-- Main path and smaller footpaths. -->
              <path class="path-edge" d="M75 566 C153 526 176 500 165 448 C153 391 202 365 265 375 C333 386 350 438 414 409 C472 383 439 332 479 290 C521 246 581 255 628 282 C679 311 724 310 763 277 C810 236 844 187 927 156" />
              <path class="park-path" d="M75 566 C153 526 176 500 165 448 C153 391 202 365 265 375 C333 386 350 438 414 409 C472 383 439 332 479 290 C521 246 581 255 628 282 C679 311 724 310 763 277 C810 236 844 187 927 156" />
              <path class="tour-route" d="M75 566 C153 526 176 500 165 448 C153 391 202 365 265 375 C333 386 350 438 414 409 C472 383 439 332 479 290 C521 246 581 255 628 282 C679 311 724 310 763 277 C810 236 844 187 927 156" />
              <path class="garden-path" d="M265 375 C280 316 262 270 231 246 M414 409 C429 466 442 499 466 528 M479 290 C445 236 441 203 416 174 M628 282 C671 240 694 208 690 169 M763 277 C752 346 767 392 807 436" />
              <path class="garden-path garden-path-detail" d="M265 375 C280 316 262 270 231 246 M414 409 C429 466 442 499 466 528 M479 290 C445 236 441 203 416 174 M628 282 C671 240 694 208 690 169 M763 277 C752 346 767 392 807 436" />

              <!-- Trees and garden details. -->
              <g class="tree-grove" fill="#4c8060">
                <circle cx="283" cy="79" r="15" /><circle cx="269" cy="95" r="11" /><circle cx="293" cy="100" r="12" />
                <circle cx="495" cy="79" r="14" /><circle cx="509" cy="98" r="12" /><circle cx="486" cy="104" r="11" />
                <circle cx="764" cy="94" r="14" /><circle cx="779" cy="111" r="11" /><circle cx="752" cy="114" r="10" />
                <circle cx="962" cy="204" r="15" /><circle cx="974" cy="221" r="11" /><circle cx="951" cy="226" r="10" />
                <circle cx="51" cy="468" r="15" /><circle cx="64" cy="485" r="11" /><circle cx="41" cy="488" r="10" />
                <circle cx="466" cy="570" r="15" /><circle cx="480" cy="586" r="11" /><circle cx="455" cy="589" r="10" />
                <circle cx="695" cy="486" r="14" /><circle cx="710" cy="502" r="11" /><circle cx="686" cy="507" r="10" />
                <circle cx="940" cy="542" r="15" /><circle cx="953" cy="558" r="11" /><circle cx="929" cy="563" r="10" />
                <circle cx="333" cy="268" r="13" /><circle cx="348" cy="282" r="10" /><circle cx="324" cy="285" r="9" />
              </g>
              <g fill="#f8f2d5" opacity=".95">
                <circle cx="250" cy="207" r="4" /><circle cx="261" cy="211" r="4" /><circle cx="251" cy="219" r="4" />
                <circle cx="718" cy="403" r="4" /><circle cx="730" cy="407" r="4" /><circle cx="720" cy="417" r="4" />
                <circle cx="570" cy="510" r="4" /><circle cx="582" cy="514" r="4" /><circle cx="572" cy="524" r="4" />
              </g>

              <!-- South gate. -->
              <g class="gate-art" transform="translate(64 529)">
                <rect x="0" y="0" width="57" height="43" rx="8" fill="#fffaf0" stroke="#486d53" stroke-width="3" />
                <path d="M12 38 V18 Q28 -2 45 18 V38" fill="#d9954e" stroke="#486d53" stroke-width="3" />
                <path d="M20 38 V21 Q28 11 37 21 V38" fill="#fffaf0" />
                <circle cx="28" cy="8" r="3" fill="#d9954e" />
              </g>

              <!-- Visitor marker follows the path during the opening tour. -->
              <g v-if="tourActive" class="tour-guide" :transform="reducedMotion ? 'translate(918 159)' : null">
                <animateMotion v-if="!reducedMotion" dur="3.1s" fill="freeze" path="M90 553 C153 526 176 500 165 448 C153 391 202 365 265 375 C333 386 350 438 414 409 C472 383 439 332 479 290 C521 246 581 255 628 282 C679 311 724 310 763 277 C810 236 844 187 918 159" />
                <circle r="17" fill="#fffaf0" stroke="#df8c37" stroke-width="4" />
                <circle r="4" fill="#df8c37" />
              </g>
              <rect class="map-frame" x="16" y="16" width="968" height="608" rx="25" />
              <rect class="map-frame map-frame-inner" x="24" y="24" width="952" height="592" rx="20" />
            </svg>

            <div class="map-compass" aria-hidden="true">
              <span>N</span>
              <svg viewBox="0 0 24 24"><path d="M12 2 15 11 12 9 9 11 12 2Zm0 20-3-9 3 2 3-2-3 9Z" /></svg>
            </div>

            <button
              v-for="zone in fixedZones"
              :key="zone.id"
              type="button"
              class="map-zone"
              :class="[`zone-${zone.id}`, { selected: selectedZoneId === zone.id }]"
              :style="{ '--map-x': zone.x + '%', '--map-y': zone.y + '%', '--zone-delay': ((zone.id - 1) * 55) + 'ms', '--zone-accent': zone.accent }"
              :aria-label="zone.name + ', ' + animalCount(zone.id) + ' animals. Explore this habitat.'"
              :aria-pressed="selectedZoneId === zone.id"
              @click="selectZone(zone.id)"
            >
              <span class="zone-marker-art" :class="'art-' + zone.scene" aria-hidden="true">
                <svg viewBox="0 0 32 32">
                  <g v-if="zone.scene === 'ocean'">
                    <path d="M5 16c4-6 11-8 18-4l5 4-5 4c-7 4-14 2-18-4Z" />
                    <path d="m5 16-4-4v8l4-4Z" />
                    <circle cx="20" cy="15" r=".8" class="symbol-dot" />
                    <path d="M8 25q3-2 6 0m3-3q3-2 6 0" />
                  </g>
                  <g v-else-if="zone.scene === 'savannah'">
                    <circle cx="23" cy="8" r="3" class="symbol-sun" />
                    <path d="M4 24q6-5 12 0t12 0M10 23v-8m-5 0q5-6 10 0M7 13q3-5 6 0" />
                    <path d="M20 24v-5m-2 5 2-3 2 3" />
                  </g>
                  <g v-else-if="zone.scene === 'jungle'">
                    <path d="M7 25C8 13 15 6 27 5c0 12-6 20-20 20Z" />
                    <path d="M8 24 22 10m-9 9-1-6m6 0 5-1m-13 9-5-1" />
                  </g>
                  <g v-else-if="zone.scene === 'desert'">
                    <circle cx="23" cy="8" r="3" class="symbol-sun" />
                    <path d="M3 23q7-7 14 0t14 0M4 27q8-5 16 0M9 22v-7q0-3 2-3t2 3v2m-4 1H7v-3" />
                  </g>
                  <g v-else-if="zone.scene === 'arctic'">
                    <path d="m3 25 8-12 5 7 4-9 9 14H3Z" />
                    <path d="m9 17 2-4 3 4m3 1 3-7 4 7" />
                    <path d="M24 5v5m-2.5-2.5h5m-4.2-1.8 3.5 3.5m0-3.5-3.5 3.5" />
                  </g>
                  <g v-else-if="zone.scene === 'outback'">
                    <circle cx="23" cy="8" r="3" class="symbol-sun" />
                    <path d="M3 25q2-9 8-11 3-1 5 1 3-5 8-4 4 1 5 6M4 26q8-4 14 0t11 0" />
                    <path d="M7 22h3m12-5h4" />
                  </g>
                  <g v-else-if="zone.scene === 'mountain'">
                    <path d="m3 25 9-14 5 7 4-9 8 16H3Z" />
                    <path d="m9 16 3-5 3 5m3 1 3-8 4 8M7 25h18" />
                  </g>
                  <g v-else-if="zone.scene === 'rainforest'">
                    <path d="M6 25C7 14 13 7 27 5c0 13-7 20-21 20Z" />
                    <path d="M7 24 22 9m-9 9-2-6m6 1 5-2m-11 9-5-1" />
                    <path d="M23 23q3 3 0 6-3-3 0-6Z" />
                  </g>
                  <g v-else-if="zone.scene === 'wetlands'">
                    <path d="M4 24q6-3 12 0t12 0M4 27q6-3 12 0t12 0M10 22V10m0 7 4-4m-4 1-3-4m12 12V8m0 8 4-4m-4 1-3-4" />
                    <path d="M23 23q3-3 6 0-3 4-6 0Z" />
                  </g>
                  <g v-else>
                    <path d="m5 14 11-8 11 8v12H5V14Z" />
                    <path d="M12 26v-8h8v8M4 14h24M16 7v7" />
                  </g>
                </svg>
              </span>
              <span class="zone-marker-copy">
                <span class="zone-marker-meta">
                  <small class="zone-marker-theme">{{ zone.theme }}</small>
                  <span class="zone-marker-number">{{ zone.id < 10 ? '0' + zone.id : zone.id }}</span>
                </span>
                <strong>{{ zone.name }}</strong>
                <small class="zone-marker-residents">{{ animalCount(zone.id) }} residents</small>
              </span>
              <svg class="zone-marker-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10" /></svg>
            </button>

            <div class="entry-label"><span class="entry-mark"><i></i></span><span>MAIN ENTRANCE<strong>YOU ARE HERE</strong></span></div>
            <div v-if="tourActive" class="tour-caption"><span class="tour-pulse"></span> Entering the garden…</div>
          </div>

      <div class="map-screen-bottom"><span class="map-screen-legend">10 FIXED HABITATS <i></i> LIVE ANIMAL DATA</span></div>
    </main>

    <Transition name="scene-transition" mode="out-in">
      <section
        v-if="selectedZone"
        :key="selectedZone.id"
        class="zone-scene"
        :class="'scene-' + selectedZone.scene"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scene-title"
      >
        <div class="scene-photo" :style="scenePhotoStyle"></div>
      <div class="scene-atmosphere" aria-hidden="true">
          <div class="scene-orb"></div>
          <div class="scene-shape scene-shape-one"></div>
          <div class="scene-shape scene-shape-two"></div>
          <span v-for="particle in 5" :key="particle" class="scene-particle" :class="'particle-' + particle"></span>
        </div>

        <header class="scene-nav">
          <button type="button" class="scene-back" @click="closeZone">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7M7 12h14" /></svg>
            <span>Back to the map</span>
          </button>
          <span class="scene-counter">HABITAT {{ selectedZone.id < 10 ? '0' + selectedZone.id : selectedZone.id }} <i>/</i> 10</span>
          <div class="scene-next-prev">
            <button type="button" aria-label="Previous habitat" @click="moveZone(-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
            <button type="button" aria-label="Next habitat" @click="moveZone(1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
          </div>
        </header>

        <div class="scene-content">
          <div class="scene-intro">
            <span class="scene-kicker">{{ selectedZone.theme }} <i></i> ZONE {{ selectedZone.id < 10 ? '0' + selectedZone.id : selectedZone.id }}</span>
            <h1 id="scene-title">{{ selectedZone.name }}</h1>
            <p>{{ selectedZone.description }}</p>
            <div class="scene-intro-meta"><span>{{ selectedAnimals.length }} residents</span><span>{{ selectedFoods.length }} foods on the menu</span><span>{{ selectedZone.place }}</span><span>{{ selectedZone.height }} m high</span></div>
          </div>

          <aside class="scene-panel" aria-live="polite" aria-label="Habitat details and statistics">
            <div class="scene-panel-top"><span>THE FIELD NOTES <i></i> LIVE DATA</span><span>NO. {{ selectedZone.id < 10 ? '0' + selectedZone.id : selectedZone.id }}</span></div>
            <div class="scene-panel-scroll">
              <div class="scene-panel-title"><span><small>EXPLORE THE HABITAT</small><h2>Inside {{ selectedZone.name }}</h2></span><b>H</b></div>

              <div class="scene-stats">
                <div class="scene-stat"><small>RESIDENTS</small><strong>{{ selectedAnimals.length }}</strong></div>
                <div class="scene-stat"><small>FOODS</small><strong>{{ selectedFoods.length }}</strong></div>
                <div class="scene-stat"><small>FOOD STOCK VALUE</small><strong>{{ money(selectedFoodValue) }}</strong></div>
                <div v-if="isStaff" class="scene-stat"><small>PARK TICKET REVENUE</small><strong>{{ money(ticketRevenue) }}</strong></div>
              </div>
              <p class="scene-finance-note">Food value uses current price × stock<span v-if="isStaff">. Ticket revenue is for the whole zoo</span>.</p>

              <section class="scene-panel-section">
                <div class="scene-section-heading"><span>01 / THE RESIDENTS</span><b>{{ selectedAnimals.length }}</b></div>
                <div v-if="selectedAnimals.length" class="scene-animal-list">
                  <article v-for="(animal, index) in selectedAnimals" :key="animal.id_animal" class="scene-animal">
                    <img :src="getAnimalImage(animal.species_animal)" :alt="animal.species_animal">
                    <div class="scene-animal-copy">
                      <div class="scene-animal-title"><h3>{{ animal.species_animal }}</h3><span>{{ animal.gender_animal || 'Resident' }}</span></div>
                      <p v-if="animal.description_animal">{{ animal.description_animal }}</p>
                      <div class="scene-animal-facts"><span>{{ animal.habitat_animal || selectedZone.name }}</span><span v-if="animal.gender_animal">{{ animal.gender_animal }}</span><span v-if="animal.weight_animal">{{ animal.weight_animal }} kg</span><span v-if="animal.length_animal">{{ animal.length_animal }} m long</span><span v-if="animal.height_animal">{{ animal.height_animal }} m high</span></div>
                      <div v-if="foodsForAnimal(animal.id_animal).length" class="scene-animal-foods">
                        <span v-for="food in foodsForAnimal(animal.id_animal)" :key="food.id_food">{{ food.name_food }}<small v-if="food.daily_quantity_kg">{{ food.daily_quantity_kg }} kg / day</small></span>
                      </div>
                    </div>
                    <span class="scene-animal-number">{{ index + 1 < 10 ? '0' + (index + 1) : index + 1 }}</span>
                  </article>
                </div>
                <p v-else class="scene-empty">No animals are assigned to this habitat yet.</p>
              </section>

              <section class="scene-panel-section scene-food-section">
                <div class="scene-section-heading"><span>02 / THE MENU</span><b>{{ selectedFoods.length }}</b></div>
                <div v-if="selectedFoods.length" class="scene-food-list">
                  <article v-for="food in selectedFoods" :key="food.id_food" class="scene-food">
                    <div class="scene-food-image"><img v-if="foodImage(food.name_food)" :src="foodImage(food.name_food)" alt=""><span v-else>{{ food.name_food ? food.name_food.slice(0, 1).toUpperCase() : 'F' }}</span></div>
                    <div class="scene-food-copy"><h3>{{ food.name_food }}</h3><p>{{ food.description_food || food.quantity_food + ' units in stock' }}</p><small>{{ food.quantity_food }} in stock <i></i> {{ food.weight_food || '—' }} kg per unit</small></div>
                    <strong>{{ money(food.price_food) }}</strong>
                  </article>
                </div>
                <p v-else class="scene-empty">The menu is still being prepared.</p>
              </section>
            </div>
          </aside>
        </div>
      </section>
    </Transition>

    <div v-if="arrivalActive" class="arrival-sequence" role="status" aria-label="Welcome to HappyZoo">
      <div class="arrival-copy">
        <span class="arrival-brand"><b>H</b> HAPPYZOO</span>
        <span class="arrival-kicker">THE GATES ARE OPENING</span>
        <h2>Step into<br><em>the wild.</em></h2>
        <p>Ten habitats. One extraordinary journey.</p>
      </div>

      <div class="arrival-gateway" aria-hidden="true">
        <div class="gateway-light"></div>
        <div class="gateway-path"></div>
        <div class="gateway-arch"></div>
        <div class="gateway-pillar gateway-pillar-left"></div>
        <div class="gateway-pillar gateway-pillar-right"></div>
        <div class="gateway-door gateway-door-left"><span>H</span></div>
        <div class="gateway-door gateway-door-right"><span>H</span></div>
        <div class="gateway-sign">MAIN ENTRANCE</div>
      </div>

      <button class="arrival-skip" type="button" @click="skipArrival">Skip intro</button>
      <div class="arrival-progress"><span></span></div>
    </div>
  </div>
</template>

<script>
import { api } from '@/services/api'
import { getAnimalImage } from '@/utils/animalImage'
import { foodImage, zoneImage } from '@/utils/entityImage'
import { money } from '@/utils/entities'
import { authState } from '@/services/auth'

const fixedZones = [
  { id: 1, name: 'Aquarium', theme: 'MARINE LIFE', scene: 'ocean', place: 'Sector A', height: '8.00', x: 16, y: 18, accent: '#73d2d3', description: 'Slip beneath the waves and meet the brilliant residents of our cool blue world.' },
  { id: 2, name: 'Savannah', theme: 'AFRICAN GRASSLAND', scene: 'savannah', place: 'Sector B', height: '4.50', x: 42, y: 17, accent: '#edc16e', description: 'Golden grasses, big skies, and some of the zoo’s most iconic neighbours.' },
  { id: 3, name: 'Jungle', theme: 'TROPICAL JUNGLE', scene: 'jungle', place: 'Sector C', height: '12.00', x: 68, y: 18, accent: '#a9cf72', description: 'Follow the leafy canopy to find bright feathers and curious forest friends.' },
  { id: 4, name: 'Desert', theme: 'SUNLIT SANDS', scene: 'desert', place: 'Sector D', height: '5.00', x: 86, y: 39, accent: '#e9a978', description: 'A warm, sandy corner made for clever creatures who know how to beat the heat.' },
  { id: 5, name: 'Arctic', theme: 'POLAR SHORES', scene: 'arctic', place: 'Sector E', height: '6.00', x: 15, y: 58, accent: '#9bdae2', description: 'Cool off by the water and discover the remarkable animals of the far north.' },
  { id: 6, name: 'Australian Outback', theme: 'THE OUTBACK', scene: 'outback', place: 'Sector F', height: '3.50', x: 40, y: 76, accent: '#e5a17e', description: 'Red earth and wide-open country are home to some wonderfully unique faces.' },
  { id: 7, name: 'Mountain', theme: 'HIGH COUNTRY', scene: 'mountain', place: 'Sector G', height: '10.00', x: 64, y: 57, accent: '#b8cbd0', description: 'Climb a little higher for crisp air and sure-footed mountain residents.' },
  { id: 8, name: 'Rainforest', theme: 'TROPICAL RAINFOREST', scene: 'rainforest', place: 'Sector H', height: '14.00', x: 84, y: 75, accent: '#b2d881', description: 'A lush, green retreat filled with life in every layer of the forest.' },
  { id: 9, name: 'Wetlands', theme: 'WATER & WILDLIFE', scene: 'wetlands', place: 'Sector I', height: '3.00', x: 51, y: 40, accent: '#7fd1bd', description: 'Wander beside the lagoon where land and water make room for everyone.' },
  { id: 10, name: 'Farm', theme: 'FARM ANIMALS', scene: 'farm', place: 'Sector J', height: '2.50', x: 15, y: 40, accent: '#d8d978', description: 'A friendly stop to say hello to the animals who love a little extra attention.' }
]

export default {
  name: 'ZooMapPage',

  data() {
    return {
      fixedZones,
      arrivalActive: true,
      arrivalTimer: null,
      animals: [],
      foods: [],
      eats: [],
      purchases: [],
      selectedZoneId: null,
      tourActive: false,
      tourTimer: null,
      reducedMotion: false,
      loadError: '',
      loading: true
    }
  },

  computed: {
    isStaff() {
      return Boolean(authState.user && authState.user.function_user !== 'Visitor')
    },
    selectedZone() {
      return this.fixedZones.find(zone => zone.id === this.selectedZoneId) || null
    },
    selectedAnimals() {
      if (!this.selectedZone) return []
      return this.animals.filter(animal => Number(animal.id_zone) === this.selectedZone.id)
    },
    selectedFoods() {
      const foodIds = new Set()
      const animalIds = new Set(this.selectedAnimals.map(animal => Number(animal.id_animal)))
      this.eats.forEach(link => {
        if (animalIds.has(Number(link.id_animal))) foodIds.add(Number(link.id_food))
      })
      return this.foods.filter(food => foodIds.has(Number(food.id_food)))
    },
    selectedFoodValue() {
      return this.selectedFoods.reduce((total, food) => {
        return total + Number(food.price_food || 0) * Number(food.quantity_food || 0)
      }, 0)
    },
    ticketRevenue() {
      return this.purchases.reduce((total, purchase) => total + Number(purchase.total_amount || 0), 0)
    },
    scenePhotoStyle() {
      const image = this.selectedZone && zoneImage(this.selectedZone.name)
      return image ? { backgroundImage: `url(${image})` } : {}
    }
  },

  created() {
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.loadData()
  },

  mounted() {
    window.addEventListener('zoo-data-changed', this.loadData)
    if (this.reducedMotion) {
      this.arrivalActive = false
    } else {
      this.arrivalTimer = window.setTimeout(() => {
        this.arrivalActive = false
      }, 3200)
    }
  },

  beforeUnmount() {
    window.removeEventListener('zoo-data-changed', this.loadData)
    clearTimeout(this.arrivalTimer)
    clearTimeout(this.tourTimer)
  },

  methods: {
    money,
    getAnimalImage,
    foodImage,
    zoneImage,

    animalCount(zoneId) {
      return this.animals.filter(animal => Number(animal.id_zone) === zoneId).length
    },

    foodsForAnimal(animalId) {
      return this.eats
        .filter(link => Number(link.id_animal) === Number(animalId))
        .map(link => {
          const food = this.foods.find(item => Number(item.id_food) === Number(link.id_food))
          return food ? { ...food, daily_quantity_kg: link.daily_quantity_kg } : null
        })
        .filter(Boolean)
    },

    async loadData() {
      this.loadError = ''
      try {
        const purchaseRequest = this.isStaff ? api.getAll('purchases') : Promise.resolve([])
        const [animals, foods, eats, purchases] = await Promise.all([
          api.getAll('animals'),
          api.getAll('foods'),
          api.getAll('eats'),
          purchaseRequest
        ])
        this.animals = animals
        this.foods = foods
        this.eats = eats
        this.purchases = purchases
      } catch (error) {
        this.loadError = 'The live park data could not load. Check that the API and database are running.'
      } finally {
        this.loading = false
      }
    },

    selectZone(id) {
      clearTimeout(this.tourTimer)
      this.tourActive = false
      this.selectedZoneId = id
    },

    skipArrival() {
      clearTimeout(this.arrivalTimer)
      this.arrivalActive = false
    },

    closeZone() {
      this.selectedZoneId = null
    },

    moveZone(direction) {
      const currentIndex = this.fixedZones.findIndex(zone => zone.id === this.selectedZoneId)
      const nextIndex = (currentIndex + direction + this.fixedZones.length) % this.fixedZones.length
      this.selectZone(this.fixedZones[nextIndex].id)
    },

    playTour() {
      clearTimeout(this.tourTimer)
      this.tourActive = false
      this.$nextTick(() => {
        this.tourActive = true
        this.tourTimer = setTimeout(() => {
          this.tourActive = false
        }, 3900)
      })
    }
  }
}
</script>

<style scoped>
/* Immersive full-screen atlas */
.zoo-map-page { position: relative; height: 100svh; min-height: 0; padding: 0; overflow: hidden; background: #101d17; color: #f6f1e6; }
.map-screen { position: relative; width: 100%; height: 100%; min-height: inherit; overflow: hidden; isolation: isolate; background: #617e61; }
.map-screen::before { display: none; }
.park-illustration .habitat-shapes > path { stroke: rgba(255,255,255,.86); stroke-width: 4; stroke-linejoin: round; }
.park-illustration .habitat-shadows use { fill: none; stroke: #52714c; stroke-width: 13; stroke-linejoin: round; opacity: .31; }
.park-illustration .habitat-textures rect { opacity: .55; }
.park-illustration .path-edge { fill: none; stroke: #94704a; stroke-width: 43; stroke-linecap: round; stroke-linejoin: round; opacity: .7; }
.park-illustration .park-path { fill: none; stroke: #f7efd7; stroke-width: 31; stroke-linecap: round; stroke-linejoin: round; }
.park-illustration .tour-route { fill: none; stroke: #d47d37; stroke-width: 5; stroke-linecap: round; stroke-dasharray: 1 19; opacity: 0; }
.park-illustration .garden-path { fill: none; stroke: #fff8e7; stroke-width: 10; stroke-linecap: round; stroke-linejoin: round; }
.park-illustration .garden-path-detail { stroke: #c6a978; stroke-width: 2; stroke-dasharray: 3 9; opacity: .78; }
.park-illustration .river-ripples { fill: none; stroke: rgba(245,255,239,.64); stroke-width: 2; stroke-linecap: round; }
.park-illustration .tree-grove circle { stroke: rgba(33,76,48,.3); stroke-width: 2; }
.park-illustration .tree-grove circle:nth-of-type(3n + 1) { fill: #3d7050; }
.park-illustration .tree-grove circle:nth-of-type(3n + 2) { fill: #65916a; }
.park-illustration .habitat-details .detail-contour { fill: none; stroke: rgba(255,255,255,.34); stroke-width: 2; stroke-linecap: round; }
.park-illustration .biome-art { fill: none; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; opacity: .78; }
.park-illustration .biome-ocean { stroke: #397c88; }
.park-illustration .biome-savannah { stroke: #a37b38; }
.park-illustration .biome-jungle { stroke: #3d704d; }
.park-illustration .biome-desert { stroke: #ad754b; }
.park-illustration .biome-arctic { stroke: #6496a1; }
.park-illustration .biome-outback { stroke: #a45e48; }
.park-illustration .biome-mountain { stroke: #758b91; }
.park-illustration .biome-rainforest { stroke: #42774f; }
.park-illustration .biome-wetlands { stroke: #438d82; }
.park-illustration .biome-farm { stroke: #718d43; }
.park-illustration .map-frame { fill: none; stroke: rgba(255,250,231,.5); stroke-width: 2; }
.park-illustration .gate-art { opacity: .98; }
.tour-active .park-illustration .tour-route { opacity: .95; animation: route-travel 1.8s linear infinite; }
.map-zone.zone-1, .map-zone.zone-2, .map-zone.zone-3 { --map-y: 27% !important; }
.arrival-active .map-canvas { transform-origin: 8% 88%; animation: park-arrival-camera 1.1s 2.1s cubic-bezier(.18,.76,.24,1) both; }
.arrival-sequence { position: fixed; z-index: 900; inset: 0; overflow: hidden; background: radial-gradient(ellipse 32% 58% at 50% 67%, rgba(12,30,18,.12), rgba(8,24,16,.44) 73%, rgba(6,19,13,.82)), linear-gradient(180deg, rgba(7,22,15,.78), rgba(9,27,18,.2) 53%, rgba(7,21,14,.62)); color: #fff9eb; animation: arrival-fade .65s 2.45s forwards; }
.arrival-sequence::before { position: absolute; inset: 0; content: ''; pointer-events: none; background: radial-gradient(ellipse at 50% 70%, transparent 20%, rgba(4,17,11,.42) 100%); }
.arrival-copy { position: absolute; z-index: 5; top: clamp(34px,6vh,72px); right: 24px; left: 24px; display: flex; flex-direction: column; align-items: center; text-align: center; animation: arrival-copy-in .85s .12s both; }
.arrival-brand { display: inline-flex; align-items: center; gap: 9px; color: rgba(255,249,235,.78); font-size: .65rem; font-weight: 900; letter-spacing: .22em; }
.arrival-brand b { display: grid; width: 31px; height: 31px; place-items: center; border: 1px solid rgba(238,204,139,.72); border-radius: 50%; color: #f3cf8d; font: 800 .85rem var(--font-display); }
.arrival-kicker { margin-top: clamp(25px,5vh,54px); color: #e9c47d; font-size: .61rem; font-weight: 900; letter-spacing: .28em; }
.arrival-copy h2 { margin-top: 13px; color: #fff9ed; font-size: clamp(3.2rem,7.2vw,7rem); letter-spacing: -.075em; line-height: .83; text-shadow: 0 12px 35px rgba(0,0,0,.24); }
.arrival-copy h2 em { color: #efc87e; font-style: normal; }
.arrival-copy p { margin-top: 17px; color: rgba(255,249,235,.76); font-size: clamp(.72rem,1vw,.92rem); letter-spacing: .1em; }
.arrival-gateway { position: absolute; z-index: 2; bottom: -19%; left: 50%; width: min(74vw,900px); height: min(80vh,740px); min-height: 350px; perspective: 1300px; transform: translateX(-50%); transform-origin: 50% 80%; animation: gateway-enter .88s 2.08s cubic-bezier(.18,.76,.24,1) both; }
.gateway-light { position: absolute; z-index: 0; top: 16%; left: 25%; width: 50%; height: 75%; border-radius: 50%; background: radial-gradient(ellipse, rgba(248,211,137,.52), rgba(207,163,91,.14) 46%, transparent 72%); opacity: 0; animation: gateway-light-up 1.4s .35s ease-out forwards; }
.gateway-path { position: absolute; z-index: 1; bottom: 0; left: 35%; width: 30%; height: 55%; clip-path: polygon(43% 0,57% 0,100% 100%,0 100%); background: linear-gradient(180deg, rgba(235,202,140,.74), rgba(146,105,58,.68)); opacity: .75; }
.gateway-arch { position: absolute; z-index: 2; inset: 0 6% 0; border: 9px solid rgba(221,196,144,.72); border-bottom: 0; border-radius: 48% 48% 0 0; box-shadow: inset 0 0 0 7px rgba(17,45,29,.46), 0 0 34px rgba(224,188,121,.12); }
.gateway-pillar { position: absolute; z-index: 3; bottom: 0; width: 8%; height: 62%; border: 2px solid rgba(239,217,173,.58); background: linear-gradient(90deg, rgba(79,94,64,.96), rgba(146,132,88,.94) 47%, rgba(72,90,62,.96)); box-shadow: 0 0 22px rgba(0,0,0,.24); }
.gateway-pillar-left { left: 7%; }
.gateway-pillar-right { right: 7%; }
.gateway-door { position: absolute; z-index: 4; bottom: 0; display: grid; width: 34%; height: 57%; place-items: center; border: 2px solid rgba(234,207,158,.68); background: repeating-linear-gradient(90deg, rgba(24,61,39,.98) 0 14%, rgba(44,81,50,.98) 14% 16%, rgba(22,56,36,.98) 16% 31%); box-shadow: inset 0 0 25px rgba(0,0,0,.22); backface-visibility: hidden; transform-style: preserve-3d; }
.gateway-door::before { position: absolute; inset: 10px; border: 1px solid rgba(224,196,142,.52); content: ''; }
.gateway-door span { display: grid; width: 48px; height: 48px; place-items: center; border: 1px solid rgba(238,203,139,.7); border-radius: 50%; color: #f2cf8a; font: 800 1.2rem var(--font-display); box-shadow: 0 0 20px rgba(232,193,118,.2); }
.gateway-door-left { left: 16%; transform-origin: left center; animation: gate-left-open 1.25s .55s cubic-bezier(.2,.72,.24,1) both; }
.gateway-door-right { right: 16%; transform-origin: right center; animation: gate-right-open 1.25s .55s cubic-bezier(.2,.72,.24,1) both; }
.gateway-sign { position: absolute; z-index: 5; top: 17%; left: 50%; padding: 9px 16px; border: 1px solid rgba(237,211,165,.68); background: rgba(25,57,38,.9); color: #f4dda9; font-size: .53rem; font-weight: 900; letter-spacing: .2em; transform: translateX(-50%); }
.arrival-skip { position: absolute; z-index: 7; top: 24px; right: 26px; padding: 9px 13px; border: 1px solid rgba(255,249,235,.48); border-radius: 999px; background: rgba(12,31,20,.48); color: #fff9ed; font: 700 .64rem var(--font-body); cursor: pointer; }
.arrival-skip:hover { border-color: #efc87e; background: rgba(30,67,43,.86); }
.arrival-progress { position: absolute; z-index: 8; right: 0; bottom: 0; left: 0; height: 3px; background: rgba(255,255,255,.14); }
.arrival-progress span { display: block; width: 100%; height: 100%; background: #e9bf73; transform: scaleX(0); transform-origin: left; animation: arrival-progress 3s linear both; }
.map-hud { position: absolute; z-index: 6; top: 24px; left: clamp(18px, 4vw, 66px); right: clamp(18px, 4vw, 66px); display: grid; grid-template-columns: 1fr 1fr auto; align-items: center; gap: 24px; padding: 11px 15px; border: 1px solid rgba(255,255,255,.26); border-radius: 18px 5px 18px 5px; background: rgba(13,31,22,.82); box-shadow: 0 12px 34px rgba(13,28,21,.18); pointer-events: none; }
.map-brand { display: flex; align-items: center; gap: 11px; color: #fffaf0; }
.brand-mark { display: grid; width: 42px; height: 42px; place-items: center; border: 1px solid rgba(255,255,255,.52); border-radius: 50%; color: #f4c578; font: 800 1.15rem var(--font-display); }
.map-brand > span:last-child { display: flex; flex-direction: column; gap: 2px; }
.map-brand strong { font: 900 .76rem var(--font-body); letter-spacing: .16em; }
.map-brand small { color: rgba(255,250,240,.68); font-size: .53rem; font-weight: 900; letter-spacing: .19em; }
.map-hud-title { justify-self: center; text-align: center; color: #fffaf0; }
.map-hud-title > span { color: #e6c58e; font-size: .52rem; font-weight: 900; letter-spacing: .2em; }
.map-hud-title h1 { margin-top: 4px; font-size: clamp(1.35rem, 2.2vw, 2rem); letter-spacing: -.04em; }
.map-hud-actions { display: flex; align-items: center; gap: 14px; pointer-events: auto; }
.map-screen .map-live { display: flex; align-items: center; gap: 8px; color: #f4f1e8; font-size: .56rem; font-weight: 900; letter-spacing: .12em; white-space: nowrap; }
.map-screen .map-live span { width: 7px; height: 7px; border-radius: 50%; background: #a7d48e; box-shadow: 0 0 0 4px rgba(167,212,142,.17); }
.map-screen .map-live.offline span { background: #e49a71; }
.map-screen.scene-open .map-live span,
.map-screen.scene-open .map-zone.selected::before { animation-play-state: paused; }
.tour-button { display: inline-flex; align-items: center; gap: 9px; padding: 11px 16px; border: 1px solid rgba(255,255,255,.42); border-radius: 999px; background: rgba(15,35,26,.76); color: #fffaf0; font: 800 .72rem var(--font-body); letter-spacing: .03em; cursor: pointer; transition: background .24s, border-color .24s, transform .24s; }
.tour-button:hover { transform: translateY(-2px); border-color: #e7bd77; background: #244b36; }
.tour-button svg { width: 18px; height: 18px; fill: none; stroke: #ecc780; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.map-hint { position: absolute; z-index: 5; top: 118px; left: clamp(20px, 4vw, 68px); display: flex; align-items: center; gap: 9px; padding: 8px 12px; border: 1px solid rgba(255,255,255,.44); border-radius: 999px; background: rgba(17,37,27,.82); color: #fffaf0; font-size: .62rem; font-weight: 800; letter-spacing: .04em; }
.map-hint span { width: 7px; height: 7px; border-radius: 50%; background: #d0823c; box-shadow: 0 0 0 5px rgba(208,130,60,.16); }
.map-screen .map-error-banner { position: absolute; z-index: 7; top: 145px; left: clamp(20px, 4vw, 68px); max-width: 420px; margin: 0; box-shadow: 0 10px 28px rgba(0,0,0,.12); }
.map-canvas { position: absolute; z-index: 0; inset: 0; width: 100%; height: 100%; aspect-ratio: auto; overflow: hidden; isolation: auto; background: #617e61; }
.park-illustration { position: absolute; inset: 0; width: 100%; height: 100%; }
.map-canvas::after { position: absolute; z-index: 1; inset: 0; content: ''; pointer-events: none; background: linear-gradient(180deg, rgba(24,49,34,.32), transparent 26%, transparent 72%, rgba(20,46,33,.24)), radial-gradient(ellipse at center, transparent 52%, rgba(20,46,33,.15) 100%); }
.map-zone { position: absolute; top: var(--map-y); left: var(--map-x); z-index: 3; display: flex; align-items: center; gap: 9px; width: clamp(154px, 17vw, 224px); min-height: 74px; padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--zone-accent) 48%, white); border-radius: 14px 22px 14px 22px; background: linear-gradient(145deg, rgba(255,253,246,.99), color-mix(in srgb, var(--zone-accent) 20%, #edf1df)); color: #193b29; box-shadow: 0 7px 17px rgba(20,43,29,.19), inset 0 1px rgba(255,255,255,.95); font: inherit; text-align: left; transform: translate(-50%, -50%); transition: transform .22s ease, background .22s, border-color .22s; animation: marker-arrive .42s cubic-bezier(.18,.72,.24,1) var(--zone-delay) both; }
.map-zone:hover, .map-zone:focus-visible { z-index: 4; border-color: var(--zone-accent); background: #fffdf5; transform: translate(-50%, -53%) scale(1.025); }
.map-zone:focus-visible { outline: 2px solid var(--zone-accent); outline-offset: 4px; }
.map-zone.selected { border-color: var(--zone-accent); background: linear-gradient(145deg, #fffdf5, #eaf0d9); }
.map-zone::before { position: absolute; inset: -5px; border: 1px solid var(--zone-accent); border-radius: 14px 22px 14px 22px; content: ''; opacity: 0; pointer-events: none; }
.zone-marker-art { position: relative; display: grid; width: 44px; height: 44px; flex: 0 0 44px; place-items: center; overflow: hidden; border: 1px solid rgba(255,255,255,.78); border-radius: 14px 50% 50% 50%; background: radial-gradient(circle at 30% 25%, rgba(255,255,255,.72), transparent 49%), linear-gradient(145deg, var(--zone-accent), color-mix(in srgb, var(--zone-accent) 70%, #507755)); box-shadow: inset 0 0 0 3px rgba(255,255,255,.19); }
.zone-marker-art.art-savannah, .zone-marker-art.art-arctic, .zone-marker-art.art-wetlands { border-radius: 50%; }
.zone-marker-art.art-jungle, .zone-marker-art.art-rainforest { border-radius: 50% 12px 50% 50%; }
.zone-marker-art.art-desert, .zone-marker-art.art-mountain { border-radius: 10px 18px 10px 18px; }
.zone-marker-art.art-outback { border-radius: 50% 50% 12px 50%; }
.zone-marker-art.art-farm { border-radius: 12px 12px 50% 50%; }
.zone-marker-art::after { position: absolute; right: 3px; bottom: 3px; width: 7px; height: 7px; border: 1px solid rgba(255,255,255,.84); border-radius: 50%; background: #fffaf0; content: ''; }
.zone-marker-art svg { width: 27px; height: 27px; overflow: visible; fill: rgba(32,74,47,.1); stroke: #1d472f; stroke-width: 1.55; stroke-linecap: round; stroke-linejoin: round; }
.zone-marker-art .symbol-dot { fill: #1d472f; stroke: none; }
.zone-marker-art .symbol-sun { fill: rgba(255,255,255,.34); }
.art-ocean svg { stroke: #215d69; }
.art-savannah svg { stroke: #73521e; }
.art-jungle svg { stroke: #315c35; }
.art-desert svg { stroke: #744a2d; }
.art-arctic svg { stroke: #275f74; }
.art-outback svg { stroke: #7a4538; }
.art-mountain svg { stroke: #3d586a; }
.art-rainforest svg { stroke: #245d3d; }
.art-wetlands svg { stroke: #295b59; }
.art-farm svg { stroke: #46672f; }
.zone-marker-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; align-items: stretch; gap: 4px; line-height: 1.1; }
.zone-marker-meta { display: flex; min-width: 0; align-items: center; justify-content: space-between; gap: 5px; }
.zone-marker-theme { overflow: hidden; min-width: 0; color: #718071; font-size: .43rem; font-weight: 900; letter-spacing: .11em; text-overflow: ellipsis; white-space: nowrap; }
.zone-marker-number { display: grid; min-width: 20px; height: 15px; flex: 0 0 auto; padding: 0 4px; place-items: center; border: 1px solid color-mix(in srgb, var(--zone-accent) 35%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--zone-accent) 24%, white); color: #31593d; font: 800 .43rem var(--font-display); letter-spacing: .03em; }
.zone-marker-copy strong { display: -webkit-box; overflow: hidden; color: #193b29; font: 900 .8rem var(--font-body); line-height: 1.1; text-overflow: ellipsis; white-space: normal; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.zone-marker-residents { align-self: flex-start; padding: 3px 6px; border: 1px solid rgba(29,67,44,.08); border-radius: 999px; background: rgba(255,255,255,.48); color: #536b5b; font-size: .53rem; font-weight: 800; letter-spacing: .01em; }
.zone-marker-arrow { display: grid; width: 25px; height: 25px; flex: 0 0 25px; padding: 5px; place-items: center; border: 1px solid rgba(29,67,44,.14); border-radius: 50%; background: rgba(255,255,255,.4); fill: none; stroke: #31593d; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; opacity: .8; transition: transform .2s, opacity .2s; }
.map-zone:hover .zone-marker-arrow { transform: translate(1px,-1px); border-color: var(--zone-accent); stroke: var(--zone-accent); opacity: 1; }
.map-zone.selected::before { animation: selected-ring .85s ease-out 1 both; }
.entry-label { position: absolute; z-index: 3; bottom: 4%; left: 3%; display: flex; align-items: center; gap: 7px; color: #1b3a27; font-size: .55rem; font-weight: 900; letter-spacing: .09em; text-shadow: 0 1px 5px rgba(255,255,255,.6); }
.entry-label strong { color: #a75e2a; }
.entry-mark { display: grid; width: 28px; height: 28px; place-items: center; border: 2px solid #fffaf0; border-radius: 50%; background: #d47d37; box-shadow: 0 4px 13px rgba(41,49,29,.22); }
.entry-mark i { width: 8px; height: 8px; border-radius: 50%; background: #fffaf0; }
.map-compass { position: absolute; z-index: 3; top: 25%; right: 3%; display: flex; flex-direction: column; align-items: center; color: #354d38; font-size: .53rem; font-weight: 900; }
.map-compass svg { width: 26px; height: 26px; fill: #b87132; }
.map-screen-bottom { position: absolute; z-index: 5; right: clamp(20px, 4vw, 68px); bottom: 23px; display: flex; justify-content: flex-end; color: rgba(255,250,240,.86); font-size: .55rem; font-weight: 900; letter-spacing: .15em; }
.map-screen-legend { display: inline-flex; align-items: center; gap: 10px; padding: 10px 13px; border: 1px solid rgba(255,255,255,.3); border-radius: 999px; background: rgba(17,37,27,.73); }
.map-screen-legend i { width: 4px; height: 4px; border-radius: 50%; background: #e9bd73; }
.tour-caption { position: absolute; z-index: 4; bottom: 22px; left: 50%; border-color: rgba(255,255,255,.48); background: rgba(17,37,27,.88); color: #fffaf0; }
.tour-pulse { background: #e9bd73; }
.scene-transition-enter-active, .scene-transition-leave-active { transition: opacity .55s ease, transform .75s cubic-bezier(.16,.76,.22,1); }
.scene-transition-enter-from, .scene-transition-leave-to { opacity: 0; transform: scale(1.025); }
.zone-scene { position: fixed; z-index: 1200; inset: 0; overflow: hidden; isolation: isolate; background: #12251c; color: #f7f3e8; }
.scene-photo { position: absolute; z-index: 0; inset: -2%; background-color: #274b36; background-position: center; background-size: cover; transform: scale(1.08); animation: scene-zoom 2.8s ease-out both; }
.zone-scene::before { position: absolute; z-index: 1; inset: 0; content: ''; background: linear-gradient(90deg, rgba(9,24,17,.74), rgba(9,24,17,.25) 52%, rgba(9,24,17,.62)), linear-gradient(180deg, rgba(9,24,17,.36), transparent 34%, rgba(9,24,17,.18)); }
.scene-atmosphere { position: absolute; z-index: 2; inset: 0; overflow: hidden; pointer-events: none; }
.scene-orb { position: absolute; top: 12%; right: 24%; width: min(38vw, 460px); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, rgba(241,214,155,.25), rgba(241,214,155,.04) 58%, transparent 70%); }
.scene-shape { position: absolute; pointer-events: none; }
.scene-shape-one { bottom: -16%; left: -12%; width: 90%; height: 36%; border-radius: 50%; background: linear-gradient(180deg, rgba(183,218,191,.14), rgba(20,51,36,.05)); }
.scene-shape-two { right: -15%; bottom: -21%; width: 76%; height: 32%; border-radius: 50%; background: linear-gradient(180deg, rgba(203,218,181,.18), rgba(20,51,36,.02)); }
.scene-particle { position: absolute; display: block; opacity: 0; }
.scene-nav { position: absolute; z-index: 5; top: 22px; left: clamp(18px, 4vw, 64px); right: clamp(18px, 4vw, 64px); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
.scene-back { display: inline-flex; width: fit-content; align-items: center; gap: 10px; padding: 10px 14px; border: 1px solid rgba(255,255,255,.38); border-radius: 999px; background: rgba(12,30,21,.7); color: #fffaf0; font: 800 .7rem var(--font-body); cursor: pointer; transition: background .2s, transform .2s; }
.scene-back:hover { transform: translateX(-3px); background: #254834; }
.scene-back svg, .scene-next-prev svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.scene-counter { color: rgba(255,250,240,.78); font-size: .58rem; font-weight: 900; letter-spacing: .16em; }
.scene-counter i { margin: 0 7px; color: #edc87e; font-style: normal; }
.scene-next-prev { display: flex; justify-self: end; gap: 7px; }
.scene-next-prev button { display: grid; width: 37px; height: 37px; place-items: center; border: 1px solid rgba(255,255,255,.42); border-radius: 50%; background: rgba(12,30,21,.62); color: #fffaf0; cursor: pointer; transition: transform .2s, background .2s; }
.scene-next-prev button:hover { transform: scale(1.08); background: #254834; }
.scene-content { position: relative; z-index: 4; display: grid; width: min(1500px, 100%); height: 100%; grid-template-columns: minmax(0,1fr) minmax(390px,450px); align-items: center; gap: clamp(30px,6vw,92px); margin: 0 auto; padding: 88px clamp(24px,5vw,82px) 34px; }
.scene-intro { max-width: 690px; padding: 0 0 4vh; }
.scene-kicker { display: inline-flex; align-items: center; gap: 10px; color: #f0cf91; font-size: .61rem; font-weight: 900; letter-spacing: .2em; animation: scene-copy-in .75s .2s both; }
.scene-kicker i { width: 4px; height: 4px; border-radius: 50%; background: #edc77a; }
.scene-intro h1 { margin-top: 19px; color: #fffaf0; font-size: clamp(4.4rem, 10vw, 9.5rem); letter-spacing: -.075em; line-height: .87; text-shadow: 0 10px 42px rgba(0,0,0,.22); animation: scene-copy-in .9s .28s both; }
.scene-intro > p { max-width: 520px; margin-top: 26px; color: rgba(247,243,232,.88); font-size: clamp(.95rem,1.3vw,1.15rem); line-height: 1.7; animation: scene-copy-in .8s .4s both; }
.scene-intro-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 27px; animation: scene-copy-in .8s .52s both; }
.scene-intro-meta span { padding: 8px 11px; border: 1px solid rgba(255,255,255,.35); border-radius: 999px; background: rgba(14,32,23,.35); color: #f7f1e4; font-size: .61rem; font-weight: 800; letter-spacing: .04em; }
.scene-panel { display: grid; min-height: 0; max-height: calc(100svh - 112px); grid-template-rows: auto minmax(0,1fr); overflow: hidden; border: 1px solid rgba(239,226,194,.35); border-radius: 6px 25px 6px 25px; background: rgba(12,28,21,.92); box-shadow: 0 28px 80px rgba(0,0,0,.3); animation: panel-arrive .72s .8s cubic-bezier(.16,.76,.22,1) both; }
.scene-panel-top { display: flex; justify-content: space-between; padding: 15px 20px; border-bottom: 1px solid rgba(255,255,255,.12); color: #d8c49b; font-size: .52rem; font-weight: 900; letter-spacing: .15em; }
.scene-panel-top i { display: inline-block; width: 5px; height: 5px; margin: 0 5px 1px; border-radius: 50%; background: #9ecd7d; }
.scene-panel-scroll { min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-color: rgba(218,196,151,.4) transparent; scrollbar-width: thin; padding: 20px 20px 24px; }
.scene-panel-title { display: flex; align-items: end; justify-content: space-between; padding-bottom: 14px; }
.scene-panel-title small { color: #9caf99; font-size: .53rem; font-weight: 900; letter-spacing: .16em; }
.scene-panel-title h2 { margin-top: 5px; color: #fff8e9; font-size: 1.75rem; letter-spacing: -.04em; }
.scene-panel-title > b { color: rgba(234,197,126,.36); font: 800 2.6rem var(--font-display); letter-spacing: -.1em; }
.scene-stats { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 7px; }
.scene-stat { display: flex; min-width: 0; flex-direction: column; gap: 5px; padding: 11px 12px; border: 1px solid rgba(255,255,255,.12); border-radius: 4px 13px 4px 13px; background: rgba(255,255,255,.045); }
.scene-stat small { overflow: hidden; color: #a7b49f; font-size: .49rem; font-weight: 900; letter-spacing: .1em; text-overflow: ellipsis; white-space: nowrap; }
.scene-stat strong { overflow: hidden; color: #f2d394; font: 800 1.05rem var(--font-display); text-overflow: ellipsis; white-space: nowrap; }
.scene-stat:nth-child(3), .scene-stat:nth-child(4) { background: rgba(221,177,102,.08); }
.scene-finance-note { margin-top: 9px; color: #96a591; font-size: .57rem; line-height: 1.5; }
.scene-panel-section { margin-top: 22px; }
.scene-section-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,.12); color: #e5c27e; font-size: .53rem; font-weight: 900; letter-spacing: .15em; }
.scene-section-heading b { display: grid; min-width: 22px; height: 22px; padding: 0 5px; place-items: center; border: 1px solid rgba(231,195,125,.42); border-radius: 50%; color: #f5dfb1; font-size: .62rem; letter-spacing: 0; }
.scene-animal-list, .scene-food-list { display: grid; gap: 8px; }
.scene-animal { position: relative; display: grid; grid-template-columns: 64px minmax(0,1fr); gap: 12px; padding: 10px; border: 1px solid rgba(255,255,255,.1); border-radius: 4px 13px 4px 13px; background: rgba(255,255,255,.045); animation: resident-arrive .45s both; }
.scene-animal:nth-child(2) { animation-delay: .05s; }
.scene-animal:nth-child(3) { animation-delay: .1s; }
.scene-animal:nth-child(4) { animation-delay: .15s; }
.scene-animal:nth-child(5) { animation-delay: .2s; }
.scene-animal > img { width: 64px; height: 64px; border-radius: 3px 11px 3px 11px; object-fit: cover; }
.scene-animal-copy { min-width: 0; }
.scene-animal-title { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding-right: 22px; }
.scene-animal-title h3, .scene-food-copy h3 { overflow: hidden; color: #fff8eb; font: 800 .82rem var(--font-body); text-overflow: ellipsis; white-space: nowrap; }
.scene-animal-title > span { flex: 0 0 auto; color: #e1c68e; font-size: .55rem; }
.scene-animal-copy > p { display: -webkit-box; overflow: hidden; margin-top: 4px; color: #b8c2b2; font-size: .59rem; line-height: 1.4; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.scene-animal-facts { display: flex; flex-wrap: wrap; gap: 5px 9px; margin-top: 6px; color: #d5dacd; font-size: .52rem; }
.scene-animal-foods { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 7px; }
.scene-animal-foods > span { display: inline-flex; align-items: center; gap: 5px; padding: 4px 6px; border-radius: 999px; background: rgba(132,166,117,.16); color: #d4dfcb; font-size: .5rem; }
.scene-animal-foods small { color: #edca88; font-size: .47rem; }
.scene-animal-number { position: absolute; top: 11px; right: 11px; color: rgba(230,194,126,.48); font: 800 .57rem var(--font-display); }
.scene-food-section { margin-bottom: 6px; }
.scene-food { display: grid; grid-template-columns: 48px minmax(0,1fr) auto; align-items: center; gap: 10px; padding: 8px 9px; border: 1px solid rgba(255,255,255,.1); border-radius: 3px 11px 3px 11px; background: rgba(255,255,255,.04); animation: resident-arrive .4s both; }
.scene-food:nth-child(2) { animation-delay: .06s; }
.scene-food:nth-child(3) { animation-delay: .12s; }
.scene-food-image { display: grid; width: 48px; height: 48px; place-items: center; overflow: hidden; border-radius: 3px 10px 3px 10px; background: #d8e0ca; color: #25452f; font: 800 1rem var(--font-display); }
.scene-food-image img { width: 100%; height: 100%; object-fit: cover; }
.scene-food-copy { min-width: 0; }
.scene-food-copy h3 { font-size: .73rem; }
.scene-food-copy p { overflow: hidden; margin-top: 2px; color: #aab8a4; font-size: .55rem; text-overflow: ellipsis; white-space: nowrap; }
.scene-food-copy small { display: inline-flex; align-items: center; gap: 5px; margin-top: 5px; color: #d5c39c; font-size: .51rem; }
.scene-food-copy small i { width: 3px; height: 3px; border-radius: 50%; background: #e3b866; }
.scene-food > strong { color: #f2d393; font: 800 .72rem var(--font-display); white-space: nowrap; }
.scene-empty { padding: 15px; border: 1px solid rgba(255,255,255,.1); color: #aab8a4; font-size: .72rem; }

.scene-ocean .scene-orb { top: -4%; right: 14%; background: radial-gradient(circle, rgba(113,225,230,.38), rgba(28,114,142,.08) 57%, transparent 72%); }
.scene-ocean .scene-shape-one { bottom: -20%; height: 42%; background: linear-gradient(180deg, rgba(64,196,211,.25), rgba(13,71,91,.02)); animation: ocean-tide 8s ease-in-out 2 alternate; }
.scene-ocean .scene-shape-two { right: -12%; bottom: -26%; height: 37%; background: linear-gradient(180deg, rgba(104,222,224,.22), rgba(14,75,91,.02)); animation: ocean-tide 11s ease-in-out 2 alternate-reverse; }
.scene-ocean .scene-particle { bottom: -10%; width: 11px; height: 11px; border: 1px solid rgba(203,250,247,.7); border-radius: 50%; animation: bubble-rise 7s linear 2; }
.scene-ocean .particle-1 { left: 8%; animation-duration: 8s; }
.scene-ocean .particle-2 { left: 19%; width: 7px; height: 7px; animation-duration: 10s; animation-delay: -3s; }
.scene-ocean .particle-3 { left: 34%; animation-duration: 9s; animation-delay: -5s; }
.scene-ocean .particle-4 { left: 53%; width: 6px; height: 6px; animation-duration: 7.5s; animation-delay: -2s; }
.scene-ocean .particle-5 { left: 69%; animation-duration: 11s; animation-delay: -4s; }
.scene-savannah .scene-orb, .scene-desert .scene-orb { top: 8%; right: 24%; width: min(22vw,280px); background: radial-gradient(circle, rgba(245,201,125,.55), rgba(223,156,76,.1) 60%, transparent 72%); }
.scene-savannah .scene-shape-one, .scene-desert .scene-shape-one { bottom: -21%; width: 120%; height: 47%; background: linear-gradient(180deg, rgba(190,151,87,.48), rgba(59,64,38,.06)); }
.scene-savannah .scene-shape-two, .scene-desert .scene-shape-two { bottom: -26%; height: 33%; background: linear-gradient(180deg, rgba(220,179,103,.34), rgba(63,66,42,.03)); }
.scene-savannah .scene-particle, .scene-desert .scene-particle, .scene-outback .scene-particle { top: 0; width: 3px; height: 3px; border-radius: 50%; background: rgba(248,214,158,.68); animation: dust-float 8s ease-in-out 2; }
.scene-savannah .particle-1, .scene-desert .particle-1, .scene-outback .particle-1 { left: 12%; top: 48%; }
.scene-savannah .particle-2, .scene-desert .particle-2, .scene-outback .particle-2 { left: 27%; top: 72%; animation-delay: -2s; }
.scene-savannah .particle-3, .scene-desert .particle-3, .scene-outback .particle-3 { left: 41%; top: 37%; animation-delay: -5s; }
.scene-savannah .particle-4, .scene-desert .particle-4, .scene-outback .particle-4 { left: 59%; top: 61%; animation-delay: -3s; }
.scene-savannah .particle-5, .scene-desert .particle-5, .scene-outback .particle-5 { left: 77%; top: 43%; animation-delay: -6s; }
.scene-jungle .scene-orb, .scene-rainforest .scene-orb { top: 3%; right: 35%; background: radial-gradient(circle, rgba(200,229,129,.3), rgba(80,144,82,.08) 55%, transparent 72%); }
.scene-jungle .scene-shape, .scene-rainforest .scene-shape { top: -8%; bottom: auto; width: 230px; height: 92px; border: 1px solid rgba(206,231,165,.16); border-radius: 100% 0; background: linear-gradient(140deg, rgba(43,94,58,.38), rgba(159,198,112,.08)); animation: canopy-sway 9s ease-in-out 2 alternate; }
.scene-jungle .scene-shape-one, .scene-rainforest .scene-shape-one { left: -8%; transform: rotate(28deg); }
.scene-jungle .scene-shape-two, .scene-rainforest .scene-shape-two { top: 28%; right: -8%; left: auto; transform: rotate(205deg); animation-delay: -4s; }
.scene-jungle .scene-particle, .scene-rainforest .scene-particle { width: 28px; height: 10px; border-radius: 100% 0; background: rgba(154,198,105,.48); animation: leaf-drift 10s ease-in-out 2; }
.scene-jungle .particle-1, .scene-rainforest .particle-1 { left: 12%; top: 26%; }
.scene-jungle .particle-2, .scene-rainforest .particle-2 { left: 29%; top: 74%; animation-delay: -2s; }
.scene-jungle .particle-3, .scene-rainforest .particle-3 { left: 46%; top: 19%; animation-delay: -5s; }
.scene-jungle .particle-4, .scene-rainforest .particle-4 { left: 63%; top: 69%; animation-delay: -3s; }
.scene-jungle .particle-5, .scene-rainforest .particle-5 { left: 81%; top: 31%; animation-delay: -7s; }
.scene-arctic .scene-orb { top: 2%; right: 18%; background: radial-gradient(circle, rgba(165,231,230,.38), rgba(104,172,209,.08) 59%, transparent 72%); }
.scene-arctic .scene-shape { top: 8%; bottom: auto; width: 80%; height: 42%; background: linear-gradient(115deg, transparent 16%, rgba(126,232,218,.08), rgba(146,192,244,.24), rgba(130,232,215,.06), transparent 83%); clip-path: ellipse(49% 35% at 50% 50%); animation: aurora-drift 10s ease-in-out 2 alternate; }
.scene-arctic .scene-shape-two { top: 17%; right: -22%; left: auto; width: 72%; animation-delay: -4s; }
.scene-arctic .scene-particle { top: -5%; width: 4px; height: 4px; border-radius: 50%; background: rgba(255,255,255,.8); animation: snow-fall 8s linear 2; }
.scene-arctic .particle-1 { left: 10%; animation-delay: -3s; }
.scene-arctic .particle-2 { left: 23%; animation-delay: -6s; }
.scene-arctic .particle-3 { left: 39%; animation-delay: -1s; }
.scene-arctic .particle-4 { left: 52%; animation-delay: -4s; }
.scene-arctic .particle-5 { left: 66%; animation-delay: -7s; }
.scene-outback .scene-shape-one { background: linear-gradient(180deg, rgba(202,132,81,.5), rgba(68,45,37,.02)); }
.scene-outback .scene-shape-two { background: linear-gradient(180deg, rgba(180,101,63,.38), rgba(68,45,37,.03)); }
.scene-mountain .scene-orb { top: 9%; right: 27%; background: radial-gradient(circle, rgba(231,238,218,.35), rgba(177,208,206,.08) 60%, transparent 73%); }
.scene-mountain .scene-shape-one, .scene-mountain .scene-shape-two { bottom: -12%; width: 75%; height: 44%; border-radius: 0; clip-path: polygon(0 100%, 22% 30%, 37% 66%, 62% 9%, 100% 100%); background: linear-gradient(140deg, rgba(204,222,208,.42), rgba(38,69,62,.42)); animation: mountain-rise 9s ease-in-out 2 alternate; }
.scene-mountain .scene-shape-two { right: -10%; bottom: -20%; width: 64%; height: 40%; opacity: .75; animation-delay: -4s; }
.scene-wetlands .scene-orb { top: 25%; right: 23%; background: radial-gradient(circle, rgba(153,219,206,.3), rgba(69,147,143,.08) 59%, transparent 72%); }
.scene-wetlands .scene-shape { top: 43%; left: 40%; width: 34vw; height: 34vw; border: 1px solid rgba(193,235,219,.32); border-radius: 50%; background: transparent; animation: water-ring 5s ease-out 3; }
.scene-wetlands .scene-shape-two { animation-delay: 2.5s; }
.scene-wetlands .scene-particle { top: 30%; width: 5px; height: 5px; border-radius: 50%; background: rgba(205,235,207,.7); animation: firefly 4s ease-in-out 3; }
.scene-wetlands .particle-1 { left: 12%; }
.scene-wetlands .particle-2 { left: 27%; top: 56%; animation-delay: -2s; }
.scene-wetlands .particle-3 { left: 47%; top: 24%; animation-delay: -1s; }
.scene-wetlands .particle-4 { left: 67%; top: 63%; animation-delay: -3s; }
.scene-wetlands .particle-5 { left: 88%; top: 38%; animation-delay: -2.5s; }
.scene-farm .scene-orb { top: 7%; right: 21%; width: min(20vw,250px); background: radial-gradient(circle, rgba(246,214,153,.5), rgba(234,181,104,.09) 60%, transparent 72%); }
.scene-farm .scene-shape-one, .scene-farm .scene-shape-two { bottom: -20%; height: 40%; background: linear-gradient(180deg, rgba(146,184,111,.5), rgba(43,75,48,.04)); }
.scene-farm .scene-particle { bottom: -6%; width: 2px; height: 22px; border-radius: 100% 0; background: rgba(207,227,156,.72); transform-origin: bottom; animation: grass-sway 2.5s ease-in-out 4 alternate; }
.scene-farm .particle-1 { left: 12%; }
.scene-farm .particle-2 { left: 25%; height: 30px; animation-delay: -.8s; }
.scene-farm .particle-3 { left: 40%; height: 17px; animation-delay: -1.3s; }
.scene-farm .particle-4 { left: 57%; height: 27px; animation-delay: -.4s; }
.scene-farm .particle-5 { left: 74%; height: 19px; animation-delay: -1.7s; }
@keyframes scene-zoom { from { transform: scale(1.12); } to { transform: scale(1.025); } }
@keyframes arrival-fade { to { opacity: 0; visibility: hidden; } }
@keyframes arrival-copy-in { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@keyframes gateway-enter { 0% { opacity: 1; transform: translateX(-50%) scale(1); } 68% { opacity: 1; transform: translateX(-50%) scale(1.6); } 100% { opacity: 0; transform: translateX(-50%) scale(2.35); } }
@keyframes park-arrival-camera { from { transform: scale(1.1); } to { transform: scale(1); } }
@keyframes gateway-light-up { to { opacity: .76; } }
@keyframes gate-left-open { to { transform: rotateY(-98deg); } }
@keyframes gate-right-open { to { transform: rotateY(98deg); } }
@keyframes arrival-progress { to { transform: scaleX(1); } }
@keyframes route-travel { to { stroke-dashoffset: -40; } }
@keyframes marker-arrive { from { opacity: 0; translate: 0 12px; scale: .94; } to { opacity: 1; translate: 0 0; scale: 1; } }
@keyframes selected-ring { 0% { opacity: .7; scale: .95; } 100% { opacity: 0; scale: 1.1; } }
@keyframes scene-copy-in { from { opacity: 0; translate: 0 22px; } to { opacity: 1; translate: 0 0; } }
@keyframes panel-arrive { from { opacity: 0; translate: 32px 0; } to { opacity: 1; translate: 0 0; } }
@keyframes ocean-tide { to { translate: 2% -10px; scale: 1.03; } }
@keyframes bubble-rise { 0% { opacity: 0; translate: 0 0; scale: .7; } 15% { opacity: .85; } 88% { opacity: .68; } 100% { opacity: 0; translate: 18px -110svh; scale: 1.18; } }
@keyframes dust-float { 0%,100% { opacity: 0; translate: -10px 0; } 50% { opacity: .8; translate: 30px -20px; } }
@keyframes canopy-sway { to { rotate: 8deg; translate: 8px 7px; } }
@keyframes leaf-drift { 0%,100% { opacity: 0; translate: 0 0; rotate: 0deg; } 30%,70% { opacity: .72; } 50% { translate: 34px 30px; rotate: 28deg; } }
@keyframes aurora-drift { to { translate: 7% 9px; scale: 1.05; opacity: .7; } }
@keyframes snow-fall { 0% { opacity: 0; translate: 0 -12px; } 15%,80% { opacity: .8; } 100% { opacity: 0; translate: 24px 105svh; } }
@keyframes mountain-rise { to { translate: 0 -8px; } }
@keyframes water-ring { 0% { opacity: .6; scale: .58; } 100% { opacity: 0; scale: 1.45; } }
@keyframes firefly { 0%,100% { opacity: .15; scale: .72; } 50% { opacity: .9; scale: 1.28; } }
@keyframes grass-sway { to { rotate: 19deg; } }

@media (max-width: 960px) {
  .zoo-map-page { height: 100svh; min-height: 0; }
  .map-hud { top: 15px; left: 18px; right: 18px; grid-template-columns: 1fr auto; gap: 9px 14px; padding: 9px 11px; }
  .map-hud-title { grid-column: 1; grid-row: 2; justify-self: start; text-align: left; }
  .map-hud-actions { grid-column: 2; grid-row: 1 / span 2; flex-direction: column; align-items: flex-end; gap: 9px; }
  .map-hint, .map-compass { display: none; }
  .map-zone { width: clamp(130px, 17vw, 164px); }
  .scene-content { grid-template-columns: minmax(0,1fr) minmax(350px,420px); gap: 26px; padding-right: 28px; padding-left: 28px; }
  .scene-intro h1 { font-size: clamp(4rem,8vw,7rem); }
}
@media (max-width: 760px) {
  .zoo-map-page { height: 100svh; min-height: 0; }
  .arrival-gateway { bottom: -12%; width: 96vw; height: 66vh; min-height: 280px; }
  .gateway-door { height: 54%; }
  .gateway-pillar { height: 60%; }
  .gateway-sign { top: 20%; padding: 8px 11px; font-size: .45rem; }
  .arrival-copy { top: 30px; }
  .arrival-copy h2 { font-size: clamp(3rem,12vw,4.7rem); }
  .arrival-copy p { font-size: .68rem; }
  .arrival-kicker { font-size: .51rem; }
  .arrival-skip { top: 13px; right: 12px; }
  .map-hud-title h1 { font-size: 1.3rem; }
  .map-hud-title > span { font-size: .47rem; }
  .map-screen .map-live { font-size: .48rem; }
  .map-zone { width: clamp(126px, 39vw, 178px); min-height: 68px; gap: 6px; padding: 6px; }
  .zone-marker-art { width: 35px; height: 35px; flex-basis: 35px; border-radius: 11px 50% 50% 50%; }
  .zone-marker-art svg { width: 22px; height: 22px; }
  .zone-marker-art::after { width: 5px; height: 5px; right: 2px; bottom: 2px; }
  .zone-marker-copy { gap: 3px; }
  .zone-marker-copy strong { font-size: .65rem; }
  .zone-marker-theme { font-size: .39rem; letter-spacing: .08em; }
  .zone-marker-residents { padding: 2px 5px; font-size: .44rem; }
  .zone-marker-number { min-width: 18px; height: 14px; padding: 0 3px; }
  .zone-marker-arrow { width: 21px; height: 21px; flex-basis: 21px; padding: 4px; }
  .map-zone.zone-1 { --map-x: 22% !important; --map-y: 21% !important; }
  .map-zone.zone-2 { --map-x: 77% !important; --map-y: 21% !important; }
  .map-zone.zone-3 { --map-x: 22% !important; --map-y: 35% !important; }
  .map-zone.zone-4 { --map-x: 77% !important; --map-y: 35% !important; }
  .map-zone.zone-5 { --map-x: 22% !important; --map-y: 49% !important; }
  .map-zone.zone-6 { --map-x: 77% !important; --map-y: 49% !important; }
  .map-zone.zone-7 { --map-x: 22% !important; --map-y: 63% !important; }
  .map-zone.zone-8 { --map-x: 77% !important; --map-y: 63% !important; }
  .map-zone.zone-9 { --map-x: 22% !important; --map-y: 77% !important; }
  .map-zone.zone-10 { --map-x: 77% !important; --map-y: 77% !important; }
  .scene-nav { top: 13px; left: 14px; right: 14px; }
  .scene-content { display: flex; height: calc(100% - 72px); flex-direction: column; align-items: stretch; gap: 12px; padding: 82px 14px 12px; }
  .scene-intro { flex: 0 0 auto; max-width: 100%; padding: 0 4px; }
  .scene-kicker { font-size: .49rem; }
  .scene-intro h1 { margin-top: 9px; font-size: clamp(2.8rem,11vw,4.4rem); }
  .scene-intro > p { display: -webkit-box; overflow: hidden; margin-top: 8px; font-size: .75rem; line-height: 1.45; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
  .scene-intro-meta { gap: 5px; margin-top: 9px; }
  .scene-intro-meta span { padding: 6px 8px; font-size: .48rem; }
  .scene-panel { flex: 1 1 auto; max-height: none; min-height: 0; }
  .scene-panel-top { padding: 11px 14px; font-size: .46rem; }
  .scene-panel-scroll { padding: 14px; }
  .scene-panel-title { padding-bottom: 10px; }
  .scene-panel-title h2 { font-size: 1.4rem; }
  .scene-stats { gap: 5px; }
  .scene-stat { gap: 3px; padding: 8px 9px; }
  .scene-stat small { font-size: .42rem; }
  .scene-stat strong { font-size: .88rem; }
  .scene-finance-note { font-size: .5rem; }
  .scene-panel-section { margin-top: 15px; }
  .scene-section-heading { margin-bottom: 7px; font-size: .48rem; }
  .scene-animal { grid-template-columns: 48px minmax(0,1fr); gap: 8px; padding: 7px; }
  .scene-animal > img { width: 48px; height: 48px; }
  .scene-animal-title h3 { font-size: .7rem; }
  .scene-animal-copy > p { font-size: .52rem; }
  .scene-animal-facts { gap: 4px 7px; font-size: .46rem; }
  .scene-food { grid-template-columns: 38px minmax(0,1fr) auto; gap: 7px; padding: 6px; }
  .scene-food-image { width: 38px; height: 38px; }
  .scene-food-copy h3 { font-size: .65rem; }
  .scene-food-copy p, .scene-food-copy small { font-size: .47rem; }
}
@media (max-width: 420px) {
  .map-hud { left: 12px; right: 12px; }
  .brand-mark { width: 35px; height: 35px; }
  .map-brand strong { font-size: .64rem; }
  .map-brand small { font-size: .44rem; }
  .map-hud-actions { gap: 6px; }
  .tour-button { gap: 6px; padding: 8px 10px; font-size: .58rem; }
  .map-hint { left: 14px; font-size: .57rem; }
  .map-zone { width: 43vw; min-height: 41px; }
  .zone-marker-number { width: 26px; height: 26px; flex-basis: 26px; }
  .scene-back { gap: 5px; padding: 8px 10px; font-size: .59rem; }
  .scene-counter { font-size: .48rem; }
  .scene-next-prev { gap: 4px; }
  .scene-next-prev button { width: 32px; height: 32px; }
  .scene-content { padding-right: 10px; padding-left: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .zone-scene *, .map-screen *, .scene-transition-enter-active, .scene-transition-leave-active { animation: none !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
</style>

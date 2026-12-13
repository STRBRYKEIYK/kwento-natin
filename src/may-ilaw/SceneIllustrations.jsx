import React from 'react';

function ArrivalHouseSvg({ doorOpening }) {
  return (
    <svg
      viewBox="0 0 640 360"
      className={`mi-svg mi-svg--arrival${doorOpening ? ' is-opening' : ''}`}
      role="img"
      aria-label="A cozy future home at night with warm glowing windows beneath a starry sky"
    >
      <defs>
        <linearGradient id="mi-night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09111b" />
          <stop offset="55%" stopColor="#121f2e" />
          <stop offset="100%" stopColor="#1b2a36" />
        </linearGradient>
        <radialGradient id="mi-moon-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f9e6be" stopOpacity="0.42" />
          <stop offset="48%" stopColor="#f1d39a" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#f1d39a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mi-window-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd791" stopOpacity="0.72" />
          <stop offset="45%" stopColor="#f2a858" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#f2a858" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mi-door-spill" cx="50%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffe4ad" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#e89f4e" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#e89f4e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mi-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3c2f2d" />
          <stop offset="100%" stopColor="#261e1d" />
        </linearGradient>
        <linearGradient id="mi-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8d725a" />
          <stop offset="100%" stopColor="#695240" />
        </linearGradient>
        <linearGradient id="mi-lawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c2a27" />
          <stop offset="100%" stopColor="#0f1818" />
        </linearGradient>
        <linearGradient id="mi-path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8f785c" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#3c342c" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      <rect width="640" height="360" fill="url(#mi-night-sky)" />

      {/* Distant hills */}
      <path d="M0 268 Q130 222 270 250 T540 238 L640 254 V360 H0 Z" fill="#131e25" />

      {/* Moon + halo */}
      <circle cx="516" cy="70" r="78" fill="url(#mi-moon-halo)" />
      <circle cx="516" cy="70" r="24" fill="#f7e4bc" />
      <circle cx="508" cy="64" r="4" fill="#e9cfa0" opacity="0.55" />
      <circle cx="523" cy="76" r="2.8" fill="#e9cfa0" opacity="0.45" />

      {/* Stars */}
      <g fill="#f5e7ca">
        <circle className="mi-star mi-star--1" cx="72" cy="46" r="1.7" />
        <circle className="mi-star mi-star--2" cx="148" cy="74" r="1.3" />
        <circle className="mi-star mi-star--3" cx="222" cy="36" r="1.9" />
        <circle className="mi-star mi-star--1" cx="312" cy="54" r="1.4" />
        <circle className="mi-star mi-star--2" cx="386" cy="34" r="1.6" />
        <circle className="mi-star mi-star--3" cx="436" cy="86" r="1.2" />
        <circle className="mi-star mi-star--1" cx="582" cy="116" r="1.6" />
        <circle className="mi-star mi-star--2" cx="104" cy="118" r="1.2" />
        <circle className="mi-star mi-star--3" cx="268" cy="88" r="1.1" />
      </g>

      {/* Lawn & gravel path */}
      <path d="M0 296 Q175 262 320 286 T640 278 V360 H0 Z" fill="url(#mi-lawn)" />
      <path d="M292 292 L348 292 L416 360 L226 360 Z" fill="url(#mi-path)" />
      <ellipse cx="320" cy="316" rx="110" ry="26" fill="url(#mi-door-spill)" opacity="0.55" />

      {/* Left & right silhouettes of pine trees */}
      <g fill="#1c2f2a">
        <path d="M74 294 V212" stroke="#2c241e" strokeWidth="7" />
        <path d="M36 226 L74 148 L112 226 Z" />
        <path d="M26 264 L74 176 L122 264 Z" />
        <path d="M126 292 L148 232 L170 292 Z" opacity="0.82" />
      </g>
      <g fill="#1a2c27">
        <path d="M558 292 V222" stroke="#2c241e" strokeWidth="6" />
        <path d="M526 232 L558 164 L590 232 Z" />
        <path d="M518 268 L558 190 L598 268 Z" />
      </g>

      {/* Chimney with gentle smoke */}
      <rect x="406" y="88" width="28" height="58" rx="2" fill="#4f3e38" />
      <rect x="402" y="84" width="36" height="8" rx="2" fill="#3a2c28" />
      <g className="mi-smoke" fill="none" stroke="#e5d9c8" strokeOpacity="0.24" strokeWidth="3" strokeLinecap="round">
        <path d="M420 80 C414 64 428 52 422 36" />
        <path d="M426 76 C434 60 422 46 432 28" />
      </g>

      {/* Main house structure */}
      <rect x="148" y="160" width="344" height="134" rx="4" fill="url(#mi-wall)" />
      {/* Subtle horizontal timber siding */}
      <g stroke="#544032" strokeOpacity="0.34" strokeWidth="1.2">
        <line x1="148" y1="184" x2="492" y2="184" />
        <line x1="148" y1="208" x2="492" y2="208" />
        <line x1="148" y1="232" x2="492" y2="232" />
        <line x1="148" y1="256" x2="492" y2="256" />
        <line x1="148" y1="280" x2="492" y2="280" />
      </g>

      {/* Roof & gable */}
      <path d="M122 168 L320 68 L518 168 Z" fill="url(#mi-roof)" />
      <path d="M122 168 L320 68 L518 168" fill="none" stroke="#70594d" strokeWidth="4" strokeLinejoin="round" />

      {/* Attic round window */}
      <circle cx="320" cy="128" r="18" fill="#ffd995" stroke="#473428" strokeWidth="4" />
      <path d="M320 110 V146 M302 128 H338" stroke="#473428" strokeWidth="2.5" />
      <circle cx="320" cy="128" r="46" fill="url(#mi-window-glow)" opacity="0.6" />

      {/* Warm windows */}
      <g>
        <rect x="180" y="190" width="70" height="62" rx="3" fill="#ffd690" stroke="#4a372a" strokeWidth="5" />
        <path d="M215 190 V252 M180 221 H250" stroke="#4a372a" strokeWidth="3.5" />
        <rect x="174" y="252" width="82" height="7" rx="2" fill="#4a372a" />
        <circle cx="215" cy="221" r="92" fill="url(#mi-window-glow)" />

        <rect x="390" y="190" width="70" height="62" rx="3" fill="#ffd690" stroke="#4a372a" strokeWidth="5" />
        <path d="M425 190 V252 M390 221 H460" stroke="#4a372a" strokeWidth="3.5" />
        <rect x="384" y="252" width="82" height="7" rx="2" fill="#4a372a" />
        <circle cx="425" cy="221" r="92" fill="url(#mi-window-glow)" />
      </g>

      {/* Porch canopy & warm lamp */}
      <path d="M272 192 L320 172 L368 192 Z" fill="#3a2d29" />
      <line x1="320" y1="184" x2="320" y2="196" stroke="#2c211d" strokeWidth="2" />
      <circle cx="320" cy="199" r="5" fill="#ffe7b0" />
      <circle cx="320" cy="199" r="28" fill="url(#mi-window-glow)" opacity="0.85" />

      {/* Front door frame + inner warm light */}
      <rect x="284" y="204" width="72" height="90" rx="3" fill="#ffe3aa" />
      <g className="mi-door-leaf">
        <rect x="286" y="206" width="68" height="88" rx="2" fill="#49352a" stroke="#31221b" strokeWidth="3" />
        <rect x="296" y="216" width="48" height="24" rx="2" fill="#ffd894" stroke="#3a281f" strokeWidth="2.5" />
        <rect x="296" y="248" width="48" height="36" rx="2" fill="#3e2c22" stroke="#31221b" strokeWidth="2" />
        <circle cx="344" cy="252" r="3.4" fill="#f3ca87" />
      </g>

      {/* Porch steps */}
      <rect x="274" y="293" width="92" height="7" rx="2" fill="#635344" />
      <rect x="266" y="300" width="108" height="7" rx="2" fill="#4d4035" />

      {/* Fireflies */}
      <g fill="#ffe19e">
        <circle className="mi-firefly mi-firefly--1" cx="136" cy="264" r="2.2" />
        <circle className="mi-firefly mi-firefly--2" cx="212" cy="306" r="1.9" />
        <circle className="mi-firefly mi-firefly--3" cx="468" cy="284" r="2.3" />
        <circle className="mi-firefly mi-firefly--4" cx="508" cy="242" r="1.8" />
      </g>
    </svg>
  );
}

function DoorwaySvg() {
  return (
    <svg
      viewBox="0 0 640 360"
      className="mi-svg mi-svg--interior"
      role="img"
      aria-label="A warm home entryway with two riding helmets, a key hook for Choco, and a welcome mat"
    >
      <defs>
        <linearGradient id="mi-foyer-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#261d19" />
          <stop offset="55%" stopColor="#352822" />
          <stop offset="100%" stopColor="#211814" />
        </linearGradient>
        <radialGradient id="mi-pendant-glow" cx="50%" cy="22%" r="60%">
          <stop offset="0%" stopColor="#ffe2a8" stopOpacity="0.46" />
          <stop offset="52%" stopColor="#d9944c" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#211814" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mi-wood-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f392b" />
          <stop offset="100%" stopColor="#2a1d16" />
        </linearGradient>
      </defs>

      <rect width="640" height="360" fill="url(#mi-foyer-wall)" />
      {/* Wainscoting */}
      <rect x="0" y="218" width="640" height="66" fill="#2c201b" />
      <line x1="0" y1="218" x2="640" y2="218" stroke="#624b3c" strokeWidth="3" />
      {/* Wood floor */}
      <rect x="0" y="280" width="640" height="80" fill="url(#mi-wood-floor)" />
      <g stroke="#2a1d15" strokeOpacity="0.45" strokeWidth="1.5">
        <line x1="0" y1="304" x2="640" y2="304" />
        <line x1="0" y1="330" x2="640" y2="330" />
      </g>

      {/* Pendant lamp + warm cone */}
      <rect width="640" height="360" fill="url(#mi-pendant-glow)" />
      <line x1="320" y1="0" x2="320" y2="54" stroke="#18120f" strokeWidth="2.5" />
      <path d="M294 68 Q320 42 346 68 Z" fill="#c9935a" />
      <ellipse cx="320" cy="70" rx="16" ry="5" fill="#fff0c9" />

      {/* Coat & helmet wall shelf on left */}
      <rect x="96" y="118" width="212" height="14" rx="4" fill="#6b4e39" />
      <rect x="108" y="132" width="188" height="12" rx="3" fill="#533b2b" />

      {/* Two helmets side by side */}
      <g transform="translate(132, 140)">
        {/* Chico's helmet (deep slate / charcoal) */}
        <path d="M12 42 C12 14 34 2 56 2 C76 2 90 16 90 40 C90 54 80 62 66 62 L24 62 C15 62 12 52 12 42 Z" fill="#2e3942" stroke="#1b2228" strokeWidth="2.5" />
        <path d="M46 16 C64 16 78 24 84 36 L52 38 C46 32 44 24 46 16 Z" fill="#89a1b0" opacity="0.72" />
        <path d="M24 22 C30 14 40 10 50 10" stroke="#7f93a3" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(218, 144)">
        {/* Chica's helmet (warm cream / blush) */}
        <path d="M10 40 C10 14 30 2 52 2 C72 2 84 16 84 38 C84 52 74 58 62 58 L22 58 C14 58 10 50 10 40 Z" fill="#e6cfbc" stroke="#8a6c56" strokeWidth="2.5" />
        <path d="M42 15 C58 15 72 23 78 34 L48 36 C42 30 40 22 42 15 Z" fill="#5d4c45" opacity="0.78" />
        <circle cx="28" cy="24" r="3" fill="#d99a8c" />
      </g>

      {/* Wooden key holder plaque ("CHOCO") on right */}
      <g transform="translate(382, 126)">
        <rect x="0" y="0" width="152" height="74" rx="8" fill="#5c4230" stroke="#87654a" strokeWidth="2" />
        <text x="76" y="25" textAnchor="middle" fill="#f3d7ad" fontFamily="'DM Sans', sans-serif" fontSize="11" letterSpacing="4">
          CHOCO &amp; HOME
        </text>
        <line x1="22" y1="35" x2="130" y2="35" stroke="#a6815d" strokeOpacity="0.4" strokeWidth="1" />
        {/* Brass hooks + keys */}
        <g stroke="#e6be82" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M44 46 V54 C44 58 48 58 48 54" />
          <path d="M106 46 V54 C106 58 110 58 110 54" />
        </g>
        {/* Key 1: Choco scooter key */}
        <circle cx="46" cy="64" r="5" fill="none" stroke="#f0ca8e" strokeWidth="2" />
        <rect x="40" y="70" width="12" height="22" rx="3" fill="#3a2c26" stroke="#c89e67" strokeWidth="1.5" />
        <rect x="44" y="92" width="4" height="12" rx="1" fill="#d6b482" />
        {/* Key 2: House key */}
        <circle cx="108" cy="64" r="5" fill="none" stroke="#f0ca8e" strokeWidth="2" />
        <path d="M108 69 V95 M108 86 H114 M108 91 H113" stroke="#f0ca8e" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Bench with two pairs of slippers */}
      <rect x="116" y="248" width="176" height="12" rx="3" fill="#73533d" />
      <rect x="128" y="260" width="10" height="34" fill="#523929" />
      <rect x="270" y="260" width="10" height="34" fill="#523929" />

      {/* Welcome mat */}
      <path d="M232 308 L408 308 L434 342 L206 342 Z" fill="#8b6b4d" stroke="#5d442e" strokeWidth="2.5" />
      <text x="320" y="330" textAnchor="middle" fill="#f7e4c5" fontFamily="'Cormorant Garamond', Georgia, serif" fontSize="16" letterSpacing="4">
        TULOY KA, MAHAL
      </text>
    </svg>
  );
}

function KitchenSvg() {
  return (
    <svg
      viewBox="0 0 640 360"
      className="mi-svg mi-svg--kitchen"
      role="img"
      aria-label="A cozy nighttime kitchen with a simmering pot, two mugs on the counter, and warm under-cabinet lights"
    >
      <defs>
        <linearGradient id="mi-kit-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1f1b1a" />
          <stop offset="60%" stopColor="#2e2521" />
          <stop offset="100%" stopColor="#1c1614" />
        </linearGradient>
        <radialGradient id="mi-kit-glow" cx="46%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#ffcf88" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#cf8241" stopOpacity="0.11" />
          <stop offset="100%" stopColor="#1c1614" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="360" fill="url(#mi-kit-wall)" />
      {/* Subtle tile backsplash */}
      <g stroke="#443731" strokeOpacity="0.35" strokeWidth="1">
        <line x1="40" y1="165" x2="600" y2="165" />
        <line x1="40" y1="195" x2="600" y2="195" />
        <line x1="40" y1="225" x2="600" y2="225" />
      </g>
      <rect width="640" height="360" fill="url(#mi-kit-glow)" />

      {/* Open wooden shelf with jars & recipe book */}
      <rect x="86" y="102" width="468" height="12" rx="3" fill="#6b4e38" />
      {/* Under-shelf warm LED strip */}
      <rect x="100" y="114" width="440" height="3" fill="#ffd995" opacity="0.72" />

      {/* Jars on shelf */}
      <rect x="122" y="64" width="28" height="38" rx="5" fill="#d9c6ad" fillOpacity="0.24" stroke="#c8ab87" strokeWidth="1.5" />
      <rect x="126" y="59" width="20" height="6" rx="2" fill="#7a593f" />
      <rect x="162" y="72" width="24" height="30" rx="4" fill="#d9c6ad" fillOpacity="0.24" stroke="#c8ab87" strokeWidth="1.5" />
      <rect x="165" y="67" width="18" height="6" rx="2" fill="#7a593f" />

      {/* Little potted herb */}
      <path d="M294 102 L300 78 H326 L332 102 Z" fill="#a26348" />
      <path d="M313 78 C302 62 296 58 292 64 M313 78 C312 58 318 52 324 58 M313 78 C326 66 334 64 336 72" stroke="#6c8d67" strokeWidth="3.5" strokeLinecap="round" fill="none" />

      {/* Recipe notebook leaning on shelf */}
      <rect x="444" y="58" width="40" height="44" rx="3" fill="#8b4f3d" stroke="#d8b083" strokeWidth="1.5" />
      <line x1="452" y1="68" x2="476" y2="68" stroke="#f0d5b0" strokeWidth="1.5" />
      <line x1="452" y1="76" x2="472" y2="76" stroke="#f0d5b0" strokeOpacity="0.6" strokeWidth="1.5" />

      {/* Hanging kitchen towel on right */}
      <rect x="500" y="138" width="44" height="58" rx="4" fill="#d8c3a8" />
      <line x1="500" y1="152" x2="544" y2="152" stroke="#a66f53" strokeWidth="2.5" />
      <line x1="500" y1="184" x2="544" y2="184" stroke="#a66f53" strokeWidth="2.5" />

      {/* Countertop & lower cabinets */}
      <rect x="40" y="246" width="560" height="16" rx="3" fill="#7c5d45" />
      <rect x="52" y="262" width="536" height="98" fill="#2c211c" />
      <rect x="74" y="278" width="150" height="72" rx="3" fill="#362922" stroke="#4f3d33" strokeWidth="1.5" />
      <rect x="246" y="278" width="150" height="72" rx="3" fill="#362922" stroke="#4f3d33" strokeWidth="1.5" />
      <rect x="418" y="278" width="150" height="72" rx="3" fill="#362922" stroke="#4f3d33" strokeWidth="1.5" />

      {/* Stove + simmering pot */}
      <rect x="164" y="240" width="136" height="8" rx="2" fill="#181515" />
      <ellipse cx="232" cy="240" rx="40" ry="3.5" fill="#f39e51" opacity="0.82" />
      <rect x="184" y="192" width="96" height="48" rx="9" fill="#5e4338" stroke="#9d7b63" strokeWidth="2" />
      <path d="M180 206 H168 M284 206 H296" stroke="#c89e6e" strokeWidth="4" strokeLinecap="round" />
      <path d="M182 192 Q232 178 282 192 Z" fill="#785848" />
      <circle cx="232" cy="183" r="4.5" fill="#d9b07c" />

      {/* Animated steam curls */}
      <g className="mi-steam" fill="none" stroke="#f5e3c8" strokeWidth="2.4" strokeLinecap="round">
        <path d="M214 174 C208 158 222 148 216 132" opacity="0.58" />
        <path d="M232 170 C240 152 224 140 234 122" opacity="0.72" />
        <path d="M250 174 C244 158 258 148 252 134" opacity="0.5" />
      </g>

      {/* Two warm mugs side by side */}
      <g transform="translate(382, 212)">
        <rect x="0" y="0" width="28" height="34" rx="5" fill="#e7d3ba" />
        <path d="M28 8 C37 8 37 24 28 24" fill="none" stroke="#e7d3ba" strokeWidth="3.5" />
        <rect x="44" y="2" width="28" height="32" rx="5" fill="#c98f79" />
        <path d="M72 10 C81 10 81 24 72 24" fill="none" stroke="#c98f79" strokeWidth="3.5" />
      </g>
    </svg>
  );
}

function TerraceSvg({ fanned }) {
  return (
    <svg
      viewBox="0 0 640 360"
      className={`mi-svg mi-svg--terrace${fanned ? ' is-fanned' : ''}`}
      role="img"
      aria-label="An evening terrace under string lights with a warm glowing charcoal grill and two chairs side by side"
    >
      <defs>
        <linearGradient id="mi-terrace-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09101a" />
          <stop offset="65%" stopColor="#152130" />
          <stop offset="100%" stopColor="#202a31" />
        </linearGradient>
        <radialGradient id="mi-ember-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff9447" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#e85f2e" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#e85f2e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mi-bulb-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe7ae" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#ffe7ae" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="360" fill="url(#mi-terrace-sky)" />

      {/* Crescent moon & stars */}
      <path d="M532 54 A20 20 0 1 0 554 78 A16 16 0 1 1 532 54 Z" fill="#f4dfba" />
      <g fill="#f3e5c7">
        <circle className="mi-star mi-star--1" cx="92" cy="48" r="1.6" />
        <circle className="mi-star mi-star--2" cx="242" cy="34" r="1.4" />
        <circle className="mi-star mi-star--3" cx="388" cy="52" r="1.8" />
        <circle className="mi-star mi-star--1" cx="468" cy="36" r="1.3" />
      </g>

      {/* String fairy lights draped across terrace */}
      <path d="M24 58 Q186 122 324 88 T616 62" fill="none" stroke="#3c352f" strokeWidth="2" />
      {[86, 152, 224, 298, 372, 444, 514, 574].map((x, idx) => {
        const y = [80, 96, 100, 92, 82, 84, 82, 72][idx];
        return (
          <g key={x} className={`mi-bulb mi-bulb--${(idx % 3) + 1}`}>
            <circle cx={x} cy={y + 6} r="18" fill="url(#mi-bulb-glow)" />
            <circle cx={x} cy={y + 6} r="4.2" fill="#fff0c5" />
          </g>
        );
      })}

      {/* Terrace railing & deck */}
      <g stroke="#3c2f27" strokeWidth="4">
        <line x1="0" y1="214" x2="640" y2="214" />
        <line x1="0" y1="262" x2="640" y2="262" />
        {[40, 120, 200, 280, 360, 440, 520, 600].map((x) => (
          <line key={x} x1={x} y1="214" x2={x} y2="274" strokeWidth="3" />
        ))}
      </g>
      <rect x="0" y="268" width="640" height="92" fill="#31241c" />
      <g stroke="#221813" strokeWidth="1.5">
        <line x1="0" y1="296" x2="640" y2="296" />
        <line x1="0" y1="326" x2="640" y2="326" />
      </g>

      {/* Charcoal grill on left */}
      <g transform="translate(132, 198)">
        <ellipse cx="64" cy="36" rx="76" ry="54" fill="url(#mi-ember-glow)" className="mi-ember-pulse" />
        {/* Grill legs */}
        <line x1="36" y1="64" x2="26" y2="114" stroke="#47413d" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="92" y1="64" x2="102" y2="114" stroke="#47413d" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="64" y1="66" x2="64" y2="112" stroke="#3b3633" strokeWidth="4" strokeLinecap="round" />
        {/* Kettle bowl */}
        <path d="M18 38 C18 68 40 76 64 76 C88 76 110 68 110 38 Z" fill="#252325" stroke="#4c4749" strokeWidth="2" />
        {/* Glowing coals */}
        <ellipse cx="64" cy="38" rx="42" ry="9" fill="#3b1b13" />
        <g className="mi-ember-pulse">
          <ellipse cx="50" cy="38" rx="14" ry="4" fill="#ff7b38" />
          <ellipse cx="74" cy="39" rx="16" ry="4.5" fill="#ffa14a" />
          <ellipse cx="62" cy="36" rx="10" ry="3" fill="#ffd27d" />
        </g>
        {/* Grate lines */}
        <line x1="22" y1="36" x2="106" y2="36" stroke="#7d7774" strokeWidth="2" />
        {/* Rising smoke & tiny sparks */}
        <g className="mi-steam" fill="none" stroke="#e9dbc8" strokeWidth="2.2" strokeLinecap="round">
          <path d="M52 24 C44 8 60 -2 54 -18" opacity="0.48" />
          <path d="M74 22 C82 6 68 -6 78 -22" opacity="0.56" />
        </g>
        <g fill="#ffbb66">
          <circle className="mi-spark mi-spark--1" cx="56" cy="18" r="1.8" />
          <circle className="mi-spark mi-spark--2" cx="72" cy="14" r="1.5" />
          <circle className="mi-spark mi-spark--3" cx="62" cy="8" r="1.3" />
        </g>
      </g>

      {/* Two cozy wooden chairs side by side + small table */}
      <g transform="translate(342, 206)">
        {/* Chair 1 */}
        <rect x="8" y="18" width="54" height="44" rx="6" fill="#6f4f38" stroke="#453021" strokeWidth="2" />
        <rect x="4" y="56" width="62" height="12" rx="4" fill="#846046" />
        <line x1="12" y1="68" x2="8" y2="106" stroke="#4d3525" strokeWidth="5" strokeLinecap="round" />
        <line x1="58" y1="68" x2="62" y2="106" stroke="#4d3525" strokeWidth="5" strokeLinecap="round" />

        {/* Small round side table with two plates/drinks */}
        <rect x="82" y="64" width="44" height="8" rx="3" fill="#7c5a40" />
        <line x1="104" y1="72" x2="104" y2="106" stroke="#4d3525" strokeWidth="5" strokeLinecap="round" />
        <line x1="90" y1="106" x2="118" y2="106" stroke="#4d3525" strokeWidth="4" strokeLinecap="round" />
        <rect x="92" y="50" width="9" height="14" rx="2" fill="#e8d6be" />
        <rect x="107" y="52" width="9" height="12" rx="2" fill="#d9a189" />

        {/* Chair 2 */}
        <rect x="142" y="18" width="54" height="44" rx="6" fill="#6f4f38" stroke="#453021" strokeWidth="2" />
        <rect x="138" y="56" width="62" height="12" rx="4" fill="#846046" />
        <line x1="146" y1="68" x2="142" y2="106" stroke="#4d3525" strokeWidth="5" strokeLinecap="round" />
        <line x1="192" y1="68" x2="196" y2="106" stroke="#4d3525" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function WarmLightSvg({ brightened }) {
  return (
    <svg
      viewBox="0 0 640 360"
      className={`mi-svg mi-svg--prayer${brightened ? ' is-brightened' : ''}`}
      role="img"
      aria-label="A warm glowing lamp beside an open book and a quiet night window"
    >
      <defs>
        <linearGradient id="mi-prayer-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#131823" />
          <stop offset="100%" stopColor="#201916" />
        </linearGradient>
        <radialGradient id="mi-lamp-aura" cx="50%" cy="48%" r="54%">
          <stop offset="0%" stopColor="#ffe5ad" stopOpacity={brightened ? '0.86' : '0.62'} />
          <stop offset="42%" stopColor="#e5a256" stopOpacity={brightened ? '0.32' : '0.2'} />
          <stop offset="100%" stopColor="#201916" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="360" fill="url(#mi-prayer-bg)" />

      {/* Quiet arched night window behind */}
      <path d="M224 252 V120 A96 96 0 0 1 416 120 V252 Z" fill="#0d1725" stroke="#49392e" strokeWidth="6" />
      <path d="M320 24 V252 M224 148 H416" stroke="#49392e" strokeWidth="3.5" />
      <g fill="#f4e5c8">
        <circle className="mi-star mi-star--1" cx="268" cy="84" r="1.8" />
        <circle className="mi-star mi-star--2" cx="358" cy="70" r="1.5" />
        <circle className="mi-star mi-star--3" cx="384" cy="112" r="1.3" />
        <circle className="mi-star mi-star--1" cx="256" cy="126" r="1.4" />
      </g>

      {/* Warm radiant aura */}
      <circle cx="320" cy="192" r={brightened ? '210' : '174'} fill="url(#mi-lamp-aura)" className="mi-lamp-halo" />

      {/* Wooden table */}
      <rect x="86" y="252" width="468" height="18" rx="4" fill="#634834" />
      <rect x="112" y="270" width="416" height="90" fill="#2a1e18" />

      {/* Warm table lamp */}
      <g transform="translate(274, 140)">
        <ellipse cx="46" cy="112" rx="28" ry="7" fill="#4f3929" />
        <rect x="38" y="66" width="16" height="46" rx="4" fill="#8b6546" />
        <path d="M12 68 L24 14 H68 L80 68 Z" fill="#ffe1a3" stroke="#d9a15d" strokeWidth="2.5" />
        <ellipse cx="46" cy="68" rx="34" ry="6" fill="#fff2cc" opacity="0.88" />
      </g>

      {/* Open Bible / family prayer journal */}
      <g transform="translate(384, 224)">
        <path d="M0 24 Q28 14 54 24 Q80 14 108 24 L104 32 Q80 24 54 32 Q28 24 4 32 Z" fill="#f3e5cf" />
        <path d="M6 20 Q28 11 54 20 Q80 11 102 20" fill="none" stroke="#c8ab86" strokeWidth="1.5" />
        <path d="M54 20 V34" stroke="#b38c63" strokeWidth="1.6" />
        {/* Silk ribbon bookmark */}
        <path d="M58 28 L64 46 L59 42 L55 47 Z" fill="#c77d6b" />
      </g>

      {/* Floating warm dust motes */}
      <g fill="#ffe8b8">
        <circle className="mi-firefly mi-firefly--1" cx="252" cy="176" r="1.8" />
        <circle className="mi-firefly mi-firefly--2" cx="386" cy="158" r="2.1" />
        <circle className="mi-firefly mi-firefly--3" cx="318" cy="112" r="1.6" />
        <circle className="mi-firefly mi-firefly--4" cx="284" cy="220" r="1.5" />
      </g>
    </svg>
  );
}

export function SceneIllustration({
  sceneId,
  doorOpening = false,
  lightBrightened = false,
  embersFanned = false,
}) {
  if (sceneId === 'arrival') return <ArrivalHouseSvg doorOpening={doorOpening} />;
  if (sceneId === 'doorway') return <DoorwaySvg />;
  if (sceneId === 'kitchen') return <KitchenSvg />;
  if (sceneId === 'terrace') return <TerraceSvg fanned={embersFanned} />;
  if (sceneId === 'warm-light') return <WarmLightSvg brightened={lightBrightened} />;
  return null;
}

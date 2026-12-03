import { useId } from 'react';

function LeftShoe({ x = 0, y = 0, rotate = 0, scale = 1, tone = 'front', gradIds }) {
  const isBack = tone === 'back';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Ground contact shadow */}
      <ellipse cx="4" cy="48" rx="74" ry="12" fill="#3a2f27" fillOpacity={isBack ? '0.13' : '0.2'} />

      {/* Outsole & foxing midsole */}
      <path
        d="M-66 31 C-66 43 -48 48 2 48 C52 48 76 44 78 33 L76 23 C54 30 -36 30 -66 23 Z"
        fill={isBack ? '#e7dccb' : '#f7f0e3'}
        stroke="#6d5c4e"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Foxing stripe */}
      <path
        d="M-64 34 C-32 40 42 40 76 34"
        stroke="#8d7968"
        strokeOpacity="0.65"
        strokeWidth="1.5"
        fill="none"
      />
      {/* Bottom sole edge */}
      <path
        d="M-63 41 C-32 48 44 48 75 40"
        stroke="#5d4d40"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Main taupe suede/canvas upper */}
      <path
        d="M-64 25 L-60 -18 C-58 -31 -46 -35 -35 -30 C-22 -24 -10 -24 2 -32 C10 -37 16 -34 22 -24 C32 -8 48 2 69 7 C77 9 79 18 76 26 C52 32 -34 32 -64 25 Z"
        fill={`url(#${isBack ? gradIds.leftBack : gradIds.leftFront})`}
        stroke="#5d4d40"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      {/* Inner collar lining */}
      <path
        d="M-47 -29 C-31 -19 -10 -19 4 -29 C-7 -15 -34 -14 -47 -29 Z"
        fill="#efe5d6"
        stroke="#6d5c4e"
        strokeWidth="1.2"
      />

      {/* Heel tab & stitched heel counter */}
      <path
        d="M-60 -12 C-54 -14 -47 -9 -46 3 L-47 26"
        fill="none"
        stroke="#ede3d3"
        strokeOpacity="0.62"
        strokeWidth="1.3"
        strokeDasharray="3 3"
      />
      <path
        d="M-61 -14 L-66 -22 C-67 -25 -64 -28 -61 -26 L-55 -21"
        fill="#7f6c5c"
        stroke="#5d4d40"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Quarter panel stitching */}
      <path
        d="M-42 26 C-34 8 -14 -4 8 -4 C18 -4 26 2 34 11"
        fill="none"
        stroke="#f3eadb"
        strokeOpacity="0.62"
        strokeWidth="1.25"
        strokeDasharray="3 3"
      />

      {/* Cream rubber toe cap */}
      <path
        d="M46 27 C47 13 57 6 70 8 C77 10 79 18 76 26 C66 29 56 29 46 27 Z"
        fill={isBack ? '#ebe1d0' : '#faf4e8'}
        stroke="#6d5c4e"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M52 24 C54 15 62 11 71 12"
        fill="none"
        stroke="#c9baa5"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Eyestay & criss-cross laces */}
      <path
        d="M4 -28 L38 6"
        stroke="#5d4d40"
        strokeOpacity="0.35"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <g stroke="#faf4e8" strokeWidth="2.4" strokeLinecap="round">
        <path d="M9 -21 L20 -18" />
        <path d="M15 -14 L26 -11" />
        <path d="M21 -7 L32 -4" />
        <path d="M27 0 L38 3" />
      </g>
      <g fill="#5d4d40" stroke="#efe5d6" strokeWidth="0.9">
        <circle cx="9" cy="-21" r="2.1" />
        <circle cx="15" cy="-14" r="2.1" />
        <circle cx="21" cy="-7" r="2.1" />
        <circle cx="27" cy="0" r="2.1" />
      </g>

      {/* Soft knotted shoelace bow */}
      {!isBack && (
        <g fill="none" stroke="#fcf8f0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 -22 C1 -34 -7 -26 6 -21" />
          <path d="M10 -22 C18 -35 28 -28 13 -20" />
          <path d="M9 -20 C5 -14 2 -11 -1 -9" />
          <path d="M12 -20 C16 -13 18 -10 21 -8" />
        </g>
      )}
    </g>
  );
}

function RightShoe({ x = 0, y = 0, rotate = 0, scale = 1, tone = 'front', gradIds }) {
  const isBack = tone === 'back';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${-scale} ${scale})`}>
      {/* Ground contact shadow */}
      <ellipse cx="4" cy="45" rx="68" ry="11" fill="#4f2d30" fillOpacity={isBack ? '0.12' : '0.18'} />

      {/* Outsole & foxing midsole */}
      <path
        d="M-61 29 C-61 40 -44 45 2 45 C48 45 70 41 72 31 L70 22 C50 28 -33 28 -61 22 Z"
        fill={isBack ? '#f0e5dc' : '#fcf6ee'}
        stroke="#8d5c5d"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M-59 32 C-30 37 39 37 70 32"
        stroke="#ba8484"
        strokeOpacity="0.6"
        strokeWidth="1.4"
        fill="none"
      />
      <path
        d="M-58 39 C-29 45 41 45 69 38"
        stroke="#7f4f51"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Main dusty-rose canvas/suede upper */}
      <path
        d="M-59 23 L-55 -16 C-53 -28 -42 -32 -32 -27 C-20 -21 -9 -21 2 -29 C10 -34 15 -31 20 -22 C29 -7 44 2 63 7 C70 9 72 17 70 24 C48 30 -31 30 -59 23 Z"
        fill={`url(#${isBack ? gradIds.rightBack : gradIds.rightFront})`}
        stroke="#7f4f51"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />

      {/* Inner collar lining */}
      <path
        d="M-43 -26 C-28 -17 -9 -17 4 -26 C-6 -14 -31 -13 -43 -26 Z"
        fill="#f9f0e8"
        stroke="#8d5c5d"
        strokeWidth="1.15"
      />

      {/* Heel tab & stitched counter */}
      <path
        d="M-55 -11 C-49 -12 -43 -8 -42 3 L-43 24"
        fill="none"
        stroke="#f9efe9"
        strokeOpacity="0.65"
        strokeWidth="1.25"
        strokeDasharray="3 3"
      />
      <path
        d="M-56 -12 L-61 -20 C-62 -23 -59 -25 -56 -24 L-51 -19"
        fill="#b87d7d"
        stroke="#7f4f51"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* Quarter panel stitching */}
      <path
        d="M-38 24 C-31 8 -13 -3 7 -3 C17 -3 24 2 31 10"
        fill="none"
        stroke="#fdf4ee"
        strokeOpacity="0.68"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />

      {/* Ivory rubber toe cap */}
      <path
        d="M42 25 C43 12 53 6 64 8 C70 10 72 17 70 24 C61 27 52 27 42 25 Z"
        fill={isBack ? '#f3e9df' : '#fffaf2'}
        stroke="#8d5c5d"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M48 22 C50 14 57 10 65 11"
        fill="none"
        stroke="#d8b5b2"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Eyestay & criss-cross laces */}
      <path
        d="M4 -25 L35 6"
        stroke="#7f4f51"
        strokeOpacity="0.28"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <g stroke="#fffaf2" strokeWidth="2.2" strokeLinecap="round">
        <path d="M8 -19 L19 -16" />
        <path d="M14 -12 L25 -9" />
        <path d="M20 -5 L30 -2" />
        <path d="M25 1 L35 4" />
      </g>
      <g fill="#7f4f51" stroke="#f9f0e8" strokeWidth="0.9">
        <circle cx="8" cy="-19" r="2" />
        <circle cx="14" cy="-12" r="2" />
        <circle cx="20" cy="-5" r="2" />
        <circle cx="25" cy="1" r="2" />
      </g>

      {/* Soft knotted shoelace bow */}
      {!isBack && (
        <g fill="none" stroke="#fffbf4" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 -20 C1 -31 -6 -24 5 -19" />
          <path d="M9 -20 C17 -32 26 -25 12 -18" />
          <path d="M8 -18 C5 -12 2 -10 -1 -8" />
          <path d="M11 -18 C15 -12 17 -9 20 -7" />
        </g>
      )}
    </g>
  );
}

function MiniGoldenShoe({ x = 0, y = 0, rotate = 0, flip = 1, gradIds }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${flip} 1)`}>
      {/* Mini soft shadow */}
      <ellipse cx="2" cy="24" rx="34" ry="7" fill="#6b4c1f" fillOpacity="0.22" />

      {/* Plump cream mini sole */}
      <path
        d="M-30 14 C-30 21 -20 24 1 24 C22 24 34 21 35 15 L34 10 C22 14 -16 14 -30 10 Z"
        fill="#fffaf0"
        stroke="#9b7030"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M-28 20 C-12 24 18 24 33 19"
        stroke="#8d6326"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />

      {/* Warm honey-gold rounded mini upper */}
      <path
        d="M-29 12 L-27 -9 C-26 -17 -19 -19 -13 -16 C-6 -12 0 -12 6 -16 C11 -19 14 -16 17 -10 C21 -2 27 1 32 4 C36 6 36 12 34 15 C22 18 -16 18 -29 12 Z"
        fill={`url(#${gradIds.little})`}
        stroke="#8f6527"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Soft cream collar rim */}
      <path
        d="M-20 -15 C-12 -10 -2 -10 5 -15 C-1 -8 -14 -8 -20 -15 Z"
        fill="#fff7e5"
        stroke="#9b7030"
        strokeWidth="1"
      />

      {/* Rounded cream mini toe cap */}
      <path
        d="M19 15 C20 7 25 3 31 4 C35 6 36 11 34 15 C29 16 24 16 19 15 Z"
        fill="#fffbf2"
        stroke="#9b7030"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Delicate topstitching */}
      <path
        d="M-18 13 C-14 4 -4 -2 6 -2"
        fill="none"
        stroke="#fff9ea"
        strokeOpacity="0.8"
        strokeWidth="1.1"
        strokeDasharray="2.5 2.5"
      />

      {/* Tiny cream double laces & bow */}
      <g stroke="#fffdf7" strokeWidth="1.8" strokeLinecap="round">
        <path d="M5 -10 L13 -8" />
        <path d="M9 -4 L17 -2" />
      </g>
      <g fill="#8f6527">
        <circle cx="5" cy="-10" r="1.4" />
        <circle cx="9" cy="-4" r="1.4" />
      </g>
      <g fill="none" stroke="#fffdf7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 -11 C1 -18 -4 -14 3 -10" />
        <path d="M6 -11 C11 -18 16 -14 8 -9" />
      </g>
    </g>
  );
}

export default function AngKutobShoeScene({
  stageId = 'us',
  thirdVisible = false,
  leftLabel = '',
  rightLabel = '',
  littleLabel = '',
  sceneDescription = '',
}) {
  const uid = useId().replace(/:/g, '');
  const titleId = `ak-scene-title-${uid}`;
  const descId = `ak-scene-desc-${uid}`;

  const gradIds = {
    bg: `ak-field-${uid}`,
    sun: `ak-sun-${uid}`,
    shadow: `ak-oval-${uid}`,
    leftFront: `ak-lf-${uid}`,
    leftBack: `ak-lb-${uid}`,
    rightFront: `ak-rf-${uid}`,
    rightBack: `ak-rb-${uid}`,
    little: `ak-lt-${uid}`,
    littleGlow: `ak-ltg-${uid}`,
    heartGlow: `ak-hg-${uid}`,
  };

  const showDateMotifs = stageId === 'date';
  const showAwaitRing = stageId === 'third' && !thirdVisible;
  const showKeepsakeFrame = stageId === 'letters';

  const accessibleTitle = [
    leftLabel,
    thirdVisible ? littleLabel : '',
    rightLabel,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      className={`ak-shoe-stage is-stage-${stageId}${thirdVisible ? ' is-third-visible' : ' is-two-pairs'}`}
      data-testid="shoe-scene"
      data-stage={stageId}
      data-third-visible={String(thirdVisible)}
    >
      <div className="ak-shoe-canvas">
        <svg
          className="ak-shoe-svg"
          viewBox="0 0 840 450"
          fill="none"
          role="img"
          aria-labelledby={titleId}
          aria-describedby={sceneDescription ? descId : undefined}
        >
          <title id={titleId}>{accessibleTitle || 'KEEPSAKE SCENE'}</title>
          {sceneDescription && <desc id={descId}>{sceneDescription}</desc>}

          <defs>
            <radialGradient id={gradIds.bg} cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#fdf9f1" />
              <stop offset="68%" stopColor="#f6ede0" />
              <stop offset="100%" stopColor="#ece0cd" />
            </radialGradient>

            <radialGradient id={gradIds.sun} cx="50%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#f0ca82" stopOpacity={thirdVisible ? '0.34' : '0.18'} />
              <stop offset="60%" stopColor="#e2b47c" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#f6ede0" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={gradIds.shadow} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#705d4e" stopOpacity="0.22" />
              <stop offset="58%" stopColor="#8b7767" stopOpacity="0.11" />
              <stop offset="100%" stopColor="#8b7767" stopOpacity="0" />
            </radialGradient>

            <linearGradient id={gradIds.leftFront} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b09b88" />
              <stop offset="56%" stopColor="#94806e" />
              <stop offset="100%" stopColor="#776455" />
            </linearGradient>

            <linearGradient id={gradIds.leftBack} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#998574" />
              <stop offset="100%" stopColor="#6c5b4d" />
            </linearGradient>

            <linearGradient id={gradIds.rightFront} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#dfa7a6" />
              <stop offset="56%" stopColor="#c88c8c" />
              <stop offset="100%" stopColor="#a76d6e" />
            </linearGradient>

            <linearGradient id={gradIds.rightBack} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c58d8d" />
              <stop offset="100%" stopColor="#966163" />
            </linearGradient>

            <linearGradient id={gradIds.little} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f4d695" />
              <stop offset="52%" stopColor="#e3b664" />
              <stop offset="100%" stopColor="#c4903f" />
            </linearGradient>

            <radialGradient id={gradIds.littleGlow} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f5d182" stopOpacity="0.46" />
              <stop offset="55%" stopColor="#e8ba66" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#e8ba66" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={gradIds.heartGlow} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#d9968e" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#d9968e" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Warm Ivory Field */}
          <rect width="840" height="450" rx="22" fill={`url(#${gradIds.bg})`} />
          <rect
            x="14"
            y="14"
            width="812"
            height="422"
            rx="16"
            stroke="#c5ae90"
            strokeOpacity={showKeepsakeFrame ? '0.52' : '0.32'}
            strokeWidth="1.2"
          />

          {/* Subtle archival corner flourishes (deepen on Act 4) */}
          <g
            className="ak-scene-corners"
            stroke="#b69870"
            strokeOpacity={showKeepsakeFrame ? '0.68' : '0.3'}
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <path d="M32 54 V32 H54" />
            <path d="M808 54 V32 H786" />
            <path d="M32 396 V418 H54" />
            <path d="M808 396 V418 H786" />
          </g>

          {/* Warm Ambient Horizon & Arch */}
          <circle cx="420" cy="240" r="280" fill={`url(#${gradIds.sun})`} />
          <path
            d="M140 318 C220 264 620 264 700 318"
            stroke="#cdb492"
            strokeOpacity="0.34"
            strokeWidth="1.2"
            strokeDasharray="4 7"
            fill="none"
          />

          {/* ACT 2 SYMBOLIC DATE MOTIFS (subtle atmospheric linework only) */}
          <g className={`ak-date-motifs${showDateMotifs ? ' is-visible' : ''}`} aria-hidden="true">
            {/* Cinema stub silhouette (left) */}
            <g transform="translate(154 88) rotate(-8)" stroke="#9b7e63" strokeWidth="1.35">
              <path
                d="M-34 -18 H34 V-6 A6 6 0 0 0 34 6 V18 H-34 V6 A6 6 0 0 0 -34 -6 Z"
                fill="#faf4e8"
                fillOpacity="0.72"
              />
              <line x1="-12" y1="-15" x2="-12" y2="15" strokeDasharray="3 3" strokeOpacity="0.65" />
              <circle cx="11" cy="0" r="6" fill="none" strokeOpacity="0.7" />
              <path d="M8 -3 L14 3 M14 -3 L8 3" strokeOpacity="0.45" />
            </g>

            {/* Warm shared tasting bowl & steam (top center) */}
            <g transform="translate(420 68)" stroke="#9b7e63" strokeWidth="1.35" strokeLinecap="round">
              <path d="M-24 6 H24 C22 20 12 27 0 27 C-12 27 -22 20 -24 6 Z" fill="#faf4e8" fillOpacity="0.72" />
              <path d="M-10 -2 C-12 -8 -8 -12 -10 -18" strokeOpacity="0.6" />
              <path d="M0 -3 C-2 -10 2 -14 0 -21" strokeOpacity="0.7" />
              <path d="M10 -2 C8 -8 12 -12 10 -18" strokeOpacity="0.6" />
              <circle cx="-8" cy="1" r="4" fill="#ecd5b2" fillOpacity="0.75" />
              <circle cx="0" cy="0" r="4.5" fill="#ecd5b2" fillOpacity="0.75" />
              <circle cx="8" cy="1" r="4" fill="#ecd5b2" fillOpacity="0.75" />
            </g>

            {/* Twin-scoop dessert silhouette (right) */}
            <g transform="translate(686 88) rotate(8)" stroke="#9b7e63" strokeWidth="1.35" strokeLinecap="round">
              <path d="M-12 4 L0 30 L12 4 Z" fill="#faf4e8" fillOpacity="0.72" strokeLinejoin="round" />
              <circle cx="-6" cy="-4" r="9.5" fill="#e6bcbc" fillOpacity="0.6" />
              <circle cx="7" cy="-3" r="9" fill="#c6d0df" fillOpacity="0.6" />
            </g>
          </g>

          {/* ACT 4 SUBTLE KEEPSAKE SEAL SPARKLES */}
          <g className={`ak-keepsake-glints${showKeepsakeFrame ? ' is-visible' : ''}`} aria-hidden="true">
            <path d="M190 104 L193 112 L201 115 L193 118 L190 126 L187 118 L179 115 L187 112 Z" fill="#d9aa5d" fillOpacity="0.62" />
            <path d="M650 104 L653 112 L661 115 L653 118 L650 126 L647 118 L639 115 L647 112 Z" fill="#d9aa5d" fillOpacity="0.62" />
            <circle cx="420" cy="68" r="2.6" fill="#d9aa5d" fillOpacity="0.65" />
          </g>

          {/* Shared Soft Oval Ground Shadow */}
          <ellipse
            className="ak-ground-oval"
            cx="420"
            cy="354"
            rx={thirdVisible ? '316' : '294'}
            ry={thirdVisible ? '46' : '38'}
            fill={`url(#${gradIds.shadow})`}
          />

          {/* Heart Between The Two Pairs */}
          <g className={`ak-scene-heart${thirdVisible ? ' is-elevated' : ''}`}>
            <circle cx="420" cy="194" r="46" fill={`url(#${gradIds.heartGlow})`} />
            <path
              d="M420 218 C420 218 392 199 392 180 C392 169 401 162 411 165 C415.5 166.3 418.6 169.5 420 173 C421.4 169.5 424.5 166.3 429 165 C439 162 448 169 448 180 C448 199 420 218 420 218 Z"
              fill="#c9807c"
              stroke="#faf4e8"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M404 176 C404 172 408 170 412 172"
              stroke="#fdf6ee"
              strokeOpacity="0.72"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>

          {/* LEFT ADULT PAIR (WARM TAUPE) */}
          <g className="ak-pair ak-pair-left">
            <LeftShoe x={182} y={266} rotate={-7} scale={0.95} tone="back" gradIds={gradIds} />
            <LeftShoe x={246} y={292} rotate={4} scale={1.03} tone="front" gradIds={gradIds} />
          </g>

          {/* RIGHT ADULT PAIR (DUSTY ROSE) */}
          <g className="ak-pair ak-pair-right">
            <RightShoe x={656} y={268} rotate={7} scale={0.94} tone="back" gradIds={gradIds} />
            <RightShoe x={594} y={294} rotate={-4} scale={1.02} tone="front" gradIds={gradIds} />
          </g>

          {/* ACT 3 PRE-REVEAL SUNLIT NOOK INDICATOR */}
          <g className={`ak-await-nook${showAwaitRing ? ' is-visible' : ''}`} aria-hidden="true">
            <ellipse
              cx="420"
              cy="346"
              rx="86"
              ry="24"
              fill="#f1cf88"
              fillOpacity="0.2"
              stroke="#c99546"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeDasharray="5 6"
            />
            <circle cx="420" cy="346" r="4" fill="#c99546" fillOpacity="0.75" />
          </g>

          {/* FOREGROUND CENTER TINY GOLDEN THIRD PAIR */}
          <g
            className={`ak-pair ak-pair-little${thirdVisible ? ' is-revealed' : ''}`}
            aria-hidden={!thirdVisible}
          >
            <ellipse cx="420" cy="346" rx="108" ry="44" fill={`url(#${gradIds.littleGlow})`} />
            <MiniGoldenShoe x={386} y={336} rotate={-8} flip={1} gradIds={gradIds} />
            <MiniGoldenShoe x={456} y={338} rotate={8} flip={-1} gradIds={gradIds} />
          </g>
        </svg>
      </div>

      {/* CRISP READABLE LABELS ANCHORED BELOW SHOES (ZERO OVERLAP AT 320px+) */}
      <div className={`ak-shoe-labels${thirdVisible ? ' has-three' : ' has-two'}`}>
        <div className="ak-shoe-label is-left">
          <span className="ak-shoe-swatch is-left" aria-hidden="true" />
          <span>{leftLabel}</span>
        </div>

        <div
          className={`ak-shoe-label is-little${thirdVisible ? ' is-visible' : ''}`}
          aria-hidden={!thirdVisible}
        >
          {thirdVisible && (
            <>
              <span className="ak-shoe-swatch is-little" aria-hidden="true" />
              <span>{littleLabel}</span>
            </>
          )}
        </div>

        <div className="ak-shoe-label is-right">
          <span className="ak-shoe-swatch is-right" aria-hidden="true" />
          <span>{rightLabel}</span>
        </div>
      </div>
    </div>
  );
}

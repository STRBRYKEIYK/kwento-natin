import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { mediaUrl } from '../media.js';
import {
  GANTSILYO_FLOWERS,
  GANTSILYO_LETTER,
  GANTSILYO_MEMORY,
  GANTSILYO_PHOTO,
} from './gantsilyoData.js';
import '../library/styles.css';
import './GantsilyoPage.css';

const PAGE_TITLE = '11:11 SPECIAL · THE FLOWERS THAT NEVER WILT';
const EARLIER_BOUQUET_PHOTO = {
  src: '/assets/sidebyside/chicabara-flowers.jpg',
  alt: 'ANG BLUE AT WHITE NA CROCHET BOUQUET NA IBINIGAY MO SA AKIN, SA UNANG LARAWANG INIINGATAN KO.',
  caption: 'MULA PA NOONG SIMULA, INIINGATAN KO NA ANG MGA BULAKLAK MO.',
};

const FLOWER_VISUALS = [
  { variant: 'blue', slotClass: 'gnt-flower-slot-0', tilt: -10 },
  { variant: 'white', slotClass: 'gnt-flower-slot-1', tilt: 8 },
  { variant: 'blue', slotClass: 'gnt-flower-slot-2', tilt: -14 },
  { variant: 'white', slotClass: 'gnt-flower-slot-3', tilt: 4 },
  { variant: 'blue', slotClass: 'gnt-flower-slot-4', tilt: 13 },
];

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 12H5M11 6L5 12L11 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BotanicalDivider() {
  return (
    <div className="gnt-botanical-divider" aria-hidden="true">
      <span className="gnt-botanical-line" />
      <svg className="gnt-botanical-sprig" viewBox="0 0 64 20" fill="none">
        <path
          d="M6 10 C14 4 22 4 28 10 C22 16 14 16 6 10 Z"
          fill="#4a6b48"
          fillOpacity="0.32"
          stroke="#3f5e3e"
          strokeWidth="1.2"
        />
        <path
          d="M58 10 C50 4 42 4 36 10 C42 16 50 16 58 10 Z"
          fill="#4a6b48"
          fillOpacity="0.32"
          stroke="#3f5e3e"
          strokeWidth="1.2"
        />
        <circle cx="32" cy="10" r="4.2" fill="#2d839b" stroke="#fffdf8" strokeWidth="1.4" />
      </svg>
      <span className="gnt-botanical-line" />
    </div>
  );
}

function EnvelopeIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M4.5 7L12 12.8L19.5 7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function YarnFlowerGlyph({ variant = 'blue', discovered = false, active = false, uid }) {
  const isBlue = variant === 'blue';
  const petalGrad = `${uid}-petal-${variant}`;
  const centerGrad = `${uid}-center-${variant}`;

  const petalStroke = isBlue ? '#1f6479' : '#b7c7cf';
  const stitchStroke = isBlue ? '#8fd3e3' : '#d5e2e8';
  const centerStroke = isBlue ? '#cbb999' : '#1f6479';

  const petals = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <svg
      className={`gnt-yarn-flower-svg${discovered ? ' is-discovered' : ''}${active ? ' is-active' : ''}`}
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={petalGrad} cx="42%" cy="32%" r="72%">
          {isBlue ? (
            <>
              <stop offset="0%" stopColor="#77c6d8" />
              <stop offset="56%" stopColor="#3c98b0" />
              <stop offset="100%" stopColor="#246e83" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="58%" stopColor="#f5f0e5" />
              <stop offset="100%" stopColor="#ded6c7" />
            </>
          )}
        </radialGradient>
        <radialGradient id={centerGrad} cx="40%" cy="34%" r="68%">
          {isBlue ? (
            <>
              <stop offset="0%" stopColor="#fffdf7" />
              <stop offset="65%" stopColor="#f2e6cf" />
              <stop offset="100%" stopColor="#d9c6a3" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#70c2d5" />
              <stop offset="60%" stopColor="#358fa7" />
              <stop offset="100%" stopColor="#1e6175" />
            </>
          )}
        </radialGradient>
      </defs>

      {/* Soft yarn halo when discovered or active */}
      {(discovered || active) && (
        <circle
          cx="60"
          cy="60"
          r="53"
          fill="none"
          stroke={isBlue ? '#4fa9bf' : '#7cb4c4'}
          strokeWidth={active ? '2.4' : '1.6'}
          strokeDasharray="5 5"
          opacity={active ? '0.95' : '0.6'}
        />
      )}

      {/* Plump 8-petal crochet bloom */}
      <g>
        {petals.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 60 60)`}>
            <ellipse
              cx="60"
              cy="28"
              rx="14.5"
              ry="19.5"
              fill={`url(#${petalGrad})`}
              stroke={petalStroke}
              strokeWidth="1.6"
            />
            {/* Ribbed crochet yarn stitch lines */}
            <path
              d="M55 21 C54 27 54 33 56 39 M60 17 C60 24 60 32 60 40 M65 21 C66 27 66 33 64 39"
              fill="none"
              stroke={stitchStroke}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>
        ))}
      </g>

      {/* Puff-stitch center button */}
      <circle
        cx="60"
        cy="60"
        r="17.5"
        fill={`url(#${centerGrad})`}
        stroke={centerStroke}
        strokeWidth="1.8"
      />
      <circle
        cx="60"
        cy="60"
        r="11.5"
        fill="none"
        stroke={isBlue ? '#d4c19f' : '#8fd3e3'}
        strokeWidth="1.2"
        strokeDasharray="3 3"
        opacity="0.85"
      />
      <circle
        cx="55"
        cy="55"
        r="4"
        fill="#ffffff"
        opacity={isBlue ? '0.58' : '0.32'}
      />
    </svg>
  );
}

function BouquetPlaidWrap({ uid }) {
  const plaidId = `${uid}-plaid`;
  const wrapShadeId = `${uid}-wrap-shade`;
  const ribbonGradId = `${uid}-ribbon`;
  const innerRimId = `${uid}-inner-rim`;

  return (
    <svg
      className="gnt-bouquet-wrap-svg"
      viewBox="0 0 380 420"
      aria-hidden="true"
    >
      <defs>
        {/* Blue-and-white woven tweed/plaid wrap matching the real bouquet */}
        <pattern id={plaidId} width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#f3f1eb" />
          <rect x="0" y="0" width="11" height="26" fill="#689eab" fillOpacity="0.48" />
          <rect x="0" y="0" width="26" height="11" fill="#5b919f" fillOpacity="0.42" />
          <rect x="13" y="0" width="2.5" height="26" fill="#3a7384" fillOpacity="0.42" />
          <rect x="0" y="13" width="26" height="2.5" fill="#3a7384" fillOpacity="0.42" />
          <path
            d="M0 5 H26 M0 20 H26 M5 0 V26 M20 0 V26"
            stroke="#ffffff"
            strokeOpacity="0.42"
            strokeWidth="0.9"
          />
        </pattern>

        <linearGradient id={wrapShadeId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1b3a44" stopOpacity="0.34" />
          <stop offset="22%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="78%" stopColor="#264b57" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#17313a" stopOpacity="0.38" />
        </linearGradient>

        <linearGradient id={ribbonGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="58%" stopColor="#f3ede1" />
          <stop offset="100%" stopColor="#dfd5c4" />
        </linearGradient>

        <radialGradient id={innerRimId} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#1d6d82" />
          <stop offset="68%" stopColor="#278199" />
          <stop offset="100%" stopColor="#174c5c" />
        </radialGradient>
      </defs>

      {/* Soft warm linen shadow beneath bouquet */}
      <ellipse cx="190" cy="396" rx="108" ry="16" fill="#382c20" fillOpacity="0.16" />
      <ellipse cx="190" cy="394" rx="76" ry="10" fill="#23373f" fillOpacity="0.16" />

      {/* Back rim of cylindrical plaid bouquet */}
      <ellipse
        cx="190"
        cy="176"
        rx="116"
        ry="42"
        fill={`url(#${innerRimId})`}
        stroke="#e5dfd3"
        strokeWidth="4"
      />

      {/* Soft teal crochet leaves tucked around inner bouquet rim */}
      <g fill="#2b8ea6" stroke="#18596b" strokeWidth="1.4">
        <ellipse cx="98" cy="176" rx="22" ry="12" transform="rotate(-24 98 176)" />
        <ellipse cx="282" cy="176" rx="22" ry="12" transform="rotate(24 282 176)" />
        <ellipse cx="130" cy="152" rx="19" ry="11" transform="rotate(-12 130 152)" />
        <ellipse cx="250" cy="152" rx="19" ry="11" transform="rotate(12 250 152)" />
        <ellipse cx="190" cy="144" rx="24" ry="11" />
      </g>

      {/* Cylindrical woven plaid fabric body */}
      <path
        d="M74 176 C74 202 126 218 190 218 C254 218 306 202 306 176 L290 364 C288 386 244 399 190 399 C136 399 92 386 90 364 Z"
        fill={`url(#${plaidId})`}
        stroke="#a7b7bd"
        strokeWidth="1.8"
      />
      <path
        d="M74 176 C74 202 126 218 190 218 C254 218 306 202 306 176 L290 364 C288 386 244 399 190 399 C136 399 92 386 90 364 Z"
        fill={`url(#${wrapShadeId})`}
      />

      {/* Stitched upper cream trim edge */}
      <path
        d="M75 178 C84 202 132 218 190 218 C248 218 296 202 305 178"
        fill="none"
        stroke="#f7f3ea"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M78 183 C88 205 134 221 190 221 C246 221 292 205 302 183"
        fill="none"
        stroke="#4f7c89"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {/* Gentle cinch shadow around waist where the satin ribbon ties */}
      <path
        d="M84 294 C118 310 262 310 296 294 L294 316 C260 331 120 331 86 316 Z"
        fill="#22414c"
        fillOpacity="0.18"
      />

      {/* Creamy white satin ribbon wrap band */}
      <path
        d="M84 289 C120 305 260 305 296 289 L295 310 C260 326 120 326 85 310 Z"
        fill={`url(#${ribbonGradId})`}
        stroke="#cfc3ae"
        strokeWidth="1.3"
      />

      {/* Flowing ribbon tails */}
      <path
        d="M178 312 C156 336 130 360 102 382 L124 390 C148 368 172 344 190 322 Z"
        fill={`url(#${ribbonGradId})`}
        stroke="#c9bca6"
        strokeWidth="1.2"
      />
      <path
        d="M202 312 C226 338 250 364 276 386 L256 392 C234 368 210 344 192 322 Z"
        fill={`url(#${ribbonGradId})`}
        stroke="#c9bca6"
        strokeWidth="1.2"
      />

      {/* Left & right satin bow loops */}
      <path
        d="M186 306 C158 274 114 272 114 298 C114 322 156 322 186 310 Z"
        fill={`url(#${ribbonGradId})`}
        stroke="#c9bca6"
        strokeWidth="1.3"
      />
      <path
        d="M194 306 C222 274 266 272 266 298 C266 322 224 322 194 310 Z"
        fill={`url(#${ribbonGradId})`}
        stroke="#c9bca6"
        strokeWidth="1.3"
      />

      {/* Inner bow loop depth */}
      <path
        d="M174 304 C154 288 130 289 130 299 C130 308 154 310 174 307 Z"
        fill="#d5c9b5"
        fillOpacity="0.45"
      />
      <path
        d="M206 304 C226 288 250 289 250 299 C250 308 226 310 206 307 Z"
        fill="#d5c9b5"
        fillOpacity="0.45"
      />

      {/* Center satin ribbon knot */}
      <rect
        x="177"
        y="294"
        width="26"
        height="24"
        rx="8"
        fill="#fffdf8"
        stroke="#c5b79f"
        strokeWidth="1.4"
      />

      {/* Delicate script detail inspired by the real "Just for you" ribbon */}
      <text
        x="146"
        y="356"
        transform="rotate(-38 146 356)"
        fontFamily="Caveat, Georgia, serif"
        fontSize="13"
        fontWeight="600"
        fill="#5c5346"
        fillOpacity="0.68"
      >
        JUST FOR YOU
      </text>
    </svg>
  );
}

export default function GantsilyoPage({ modelStage = null } = {}) {
  const uid = useId().replace(/:/g, '');
  const flowers = Array.isArray(GANTSILYO_FLOWERS) ? GANTSILYO_FLOWERS : [];
  const totalFlowers = flowers.length;

  const [discoveredIds, setDiscoveredIds] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [focusLetterTick, setFocusLetterTick] = useState(0);

  const letterHeadingRef = useRef(null);
  const letterSectionRef = useRef(null);

  const discoveredCount = discoveredIds.length;
  const allDiscovered = totalFlowers > 0 && discoveredCount >= totalFlowers;
  const activeFlower = flowers.find((item) => item.id === activeId) || null;
  const activeIndex = activeFlower
    ? flowers.findIndex((item) => item.id === activeFlower.id)
    : -1;

  const renderedModelStage =
    typeof modelStage === 'function'
      ? modelStage({
          activeFlower,
          activeIndex,
          discoveredIds,
          discoveredCount,
          totalFlowers,
          allDiscovered,
        })
      : modelStage;
  const hasModelStage = Boolean(renderedModelStage);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (!letterOpen || focusLetterTick === 0) return;

    const heading = letterHeadingRef.current;
    if (heading) {
      heading.focus({ preventScroll: true });
    }
    if (letterSectionRef.current && typeof letterSectionRef.current.scrollIntoView === 'function') {
      letterSectionRef.current.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [letterOpen, focusLetterTick]);

  const handleSelectFlower = (flowerId) => {
    setActiveId(flowerId);

    const alreadyFound = discoveredIds.includes(flowerId);
    const nextDiscovered = alreadyFound ? discoveredIds : [...discoveredIds, flowerId];

    if (!alreadyFound) {
      setDiscoveredIds(nextDiscovered);
    }

    if (totalFlowers > 0 && nextDiscovered.length >= totalFlowers && !letterOpen) {
      setLetterOpen(true);
      setFocusLetterTick((tick) => tick + 1);
    }
  };

  const handleOpenLetterShortcut = () => {
    setLetterOpen(true);
    setFocusLetterTick((tick) => tick + 1);
  };

  const photoSrc = GANTSILYO_PHOTO?.src ? mediaUrl(GANTSILYO_PHOTO.src) : '';
  const earlierPhotoSrc = mediaUrl(EARLIER_BOUQUET_PHOTO.src);

  return (
    <div className="gantsilyo-page">
      <div className="gnt-fabric-grain" aria-hidden="true" />
      <div className="gnt-ambient-petals" aria-hidden="true">
        <span className="gnt-petal gnt-petal-1" />
        <span className="gnt-petal gnt-petal-2" />
        <span className="gnt-petal gnt-petal-3" />
        <span className="gnt-petal gnt-petal-4" />
        <span className="gnt-petal gnt-petal-5" />
        <span className="gnt-petal gnt-petal-6" />
      </div>

      <div className="gnt-shell">
        {/* TOP NAVIGATION */}
        <header className="gnt-nav">
          <Link to={libraryHref('/gantsilyo')} className="gnt-back-link">
            <BackArrowIcon />
            <span>BUMALIK SA LIBRARY</span>
          </Link>
          <span className="gnt-nav-stamp">11:11 PM · DECEMBER 5, 2026</span>
        </header>

        <main className="gnt-main">
          {/* HERO SECTION */}
          <section className="gnt-hero" aria-labelledby="gnt-hero-title">
            <div className="gnt-hero-crest" aria-hidden="true">
              <span className="gnt-crest-line" />
              <span className="gnt-crest-bloom">
                <YarnFlowerGlyph variant="blue" discovered active={false} uid={`${uid}-crest`} />
              </span>
              <span className="gnt-crest-line" />
            </div>
            <p className="gnt-kicker">SPECIAL 11:11 · BISPERAS NG IKA-4 NA BUWAN</p>
            <h1 id="gnt-hero-title" className="gnt-hero-title">
              THE FLOWERS THAT NEVER WILT
            </h1>
            <p className="gnt-hero-subtitle">A BOUQUET FROM THE WOMAN I LOVE</p>
            <BotanicalDivider />
            <p className="gnt-hero-intro">
              ANG MGA SARIWANG BULAKLAK, DUMARATING ANG ARAW NA NALALANTA. PERO ANG CROCHET
              BOUQUET NA IBINIGAY MO SA AKIN, NANANATILI — ISANG TAHIMIK AT MAGANDANG PAALALA
              KUNG PAANO MO AKO MAHALIN.
            </p>

            <div className="gnt-hero-actions">
              <button
                type="button"
                className="gnt-btn gnt-btn-shortcut"
                onClick={handleOpenLetterShortcut}
              >
                <EnvelopeIcon className="gnt-btn-icon" />
                <span>BASAHIN ANG BUONG SULAT</span>
              </button>
            </div>
          </section>

          {/* INTERACTIVE CROCHET BOUQUET & APPRECIATION STAGE */}
          <section className="gnt-bouquet-section" aria-labelledby="gnt-bouquet-heading">
            <div className="gnt-section-header">
              <p className="gnt-section-kicker">LIMANG BULAKLAK · LIMANG PASASALAMAT</p>
              <h2 id="gnt-bouquet-heading" className="gnt-section-title">
                {hasModelStage ? 'ANG MGA BULAKLAK NATIN' : 'ILUSTRASYON NG MGA BULAKLAK NATIN'}
              </h2>
              <p className="gnt-section-sub">
                PINDUTIN ANG BAWAT BULAKLAK SA BOUQUET PARA MABASA KUNG ANO ANG PINAPAHALAGAHAN KO
                SA PAGMAMAHAL MO.
              </p>
            </div>

            <div className="gnt-bouquet-grid">
              {/* LEFT / TOP: 3D MODEL STAGE (WHEN SUPPLIED) OR DIMENSIONAL TACTILE BOUQUET */}
              <div className={`gnt-bouquet-frame${hasModelStage ? ' has-model-stage' : ''}`}>
                {hasModelStage ? (
                  <>
                    <div
                      className="gnt-model-stage"
                      role="region"
                      aria-label="3D BOUQUET NG MGA CROCHET FLOWERS NATIN"
                    >
                      {renderedModelStage}
                    </div>

                    <div
                      className="gnt-flower-dock"
                      role="group"
                      aria-label="LIMANG CROCHET FLOWERS NA PWEDENG BUKSAN"
                    >
                      {flowers.map((flower, index) => {
                        const visual = FLOWER_VISUALS[index % FLOWER_VISUALS.length];
                        const isDiscovered = discoveredIds.includes(flower.id);
                        const isActive = activeId === flower.id;

                        return (
                          <button
                            key={flower.id}
                            type="button"
                            className={`gnt-flower-btn gnt-flower-dock-btn${isDiscovered ? ' is-discovered' : ''}${isActive ? ' is-active' : ''}`}
                            onClick={() => handleSelectFlower(flower.id)}
                            aria-pressed={isDiscovered}
                            aria-label={`${flower.title} (${index + 1} SA ${totalFlowers})`}
                          >
                            <span className="gnt-flower-glyph-wrap">
                              <YarnFlowerGlyph
                                variant={visual.variant}
                                discovered={isDiscovered}
                                active={isActive}
                                uid={`${uid}-fl-${index}`}
                              />
                            </span>
                            <span className="gnt-flower-tag">
                              <span className="gnt-flower-num">0{index + 1}</span>
                              <span className="gnt-flower-tag-title">{flower.title}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div
                    className="gnt-bouquet-stage"
                    role="group"
                    aria-label="ILUSTRASYON NG MGA BULAKLAK NATIN — LIMANG CROCHET FLOWERS"
                  >
                    <BouquetPlaidWrap uid={uid} />

                    <div className="gnt-flower-dome">
                      {flowers.map((flower, index) => {
                        const visual = FLOWER_VISUALS[index % FLOWER_VISUALS.length];
                        const isDiscovered = discoveredIds.includes(flower.id);
                        const isActive = activeId === flower.id;

                        return (
                          <button
                            key={flower.id}
                            type="button"
                            className={`gnt-flower-btn ${visual.slotClass}${isDiscovered ? ' is-discovered' : ''}${isActive ? ' is-active' : ''}`}
                            onClick={() => handleSelectFlower(flower.id)}
                            aria-pressed={isDiscovered}
                            aria-label={`${flower.title} (${index + 1} SA ${totalFlowers})`}
                            style={{ '--gnt-tilt': `${visual.tilt}deg` }}
                          >
                            <span className="gnt-flower-glyph-wrap">
                              <YarnFlowerGlyph
                                variant={visual.variant}
                                discovered={isDiscovered}
                                active={isActive}
                                uid={`${uid}-fl-${index}`}
                              />
                            </span>
                            <span className="gnt-flower-tag">
                              <span className="gnt-flower-num">0{index + 1}</span>
                              <span className="gnt-flower-tag-title">{flower.title}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* PROGRESS BAR & LIVE STATUS */}
                <div className={`gnt-progress-bar${allDiscovered ? ' is-complete' : ''}`}>
                  <div className="gnt-progress-track" aria-hidden="true">
                    <span
                      className="gnt-progress-fill"
                      style={{
                        width: `${totalFlowers > 0 ? Math.round((discoveredCount / totalFlowers) * 100) : 0}%`,
                      }}
                    />
                  </div>

                  <div className="gnt-stitch-dots" aria-hidden="true">
                    {flowers.map((flower, index) => {
                      const isDone = discoveredIds.includes(flower.id);
                      const isCurrent = activeId === flower.id;
                      return (
                        <span
                          key={flower.id}
                          className={`gnt-stitch-dot${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
                          title={flower.title}
                        >
                          {index + 1}
                        </span>
                      );
                    })}
                  </div>

                  <p className="gnt-progress-status" role="status" aria-live="polite">
                    {allDiscovered
                      ? `${discoveredCount} SA ${totalFlowers} BULAKLAK ANG NABUKSAN · BUKAS NA ANG SULAT SA IBABA`
                      : `${discoveredCount} SA ${totalFlowers} BULAKLAK ANG NABUKSAN`}
                  </p>
                </div>
              </div>

              {/* RIGHT / BOTTOM: ACTIVE APPRECIATION CARD */}
              <div className="gnt-note-column">
                <article
                  className={`gnt-appreciation-card${activeFlower ? ' has-selection' : ''}`}
                  aria-live="polite"
                >
                  <div className="gnt-card-stitch-corner gnt-corner-tl" aria-hidden="true" />
                  <div className="gnt-card-stitch-corner gnt-corner-br" aria-hidden="true" />

                  <div key={activeId || 'intro'} className="gnt-note-content">
                    {activeFlower ? (
                      <>
                        <p className="gnt-note-kicker">
                          BULAKLAK 0{activeIndex + 1} SA 0{totalFlowers} · PINAPAHALAGAHAN KO SA&apos;YO
                        </p>
                        <h3 className="gnt-note-title">{activeFlower.title}</h3>
                        <BotanicalDivider />
                        <p className="gnt-note-body">{activeFlower.body}</p>
                        <p className="gnt-note-handwritten">
                          {allDiscovered
                            ? 'NABUKSAN MO NA LAHAT NG BULAKLAK — HANDA NA ANG SULAT SA IBABA.'
                            : `MAY ${totalFlowers - discoveredCount} PANG BULAKLAK NA NAGHIHINTAY SA BOUQUET.`}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="gnt-note-kicker">MUNTING PAALALA MULA SA BOUQUET</p>
                        <h3 className="gnt-note-title">BAWAT BULAKLAK, MAY DAHILAN</h3>
                        <BotanicalDivider />
                        <p className="gnt-note-body">
                          PINDUTIN ANG ALINMAN SA LIMANG CROCHET FLOWERS PARA MABASA KUNG ANO ANG
                          PINAKAPINAPAHALAGAHAN NG CHICOOO MO SA PARAAN MO NG PAGMAMAHAL.
                        </p>
                        <p className="gnt-note-handwritten">
                          PAGKATAPOS NG LIMA, MAGBUBUKAS ANG BUONG SULAT SA IBABA.
                        </p>
                      </>
                    )}
                  </div>
                </article>

                <div className="gnt-note-shortcut-row">
                  <button
                    type="button"
                    className="gnt-btn gnt-btn-secondary"
                    onClick={handleOpenLetterShortcut}
                  >
                    <EnvelopeIcon className="gnt-btn-icon" />
                    <span>BASAHIN ANG BUONG SULAT</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* HANDWRITTEN LETTER BENEATH THE BOUQUET */}
          <section
            ref={letterSectionRef}
            id="gnt-letter-section"
            className={`gnt-letter-section${letterOpen ? ' is-open' : ' is-folded'}`}
            aria-labelledby="gnt-letter-heading"
          >
            {letterOpen ? (
              <article className="gnt-letter-sheet">
                <div className="gnt-plaid-strip" aria-hidden="true" />
                <div className="gnt-letter-ribbon-pin" aria-hidden="true">
                  <span className="gnt-ribbon-pin-dot" />
                  <span className="gnt-ribbon-pin-text">11:11 PM · DECEMBER 5, 2026</span>
                  <span className="gnt-ribbon-pin-dot" />
                </div>

                <header className="gnt-letter-header">
                  <p className="gnt-letter-kicker">SULAT MULA SA ILALIM NG BOUQUET</p>
                  <h2
                    id="gnt-letter-heading"
                    ref={letterHeadingRef}
                    tabIndex={-1}
                    className="gnt-letter-heading"
                  >
                    11:11 PM — THE FLOWERS THAT NEVER WILT
                  </h2>
                </header>

                <div className="gnt-letter-body">
                  {GANTSILYO_LETTER.map((paragraph, index) => {
                    const isGreeting = index === 0;
                    const isClosing = index >= GANTSILYO_LETTER.length - 3;
                    return (
                      <p
                        key={index}
                        className={`gnt-letter-paragraph${isGreeting ? ' is-greeting' : ''}${isClosing ? ' is-closing' : ''}`}
                      >
                        {paragraph}
                      </p>
                    );
                  })}
                </div>

                <div className="gnt-letter-endmark" aria-hidden="true">
                  <span className="gnt-crest-line" />
                  <span className="gnt-endmark-bloom">
                    <YarnFlowerGlyph variant="blue" discovered active={false} uid={`${uid}-end`} />
                  </span>
                  <span className="gnt-crest-line" />
                </div>
              </article>
            ) : (
              <div className="gnt-letter-folded">
                <div className="gnt-envelope-seal" aria-hidden="true">
                  <YarnFlowerGlyph variant="white" discovered active={false} uid={`${uid}-seal`} />
                </div>
                <p className="gnt-letter-kicker">NAKATIKLOP SA ILALIM NG BOUQUET</p>
                <h2 id="gnt-letter-heading" className="gnt-letter-folded-title">
                  MAY SULAT NA NAGHIHINTAY SA&apos;YO, ASAWAAAA
                </h2>
                <p className="gnt-letter-folded-copy">
                  BUKSAN ANG LAHAT NG LIMANG BULAKLAK SA ITAAS PARA KUSANG LUMABAS ANG SULAT — O
                  BUKSAN ITO NGAYON DIN KUNG GUSTO MO NANG BASAHIN.
                </p>
                <button
                  type="button"
                  className="gnt-btn gnt-btn-primary"
                  onClick={handleOpenLetterShortcut}
                >
                  <EnvelopeIcon className="gnt-btn-icon" />
                  <span>BASAHIN ANG BUONG SULAT</span>
                </button>
              </div>
            )}
          </section>

          {/* REAL PHOTO KEEPSAKE & VERIFIED MEMORY SECTION */}
          <section className="gnt-keepsake-section" aria-labelledby="gnt-keepsake-heading">
            <div className="gnt-section-header">
              <p className="gnt-section-kicker">TOTOONG LARAWAN · KEEPSAKE</p>
              <h2 id="gnt-keepsake-heading" className="gnt-section-title">
                ANG MGA BULAKLAK NA IBINIGAY MO SA AKIN
              </h2>
            </div>

            <div className="gnt-keepsake-grid">
              <div className="gnt-photo-gallery">
                {photoSrc && (
                  <figure className="gnt-photo-mount gnt-photo-primary">
                    <div className="gnt-photo-tape" aria-hidden="true" />
                    <div className="gnt-photo-frame">
                      <img
                        src={photoSrc}
                        alt={GANTSILYO_PHOTO.alt}
                        className="gnt-photo-img"
                        loading="lazy"
                      />
                    </div>
                    {GANTSILYO_PHOTO.caption && (
                      <figcaption className="gnt-photo-caption">
                        {GANTSILYO_PHOTO.caption}
                      </figcaption>
                    )}
                  </figure>
                )}

                {earlierPhotoSrc && (
                  <figure className="gnt-photo-mount gnt-photo-companion">
                    <div className="gnt-photo-tape gnt-tape-cream" aria-hidden="true" />
                    <div className="gnt-photo-frame">
                      <img
                        src={earlierPhotoSrc}
                        alt={EARLIER_BOUQUET_PHOTO.alt}
                        className="gnt-photo-img"
                        loading="lazy"
                      />
                    </div>
                    <figcaption className="gnt-photo-caption">
                      {EARLIER_BOUQUET_PHOTO.caption}
                    </figcaption>
                  </figure>
                )}
              </div>

              {GANTSILYO_MEMORY && (
                <aside className="gnt-memory-card" aria-labelledby="gnt-memory-heading">
                  <p className="gnt-memory-date">{GANTSILYO_MEMORY.date}</p>
                  <h3 id="gnt-memory-heading" className="gnt-memory-heading">
                    ISANG ALAALANG NANATILI
                  </h3>
                  {GANTSILYO_MEMORY.quote && (
                    <blockquote className="gnt-memory-quote">
                      “{GANTSILYO_MEMORY.quote}”
                    </blockquote>
                  )}
                  {GANTSILYO_MEMORY.body && (
                    <p className="gnt-memory-body">{GANTSILYO_MEMORY.body}</p>
                  )}
                </aside>
              )}
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="gnt-footer">
          <p className="gnt-footer-note">
            HINDI NALALANTA · LAGING PINAPAHALAGAHAN · PARA KAY CHICAAAA
          </p>
          <Link to={libraryHref('/gantsilyo')} className="gnt-footer-link">
            <BackArrowIcon />
            <span>BUMALIK SA LIBRARY</span>
          </Link>
        </footer>
      </div>
    </div>
  );
}

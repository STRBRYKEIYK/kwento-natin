import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import {
  TAHANAN_LAMP_STATES,
  TAHANAN_LETTER,
  TAHANAN_META,
  TAHANAN_REMINDERS,
} from './tahananData.js';
import './TahananPage.css';

const CYCLE_ORDER = ['pahinga', 'pauwi', 'kwento'];
const REMINDER_NUMERALS = ['I', 'II', 'III'];

function BedsideLampSvg() {
  return (
    <svg
      className="th-lamp-svg"
      viewBox="0 0 360 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Ambient room halo behind the shade */}
        <radialGradient id="th-halo-grad" cx="50%" cy="42%" r="50%">
          <stop offset="0%" stopColor="#ffd79a" stopOpacity="0.62" />
          <stop offset="38%" stopColor="#e59e4c" stopOpacity="0.24" />
          <stop offset="72%" stopColor="#9c5b24" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#14100d" stopOpacity="0" />
        </radialGradient>

        {/* Downward light cone cast onto the tabletop */}
        <linearGradient id="th-cone-grad" x1="180" y1="205" x2="180" y2="368" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffdfa8" stopOpacity="0.46" />
          <stop offset="45%" stopColor="#e7a24f" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#e7a24f" stopOpacity="0" />
        </linearGradient>

        {/* Warm pleated linen shade surface */}
        <linearGradient id="th-shade-grad" x1="92" y1="145" x2="268" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8d5d34" />
          <stop offset="18%" stopColor="#cfa066" />
          <stop offset="38%" stopColor="#f7d69e" />
          <stop offset="50%" stopColor="#fff0cc" />
          <stop offset="62%" stopColor="#f5d196" />
          <stop offset="82%" stopColor="#c9975d" />
          <stop offset="100%" stopColor="#7f522c" />
        </linearGradient>

        {/* Inner underside glow of the shade */}
        <radialGradient id="th-under-shade" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fff7df" />
          <stop offset="55%" stopColor="#f1ba6b" />
          <stop offset="100%" stopColor="#7a4c25" />
        </radialGradient>

        {/* Glowing filament bulb */}
        <radialGradient id="th-bulb-grad" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fffdf4" />
          <stop offset="60%" stopColor="#ffe09e" />
          <stop offset="100%" stopColor="#e69e46" />
        </radialGradient>

        {/* Brushed brass stem and accents */}
        <linearGradient id="th-brass-grad" x1="170" y1="200" x2="190" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7c5b31" />
          <stop offset="35%" stopColor="#e6c07d" />
          <stop offset="55%" stopColor="#f6dda6" />
          <stop offset="80%" stopColor="#a97e46" />
          <stop offset="100%" stopColor="#5d4222" />
        </linearGradient>

        {/* Sculpted warm stoneware ceramic base */}
        <linearGradient id="th-ceramic-grad" x1="130" y1="295" x2="230" y2="305" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#271c16" />
          <stop offset="28%" stopColor="#5c4230" />
          <stop offset="46%" stopColor="#946a47" />
          <stop offset="62%" stopColor="#4f3728" />
          <stop offset="85%" stopColor="#261b15" />
          <stop offset="100%" stopColor="#19120e" />
        </linearGradient>

        {/* Warm specular highlight on ceramic shoulder */}
        <radialGradient id="th-ceramic-glint" cx="44%" cy="22%" r="48%">
          <stop offset="0%" stopColor="#ffdca2" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#e09a4e" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#271c16" stopOpacity="0" />
        </radialGradient>

        {/* Tabletop warm reflection pool */}
        <radialGradient id="th-table-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f8cc84" stopOpacity="0.34" />
          <stop offset="52%" stopColor="#d18b3f" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#14100d" stopOpacity="0" />
        </radialGradient>

        {/* Plinth brass gradient */}
        <linearGradient id="th-plinth-grad" x1="126" y1="342" x2="234" y2="342" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5a4021" />
          <stop offset="30%" stopColor="#cfa463" />
          <stop offset="50%" stopColor="#f3d699" />
          <stop offset="75%" stopColor="#9d743e" />
          <stop offset="100%" stopColor="#4a3319" />
        </linearGradient>
      </defs>

      {/* Atmospheric glow behind lamp */}
      <circle className="th-svg-halo" cx="180" cy="164" r="158" fill="url(#th-halo-grad)" />

      {/* Downward light cone */}
      <path
        className="th-svg-cone"
        d="M104 205 L256 205 L332 362 L28 362 Z"
        fill="url(#th-cone-grad)"
      />

      {/* Tabletop surface pool */}
      <ellipse className="th-svg-pool" cx="180" cy="352" rx="148" ry="20" fill="url(#th-table-pool)" />

      {/* Tabletop horizon line */}
      <line x1="20" y1="351" x2="340" y2="351" stroke="rgba(230, 169, 92, 0.22)" strokeWidth="1" />

      {/* Ground shadow directly under lamp plinth */}
      <ellipse cx="180" cy="352" rx="64" ry="8" fill="#090705" opacity="0.72" />

      {/* Turned brass finial at top of shade */}
      <rect x="177.5" y="76" width="5" height="10" rx="2" fill="url(#th-brass-grad)" />
      <circle cx="180" cy="72" r="5.5" fill="url(#th-brass-grad)" />
      <circle cx="178.5" cy="70.5" r="1.6" fill="#fff2cf" opacity="0.75" />

      {/* Underside of shade + glowing bulb */}
      <ellipse cx="180" cy="205" rx="84" ry="13" fill="url(#th-under-shade)" />
      <path
        d="M170 201 C170 212 174 218 180 218 C186 218 190 212 190 201 Z"
        fill="url(#th-bulb-grad)"
        className="th-svg-bulb"
      />

      {/* Brass lamp stem & collar */}
      <rect x="175" y="214" width="10" height="44" rx="2" fill="url(#th-brass-grad)" />
      <ellipse cx="180" cy="256" rx="14" ry="4" fill="url(#th-brass-grad)" />

      {/* Hanging brass pull-cord & acorn bead */}
      <g className="th-svg-cord">
        <line x1="214" y1="208" x2="214" y2="254" stroke="#d5ab6a" strokeWidth="1.4" strokeDasharray="2 2.2" />
        <ellipse cx="214" cy="259" rx="4.5" ry="6.2" fill="url(#th-brass-grad)" />
        <circle cx="212.7" cy="257" r="1.4" fill="#fff0ca" opacity="0.7" />
      </g>

      {/* Sculpted ceramic vessel base */}
      <path
        d="M167 256 C150 264 134 282 134 306 C134 324 143 335 150 339 L210 339 C217 335 226 324 226 306 C226 282 210 264 193 256 Z"
        fill="url(#th-ceramic-grad)"
      />
      <path
        d="M167 256 C150 264 134 282 134 306 C134 324 143 335 150 339 L210 339 C217 335 226 324 226 306 C226 282 210 264 193 256 Z"
        fill="url(#th-ceramic-glint)"
        className="th-svg-ceramic-glow"
      />

      {/* Stepped brass base plinth */}
      <rect x="136" y="338" width="88" height="7" rx="3.5" fill="url(#th-plinth-grad)" />
      <rect x="128" y="344" width="104" height="7" rx="3.5" fill="url(#th-plinth-grad)" />

      {/* Main pleated linen shade */}
      <path
        className="th-svg-shade"
        d="M124 88 Q180 82 236 88 L264 205 Q180 216 96 205 Z"
        fill="url(#th-shade-grad)"
      />

      {/* Delicate architectural shade pleats */}
      <g stroke="rgba(96, 56, 24, 0.28)" strokeWidth="1" opacity="0.82">
        <line x1="138" y1="86.5" x2="117" y2="207" />
        <line x1="152" y1="85.5" x2="138" y2="209.5" />
        <line x1="166" y1="85" x2="159" y2="210.5" />
        <line x1="180" y1="84.8" x2="180" y2="211" />
        <line x1="194" y1="85" x2="201" y2="210.5" />
        <line x1="208" y1="85.5" x2="222" y2="209.5" />
        <line x1="222" y1="86.5" x2="243" y2="207" />
      </g>

      {/* Soft top and bottom linen trim bands */}
      <path
        d="M124 88 Q180 82 236 88"
        stroke="#f2cf94"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M96 205 Q180 216 264 205"
        stroke="#f5d49b"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.78"
      />

      {/* Subtle brass 11:11 bedside plaque resting in the light pool */}
      <g transform="translate(248, 326)">
        <rect
          x="0"
          y="0"
          width="58"
          height="24"
          rx="4"
          fill="#1b1510"
          stroke="rgba(232, 182, 110, 0.45)"
          strokeWidth="1"
        />
        <g stroke="#f2cc8f" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13.2 8.8 L15 7.2 V16.8 M13.2 16.8 H16.8" />
          <path d="M20.7 8.8 L22.5 7.2 V16.8 M20.7 16.8 H24.3" />
          <path d="M33.7 8.8 L35.5 7.2 V16.8 M33.7 16.8 H37.3" />
          <path d="M41.2 8.8 L43 7.2 V16.8 M41.2 16.8 H44.8" />
        </g>
        <circle cx="29" cy="10" r="1.05" fill="#f2cc8f" />
        <circle cx="29" cy="14.6" r="1.05" fill="#f2cc8f" />
      </g>
    </svg>
  );
}

export default function TahananPage() {
  const [activeId, setActiveId] = useState('pahinga');
  const letterHeadingRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    const previousBodyMargin = document.body.style.margin;
    const previousBodyBg = document.body.style.backgroundColor;
    const previousHtmlBg = document.documentElement.style.backgroundColor;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousThemeColor = themeMeta ? themeMeta.getAttribute('content') : null;

    document.title = `${TAHANAN_META.title} · 11:11`;
    document.body.style.margin = '0';
    document.body.style.backgroundColor = '#120e0b';
    document.documentElement.style.backgroundColor = '#120e0b';
    if (themeMeta) {
      themeMeta.setAttribute('content', '#120e0b');
    }

    return () => {
      document.title = previousTitle;
      document.body.style.margin = previousBodyMargin;
      document.body.style.backgroundColor = previousBodyBg;
      document.documentElement.style.backgroundColor = previousHtmlBg;
      if (themeMeta) {
        if (previousThemeColor === null) {
          themeMeta.removeAttribute('content');
        } else {
          themeMeta.setAttribute('content', previousThemeColor);
        }
      }
    };
  }, []);

  const [stampDate, stampTime] = TAHANAN_META.stamp.split(' · ');

  const activeState =
    TAHANAN_LAMP_STATES.find((item) => item.id === activeId) ?? TAHANAN_LAMP_STATES[2];

  const handleCycleLamp = () => {
    setActiveId((current) => {
      const idx = CYCLE_ORDER.indexOf(current);
      return CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
    });
  };

  const handleJumpToLetter = (event) => {
    event.preventDefault();
    const heading = letterHeadingRef.current;
    if (!heading) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof heading.scrollIntoView === 'function') {
      heading.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
    heading.focus({ preventScroll: true });
  };

  return (
    <div
      className="tahanan-page"
      data-lamp-state={activeState.id}
      style={{ '--th-warmth': activeState.warmth }}
    >
      <div className="th-grain" aria-hidden="true" />
      <div className="th-room-glow" aria-hidden="true" />

      <div className="th-shell">
        <header className="th-topbar">
          <Link to={libraryHref('/tahanan')} className="th-back">
            <span aria-hidden="true">←</span>
            <span>BALIK SA LIBRARY</span>
          </Link>
          <p className="th-stamp" aria-label={TAHANAN_META.stamp}>
            <span className="th-stamp-date">{stampDate}</span>
            {stampTime ? (
              <>
                <span className="th-stamp-sep" aria-hidden="true">
                  {' · '}
                </span>
                <span className="th-stamp-time">{stampTime}</span>
              </>
            ) : null}
          </p>
        </header>

        <main className="th-main">
          <section className="th-opening" aria-labelledby="th-page-title">
            <div className="th-title-block">
              <p className="th-eyebrow">
                <span className="th-eyebrow-rule" aria-hidden="true" />
                <span>{TAHANAN_META.dedication}</span>
              </p>

              <h1 id="th-page-title" className="th-title">
                {TAHANAN_META.title}
              </h1>

              <p className="th-subtitle">{TAHANAN_META.subtitle}</p>
            </div>

            <div className="th-story-block">
              <p className="th-hook">{TAHANAN_META.hook}</p>

              <p className="th-intro">{TAHANAN_META.introduction}</p>

              <div className="th-hero-actions">
                <a
                  href="#th-letter-heading"
                  className="th-read-link"
                  onClick={handleJumpToLetter}
                >
                  <span>Basahin ang liham</span>
                  <span className="th-read-arrow" aria-hidden="true">
                    ↓
                  </span>
                </a>
              </div>
            </div>

            <div className="th-hero-stage">
              <div className="th-alcove">
                <button
                  type="button"
                  className="th-lamp-trigger"
                  aria-label="Palitan ang liwanag"
                  onClick={handleCycleLamp}
                >
                  <span className="th-lamp-aura" aria-hidden="true" />
                  <BedsideLampSvg />
                  <span className="th-lamp-cue" aria-hidden="true">
                    <span className="th-lamp-cue-dot" />
                    <span>Palitan ang liwanag</span>
                  </span>
                </button>
              </div>
            </div>

            <div className="th-dimmer-band">
              <div className="th-dimmer-head">
                <p id="th-dimmer-label" className="th-section-label">
                  MGA SANDALI NG GABI
                </p>
                <div className="th-warmth-meter" aria-hidden="true">
                  {TAHANAN_LAMP_STATES.map((item) => (
                    <span
                      key={item.id}
                      className={`th-warmth-bar${
                        activeState.warmth >= item.warmth ? ' is-lit' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div
                className="th-dimmer-controls"
                role="group"
                aria-label="Mga sandali ng gabi"
              >
                {TAHANAN_LAMP_STATES.map((item) => {
                  const isActive = item.id === activeState.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`th-dimmer-btn${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => setActiveId(item.id)}
                    >
                      <span className="th-dimmer-num">{item.number}</span>
                      <span className="th-dimmer-name">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div
                className="th-moment-readout"
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                <h2 className="th-moment-title">{activeState.title}</h2>
                <p className="th-moment-body">{activeState.body}</p>
                <p className="th-moment-whisper">{activeState.whisper}</p>
              </div>
            </div>
          </section>

          <article className="th-letter" aria-labelledby="th-letter-heading">
            <header className="th-letter-header">
              <p className="th-section-label">LIHAM SA 11:11</p>
              <h2
                id="th-letter-heading"
                ref={letterHeadingRef}
                tabIndex={-1}
                className="th-letter-title"
              >
                {TAHANAN_META.letterTitle}
              </h2>
              <div className="th-letter-rule" aria-hidden="true">
                <span />
                <span className="th-letter-diamond" />
                <span />
              </div>
            </header>

            <div className="th-letter-body">
              <p className="th-salutation">{TAHANAN_META.salutation}</p>

              {TAHANAN_LETTER.map((paragraph, index) => (
                <p key={index} className="th-letter-paragraph">
                  {paragraph}
                </p>
              ))}
            </div>

            <footer className="th-letter-signoff">
              <p className="th-signoff-label">{TAHANAN_META.signoff}</p>
              <p className="th-signature">{TAHANAN_META.signature}</p>
              <p className="th-closing">{TAHANAN_META.closing}</p>
            </footer>
          </article>

          <section className="th-reminders" aria-labelledby="th-reminders-label">
            <p id="th-reminders-label" className="th-section-label">
              BAGO MATULOG
            </p>
            <ol className="th-reminders-list">
              {TAHANAN_REMINDERS.map((item, idx) => (
                <li key={item.id} className="th-reminder-item">
                  <span className="th-reminder-num" aria-hidden="true">
                    {REMINDER_NUMERALS[idx] ?? idx + 1}
                  </span>
                  <h3 className="th-reminder-title">{item.title}</h3>
                  <p className="th-reminder-body">{item.body}</p>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className="th-footer">
          <p className="th-footer-stamp">
            {TAHANAN_META.title} · {TAHANAN_META.stamp}
          </p>
          <Link to={libraryHref('/tahanan')} className="th-footer-back">
            <span aria-hidden="true">←</span>
            <span>BALIK SA LIBRARY</span>
          </Link>
        </footer>
      </div>
    </div>
  );
}

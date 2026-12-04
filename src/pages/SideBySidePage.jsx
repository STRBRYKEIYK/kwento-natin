import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData';
import { mediaUrl } from '../media';
import {
  SIDE_BY_SIDE_CHAPTERS,
  SIDE_BY_SIDE_LETTER,
  SIDE_BY_SIDE_PHOTOS,
  SIDE_BY_SIDE_WISH,
} from './sideBySideData';
import '../library/styles.css';
import './SideBySidePage.css';

const PAGE_TITLE = '11:11 SPECIAL · SOMEDAY, SIDE BY SIDE';

function HeartIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 19.6S4.5 14.9 4.5 9.6C4.5 6.8 6.8 5 9.2 5C10.8 5 11.7 5.9 12 6.8C12.3 5.9 13.2 5 14.8 5C17.2 5 19.5 6.8 19.5 9.6C19.5 14.9 12 19.6 12 19.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

function EnvelopeIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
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

function ReplayIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5.5 9.5C6.8 6.4 9.8 4.5 13.2 4.8C17.1 5.1 20 8.5 19.7 12.4C19.4 16.3 16 19.2 12.1 18.9C9.4 18.7 7.1 17 6.1 14.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M5 4.8V9.8H10"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CapybaraPlushIllustration({ name, accent = 'tulip', uid }) {
  const furGrad = `sbs-fur-${uid}-${name}`;
  const snoutGrad = `sbs-snout-${uid}-${name}`;
  const isTulip = accent === 'tulip';

  return (
    <svg
      className="sbs-fallback-plush-svg"
      viewBox="0 0 220 220"
      role="img"
      aria-label={`ILUSTRASYON NI ${name} — CREAM NA CAPYBARA PLUSH NA MAY MALAKING DARK BROWN NA ILONG AT NAKAPIKIT NA MATA`}
    >
      <defs>
        <radialGradient id={furGrad} cx="46%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#f5e7d0" />
          <stop offset="62%" stopColor="#e5cfa9" />
          <stop offset="100%" stopColor="#cfb186" />
        </radialGradient>
        <radialGradient id={snoutGrad} cx="45%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#6a442d" />
          <stop offset="58%" stopColor="#462a19" />
          <stop offset="100%" stopColor="#2e1a0f" />
        </radialGradient>
      </defs>

      {/* Soft plush shadow */}
      <ellipse cx="110" cy="194" rx="64" ry="13" fill="#3b2618" fillOpacity="0.16" />

      {/* Tiny ears with dark tips */}
      <ellipse cx="70" cy="54" rx="12" ry="11" fill="#462a19" />
      <ellipse cx="72" cy="56" rx="9" ry="8" fill="#e5cfa9" />
      <ellipse cx="150" cy="54" rx="12" ry="11" fill="#462a19" />
      <ellipse cx="148" cy="56" rx="9" ry="8" fill="#e5cfa9" />

      {/* Chunky seated body */}
      <path
        d="M54 114C50 86 64 46 110 46C156 46 170 86 166 114C172 138 168 178 148 188C136 194 126 186 110 186C94 186 84 194 72 188C52 178 48 138 54 114Z"
        fill={`url(#${furGrad})`}
        stroke="#b69469"
        strokeWidth="2"
      />

      {/* Stubby arms */}
      <path
        d="M57 124C44 132 45 148 58 150C66 151 71 144 71 136"
        fill="#e5cfa9"
        stroke="#b69469"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M163 124C176 132 175 148 162 150C154 151 149 144 149 136"
        fill="#e5cfa9"
        stroke="#b69469"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Seated legs */}
      <ellipse cx="80" cy="180" rx="22" ry="15" fill="#e7d2ae" stroke="#b69469" strokeWidth="1.8" />
      <ellipse cx="140" cy="180" rx="22" ry="15" fill="#e7d2ae" stroke="#b69469" strokeWidth="1.8" />

      {/* Sleepy closed eyes */}
      <path d="M68 92C72 95 77 95 81 92" stroke="#3b2618" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M139 92C143 95 148 95 152 92" stroke="#3b2618" strokeWidth="2.4" strokeLinecap="round" fill="none" />

      {/* Oversized glossy dark-brown snout */}
      <rect
        x="73"
        y="94"
        width="74"
        height="46"
        rx="22"
        fill={`url(#${snoutGrad})`}
        stroke="#2e1a0f"
        strokeWidth="1.8"
      />
      {/* Snout highlight and central stitch */}
      <ellipse cx="99" cy="107" rx="14" ry="6" fill="#9a6b49" fillOpacity="0.24" />
      <path
        d="M96 114L110 121L124 114M110 121V138"
        stroke="#231209"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Tiny keepsake motif beside each plush */}
      {isTulip ? (
        <g transform="translate(34 156)">
          <path d="M10 34V14" stroke="#4f6d46" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 16C4 14 3 6 7 2C10 5 10 8 10 8C10 8 10 5 13 2C17 6 16 14 10 16Z" fill="#b84a45" />
        </g>
      ) : (
        <g transform="translate(168 158)">
          <circle cx="12" cy="12" r="5" fill="#f8f2e7" stroke="#5d8aa8" strokeWidth="2" />
          <circle cx="12" cy="5" r="4" fill="#6b9ab8" />
          <circle cx="19" cy="12" r="4" fill="#6b9ab8" />
          <circle cx="12" cy="19" r="4" fill="#6b9ab8" />
          <circle cx="5" cy="12" r="4" fill="#6b9ab8" />
          <circle cx="12" cy="12" r="3" fill="#f2c57c" />
        </g>
      )}
    </svg>
  );
}

function CapybaraPairFallback({ together }) {
  const uid = useId().replace(/:/g, '');

  return (
    <div className={`sbs-model-pair sbs-fallback-pair${together ? ' is-together' : ' is-apart'}`}>
      <div className="sbs-model-unit sbs-model-chicobara">
        <CapybaraPlushIllustration name="CHICOBARA" accent="tulip" uid={uid} />
      </div>
      <div className="sbs-model-unit sbs-model-chicabara">
        <CapybaraPlushIllustration name="CHICABARA" accent="crochet" uid={uid} />
      </div>
    </div>
  );
}

export default function SideBySidePage({ modelStage = null }) {
  const [together, setTogether] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const letterHeadingRef = useRef(null);
  const openLetterBtnRef = useRef(null);
  const bringTogetherBtnRef = useRef(null);
  const separateBtnRef = useRef(null);
  const pendingFocusRef = useRef(null);
  const wishSectionRef = useRef(null);

  useEffect(() => {
    const oldTitle = document.title;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const oldTheme = themeMeta?.content;

    document.title = PAGE_TITLE;
    if (themeMeta) {
      themeMeta.content = '#4a3222';
    }

    return () => {
      document.title = oldTitle;
      if (themeMeta && oldTheme !== undefined) {
        themeMeta.content = oldTheme;
      }
    };
  }, []);

  useEffect(() => {
    if (letterOpen) {
      letterHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [letterOpen]);

  useEffect(() => {
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;
    if (target === 'separate' && together) {
      separateBtnRef.current?.focus({ preventScroll: true });
    } else if (target === 'reunite' && !together) {
      bringTogetherBtnRef.current?.focus({ preventScroll: true });
    }
  }, [together]);

  const handleBringTogether = () => {
    pendingFocusRef.current = 'separate';
    setTogether(true);
    setAnnouncement(
      'HUMARAP AT NAGTABI NA SI CHICOBARA AT SI CHICABARA SA IISANG KWARTO. BUKAS NA RIN ANG SEPTEMBER 13 WISH NI CHICA AT ANG BUONG LIHAM NI CHICO.',
    );
  };

  const handleSeparate = () => {
    pendingFocusRef.current = 'reunite';
    setTogether(false);
    setLetterOpen(false);
    setAnnouncement(
      'IBINALIK MUNA SILA SA DALAWANG MAGKAHIWALAY NA KWARTO. PWEDE MO SILANG PAGTABIHIN ULIT ANUMANG ORAS.',
    );
  };

  const handleOpenLetter = () => {
    if (!together) {
      setTogether(true);
    }
    setLetterOpen(true);
    setAnnouncement('BUKAS NA ANG BUONG LIHAM MULA KAY CHICO PARA KAY CHICA.');
  };

  const handleCloseLetter = () => {
    setLetterOpen(false);
    setAnnouncement('NAITIKLOP MUNA ANG LIHAM. PWEDE MO ITONG BUKSAN ULIT ANUMANG ORAS.');
    requestAnimationFrame(() => {
      openLetterBtnRef.current?.focus({ preventScroll: true });
    });
  };

  const renderedModelStage =
    typeof modelStage === 'function'
      ? modelStage({ together })
      : modelStage || <CapybaraPairFallback together={together} />;

  return (
    <div className={`sidebyside-page${together ? ' is-reunited' : ' is-apart'}`}>
      <div className="sbs-linen-texture" aria-hidden="true" />

      <div className="sbs-sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      <div className="sbs-shell">
        <nav className="sbs-nav" aria-label="PAGBABALIK SA LIBRARY">
          <Link to={libraryHref('/sidebyside')} className="sbs-back-link">
            BALIK SA LIBRARY
          </Link>

          <span className="sbs-nav-pill">11:11 PM · DEC 04, 2026</span>
        </nav>

        <header className="sbs-hero">
          <p className="sbs-eyebrow">DECEMBER 4, 2026 · 11:11 PM SPECIAL · PARA KAY CHICA MULA KAY CHICO</p>
          <h1 className="sbs-title">SOMEDAY, SIDE BY SIDE</h1>
          <p className="sbs-subtitle">
            DALAWANG MAGKAPAREHONG CAPYBARA PLUSH — SI CHICOBARA SA TABI MO, SI CHICABARA SA TABI
            KO — NAGHIHINTAY SA ARAW NA IISANG KWARTO AT IISANG TAHANAN NA ANG UWIAN NATIN.
          </p>

          <ul className="sbs-hero-chips" aria-label="MAIKLING DETALYE NG KEEPSAKE">
            <li>CHICOBARA · SA KWARTO NI CHICA</li>
            <li>CHICABARA · SA KWARTO NI CHICO</li>
            <li>3 MONTHS · SEPT 4 — DEC 4, 2026</li>
          </ul>
        </header>

        <main className="sbs-main">
          {/* CENTRAL MINIATURE TWO-ROOM REUNION DIORAMA */}
          <section className="sbs-diorama-section" aria-labelledby="sbs-diorama-heading">
            <div className={`sbs-diorama-box${together ? ' is-reunited' : ' is-apart'}`}>
              <div className="sbs-diorama-roof" aria-hidden="true">
                <span className="sbs-roof-eave" />
                <span className="sbs-roof-plaque">
                  {together ? 'IISANG KWARTO · IISANG TAHANAN' : 'DALAWANG MAGKAHIWALAY NA KWARTO'}
                </span>
                <span className="sbs-roof-eave" />
              </div>

              <div className="sbs-diorama-topbar">
                <h2 id="sbs-diorama-heading" className="sbs-diorama-heading">
                  {together ? 'MAGKAHARAP AT MAGKATABI NA SILANG DALAWA' : 'MAGKAHIWALAY PA NGAYON'}
                </h2>
                <span className={`sbs-status-badge${together ? ' is-reunited' : ''}`}>
                  <HeartIcon className="sbs-status-heart" />
                  <span>{together ? 'REUNITED · SWEET KISS' : 'TWO ROOMS APART'}</span>
                </span>
              </div>

              {/* Room labels strip above the interactive stage (never intercepts 3D controls) */}
              <div className="sbs-room-headers" aria-hidden="true">
                <div className="sbs-room-tag sbs-room-tag-left">
                  <span className="sbs-room-dot sbs-dot-tulip" />
                  <span>{together ? 'CHICOBARA · SA KALIWA' : 'KWARTO NI CHICA · CHICOBARA'}</span>
                </div>
                <div className="sbs-room-tag sbs-room-tag-right">
                  <span className="sbs-room-dot sbs-dot-crochet" />
                  <span>{together ? 'CHICABARA · SA KANAN' : 'KWARTO NI CHICO · CHICABARA'}</span>
                </div>
              </div>

              {/* Diorama interior stage: decorative backdrop is pointer-events: none behind the 3D slot */}
              <div className="sbs-diorama-stage">
                <div className="sbs-room-backdrop" aria-hidden="true">
                  {/* Left room / unified left side */}
                  <div className="sbs-room-wall sbs-room-wall-left">
                    <div className="sbs-window">
                      <span className="sbs-window-star sbs-star-1" />
                      <span className="sbs-window-star sbs-star-2" />
                      <span className="sbs-window-moon" />
                    </div>
                    <div className="sbs-lamp-glow sbs-lamp-left" />
                  </div>

                  {/* Right room / unified right side */}
                  <div className="sbs-room-wall sbs-room-wall-right">
                    <div className="sbs-window">
                      <span className="sbs-window-star sbs-star-1" />
                      <span className="sbs-window-star sbs-star-3" />
                      <span className="sbs-window-moon" />
                    </div>
                    <div className="sbs-lamp-glow sbs-lamp-right" />
                  </div>

                  {/* Shared bedroom headboard & 11:11 star window revealed above both walls when reunited */}
                  <div className="sbs-shared-home-backdrop">
                    <div className="sbs-shared-window">
                      <span className="sbs-shared-time">11:11</span>
                      <span className="sbs-shared-moon" />
                    </div>
                    <div className="sbs-shared-headboard" />
                    <div className="sbs-shared-glow" />
                  </div>

                  {/* Cozy floor / shared quilt surface */}
                  <div className="sbs-room-floor" />

                  {/* Center wooden partition above both walls & floor when apart */}
                  <div className="sbs-room-divider">
                    <span className="sbs-divider-beam" />
                    <span className="sbs-divider-pill">MAGKAHIWALAY PA</span>
                  </div>
                </div>

                {/* Interactive 3D model pair or fallback */}
                <div className="sbs-stage-slot">{renderedModelStage}</div>

                {/* Tasteful non-interactive kiss heart cue that appears as their noses meet */}
                <div className="sbs-kiss-cue" aria-hidden="true">
                  <HeartIcon className="sbs-kiss-heart sbs-kiss-heart-main" />
                  <HeartIcon className="sbs-kiss-heart sbs-kiss-heart-spark" />
                </div>
              </div>

              <div className="sbs-plush-nameplates" aria-hidden="true">
                <div className="sbs-nameplate">
                  <strong>CHICOBARA</strong>
                  <span>REGALO NI CHICO · SEPT 4</span>
                </div>
                <div className="sbs-nameplate-heart">
                  <HeartIcon />
                </div>
                <div className="sbs-nameplate">
                  <strong>CHICABARA</strong>
                  <span>REGALO NI CHICA · SEPT 12</span>
                </div>
              </div>

              <p className="sbs-model-note">
                PWEDENG I-DRAG AT IKUTIN SINA CHICOBARA AT CHICABARA PARA MASILIP SILA NANG
                MALAPITAN.
              </p>

              {/* Primary Accessible Native Controls */}
              <div className="sbs-stage-controls">
                {!together ? (
                  <button
                    type="button"
                    ref={bringTogetherBtnRef}
                    className="sbs-btn sbs-btn-primary"
                    onClick={handleBringTogether}
                    aria-pressed={together}
                  >
                    <HeartIcon className="sbs-btn-icon" />
                    <span>PAGTABIHIN SILA SA IISANG KWARTO</span>
                  </button>
                ) : (
                  <div className="sbs-reunited-actions">
                    <button
                      type="button"
                      ref={openLetterBtnRef}
                      className="sbs-btn sbs-btn-primary"
                      onClick={letterOpen ? handleCloseLetter : handleOpenLetter}
                      aria-expanded={letterOpen}
                      aria-controls="sbs-letter-panel"
                    >
                      <EnvelopeIcon className="sbs-btn-icon" />
                      <span>{letterOpen ? 'ISARA MUNA ANG LIHAM' : 'BASAHIN ANG BUONG LIHAM'}</span>
                    </button>

                    <button
                      type="button"
                      ref={separateBtnRef}
                      className="sbs-btn sbs-btn-secondary"
                      onClick={handleSeparate}
                    >
                      <ReplayIcon className="sbs-btn-icon" />
                      <span>PAGHIWALAYIN MUNA ULIT</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* CHICA'S ACTUAL SEPTEMBER 13 WISH (REVEALED ON REUNION) */}
          <section
            ref={wishSectionRef}
            className={`sbs-wish-section${together ? ' is-revealed' : ' is-waiting'}`}
            aria-labelledby="sbs-wish-heading"
          >
            <div className="sbs-wish-card">
              <p className="sbs-section-kicker">SEPTEMBER 13, 2026 · ANG HILING NI CHICA</p>
              <h2 id="sbs-wish-heading" className="sbs-wish-heading">
                {together
                  ? 'YUNG MUNTING PANGARAP NA HINDI KO NAKALIMUTAN'
                  : 'MAY NAKATABING HILING SA LOOB NG KWARTONG ITO'}
              </h2>

              {together ? (
                <>
                  <blockquote className="sbs-wish-quote">“{SIDE_BY_SIDE_WISH}”</blockquote>
                  <p className="sbs-wish-note">
                    NGAYONG GABI, SA MUNTING MUNDONG ITO MUNA NATIN SILA PINAGTABI — HANGGANG SA
                    TOTOO NANG IISANG KAMA, IISANG KWARTO, AT IISANG TAHANAN ANG ATIN.
                  </p>
                </>
              ) : (
                <p className="sbs-wish-locked-copy">
                  PINDUTIN ANG “PAGTABIHIN SILA SA IISANG KWARTO” SA ITAAS PARA MABUKSAN ANG
                  EXACT WISH MO NOONG SEPTEMBER 13 AT ANG BUONG LIHAM MULA KAY CHICO.
                </p>
              )}
            </div>
          </section>

          {/* COMPLETE LOVE LETTER SECTION */}
          <section className="sbs-letter-section" aria-labelledby="sbs-letter-section-heading">
            <div className="sbs-letter-envelope">
              <div className="sbs-letter-envelope-head">
                <div>
                  <p className="sbs-section-kicker">LIHAM · 11:11 PM · DECEMBER 4, 2026</p>
                  <h2 id="sbs-letter-section-heading" className="sbs-section-title">
                    PARA KAY CHICA, MULA KAY CHICO AT CHICABARA
                  </h2>
                </div>

                {together ? (
                  <button
                    type="button"
                    className="sbs-btn sbs-btn-outline"
                    onClick={letterOpen ? handleCloseLetter : handleOpenLetter}
                    aria-expanded={letterOpen}
                    aria-controls="sbs-letter-panel"
                  >
                    <EnvelopeIcon className="sbs-btn-icon" />
                    <span>{letterOpen ? 'ISARA ANG LIHAM' : 'BUKSAN ANG LIHAM'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="sbs-btn sbs-btn-outline"
                    onClick={handleOpenLetter}
                  >
                    <HeartIcon className="sbs-btn-icon" />
                    <span>PAGTABIHIN SILA AT BUKSAN ANG LIHAM</span>
                  </button>
                )}
              </div>

              {!together && (
                <p className="sbs-letter-sealed-note">
                  NAKATIKLOP PA ANG LIHAM HABANG MAGKAHIWALAY PA SINA CHICOBARA AT CHICABARA.
                  PAGTABIHIN SILA PARA MABASA ANG BUONG SULAT.
                </p>
              )}

              {together && letterOpen && (
                <article
                  id="sbs-letter-panel"
                  className="sbs-letter-sheet"
                  aria-labelledby="sbs-letter-open-heading"
                >
                  <header className="sbs-letter-sheet-header">
                    <span className="sbs-wax-seal" aria-hidden="true">
                      <HeartIcon />
                    </span>
                    <h3
                      id="sbs-letter-open-heading"
                      ref={letterHeadingRef}
                      tabIndex={-1}
                      className="sbs-letter-open-heading"
                    >
                      HAPPY THREE MONTHS OF CHICOBARA
                    </h3>
                    <p className="sbs-letter-meta">DECEMBER 4, 2026 · 11:11 PM</p>
                  </header>

                  <div className="sbs-letter-body">
                    {SIDE_BY_SIDE_LETTER.map((paragraph, index) => (
                      <p key={index} className="sbs-letter-paragraph">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  <div className="sbs-letter-sheet-footer">
                    <button
                      type="button"
                      className="sbs-btn sbs-btn-secondary"
                      onClick={handleCloseLetter}
                    >
                      ITIKLOP MUNA ANG LIHAM
                    </button>
                  </div>
                </article>
              )}
            </div>
          </section>

          {/* PERMANENT ACTUAL PHOTO STORY SHOWCASE */}
          <section className="sbs-photos-section" aria-labelledby="sbs-photos-heading">
            <div className="sbs-section-head">
              <p className="sbs-section-kicker">MGA TOTOONG LITRATO · KEEPSAKE GALLERY</p>
              <h2 id="sbs-photos-heading" className="sbs-section-title">
                SI CHICOBARA AT SI CHICABARA SA TOTOO LANG
              </h2>
              <p className="sbs-section-lead">
                LAGING NAKABUKAS DITO ANG MGA TOTOONG LITRATO NILA — MULA SA MGA TULIPS HANGGANG SA
                VIDEO CALL NA PAREHO TAYONG MAY KAYAKAP.
              </p>
            </div>

            <div className="sbs-photo-grid">
              {SIDE_BY_SIDE_PHOTOS.map((photo) => {
                const resolvedSrc = mediaUrl(photo.src);
                return (
                  <figure key={photo.id} className="sbs-photo-card">
                    <div className="sbs-photo-frame">
                      <img
                        src={resolvedSrc}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        className="sbs-photo-img"
                      />
                    </div>
                    <figcaption className="sbs-photo-caption">
                      <span className="sbs-photo-text">{photo.caption}</span>
                      <a
                        href={resolvedSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sbs-photo-full-link"
                      >
                        FULL SIZE
                      </a>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>

          {/* STORY CHAPTERS TIMELINE */}
          <section className="sbs-chapters-section" aria-labelledby="sbs-chapters-heading">
            <div className="sbs-section-head">
              <p className="sbs-section-kicker">APAT NA YUGTO · SEPT 4 HANGGANG SOMEDAY</p>
              <h2 id="sbs-chapters-heading" className="sbs-section-title">
                ANG KWENTO NG DALAWANG CAPYBARA
              </h2>
            </div>

            <ol className="sbs-chapter-list">
              {SIDE_BY_SIDE_CHAPTERS.map((chapter) => {
                const isWishQuote =
                  chapter.id === 'hiling' || chapter.quote === SIDE_BY_SIDE_WISH;
                return (
                  <li key={chapter.id} className="sbs-chapter-card">
                    <div className="sbs-chapter-meta">
                      <span className="sbs-chapter-date">{chapter.date}</span>
                    </div>
                    <h3 className="sbs-chapter-title">{chapter.title}</h3>
                    <p className="sbs-chapter-body">{chapter.body}</p>
                    {chapter.quote && (!isWishQuote || together) && (
                      <blockquote className="sbs-chapter-quote">“{chapter.quote}”</blockquote>
                    )}
                    {chapter.quote && isWishQuote && !together && (
                      <p className="sbs-chapter-quote-locked">
                        PAGTABIHIN MUNA SILA SA ITAAS PARA MABUKSAN ANG HILING NA ITO.
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </main>

        <footer className="sbs-footer">
          <p className="sbs-footer-line">
            SOMEDAY, SIDE BY SIDE · CHICOBARA &amp; CHICABARA · DECEMBER 4, 2026
          </p>
          <Link to={libraryHref('/sidebyside')} className="sbs-footer-back">
            BALIK SA LIBRARY
          </Link>
        </footer>
      </div>
    </div>
  );
}

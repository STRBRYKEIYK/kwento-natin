import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from '../library/keepsakeLink.js';
import { mediaUrl } from '../media.js';
import {
  AVOCADORIA_FIRST_TASTE,
  AVOCADORIA_LETTER,
  AVOCADORIA_MEMORIES,
  AVOCADORIA_ORIGINAL_NOTE,
  AVOCADORIA_CHICA_REPLY,
  AVOCADORIA_PHOTOS,
} from './avocadoriaData.js';
import '../library/styles.css';
import './AvocadoriaPage.css';

const PAGE_TITLE = '11:11 SPECIAL · REGALO 09 — ANG LASA NG PAG-ALALA';

const LEDGER_FACTS = [
  { label: 'FIRST DELIVERY', value: 'SEPTEMBER 02, 2026', note: 'OUR FIRST AVOCADORIA' },
  { label: 'HOW LONG IT’S BEEN', value: 'THREE MONTHS NA', note: '91 DAYS SINCE SEPT 02' },
  { label: 'AVOCADORIA ORDERS', value: '4 ORDERS', note: 'ACROSS 3 BRANCHES' },
  { label: 'ALWAYS NO. 1', value: 'AVOCADO', note: 'AVOCADO NA MAY GATAS TO CHEESECAKE' },
];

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

function SealIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 16.2S8 13.7 8 10.6C8 8.7 10 8.1 12 9.8C14 8.1 16 8.7 16 10.6C16 13.7 12 16.2 12 16.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ReceiptIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 3.5H18V20.5L15.6 19L13.2 20.5L10.8 19L8.4 20.5L6 19V3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9 8H15M9 11.5H15M9 15H12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function AvocadoLeafMark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M18 5C23.5 5 28 12.2 28 19.5C28 25.8 23.6 30.5 18 30.5C12.4 30.5 8 25.8 8 19.5C8 12.2 12.5 5 18 5Z"
        fill="#a5b67c"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="18" cy="21" r="4.5" fill="#b49b72" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function AvocadoriaTinFallback({ opened }) {
  const uid = useId().replace(/:/g, '');
  const gradBody = `av-tin-body-${uid}`;
  const gradLid = `av-tin-lid-${uid}`;
  const gradSage = `av-tin-sage-${uid}`;

  return (
    <div className={`av-tin-fallback${opened ? ' is-opened' : ''}`}>
      <svg
        className="av-tin-fallback-svg"
        viewBox="0 0 420 320"
        role="img"
        aria-label="ILUSTRASYON NG VINTAGE AVOCADO KEEPSAKE TIN PARA SA REGALO 09 NINA CHICAAA AT CHICOOO"
      >
        <defs>
          <linearGradient id={gradBody} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#485f3c" />
            <stop offset="55%" stopColor="#35472c" />
            <stop offset="100%" stopColor="#23301c" />
          </linearGradient>
          <linearGradient id={gradLid} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#cbb792" />
            <stop offset="55%" stopColor="#b49b72" />
            <stop offset="100%" stopColor="#8f7852" />
          </linearGradient>
          <linearGradient id={gradSage} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b9ca90" />
            <stop offset="100%" stopColor="#8fa363" />
          </linearGradient>
        </defs>

        <ellipse cx="210" cy="272" rx="136" ry="20" fill="#23301c" fillOpacity="0.16" />
        <path
          d="M94 128H326V228C326 256 274 272 210 272C146 272 94 256 94 228V128Z"
          fill={`url(#${gradBody})`}
          stroke="#23301c"
          strokeWidth="2"
        />
        <path
          d="M94 166C94 190 146 202 210 202C274 202 326 190 326 166V214C326 238 274 250 210 250C146 250 94 238 94 214V166Z"
          fill="#f5efdf"
          stroke="#b49b72"
          strokeWidth="1.8"
        />
        <text
          x="210"
          y="220"
          textAnchor="middle"
          fontFamily="Instrument Serif, Georgia, serif"
          fontStyle="italic"
          fontSize="23"
          letterSpacing="1.2"
          fill="#35472c"
        >
          AVOCADORIA
        </text>
        <text
          x="210"
          y="237"
          textAnchor="middle"
          fontFamily="Courier Prime, Courier New, monospace"
          fontSize="10"
          fontWeight="700"
          letterSpacing="2.4"
          fill="#7b6443"
        >
          KEEPSAKE TIN · NO. 09
        </text>

        <ellipse cx="210" cy="126" rx="122" ry="44" fill={`url(#${gradLid})`} stroke="#7b6443" strokeWidth="2" />
        <ellipse cx="210" cy="118" rx="120" ry="40" fill="#f5efdf" stroke="#b49b72" strokeWidth="2" />
        <ellipse cx="210" cy="118" rx="104" ry="32" fill={`url(#${gradSage})`} stroke="#35472c" strokeWidth="1.8" />
        <g transform="translate(210 116) rotate(-10)">
          <path
            d="M0 -20C11 -20 19 -7 19 6C19 16 11 23 0 23C-11 23 -19 16 -19 6C-19 -7 -11 -20 0 -20Z"
            fill="#35472c"
            stroke="#f5efdf"
            strokeWidth="1.8"
          />
          <path
            d="M0 -15C8 -15 14 -5 14 6C14 14 8 18 0 18C-8 18 -14 14 -14 6C-14 -5 -8 -15 0 -15Z"
            fill="#d9e2b3"
          />
          <circle cx="0" cy="7" r="6.5" fill="#8b5a36" />
        </g>
      </svg>
    </div>
  );
}

export default function AvocadoriaPage({ modelStage = null }) {
  const [opened, setOpened] = useState(false);
  const [expandedIds, setExpandedIds] = useState([]);
  const [visitedIds, setVisitedIds] = useState([]);
  const [directReadUnlocked, setDirectReadUnlocked] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const letterHeadingRef = useRef(null);
  const shouldFocusLetterRef = useRef(false);
  const previousUnlockedRef = useRef(false);

  const letterParagraphs = useMemo(
    () =>
      String(AVOCADORIA_LETTER || '')
        .split(/\n\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    [],
  );

  const totalMemories = AVOCADORIA_MEMORIES.length;
  const visitedCount = visitedIds.length;
  const allMemoriesVisited = totalMemories > 0 && visitedCount >= totalMemories;
  const letterRevealed = allMemoriesVisited || directReadUnlocked;
  const remainingMemories = Math.max(0, totalMemories - visitedCount);

  useEffect(() => {
    const oldTitle = document.title;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const oldTheme = themeMeta?.content;

    document.title = PAGE_TITLE.toUpperCase();
    if (themeMeta) {
      themeMeta.content = '#35472c';
    }

    return () => {
      document.title = oldTitle;
      if (themeMeta && oldTheme !== undefined) {
        themeMeta.content = oldTheme;
      }
    };
  }, []);

  useEffect(() => {
    const justUnlocked = letterRevealed && !previousUnlockedRef.current;
    previousUnlockedRef.current = letterRevealed;

    if ((justUnlocked || shouldFocusLetterRef.current) && opened && letterRevealed) {
      shouldFocusLetterRef.current = false;
      letterHeadingRef.current?.focus();
    }
  }, [letterRevealed, opened]);

  const handleOpen = () => {
    setOpened(true);
    setAnnouncement(
      `BUKAS NA ANG SELYONG PAPEL, CHICAAA KOOOO. ${totalMemories} LITTLE MEMORIES ARE WAITING INSIDE.`,
    );
  };

  const handleCollapse = () => {
    setOpened(false);
    setAnnouncement(
      `NAITIKLOP MUNA ANG PAPEL. SAVED PA RIN YUNG ${visitedCount} OF ${totalMemories} NA NABUKSAN MO, MY LOVEEE.`,
    );
  };

  const handleDirectRead = () => {
    shouldFocusLetterRef.current = true;
    setOpened(true);
    setDirectReadUnlocked(true);
    setAnnouncement(
      `BUKAS NA YUNG FULL LETTER FOR YOU, CHICAAA KOOOO. ${visitedCount} OF ${totalMemories} MEMORIES OPENED.`,
    );
    if (opened && letterRevealed) {
      shouldFocusLetterRef.current = false;
      letterHeadingRef.current?.focus();
    }
  };

  const handleToggleMemory = (memory) => {
    const isAlreadyExpanded = expandedIds.includes(memory.id);
    const isAlreadyVisited = visitedIds.includes(memory.id);

    setExpandedIds((prev) =>
      isAlreadyExpanded ? prev.filter((id) => id !== memory.id) : [...prev, memory.id],
    );

    if (!isAlreadyVisited) {
      const nextVisitedCount = visitedIds.length + 1;
      setVisitedIds((prev) => (prev.includes(memory.id) ? prev : [...prev, memory.id]));

      if (nextVisitedCount >= totalMemories) {
        shouldFocusLetterRef.current = true;
        setAnnouncement(
          `OPENED: ${memory.title.toUpperCase()}. ALL ${totalMemories} MEMORIES OPENED — BUKAS NA ANG FULL LETTER KO FOR YOU!`,
        );
      } else {
        setAnnouncement(
          `OPENED: ${memory.title.toUpperCase()}. ${nextVisitedCount} OF ${totalMemories} MEMORIES OPENED.`,
        );
      }
    } else {
      setAnnouncement(
        isAlreadyExpanded
          ? `CLOSED ${memory.title.toUpperCase()}.`
          : `REOPENED ${memory.title.toUpperCase()}.`,
      );
    }
  };

  const renderedModelStage =
    typeof modelStage === 'function'
      ? modelStage({ opened, onOpen: handleOpen })
      : modelStage || <AvocadoriaTinFallback opened={opened} />;

  const progressPercent = totalMemories > 0 ? Math.round((visitedCount / totalMemories) * 100) : 0;

  return (
    <div className={`avocadoria-page${opened ? ' is-opened' : ' is-sealed'}`}>
      <div className="av-paper-grain" aria-hidden="true" />

      <div className="av-sr-only" aria-live="polite" role="status">
        {announcement}
      </div>

      <div className="av-shell">
        <nav className="av-nav" aria-label="PAGBABALIK SA LIBRARY">
          <Link to={libraryHref('/avocadoria')} className="av-back-link">
            <BackArrowIcon />
            <span>Library ni CHICOOO</span>
          </Link>

          <span className="av-nav-pill">11:11 · REGALO 09</span>
        </nav>

        <header className="av-hero">
          <p className="av-eyebrow">11:11 SPECIAL · REGALO 09 · DECEMBER 2, 2026</p>
          <h1 className="av-title">ANG LASA NG PAG-ALALA</h1>
          <p className="av-subtitle">
            IT STARTED WITH AVOCADO NA MAY GATAS LANG. HANGGANG SA NAGING LITTLE TRADITION NA
            NATING DALAWA, MY LOVEEE.
          </p>
          <p className="av-user-tag">
            FOR YOU, CHICAAA KOOOO — FROM YOUR CHICOOO. OPEN THE TIN AT BALIKAN NATIN ANG ATING STORY.
          </p>

          <dl className="av-ledger" aria-label="BUOD NG ATING AVOCADORIA TIMELINE">
            {LEDGER_FACTS.map((fact) => (
              <div key={fact.label} className="av-ledger-item">
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
                <span className="av-ledger-note">{fact.note}</span>
              </div>
            ))}
          </dl>
        </header>

        <main className="av-main">
          <section className="av-stage-section" aria-labelledby="av-stage-heading">
            <div className={`av-stage-card${opened ? ' is-opened' : ' is-sealed'}`}>
              <div className="av-stage-header">
                <span className="av-stage-kicker">
                  <AvocadoLeafMark className="av-stage-leaf" />
                  <span>OUR KEEPSAKE · AVOCADO TIN</span>
                </span>
                <span className="av-stage-status">
                  {opened ? 'BUKAS NA, MY LOVEEE' : 'SEALED FOR CHICAAA'}
                </span>
              </div>

              <h2 id="av-stage-heading" className="av-sr-only">
                OUR AVOCADORIA KEEPSAKE TIN
              </h2>

              <div className="av-stage-frame">
                <div className="av-stage-pedestal" aria-hidden="true" />
                <div className="av-stage-slot">{renderedModelStage}</div>

                {/* Layered paper & ribbon wrapper around the avocado tin */}
                <div className={`av-paper-wrapper${opened ? ' is-opened' : ' is-sealed'}`}>
                  <div className="av-paper-flap av-paper-flap-left" aria-hidden="true" />
                  <div className="av-paper-flap av-paper-flap-right" aria-hidden="true" />

                  {!opened ? (
                    <div className="av-seal-band">
                      <div className="av-seal-perforation" aria-hidden="true" />
                      <div className="av-seal-copy">
                        <span className="av-seal-stamp">REGALO 09 · PARA KAY CHICAAA</span>
                        <p>
                          DATI, CHEESECAKE ANG LAMAN NITOOO. NGAYON, OUR MEMORIES NA AT ISANG
                          SULAT FROM YOUR CHICOOO. I LOVE YOUUU!
                        </p>
                      </div>
                      <div className="av-stage-actions">
                        <button
                          type="button"
                          className="av-btn-primary"
                          onClick={handleOpen}
                          aria-expanded={opened}
                          aria-controls="av-keepsake-contents"
                        >
                          <SealIcon className="av-btn-icon" />
                          <span>Buksan ang lata</span>
                        </button>
                        <button
                          type="button"
                          className="av-btn-secondary"
                          onClick={handleDirectRead}
                        >
                          <span>Diretso sa liham</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="av-opened-tray">
                      <div className="av-opened-tray-copy">
                        <span className="av-seal-stamp">OPENED FOR YOU, CHICAAA KOOOO</span>
                        <p>
                          NASA IBABA YUNG FIRST CHAT NATIN, NINE LITTLE MEMORY CARDS, AT ANG SULAT
                          KO PARA SA’YOOOO.
                        </p>
                      </div>
                      <div className="av-stage-actions">
                        <button
                          type="button"
                          className="av-btn-secondary"
                          onClick={handleCollapse}
                          aria-expanded={opened}
                          aria-controls="av-keepsake-contents"
                        >
                          <span>Itiklop ang papel</span>
                        </button>
                        {!letterRevealed && (
                          <button
                            type="button"
                            className="av-btn-primary"
                            onClick={handleDirectRead}
                          >
                            <span>Diretso sa liham</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {opened && (
            <div id="av-keepsake-contents" className="av-keepsake-flow">
              {/* 1. FIRST-TASTE EXCHANGE */}
              <section className="av-section av-first-taste" aria-labelledby="av-first-taste-heading">
                <div className="av-section-head">
                  <p className="av-section-kicker">SEPTEMBER 02, 2026 · OUR VERY FIRST</p>
                  <h2 id="av-first-taste-heading" className="av-section-title">
                    ANG UNANG PAGTIKIM
                  </h2>
                  <p className="av-section-intro">
                    REMEMBER THIS MORNING, CHICAAA KOOOO? TWO OF YOUR FAVORITES IN ONE LITTLE
                    SURPRISE.
                  </p>
                </div>

                <ol className="av-dialogue-list">
                  {AVOCADORIA_FIRST_TASTE.map((turn, index) => {
                    const isChico = turn.speaker === 'CHICOOO';
                    return (
                      <li
                        key={`${turn.speaker}-${turn.time}-${index}`}
                        className={`av-dialogue-card ${isChico ? 'is-chico' : 'is-chica'}`}
                      >
                        <div className="av-dialogue-meta">
                          <span className="av-dialogue-speaker">{turn.speaker}</span>
                          <span className="av-dialogue-time">{turn.time}</span>
                        </div>
                        <blockquote className="av-dialogue-text">{turn.text}</blockquote>
                      </li>
                    );
                  })}
                </ol>
              </section>

              {/* 2. 9 DATED MEMORY RECEIPTS */}
              <section className="av-section av-memories" aria-labelledby="av-memories-heading">
                <div className="av-section-head">
                  <p className="av-section-kicker">SEPT 02 – NOV 27, 2026 · OUR LITTLE RECEIPTS</p>
                  <h2 id="av-memories-heading" className="av-section-title">
                    SIYAM NA RESIBO NG ALAALA
                  </h2>
                  <p className="av-section-intro">
                    BUKSAN MO ISA-ISA YUNG NINE DATES PARA BALIKAN ANG MGA DELIVERY, TAWA, AT
                    MOMENTS NATIN, ASAWAAAA. PAG NABUKSAN MO NA LAHAT, MAGBUBUKAS NA YUNG FULL
                    LETTER KO FOR YOU.
                  </p>
                </div>

                <div className="av-progress-card">
                  <div className="av-progress-row">
                    <div>
                      <span className="av-progress-label">MEMORIES OPENED</span>
                      <p className="av-progress-count">
                        <strong>{visitedCount}</strong> OF {totalMemories} OPENED NA
                      </p>
                    </div>

                    {!letterRevealed ? (
                      <button
                        type="button"
                        className="av-btn-secondary av-shortcut-inline"
                        onClick={handleDirectRead}
                      >
                        <span>BASAHIN AGAD ANG LIHAM</span>
                      </button>
                    ) : (
                      <span className="av-progress-done">OPEN NA ANG LETTER ✓</span>
                    )}
                  </div>

                  <div
                    className="av-progress-track"
                    role="progressbar"
                    aria-label="BILANG NG MGA NABUKSANG ALAALA"
                    aria-valuemin={0}
                    aria-valuemax={totalMemories}
                    aria-valuenow={visitedCount}
                  >
                    <div
                      className="av-progress-fill"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <p className="av-receipt-disclaimer">
                    4 ORDERS · 3 BRANCHES · 91 DAYS FROM OUR FIRST ONE — HANGGANG SA NAGING LITTLE
                    TRADITION NA NATING DALAWA.
                  </p>
                </div>

                <ul className="av-receipt-list">
                  {AVOCADORIA_MEMORIES.map((memory, index) => {
                    const isExpanded = expandedIds.includes(memory.id);
                    const isVisited = visitedIds.includes(memory.id);
                    const panelId = `av-receipt-panel-${memory.id}`;
                    const kindLabel = memory.kind === 'delivery' ? 'DELIVERY' : 'MEMORY';
                    const metaParts = [memory.date, memory.branch, memory.time].filter(Boolean);
                    const memoryPhotos = AVOCADORIA_PHOTOS.filter((photo) => photo.memoryId === memory.id);

                    return (
                      <li
                        key={memory.id}
                        className={`av-receipt-item${isExpanded ? ' is-expanded' : ''}${
                          isVisited ? ' is-visited' : ''
                        }`}
                      >
                        <article className="av-receipt-card">
                          <button
                            type="button"
                            className="av-receipt-trigger"
                            aria-expanded={isExpanded}
                            aria-controls={panelId}
                            onClick={() => handleToggleMemory(memory)}
                          >
                            <span className="av-receipt-top">
                              <span className="av-receipt-stamp-group">
                                <span className="av-receipt-num">
                                  {String(index + 1).padStart(2, '0')}
                                </span>
                                <span className="av-receipt-stamp">{memory.stamp}</span>
                                <span className={`av-receipt-kind is-${memory.kind}`}>
                                  {kindLabel}
                                </span>
                                {memoryPhotos.length > 0 && (
                                  <span className="av-receipt-photo-tag">
                                    {memoryPhotos.length}{' '}
                                    {memoryPhotos.length === 1 ? 'PHOTO' : 'PHOTOS'}
                                  </span>
                                )}
                              </span>

                              <span className="av-receipt-state">
                                <ReceiptIcon className="av-receipt-icon" />
                                <span>
                                  {isExpanded ? 'ISARA' : isVisited ? 'OPENED ✓' : 'BUKSAN'}
                                </span>
                              </span>
                            </span>

                            <span className="av-receipt-title">{memory.title}</span>

                            <span className="av-receipt-meta">
                              {metaParts.join(' · ')}
                            </span>
                          </button>

                          {isExpanded && (
                            <div id={panelId} className="av-receipt-body">
                              <div className="av-receipt-divider" aria-hidden="true" />
                              <p className="av-receipt-copy">{memory.body}</p>
                              {memory.quote && (
                                <blockquote className="av-receipt-quote">
                                  “{memory.quote}”
                                </blockquote>
                              )}
                              {memoryPhotos.length > 0 && (
                                <div
                                  className={`av-memory-photos${
                                    memoryPhotos.length > 1 ? ' is-gallery' : ''
                                  }`}
                                >
                                  {memoryPhotos.map((photo) => (
                                    <figure key={photo.id} className="av-memory-photo">
                                      <div className="av-memory-photo-frame">
                                        <img
                                          src={mediaUrl(photo.src)}
                                          alt={photo.alt}
                                          loading="lazy"
                                          decoding="async"
                                        />
                                      </div>
                                      <figcaption className="av-memory-photo-caption">
                                        {photo.caption}
                                      </figcaption>
                                    </figure>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* 3. ORIGINAL NOTE BRIDGE + COMPLETE LETTER */}
              <section className="av-section av-letter-section" aria-labelledby="av-bridge-heading">
                <article className="av-bridge-card">
                  <p className="av-section-kicker">SEPTEMBER 02, 2026 · 10:45 AM · MY NOTE SA FIRST TIN</p>
                  <h2 id="av-bridge-heading" className="av-bridge-title">
                    ANG ORIHINAL NA TALA SA UNANG LATA
                  </h2>
                  <blockquote className="av-bridge-quote">“{AVOCADORIA_ORIGINAL_NOTE}”</blockquote>
                  <p className="av-bridge-note">
                    WITH THE REAL “SEWING KEITH” TYPO PA TALAGA! HSHSHSH! SIMULA PA LANG NOONG
                    MORNING NA YUN, GUSTO KO NANG PAGLAGYAN MO NG MGA LETTERS ANG LATANG ITOOO.
                  </p>

                  <div className="av-bridge-reply">
                    <p className="av-section-kicker av-bridge-reply-kicker">
                      SEPTEMBER 02, 2026 · 10:49 AM · YOUR SWEET REPLY, CHICAAA KOOOO
                    </p>
                    <blockquote className="av-bridge-quote is-reply">
                      “{AVOCADORIA_CHICA_REPLY}”
                    </blockquote>
                    <p className="av-bridge-note">
                      EVEN WITHOUT ME SAYING IT, CHICAAA KOOOO, ALAM MO NA AGAD NA ITATABI AT
                      IINGATAN MO ANG LATA AS REMEMBRANCE. MWUAAAA!
                    </p>
                  </div>
                </article>

                {!letterRevealed ? (
                  <div className="av-letter-locked">
                    <SealIcon className="av-locked-seal" />
                    <h3>WAITING PA ANG FULL LETTER FOR YOU</h3>
                    <p>
                      MAY {remainingMemories} PANG MEMORY CARD NA HINDI PA NABUBUKSAN ({visitedCount}{' '}
                      OF {totalMemories} OPENED NA), MY LOVEEE. OPEN THE REST ABOVE OR CLICK BELOW
                      IF YOU WANT TO READ MY LETTER RIGHT AWAY.
                    </p>
                    <button
                      type="button"
                      className="av-btn-primary"
                      onClick={handleDirectRead}
                    >
                      <span>BASAHIN AGAD ANG BUONG LIHAM</span>
                    </button>
                  </div>
                ) : (
                  <article
                    className="av-letter-sheet"
                    aria-labelledby="av-letter-heading"
                  >
                    <div className="av-letter-sheet-head">
                      <p className="av-section-kicker">
                        DECEMBER 2, 2026 · 11:11 · FOR MY CHICAAA
                      </p>
                      <h2
                        id="av-letter-heading"
                        ref={letterHeadingRef}
                        tabIndex={-1}
                        className="av-letter-heading"
                      >
                        Ang buong liham mula kay CHICOOO
                      </h2>
                      <p className="av-letter-unlock-note">
                        {allMemoriesVisited
                          ? 'NABUKSAN MO NA LAHAT NG NINE MEMORIES NATIN, MY LOVEEE.'
                          : 'ONE LITTLE TIN, FULL OF SWEET MEMORIES WITH YOU, ASAWAAAA.'}
                      </p>
                    </div>

                    <div className="av-letter-body">
                      {letterParagraphs.map((paragraph, index) => {
                        const isSalutation = index === 0;
                        const isSignoff = index >= letterParagraphs.length - 2;
                        const paragraphClass = [
                          'av-letter-paragraph',
                          isSalutation ? 'is-salutation' : '',
                          isSignoff ? 'is-signoff' : '',
                        ]
                          .filter(Boolean)
                          .join(' ');

                        return (
                          <p key={index} className={paragraphClass}>
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>
                  </article>
                )}
              </section>
            </div>
          )}
        </main>

        <footer className="av-footer">
          <p className="av-footer-title">
            11:11 SPECIAL · REGALO 09 · DECEMBER 2, 2026
          </p>
          <p className="av-footer-meta">
            SEPTEMBER 02 – DECEMBER 02, 2026 · THREE MONTHS NA · 91 DAYS · 4 ORDERS · 3 BRANCHES
          </p>
          <Link to={libraryHref('/avocadoria')} className="av-footer-link">
            <BackArrowIcon />
            <span>BUMALIK SA LIBRARY NI CHICOOO</span>
          </Link>
        </footer>
      </div>
    </div>
  );
}

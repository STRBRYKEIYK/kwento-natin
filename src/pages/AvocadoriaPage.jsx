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

const PAGE_TITLE = '11:11 Special · Regalo 09 — Ang lasa ng pag-alala';

const LEDGER_FACTS = [
  { label: 'Unang padala', value: 'September 02, 2026', note: 'Our first Avocadoria' },
  { label: 'Lumipas na oras', value: 'Three calendar months', note: '91 elapsed days' },
  { label: 'Mga order', value: '4 orders', note: 'Across 3 branches' },
  { label: 'Paborito natin', value: 'Avocado', note: 'Nagsimula sa abokado at gatas' },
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
        aria-label="Ilustrasyon ng vintage avocado keepsake tin para sa Regalo 09"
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
          fontSize="26"
          fill="#35472c"
        >
          Avocadoria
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
      `Nabuksan ang selyong papel ng lata. ${totalMemories} na resibo ng alaala ang naghihintay sa loob.`,
    );
  };

  const handleCollapse = () => {
    setOpened(false);
    setAnnouncement(
      `Naitiklop muna ang selyong papel. Nananatiling naka-save ang ${visitedCount} sa ${totalMemories} na nabuksang alaala.`,
    );
  };

  const handleDirectRead = () => {
    shouldFocusLetterRef.current = true;
    setOpened(true);
    setDirectReadUnlocked(true);
    setAnnouncement(
      `Binuksan ang buong liham gamit ang direct-read shortcut. ${visitedCount} sa ${totalMemories} na alaala ang nabisita.`,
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
          `Nabuksan ang alaala: ${memory.title}. Lahat ng ${totalMemories} na alaala ay nabisita na — nabuksan na ang buong liham.`,
        );
      } else {
        setAnnouncement(
          `Nabuksan ang alaala: ${memory.title}. ${nextVisitedCount} sa ${totalMemories} na alaala ang nabisita.`,
        );
      }
    } else {
      setAnnouncement(
        isAlreadyExpanded
          ? `Naisara ang tala para sa ${memory.title}.`
          : `Muling binuksan ang tala para sa ${memory.title}.`,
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
        <nav className="av-nav" aria-label="Pagbabalik sa Library">
          <Link to={libraryHref('/avocadoria')} className="av-back-link">
            <BackArrowIcon />
            <span>Library ni CHICOOO</span>
          </Link>

          <span className="av-nav-pill">11:11 · Regalo 09</span>
        </nav>

        <header className="av-hero">
          <p className="av-eyebrow">11:11 SPECIAL · REGALO 09 · DECEMBER 2, 2026</p>
          <h1 className="av-title">Ang lasa ng pag-alala</h1>
          <p className="av-subtitle">
            Nagsimula sa abokado at gatas. Nauwi sa isang munting tradisyon nating dalawa.
          </p>
          <p className="av-user-tag">
            Para kay CHICAAA, mula kay CHICOOO. Buksan ang lata. Balikan ang ating kuwento.
          </p>

          <dl className="av-ledger" aria-label="Buod ng ating Avocadoria timeline">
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
                  <span>Keepsake Exhibit · Avocado Tin</span>
                </span>
                <span className="av-stage-status">
                  {opened ? 'Selyong papel: bukas' : 'Selyong papel: nakasara'}
                </span>
              </div>

              <h2 id="av-stage-heading" className="av-sr-only">
                Sentral na eksibit ng Avocadoria tin
              </h2>

              <div className="av-stage-frame">
                <div className="av-stage-pedestal" aria-hidden="true" />
                <div className="av-stage-slot">{renderedModelStage}</div>

                {/* Honest layered paper & ribbon wrapper around the single-mesh tin */}
                <div className={`av-paper-wrapper${opened ? ' is-opened' : ' is-sealed'}`}>
                  <div className="av-paper-flap av-paper-flap-left" aria-hidden="true" />
                  <div className="av-paper-flap av-paper-flap-right" aria-hidden="true" />

                  {!opened ? (
                    <div className="av-seal-band">
                      <div className="av-seal-perforation" aria-hidden="true" />
                      <div className="av-seal-copy">
                        <span className="av-seal-stamp">REGALO 09 · PARA KAY CHICA</span>
                        <p>
                          Dati, cheesecake ang laman. Ngayon, mga alaala natin at isang sulat
                          mula sa Chicooo mo.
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
                        <span className="av-seal-stamp">NABUKSAN ANG SELYONG PAPEL</span>
                        <p>
                          Nasa ibaba ang unang kuwentuhan, siyam na dated memory receipts, at ang
                          buong liham.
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
                  <p className="av-section-kicker">SEPTEMBER 02, 2026 · UNANG PAGKAKATAON</p>
                  <h2 id="av-first-taste-heading" className="av-section-title">
                    Ang unang pagtikim
                  </h2>
                  <p className="av-section-intro">
                    Unang dokumentadong padala noong Setyembre 2 — tatlong buwan ang lumipas bago
                    ang gabing ito. Mula sa simpleng abokado at gatas hanggang sa isang sorpresang
                    cheesecake.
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
                  <p className="av-section-kicker">SEPT 02 – NOV 27, 2026 · KEEPSAKE JOURNAL</p>
                  <h2 id="av-memories-heading" className="av-section-title">
                    Siyam na resibo ng alaala
                  </h2>
                  <p className="av-section-intro">
                    Buksan ang bawat petsa para balikan ang mga delivery, tawa, at kuwento sa
                    pagitan natin. Kapag nabisita na ang lahat ng siyam, kusang magbubukas ang
                    buong liham.
                  </p>
                </div>

                <div className="av-progress-card">
                  <div className="av-progress-row">
                    <div>
                      <span className="av-progress-label">Nabisitang alaala</span>
                      <p className="av-progress-count">
                        <strong>{visitedCount}</strong> sa {totalMemories} ang nabuksan
                      </p>
                    </div>

                    {!letterRevealed ? (
                      <button
                        type="button"
                        className="av-btn-secondary av-shortcut-inline"
                        onClick={handleDirectRead}
                      >
                        <span>Basahin agad ang liham</span>
                      </button>
                    ) : (
                      <span className="av-progress-done">Bukas na ang liham ✓</span>
                    )}
                  </div>

                  <div
                    className="av-progress-track"
                    role="progressbar"
                    aria-label="Bilang ng mga nabuksang alaala"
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
                    Apat na padala. Tatlong sangay. Isang munting tradisyon nating dalawa.
                  </p>
                </div>

                <ul className="av-receipt-list">
                  {AVOCADORIA_MEMORIES.map((memory, index) => {
                    const isExpanded = expandedIds.includes(memory.id);
                    const isVisited = visitedIds.includes(memory.id);
                    const panelId = `av-receipt-panel-${memory.id}`;
                    const kindLabel = memory.kind === 'delivery' ? 'Documented Delivery' : 'Memory Note';
                    const metaParts = [memory.date, memory.branch, memory.time].filter(Boolean);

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
                              </span>

                              <span className="av-receipt-state">
                                <ReceiptIcon className="av-receipt-icon" />
                                <span>
                                  {isExpanded ? 'Isara' : isVisited ? 'Nabuksan ✓' : 'Buksan'}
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
                              {AVOCADORIA_PHOTOS.filter(photo => photo.memoryId === memory.id).map(photo => (
                                <figure key={photo.id} className="av-memory-photo">
                                  <img src={mediaUrl(photo.src)} alt={photo.alt} loading="lazy" decoding="async" />
                                  <figcaption className="av-receipt-copy">{photo.caption}</figcaption>
                                </figure>
                              ))}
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
                  <p className="av-section-kicker">SEPTEMBER 02, 2026 · 10:45 AM · ANG TULAY SA LIHAM</p>
                  <h2 id="av-bridge-heading" className="av-bridge-title">
                    Ang orihinal na tala sa unang lata
                  </h2>
                  <blockquote className="av-bridge-quote">“{AVOCADORIA_ORIGINAL_NOTE}”</blockquote>
                  <p className="av-bridge-note">
                    Kasama ang totoong typo na “SEWING KEITH” — dahil simula pa lang noong umagang
                    iyon, naisip ko nang puwedeng paglagyan ng mga sulat ang latang ito.
                  </p>
                  <p className="av-section-kicker">SEPTEMBER 02, 2026 · 10:49 AM · ANG SAGOT NI CHICAAA</p>
                  <blockquote className="av-bridge-quote">“{AVOCADORIA_CHICA_REPLY}”</blockquote>
                </article>

                {!letterRevealed ? (
                  <div className="av-letter-locked">
                    <SealIcon className="av-locked-seal" />
                    <h3>Nakaselyo pa ang buong liham</h3>
                    <p>
                      May {remainingMemories} pang alaala na hindi pa nabubuksan ({visitedCount} sa{' '}
                      {totalMemories} ang nabisita). Buksan ang natitirang mga resibo sa itaas o
                      gamitin ang shortcut sa ibaba para basahin agad.
                    </p>
                    <button
                      type="button"
                      className="av-btn-primary"
                      onClick={handleDirectRead}
                    >
                      <span>Basahin agad ang buong liham</span>
                    </button>
                  </div>
                ) : (
                  <article
                    className="av-letter-sheet"
                    aria-labelledby="av-letter-heading"
                  >
                    <div className="av-letter-sheet-head">
                      <p className="av-section-kicker">
                        DECEMBER 2, 2026 · 11:11 · PARA KAY CHICAAA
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
                          ? `Nabuksan matapos bisitahin ang lahat ng ${totalMemories} na alaala.`
                          : 'Isang munting lata, maraming matatamis na alaala.'}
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
            11:11 Special · Regalo 09 · December 2, 2026
          </p>
          <p className="av-footer-meta">
            September 02 – December 02, 2026 · Three calendar months · 91 elapsed days
          </p>
          <Link to={libraryHref('/avocadoria')} className="av-footer-link">
            <BackArrowIcon />
            <span>Bumalik sa Library ni CHICOOO</span>
          </Link>
        </footer>
      </div>
    </div>
  );
}

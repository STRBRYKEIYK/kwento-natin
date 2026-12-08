import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { libraryHref } from './libraryData.js';
import {
  BIBLE_BOOKMARKS,
  BIBLE_META,
  FAMILY_RECORD,
  FINAL_LETTER,
  HANDWRITTEN_DEDICATION,
} from './familyBibleData.js';
import { useBibleSound } from './useBibleSound.js';
import './FamilyBiblePage.css';

const TOTAL_SPREADS = 8;

const SPREAD_LABELS = [
  'Dedication',
  '01 · Joshua 24:15',
  '02 · Colossians 3:14',
  '03 · Ecclesiastes 4:9–12',
  '04 · Philippians 4:6–7',
  '05 · Psalm 127:1',
  'The Felipe Family',
  'Huling Liham',
];

const spreadVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 28 : -28,
    rotateY: direction >= 0 ? 6 : -6,
    transformPerspective: 2000,
  }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    transformPerspective: 2000,
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -24 : 24,
    rotateY: direction >= 0 ? -6 : 6,
    transformPerspective: 2000,
    transition: {
      duration: 0.26,
      ease: [0.4, 0, 0.2, 1],
    },
  }),
};

function HeirloomCrest({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`fb-crest-svg ${className}`.trim()}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 3" opacity="0.5" />
      <path d="M60 22 V98 M40 46 H80" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M36 74 C30 64, 30 50, 38 40 M84 74 C90 64, 90 50, 82 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.72"
      />
      <circle cx="60" cy="46" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function CornerFiligree({ position }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`fb-corner-filigree is-${position}`}
      aria-hidden="true"
    >
      <path
        d="M4 44 V10 C4 6.5 6.5 4 10 4 H44 M10 38 V14 C10 11.8 11.8 10 14 10 H38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="2.2" fill="currentColor" opacity="0.85" />
      <path
        d="M4 22 C9 22 12 19 12 14 M22 4 C22 9 19 12 14 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.7"
      />
    </svg>
  );
}

export default function FamilyBiblePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [highlightedMap, setHighlightedMap] = useState({});
  const [letterUnsealed, setLetterUnsealed] = useState(false);

  const touchStartX = useRef(null);
  const sound = useBibleSound();

  const handleOpenBible = useCallback(() => {
    sound.playCoverOpen();
    setDirection(1);
    setSpreadIndex(0);
    setIsOpen(true);
  }, [sound]);

  const handleCloseBible = useCallback(() => {
    sound.playCoverOpen();
    setIsOpen(false);
  }, [sound]);

  const goToSpread = useCallback(
    (nextIndex, viaRibbon = false) => {
      const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, nextIndex));
      if (clamped === spreadIndex) return;
      setDirection(clamped > spreadIndex ? 1 : -1);
      setSpreadIndex(clamped);
      if (viaRibbon) {
        sound.playRibbonPull();
      } else {
        sound.playPageTurn();
      }
      if (typeof window !== 'undefined' && window.innerWidth <= 820 && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [spreadIndex, sound]
  );

  const handleNext = useCallback(() => {
    if (spreadIndex < TOTAL_SPREADS - 1) {
      goToSpread(spreadIndex + 1);
    }
  }, [spreadIndex, goToSpread]);

  const handlePrev = useCallback(() => {
    if (spreadIndex > 0) {
      goToSpread(spreadIndex - 1);
    }
  }, [spreadIndex, goToSpread]);

  const markedCount = useMemo(
    () => BIBLE_BOOKMARKS.filter((bm) => Boolean(highlightedMap[bm.id])).length,
    [highlightedMap]
  );
  const allMarked = markedCount === BIBLE_BOOKMARKS.length;
  const [justUnlocked, setJustUnlocked] = useState(false);

  const toggleHighlight = useCallback(
    (bookmarkId) => {
      setHighlightedMap((prev) => {
        const nextVal = !prev[bookmarkId];
        const nextMap = { ...prev, [bookmarkId]: nextVal };
        const nextCount = BIBLE_BOOKMARKS.filter((bm) => Boolean(nextMap[bm.id])).length;
        if (nextVal) {
          if (nextCount === BIBLE_BOOKMARKS.length) {
            sound.playUnlockChord();
            setJustUnlocked(true);
          } else {
            sound.playGoldChime();
          }
        } else {
          sound.playRibbonPull();
          setJustUnlocked(false);
        }
        return nextMap;
      });
    },
    [sound]
  );

  const handleUnsealLetter = useCallback(() => {
    sound.playSealBreak();
    setLetterUnsealed(true);
  }, [sound]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSpread(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSpread(TOTAL_SPREADS - 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseBible();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleNext, handlePrev, goToSpread, handleCloseBible]);

  // Mobile horizontal swipe handlers
  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !isOpen) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 54) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  const activeBookmark = useMemo(() => {
    if (spreadIndex >= 1 && spreadIndex <= BIBLE_BOOKMARKS.length) {
      return BIBLE_BOOKMARKS[spreadIndex - 1];
    }
    return null;
  }, [spreadIndex]);

  // Clean, subtle left/right gilt page-stack width reflecting progress through the Bible
  const leftStackPx = Math.max(4, Math.round(((spreadIndex + 1) / TOTAL_SPREADS) * 14));
  const rightStackPx = Math.max(4, Math.round(((TOTAL_SPREADS - spreadIndex) / TOTAL_SPREADS) * 14));

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`fb-page${isOpen ? ' is-open' : ''}`}
        data-open={isOpen ? 'true' : 'false'}
        data-spread={spreadIndex}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="fb-wood-surface" aria-hidden="true" />
        <div className="fb-candle-glow" aria-hidden="true" />

        {/* Minimal Floating Top Navigation */}
        <header className="fb-topbar">
          <Link to={libraryHref('/family-bible')} className="fb-back-link">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Library</span>
          </Link>

          <div className="fb-topbar-center" aria-live="polite">
            <span className="fb-topbar-stamp">11:11</span>
            <span className="fb-topbar-sep" aria-hidden="true">·</span>
            <span className="fb-topbar-label">
              {isOpen ? SPREAD_LABELS[spreadIndex] : BIBLE_META.edition}
            </span>
          </div>

          <div className="fb-topbar-actions">
            <button
              type="button"
              className="fb-icon-btn"
              onClick={sound.toggleMute}
              aria-label={sound.muted ? 'Unmute subtle page sounds' : 'Mute subtle page sounds'}
              title={sound.muted ? 'Unmute page sounds' : 'Mute page sounds'}
            >
              {sound.muted ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>

            {isOpen && (
              <button
                type="button"
                className="fb-close-book-btn"
                onClick={handleCloseBible}
              >
                Isara
              </button>
            )}
          </div>

          {isOpen && (
            <div className="fb-mobile-progress-track" aria-hidden="true">
              <span
                className="fb-mobile-progress-fill"
                style={{ width: `${((spreadIndex + 1) / TOTAL_SPREADS) * 100}%` }}
              />
            </div>
          )}
        </header>

        <main className="fb-main">
          <AnimatePresence mode="wait">
            {!isOpen ? (
              /* STAGE 0: STEADY, GROUNDED LEATHER-BOUND HEIRLOOM BIBLE (ZERO HOVER WOBBLE) */
              <motion.section
                key="closed-bible"
                className="fb-closed-stage"
                aria-label="Closed Family Bible resting on wooden table"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  scale: 0.98,
                  transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="fb-closed-intro">
                  <p className="fb-eyebrow">{BIBLE_META.eyebrow}</p>
                  <h1 className="fb-page-title">{BIBLE_META.title}</h1>
                  <p className="fb-page-subtitle">
                    Isang sagradong aklat para sa tahanang ipinapanalangin nating buuin nang magkasama.
                  </p>
                </div>

                <div className="fb-book-pedestal">
                  <div
                    className="fb-closed-book"
                    onClick={handleOpenBible}
                    role="button"
                    tabIndex={0}
                    aria-label="Buksan ang Family Bible nina Chico at Chica"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenBible();
                      }
                    }}
                  >
                    <div className="fb-book-table-shadow" aria-hidden="true" />
                    <div className="fb-gilt-fore-edge" aria-hidden="true" />
                    <div className="fb-gilt-bottom-edge" aria-hidden="true" />

                    {/* Five neat silk ribbon tails peeking below the bottom edge */}
                    <div className="fb-closed-ribbons" aria-hidden="true">
                      {BIBLE_BOOKMARKS.map((bm, idx) => (
                        <span
                          key={bm.id}
                          className="fb-closed-ribbon-tail"
                          style={{
                            '--ribbon-color': bm.ribbonColor,
                            '--ribbon-dark': bm.ribbonDark,
                            height: `${32 + (idx % 3) * 7}px`,
                          }}
                        />
                      ))}
                    </div>

                    {/* Full-grain leather front cover */}
                    <div className="fb-leather-cover">
                      <div className="fb-leather-spine" aria-hidden="true">
                        <span className="fb-spine-hub" />
                        <span className="fb-spine-hub" />
                        <span className="fb-spine-hub" />
                        <span className="fb-spine-hub" />
                        <span className="fb-spine-hub" />
                      </div>

                      <CornerFiligree position="tl" />
                      <CornerFiligree position="tr" />
                      <CornerFiligree position="bl" />
                      <CornerFiligree position="br" />

                      <div className="fb-cover-panel">
                        <span className="fb-cover-top-label">HOLY BIBLE · NASB 2020</span>

                        <HeirloomCrest className="fb-cover-crest" />

                        <div className="fb-cover-engraving">
                          <h2 className="fb-gold-foil-names">{BIBLE_META.coverNames}</h2>
                          <div className="fb-gold-rule" aria-hidden="true" />
                          <p className="fb-gold-foil-motto">{BIBLE_META.coverEngraving}</p>
                        </div>

                        <span className="fb-cover-bottom-stamp">
                          THE FELIPE FAMILY · EST. IN PRAYER
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="fb-closed-actions">
                  <motion.button
                    type="button"
                    className="fb-open-btn"
                    onClick={handleOpenBible}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span>Buksan ang Bibliya</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </motion.button>
                  <p className="fb-closed-hint">
                    Pindutin ang pabalat upang buksan · {BIBLE_META.dateStamp}
                  </p>
                </div>
              </motion.section>
            ) : (
              /* OPEN HEIRLOOM BIBLE: RAZOR-SHARP 2-PAGE SPREAD (DESKTOP) & SWIPEABLE FOLIO (MOBILE) */
              <motion.section
                key="open-bible"
                className="fb-open-stage"
                aria-label="Open Family Bible"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Compact Mobile Silk Index Tabs peeking above the Bible */}
                <nav className="fb-chapter-rail" aria-label="Bible sections">
                  <button
                    type="button"
                    className={`fb-rail-pill${spreadIndex === 0 ? ' is-active' : ''}`}
                    onClick={() => goToSpread(0)}
                  >
                    Dedication
                  </button>
                  {BIBLE_BOOKMARKS.map((bm, idx) => {
                    const isMarked = Boolean(highlightedMap[bm.id]);
                    return (
                      <button
                        key={bm.id}
                        type="button"
                        className={`fb-rail-pill is-ribbon${spreadIndex === idx + 1 ? ' is-active' : ''}${isMarked ? ' is-marked' : ''}`}
                        style={{ '--ribbon-color': bm.ribbonColor }}
                        onClick={() => goToSpread(idx + 1, true)}
                      >
                        <span className="fb-pill-swatch" aria-hidden="true" />
                        <span>{bm.number}</span>
                        {isMarked && <span className="fb-pill-check" aria-hidden="true">✦</span>}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className={`fb-rail-pill${spreadIndex === 6 ? ' is-active' : ''}${!allMarked ? ' is-locked' : ''}`}
                    onClick={() => goToSpread(6)}
                  >
                    {!allMarked && <span className="fb-lock-dot" aria-hidden="true">🔒</span>}
                    Family Page
                  </button>
                  <button
                    type="button"
                    className={`fb-rail-pill${spreadIndex === 7 ? ' is-active' : ''}${!allMarked ? ' is-locked' : ''}`}
                    onClick={() => goToSpread(7)}
                  >
                    {!allMarked && <span className="fb-lock-dot" aria-hidden="true">🔒</span>}
                    Liham
                  </button>
                </nav>

                {/* Rewarding Unlock Banner once all 5 Gintong Guhit are complete */}
                <AnimatePresence>
                  {justUnlocked && spreadIndex < 6 && (
                    <motion.div
                      className="fb-unlock-banner"
                      role="status"
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                    >
                      <span>✦ Kumpleto na ang 5 Gintong Guhit! Nabuksan na ang Huling Pahina.</span>
                      <button
                        type="button"
                        className="fb-unlock-jump-btn"
                        onClick={() => {
                          setJustUnlocked(false);
                          goToSpread(6);
                        }}
                      >
                        Buksan ang Family Page →
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Open Heirloom Book Container */}
                <div className="fb-book-shell">
                  <div className="fb-open-leather-board">
                    <div
                      className="fb-page-stack is-left"
                      style={{ '--stack-px': `${leftStackPx}px` }}
                      aria-hidden="true"
                    />
                    <div
                      className="fb-page-stack is-right"
                      style={{ '--stack-px': `${rightStackPx}px` }}
                      aria-hidden="true"
                    />

                    <div className="fb-spread-viewport">
                      <div className="fb-spine-gutter" aria-hidden="true" />

                      <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                          key={`spread-${spreadIndex}`}
                          className="fb-spread-grid"
                          custom={direction}
                          variants={spreadVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                        >
                          {/* SPREAD 0: HANDWRITTEN DEDICATION */}
                          {spreadIndex === 0 && (
                            <>
                              <div className="fb-page-leaf is-left fb-endpaper-page">
                                <div className="fb-marbled-frame">
                                  <div className="fb-bookplate">
                                    <span className="fb-bookplate-kicker">
                                      {HANDWRITTEN_DEDICATION.bookplateTitle}
                                    </span>
                                    <HeirloomCrest className="fb-bookplate-crest" />
                                    <p className="fb-bookplate-sub">
                                      {HANDWRITTEN_DEDICATION.bookplateSub}
                                    </p>
                                    <h2 className="fb-bookplate-names">{BIBLE_META.coverNames}</h2>
                                    <p className="fb-bookplate-for">
                                      {HANDWRITTEN_DEDICATION.bookplateFor}
                                    </p>
                                    <span className="fb-bookplate-date">
                                      {HANDWRITTEN_DEDICATION.bookplateDate}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="fb-page-leaf is-right fb-dedication-page">
                                <div className="fb-running-head">
                                  <span>DEDICATION</span>
                                  <span>PAGE I</span>
                                </div>

                                <div className="fb-dedication-content">
                                  <h2 className="fb-handwriting-salutation">
                                    {HANDWRITTEN_DEDICATION.salutation}
                                  </h2>

                                  <div className="fb-handwriting-body">
                                    {HANDWRITTEN_DEDICATION.paragraphs.map((para, i) => (
                                      <p key={i}>{para}</p>
                                    ))}
                                  </div>

                                  <p className="fb-handwriting-sig">
                                    {HANDWRITTEN_DEDICATION.signature}
                                  </p>
                                </div>

                                <div className="fb-page-footer-hint">
                                  Piliin ang unang laso sa ibaba o pindutin ang Susunod →
                                </div>
                              </div>
                            </>
                          )}

                          {/* SPREADS 1–5: FIVE SILK RIBBON BOOKMARKS */}
                          {activeBookmark && (
                            <>
                              <div className="fb-page-leaf is-left fb-scripture-page">
                                <span
                                  className="fb-top-ribbon-anchor"
                                  style={{
                                    '--ribbon-color': activeBookmark.ribbonColor,
                                    '--ribbon-dark': activeBookmark.ribbonDark,
                                  }}
                                  aria-hidden="true"
                                />

                                <div className="fb-running-head">
                                  <span>{activeBookmark.bookLabel}</span>
                                  <span>{activeBookmark.chapterLabel}</span>
                                </div>

                                <div className="fb-scripture-body">
                                  <div className="fb-scripture-header">
                                    <span className="fb-scripture-badge">
                                      BOOKMARK {activeBookmark.number} · NASB 2020
                                    </span>
                                    <h2 className="fb-scripture-ref">{activeBookmark.reference}</h2>
                                    {activeBookmark.superscription && (
                                      <p className="fb-scripture-super">
                                        {activeBookmark.superscription}
                                      </p>
                                    )}
                                  </div>

                                  <div
                                    className={`fb-verse-block${
                                      highlightedMap[activeBookmark.id] ? ' is-highlighted' : ''
                                    }`}
                                  >
                                    <span className="fb-dropcap" aria-hidden="true">
                                      {activeBookmark.dropCap}
                                    </span>
                                    {activeBookmark.verses.map((v, vIdx) => (
                                      <span key={v.num} className="fb-verse-span">
                                        {vIdx > 0 && <sup className="fb-verse-num">{v.num}</sup>}
                                        {v.highlight && vIdx === 0 && activeBookmark.id === 'kinabukasan' ? (
                                          <>
                                            <mark className="fb-gold-highlight">{v.highlight}</mark>
                                            <span>{v.text}</span>
                                          </>
                                        ) : (
                                          <>
                                            <span>{v.text}</span>
                                            {v.highlight && (
                                              <mark className="fb-gold-highlight">{v.highlight}</mark>
                                            )}
                                          </>
                                        )}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="fb-margin-note-card">
                                    <span className="fb-margin-pin" aria-hidden="true">✦</span>
                                    <p className="fb-margin-note-text">{activeBookmark.marginNote}</p>
                                  </div>

                                  <div className="fb-highlight-row">
                                    <button
                                      type="button"
                                      className={`fb-highlight-toggle${
                                        highlightedMap[activeBookmark.id] ? ' is-active' : ''
                                      }`}
                                      onClick={() => toggleHighlight(activeBookmark.id)}
                                    >
                                      <span className="fb-highlight-swatch" aria-hidden="true" />
                                      {highlightedMap[activeBookmark.id]
                                        ? '✦ May Gintong Guhit'
                                        : 'Lagyan ng Gintong Guhit'}
                                    </button>
                                    <span className="fb-marked-counter">
                                      {markedCount} / {BIBLE_BOOKMARKS.length} minarkahan
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="fb-page-leaf is-right fb-reflection-page">
                                <div className="fb-running-head">
                                  <span>{activeBookmark.themeTitle.toUpperCase()}</span>
                                  <span>BOOKMARK {activeBookmark.number} / 05</span>
                                </div>

                                <div className="fb-reflection-content">
                                  <div className="fb-theme-header">
                                    <span
                                      className="fb-theme-num"
                                      style={{
                                        '--ribbon-color': activeBookmark.ribbonColor,
                                        '--ribbon-accent': activeBookmark.ribbonAccent,
                                      }}
                                    >
                                      {activeBookmark.number}
                                    </span>
                                    <div>
                                      <h3 className="fb-theme-title">{activeBookmark.themeTitle}</h3>
                                      <p className="fb-theme-sub">{activeBookmark.themeSubtitle}</p>
                                    </div>
                                  </div>

                                  <div className="fb-ornamental-divider" aria-hidden="true">
                                    <span />
                                    <i>✦</i>
                                    <span />
                                  </div>

                                  <section className="fb-reflection-block">
                                    <h4 className="fb-section-kicker">
                                      {activeBookmark.meaningHeading}
                                    </h4>
                                    <p className="fb-meaning-text">{activeBookmark.meaning}</p>
                                  </section>

                                  <section className="fb-reflection-block is-personal">
                                    <h4 className="fb-section-kicker">
                                      {activeBookmark.reflectionHeading}
                                    </h4>
                                    <p className="fb-personal-text">{activeBookmark.reflection}</p>
                                  </section>
                                </div>
                              </div>
                            </>
                          )}

                          {/* SPREAD 6: THE HIDDEN UNFINISHED FAMILY RECORD (LOCKED UNTIL 5/5 GINTONG GUHIT) */}
                          {spreadIndex === 6 && (!allMarked ? (
                            <div className="fb-locked-spread">
                              <div className="fb-locked-seal-card">
                                <span className="fb-locked-icon" aria-hidden="true">🔒</span>
                                <p className="fb-locked-kicker">NAKATAGONG HULING PAHINA</p>
                                <h2 className="fb-locked-title">
                                  Markahan muna ang limang talata ng Gintong Guhit
                                </h2>
                                <p className="fb-locked-desc">
                                  Bago mabuksan ang nakatagong pahina ng ating tahanan at ang huling liham,
                                  basahin at lagyan ng <strong>Gintong Guhit</strong> ang bawat isa sa limang bookmarks
                                  ({markedCount} / {BIBLE_BOOKMARKS.length}).
                                </p>
                                <div className="fb-locked-checklist">
                                  {BIBLE_BOOKMARKS.map((bm, idx) => {
                                    const done = Boolean(highlightedMap[bm.id]);
                                    return (
                                      <button
                                        key={bm.id}
                                        type="button"
                                        className={`fb-locked-chip${done ? ' is-done' : ''}`}
                                        onClick={() => goToSpread(idx + 1, true)}
                                      >
                                        <span>{done ? '✦' : '○'}</span>
                                        <span>{bm.number} · {bm.reference}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="fb-page-leaf is-left fb-family-crest-page">
                                <div className="fb-running-head">
                                  <span>FAMILY RECORD</span>
                                  <span>UNWRITTEN PAGE</span>
                                </div>

                                <div className="fb-family-left-inner">
                                  <HeirloomCrest className="fb-family-big-crest" />
                                  <blockquote className="fb-family-verse">
                                    {FAMILY_RECORD.leftCrestVerse}
                                  </blockquote>
                                  <p className="fb-family-verse-ref">
                                    {FAMILY_RECORD.leftCrestRef}
                                  </p>
                                  <div className="fb-ornamental-divider" aria-hidden="true">
                                    <span />
                                    <i>✦</i>
                                    <span />
                                  </div>
                                  <p className="fb-family-left-note">
                                    Isang pahinang inilaan para sa araw na itatalaga ng Panginoon.
                                  </p>
                                </div>
                              </div>

                              <div className="fb-page-leaf is-right fb-family-record-page">
                                <div className="fb-victorian-record-frame">
                                  <CornerFiligree position="tl" />
                                  <CornerFiligree position="tr" />
                                  <CornerFiligree position="bl" />
                                  <CornerFiligree position="br" />

                                  <p className="fb-record-eyebrow">{FAMILY_RECORD.eyebrow}</p>
                                  <h2 className="fb-record-family">{FAMILY_RECORD.familyName}</h2>
                                  <p className="fb-record-sub">{FAMILY_RECORD.subtitle}</p>

                                  <dl className="fb-record-fields">
                                    {FAMILY_RECORD.fields.map((field) => (
                                      <div
                                        key={field.label}
                                        className={`fb-record-row${field.unwritten ? ' is-unwritten' : ''}`}
                                      >
                                        <dt>{field.label}</dt>
                                        <dd>
                                          {field.unwritten ? (
                                            <span
                                              className="fb-unwritten-line"
                                              aria-label="Intentionally left unwritten"
                                            >
                                              <motion.span
                                                className="fb-unwritten-glow"
                                                animate={{ opacity: [0.25, 0.78, 0.25] }}
                                                transition={{
                                                  duration: 3.4,
                                                  repeat: Infinity,
                                                  ease: 'easeInOut',
                                                }}
                                              />
                                            </span>
                                          ) : (
                                            <span className="fb-record-value">{field.value}</span>
                                          )}
                                        </dd>
                                      </div>
                                    ))}
                                  </dl>

                                  <p className="fb-record-blessing">{FAMILY_RECORD.blessing}</p>
                                  <p className="fb-record-stamp">{FAMILY_RECORD.dateStamp}</p>
                                </div>
                              </div>
                            </>
                          ))}

                          {/* SPREAD 7: THE WAX-SEALED FINAL LETTER (LOCKED UNTIL 5/5 GINTONG GUHIT) */}
                          {spreadIndex === 7 && (!allMarked ? (
                            <div className="fb-locked-spread">
                              <div className="fb-locked-seal-card">
                                <span className="fb-locked-icon" aria-hidden="true">🔒</span>
                                <p className="fb-locked-kicker">ANG HULING LIHAM</p>
                                <h2 className="fb-locked-title">
                                  Nakaselyo pa ang Huling Liham
                                </h2>
                                <p className="fb-locked-desc">
                                  Lagyan muna ng <strong>Gintong Guhit</strong> ang lahat ng limang talata
                                  upang mabuksan ang liham na ito ({markedCount} / {BIBLE_BOOKMARKS.length}).
                                </p>
                                <div className="fb-locked-checklist">
                                  {BIBLE_BOOKMARKS.map((bm, idx) => {
                                    const done = Boolean(highlightedMap[bm.id]);
                                    return (
                                      <button
                                        key={bm.id}
                                        type="button"
                                        className={`fb-locked-chip${done ? ' is-done' : ''}`}
                                        onClick={() => goToSpread(idx + 1, true)}
                                      >
                                        <span>{done ? '✦' : '○'}</span>
                                        <span>{bm.number} · {bm.reference}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="fb-page-leaf is-left fb-letter-cover-page">
                                <div className="fb-running-head">
                                  <span>TUCKED INSIDE THE BACK COVER</span>
                                  <span>SPECIAL 11:11</span>
                                </div>

                                <div className="fb-letter-left-inner">
                                  <p className="fb-letter-kicker">ANG HULING LIHAM</p>
                                  <h2 className="fb-letter-left-title">
                                    {FINAL_LETTER.heading}
                                  </h2>
                                  <div className="fb-ornamental-divider" aria-hidden="true">
                                    <span />
                                    <i>✦</i>
                                    <span />
                                  </div>
                                  <p className="fb-letter-left-note">
                                    {letterUnsealed
                                      ? 'Salamat sa pagbabasa ng bawat pahina, asawa ko. Laging nandito ang Bibliyang ito sa Library natin.'
                                      : 'May isang nakatiklop na liham na nakaipit sa likod ng Bibliya. Pindutin ang selyong kandila upang buksan.'}
                                  </p>
                                  <span className="fb-letter-date-pill">
                                    {BIBLE_META.dateStamp}
                                  </span>
                                </div>
                              </div>

                              <div className="fb-page-leaf is-right fb-final-letter-page">
                                <AnimatePresence mode="wait">
                                  {!letterUnsealed ? (
                                    <motion.div
                                      key="sealed-envelope"
                                      className="fb-envelope-stage"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      exit={{ opacity: 0, transition: { duration: 0.28 } }}
                                    >
                                      <div className="fb-envelope-card">
                                        <div className="fb-envelope-flap" aria-hidden="true" />
                                        <p className="fb-envelope-to">Para sa aking Precious Chicaaaa</p>
                                        <motion.button
                                          type="button"
                                          className="fb-wax-seal-btn"
                                          onClick={handleUnsealLetter}
                                          whileTap={{ scale: 0.94 }}
                                          aria-label="Buksan ang selyong kandila"
                                        >
                                          <span className="fb-wax-seal-ring">
                                            <span className="fb-wax-monogram">
                                              {FINAL_LETTER.sealMonogram}
                                            </span>
                                          </span>
                                        </motion.button>
                                        <button
                                          type="button"
                                          className="fb-unseal-text-btn"
                                          onClick={handleUnsealLetter}
                                        >
                                          {FINAL_LETTER.sealPrompt}
                                        </button>
                                      </div>
                                    </motion.div>
                                  ) : (
                                    <motion.article
                                      key="unsealed-letter"
                                      className="fb-letter-sheet"
                                      initial={{ opacity: 0, y: 12 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                                    >
                                      <h3 className="fb-letter-heading">{FINAL_LETTER.heading}</h3>
                                      <p className="fb-letter-salutation">
                                        {FINAL_LETTER.salutation}
                                      </p>
                                      <div className="fb-letter-paragraphs">
                                        {FINAL_LETTER.paragraphs.map((para, idx) => (
                                          <p key={idx}>{para}</p>
                                        ))}
                                      </div>
                                      <p className="fb-letter-footer">
                                        {FINAL_LETTER.footerStamp}
                                      </p>
                                    </motion.article>
                                  )}
                                </AnimatePresence>
                              </div>
                            </>
                          ))}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Five Hanging Silk Ribbon Bookmarks (Desktop) */}
                  <div className="fb-silk-ribbons" role="navigation" aria-label="Five silk bookmarks">
                    {BIBLE_BOOKMARKS.map((bm, idx) => {
                      const targetSpread = idx + 1;
                      const isActive = spreadIndex === targetSpread;
                      const isMarked = Boolean(highlightedMap[bm.id]);
                      return (
                        <button
                          key={bm.id}
                          type="button"
                          className={`fb-silk-ribbon${isActive ? ' is-active' : ''}${isMarked ? ' is-marked' : ''}`}
                          style={{
                            '--ribbon-color': bm.ribbonColor,
                            '--ribbon-dark': bm.ribbonDark,
                            '--ribbon-accent': bm.ribbonAccent,
                          }}
                          onClick={() => goToSpread(targetSpread, true)}
                          aria-pressed={isActive}
                          aria-label={`Bookmark ${bm.number}: ${bm.reference} — ${bm.themeTitle}`}
                          title={`${bm.number} · ${bm.reference} — ${bm.themeTitle}`}
                        >
                          <span className="fb-ribbon-num">
                            {bm.number}
                            {isMarked ? ' ✦' : ''}
                          </span>
                          <span className="fb-ribbon-ref">{bm.reference}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clean Floating Turn Controls (Desktop below book / Mobile sleek floating pill) */}
                <div className="fb-mobile-dock-wrap">
                  <div className="fb-turn-controls">
                    <button
                      type="button"
                      className="fb-nav-btn"
                      onClick={handlePrev}
                      disabled={spreadIndex === 0}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                      </svg>
                      <span>Nakaraan</span>
                    </button>

                    <span className="fb-spread-counter" aria-live="polite">
                      {spreadIndex + 1} / {TOTAL_SPREADS}
                    </span>

                    <button
                      type="button"
                      className="fb-nav-btn is-primary"
                      onClick={handleNext}
                      disabled={spreadIndex === TOTAL_SPREADS - 1}
                    >
                      <span>
                        {spreadIndex === 5
                          ? 'Family Page'
                          : spreadIndex === 6
                            ? 'Huling Liham'
                            : 'Susunod'}
                      </span>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        <footer className="fb-colophon">
          <p>{BIBLE_META.colophon}</p>
        </footer>
      </div>
    </MotionConfig>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  MotionConfig,
  motion,
} from 'framer-motion';
import { libraryHref } from './libraryData.js';
import {
  BIBLE_BOOKMARKS,
  BIBLE_META,
  FAMILY_RECORD,
  FINAL_LETTER,
  HANDWRITTEN_DEDICATION,
} from './familyBibleData.js';
import { useBibleSound } from './useBibleSound.js';
import FamilyBibleScene from './FamilyBibleScene.jsx';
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

function SpreadReaderContent({
  spreadIndex,
  activeBookmark,
  highlightedMap,
  letterUnsealed,
  onToggleHighlight,
  onUnsealLetter,
}) {
  if (spreadIndex === 0) {
    return (
      <div className="fb-reader-spread">
        <div className="fb-reader-panel fb-reader-bookplate">
          <span className="fb-bookplate-kicker">{HANDWRITTEN_DEDICATION.bookplateTitle}</span>
          <HeirloomCrest className="fb-bookplate-crest" />
          <p className="fb-bookplate-sub">{HANDWRITTEN_DEDICATION.bookplateSub}</p>
          <h2 className="fb-bookplate-names">{BIBLE_META.coverNames}</h2>
          <p className="fb-bookplate-for">{HANDWRITTEN_DEDICATION.bookplateFor}</p>
          <span className="fb-bookplate-date">{HANDWRITTEN_DEDICATION.bookplateDate}</span>
        </div>

        <div className="fb-reader-panel fb-reader-dedication">
          <div className="fb-running-head">
            <span>DEDICATION</span>
            <span>PAGE I</span>
          </div>
          <h2 className="fb-handwriting-salutation">{HANDWRITTEN_DEDICATION.salutation}</h2>
          <div className="fb-handwriting-body">
            {HANDWRITTEN_DEDICATION.paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <p className="fb-handwriting-sig">{HANDWRITTEN_DEDICATION.signature}</p>
        </div>
      </div>
    );
  }

  if (activeBookmark) {
    const isHighlighted = Boolean(highlightedMap[activeBookmark.id]);
    return (
      <div className="fb-reader-spread">
        <div className="fb-reader-panel">
          <div className="fb-running-head">
            <span>{activeBookmark.bookLabel}</span>
            <span>{activeBookmark.chapterLabel}</span>
          </div>
          <span className="fb-scripture-badge">
            BOOKMARK {activeBookmark.number} · NASB 2020
          </span>
          <h2 className="fb-scripture-ref">{activeBookmark.reference}</h2>
          {activeBookmark.superscription && (
            <p className="fb-scripture-super">{activeBookmark.superscription}</p>
          )}

          <div className={`fb-verse-block${isHighlighted ? ' is-highlighted' : ''}`}>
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
                    {v.highlight && <mark className="fb-gold-highlight">{v.highlight}</mark>}
                  </>
                )}
              </span>
            ))}
          </div>

          <div className="fb-margin-note-card">
            <span className="fb-margin-pin" aria-hidden="true">✦</span>
            <p className="fb-margin-note-text">{activeBookmark.marginNote}</p>
          </div>

          <button
            type="button"
            className={`fb-highlight-toggle${isHighlighted ? ' is-active' : ''}`}
            onClick={() => onToggleHighlight(activeBookmark.id)}
          >
            <span className="fb-highlight-swatch" aria-hidden="true" />
            {isHighlighted ? 'May Gintong Tanda' : 'Lagyan ng Gintong Guhit'}
          </button>
        </div>

        <div className="fb-reader-panel">
          <div className="fb-running-head">
            <span>{activeBookmark.themeTitle.toUpperCase()}</span>
            <span>BOOKMARK {activeBookmark.number} / 05</span>
          </div>
          <div className="fb-theme-header">
            <span
              className="fb-theme-num"
              style={{ '--ribbon-color': activeBookmark.ribbonColor }}
            >
              {activeBookmark.number}
            </span>
            <div>
              <h3 className="fb-theme-title">{activeBookmark.themeTitle}</h3>
              <p className="fb-theme-sub">{activeBookmark.themeSubtitle}</p>
            </div>
          </div>

          <section className="fb-reflection-block">
            <h4 className="fb-section-kicker">{activeBookmark.meaningHeading}</h4>
            <p className="fb-meaning-text">{activeBookmark.meaning}</p>
          </section>

          <section className="fb-reflection-block is-personal">
            <h4 className="fb-section-kicker">{activeBookmark.reflectionHeading}</h4>
            <p className="fb-personal-text">{activeBookmark.reflection}</p>
          </section>
        </div>
      </div>
    );
  }

  if (spreadIndex === 6) {
    return (
      <div className="fb-reader-spread">
        <div className="fb-reader-panel fb-family-left-inner">
          <HeirloomCrest className="fb-family-big-crest" />
          <blockquote className="fb-family-verse">{FAMILY_RECORD.leftCrestVerse}</blockquote>
          <p className="fb-family-verse-ref">{FAMILY_RECORD.leftCrestRef}</p>
          <p className="fb-family-left-note">
            Isang pahinang inilaan para sa araw na itatalaga ng Panginoon.
          </p>
        </div>

        <div className="fb-reader-panel">
          <div className="fb-victorian-record-frame">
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
                      <span className="fb-unwritten-line" aria-label="Intentionally left unwritten">
                        <motion.span
                          className="fb-unwritten-glow"
                          animate={{ opacity: [0.25, 0.78, 0.25] }}
                          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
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
      </div>
    );
  }

  // Spread 7: Wax-Sealed Final Letter
  return (
    <div className="fb-reader-spread is-letter">
      {!letterUnsealed ? (
        <div className="fb-envelope-card">
          <div className="fb-envelope-flap" aria-hidden="true" />
          <p className="fb-envelope-to">Para sa aking Precious Chicaaaa</p>
          <motion.button
            type="button"
            className="fb-wax-seal-btn"
            onClick={onUnsealLetter}
            whileHover={{ scale: 1.07, rotate: -2 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Buksan ang selyong kandila"
          >
            <span className="fb-wax-seal-ring">
              <span className="fb-wax-monogram">{FINAL_LETTER.sealMonogram}</span>
            </span>
          </motion.button>
          <button
            type="button"
            className="fb-unseal-text-btn"
            onClick={onUnsealLetter}
          >
            {FINAL_LETTER.sealPrompt}
          </button>
        </div>
      ) : (
        <article className="fb-letter-sheet">
          <h3 className="fb-letter-heading">{FINAL_LETTER.heading}</h3>
          <p className="fb-letter-salutation">{FINAL_LETTER.salutation}</p>
          <div className="fb-letter-paragraphs">
            {FINAL_LETTER.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <p className="fb-letter-footer">{FINAL_LETTER.footerStamp}</p>
        </article>
      )}
    </div>
  );
}

export default function FamilyBiblePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [turningKey, setTurningKey] = useState(0);
  const [highlightedMap, setHighlightedMap] = useState({});
  const [letterUnsealed, setLetterUnsealed] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [readerLensOpen, setReaderLensOpen] = useState(false);

  const touchStartX = useRef(null);
  const sound = useBibleSound();

  const handleFallback = useCallback(() => {
    setWebglFallback(true);
  }, []);

  const handleOpenBible = useCallback(() => {
    sound.playCoverOpen();
    setDirection(1);
    setSpreadIndex(0);
    setIsOpen(true);
  }, [sound]);

  const handleCloseBible = useCallback(() => {
    sound.playCoverOpen();
    setReaderLensOpen(false);
    setIsOpen(false);
  }, [sound]);

  const goToSpread = useCallback(
    (nextIndex, viaRibbon = false) => {
      const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, nextIndex));
      if (clamped === spreadIndex && isOpen) return;
      if (!isOpen) setIsOpen(true);
      setDirection(clamped >= spreadIndex ? 1 : -1);
      setSpreadIndex(clamped);
      setTurningKey((k) => k + 1);
      if (viaRibbon) {
        sound.playRibbonPull();
      } else {
        sound.playPageTurn();
      }
    },
    [spreadIndex, isOpen, sound]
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

  const handleSelectBookmark = useCallback(
    (bookmarkIdx) => {
      goToSpread(bookmarkIdx + 1, true);
    },
    [goToSpread]
  );

  const toggleHighlight = useCallback(
    (bookmarkId) => {
      sound.playRibbonPull();
      setHighlightedMap((prev) => ({ ...prev, [bookmarkId]: !prev[bookmarkId] }));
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
        if (readerLensOpen) setReaderLensOpen(false);
        else handleCloseBible();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, readerLensOpen, handleNext, handlePrev, goToSpread, handleCloseBible]);

  // Mobile horizontal swipe handlers for flipping 3D pages effortlessly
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
    if (Math.abs(delta) > 48) {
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

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`fb-page is-full3d-layout${isOpen ? ' is-open' : ''}${webglFallback ? ' is-fallback' : ''}`}
        data-open={isOpen ? 'true' : 'false'}
        data-spread={spreadIndex}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="fb-wood-surface" aria-hidden="true" />
        <div className="fb-candle-glow" aria-hidden="true" />

        {/* Minimal Floating Top Navigation Bar */}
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
            {isOpen && !webglFallback && (
              <button
                type="button"
                className={`fb-lens-btn${readerLensOpen ? ' is-active' : ''}`}
                onClick={() => setReaderLensOpen((v) => !v)}
              >
                {readerLensOpen ? '3D View' : 'Basahin nang Malapit'}
              </button>
            )}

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
        </header>

        <main className="fb-main fb-3d-main">
          {/* Compact Editorial Header when Bible is Closed */}
          {!isOpen && (
            <div className="fb-closed-intro">
              <p className="fb-eyebrow">{BIBLE_META.eyebrow}</p>
              <h1 className="fb-page-title">{BIBLE_META.title}</h1>
              <p className="fb-page-subtitle">
                {BIBLE_META.coverNames} · {BIBLE_META.coverEngraving}
              </p>
            </div>
          )}

          {/* UNIFIED PERSISTENT 3D WORLD (Closed Cover → 3D Swing Open → 3D Curved Pages → 3D Ribbons → 3D Wax Seal) */}
          {!webglFallback ? (
            <section className="fb-full3d-stage-wrap" aria-label="3D Family Bible">
              <FamilyBibleScene
                isOpen={isOpen}
                spreadIndex={spreadIndex}
                direction={direction}
                turningKey={turningKey}
                highlightedMap={highlightedMap}
                letterUnsealed={letterUnsealed}
                onOpen={handleOpenBible}
                onNext={handleNext}
                onPrev={handlePrev}
                onSelectBookmark={handleSelectBookmark}
                onUnsealLetter={handleUnsealLetter}
                onFallback={handleFallback}
              />

              {/* Desktop Optional Close-Up Parchment Reading Lens */}
              <AnimatePresence>
                {isOpen && readerLensOpen && (
                  <motion.div
                    className="fb-desktop-lens-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setReaderLensOpen(false)}
                  >
                    <motion.div
                      className="fb-desktop-lens-sheet"
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 18, scale: 0.96 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="fb-lens-close"
                        onClick={() => setReaderLensOpen(false)}
                        aria-label="Balik sa 3D View"
                      >
                        ✕ Balik sa 3D
                      </button>
                      <SpreadReaderContent
                        spreadIndex={spreadIndex}
                        activeBookmark={activeBookmark}
                        highlightedMap={highlightedMap}
                        letterUnsealed={letterUnsealed}
                        onToggleHighlight={toggleHighlight}
                        onUnsealLetter={handleUnsealLetter}
                      />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          ) : (
            /* Accessible Non-WebGL / Test Fallback */
            !isOpen ? (
              <section className="fb-fallback-cover" aria-label="Closed Family Bible">
                <div className="fb-cover-panel fb-fallback-card">
                  <span className="fb-cover-top-label">HOLY BIBLE · NASB 2020</span>
                  <HeirloomCrest className="fb-cover-crest" />
                  <h2 className="fb-gold-foil-names">{BIBLE_META.coverNames}</h2>
                  <p className="fb-gold-foil-motto">{BIBLE_META.coverEngraving}</p>
                </div>
              </section>
            ) : (
              <section className="fb-fallback-reader" aria-label="Open Family Bible">
                <SpreadReaderContent
                  spreadIndex={spreadIndex}
                  activeBookmark={activeBookmark}
                  highlightedMap={highlightedMap}
                  letterUnsealed={letterUnsealed}
                  onToggleHighlight={toggleHighlight}
                  onUnsealLetter={handleUnsealLetter}
                />
              </section>
            )
          )}

          {/* DEDICATED MOBILE COMPANION READING SHEET (always visible on mobile when open so text is crisp & thumb-friendly while 3D Bible animates live above!) */}
          {isOpen && !webglFallback && (
            <section className="fb-mobile-sheet" aria-label="Mobile reading view">
              <div className="fb-mobile-swipe-hint" aria-hidden="true">
                <span>← I-swipe o pindutin ang mga laso sa ibaba →</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`mobile-spread-${spreadIndex}-${letterUnsealed ? 'open' : 'sealed'}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.32 }}
                >
                  <SpreadReaderContent
                    spreadIndex={spreadIndex}
                    activeBookmark={activeBookmark}
                    highlightedMap={highlightedMap}
                    letterUnsealed={letterUnsealed}
                    onToggleHighlight={toggleHighlight}
                    onUnsealLetter={handleUnsealLetter}
                  />
                </motion.div>
              </AnimatePresence>
            </section>
          )}

          {/* BOTTOM FLOATING CONTROLS & THUMB-FRIENDLY MOBILE DOCK */}
          {!isOpen ? (
            <div className="fb-closed-actions">
              <motion.button
                type="button"
                className="fb-open-btn"
                onClick={handleOpenBible}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
              >
                <span>Buksan ang Bibliya</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </motion.button>
              <p className="fb-closed-hint">
                Igalaw upang masilip ang 3D · Pindutin upang buksan · {BIBLE_META.dateStamp}
              </p>
            </div>
          ) : (
            <div className="fb-bottom-dock">
              {/* Chapter & 5 Silk Bookmark Pills */}
              <nav className="fb-chapter-rail" aria-label="Bible sections and five silk bookmarks">
                <button
                  type="button"
                  className={`fb-rail-pill${spreadIndex === 0 ? ' is-active' : ''}`}
                  onClick={() => goToSpread(0)}
                >
                  Dedication
                </button>
                {BIBLE_BOOKMARKS.map((bm, idx) => {
                  const target = idx + 1;
                  const active = spreadIndex === target;
                  return (
                    <button
                      key={bm.id}
                      type="button"
                      className={`fb-rail-pill is-ribbon${active ? ' is-active' : ''}`}
                      style={{ '--ribbon-color': bm.ribbonColor }}
                      onClick={() => goToSpread(target, true)}
                      aria-label={`Bookmark ${bm.number}: ${bm.reference} — ${bm.themeTitle}`}
                      title={`${bm.number} · ${bm.reference} — ${bm.themeTitle}`}
                    >
                      <span className="fb-pill-swatch" aria-hidden="true" />
                      {bm.number}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className={`fb-rail-pill${spreadIndex === 6 ? ' is-active' : ''}`}
                  onClick={() => goToSpread(6)}
                >
                  Family Page
                </button>
                <button
                  type="button"
                  className={`fb-rail-pill${spreadIndex === 7 ? ' is-active' : ''}`}
                  onClick={() => goToSpread(7)}
                >
                  Liham
                </button>
              </nav>

              {/* Contextual Quick Action + Prev / Next Controls */}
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

                {activeBookmark && !webglFallback ? (
                  <button
                    type="button"
                    className={`fb-dock-action-btn${highlightedMap[activeBookmark.id] ? ' is-active' : ''}`}
                    onClick={() => toggleHighlight(activeBookmark.id)}
                  >
                    ✦ {highlightedMap[activeBookmark.id] ? 'May Tanda' : 'Gintong Guhit'}
                  </button>
                ) : spreadIndex === 7 && !letterUnsealed && !webglFallback ? (
                  <button
                    type="button"
                    className="fb-dock-action-btn is-seal"
                    onClick={handleUnsealLetter}
                  >
                    Buksan ang Wax Seal
                  </button>
                ) : (
                  <span className="fb-spread-counter" aria-live="polite">
                    {spreadIndex + 1} / {TOTAL_SPREADS}
                  </span>
                )}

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
          )}
        </main>

        <footer className="fb-colophon">
          <p>{BIBLE_META.colophon}</p>
        </footer>
      </div>
    </MotionConfig>
  );
}

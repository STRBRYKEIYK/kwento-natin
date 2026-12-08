import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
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

// Spreads inside the opened Bible:
// 0 = Handwritten Dedication
// 1..5 = Five Silk Ribbon Bookmarks (01..05)
// 6 = Unfinished Family Record (The Felipe Family)
// 7 = Wax-Sealed Final Letter (Ang Unang Pahina ng Ating Tahanan)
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

const DUST_MOTES = [
  { id: 1, left: '12%', top: '18%', size: 3, duration: 11, delay: 0 },
  { id: 2, left: '28%', top: '72%', size: 2.5, duration: 14, delay: 1.5 },
  { id: 3, left: '46%', top: '14%', size: 3.5, duration: 12.5, delay: 0.8 },
  { id: 4, left: '68%', top: '24%', size: 2, duration: 10.5, delay: 2.2 },
  { id: 5, left: '84%', top: '62%', size: 3, duration: 13.5, delay: 0.4 },
  { id: 6, left: '76%', top: '84%', size: 2.5, duration: 15, delay: 3 },
  { id: 7, left: '19%', top: '48%', size: 2, duration: 11.8, delay: 1.9 },
];

const spreadVariants = {
  enter: (direction) => ({
    opacity: 0,
    rotateY: direction >= 0 ? 18 : -18,
    scale: 0.985,
    transformPerspective: 2200,
  }),
  center: {
    opacity: 1,
    rotateY: 0,
    scale: 1,
    transformPerspective: 2200,
    transition: {
      duration: 0.58,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction) => ({
    opacity: 0,
    rotateY: direction >= 0 ? -18 : 18,
    scale: 0.985,
    transformPerspective: 2200,
    transition: {
      duration: 0.36,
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
      {/* Subtle heirloom cross */}
      <path d="M60 22 V98 M40 46 H80" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M60 28 V92 M45 46 H75" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
      {/* Delicate olive sprigs */}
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

function ClosedBibleCover({ onOpen, opening = false }) {
  const [useFallback, setUseFallback] = useState(false);
  const coverRef = useRef(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 22 });

  const rotateY = useTransform(smoothX, [0, 1], [-12, 12]);
  const rotateX = useTransform(smoothY, [0, 1], [10, -10]);
  const sheenX = useTransform(smoothX, [0, 1], [15, 85]);
  const sheenY = useTransform(smoothY, [0, 1], [15, 85]);
  const sheenBackground = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(246, 219, 154, 0.28) 0%, rgba(212, 169, 90, 0.1) 28%, rgba(0, 0, 0, 0) 64%)`;

  const handleFallback = useCallback(() => {
    setUseFallback(true);
  }, []);

  const handlePointerMove = (e) => {
    const rect = coverRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, x)));
    mouseY.set(Math.max(0, Math.min(1, y)));
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.section
      className="fb-closed-stage"
      aria-label="Closed Family Bible resting on wooden table"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 1.04,
        transition: { duration: 0.45, ease: [0.32, 0, 0.2, 1] },
      }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="fb-closed-intro">
        <p className="fb-eyebrow">{BIBLE_META.eyebrow}</p>
        <h1 className="fb-page-title">{BIBLE_META.title}</h1>
        <p className="fb-page-subtitle">
          Isang sagradong aklat para sa tahanang ipinapanalangin nating buuin nang magkasama.
        </p>
      </div>

      {!useFallback ? (
        <div className="fb-3d-pedestal">
          <FamilyBibleScene
            opening={opening}
            onOpen={onOpen}
            onFallback={handleFallback}
          />
          <div className="fb-engraving-plaque" aria-hidden="true">
            <span className="fb-plaque-names">{BIBLE_META.coverNames}</span>
            <span className="fb-plaque-sep">·</span>
            <span className="fb-plaque-motto">{BIBLE_META.coverEngraving}</span>
          </div>
        </div>
      ) : (
        <div className="fb-book-pedestal">
          <motion.div
            ref={coverRef}
            className="fb-closed-book"
            style={{ rotateX, rotateY, transformPerspective: 1600 }}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            whileHover={{ y: -6, transition: { duration: 0.35, ease: 'easeOut' } }}
            whileTap={{ scale: 0.99 }}
            onClick={onOpen}
            role="button"
            tabIndex={0}
            aria-label="Buksan ang Family Bible nina Chico at Chica"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpen();
              }
            }}
          >
            {/* Dynamic grounded table shadow */}
            <div className="fb-book-table-shadow" aria-hidden="true" />

            {/* Gold-gilt page block peeking on the right edge */}
            <div className="fb-gilt-fore-edge" aria-hidden="true" />
            <div className="fb-gilt-bottom-edge" aria-hidden="true" />

            {/* Five peeking silk ribbon tails below the closed Bible */}
            <div className="fb-closed-ribbons" aria-hidden="true">
              {BIBLE_BOOKMARKS.map((bm, idx) => (
                <motion.span
                  key={bm.id}
                  className="fb-closed-ribbon-tail"
                  style={{
                    '--ribbon-color': bm.ribbonColor,
                    '--ribbon-dark': bm.ribbonDark,
                    height: `${34 + (idx % 3) * 8}px`,
                  }}
                  animate={{ rotate: [0, idx % 2 === 0 ? 1.4 : -1.4, 0] }}
                  transition={{
                    duration: 4.2 + idx * 0.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>

            {/* Leather Front Cover */}
            <div className="fb-leather-cover">
              {/* Specular gold lamp sheen following pointer */}
              <motion.div
                className="fb-leather-sheen"
                style={{ background: sheenBackground }}
                aria-hidden="true"
              />

              {/* Raised leather spine with 5 hubs */}
              <div className="fb-leather-spine" aria-hidden="true">
                <span className="fb-spine-hub" />
                <span className="fb-spine-hub" />
                <span className="fb-spine-hub" />
                <span className="fb-spine-hub" />
                <span className="fb-spine-hub" />
              </div>

              {/* Brass corner clasps */}
              <CornerFiligree position="tl" />
              <CornerFiligree position="tr" />
              <CornerFiligree position="bl" />
              <CornerFiligree position="br" />

              {/* Blind-debossed inner Victorian frame + Gold-foil engraving */}
              <div className="fb-cover-panel">
                <span className="fb-cover-top-label">HOLY BIBLE · NASB 2020</span>

                <HeirloomCrest className="fb-cover-crest" />

                <div className="fb-cover-engraving">
                  <h2 className="fb-gold-foil-names">{BIBLE_META.coverNames}</h2>
                  <div className="fb-gold-rule" aria-hidden="true" />
                  <p className="fb-gold-foil-motto">{BIBLE_META.coverEngraving}</p>
                </div>

                <span className="fb-cover-bottom-stamp">THE FELIPE FAMILY · EST. IN PRAYER</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <div className="fb-closed-actions">
        <motion.button
          type="button"
          className="fb-open-btn"
          onClick={onOpen}
          disabled={opening}
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          <span>{opening ? 'Binubuksan…' : 'Buksan ang Bibliya'}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </motion.button>
        <p className="fb-closed-hint">
          Pindutin ang pabalat upang buksan · {BIBLE_META.dateStamp}
        </p>
      </div>
    </motion.section>
  );
}

export default function FamilyBiblePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isOpening3D, setIsOpening3D] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [turningKey, setTurningKey] = useState(0);
  const [highlightedMap, setHighlightedMap] = useState({});
  const [letterUnsealed, setLetterUnsealed] = useState(false);
  const openTimerRef = useRef(null);

  const sound = useBibleSound();

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const handleOpenBible = useCallback(() => {
    if (isOpening3D || isOpen) return;
    sound.playCoverOpen();
    setDirection(1);
    setSpreadIndex(0);

    // If WebGL canvas is active, play the physical 3D leather cover swing before transitioning
    const hasWebGL = typeof document !== 'undefined' && Boolean(document.querySelector('.fb-webgl-canvas'));
    if (hasWebGL) {
      setIsOpening3D(true);
      openTimerRef.current = window.setTimeout(() => {
        setIsOpening3D(false);
        setIsOpen(true);
      }, 680);
    } else {
      setIsOpen(true);
    }
  }, [isOpening3D, isOpen, sound]);

  const handleCloseBible = useCallback(() => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    sound.playCoverOpen();
    setIsOpening3D(false);
    setIsOpen(false);
  }, [sound]);

  const goToSpread = useCallback(
    (nextIndex, viaRibbon = false) => {
      const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, nextIndex));
      if (clamped === spreadIndex) return;
      setDirection(clamped > spreadIndex ? 1 : -1);
      setSpreadIndex(clamped);
      setTurningKey((k) => k + 1);
      if (viaRibbon) {
        sound.playRibbonPull();
      } else {
        sound.playPageTurn();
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

  const activeBookmark = useMemo(() => {
    if (spreadIndex >= 1 && spreadIndex <= BIBLE_BOOKMARKS.length) {
      return BIBLE_BOOKMARKS[spreadIndex - 1];
    }
    return null;
  }, [spreadIndex]);

  // Dynamic page stack thickness reflecting physical book progress
  const leftStackLayers = Math.max(2, Math.round(((spreadIndex + 1) / TOTAL_SPREADS) * 14));
  const rightStackLayers = Math.max(2, Math.round(((TOTAL_SPREADS - spreadIndex) / TOTAL_SPREADS) * 14));

  return (
    <MotionConfig reducedMotion="user">
      <div className="fb-page" data-open={isOpen ? 'true' : 'false'} data-spread={spreadIndex}>
        {/* Ambient wooden table glow + floating golden dust motes */}
        <div className="fb-wood-surface" aria-hidden="true" />
        <div className="fb-candle-glow" aria-hidden="true" />
        <div className="fb-dust-layer" aria-hidden="true">
          {DUST_MOTES.map((mote) => (
            <motion.span
              key={mote.id}
              className="fb-dust-mote"
              style={{ left: mote.left, top: mote.top, width: mote.size, height: mote.size }}
              animate={{
                y: [0, -28, -8, -36, 0],
                x: [0, 10, -8, 6, 0],
                opacity: [0.15, 0.55, 0.28, 0.48, 0.15],
              }}
              transition={{
                duration: mote.duration,
                delay: mote.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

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
        </header>

        <main className="fb-main">
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <ClosedBibleCover key="closed-bible" opening={isOpening3D} onOpen={handleOpenBible} />
            ) : (
              <motion.section
                key="open-bible"
                className="fb-open-stage"
                aria-label="Open Family Bible"
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 14 }}
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Chapter Jump Rail (accessible overview & mobile quick-jump) */}
                <nav className="fb-chapter-rail" aria-label="Bible sections">
                  {SPREAD_LABELS.map((label, idx) => {
                    const isCurrent = idx === spreadIndex;
                    const shortLabel =
                      idx === 0
                        ? 'Dedication'
                        : idx <= 5
                          ? `0${idx}`
                          : idx === 6
                            ? 'Family Page'
                            : 'Liham';
                    return (
                      <button
                        key={label}
                        type="button"
                        className={`fb-rail-pill${isCurrent ? ' is-active' : ''}`}
                        onClick={() => goToSpread(idx, idx >= 1 && idx <= 5)}
                        aria-current={isCurrent ? 'page' : undefined}
                        title={label}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </nav>

                {/* Physical Open Heirloom Book */}
                <div className="fb-book-shell">
                  {/* Outer dark leather rim */}
                  <div className="fb-open-leather-board">
                    {/* Left gilt page stack thickness */}
                    <div
                      className="fb-page-stack is-left"
                      style={{ '--stack-px': `${leftStackLayers}px` }}
                      aria-hidden="true"
                    />
                    {/* Right gilt page stack thickness */}
                    <div
                      className="fb-page-stack is-right"
                      style={{ '--stack-px': `${rightStackLayers}px` }}
                      aria-hidden="true"
                    />
                    {/* 3D Bottom gilt page-block thickness */}
                    <div className="fb-page-bottom-block" aria-hidden="true">
                      <span className="fb-bottom-block-half is-left" />
                      <span className="fb-bottom-block-spine" />
                      <span className="fb-bottom-block-half is-right" />
                    </div>

                    {/* Inner Parchment Spread */}
                    <div className="fb-spread-viewport">
                      {/* Center physical spine gutter */}
                      <div className="fb-spine-gutter" aria-hidden="true" />

                      {/* Sweeping 3D turning leaf light/shadow effect on page change */}
                      <AnimatePresence>
                        {turningKey > 0 && (
                          <motion.div
                            key={`leaf-${turningKey}`}
                            className={`fb-turning-leaf ${direction >= 0 ? 'is-forward' : 'is-backward'}`}
                            initial={{
                              rotateY: direction >= 0 ? 0 : -180,
                              opacity: 0.88,
                            }}
                            animate={{
                              rotateY: direction >= 0 ? -180 : 0,
                              opacity: 0,
                            }}
                            transition={{ duration: 0.56, ease: [0.36, 0, 0.2, 1] }}
                            aria-hidden="true"
                          />
                        )}
                      </AnimatePresence>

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
                                  <motion.h2
                                    className="fb-handwriting-salutation"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.12, duration: 0.55 }}
                                  >
                                    {HANDWRITTEN_DEDICATION.salutation}
                                  </motion.h2>

                                  <div className="fb-handwriting-body">
                                    {HANDWRITTEN_DEDICATION.paragraphs.map((para, i) => (
                                      <motion.p
                                        key={i}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.22 + i * 0.14, duration: 0.55 }}
                                      >
                                        {para}
                                      </motion.p>
                                    ))}
                                  </div>

                                  <motion.p
                                    className="fb-handwriting-sig"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.82, duration: 0.5 }}
                                  >
                                    {HANDWRITTEN_DEDICATION.signature}
                                  </motion.p>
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
                                {/* Top silk ribbon anchor peeking over the top of the page */}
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

                                  <button
                                    type="button"
                                    className={`fb-highlight-toggle${
                                      highlightedMap[activeBookmark.id] ? ' is-active' : ''
                                    }`}
                                    onClick={() => toggleHighlight(activeBookmark.id)}
                                  >
                                    <span className="fb-highlight-swatch" aria-hidden="true" />
                                    {highlightedMap[activeBookmark.id]
                                      ? 'May Gintong Tanda'
                                      : 'Lagyan ng Gintong Guhit'}
                                  </button>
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

                          {/* SPREAD 6: THE HIDDEN UNFINISHED FAMILY RECORD */}
                          {spreadIndex === 6 && (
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
                                                animate={{ opacity: [0.25, 0.75, 0.25] }}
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
                          )}

                          {/* SPREAD 7: THE WAX-SEALED FINAL LETTER */}
                          {spreadIndex === 7 && (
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
                                      initial={{ opacity: 0, scale: 0.96 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{
                                        opacity: 0,
                                        scale: 1.04,
                                        y: -12,
                                        transition: { duration: 0.42 },
                                      }}
                                    >
                                      <div className="fb-envelope-card">
                                        <div className="fb-envelope-flap" aria-hidden="true" />
                                        <p className="fb-envelope-to">Para sa aking Precious Chicaaaa</p>
                                        <motion.button
                                          type="button"
                                          className="fb-wax-seal-btn"
                                          onClick={handleUnsealLetter}
                                          whileHover={{ scale: 1.07, rotate: -2 }}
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
                                      initial={{ opacity: 0, y: 18 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                                    >
                                      <h3 className="fb-letter-heading">{FINAL_LETTER.heading}</h3>
                                      <p className="fb-letter-salutation">
                                        {FINAL_LETTER.salutation}
                                      </p>
                                      <div className="fb-letter-paragraphs">
                                        {FINAL_LETTER.paragraphs.map((para, idx) => (
                                          <motion.p
                                            key={idx}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                              delay: 0.08 + idx * 0.05,
                                              duration: 0.45,
                                            }}
                                          >
                                            {para}
                                          </motion.p>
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
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Five Interactive Hanging Silk Ribbon Bookmarks */}
                  <div className="fb-silk-ribbons" role="navigation" aria-label="Five silk bookmarks">
                    {BIBLE_BOOKMARKS.map((bm, idx) => {
                      const targetSpread = idx + 1;
                      const isActive = spreadIndex === targetSpread;
                      return (
                        <motion.button
                          key={bm.id}
                          type="button"
                          className={`fb-silk-ribbon${isActive ? ' is-active' : ''}`}
                          style={{
                            '--ribbon-color': bm.ribbonColor,
                            '--ribbon-dark': bm.ribbonDark,
                            '--ribbon-accent': bm.ribbonAccent,
                          }}
                          animate={{ y: isActive ? 12 : 0 }}
                          whileHover={{ y: isActive ? 15 : 8 }}
                          whileTap={{ y: 18 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                          onClick={() => goToSpread(targetSpread, true)}
                          aria-pressed={isActive}
                          aria-label={`Bookmark ${bm.number}: ${bm.reference} — ${bm.themeTitle}`}
                          title={`${bm.number} · ${bm.reference} — ${bm.themeTitle}`}
                        >
                          <span className="fb-ribbon-num">{bm.number}</span>
                          <span className="fb-ribbon-ref">{bm.reference}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Page Turn Controls */}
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
                        ? 'Hidden Final Page'
                        : spreadIndex === 6
                          ? 'Huling Liham'
                          : 'Susunod'}
                    </span>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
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

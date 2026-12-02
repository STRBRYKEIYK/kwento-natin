import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  PHOTOBOOTH_BATCHES,
  PHOTOBOOTH_LETTER,
  PHOTOBOOTH_MEMORY,
} from './photoboothData.js';
import { PHOTOBOOTH_STORY } from './photoboothStory.js';
import '../library/styles.css';
import './PhotoboothPage.css';

const PAGE_TITLE = '11:11 PM · OUR LOVE BEYOND THE FRAMES';

const BATCH_THEMES = {
  before: {
    code: 'STRIP 01',
    shortLabel: 'BEFORE GREENWICH',
    stripFinish: 'MATTE BLACK PRINTED STRIP',
    backdropLabel: 'LILAC-GRAY CURTAIN',
    swatchStrip: '#151418',
    swatchBackdrop: '#b9b2c4',
    reelTitle: 'VIDEO 01 · BAGO KUMAIN SA GREENWICH',
    reelNote: 'UNANG SALANG SA PHOTOBOOTH BAGO KUMAIN SA GREENWICH.',
  },
  after: {
    code: 'STRIP 02',
    shortLabel: 'AFTER GREENWICH',
    stripFinish: 'DEEP BURGUNDY PRINTED STRIP',
    backdropLabel: 'SKY-BLUE CURTAIN',
    swatchStrip: '#6e1928',
    swatchBackdrop: '#88a8d8',
    reelTitle: 'VIDEO 02 · PAGKATAPOS KUMAIN SA GREENWICH',
    reelNote: 'PANGALAWANG SALANG SA PHOTOBOOTH PAGKATAPOS KUMAIN SA GREENWICH.',
  },
};

const FUTURE_MILESTONES = [
  'MAGKASINTAHAN',
  'BAGONG KASAL',
  'MOMMY AT DADDY',
  'HANGGANG PAGTANDA',
];

function getBatchTheme(batch, index = 0) {
  if (batch?.id && BATCH_THEMES[batch.id]) return BATCH_THEMES[batch.id];
  return index === 0 ? BATCH_THEMES.before : BATCH_THEMES.after;
}

function getCaptionFromAlt(alt = '', fallback = '') {
  const clean = String(alt).trim();
  if (!clean) return fallback;
  const [pose] = clean.split(/\s+—\s+/);
  return pose || clean;
}

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hasAttribute('hidden') && el.getAttribute('aria-hidden') !== 'true');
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

function CameraIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8.6L10 4.2H14L15.4 6H17.5A2.5 2.5 0 0 1 20 8.5V17A2.5 2.5 0 0 1 17.5 19.5H6.5A2.5 2.5 0 0 1 4 17V8.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12.75" r="3.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="9.2" r="0.8" fill="currentColor" />
    </svg>
  );
}

function StripIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="8.5" y="4.8" width="7" height="3" stroke="currentColor" strokeWidth="1.1" />
      <rect x="8.5" y="9.2" width="7" height="3" stroke="currentColor" strokeWidth="1.1" />
      <rect x="8.5" y="13.6" width="7" height="3" stroke="currentColor" strokeWidth="1.1" />
      <line x1="9" y1="18.8" x2="15" y2="18.8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function HeartIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20S3 14.8 3 8.6C3 3.5 9 2.4 12 6.6C15 2.4 21 3.5 21 8.6C21 14.8 12 20 12 20Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExpandIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.5 4.5H19.5V9.5M9.5 19.5H4.5V14.5M19.5 4.5L13.8 10.2M4.5 19.5L10.2 13.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 6L18 18M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon({ direction = 'right' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === 'left' ? 'M15 6L9 12L15 18' : 'M9 6L15 12L9 18'}
        stroke="currentColor"
        strokeWidth="1.8"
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
        d="M4.5 12A7.5 7.5 0 1 0 6.8 6.6L4.5 8.8M4.5 4.5V8.8H8.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PhotoboothPage() {
  const prefersReducedMotion = useReducedMotion();
  const batches = Array.isArray(PHOTOBOOTH_BATCHES) ? PHOTOBOOTH_BATCHES : [];
  const storyChapters = Array.isArray(PHOTOBOOTH_STORY) ? PHOTOBOOTH_STORY : [];
  const letterParagraphs = Array.isArray(PHOTOBOOTH_LETTER) ? PHOTOBOOTH_LETTER : [];
  const memory = PHOTOBOOTH_MEMORY || {
    date: 'OCTOBER 29, 2026',
    time: '10:10 PM',
    quote: '',
  };

  const [activeBatchId, setActiveBatchId] = useState(batches[0]?.id || 'before');
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [printPhase, setPrintPhase] = useState('ready'); // 'ready' | 'countdown' | 'printing' | 'printed'
  const [countdownStep, setCountdownStep] = useState(null);
  const [flashActive, setFlashActive] = useState(false);
  const [printCycle, setPrintCycle] = useState(1);
  const [printCount, setPrintCount] = useState(1);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const timersRef = useRef([]);
  const boothRef = useRef(null);
  const storyRef = useRef(null);
  const storyHeadingRef = useRef(null);
  const letterRef = useRef(null);
  const letterHeadingRef = useRef(null);
  const galleryRef = useRef(null);
  const videosRef = useRef(null);
  const videoElementsRef = useRef({});
  const shellRef = useRef(null);
  const lightboxPanelRef = useRef(null);
  const lightboxTriggerRef = useRef(null);
  const lightboxCloseRef = useRef(null);

  const allPhotos = useMemo(() => {
    const items = [];
    let counter = 1;
    batches.forEach((batch, batchIndex) => {
      const theme = getBatchTheme(batch, batchIndex);
      const singles = Array.isArray(batch.photos) ? batch.photos : [];
      singles.forEach((photo, photoIdx) => {
        const altText =
          photo.alt || `CHICO AT CHICA — ${batch.label} (FRAME ${String(photoIdx + 1).padStart(2, '0')})`;
        items.push({
          ...photo,
          id: `${batch.id}-frame-${photoIdx + 1}`,
          frameNumber: counter,
          batchFrameLabel: `FRAME ${String(photoIdx + 1).padStart(2, '0')}`,
          batchId: batch.id,
          batchLabel: batch.label,
          shortBatch: theme.shortLabel,
          isStrip: false,
          caption: getCaptionFromAlt(altText, `FRAME ${String(photoIdx + 1).padStart(2, '0')}`),
          resolvedAlt: altText,
        });
        counter += 1;
      });
      if (batch.strip) {
        const stripAlt = batch.strip.alt || `${theme.stripFinish} — ${batch.label}`;
        items.push({
          ...batch.strip,
          id: `${batch.id}-strip`,
          frameNumber: counter,
          batchFrameLabel: '4-ROW STRIP',
          batchId: batch.id,
          batchLabel: batch.label,
          shortBatch: theme.shortLabel,
          isStrip: true,
          caption: getCaptionFromAlt(stripAlt, theme.stripFinish),
          resolvedAlt: stripAlt,
        });
        counter += 1;
      }
    });
    return items;
  }, [batches]);

  const activeBatchIndex = Math.max(
    0,
    batches.findIndex((b) => b.id === activeBatchId)
  );
  const activeBatch = batches[activeBatchIndex] || batches[0];
  const activeTheme = getBatchTheme(activeBatch, activeBatchIndex);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
      clearTimers();
    };
  }, [clearTimers]);

  const triggerPrintSequence = useCallback(
    (targetBatchId) => {
      clearTimers();
      if (targetBatchId) {
        setActiveBatchId(targetBatchId);
      }

      const reduced =
        prefersReducedMotion ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (reduced) {
        setCountdownStep(null);
        setFlashActive(false);
        setPrintCycle((c) => c + 1);
        setPrintCount((c) => c + 1);
        setPrintPhase('printed');
        return;
      }

      setPrintPhase('countdown');
      setCountdownStep(3);
      setFlashActive(false);

      const t1 = window.setTimeout(() => setCountdownStep(2), 340);
      const t2 = window.setTimeout(() => setCountdownStep(1), 680);
      const t3 = window.setTimeout(() => {
        setCountdownStep('SMILE');
        setFlashActive(true);
      }, 1020);
      const t4 = window.setTimeout(() => {
        setFlashActive(false);
        setCountdownStep(null);
        setPrintPhase('printing');
        setPrintCycle((c) => c + 1);
      }, 1260);
      const t5 = window.setTimeout(() => {
        setPrintPhase('printed');
        setPrintCount((c) => c + 1);
      }, 2480);

      timersRef.current = [t1, t2, t3, t4, t5];
    },
    [clearTimers, prefersReducedMotion]
  );

  const handleSelectBatch = useCallback(
    (batchId, shouldPrint = false, scrollToBooth = false) => {
      if (scrollToBooth && boothRef.current) {
        const reduced =
          prefersReducedMotion ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        boothRef.current.scrollIntoView?.({
          block: 'start',
          behavior: reduced ? 'instant' : 'smooth',
        });
      }

      if (shouldPrint) {
        triggerPrintSequence(batchId);
        return;
      }
      clearTimers();
      setCountdownStep(null);
      setFlashActive(false);
      setActiveBatchId(batchId);
      setPrintPhase('printing');
      setPrintCycle((c) => c + 1);
      const reduced =
        prefersReducedMotion ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setPrintPhase('printed');
        return;
      }
      const t = window.setTimeout(() => {
        setPrintPhase('printed');
      }, 1150);
      timersRef.current = [t];
    },
    [clearTimers, prefersReducedMotion, triggerPrintSequence]
  );

  const openLightboxById = useCallback(
    (photoId, triggerElement) => {
      const idx = allPhotos.findIndex((item) => item.id === photoId);
      if (idx === -1) return;
      lightboxTriggerRef.current = triggerElement || document.activeElement;
      setLightboxIndex(idx);
    },
    [allPhotos]
  );

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    const trigger = lightboxTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  const stepLightbox = useCallback(
    (delta) => {
      setLightboxIndex((prev) => {
        if (prev === null || allPhotos.length === 0) return prev;
        return (prev + delta + allPhotos.length) % allPhotos.length;
      });
    },
    [allPhotos.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    lightboxCloseRef.current?.focus({ preventScroll: true });

    const shellNode = shellRef.current;
    if (shellNode) {
      shellNode.setAttribute('aria-hidden', 'true');
      shellNode.setAttribute('inert', '');
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'Tab') {
        const focusables = getFocusableElements(lightboxPanelRef.current);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !lightboxPanelRef.current?.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !lightboxPanelRef.current?.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    function onFocusIn(event) {
      if (
        lightboxPanelRef.current &&
        !lightboxPanelRef.current.contains(event.target)
      ) {
        lightboxCloseRef.current?.focus({ preventScroll: true });
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      if (shellNode) {
        shellNode.removeAttribute('aria-hidden');
        shellNode.removeAttribute('inert');
      }
    };
  }, [lightboxIndex, closeLightbox, stepLightbox]);

  function scrollToSection(ref, focusRef) {
    const reduced =
      prefersReducedMotion ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView?.({
      block: 'start',
      behavior: reduced ? 'instant' : 'smooth',
    });
    if (focusRef?.current) {
      focusRef.current.focus({ preventScroll: true });
    }
  }

  function replayVideo(batchId) {
    const videoEl = videoElementsRef.current[batchId];
    if (!videoEl) return;
    try {
      videoEl.currentTime = 0;
      const playPromise = videoEl.play?.();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } catch {
      // Ignore playback errors in non-media test environments
    }
  }

  const visibleBatches =
    galleryFilter === 'all'
      ? batches
      : batches.filter((batch) => batch.id === galleryFilter);

  const activeLightboxPhoto =
    lightboxIndex !== null ? allPhotos[lightboxIndex] : null;

  const statusMessage = useMemo(() => {
    if (printPhase === 'countdown') {
      return countdownStep === 'SMILE'
        ? `CLICK! CAPTURING ${activeTheme.code} — ${activeBatch?.label || ''}`
        : `POSE READY: ${countdownStep} — ${activeBatch?.label || ''}`;
    }
    if (printPhase === 'printing') {
      return `PRINTING 4-ROW STRIP — ${activeBatch?.label || ''}`;
    }
    if (printPhase === 'printed') {
      return `FRESHLY PRINTED · ${activeBatch?.label || ''}`;
    }
    return `READY · ${activeTheme.code} · ${activeBatch?.label || ''}`;
  }, [printPhase, countdownStep, activeTheme, activeBatch]);

  const greetingLine = letterParagraphs[0] || '';
  const bodyLines = letterParagraphs.slice(1, -1);
  const closingLine =
    letterParagraphs.length > 1 ? letterParagraphs[letterParagraphs.length - 1] : '';

  const totalPhotosCount = allPhotos.length;
  const totalVideosCount = batches.filter((b) => b.video?.src).length;

  return (
    <div
      className={`photobooth-page is-batch-${activeBatch?.id || 'before'}`}
      lang="tl"
    >
      <div className="pb-ambient" aria-hidden="true" />
      <div className="pb-curtain-left" aria-hidden="true" />
      <div className="pb-curtain-right" aria-hidden="true" />

      <div ref={shellRef} className="pb-shell">
        <header className="pb-nav">
          <Link to={libraryHref('/photobooth')} className="pb-back-link">
            <span className="pb-back-arrow" aria-hidden="true">
              <BackArrowIcon />
            </span>
            <span className="pb-back-text">
              <strong>BALIK SA ALAALA</strong>
              <span>LIBRARY NI CHICO</span>
            </span>
          </Link>

          <span className="pb-nav-center">OUR LOVE BEYOND THE FRAMES</span>

          <span className="pb-nav-time" aria-label="11:11 PM SPECIAL">
            11:11 PM <StripIcon className="pb-nav-icon" />
          </span>
        </header>

        <main>
          {/* COMPACT HERO */}
          <section className="pb-hero" aria-labelledby="pb-hero-title">
            <div className="pb-marquee-strip" aria-hidden="true">
              <span className="pb-bulb" />
              <span className="pb-bulb pb-bulb-extra" />
              <span className="pb-marquee-tag">DECEMBER 1, 2026 · 11:11 PM</span>
              <span className="pb-bulb pb-bulb-extra" />
              <span className="pb-bulb" />
            </div>

            <p className="pb-eyebrow">
              MEMORY FROM {memory.date} · FOUR FRAMES, A LIFETIME BEYOND THEM
            </p>
            <h1 id="pb-hero-title" className="pb-title">
              OUR LOVE <em>BEYOND THE FRAMES</em>
            </h1>
            <p className="pb-lede">
              DALAWANG SALANG SA PHOTOBOOTH — BAGO AT PAGKATAPOS KUMAIN SA GREENWICH.
              LAHAT NG {totalPhotosCount} LITRATO AT {totalVideosCount} VIDEO NATIN NOONG{' '}
              {memory.date}, NASA IISANG BOOTH NA PUWEDE MONG I-PRINT AT BALIKAN KAHIT
              KAILAN, CHICAAA KO.
            </p>

            <div className="pb-hero-primary-wrap">
              <button
                type="button"
                className="pb-btn pb-btn-primary"
                onClick={() => handleSelectBatch(activeBatch?.id, true, true)}
              >
                <CameraIcon />
                {printPhase === 'countdown' || printPhase === 'printing'
                  ? 'PRINTING STRIP…'
                  : 'PRINT ORIGINAL STRIP'}
              </button>
            </div>
          </section>

          {/* THUMB-FRIENDLY STICKY SECTION JUMP BAR */}
          <nav className="pb-jump-nav" aria-label="PAGE SECTIONS">
            {storyChapters.length > 0 && (
              <button
                type="button"
                className="pb-jump-btn"
                onClick={() => scrollToSection(storyRef, storyHeadingRef)}
              >
                STORY
              </button>
            )}
            <button
              type="button"
              className="pb-jump-btn"
              aria-label={`PHOTOS (${totalPhotosCount})`}
              onClick={() => scrollToSection(galleryRef)}
            >
              PHOTOS
            </button>
            <button
              type="button"
              className="pb-jump-btn"
              aria-label={`VIDEOS (${totalVideosCount})`}
              onClick={() => scrollToSection(videosRef)}
            >
              VIDEOS
            </button>
            <button
              type="button"
              className="pb-jump-btn"
              onClick={() => scrollToSection(letterRef, letterHeadingRef)}
            >
              LETTER
            </button>
          </nav>

          {/* VINTAGE PHOTOBOOTH MACHINE & ANIMATED STRIP PRINTER */}
          <section
            ref={boothRef}
            className="pb-booth-section"
            aria-labelledby="pb-booth-heading"
          >
            <div className="pb-booth-cabinet">
              <div className="pb-booth-top-sign">
                <div className="pb-booth-sign-plate">
                  <span className="pb-sign-small">FOUR FRAMES, A LIFETIME BEYOND THEM</span>
                  <h2 id="pb-booth-heading" className="pb-sign-title">
                    CHICO &amp; CHICA BOOTH · {memory.date}
                  </h2>
                </div>

                <div className="pb-booth-tally" aria-label="PHOTOBOOTH MEMORIES">
                  <span>{totalPhotosCount} PHOTOS</span>
                  <span>{totalVideosCount} VIDEOS</span>
                  <span>2 PRINTED STRIPS</span>
                </div>
              </div>

              <div className="pb-booth-grid">
                {/* SESSION SWITCHER — FIRST ON PHONE, LEFT CONSOLE ON DESKTOP */}
                <div className="pb-batch-controls">
                  <p className="pb-control-label">
                    CHOOSE SESSION · BEFORE / AFTER GREENWICH
                  </p>
                  <div
                    className="pb-batch-tabs"
                    role="group"
                    aria-label="PHOTOBOOTH SESSION BATCHES"
                  >
                    {batches.map((batch, idx) => {
                      const theme = getBatchTheme(batch, idx);
                      const isSelected = batch.id === activeBatch?.id;
                      return (
                        <button
                          key={batch.id}
                          type="button"
                          className={`pb-batch-btn${isSelected ? ' is-active' : ''}`}
                          aria-pressed={isSelected}
                          onClick={() => handleSelectBatch(batch.id, false)}
                        >
                          <span className="pb-batch-swatches" aria-hidden="true">
                            <span
                              className="pb-swatch-dot"
                              style={{ backgroundColor: theme.swatchBackdrop }}
                            />
                            <span
                              className="pb-swatch-dot"
                              style={{ backgroundColor: theme.swatchStrip }}
                            />
                          </span>
                          <span className="pb-batch-meta">
                            <small>{theme.code}</small>
                            <strong>{batch.label}</strong>
                            <span className="pb-batch-sub">
                              {theme.stripFinish} · {(batch.photos?.length || 0) + 1} PHOTOS
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* PHYSICAL DISPENSER SLOT — PRIORITIZED RIGHT BELOW SESSION SWITCHER ON PHONE */}
                <div className="pb-dispenser-column">
                  <div className="pb-dispenser-bezel">
                    <div className="pb-dispenser-label">
                      <span>{activeTheme.code} · PRINTED STRIP</span>
                      <span>{activeTheme.backdropLabel}</span>
                    </div>

                    <div className="pb-slot-mouth" aria-hidden="true">
                      <div className="pb-slot-lip" />
                      <div className="pb-slot-shadow" />
                    </div>

                    <div className="pb-chute-stage">
                      <AnimatePresence mode="wait">
                        {activeBatch?.strip && (
                          <motion.div
                            key={`${activeBatch.id}-${printCycle}`}
                            className="pb-printed-strip-motion"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 1, y: 0 }
                                : { opacity: 0.35, y: '-72%' }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: 24 }
                            }
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                    duration: 1.15,
                                    ease: [0.22, 1, 0.36, 1],
                                  }
                            }
                          >
                            <button
                              type="button"
                              className="pb-strip-paper-btn"
                              aria-label={`INSPECT FULL COMPLETE STRIP — ${activeBatch.label}`}
                              onClick={(event) =>
                                openLightboxById(
                                  `${activeBatch.id}-strip`,
                                  event.currentTarget
                                )
                              }
                            >
                              <img
                                className="pb-strip-img"
                                src={activeBatch.strip.src}
                                alt={activeBatch.strip.alt}
                                width={activeBatch.strip.width || 1707}
                                height={activeBatch.strip.height || 2560}
                              />
                              <span className="pb-strip-gloss" aria-hidden="true" />
                              <span className="pb-strip-hint">
                                <ExpandIcon /> TAP TO SEE THE WHOLE PHOTO
                              </span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="pb-dispenser-foot">
                      <span>{activeBatch?.label}</span>
                      <span>{activeTheme.stripFinish}</span>
                    </div>
                  </div>
                </div>

                {/* SHUTTER / REPRINT ACTION */}
                <div className="pb-shutter-bar">
                  <button
                    type="button"
                    className="pb-shutter-btn"
                    aria-label={
                      printCount > 1
                        ? `REPRINT THIS STRIP — ${activeBatch?.label || ''}`
                        : `START & PRINT STRIP — ${activeBatch?.label || ''}`
                    }
                    onClick={() => triggerPrintSequence(activeBatch?.id)}
                  >
                    <span className="pb-shutter-cap" aria-hidden="true">
                      <CameraIcon />
                    </span>
                    <span className="pb-shutter-mobile-label" aria-hidden="true">
                      {printCount > 1 ? 'REPRINT' : 'PRINT STRIP'}
                    </span>
                    <span className="pb-shutter-text" aria-hidden="true">
                      <strong>
                        {printCount > 1 ? 'REPRINT THIS STRIP' : 'START & PRINT STRIP'}
                      </strong>
                      <span>{activeBatch?.label}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className="pb-inspect-btn"
                    aria-label="VIEW FULL STRIP"
                    onClick={(event) =>
                      openLightboxById(`${activeBatch?.id}-strip`, event.currentTarget)
                    }
                  >
                    <ExpandIcon />
                    <span className="pb-inspect-mobile-label" aria-hidden="true">
                      FULL STRIP
                    </span>
                    <span className="pb-inspect-desktop-label" aria-hidden="true">
                      VIEW FULL STRIP
                    </span>
                  </button>
                </div>

                {/* COMPACT CAMERA LENS & STATUS READOUT */}
                <div className="pb-lens-panel">
                  <div
                    className={`pb-viewfinder${flashActive ? ' is-flashing' : ''}`}
                  >
                    <div className="pb-lens-ring" aria-hidden="true">
                      <div className="pb-lens-glass">
                        <span className="pb-lens-glint" />
                      </div>
                    </div>

                    <div className="pb-viewfinder-readout">
                      <span className="pb-lamp-row">
                        <span
                          className={`pb-lamp${
                            printPhase === 'countdown' || printPhase === 'printing'
                              ? ' is-busy'
                              : ' is-ready'
                          }`}
                          aria-hidden="true"
                        />
                        <span>
                          {printPhase === 'countdown'
                            ? 'SHUTTER ACTIVE'
                            : printPhase === 'printing'
                            ? 'DEVELOPING PRINT'
                            : 'READY TO PRINT'}
                        </span>
                      </span>

                      <div className="pb-countdown-screen" aria-hidden="true">
                        {countdownStep !== null ? (
                          <span className="pb-countdown-value">{countdownStep}</span>
                        ) : (
                          <span className="pb-countdown-idle">
                            {activeTheme.code} · FOUR-ROW STRIP
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="pb-status-banner" role="status" aria-live="polite">
                    {statusMessage}
                  </p>
                </div>

                {/* DESKTOP DUAL STRIPS TRAY (CONSOLIDATED ON PHONE TO AVOID REPETITION) */}
                <div className="pb-dual-strips-tray">
                  <p className="pb-control-label">
                    BOTH PRINTED STRIPS — BAGO AT PAGKATAPOS
                  </p>
                  <div className="pb-strip-cards">
                    {batches.map((batch, idx) => {
                      const theme = getBatchTheme(batch, idx);
                      const isSelected = batch.id === activeBatch?.id;
                      if (!batch.strip) return null;
                      return (
                        <div
                          key={batch.id}
                          className={`pb-mini-strip-card${isSelected ? ' is-active' : ''}`}
                        >
                          <button
                            type="button"
                            className="pb-mini-strip-thumb"
                            aria-label={`PRINT ${batch.label} STRIP`}
                            aria-pressed={isSelected}
                            onClick={() => handleSelectBatch(batch.id, true)}
                          >
                            <img
                              src={batch.strip.src}
                              alt={batch.strip.alt}
                              width={batch.strip.width || 1707}
                              height={batch.strip.height || 2560}
                              loading="eager"
                            />
                          </button>
                          <div className="pb-mini-strip-info">
                            <span className="pb-mini-strip-code">{theme.code}</span>
                            <strong>{theme.shortLabel}</strong>
                            <span>{theme.stripFinish}</span>
                            <button
                              type="button"
                              className="pb-mini-strip-zoom"
                              onClick={(event) =>
                                openLightboxById(`${batch.id}-strip`, event.currentTarget)
                              }
                            >
                              SEE WHOLE STRIP
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* OCTOBER 29 DATE STORY */}
          {storyChapters.length > 0 && (
            <section
              ref={storyRef}
              className="pb-story-section"
              aria-labelledby="pb-story-heading"
            >
              <div className="pb-section-head">
                <div>
                  <p className="pb-section-kicker">
                    {memory.date} · OUR DAY TOGETHER
                  </p>
                  <h2
                    id="pb-story-heading"
                    ref={storyHeadingRef}
                    tabIndex={-1}
                    className="pb-section-title"
                  >
                    THE STORY BEHIND <em>EVERY FRAME</em>
                  </h2>
                </div>
                <p className="pb-section-note">
                  MULA SA PAGHIHINTAY SA MARIKINA HANGGANG SA PAG-UWI AT 10:10 PM — ANG
                  BUONG ARAW NA BITBIT NG BAWAT LITRATO.
                </p>
              </div>

              <ol className="pb-story-timeline" aria-label="OCTOBER 29 DATE STORY CHAPTERS">
                {storyChapters.map((chapter, index) => {
                  const hasQuote = Boolean(chapter.quote && chapter.quote.trim());
                  const hasSpeaker = Boolean(chapter.speaker && chapter.speaker.trim());
                  const speakerClass =
                    chapter.speaker?.trim().toUpperCase() === 'CHICA'
                      ? ' is-chica'
                      : ' is-chico';
                  const chapterNum = String(index + 1).padStart(2, '0');

                  return (
                    <li key={chapter.id || index} className="pb-story-item">
                      <div className="pb-story-marker" aria-hidden="true">
                        <span>{chapterNum}</span>
                      </div>

                      <article className="pb-story-card">
                        <div className="pb-story-card-top">
                          <span className="pb-story-inline-num" aria-hidden="true">
                            {chapterNum}
                          </span>
                          {chapter.time && (
                            <span className="pb-story-time">{chapter.time}</span>
                          )}
                          <span className="pb-story-step">PART {chapterNum}</span>
                        </div>

                        <h3 className="pb-story-title">{chapter.title}</h3>
                        <p className="pb-story-body">{chapter.body}</p>

                        {hasQuote && (
                          <figure className={`pb-story-quote-slip${speakerClass}`}>
                            <blockquote className="pb-story-quote">
                              “{chapter.quote}”
                            </blockquote>
                            {hasSpeaker && (
                              <figcaption className="pb-story-speaker">
                                — {chapter.speaker}
                              </figcaption>
                            )}
                          </figure>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* COMPLETE GALLERY — ALL 18 ORIGINAL PHOTOS */}
          <section
            ref={galleryRef}
            className="pb-gallery-section"
            aria-labelledby="pb-gallery-heading"
          >
            <div className="pb-section-head">
              <div>
                <p className="pb-section-kicker">
                  ALL {totalPhotosCount} MEMORIES · {memory.date}
                </p>
                <h2 id="pb-gallery-heading" className="pb-section-title">
                  EVERY SINGLE FRAME FROM <em>{memory.date}</em>
                </h2>
              </div>

              <nav
                className="pb-filter-bar"
                aria-label="FILTER PHOTOBOOTH GALLERY BY BATCH"
              >
                <button
                  type="button"
                  className={`pb-filter-btn${galleryFilter === 'all' ? ' is-active' : ''}`}
                  aria-pressed={galleryFilter === 'all'}
                  onClick={() => setGalleryFilter('all')}
                >
                  ALL ({totalPhotosCount})
                </button>
                {batches.map((batch, idx) => {
                  const theme = getBatchTheme(batch, idx);
                  const count = (batch.photos?.length || 0) + (batch.strip ? 1 : 0);
                  return (
                    <button
                      key={batch.id}
                      type="button"
                      className={`pb-filter-btn${
                        galleryFilter === batch.id ? ' is-active' : ''
                      }`}
                      aria-pressed={galleryFilter === batch.id}
                      onClick={() => setGalleryFilter(batch.id)}
                    >
                      {theme.shortLabel} ({count})
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pb-gallery-chapters">
              {visibleBatches.map((batch) => {
                const batchIdx = batches.findIndex((b) => b.id === batch.id);
                const theme = getBatchTheme(batch, batchIdx);
                const batchItems = allPhotos.filter((item) => item.batchId === batch.id);
                const singleFrames = batchItems.filter((item) => !item.isStrip);
                const stripItem = batchItems.find((item) => item.isStrip);

                return (
                  <div
                    key={batch.id}
                    className={`pb-chapter pb-chapter-${batch.id}`}
                    aria-labelledby={`pb-chapter-title-${batch.id}`}
                  >
                    <div className="pb-chapter-head">
                      <div className="pb-chapter-title-wrap">
                        <span className="pb-chapter-badge">{theme.code}</span>
                        <h3
                          id={`pb-chapter-title-${batch.id}`}
                          className="pb-chapter-title"
                        >
                          {batch.label}
                        </h3>
                      </div>
                      <p className="pb-chapter-meta">
                        {singleFrames.length} PHOTOS + PRINTED STRIP · {theme.backdropLabel}
                      </p>
                    </div>

                    <div className="pb-contact-layout">
                      <div className="pb-frames-grid">
                        {singleFrames.map((item) => (
                          <figure key={item.id} className="pb-frame-card">
                            <button
                              type="button"
                              className="pb-frame-btn"
                              aria-label={`OPEN ${item.resolvedAlt} IN FULL VIEW`}
                              onClick={(event) =>
                                openLightboxById(item.id, event.currentTarget)
                              }
                            >
                              <span className="pb-frame-edge" aria-hidden="true">
                                <span>#{String(item.frameNumber).padStart(2, '0')}</span>
                                <span>{item.batchFrameLabel}</span>
                              </span>
                              <span className="pb-frame-media">
                                <img
                                  src={item.src}
                                  alt={item.resolvedAlt}
                                  width={item.width || 2560}
                                  height={item.height || 1707}
                                  loading="lazy"
                                />
                                <span className="pb-frame-badge" aria-hidden="true">
                                  {String(item.frameNumber).padStart(2, '0')}
                                </span>
                              </span>
                              <span className="pb-frame-overlay" aria-hidden="true">
                                <ExpandIcon /> TAP TO VIEW
                              </span>
                            </button>
                            <figcaption className="pb-frame-caption">
                              <span className="pb-frame-num">
                                {String(item.frameNumber).padStart(2, '0')}
                              </span>
                              <span className="pb-frame-caption-text">{item.caption}</span>
                            </figcaption>
                          </figure>
                        ))}
                      </div>

                      {stripItem && (
                        <figure className="pb-chapter-strip-card">
                          <button
                            type="button"
                            className="pb-chapter-strip-btn"
                            aria-label={`OPEN ${stripItem.resolvedAlt} IN FULL VIEW`}
                            onClick={(event) =>
                              openLightboxById(stripItem.id, event.currentTarget)
                            }
                          >
                            <span className="pb-frame-edge" aria-hidden="true">
                              <span>#{String(stripItem.frameNumber).padStart(2, '0')}</span>
                              <span>4-ROW STRIP</span>
                            </span>
                            <span className="pb-chapter-strip-media">
                              <img
                                src={stripItem.src}
                                alt={stripItem.resolvedAlt}
                                width={stripItem.width || 1707}
                                height={stripItem.height || 2560}
                                loading="lazy"
                              />
                            </span>
                          </button>
                          <figcaption className="pb-chapter-strip-caption">
                            <strong>{theme.stripFinish}</strong>
                            <span>TAP TO SEE THE WHOLE PHOTO</span>
                            <button
                              type="button"
                              className="pb-inline-print-btn"
                              onClick={() => handleSelectBatch(batch.id, true, true)}
                            >
                              PRINT IN BOOTH
                            </button>
                          </figcaption>
                        </figure>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* BOTH BOOTH VIDEOS */}
          <section
            ref={videosRef}
            className="pb-videos-section"
            aria-labelledby="pb-videos-heading"
          >
            <div className="pb-section-head">
              <div>
                <p className="pb-section-kicker">
                  MOVING MEMORIES · {totalVideosCount} BOOTH VIDEOS
                </p>
                <h2 id="pb-videos-heading" className="pb-section-title">
                  THE LAUGHS <em>BETWEEN EVERY CLICK</em>
                </h2>
              </div>
              <p className="pb-section-note">
                PRESS PLAY WHENEVER YOU WANT TO WATCH US LAUGH AGAIN.
              </p>
            </div>

            <div className="pb-videos-grid">
              {batches.map((batch, idx) => {
                if (!batch.video?.src) return null;
                const theme = getBatchTheme(batch, idx);
                return (
                  <article key={batch.id} className="pb-video-card">
                    <div className="pb-video-top">
                      <span className="pb-video-badge">{theme.code} · VIDEO</span>
                      <span className="pb-video-tag">{theme.shortLabel}</span>
                    </div>

                    <div className="pb-video-frame">
                      <video
                        ref={(el) => {
                          videoElementsRef.current[batch.id] = el;
                        }}
                        className="pb-video-player"
                        src={batch.video.src}
                        poster={batch.video.poster}
                        controls
                        playsInline
                        preload="metadata"
                        aria-label={batch.video.alt}
                      />
                    </div>

                    <div className="pb-video-body">
                      <h3 className="pb-video-title">{theme.reelTitle}</h3>
                      <p className="pb-video-desc">{theme.reelNote}</p>
                      <div className="pb-video-actions">
                        <button
                          type="button"
                          className="pb-replay-btn"
                          onClick={() => replayVideo(batch.id)}
                        >
                          <ReplayIcon /> REPLAY VIDEO
                        </button>
                        <button
                          type="button"
                          className="pb-text-action"
                          onClick={() => handleSelectBatch(batch.id, true, true)}
                        >
                          PRINT {theme.code} STRIP
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* OCTOBER 29 · 10:10 PM MEMORY SLIP */}
          <section className="pb-memory-section" aria-labelledby="pb-memory-heading">
            <article className="pb-memory-slip">
              <div className="pb-memory-stamp" aria-hidden="true">
                <span>MEMORY FROM</span>
                <strong>{memory.date}</strong>
                <span>{memory.time}</span>
              </div>
              <div className="pb-memory-content">
                <p className="pb-memory-kicker">
                  THAT NIGHT AFTER HEADING HOME · {memory.date} · {memory.time}
                </p>
                <h2 id="pb-memory-heading" className="pb-memory-title">
                  STILL SMILING AT THE STRIPS
                </h2>
                <blockquote className="pb-memory-quote">
                  “{memory.quote}”
                </blockquote>
                <p className="pb-memory-foot">— CHICO · {memory.time}</p>
              </div>
            </article>
          </section>

          {/* INTIMATE HANDWRITTEN-STYLE 11:11 PM LETTER */}
          <section
            ref={letterRef}
            className="pb-letter-section"
            aria-labelledby="pb-letter-heading"
          >
            <article className="pb-letter-paper">
              <div className="pb-letter-header">
                <span>DECEMBER 1, 2026 · 11:11 PM · OUR LOVE BEYOND THE FRAMES</span>
                <span className="pb-letter-seal" aria-hidden="true">
                  <HeartIcon />
                </span>
              </div>

              {greetingLine && (
                <h2
                  id="pb-letter-heading"
                  ref={letterHeadingRef}
                  tabIndex={-1}
                  className="pb-letter-greeting"
                >
                  {greetingLine}
                </h2>
              )}

              <div className="pb-letter-body">
                {bodyLines.map((paragraph, index) => (
                  <p key={index} className="pb-letter-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>

              {closingLine && <p className="pb-letter-closing">{closingLine}</p>}

              <div className="pb-letter-signature-row">
                <span className="pb-letter-date-note">
                  DECEMBER 1, 2026 · MEMORY FROM {memory.date}
                </span>
                <span className="pb-letter-signoff">YOUR CHICOOO ♡</span>
              </div>
            </article>
          </section>

          {/* FINAL RESERVED BLANK FRAME */}
          <section
            className="pb-future-section"
            aria-labelledby="pb-future-heading"
          >
            <div className="pb-future-strip">
              <div className="pb-future-strip-top">
                <span>FRAME 05 · UNEXPOSED FILM</span>
                <span>NEXT STRIPS AWAITING LIGHT</span>
              </div>

              <div className="pb-blank-frame">
                <span className="pb-crop pb-crop-tl" aria-hidden="true" />
                <span className="pb-crop pb-crop-tr" aria-hidden="true" />
                <span className="pb-crop pb-crop-bl" aria-hidden="true" />
                <span className="pb-crop pb-crop-br" aria-hidden="true" />

                <div className="pb-blank-frame-inner">
                  <span className="pb-future-emblem" aria-hidden="true">
                    <HeartIcon />
                  </span>
                  <p className="pb-future-tag">BEYOND THE FOUR FRAMES</p>
                  <h2 id="pb-future-heading" className="pb-future-caption">
                    RESERVED FOR ALL THE BEAUTIFUL YEARS GOD HAS YET TO GIVE US
                  </h2>
                  <ul className="pb-milestone-list" aria-label="FUTURE PHOTOBOOTH CHAPTERS">
                    {FUTURE_MILESTONES.map((milestone) => (
                      <li key={milestone}>{milestone}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pb-future-strip-foot">
                <span>CHICO &amp; CHICA</span>
                <span>11:11 PM · FOREVER IN FOCUS</span>
              </div>
            </div>
          </section>
        </main>

        <footer className="pb-footer">
          <Link to={libraryHref('/photobooth')} className="pb-footer-link">
            BALIK SA LIBRARY
          </Link>
          <span>11:11 PM · OUR LOVE BEYOND THE FRAMES</span>
          <span className="pb-footer-sign">
            WITH LOVE, YOUR CHICOOO <HeartIcon />
          </span>
        </footer>
      </div>

      {/* FULL-SIZE UNCROPPED PHOTO LIGHTBOX (FULL-WIDTH PHONE STAGE + SAFE-AREA CONTROLS) */}
      {activeLightboxPhoto && (
        <div
          className="pb-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pb-lightbox-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div ref={lightboxPanelRef} className="pb-lightbox-panel">
            <div className="pb-lightbox-bar">
              <div className="pb-lightbox-meta">
                <span className="pb-lightbox-counter">
                  PHOTO {String(lightboxIndex + 1).padStart(2, '0')} OF{' '}
                  {String(allPhotos.length).padStart(2, '0')}
                </span>
                <h2 id="pb-lightbox-title" className="pb-lightbox-title">
                  {activeLightboxPhoto.batchLabel} · {activeLightboxPhoto.batchFrameLabel}
                </h2>
              </div>

              <button
                ref={lightboxCloseRef}
                type="button"
                className="pb-lightbox-close"
                aria-label="CLOSE FULL PHOTO VIEW"
                onClick={closeLightbox}
              >
                <CloseIcon />
                <span>CLOSE</span>
              </button>
            </div>

            <div className="pb-lightbox-stage">
              <figure className="pb-lightbox-figure">
                <img
                  className={activeLightboxPhoto.isStrip ? 'is-strip' : 'is-single'}
                  src={activeLightboxPhoto.src}
                  alt={activeLightboxPhoto.resolvedAlt}
                  width={activeLightboxPhoto.width}
                  height={activeLightboxPhoto.height}
                />
              </figure>
            </div>

            <div className="pb-lightbox-foot">
              <p className="pb-lightbox-caption">{activeLightboxPhoto.resolvedAlt}</p>

              <div className="pb-lightbox-controls">
                <button
                  type="button"
                  className="pb-lightbox-nav pb-lightbox-prev"
                  aria-label="PREVIOUS PHOTO"
                  onClick={() => stepLightbox(-1)}
                >
                  <ChevronIcon direction="left" />
                  <span>PREV</span>
                </button>

                <span className="pb-lightbox-hint">
                  ARROWS TO BROWSE · ESC TO CLOSE
                </span>

                <button
                  type="button"
                  className="pb-lightbox-nav pb-lightbox-next"
                  aria-label="NEXT PHOTO"
                  onClick={() => stepLightbox(1)}
                >
                  <span>NEXT</span>
                  <ChevronIcon direction="right" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

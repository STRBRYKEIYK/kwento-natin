import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from '../library/keepsakeLink.js';
import AngKutobShoeScene from './AngKutobShoeScene.jsx';
import '../library/styles.css';
import './AngKutobPage.css';

const PUBLIC_PAGE_TITLE = '11:11 · PARA SA ATIN';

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

function LockIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M8.5 10.5V7.8C8.5 5.7 10.1 4 12 4C13.9 4 15.5 5.7 15.5 7.8V10.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="12" cy="15.4" r="1.4" fill="currentColor" />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12C4.5 7.8 8 5.5 12 5.5C16 5.5 19.5 7.8 21.5 12C19.5 16.2 16 18.5 12 18.5C8 18.5 4.5 16.2 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 3.5L20.5 20.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M9.9 5.8C10.6 5.6 11.3 5.5 12 5.5C16 5.5 19.5 7.8 21.5 12C20.7 13.7 19.6 15.1 18.2 16.2M6.4 7.4C4.8 8.6 3.4 10.1 2.5 12C4.5 16.2 8 18.5 12 18.5C13.4 18.5 14.8 18.2 16 17.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WaxSealIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 16.1S8.1 13.7 8.1 10.6C8.1 8.8 10 8.2 12 9.9C14 8.2 15.9 8.8 15.9 10.6C15.9 13.7 12 16.1 12 16.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SparkRevealIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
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

function SealedNoteArtwork() {
  const uid = useId().replace(/:/g, '');
  const bodyId = `ak-locked-env-${uid}`;
  const flapId = `ak-locked-flap-${uid}`;
  const sealId = `ak-locked-seal-${uid}`;

  return (
    <div className="ak-sealed-art" aria-hidden="true">
      <svg viewBox="0 0 360 220" fill="none" className="ak-sealed-svg">
        <defs>
          <linearGradient id={bodyId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffdf8" />
            <stop offset="65%" stopColor="#f6ecda" />
            <stop offset="100%" stopColor="#e7d9be" />
          </linearGradient>
          <linearGradient id={flapId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#fffdf9" />
            <stop offset="100%" stopColor="#eee1c8" />
          </linearGradient>
          <radialGradient id={sealId} cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#cb7669" />
            <stop offset="60%" stopColor="#9e4d45" />
            <stop offset="100%" stopColor="#6f322c" />
          </radialGradient>
        </defs>

        <circle cx="180" cy="110" r="102" stroke="#e4c28b" strokeOpacity="0.18" strokeWidth="1" />
        <circle
          cx="180"
          cy="110"
          r="80"
          stroke="#e4c28b"
          strokeOpacity="0.24"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        <g transform="translate(180 112)">
          <rect
            x="-126"
            y="-74"
            width="252"
            height="148"
            rx="14"
            fill={`url(#${bodyId})`}
            stroke="#c9aa78"
            strokeWidth="1.6"
          />
          <rect
            x="-116"
            y="-64"
            width="232"
            height="128"
            rx="9"
            stroke="#d4b889"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <path
            d="M-120 68 L-16 -4 M120 68 L16 -4"
            stroke="#ccb184"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <path
            d="M-123 -68 L-10 10 Q0 17 10 10 L123 -68"
            fill={`url(#${flapId})`}
            stroke="#c7a672"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line x1="-126" y1="12" x2="126" y2="12" stroke="#c89655" strokeOpacity="0.34" strokeWidth="8" />
          <circle cx="0" cy="12" r="21" fill={`url(#${sealId})`} stroke="#ebd6b8" strokeWidth="1.6" />
          <path
            d="M0 18.8C0 18.8 -7.8 14 -7.8 9.2C-7.8 6 -4.1 4.8 0 8.4C4.1 4.8 7.8 6 7.8 9.2C7.8 14 0 18.8 0 18.8Z"
            fill="#fbf3e4"
          />
        </g>
      </svg>
    </div>
  );
}

function EnvelopeFlapArtwork({ opened, variant }) {
  return (
    <svg
      className={`ak-envelope-flap-svg is-${variant}${opened ? ' is-open' : ''}`}
      viewBox="0 0 400 76"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 0 L200 66 L400 0" fill="currentColor" fillOpacity="0.14" />
      <path d="M0 0 L200 64 L400 0" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.4" fill="none" />
      <path
        d="M22 0 L200 54 L378 0"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeDasharray="4 5"
        fill="none"
      />
    </svg>
  );
}

export default function AngKutobPage({
  content = null,
  loading = false,
  error = '',
  lockFailed = false,
  onUnlock,
  onLock,
}) {
  const codeInputId = useId();
  const errorId = useId();

  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const [stageIndex, setStageIndex] = useState(0);
  const [thirdRevealed, setThirdRevealed] = useState(false);
  const [openLetterIds, setOpenLetterIds] = useState([]);
  const [announcement, setAnnouncement] = useState('');

  const codeInputRef = useRef(null);
  const unlockedHeadingRef = useRef(null);
  const theaterSectionRef = useRef(null);
  const lettersSectionRef = useRef(null);
  const lettersHeadingRef = useRef(null);
  const letterOpenerRefs = useRef({});
  const wasUnlockedRef = useRef(Boolean(content));

  const isUnlocked = Boolean(content);
  const isBusy = Boolean(loading || submitting);
  const visibleError = error || localError;
  const backHref = useMemo(() => libraryHref('/angkutob'), []);

  const labels = content?.labels || {};
  const experience = content?.experience || {};
  const introParagraphs = Array.isArray(content?.intro) ? content.intro : [];
  const chapters = useMemo(
    () => (Array.isArray(content?.chapters) ? content.chapters : []),
    [content],
  );
  const chapterById = useMemo(() => {
    const map = new Map();
    chapters.forEach((chapter) => {
      if (chapter?.id) map.set(chapter.id, chapter);
    });
    return map;
  }, [chapters]);

  const letters = useMemo(
    () => (Array.isArray(content?.letters) ? content.letters : []),
    [content],
  );
  const centerpiece = content?.centerpiece || null;
  const closing = content?.closing || null;

  const stages = useMemo(() => {
    if (Array.isArray(experience.stages) && experience.stages.length > 0) {
      return experience.stages;
    }
    return [
      {
        id: 'us',
        kicker: '01',
        title: content?.title || '',
        paragraphs: introParagraphs,
        chapterIds: chapters.map((chapter) => chapter.id),
      },
    ];
  }, [experience.stages, content?.title, introParagraphs, chapters]);

  const safeStageIndex = Math.min(Math.max(0, stageIndex), Math.max(0, stages.length - 1));
  const currentStage = stages[safeStageIndex] || stages[0];
  const isFirstStage = safeStageIndex === 0;
  const isLastStage = safeStageIndex >= stages.length - 1;
  const isThirdStage = currentStage?.id === 'third';
  const isLettersStage = currentStage?.id === 'letters';
  const isThirdVisible = (isThirdStage && thirdRevealed) || isLettersStage;

  const currentStageChapters = useMemo(() => {
    if (!Array.isArray(currentStage?.chapterIds)) return [];
    return currentStage.chapterIds
      .map((id) => chapterById.get(id))
      .filter(Boolean);
  }, [currentStage, chapterById]);

  const shoeLabels = experience.shoeLabels || {};
  const stageCaptionLine = isThirdVisible
    ? experience.afterLine || ''
    : experience.beforeLine || '';

  useEffect(() => {
    const previousTitle = document.title;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousTheme = themeMeta?.content;

    document.title = PUBLIC_PAGE_TITLE;
    if (themeMeta) {
      themeMeta.content = content ? '#f6ede0' : '#171d29';
    }

    return () => {
      document.title = previousTitle;
      if (themeMeta && previousTheme !== undefined) {
        themeMeta.content = previousTheme;
      }
    };
  }, [content]);

  useEffect(() => {
    const justUnlocked = isUnlocked && !wasUnlockedRef.current;
    const justLocked = !isUnlocked && wasUnlockedRef.current;
    wasUnlockedRef.current = isUnlocked;

    if (isUnlocked) {
      setCode('');
      setShowCode(false);
      setLocalError('');
      if (justUnlocked) {
        setStageIndex(0);
        setThirdRevealed(false);
        unlockedHeadingRef.current?.focus();
      }
    } else if (justLocked) {
      setStageIndex(0);
      setThirdRevealed(false);
      setOpenLetterIds([]);
      setAnnouncement('');
      codeInputRef.current?.focus();
    }
  }, [isUnlocked]);

  const scrollToElement = (element) => {
    if (!element || typeof element.scrollIntoView !== 'function') return;
    element.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isBusy) return;

    setLocalError('');
    if (!code.trim()) {
      setLocalError('ILAGAY MUNA ANG PRIBADONG CODE.');
      codeInputRef.current?.focus();
      return;
    }

    if (typeof onUnlock !== 'function') return;

    setSubmitting(true);
    try {
      await onUnlock(code);
    } catch (unlockError) {
      if (unlockError?.message) {
        setLocalError(unlockError.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLock = () => {
    if (typeof onLock === 'function') {
      onLock();
    }
  };

  const handleSelectStage = (nextIndex) => {
    const bounded = Math.min(Math.max(0, nextIndex), stages.length - 1);
    const targetStage = stages[bounded];
    setStageIndex(bounded);
    if (targetStage?.id === 'letters') {
      setThirdRevealed(true);
    }
    if (targetStage?.kicker || targetStage?.title) {
      setAnnouncement(`${targetStage.kicker || ''} ${targetStage.title || ''}`.trim());
    }
  };

  const handlePreviousStage = () => {
    if (isFirstStage) return;
    handleSelectStage(safeStageIndex - 1);
  };

  const handleNextStage = () => {
    if (isLastStage) return;
    handleSelectStage(safeStageIndex + 1);
  };

  const handleRevealThird = () => {
    setThirdRevealed(true);
    const spoken = [experience.afterLine, experience.revealLine].filter(Boolean).join(' ');
    if (spoken) {
      setAnnouncement(spoken);
    }
  };

  const handleReplay = () => {
    setStageIndex(0);
    setThirdRevealed(false);
    scrollToElement(theaterSectionRef.current);
    if (stages[0]?.title) {
      setAnnouncement(`${experience.replayAction || 'ULITIN'}: ${stages[0].title}`);
    }
  };

  const handleDirectRead = () => {
    if (letters.length > 0) {
      setOpenLetterIds(letters.map((letter) => letter.id));
    }
    scrollToElement(lettersSectionRef.current);
    lettersHeadingRef.current?.focus({ preventScroll: true });
    const headingText = experience.letterHeading || labels.letters;
    if (headingText) {
      setAnnouncement(headingText);
    }
  };

  const handleToggleLetter = (letter) => {
    const isCurrentlyOpen = openLetterIds.includes(letter.id);
    if (isCurrentlyOpen) {
      setOpenLetterIds((prev) => prev.filter((id) => id !== letter.id));
      setAnnouncement(`${labels.closeLetter || 'ITUPI MUNA'}: ${letter.title}`);
      letterOpenerRefs.current[letter.id]?.focus();
    } else {
      setOpenLetterIds((prev) => (prev.includes(letter.id) ? prev : [...prev, letter.id]));
      setAnnouncement(`${labels.openLetter || 'BUKSAN ANG LIHAM'}: ${letter.title}`);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="angkutob-page is-locked" data-state="locked">
        <div className="ak-ambient-glow" aria-hidden="true" />

        <div className="ak-shell ak-locked-shell">
          <nav className="ak-nav ak-nav-locked" aria-label="PAGBABALIK SA LIBRARY">
            <Link to={backHref} className="ak-back-link">
              <BackArrowIcon />
              <span>BALIK SA LIBRARY</span>
            </Link>
            <span className="ak-time-pill">11:11</span>
          </nav>

          <main className="ak-locked-main">
            <section className="ak-lock-card" aria-labelledby="ak-locked-title">
              <p className="ak-locked-kicker">11:11 · PARA SA ATIN</p>

              <SealedNoteArtwork />

              <h1 id="ak-locked-title" className="ak-locked-title">
                PARA SA ATIN
              </h1>

              <p className="ak-locked-lede">
                ISANG MUNTING KWENTO NA PARA SA ATING DALAWA LANG.
              </p>

              <form className="ak-lock-form" onSubmit={handleSubmit} noValidate>
                <label htmlFor={codeInputId} className="ak-code-label">
                  PRIBADONG CODE
                </label>

                <div className="ak-code-field">
                  <input
                    ref={codeInputRef}
                    id={codeInputId}
                    name="code"
                    type={showCode ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="ak-code-input"
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value);
                      if (localError) setLocalError('');
                    }}
                    disabled={isBusy}
                    aria-invalid={Boolean(visibleError)}
                    aria-describedby={visibleError ? errorId : undefined}
                    placeholder="ILAGAY ANG PRIBADONG CODE"
                  />

                  <button
                    type="button"
                    className="ak-visibility-btn"
                    onClick={() => setShowCode((prev) => !prev)}
                    aria-pressed={showCode}
                    aria-label={showCode ? 'ITAGO ANG CODE' : 'IPAKITA ANG CODE'}
                    disabled={isBusy}
                  >
                    <EyeIcon open={showCode} />
                  </button>
                </div>

                {visibleError && (
                  <p id={errorId} className="ak-lock-error" role="alert">
                    {visibleError}
                  </p>
                )}

                {loading && !submitting && (
                  <p className="ak-lock-status" role="status">
                    SINUSURI…
                  </p>
                )}

                <button type="submit" className="ak-btn-unlock" disabled={isBusy}>
                  <LockIcon className="ak-btn-icon" />
                  <span>{isBusy ? 'BINUBUKSAN…' : 'BUKSAN'}</span>
                </button>

                {lockFailed && (
                  <button
                    type="button"
                    className="ak-btn-retry-lock"
                    data-action="retry-lock"
                    onClick={handleLock}
                    disabled={isBusy}
                  >
                    <LockIcon className="ak-btn-icon" />
                    <span>SUBUKAN ULIT ANG PAG-LOCK</span>
                  </button>
                )}
              </form>
            </section>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`angkutob-page is-unlocked is-stage-${currentStage?.id || 'us'}${
        isThirdVisible ? ' is-third-revealed' : ''
      }`}
      data-state="unlocked"
      data-stage={currentStage?.id || 'us'}
      data-third-revealed={String(isThirdVisible)}
    >
      <div className="ak-paper-texture" aria-hidden="true" />

      <div className="ak-sr-only" aria-live="polite" role="status">
        {announcement}
      </div>

      <div className="ak-shell ak-unlocked-shell">
        <header className="ak-topbar">
          <nav className="ak-nav" aria-label={labels.back || 'BALIK SA LIBRARY'}>
            <Link to={backHref} className="ak-back-link">
              <BackArrowIcon />
              <span>{labels.back || 'BALIK SA LIBRARY'}</span>
            </Link>

            <div className="ak-nav-right">
              <button
                type="button"
                className="ak-lock-btn"
                data-action="lock-session"
                onClick={handleLock}
              >
                <LockIcon className="ak-btn-icon" />
                <span>{labels.lock || 'ITABI AT I-LOCK'}</span>
              </button>
            </div>
          </nav>
        </header>

        <main className="ak-main">
          {/* EDITORIAL MASTHEAD */}
          <section className="ak-masthead" aria-labelledby="ak-main-title">
            {(experience.kicker || content.date) && (
              <p className="ak-masthead-kicker">{experience.kicker || content.date}</p>
            )}

            <h1 id="ak-main-title" ref={unlockedHeadingRef} tabIndex={-1} className="ak-masthead-title">
              {content.title}
            </h1>

            {content.subtitle && <p className="ak-masthead-subtitle">{content.subtitle}</p>}

            {introParagraphs.length > 0 && (
              <div className="ak-masthead-intro">
                {introParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}

            {letters.length > 0 && (
              <div className="ak-masthead-actions">
                <button
                  type="button"
                  className="ak-btn-direct"
                  data-action="direct-read"
                  onClick={handleDirectRead}
                >
                  <WaxSealIcon className="ak-btn-icon" />
                  <span>{labels.directRead || 'DIRETSO SA MGA LIHAM'}</span>
                </button>
              </div>
            )}
          </section>

          {/* CENTRAL 4-ACT INTERACTIVE SHOE THEATER */}
          <section
            id="ak-theater"
            ref={theaterSectionRef}
            className="ak-theater"
            aria-label={experience.progressLabel || labels.story || 'KWENTO'}
          >
            {/* COMPACT 4-ACT STEP NAVIGATION */}
            {stages.length > 1 && (
              <nav
                className="ak-stage-nav"
                aria-label={experience.progressLabel || labels.story || 'MGA KABANATA'}
              >
                {stages.map((stage, index) => {
                  const isActive = index === safeStageIndex;
                  const isCompleted = index < safeStageIndex;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      className={`ak-stage-tab${isActive ? ' is-active' : ''}${
                        isCompleted ? ' is-visited' : ''
                      }`}
                      data-stage-nav={stage.id}
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => handleSelectStage(index)}
                    >
                      <span className="ak-stage-tab-num">
                        {index + 1}
                      </span>
                      <span className="ak-stage-tab-text">{stage.title}</span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* BESPOKE STATEFUL SHOE SCENE */}
            <div className="ak-theater-frame">
              <AngKutobShoeScene
                stageId={currentStage?.id || 'us'}
                thirdVisible={isThirdVisible}
                leftLabel={shoeLabels.left || ''}
                rightLabel={shoeLabels.right || ''}
                littleLabel={shoeLabels.little || ''}
                sceneDescription={experience.sceneDescription || ''}
              />

              {/* POETIC SENTIMENT LINE + ACT 3 REVEAL ACTION */}
              <div className="ak-stage-sentiment">
                {stageCaptionLine && <p className="ak-sentiment-main">{stageCaptionLine}</p>}

                {isThirdVisible && experience.revealLine && (
                  <p className="ak-sentiment-reveal">{experience.revealLine}</p>
                )}

                {isThirdStage && !thirdRevealed && (
                  <div className="ak-reveal-wrap">
                    <button
                      type="button"
                      className="ak-btn-reveal"
                      data-action="reveal-third"
                      onClick={handleRevealThird}
                    >
                      <SparkRevealIcon className="ak-btn-icon" />
                      <span>{experience.revealAction || 'BUKSAN'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* ACTIVE ACT NARRATIVE FOLIO */}
              {currentStage && (
                <article className="ak-act-folio" aria-live="polite">
                  <div className="ak-act-head">
                    {currentStage.kicker && (
                      <p className="ak-act-kicker">{currentStage.kicker}</p>
                    )}
                    <h2 className="ak-act-title">{currentStage.title}</h2>
                  </div>

                  {Array.isArray(currentStage.paragraphs) && currentStage.paragraphs.length > 0 && (
                    <div className="ak-act-paragraphs">
                      {currentStage.paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>
                  )}

                  {/* CHRONOLOGICAL STORY CHAPTERS MAPPED TO THIS ACT */}
                  {currentStageChapters.length > 0 && (
                    <div className="ak-act-chapters">
                      {currentStageChapters.map((chapter) => (
                        <section
                          key={chapter.id}
                          className="ak-memory-entry"
                          data-chapter={chapter.id}
                          aria-labelledby={`ak-ch-${chapter.id}`}
                        >
                          {chapter.date && <p className="ak-memory-date">{chapter.date}</p>}
                          <h3 id={`ak-ch-${chapter.id}`} className="ak-memory-title">
                            {chapter.title}
                          </h3>
                          <div className="ak-memory-body">
                            {(Array.isArray(chapter.paragraphs) ? chapter.paragraphs : []).map(
                              (paragraph, pIndex) => (
                                <p key={pIndex}>{paragraph}</p>
                              ),
                            )}
                          </div>
                          {chapter.quote && (
                            <figure className="ak-memory-quote-wrap">
                              <blockquote className="ak-memory-quote">“{chapter.quote}”</blockquote>
                              {chapter.attribution && (
                                <figcaption className="ak-memory-attr">
                                  {chapter.attribution}
                                </figcaption>
                              )}
                            </figure>
                          )}
                        </section>
                      ))}
                    </div>
                  )}

                  {isLettersStage && letters.length > 0 && (
                    <div className="ak-act-letters-cue">
                      <button
                        type="button"
                        className="ak-btn-reveal"
                        onClick={() => {
                          scrollToElement(lettersSectionRef.current);
                          lettersHeadingRef.current?.focus({ preventScroll: true });
                        }}
                      >
                        <WaxSealIcon className="ak-btn-icon" />
                        <span>{experience.letterHeading || labels.letters || 'MGA LIHAM'}</span>
                      </button>
                    </div>
                  )}
                </article>
              )}

              {/* THEATER STEP CONTROLS: PREVIOUS / NEXT / REPLAY */}
              <div className="ak-theater-controls">
                <button
                  type="button"
                  className="ak-ctrl-btn"
                  data-action="previous-stage"
                  onClick={handlePreviousStage}
                  disabled={isFirstStage}
                >
                  <ChevronIcon direction="left" />
                  <span>{experience.previousAction || 'NAKARAAN'}</span>
                </button>

                {(!isFirstStage || thirdRevealed) && (
                  <button
                    type="button"
                    className="ak-ctrl-btn is-replay"
                    data-action="replay-story"
                    onClick={handleReplay}
                  >
                    <ReplayIcon className="ak-btn-icon" />
                    <span>{experience.replayAction || 'ULITIN'}</span>
                  </button>
                )}

                {!isLastStage && (
                  <button
                    type="button"
                    className="ak-ctrl-btn is-next"
                    data-action="next-stage"
                    onClick={handleNextStage}
                  >
                    <span>{experience.nextAction || 'SUSUNOD'}</span>
                    <ChevronIcon direction="right" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* EMOTIONAL CENTERPIECE REASSURANCE */}
          {centerpiece && (
            <section
              id="ak-centerpiece"
              className="ak-section ak-centerpiece-section"
              aria-label={centerpiece.attribution || labels.story || 'GITNA'}
            >
              <article className="ak-centerpiece-card">
                <div className="ak-centerpiece-halo" aria-hidden="true" />
                <div className="ak-centerpiece-inner">
                  {centerpiece.quote && (
                    <blockquote className="ak-centerpiece-quote">“{centerpiece.quote}”</blockquote>
                  )}

                  {centerpiece.attribution && (
                    <p className="ak-centerpiece-attr">{centerpiece.attribution}</p>
                  )}

                  <div className="ak-centerpiece-divider" aria-hidden="true" />

                  {Array.isArray(centerpiece.paragraphs) && centerpiece.paragraphs.length > 0 && (
                    <div className="ak-centerpiece-body">
                      {centerpiece.paragraphs.map((paragraph, index) => (
                        <p key={index} className={index === 1 ? 'ak-centerpiece-echo' : undefined}>
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            </section>
          )}

          {/* TWO PRIVATE ENVELOPES */}
          {letters.length > 0 && (
            <section
              id="ak-letters"
              ref={lettersSectionRef}
              className={`ak-section ak-letters-section${isLettersStage ? ' is-act-focus' : ''}`}
              aria-labelledby="ak-letters-heading"
            >
              <div className="ak-letters-intro-head">
                <p className="ak-letters-kicker">{labels.letters || 'MGA LIHAM'}</p>
                <h2
                  id="ak-letters-heading"
                  ref={lettersHeadingRef}
                  tabIndex={-1}
                  className="ak-letters-heading"
                >
                  {experience.letterHeading || labels.letters || 'MGA LIHAM'}
                </h2>
              </div>

              <div className="ak-envelopes-stack">
                {letters.map((letter, index) => {
                  const isOpen = openLetterIds.includes(letter.id);
                  const panelId = `ak-letter-panel-${letter.id}`;
                  const titleId = `ak-letter-title-${letter.id}`;
                  const variant = index === 0 ? 'rose' : 'gold';
                  const paragraphs = Array.isArray(letter.paragraphs) ? letter.paragraphs : [];

                  return (
                    <article
                      key={letter.id}
                      data-envelope={letter.id}
                      data-open={String(isOpen)}
                      className={`ak-envelope-card is-${variant}${isOpen ? ' is-open' : ' is-sealed'}`}
                    >
                      <div className="ak-envelope-cover">
                        <EnvelopeFlapArtwork opened={isOpen} variant={variant} />

                        <div className="ak-envelope-header">
                          <div className="ak-envelope-heading-group">
                            <span className="ak-envelope-index">
                              {index + 1}
                            </span>
                            <h3 id={titleId} className="ak-envelope-title">
                              {letter.title}
                            </h3>
                          </div>

                          <button
                            ref={(node) => {
                              letterOpenerRefs.current[letter.id] = node;
                            }}
                            type="button"
                            className="ak-envelope-toggle"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => handleToggleLetter(letter)}
                          >
                            <WaxSealIcon className="ak-seal-icon" />
                            <span>
                              {isOpen
                                ? labels.closeLetter || 'ITUPI MUNA'
                                : labels.openLetter || 'BUKSAN ANG LIHAM'}
                            </span>
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div
                          id={panelId}
                          className="ak-letter-sheet"
                          role="region"
                          aria-labelledby={titleId}
                        >
                          <div className="ak-letter-body">
                            {paragraphs.map((paragraph, pIndex) => {
                              const isSalutation = pIndex === 0;
                              const isSignoff =
                                paragraphs.length >= 4 && pIndex >= paragraphs.length - 2;
                              const paragraphClass = [
                                'ak-letter-paragraph',
                                isSalutation ? 'is-salutation' : '',
                                isSignoff ? 'is-signoff' : '',
                              ]
                                .filter(Boolean)
                                .join(' ');

                              return (
                                <p key={pIndex} className={paragraphClass}>
                                  {paragraph}
                                </p>
                              );
                            })}
                          </div>

                          <div className="ak-letter-footer-actions">
                            <button
                              type="button"
                              className="ak-btn-quiet"
                              onClick={() => handleToggleLetter(letter)}
                            >
                              <span>{labels.closeLetter || 'ITUPI MUNA'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* QUIET CLOSING */}
          {closing && (
            <section className="ak-section ak-closing-section" aria-labelledby="ak-closing-heading">
              <div className="ak-closing-card">
                {labels.ending && (
                  <h2 id="ak-closing-heading" className="ak-closing-kicker">
                    {labels.ending}
                  </h2>
                )}

                {closing.quote && (
                  <blockquote className="ak-closing-quote">“{closing.quote}”</blockquote>
                )}

                <div className="ak-closing-rule" aria-hidden="true" />

                {Array.isArray(closing.paragraphs) && closing.paragraphs.length > 0 && (
                  <div className="ak-closing-body">
                    {closing.paragraphs.map((paragraph, index) => (
                      <p
                        key={index}
                        className={
                          index === closing.paragraphs.length - 1
                            ? 'ak-closing-signature'
                            : undefined
                        }
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>

        <footer className="ak-footer">
          <Link to={backHref} className="ak-footer-link">
            <BackArrowIcon />
            <span>{labels.back || 'BALIK SA LIBRARY'}</span>
          </Link>

          <div className="ak-footer-right">
            <button
              type="button"
              className="ak-footer-replay"
              data-action="replay-story-footer"
              onClick={handleReplay}
            >
              <ReplayIcon className="ak-btn-icon" />
              <span>{experience.replayAction || 'ULITIN'}</span>
            </button>

            <button
              type="button"
              className="ak-footer-lock"
              data-action="lock-session-footer"
              onClick={handleLock}
            >
              <LockIcon className="ak-btn-icon" />
              <span>{labels.lock || 'ITABI AT I-LOCK'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

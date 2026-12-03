import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from '../library/keepsakeLink.js';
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

function ExpandIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 4H20V9M9 20H4V15M20 4L14 10M4 20L10 14"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 6L18 18M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.9"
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
        strokeWidth="1.9"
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

function LightCircleMotif() {
  return (
    <div className="ak-light-motif" aria-hidden="true">
      <svg viewBox="0 0 180 68" fill="none" className="ak-light-svg">
        <circle cx="74" cy="34" r="24" stroke="#b67d3b" strokeOpacity="0.48" strokeWidth="1.3" />
        <circle cx="106" cy="34" r="24" stroke="#3c4c63" strokeOpacity="0.42" strokeWidth="1.3" />
        <circle
          cx="90"
          cy="34"
          r="30"
          stroke="#b67d3b"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <circle cx="90" cy="34" r="4" fill="#b67d3b" />
        <circle cx="90" cy="34" r="9" fill="#d7a662" fillOpacity="0.2" />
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
      <path d="M0 0 L200 66 L400 0" fill="currentColor" fillOpacity="0.16" />
      <path d="M0 0 L200 64 L400 0" stroke="currentColor" strokeOpacity="0.46" strokeWidth="1.4" fill="none" />
      <path
        d="M22 0 L200 54 L378 0"
        stroke="currentColor"
        strokeOpacity="0.26"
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
  const [openLetterIds, setOpenLetterIds] = useState([]);
  const [activeChapterId, setActiveChapterId] = useState('');
  const [activeEvidenceIndex, setActiveEvidenceIndex] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  const codeInputRef = useRef(null);
  const unlockedHeadingRef = useRef(null);
  const storySectionRef = useRef(null);
  const lettersSectionRef = useRef(null);
  const lettersHeadingRef = useRef(null);
  const lightboxCloseRef = useRef(null);
  const lightboxDialogRef = useRef(null);
  const lightboxTriggerRef = useRef(null);
  const wasUnlockedRef = useRef(Boolean(content));

  const isUnlocked = Boolean(content);
  const isBusy = Boolean(loading || submitting);
  const visibleError = error || localError;
  const backHref = useMemo(() => libraryHref('/angkutob'), []);

  const labels = content?.labels || {};
  const introParagraphs = Array.isArray(content?.intro) ? content.intro : [];
  const chapters = useMemo(
    () => (Array.isArray(content?.chapters) ? content.chapters : []),
    [content],
  );
  const evidence = useMemo(
    () => (Array.isArray(content?.evidence) ? content.evidence : []),
    [content],
  );
  const letters = useMemo(
    () => (Array.isArray(content?.letters) ? content.letters : []),
    [content],
  );
  const centerpiece = content?.centerpiece || null;
  const closing = content?.closing || null;

  useEffect(() => {
    const previousTitle = document.title;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousTheme = themeMeta?.content;

    document.title = PUBLIC_PAGE_TITLE;
    if (themeMeta) {
      themeMeta.content = content ? '#f6f0e4' : '#171d29';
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
      setActiveChapterId(chapters[0]?.id || '');
      if (justUnlocked) {
        unlockedHeadingRef.current?.focus();
      }
    } else if (justLocked) {
      setOpenLetterIds([]);
      setActiveEvidenceIndex(null);
      setAnnouncement('');
      codeInputRef.current?.focus();
    }
  }, [isUnlocked, chapters]);

  useEffect(() => {
    if (!isUnlocked || chapters.length === 0 || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const elements = chapters
      .map((chapter) => document.getElementById(`ak-chapter-${chapter.id}`))
      .filter(Boolean);

    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.dataset?.chapterId) {
          setActiveChapterId(visible[0].target.dataset.chapterId);
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0.2, 0.5] },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [isUnlocked, chapters]);

  const closeEvidenceDialog = useCallback(() => {
    setActiveEvidenceIndex(null);
    const trigger = lightboxTriggerRef.current;
    lightboxTriggerRef.current = null;
    if (trigger && typeof trigger.focus === 'function') {
      trigger.focus();
    }
  }, []);

  useEffect(() => {
    if (activeEvidenceIndex === null) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lightboxCloseRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeEvidenceDialog();
        return;
      }

      if (evidence.length > 1 && event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveEvidenceIndex((current) =>
          current === null ? null : (current + 1) % evidence.length,
        );
        return;
      }

      if (evidence.length > 1 && event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveEvidenceIndex((current) =>
          current === null ? null : (current - 1 + evidence.length) % evidence.length,
        );
        return;
      }

      if (event.key === 'Tab' && lightboxDialogRef.current) {
        const focusables = lightboxDialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeEvidenceIndex, evidence.length, closeEvidenceDialog]);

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

  const scrollToElement = (element) => {
    if (!element || typeof element.scrollIntoView !== 'function') return;
    element.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleContinueToStory = () => {
    scrollToElement(storySectionRef.current);
  };

  const handleDirectToLetters = () => {
    if (letters.length > 0) {
      setOpenLetterIds(letters.map((letter) => letter.id));
    }
    scrollToElement(lettersSectionRef.current);
    lettersHeadingRef.current?.focus({ preventScroll: true });
    if (labels.letters) {
      setAnnouncement(labels.letters);
    }
  };

  const handleJumpToChapter = (chapterId) => {
    setActiveChapterId(chapterId);
    const target = document.getElementById(`ak-chapter-${chapterId}`);
    scrollToElement(target);
  };

  const handleToggleLetter = (letter) => {
    const isCurrentlyOpen = openLetterIds.includes(letter.id);
    setOpenLetterIds((prev) =>
      isCurrentlyOpen ? prev.filter((id) => id !== letter.id) : [...prev, letter.id],
    );
    setAnnouncement(
      isCurrentlyOpen
        ? `${labels.closeLetter || 'ITUPI MUNA'}: ${letter.title}`
        : `${labels.openLetter || 'BUKSAN ANG LIHAM'}: ${letter.title}`,
    );
  };

  const openEvidenceDialog = (index, triggerElement) => {
    lightboxTriggerRef.current = triggerElement;
    setActiveEvidenceIndex(index);
  };

  if (!isUnlocked) {
    return (
      <div className="angkutob-page is-locked">
        <div className="ak-ambient-glow" aria-hidden="true" />

        <div className="ak-shell ak-locked-shell">
          <nav className="ak-nav ak-nav-locked" aria-label="Pagbabalik sa Library">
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
                    placeholder="Ilagay ang pribadong code"
                  />

                  <button
                    type="button"
                    className="ak-visibility-btn"
                    onClick={() => setShowCode((prev) => !prev)}
                    aria-pressed={showCode}
                    aria-label={showCode ? 'Itago ang code' : 'Ipakita ang code'}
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

  const activeEvidence = activeEvidenceIndex !== null ? evidence[activeEvidenceIndex] : null;

  return (
    <div className="angkutob-page is-unlocked">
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
              <span className="ak-time-pill" aria-hidden="true">
                11:11
              </span>
              <button type="button" className="ak-lock-btn" onClick={handleLock}>
                <LockIcon className="ak-btn-icon" />
                <span>{labels.lock || 'ITABI AT I-LOCK'}</span>
              </button>
            </div>
          </nav>
        </header>

        <main className="ak-main">
          {/* OPENING HERO */}
          <section className="ak-hero" aria-labelledby="ak-main-title">
            <LightCircleMotif />

            {content.date && <p className="ak-hero-date">{content.date}</p>}

            <h1 id="ak-main-title" ref={unlockedHeadingRef} tabIndex={-1} className="ak-hero-title">
              {content.title}
            </h1>

            {content.subtitle && <p className="ak-hero-subtitle">{content.subtitle}</p>}

            {introParagraphs.length > 0 && (
              <div className="ak-hero-intro">
                {introParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}

            <div className="ak-hero-actions">
              {chapters.length > 0 && (
                <button
                  type="button"
                  className="ak-btn-primary"
                  onClick={handleContinueToStory}
                >
                  <span>{labels.continue || 'ITULOY'}</span>
                </button>
              )}

              {letters.length > 0 && (
                <button
                  type="button"
                  className="ak-btn-secondary"
                  onClick={handleDirectToLetters}
                >
                  <span>{labels.directRead || 'DIRETSO SA MGA LIHAM'}</span>
                </button>
              )}
            </div>
          </section>

          {/* CHRONOLOGICAL STORY CHAPTERS */}
          {chapters.length > 0 && (
            <section
              id="ak-story"
              ref={storySectionRef}
              className="ak-section ak-story-section"
              aria-labelledby="ak-story-heading"
            >
              <div className="ak-section-head">
                <h2 id="ak-story-heading" className="ak-section-kicker">
                  {labels.story || 'KWENTO'}
                </h2>
                <div className="ak-section-rule" aria-hidden="true" />
              </div>

              {chapters.length > 1 && (
                <nav className="ak-chapter-rail" aria-label={labels.story || 'KWENTO'}>
                  {chapters.map((chapter, index) => {
                    const isActive = activeChapterId === chapter.id;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        className={`ak-rail-pill${isActive ? ' is-active' : ''}`}
                        aria-current={isActive ? 'step' : undefined}
                        onClick={() => handleJumpToChapter(chapter.id)}
                      >
                        <span className="ak-rail-num">{String(index + 1).padStart(2, '0')}</span>
                        <span className="ak-rail-label">{chapter.date}</span>
                      </button>
                    );
                  })}
                </nav>
              )}

              <ol className="ak-chapter-list">
                {chapters.map((chapter, index) => (
                  <li key={chapter.id} className="ak-chapter-item">
                    <article
                      id={`ak-chapter-${chapter.id}`}
                      data-chapter-id={chapter.id}
                      className="ak-chapter-card"
                    >
                      <div className="ak-chapter-meta">
                        <span className="ak-chapter-index">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {chapter.date && <span className="ak-chapter-date">{chapter.date}</span>}
                      </div>

                      <h3 className="ak-chapter-title">{chapter.title}</h3>

                      <div className="ak-chapter-body">
                        {(Array.isArray(chapter.paragraphs) ? chapter.paragraphs : []).map(
                          (paragraph, pIndex) => (
                            <p key={pIndex}>{paragraph}</p>
                          ),
                        )}
                      </div>

                      {chapter.quote && (
                        <figure className="ak-chapter-quote-block">
                          <blockquote className="ak-chapter-quote">“{chapter.quote}”</blockquote>
                          {chapter.attribution && (
                            <figcaption className="ak-chapter-attribution">
                              {chapter.attribution}
                            </figcaption>
                          )}
                        </figure>
                      )}
                    </article>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* EMOTIONAL CENTERPIECE */}
          {centerpiece && (
            <section className="ak-section ak-centerpiece-section" aria-label={centerpiece.attribution || labels.story || 'GITNA'}>
              <article className="ak-centerpiece-card">
                <div className="ak-centerpiece-halo" aria-hidden="true" />
                <div className="ak-centerpiece-inner">
                  {centerpiece.quote && (
                    <blockquote className="ak-centerpiece-quote">
                      “{centerpiece.quote}”
                    </blockquote>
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

          {/* SUPPORTING VISUAL EVIDENCE */}
          {evidence.length > 0 && (
            <section
              id="ak-evidence"
              className="ak-section ak-evidence-section"
              aria-labelledby="ak-evidence-heading"
            >
              <div className="ak-section-head">
                <h2 id="ak-evidence-heading" className="ak-section-kicker">
                  {labels.evidence || 'MGA LARAWAN'}
                </h2>
                <div className="ak-section-rule" aria-hidden="true" />
              </div>

              <div className="ak-evidence-grid">
                {evidence.map((item, index) => (
                  <figure key={item.id || index} className="ak-evidence-card">
                    <button
                      type="button"
                      className="ak-evidence-trigger"
                      onClick={(event) => openEvidenceDialog(index, event.currentTarget)}
                      aria-label={item.caption}
                    >
                      <span className="ak-evidence-frame">
                        <img
                          src={item.src}
                          alt={item.caption}
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                      <span className="ak-evidence-zoom-hint" aria-hidden="true">
                        <ExpandIcon className="ak-zoom-icon" />
                        <span>{String(index + 1).padStart(2, '0')}</span>
                      </span>
                    </button>
                    {item.caption && (
                      <figcaption className="ak-evidence-caption">{item.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* TWO PRIVATE ENVELOPES */}
          {letters.length > 0 && (
            <section
              id="ak-letters"
              ref={lettersSectionRef}
              className="ak-section ak-letters-section"
              aria-labelledby="ak-letters-heading"
            >
              <div className="ak-section-head">
                <h2
                  id="ak-letters-heading"
                  ref={lettersHeadingRef}
                  tabIndex={-1}
                  className="ak-section-kicker"
                >
                  {labels.letters || 'MGA LIHAM'}
                </h2>
                <div className="ak-section-rule" aria-hidden="true" />
              </div>

              <div className="ak-envelopes-stack">
                {letters.map((letter, index) => {
                  const isOpen = openLetterIds.includes(letter.id);
                  const panelId = `ak-letter-panel-${letter.id}`;
                  const titleId = `ak-letter-title-${letter.id}`;
                  const variant = index === 0 ? 'primary' : 'secondary';
                  const paragraphs = Array.isArray(letter.paragraphs) ? letter.paragraphs : [];

                  return (
                    <article
                      key={letter.id}
                      className={`ak-envelope-card is-${variant}${isOpen ? ' is-open' : ' is-sealed'}`}
                    >
                      <div className="ak-envelope-cover">
                        <EnvelopeFlapArtwork opened={isOpen} variant={variant} />

                        <div className="ak-envelope-header">
                          <div className="ak-envelope-heading-group">
                            <span className="ak-envelope-index">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <h3 id={titleId} className="ak-envelope-title">
                              {letter.title}
                            </h3>
                          </div>

                          <button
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

          <button type="button" className="ak-footer-lock" onClick={handleLock}>
            <LockIcon className="ak-btn-icon" />
            <span>{labels.lock || 'ITABI AT I-LOCK'}</span>
          </button>
        </footer>
      </div>

      {/* ACCESSIBLE EVIDENCE LIGHTBOX DIALOG */}
      {activeEvidence && (
        <div
          className="ak-lightbox-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeEvidenceDialog();
            }
          }}
        >
          <div
            ref={lightboxDialogRef}
            className="ak-lightbox-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ak-lightbox-caption"
          >
            <div className="ak-lightbox-bar">
              <span className="ak-lightbox-counter">
                {String(activeEvidenceIndex + 1).padStart(2, '0')} /{' '}
                {String(evidence.length).padStart(2, '0')}
              </span>

              <button
                ref={lightboxCloseRef}
                type="button"
                className="ak-lightbox-close"
                onClick={closeEvidenceDialog}
                aria-label="Isara"
              >
                <CloseIcon />
                <span>ISARA</span>
              </button>
            </div>

            <div className="ak-lightbox-stage">
              <img src={activeEvidence.src} alt={activeEvidence.caption} />
            </div>

            <p id="ak-lightbox-caption" className="ak-lightbox-caption">
              {activeEvidence.caption}
            </p>

            {evidence.length > 1 && (
              <div className="ak-lightbox-nav">
                <button
                  type="button"
                  className="ak-lightbox-step"
                  onClick={() =>
                    setActiveEvidenceIndex(
                      (activeEvidenceIndex - 1 + evidence.length) % evidence.length,
                    )
                  }
                  aria-label="Nakaraang larawan"
                >
                  <ChevronIcon direction="left" />
                  <span>NAKARAAN</span>
                </button>

                <button
                  type="button"
                  className="ak-lightbox-step"
                  onClick={() =>
                    setActiveEvidenceIndex((activeEvidenceIndex + 1) % evidence.length)
                  }
                  aria-label="Susunod na larawan"
                >
                  <span>SUSUNOD</span>
                  <ChevronIcon direction="right" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

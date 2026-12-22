import { Link } from 'react-router-dom';
import { CHAPTER_LINKS, LOCKED_COPY } from './public-config.js';
import SecretCountdown from './SecretCountdown.jsx';
import DoomsdayVaultBox from './DoomsdayVaultBox.jsx';
import DoomsdayVaultExtras from './DoomsdayVaultExtras.jsx';

function LockIcon({ open }) {
  return (
    <svg
      className="ds-lock-icon"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      {open ? (
        <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
      ) : (
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      )}
    </svg>
  );
}

export default function LockedGiftScene({
  clock,
  revealState,
  onRequestReveal,
  headingRef,
  backHref,
}) {
  const isReady = clock.status === 'ready';
  const isUnverified = clock.status === 'unverified';
  const isRequesting = revealState.stage === 'requesting';
  const canClickReveal = isReady && !isRequesting;

  return (
    <main className="ds-main ds-main--locked">
      <section className="ds-hero" aria-labelledby="ds-main-title">
        <div className="ds-hero-visual">
          <DoomsdayVaultBox ready={isReady} />
        </div>

        <div className="ds-hero-panel">
          <p className="ds-eyebrow">{LOCKED_COPY.eyebrow}</p>
          <h1 id="ds-main-title" ref={headingRef} tabIndex={-1} className="ds-title">
            {LOCKED_COPY.title}
          </h1>
          <p className="ds-subtitle">{LOCKED_COPY.subtitle}</p>

          <p className="ds-intro-note">{LOCKED_COPY.intro}</p>

          <SecretCountdown
            status={clock.status}
            verifyingBoundary={clock.verifyingBoundary}
            remaining={clock.remaining}
          />

          <div className="ds-cta-block">
            {isReady ? (
              <p className="ds-ready-kicker">{LOCKED_COPY.readyKicker}</p>
            ) : null}

            <button
              type="button"
              className={`ds-reveal-btn${isReady ? ' is-ready' : ''}${isRequesting ? ' is-loading' : ''}`}
              disabled={!canClickReveal}
              onClick={onRequestReveal}
            >
              <LockIcon open={isReady} />
              <span>
                {isRequesting
                  ? LOCKED_COPY.requestingLabel
                  : isReady
                    ? LOCKED_COPY.ctaReady
                    : LOCKED_COPY.ctaLocked}
              </span>
            </button>

            {isUnverified ? (
              <div className="ds-offline-box" role="alert">
                <p className="ds-offline-title">{LOCKED_COPY.verifyingTitle}</p>
                <p className="ds-offline-sub">{LOCKED_COPY.offlineMessage}</p>
                <button type="button" className="ds-retry-btn" onClick={clock.recheck}>
                  {LOCKED_COPY.recheckLabel}
                </button>
              </div>
            ) : !isReady ? (
              <p className="ds-cta-reason">
                {clock.verifyingBoundary || clock.status === 'checking'
                  ? LOCKED_COPY.verifyingTitle
                  : LOCKED_COPY.lockedReason}
              </p>
            ) : null}

            {revealState.errorMessage ? (
              <div className="ds-error-box" role="alert">
                <p>{revealState.errorMessage}</p>
                {isReady ? (
                  <button type="button" className="ds-retry-btn" onClick={onRequestReveal}>
                    SUBUKAN ULIT
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="ds-note-section" aria-label="Personal note">
        <p className="ds-teaser-quote">“{LOCKED_COPY.teaserNote}”</p>
        <p className="ds-teaser-meta">
          UNLOCK SCHEDULE: <strong>{LOCKED_COPY.unlockDateLine}</strong> · SEPARATE FROM THE 2:45 PM SCREENING TIMER.
        </p>
      </section>

      <DoomsdayVaultExtras clock={clock} />

      <nav className="ds-chapters-nav" aria-label="Related Doomsday chapters">
        {CHAPTER_LINKS.map(item => (
          <Link key={item.to} to={item.to} className="ds-chapter-card">
            <span className="ds-chapter-card-label">{item.label}</span>
            <span className="ds-chapter-card-note">{item.note}</span>
          </Link>
        ))}
        <Link to={backHref} className="ds-chapter-card ds-chapter-card--ghost">
          <span className="ds-chapter-card-label">LIBRARY NI CHICO</span>
          <span className="ds-chapter-card-note">BACK TO SHELF</span>
        </Link>
      </nav>
    </main>
  );
}

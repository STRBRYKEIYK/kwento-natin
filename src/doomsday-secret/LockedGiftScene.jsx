import { Link } from 'react-router-dom';
import { CHAPTER_LINKS, LOCKED_COPY } from './public-config.js';
import SecretCountdown from './SecretCountdown.jsx';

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

function SealedParcel({ ready }) {
  return (
    <div className={`ds-parcel-wrap${ready ? ' is-ready' : ''}`} aria-hidden="true">
      <div className="ds-parcel-aura" />
      <div className="ds-parcel-ring" />
      <div className="ds-parcel">
        <svg viewBox="0 0 360 280" className="ds-parcel-svg" fill="none">
          <defs>
            <linearGradient id="ds-box-top" x1="40" y1="54" x2="320" y2="122" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1b3a2b" />
              <stop offset="50%" stopColor="#12271d" />
              <stop offset="100%" stopColor="#0a1610" />
            </linearGradient>
            <linearGradient id="ds-box-body" x1="56" y1="118" x2="304" y2="254" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#152b20" />
              <stop offset="55%" stopColor="#0c1913" />
              <stop offset="100%" stopColor="#070e0b" />
            </linearGradient>
            <linearGradient id="ds-ribbon-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f4dfb0" />
              <stop offset="45%" stopColor="#dabb79" />
              <stop offset="100%" stopColor="#8d6a36" />
            </linearGradient>
            <linearGradient id="ds-ribbon-h" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8d6a36" />
              <stop offset="30%" stopColor="#dabb79" />
              <stop offset="50%" stopColor="#f7e6bf" />
              <stop offset="72%" stopColor="#dabb79" />
              <stop offset="100%" stopColor="#8d6a36" />
            </linearGradient>
            <radialGradient id="ds-clasp-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={ready ? '#f7e6bf' : '#51db8d'} stopOpacity={ready ? '0.9' : '0.45'} />
              <stop offset="100%" stopColor={ready ? '#dabb79' : '#51db8d'} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ds-bevel" x1="40" y1="50" x2="320" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#d0d8d0" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#6c786c" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#dabb79" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Ground contact shadow */}
          <ellipse cx="180" cy="248" rx="134" ry="18" fill="#000" fillOpacity="0.58" />

          {/* Main sealed box body (neutral rectangular silhouette) */}
          <rect x="64" y="108" width="232" height="132" rx="8" fill="url(#ds-box-body)" stroke="url(#ds-bevel)" strokeWidth="1.5" />
          {/* Engraved vertical gunmetal side ribs */}
          <line x1="88" y1="126" x2="88" y2="226" stroke="#d0d8d0" strokeOpacity="0.14" strokeWidth="1" />
          <line x1="272" y1="126" x2="272" y2="226" stroke="#d0d8d0" strokeOpacity="0.14" strokeWidth="1" />
          {/* Lid shadow line */}
          <rect x="64" y="118" width="232" height="10" fill="#000" fillOpacity="0.42" />

          {/* Lid */}
          <rect x="50" y="76" width="260" height="44" rx="7" fill="url(#ds-box-top)" stroke="url(#ds-bevel)" strokeWidth="1.6" />
          {/* Top hairline highlight */}
          <line x1="58" y1="81" x2="302" y2="81" stroke="#f1f5ee" strokeOpacity="0.28" strokeWidth="1" />

          {/* Champagne gold cross ribbons */}
          <rect x="166" y="76" width="28" height="164" fill="url(#ds-ribbon-gold)" />
          <rect x="64" y="160" width="232" height="22" fill="url(#ds-ribbon-h)" />
          <rect x="50" y="90" width="260" height="16" fill="url(#ds-ribbon-h)" fillOpacity="0.92" />
          {/* Subtle ribbon edge stitching */}
          <line x1="170" y1="78" x2="170" y2="238" stroke="#6f5023" strokeOpacity="0.38" strokeDasharray="3 3" strokeWidth="0.9" />
          <line x1="190" y1="78" x2="190" y2="238" stroke="#6f5023" strokeOpacity="0.38" strokeDasharray="3 3" strokeWidth="0.9" />

          {/* Sculpted top ribbon bow (restrained, architectural) */}
          <path d="M180 76 C158 38 112 40 124 68 C130 82 156 80 180 76 Z" fill="url(#ds-ribbon-gold)" stroke="#6f5023" strokeWidth="1" />
          <path d="M180 76 C202 38 248 40 236 68 C230 82 204 80 180 76 Z" fill="url(#ds-ribbon-gold)" stroke="#6f5023" strokeWidth="1" />
          <circle cx="180" cy="75" r="10" fill="#f2dcb0" stroke="#7d5c2b" strokeWidth="1.2" />

          {/* Octagonal vault clasp */}
          <circle cx="180" cy="171" r="46" fill="url(#ds-clasp-glow)" />
          <polygon
            points="166,143 194,143 210,159 210,183 194,199 166,199 150,183 150,159"
            fill="#0d1712"
            stroke="url(#ds-ribbon-gold)"
            strokeWidth="2.4"
          />
          <polygon
            points="169,149 191,149 204,162 204,180 191,193 169,193 156,180 156,162"
            fill="none"
            stroke={ready ? '#f7e6bf' : '#51db8d'}
            strokeOpacity={ready ? '0.9' : '0.55'}
            strokeWidth="1.2"
          />

          {/* Keyhole / unlocked core */}
          {ready ? (
            <>
              <circle cx="180" cy="171" r="10" fill="#f7e6bf" fillOpacity="0.92" />
              <path d="M180 155 L184 167 L196 171 L184 175 L180 187 L176 175 L164 171 L176 167 Z" fill="#fffaf0" />
            </>
          ) : (
            <>
              <circle cx="180" cy="166" r="6.5" fill="#dabb79" />
              <path d="M176.5 169 L183.5 169 L185.5 184 L174.5 184 Z" fill="#dabb79" />
              <circle cx="180" cy="166" r="2.8" fill="#0d1712" />
            </>
          )}

          {/* Faint corner classification ticks */}
          <path d="M36 56 V40 H52" stroke="#51db8d" strokeOpacity="0.32" strokeWidth="1.4" />
          <path d="M324 56 V40 H308" stroke="#51db8d" strokeOpacity="0.32" strokeWidth="1.4" />
          <path d="M36 226 V242 H52" stroke="#dabb79" strokeOpacity="0.32" strokeWidth="1.4" />
          <path d="M324 226 V242 H308" stroke="#dabb79" strokeOpacity="0.32" strokeWidth="1.4" />
        </svg>
      </div>
      <span className="ds-parcel-stamp">
        {ready ? 'SEAL UNLOCKED · READY TO OPEN' : 'CLASSIFIED GIFT · SEALED'}
      </span>
    </div>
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
          <SealedParcel ready={isReady} />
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
                    Subukan ulit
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
          Unlock schedule: <strong>{LOCKED_COPY.unlockDateLine}</strong> · Separate from the 2:45 PM screening timer.
        </p>
      </section>

      <nav className="ds-chapters-nav" aria-label="Related Doomsday chapters">
        {CHAPTER_LINKS.map(item => (
          <Link key={item.to} to={item.to} className="ds-chapter-card">
            <span className="ds-chapter-card-label">{item.label}</span>
            <span className="ds-chapter-card-note">{item.note}</span>
          </Link>
        ))}
        <Link to={backHref} className="ds-chapter-card ds-chapter-card--ghost">
          <span className="ds-chapter-card-label">Library ni Chico</span>
          <span className="ds-chapter-card-note">Back to shelf</span>
        </Link>
      </nav>
    </main>
  );
}

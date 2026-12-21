import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENT } from './content.js';
import { useJourney } from './useJourney.js';
import { DESTINATION, formatManilaTime, formatRelativeAge, haversineKm } from './map.js';
import { computeCharBudget, splitTextIntoPages } from './pagination.js';

const JourneyMap = lazy(() => import('./JourneyMap.jsx'));

const CITYSCAPE_DESKTOP = '/scenes/doomsday-clock/our-journey-cityscape.webp';
const CITYSCAPE_MOBILE = '/scenes/doomsday-clock/our-journey-cityscape-mobile.webp';

const DURATION_OPTIONS = [
  { value: 30, label: '30 minutes' },
  { value: 60, label: '1 hour' },
  { value: 240, label: '4 hours' },
];

const CHECK_IN_OPTIONS = [
  { value: 'paalis-na', label: 'PAALIS NA' },
  { value: 'on-my-way', label: 'ON MY WAY' },
  { value: 'nandito-na', label: 'NANDITO NA' },
];

const STATUS_LABELS = {
  'not-sharing': 'Hindi pa nag-share',
  waiting: 'Waiting for first fix',
  live: 'LIVE',
  approximate: 'APPROXIMATE',
  'last-known': 'LAST KNOWN — NOT LIVE',
  'no-recent-update': 'No recent update',
};

const CHECK_IN_LABELS = {
  'paalis-na': 'PAALIS NA',
  'on-my-way': 'ON MY WAY',
  'nandito-na': 'NANDITO NA',
};

const PERMISSION_LABELS = {
  'not-sharing': 'Not sharing right now',
  waiting: 'Waiting for location fix…',
  sharing: 'Active while page is visible',
  denied: 'Permission denied — stopped',
  timeout: 'Timed out — retrying automatically',
  unavailable: 'Temporarily unavailable',
  unsupported: 'Unsupported in this browser',
  'needs-click': 'Tap Resume to reconnect',
  'another-tab': 'Active in another open tab',
  stopped: 'Sharing stopped',
  expired: 'Sharing window expired',
};

const CONSENT_PARAGRAPHS = [
  'Only the other invited participant may view your latest location, accuracy, and update time — no route history is stored.',
  'Live updates run only while this page is visible and browser permission remains granted, and resume automatically inside your chosen unexpired window.',
  'Sharing ends automatically by December 23, 2026 at 11:59 PM PHT. On temporary disconnection, a coarse (~1 km) LAST KNOWN — NOT LIVE point may appear for up to 30 minutes before removal.',
  'Tapping Stop Sharing or revoking permission deletes your point immediately. Map roads are served locally — no coordinates are sent to external map providers.',
];

function ParticipantCard({ share, now, isOwn }) {
  const roleLabel = share.role === 'chico' ? 'CHICOOO' : 'CHICAAAA';
  const statusText = STATUS_LABELS[share.status] || 'Hindi pa nag-share';
  const isLastKnown = share.status === 'last-known';
  const fix = share.fix;
  const ageText = fix ? formatRelativeAge(Math.min(fix.capturedAt, fix.receivedAt), now) : '';
  const accuracyKm =
    fix && Number.isFinite(fix.accuracyMeters)
      ? fix.accuracyMeters >= 1000
        ? `~${(fix.accuracyMeters / 1000).toFixed(1)} km`
        : `~${Math.round(fix.accuracyMeters)} m`
      : '';
  const distKm = fix ? haversineKm(fix.lat, fix.lng, DESTINATION.lat, DESTINATION.lng) : null;

  return (
    <article
      className={`dc-participant-card dc-participant-card--${share.role}${isLastKnown ? ' is-last-known' : ''}`}
      aria-label={`${roleLabel} sharing status`}
    >
      <div className="dc-participant-head">
        <span className="dc-participant-identity">
          <span
            className={`dc-participant-glyph dc-participant-glyph--${share.role}`}
            aria-hidden="true"
          />
          <strong>{roleLabel}</strong>
          {isOwn ? <span className="dc-participant-you">YOU</span> : null}
        </span>
        <span className={`dc-share-badge dc-share-badge--${share.status}`}>{statusText}</span>
      </div>

      {share.checkIn && CHECK_IN_LABELS[share.checkIn] ? (
        <p className="dc-participant-checkin">
          <span className="dc-checkin-pill">{CHECK_IN_LABELS[share.checkIn]}</span>
          <span className="dc-checkin-caption">Self-reported</span>
        </p>
      ) : null}

      {fix ? (
        <dl className="dc-participant-meta">
          {ageText ? (
            <div>
              <dt>Updated</dt>
              <dd>{ageText}</dd>
            </div>
          ) : null}
          {accuracyKm ? (
            <div>
              <dt>Accuracy</dt>
              <dd>{accuracyKm}</dd>
            </div>
          ) : null}
          {Number.isFinite(distKm) ? (
            <div>
              <dt>To cinema</dt>
              <dd>~{distKm.toFixed(1)} km</dd>
            </div>
          ) : null}
        </dl>
      ) : (
        <p className="dc-participant-empty">
          {share.status === 'waiting'
            ? 'Naghihintay ng unang location fix.'
            : share.status === 'no-recent-update'
              ? 'Walang update sa nakalipas na 30 minuto.'
              : 'Walang naka-share na location ngayon.'}
        </p>
      )}
    </article>
  );
}

function CityscapeCard({ artFailed, setArtFailed, compact = false }) {
  return (
    <figure className={`dc-journey-figure${compact ? ' is-compact' : ''}${artFailed ? ' is-fallback' : ''}`}>
      {!artFailed ? (
        <picture className="dc-journey-picture">
          <source media="(min-width: 768px)" srcSet={CITYSCAPE_DESKTOP} width={1672} height={941} />
          <img
            src={CITYSCAPE_MOBILE}
            width={941}
            height={941}
            alt="Original emerald-and-gold architectural illustration of two bridges converging toward a sunlit citadel"
            loading="eager"
            decoding="async"
            className="dc-journey-img"
            onError={() => setArtFailed(true)}
          />
        </picture>
      ) : (
        <div className="dc-journey-art-fallback" aria-hidden="true" />
      )}
      <div className="dc-journey-vignette" aria-hidden="true" />
      <figcaption className="dc-journey-caption">An imagined convergence — not a map.</figcaption>
    </figure>
  );
}

function JourneyPanelView({
  event = EVENT,
  journey,
  headingRef = null,
  headingLevel = 'h2',
  onGoToScene = null,
  viewport = null,
}) {
  const [artFailed, setArtFailed] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [acceptPrivateView, setAcceptPrivateView] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(240);
  const [notNowDismissed, setNotNowDismissed] = useState(false);
  const [unauthTab, setUnauthTab] = useState('access'); // 'access' | 'art'
  const [signInStep, setSignInStep] = useState(0); // 0 = code, 1 = agree (only used at large font / short height)
  const [roomTab, setRoomTab] = useState('map'); // 'map' | 'status' | 'share'
  const [statusIndex, setStatusIndex] = useState(0);
  const [consentPage, setConsentPage] = useState(0);

  const stageW = viewport?.stageWidth || 900;
  const stageH = viewport?.stageHeight || 620;
  const fontSize = viewport?.rootFontSize || 16;
  const fontScale = fontSize / 16;
  const keyboardOpen = Boolean(viewport?.keyboardOpen);

  const isWideSplit = stageW >= 900 && stageH >= 460 && !keyboardOpen && fontScale <= 1.25;
  const isCompactAuth = stageH < 430 || fontScale >= 1.6;
  const showSingleStatusCard = stageH < 500 || fontScale >= 1.45 || stageW < 360;
  const sideBySideRoom = stageW >= 1040 && stageH >= 520 && fontScale <= 1.2;

  const destinationTime = String(event.showtimeLabel || '2:45 PM PHT')
    .replace(/\s*PHT$/i, '')
    .trim();
  const destinationLine = `${event.venue} · ${event.cinema} · ${destinationTime}`;

  const consentPages = useMemo(() => {
    const budget = computeCharBudget({
      boxWidth: Math.min(stageW - 64, 680),
      boxHeight: Math.max(120, stageH - 280),
      fontSizePx: fontSize,
      lineHeight: 1.5,
      scaleFactor: 0.88,
    });
    return splitTextIntoPages(CONSENT_PARAGRAPHS, budget);
  }, [stageW, stageH, fontSize]);

  useEffect(() => {
    if (consentPage > consentPages.length) setConsentPage(consentPages.length);
  }, [consentPage, consentPages.length]);

  useEffect(() => {
    if (journey.session?.own && roomTab === 'share') {
      setConsentPage(0);
    }
  }, [journey.session?.own, roomTab]);

  const handleSignIn = async e => {
    e.preventDefault();
    const trimmed = inviteCode.trim();
    if (!acceptPrivateView || !trimmed || journey.busy) return;
    await journey.signIn(trimmed);
    setInviteCode('');
    setSignInStep(0);
  };

  const handleStartSharing = async () => {
    if (journey.busy) return;
    setNotNowDismissed(false);
    await journey.start(Number(durationMinutes));
  };

  const renderSceneJump = (sceneId, label, className = 'dc-btn dc-btn--gold-ghost dc-btn--sm') => {
    if (onGoToScene) {
      return (
        <button type="button" className={className} onClick={() => onGoToScene(sceneId)}>
          {label}
        </button>
      );
    }
    return (
      <a href={`#${sceneId}`} className={className}>
        {label}
      </a>
    );
  };

  const ownShare = journey.session
    ? journey.shares.find(s => s.role === journey.session.role)
    : null;
  const ownRoleLabel = journey.session?.role === 'chico' ? 'CHICOOO' : 'CHICAAAA';
  const ownEndTime = journey.session?.own?.expiresAt
    ? formatManilaTime(journey.session.own.expiresAt)
    : '';
  const needsManualResume =
    Boolean(journey.session?.own) &&
    !journey.watching &&
    ['needs-click', 'timeout', 'unavailable'].includes(journey.permissionState);

  const HeadingTag = headingLevel === 'h1' ? 'h1' : 'h2';
  const activeStatusShare = journey.shares[Math.min(statusIndex, Math.max(0, journey.shares.length - 1))];

  return (
    <section
      id="journey"
      className={`dc-journey-view${isWideSplit ? ' is-wide' : ''}${keyboardOpen ? ' is-kbd' : ''}`}
      aria-labelledby="dc-journey-heading"
    >
      <div className="dc-journey-head">
        <div className="dc-journey-head-text">
          <HeadingTag
            id="dc-journey-heading"
            ref={headingRef}
            tabIndex={headingRef ? -1 : undefined}
            className="dc-journey-heading"
          >
            OUR JOURNEY
          </HeadingTag>
          {!keyboardOpen && fontScale < 1.6 ? (
            <p className="dc-journey-sub">{destinationLine}</p>
          ) : null}
        </div>

        {journey.capability === 'ready' && !journey.session && !isWideSplit && !keyboardOpen ? (
          <div className="dc-subtabs" role="tablist" aria-label="Journey preview views">
            <button
              type="button"
              role="tab"
              aria-selected={unauthTab === 'access'}
              className={`dc-subtab${unauthTab === 'access' ? ' is-active' : ''}`}
              onClick={() => setUnauthTab('access')}
            >
              Access
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={unauthTab === 'art'}
              className={`dc-subtab${unauthTab === 'art' ? ' is-active' : ''}`}
              onClick={() => setUnauthTab('art')}
            >
              Scene Art
            </button>
          </div>
        ) : null}

        {journey.capability === 'ready' && journey.session ? (
          <div className="dc-room-head-controls">
            <span className={`dc-identity-pill dc-identity-pill--${journey.session.role}`}>
              <span
                className={`dc-participant-glyph dc-participant-glyph--${journey.session.role}`}
                aria-hidden="true"
              />
              {ownRoleLabel}
            </span>
            <button
              type="button"
              className="dc-btn dc-btn--gold-ghost dc-btn--sm"
              onClick={journey.logout}
              disabled={journey.busy}
            >
              Sign Out
            </button>
          </div>
        ) : null}
      </div>

      {journey.error ? (
        <p className="dc-journey-alert" role="alert">
          {journey.error}
        </p>
      ) : null}

      {/* Loading State */}
      {journey.capability === 'loading' ? (
        <div className={`dc-journey-body${isWideSplit ? ' dc-journey-body--split' : ''}`}>
          {isWideSplit ? (
            <CityscapeCard artFailed={artFailed} setArtFailed={setArtFailed} />
          ) : null}
          <div className="dc-journey-panel" role="status">
            <p className="dc-journey-status-pill">
              <span className="dc-journey-status-dot" aria-hidden="true" />
              Checking private journey…
            </p>
            <p className="dc-journey-copy-text">
              The countdown and letter remain open while we check private sharing.
            </p>
            <div className="dc-journey-links">
              {renderSceneJump('clocks', 'Clocks')}
              {renderSceneJump('letter', 'Letter')}
            </div>
          </div>
        </div>
      ) : null}

      {/* Unavailable State */}
      {journey.capability === 'unavailable' ? (
        <div className={`dc-journey-body${isWideSplit ? ' dc-journey-body--split' : ''}`}>
          {isWideSplit || (!isCompactAuth && unauthTab === 'art') ? (
            <CityscapeCard artFailed={artFailed} setArtFailed={setArtFailed} />
          ) : null}
          {isWideSplit || unauthTab !== 'art' ? (
            <div className="dc-journey-panel">
              <p className="dc-journey-status-pill">
                <span className="dc-journey-status-dot" aria-hidden="true" />
                Private sharing is not ready yet.
              </p>
              <p className="dc-journey-copy-text">
                The countdown and letter are here for you. Location sharing will be optional once
                two verified accounts are connected.
              </p>
              <div className="dc-journey-links">
                <button
                  type="button"
                  className="dc-btn dc-btn--emerald dc-btn--sm"
                  onClick={journey.retry}
                >
                  Retry
                </button>
                <Link to={event.plannerHref} className="dc-btn dc-btn--gold-ghost dc-btn--sm">
                  Planner
                </Link>
                {renderSceneJump('letter', 'Skip to Letter')}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Unauthenticated Sign-In View */}
      {journey.capability === 'ready' && !journey.session ? (
        <div className={`dc-journey-body${isWideSplit ? ' dc-journey-body--split' : ''}`}>
          {isWideSplit || (unauthTab === 'art' && !keyboardOpen) ? (
            <CityscapeCard artFailed={artFailed} setArtFailed={setArtFailed} compact={!isWideSplit} />
          ) : null}

          {isWideSplit || unauthTab === 'access' || keyboardOpen ? (
            <form className="dc-journey-panel dc-journey-signin" onSubmit={handleSignIn} noValidate>
              {!keyboardOpen && fontScale < 1.35 ? (
                <p className="dc-journey-copy-text dc-journey-copy-text--tight">
                  One-time private invitation code from Chico. Sign-in does not request GPS.
                </p>
              ) : null}

              {!isCompactAuth || signInStep === 0 ? (
                <label className="dc-field" htmlFor="dc-invite-code">
                  <span className="dc-field-label">Private invitation code</span>
                  <input
                    id="dc-invite-code"
                    type="password"
                    autoComplete="one-time-code"
                    className="dc-input"
                    value={inviteCode}
                    onChange={e => setInviteCode(e.target.value)}
                    placeholder="Enter invitation code"
                    required
                  />
                </label>
              ) : null}

              {!isCompactAuth || signInStep === 1 ? (
                <label className="dc-checkbox-label" htmlFor="dc-accept-private-view">
                  <input
                    id="dc-accept-private-view"
                    type="checkbox"
                    checked={acceptPrivateView}
                    onChange={e => setAcceptPrivateView(e.target.checked)}
                  />
                  <span>
                    I agree to open this private journey room with exactly the other invited
                    participant.
                  </span>
                </label>
              ) : null}

              <div className="dc-journey-links">
                {isCompactAuth && signInStep === 0 ? (
                  <button
                    type="button"
                    className="dc-btn dc-btn--emerald dc-btn--sm"
                    disabled={!inviteCode.trim()}
                    onClick={() => setSignInStep(1)}
                  >
                    Continue →
                  </button>
                ) : null}
                {isCompactAuth && signInStep === 1 ? (
                  <button
                    type="button"
                    className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                    onClick={() => setSignInStep(0)}
                  >
                    ← Code
                  </button>
                ) : null}
                {!isCompactAuth || signInStep === 1 ? (
                  <button
                    type="submit"
                    className="dc-btn dc-btn--emerald dc-btn--sm"
                    disabled={!acceptPrivateView || !inviteCode.trim() || journey.busy}
                  >
                    {journey.busy ? 'Signing in…' : 'Sign In'}
                  </button>
                ) : null}
                {!keyboardOpen ? renderSceneJump('letter', 'Skip to Letter') : null}
              </div>
            </form>
          ) : null}
        </div>
      ) : null}

      {/* Authenticated Room — Focused Named Views (Map / Status / Share) */}
      {journey.capability === 'ready' && journey.session ? (
        <div className="dc-journey-room">
          <div className="dc-subtabs" role="tablist" aria-label="Private journey views">
            <button
              type="button"
              role="tab"
              aria-selected={roomTab === 'map'}
              className={`dc-subtab${roomTab === 'map' ? ' is-active' : ''}`}
              onClick={() => setRoomTab('map')}
            >
              Map
            </button>
            {!sideBySideRoom ? (
              <button
                type="button"
                role="tab"
                aria-selected={roomTab === 'status'}
                className={`dc-subtab${roomTab === 'status' ? ' is-active' : ''}`}
                onClick={() => setRoomTab('status')}
              >
                Status
              </button>
            ) : null}
            <button
              type="button"
              role="tab"
              aria-selected={roomTab === 'share'}
              className={`dc-subtab${roomTab === 'share' ? ' is-active' : ''}`}
              onClick={() => setRoomTab('share')}
            >
              Share
            </button>
          </div>

          {roomTab === 'map' ? (
            <div className={`dc-room-map-layout${sideBySideRoom ? ' is-split' : ''}`}>
              <div className="dc-room-map-wrap">
                <Suspense
                  fallback={
                    <div className="dc-map-fallback" role="status">
                      <p className="dc-map-fallback-copy">Loading regional map…</p>
                    </div>
                  }
                >
                  <JourneyMap shares={journey.shares} now={journey.now} />
                </Suspense>
              </div>
              {sideBySideRoom ? (
                <div className="dc-room-side-status" aria-label="Participant sharing status cards">
                  {journey.shares.map(share => (
                    <ParticipantCard
                      key={share.role}
                      share={share}
                      now={journey.now}
                      isOwn={share.role === journey.session.role}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {roomTab === 'status' && !sideBySideRoom ? (
            <div className="dc-journey-panel dc-status-view">
              {showSingleStatusCard && activeStatusShare ? (
                <>
                  <ParticipantCard
                    share={activeStatusShare}
                    now={journey.now}
                    isOwn={activeStatusShare.role === journey.session.role}
                  />
                  {journey.shares.length > 1 ? (
                    <div className="dc-journey-links">
                      <button
                        type="button"
                        className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                        onClick={() =>
                          setStatusIndex(i => (i - 1 + journey.shares.length) % journey.shares.length)
                        }
                      >
                        ← Previous
                      </button>
                      <button
                        type="button"
                        className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                        onClick={() => setStatusIndex(i => (i + 1) % journey.shares.length)}
                      >
                        Next →
                      </button>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="dc-participant-grid" aria-label="Participant sharing status cards">
                  {journey.shares.map(share => (
                    <ParticipantCard
                      key={share.role}
                      share={share}
                      now={journey.now}
                      isOwn={share.role === journey.session.role}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {roomTab === 'share' ? (
            <div className="dc-journey-panel dc-share-view">
              {journey.session.own ? (
                <>
                  <div className="dc-active-lease-head">
                    <span className="dc-lease-time">
                      Sharing until <strong>{ownEndTime} PHT</strong>
                    </span>
                    <span className="dc-permission-pill">
                      {PERMISSION_LABELS[journey.permissionState] || 'Active'}
                    </span>
                  </div>

                  <div className="dc-active-lease-actions">
                    <button
                      type="button"
                      className="dc-btn dc-btn--stop dc-btn--sm"
                      onClick={() => journey.stop()}
                      disabled={journey.busy}
                    >
                      STOP SHARING
                    </button>
                    {needsManualResume ? (
                      <button
                        type="button"
                        className="dc-btn dc-btn--emerald dc-btn--sm"
                        onClick={journey.resume}
                      >
                        Resume
                      </button>
                    ) : null}
                  </div>

                  <div className="dc-checkin-group" role="group" aria-label="Self-reported check-in">
                    <span className="dc-checkin-heading">Self-reported check-in</span>
                    <div className="dc-checkin-buttons">
                      {CHECK_IN_OPTIONS.map(option => {
                        const active = ownShare?.checkIn === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={active}
                            className={`dc-checkin-btn${active ? ' is-active' : ''}`}
                            onClick={() => journey.checkIn(active ? null : option.value)}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                      {ownShare?.checkIn ? (
                        <button
                          type="button"
                          className="dc-checkin-btn dc-checkin-btn--clear"
                          onClick={() => journey.checkIn(null)}
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>
                  </div>
                </>
              ) : consentPage < consentPages.length ? (
                <>
                  <div className="dc-disclosure-box">
                    {consentPages[consentPage].map((block, idx) => (
                      <p key={idx}>{block.text}</p>
                    ))}
                  </div>
                  <div className="dc-journey-links">
                    {consentPage > 0 ? (
                      <button
                        type="button"
                        className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                        onClick={() => setConsentPage(p => Math.max(0, p - 1))}
                      >
                        ← Back
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="dc-btn dc-btn--emerald dc-btn--sm"
                      onClick={() => setConsentPage(p => p + 1)}
                    >
                      Continue →
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                      onClick={() => setNotNowDismissed(true)}
                    >
                      Not Now
                    </button>
                  </div>
                  {notNowDismissed ? (
                    <p className="dc-not-now-note">
                      Okay lang po — hindi naka-on ang location sharing mo.
                    </p>
                  ) : null}
                </>
              ) : (
                <>
                  {notNowDismissed ? (
                    <p className="dc-not-now-note">
                      Okay lang po — hindi naka-on ang location sharing mo.
                    </p>
                  ) : null}
                  <div className="dc-duration-row">
                    <label htmlFor="dc-share-duration" className="dc-field-label">
                      Sharing duration
                    </label>
                    <select
                      id="dc-share-duration"
                      className="dc-select"
                      value={durationMinutes}
                      onChange={e => setDurationMinutes(Number(e.target.value))}
                    >
                      {DURATION_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="dc-journey-links">
                    <button
                      type="button"
                      className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                      onClick={() => setConsentPage(Math.max(0, consentPages.length - 1))}
                    >
                      ← Disclosure
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn--emerald dc-btn--sm"
                      onClick={handleStartSharing}
                      disabled={journey.busy}
                    >
                      {journey.busy ? 'Starting…' : 'SHARE MY LOCATION'}
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                      onClick={() => setNotNowDismissed(true)}
                    >
                      NOT NOW
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function JourneyPanelStandalone(props) {
  const journey = useJourney();
  return <JourneyPanelView {...props} journey={journey} />;
}

export default function JourneyPanel(props) {
  if (props.journey) return <JourneyPanelView {...props} />;
  return <JourneyPanelStandalone {...props} />;
}

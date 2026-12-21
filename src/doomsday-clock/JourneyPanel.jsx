import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENT } from './content.js';
import { useJourney } from './useJourney.js';
import { DESTINATION, formatManilaTime, formatRelativeAge, haversineKm } from './map.js';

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
  sharing: 'Sharing active while page is visible',
  denied: 'Permission denied — sharing stopped',
  timeout: 'Location timed out — will retry automatically',
  unavailable: 'Location temporarily unavailable',
  unsupported: 'Location sharing unsupported in this browser',
  'needs-click': 'Tap Resume Sharing to reconnect location',
  'another-tab': 'Active in another open tab',
  stopped: 'Sharing stopped',
  expired: 'Sharing window expired',
};

function ParticipantCard({ share, now, isOwn }) {
  const roleLabel = share.role === 'chico' ? 'CHICOOO' : 'CHICAAAA';
  const statusText = STATUS_LABELS[share.status] || 'Hindi pa nag-share';
  const isLastKnown = share.status === 'last-known';
  const fix = share.fix;
  const ageText = fix ? formatRelativeAge(Math.min(fix.capturedAt, fix.receivedAt), now) : '';
  const accuracyKm =
    fix && Number.isFinite(fix.accuracyMeters)
      ? fix.accuracyMeters >= 1000
        ? `~${(fix.accuracyMeters / 1000).toFixed(1)} km accuracy`
        : `~${Math.round(fix.accuracyMeters)} m accuracy`
      : '';
  const distKm =
    fix ? haversineKm(fix.lat, fix.lng, DESTINATION.lat, DESTINATION.lng) : null;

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
        <span className={`dc-share-badge dc-share-badge--${share.status}`}>
          {statusText}
        </span>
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
              <dd>~{distKm.toFixed(1)} km straight-line</dd>
            </div>
          ) : null}
        </dl>
      ) : (
        <p className="dc-participant-empty">
          {share.status === 'waiting'
            ? 'Naka-on ang sharing window; naghihintay pa ng unang location fix.'
            : share.status === 'no-recent-update'
              ? 'Walang bagong update sa nakalipas na 30 minuto — tinanggal na ang lumang point.'
              : 'Walang naka-share na location ngayon.'}
        </p>
      )}
    </article>
  );
}

function JourneyPanelView({
  event = EVENT,
  journey,
  headingRef = null,
  headingLevel = 'h2',
  onGoToScene = null,
}) {
  const [artFailed, setArtFailed] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [acceptPrivateView, setAcceptPrivateView] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(240);
  const [notNowDismissed, setNotNowDismissed] = useState(false);

  const destinationTime = String(event.showtimeLabel || '2:45 PM PHT')
    .replace(/\s*PHT$/i, '')
    .trim();
  const destinationLine = `${event.venue} · ${event.cinema} · ${destinationTime}`;

  const handleSignIn = async e => {
    e.preventDefault();
    const trimmed = inviteCode.trim();
    if (!acceptPrivateView || !trimmed || journey.busy) return;
    await journey.signIn(trimmed);
    setInviteCode('');
  };

  const handleStartSharing = async () => {
    if (journey.busy) return;
    setNotNowDismissed(false);
    await journey.start(Number(durationMinutes));
  };

  const renderSceneJump = (sceneId, label, className = 'dc-btn dc-btn--gold-ghost') => {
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
  const partnerRoleLabel = journey.session?.role === 'chico' ? 'CHICAAAA' : 'CHICOOO';
  const ownEndTime = journey.session?.own?.expiresAt
    ? formatManilaTime(journey.session.own.expiresAt)
    : '';
  const needsManualResume =
    Boolean(journey.session?.own) &&
    !journey.watching &&
    ['needs-click', 'timeout', 'unavailable'].includes(journey.permissionState);

  const HeadingTag = headingLevel === 'h1' ? 'h1' : 'h2';

  return (
    <section
      id="journey"
      className="dc-section dc-journey-section"
      aria-labelledby="dc-journey-heading"
    >
      <div className="dc-container">
        <div className="dc-journey-intro-grid">
          <figure className={`dc-journey-figure${artFailed ? ' is-fallback' : ''}`}>
            {!artFailed ? (
              <picture className="dc-journey-picture">
                <source
                  media="(min-width: 768px)"
                  srcSet={CITYSCAPE_DESKTOP}
                  width={1672}
                  height={941}
                />
                <img
                  src={CITYSCAPE_MOBILE}
                  width={941}
                  height={941}
                  alt="Original emerald-and-gold architectural illustration of two bridges converging toward a sunlit citadel"
                  loading="lazy"
                  decoding="async"
                  className="dc-journey-img"
                  onError={() => setArtFailed(true)}
                />
              </picture>
            ) : (
              <div className="dc-journey-art-fallback" aria-hidden="true" />
            )}
            <div className="dc-journey-vignette" aria-hidden="true" />
            <figcaption className="dc-journey-caption">
              An imagined convergence — not a map.
            </figcaption>
          </figure>
        </div>

        <div className="dc-journey-card">
          <div className="dc-journey-card-head">
            <p className="dc-eyebrow dc-eyebrow--gold">TWO PEOPLE · PRIVATE ROOM</p>
            <HeadingTag
              id="dc-journey-heading"
              ref={headingRef}
              tabIndex={headingRef ? -1 : undefined}
              className="dc-section-title dc-journey-title"
            >
              OUR JOURNEY
            </HeadingTag>
            <p className="dc-journey-subtitle">Two people. One destination.</p>
          </div>

          <div className="dc-journey-destination" role="group" aria-label="Planned destination">
            <span className="dc-journey-dest-label">DESTINATION</span>
            <span className="dc-journey-dest-value">{destinationLine}</span>
          </div>

          {journey.error ? (
            <p className="dc-journey-alert" role="alert">
              {journey.error}
            </p>
          ) : null}

          {journey.capability === 'loading' ? (
            <div className="dc-journey-state-box" role="status">
              <p className="dc-journey-status-pill">
                <span className="dc-journey-status-dot" aria-hidden="true" />
                Checking private journey availability…
              </p>
              <p className="dc-journey-copy-text">
                The countdown and letter remain open while we check private sharing.
              </p>
              <div className="dc-journey-links">
                {renderSceneJump('clocks', 'Back to Clocks')}
                {renderSceneJump('letter', 'Read the Letter')}
              </div>
            </div>
          ) : null}

          {journey.capability === 'unavailable' ? (
            <div className="dc-journey-state-box">
              <p className="dc-journey-status-pill">
                <span className="dc-journey-status-dot" aria-hidden="true" />
                Private sharing is not ready yet.
              </p>
              <p className="dc-journey-copy-text">
                The countdown and letter are here for you. Location sharing will be optional once
                two verified accounts are connected.
              </p>
              <div className="dc-journey-links">
                <button type="button" className="dc-btn dc-btn--emerald" onClick={journey.retry}>
                  Retry
                </button>
                <Link to={event.plannerHref} className="dc-btn dc-btn--gold-ghost">
                  Movie Date Planner
                </Link>
                <a href={event.calendarHref} className="dc-btn dc-btn--gold-ghost">
                  Shared Date Calendar
                </a>
              </div>
            </div>
          ) : null}

          {journey.capability === 'ready' && !journey.session ? (
            <form className="dc-journey-signin" onSubmit={handleSignIn} noValidate>
              <p className="dc-journey-copy-text">
                Enter the separate one-time private invitation provided by Chico to open our
                private room. Never paste your invitation code in a public URL. Sign-in does not
                request GPS or start sharing.
              </p>

              <label className="dc-field" htmlFor="dc-invite-code">
                <span className="dc-field-label">Private invitation code</span>
                <input
                  id="dc-invite-code"
                  type="password"
                  autoComplete="one-time-code"
                  className="dc-input"
                  value={inviteCode}
                  onChange={e => setInviteCode(e.target.value)}
                  placeholder="Enter your one-time invitation code"
                  required
                />
              </label>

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

              <div className="dc-journey-links">
                <button
                  type="submit"
                  className="dc-btn dc-btn--emerald"
                  disabled={!acceptPrivateView || !inviteCode.trim() || journey.busy}
                >
                  {journey.busy ? 'Signing in…' : 'Sign In'}
                </button>
                {renderSceneJump('letter', 'Skip to Letter →')}
              </div>
            </form>
          ) : null}

          {journey.capability === 'ready' && journey.session ? (
            <div className="dc-journey-room">
              <div className="dc-room-topbar">
                <span className={`dc-identity-pill dc-identity-pill--${journey.session.role}`}>
                  <span
                    className={`dc-participant-glyph dc-participant-glyph--${journey.session.role}`}
                    aria-hidden="true"
                  />
                  Signed in as {ownRoleLabel}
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

              <div className="dc-disclosure-box">
                <p>
                  <strong>Optional sharing disclosure:</strong> Only {partnerRoleLabel} may view
                  your latest location, accuracy, and update time — no route history is stored.
                  Live updates run only while this page is visible and browser permission remains
                  granted, and resume automatically inside your chosen unexpired window.
                </p>
                <p>
                  Sharing ends automatically by December 23, 2026 at 11:59 PM PHT. On temporary
                  disconnection, a coarse (~1 km) <strong>LAST KNOWN — NOT LIVE</strong> point may
                  be shown for up to 30 minutes before removal. Tapping Stop Sharing or revoking
                  permission deletes your point immediately; if offline, remote removal finishes
                  once reconnected or within the 30-minute fallback expiry. Map roads are served
                  locally — no coordinates are sent to external map providers.
                </p>
              </div>

              {journey.session.own ? (
                <div className="dc-active-lease">
                  <div className="dc-active-lease-head">
                    <span className="dc-lease-time">
                      Sharing until <strong>{ownEndTime} PHT</strong>
                    </span>
                    <span className="dc-permission-pill">
                      {PERMISSION_LABELS[journey.permissionState] || 'Sharing active'}
                    </span>
                  </div>

                  <div className="dc-active-lease-actions">
                    <button
                      type="button"
                      className="dc-btn dc-btn--stop"
                      onClick={() => journey.stop()}
                      disabled={journey.busy}
                    >
                      STOP SHARING
                    </button>
                    {needsManualResume ? (
                      <button
                        type="button"
                        className="dc-btn dc-btn--emerald"
                        onClick={journey.resume}
                      >
                        Resume Sharing
                      </button>
                    ) : null}
                  </div>

                  <div
                    className="dc-checkin-group"
                    role="group"
                    aria-label="Optional self-reported check-in"
                  >
                    <span className="dc-checkin-heading">Optional check-in (self-reported)</span>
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
                </div>
              ) : (
                <div className="dc-consent-controls">
                  {notNowDismissed ? (
                    <p className="dc-not-now-note">
                      Okay lang po! Hindi naka-on ang location sharing mo — pwede mo pa ring
                      gamitin ang countdown, pass, at sulat kahit kailan.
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
                      className="dc-btn dc-btn--emerald"
                      onClick={handleStartSharing}
                      disabled={journey.busy}
                    >
                      {journey.busy ? 'Starting…' : 'SHARE MY LOCATION'}
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn--gold-ghost"
                      onClick={() => setNotNowDismissed(true)}
                    >
                      NOT NOW
                    </button>
                  </div>
                </div>
              )}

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

              <Suspense
                fallback={
                  <div className="dc-map-fallback" role="status">
                    <p className="dc-map-fallback-copy">Loading interactive regional map…</p>
                  </div>
                }
              >
                <JourneyMap shares={journey.shares} now={journey.now} />
              </Suspense>

              <div className="dc-journey-links">
                <Link to={event.plannerHref} className="dc-btn dc-btn--gold-ghost">
                  Movie Date Planner
                </Link>
                <a href={event.calendarHref} className="dc-btn dc-btn--gold-ghost">
                  Shared Date Calendar
                </a>
                {renderSceneJump('letter', 'Continue to Letter →')}
              </div>
            </div>
          ) : null}
        </div>
      </div>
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

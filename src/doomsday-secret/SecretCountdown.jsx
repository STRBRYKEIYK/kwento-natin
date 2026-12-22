import { LOCKED_COPY, SAFE_ART, pad2 } from './public-config.js';

export default function SecretCountdown({ status, verifyingBoundary, remaining }) {
  const showDays = remaining.days > 0;
  const pct = Math.round(Math.min(1, Math.max(0, remaining.progressRatio)) * 100);

  let badgeText = 'Verified Philippine time';
  let badgeTone = 'verified';
  if (status === 'checking' || verifyingBoundary) {
    badgeText = 'Verifying reveal time…';
    badgeTone = 'verifying';
  } else if (status === 'unverified') {
    badgeText = 'Offline — time unverified';
    badgeTone = 'offline';
  } else if (status === 'ready') {
    badgeText = 'Unlocked · 2:00 PM PHT reached';
    badgeTone = 'ready';
  }

  const timerAria =
    status === 'ready'
      ? 'Reveal time reached. Ready to open.'
      : status === 'unverified'
        ? 'Countdown paused while verifying Philippine time'
        : `Countdown to ${LOCKED_COPY.unlockDateLine}`;

  const metalSrc = status === 'ready' ? SAFE_ART.imperialMetal : SAFE_ART.classicMetal;

  return (
    <div className={`ds-countdown ds-countdown--${status}`} role="region" aria-label="Reveal countdown">
      <img src={metalSrc} alt="" className="ds-countdown-metal" aria-hidden="true" loading="eager" decoding="async" />
      <div className="ds-countdown-rivets" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="ds-countdown-inner">
        <div className="ds-countdown-head">
          <span className="ds-countdown-kicker">AVENGERS: DOOMSDAY · SECRET UNLOCK</span>
          <span className={`ds-verify-pill ds-verify-pill--${badgeTone}`}>
            <span className="ds-verify-dot" aria-hidden="true" />
            {badgeText}
          </span>
        </div>

        <p className="ds-countdown-target">{LOCKED_COPY.unlockDateLine}</p>

        <div className="ds-digits" role="timer" aria-live="off" aria-label={timerAria}>
          {showDays ? (
            <>
              <div className="ds-unit">
                <span className="ds-num">{pad2(remaining.days)}</span>
                <span className="ds-lbl">{remaining.days === 1 ? 'DAY' : 'DAYS'}</span>
              </div>
              <span className="ds-sep" aria-hidden="true">:</span>
            </>
          ) : null}
          <div className="ds-unit">
            <span className="ds-num">{pad2(remaining.hours)}</span>
            <span className="ds-lbl">HOURS</span>
          </div>
          <span className="ds-sep" aria-hidden="true">:</span>
          <div className="ds-unit">
            <span className="ds-num">{pad2(remaining.minutes)}</span>
            <span className="ds-lbl">MINUTES</span>
          </div>
          <span className="ds-sep" aria-hidden="true">:</span>
          <div className="ds-unit">
            <span className="ds-num">{pad2(remaining.seconds)}</span>
            <span className="ds-lbl">SECONDS</span>
          </div>
        </div>

        <div className="ds-progress-track" aria-hidden="true">
          <div className="ds-progress-fill" style={{ width: `${status === 'ready' ? 100 : pct}%` }} />
        </div>
      </div>
    </div>
  );
}

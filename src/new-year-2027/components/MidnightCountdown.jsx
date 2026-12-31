import { EXPERIENCE_CONFIG } from '../config/experienceConfig.js';
import { padTwo } from '../state/experienceStateMachine.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { FinalTenSeconds } from './FinalTenSeconds.jsx';

export function MidnightCountdown() {
  const {
    countdown,
    timeSource,
    isUnlocked,
    replayMidnightTransition,
    scrollToAct,
    shouldShowFinalTenOverlay,
    shouldShowFinalTenBanner,
    optInFinalTen,
    dismissFinalTen,
  } = useExperience();

  const mood = isUnlocked
    ? 'post'
    : countdown.isFinalMinute
      ? 'final-minute'
      : countdown.isFinalFiveMinutes
        ? 'final-five'
        : 'calm';

  const units = [
    ...(countdown.days > 0 ? [{ label: 'Days', value: padTwo(countdown.days) }] : []),
    { label: 'Hours', value: padTwo(countdown.hours) },
    { label: 'Minutes', value: padTwo(countdown.minutes) },
    { label: 'Seconds', value: padTwo(countdown.seconds) },
  ];

  return (
    <section
      id="ny27-act-5"
      className={`ny27-act ny27-act-countdown is-${mood}`}
      aria-labelledby="ny27-countdown-heading"
    >
      <div className="ny27-countdown__horizon" aria-hidden="true" />
      <div className="ny27-container ny27-countdown__inner">
        <p className="ny27-eyebrow">Act V · January 1, 2027 · 12:00 AM PHT</p>
        <h2 id="ny27-countdown-heading" className="ny27-heading">
          {isUnlocked ? 'Midnight Has Arrived' : 'The Midnight Countdown'}
        </h2>

        {!isUnlocked ? (
          <>
            <div className="ny27-clock-grid" role="timer" aria-live="off" aria-label="Time remaining until January 1, 2027 midnight Philippine Standard Time">
              {units.map((unit, idx) => (
                <div key={unit.label} className="ny27-clock-cell">
                  <span className="ny27-clock-cell__digit">{unit.value}</span>
                  <span className="ny27-clock-cell__label">{unit.label}</span>
                  {idx < units.length - 1 ? <span className="ny27-clock-cell__sep" aria-hidden="true">:</span> : null}
                </div>
              ))}
            </div>

            {countdown.isFinalMinute ? (
              <p className="ny27-countdown__intimacy">
                The final minute of a year I will always remember.
              </p>
            ) : countdown.isFinalFiveMinutes ? (
              <p className="ny27-countdown__intimacy">
                A little more time, my love. Another beautiful chapter is waiting for us.
              </p>
            ) : (
              <p className="ny27-lead">
                Anchored to {EXPERIENCE_CONFIG.timezoneLabel}. When this clock reaches zero, our 2026→2027 transition and first letter of 2027 will unlock.
              </p>
            )}

            <p className="ny27-clock-source">
              {timeSource === 'server'
                ? 'Synced with Philippine time server'
                : timeSource === 'preview'
                  ? 'Development preview clock'
                  : 'Using your device clock (UTC+08:00 target)'}
            </p>
          </>
        ) : (
          <div className="ny27-post-midnight">
            <p className="ny27-post-midnight__badge">January 1, 2027 · 12:00 AM PHT</p>
            <p className="ny27-countdown__intimacy">
              Happy New Year, my love. Your first love letter of 2027 is now waiting below.
            </p>
            <div className="ny27-post-midnight__actions">
              <button type="button" className="ny27-btn ny27-btn--gold" onClick={() => scrollToAct('act-7')}>
                Open my 12:00 AM letter
              </button>
              <button type="button" className="ny27-btn ny27-btn--ghost" onClick={replayMidnightTransition}>
                Replay midnight transition
              </button>
            </div>
          </div>
        )}
      </div>

      {shouldShowFinalTenBanner ? (
        <div className="ny27-final-ten-banner" role="status">
          <span>Final {countdown.totalSeconds} seconds until 2027</span>
          <button type="button" className="ny27-btn ny27-btn--gold ny27-btn--sm" onClick={optInFinalTen}>
            Join countdown
          </button>
          <button type="button" className="ny27-btn ny27-btn--link ny27-btn--sm" onClick={dismissFinalTen}>
            Keep reading
          </button>
        </div>
      ) : null}

      {shouldShowFinalTenOverlay ? (
        <FinalTenSeconds seconds={countdown.totalSeconds} onDismiss={dismissFinalTen} />
      ) : null}
    </section>
  );
}

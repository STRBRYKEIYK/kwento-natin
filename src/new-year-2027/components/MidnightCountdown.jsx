import { AnimatePresence, motion } from 'framer-motion';
import { EXPERIENCE_CONFIG } from '../config/experienceConfig.js';
import { padTwo } from '../state/experienceStateMachine.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { FinalTenSeconds } from './FinalTenSeconds.jsx';

function ClockChamber({ label, value, showSep, reducedMotion }) {
  return (
    <div className="ny27-clock-cell">
      <div className="ny27-clock-cell__box">
        <span className="ny27-clock-cell__glint" aria-hidden="true" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            className="ny27-clock-cell__digit"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="ny27-clock-cell__label">{label}</span>
      {showSep ? <span className="ny27-clock-cell__sep" aria-hidden="true">:</span> : null}
    </div>
  );
}

export function MidnightCountdown() {
  const {
    countdown,
    timeSource,
    isUnlocked,
    replayMidnightTransition,
    replayMode,
    replayRemainingSec,
    replayRemainingMs,
    startCountdownReplay,
    jumpReplayToFinalTen,
    stopCountdownReplay,
    scrollToAct,
    shouldShowFinalTenOverlay,
    shouldShowFinalTenBanner,
    isReplayTenOverlay,
    optInFinalTen,
    dismissFinalTen,
    performance,
  } = useExperience();

  const isReplayingMinute = replayMode === 'final-minute';
  const mood = isReplayingMinute
    ? 'final-minute'
    : isUnlocked
      ? 'post'
      : countdown.isFinalMinute
        ? 'final-minute'
        : countdown.isFinalFiveMinutes
          ? 'final-five'
          : 'calm';

  const units = isReplayingMinute
    ? [
        { label: 'Hours', value: '00' },
        { label: 'Minutes', value: padTwo(Math.floor(replayRemainingSec / 60)) },
        { label: 'Seconds', value: padTwo(replayRemainingSec % 60) },
      ]
    : [
        ...(countdown.days > 0 ? [{ label: 'Days', value: padTwo(countdown.days) }] : []),
        { label: 'Hours', value: padTwo(countdown.hours) },
        { label: 'Minutes', value: padTwo(countdown.minutes) },
        { label: 'Seconds', value: padTwo(countdown.seconds) },
      ];

  const showClockFace = !isUnlocked || isReplayingMinute;

  return (
    <section
      id="ny27-act-5"
      className={`ny27-act ny27-act-countdown is-${mood}`}
      aria-labelledby="ny27-countdown-heading"
    >
      <div className="ny27-countdown__horizon" aria-hidden="true" />
      <div className="ny27-countdown__arc" aria-hidden="true" />
      <div className="ny27-container ny27-countdown__inner">
        <p className="ny27-eyebrow">Act V · January 1, 2027 · 12:00 AM PHT</p>
        <h2 id="ny27-countdown-heading" className="ny27-heading">
          {isReplayingMinute
            ? 'Replaying Our Final Minute'
            : isUnlocked
              ? 'Midnight Has Arrived'
              : 'The Midnight Countdown'}
        </h2>

        {showClockFace ? (
          <>
            <div className="ny27-clock-frame">
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--tl" aria-hidden="true" />
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--tr" aria-hidden="true" />
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--bl" aria-hidden="true" />
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--br" aria-hidden="true" />
              <div
                className="ny27-clock-grid"
                role="timer"
                aria-live="off"
                aria-label={isReplayingMinute
                  ? 'Replaying final minute countdown to 2027'
                  : 'Time remaining until January 1, 2027 midnight Philippine Standard Time'}
              >
                {units.map((unit, idx) => (
                  <ClockChamber
                    key={unit.label}
                    label={unit.label}
                    value={unit.value}
                    showSep={idx < units.length - 1}
                    reducedMotion={performance.reducedMotion}
                  />
                ))}
              </div>
            </div>

            {isReplayingMinute ? (
              <>
                <p className="ny27-countdown__intimacy">
                  Replaying the final minute of a year I will always remember.
                </p>
                <div className="ny27-replay-bar">
                  <button type="button" className="ny27-btn ny27-btn--gold ny27-btn--sm" onClick={jumpReplayToFinalTen}>
                    Jump to final 10s
                  </button>
                  <button type="button" className="ny27-btn ny27-btn--ghost ny27-btn--sm" onClick={stopCountdownReplay}>
                    Exit replay
                  </button>
                </div>
              </>
            ) : countdown.isFinalMinute ? (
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
              {isReplayingMinute
                ? 'Countdown replay active · Flows into midnight transition at 00:00'
                : timeSource === 'server'
                  ? 'Synced with Philippine time server'
                  : timeSource === 'preview'
                    ? 'Development preview clock'
                    : 'Using your device clock (UTC+08:00 target)'}
            </p>
          </>
        ) : (
          <div className="ny27-post-midnight">
            <div className="ny27-clock-frame ny27-clock-frame--arrived">
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--tl" aria-hidden="true" />
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--tr" aria-hidden="true" />
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--bl" aria-hidden="true" />
              <span className="ny27-clock-frame__corner ny27-clock-frame__corner--br" aria-hidden="true" />
              <div className="ny27-clock-grid" aria-label="Midnight reached at 00:00:00">
                <ClockChamber label="Hours" value="00" showSep reducedMotion={performance.reducedMotion} />
                <ClockChamber label="Minutes" value="00" showSep reducedMotion={performance.reducedMotion} />
                <ClockChamber label="Seconds" value="00" showSep={false} reducedMotion={performance.reducedMotion} />
              </div>
              <p className="ny27-post-midnight__badge">January 1, 2027 · 12:00 AM PHT · Midnight Reached</p>
            </div>

            <p className="ny27-countdown__intimacy">
              Happy New Year, my love. Relive our final countdown anytime, or open your first letter of 2027 below.
            </p>

            <div className="ny27-post-midnight__actions">
              <button type="button" className="ny27-btn ny27-btn--gold ny27-btn--lg" onClick={() => startCountdownReplay(10)}>
                Replay 10s Countdown → Midnight
              </button>
              <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => startCountdownReplay(60)}>
                Replay 1-Minute Clock
              </button>
              <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => scrollToAct('act-7')}>
                Open my 12:00 AM letter
              </button>
              <button type="button" className="ny27-btn ny27-btn--link" onClick={replayMidnightTransition}>
                Replay star morph only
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
        <FinalTenSeconds
          seconds={isReplayTenOverlay ? replayRemainingSec : countdown.totalSeconds}
          remainingMs={isReplayTenOverlay ? replayRemainingMs : countdown.remainingMs}
          isReplay={isReplayTenOverlay}
          onDismiss={dismissFinalTen}
        />
      ) : null}
    </section>
  );
}

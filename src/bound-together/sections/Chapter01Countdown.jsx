import { motion } from 'framer-motion';
import { WaxSealEnvelope } from '../components/WaxSealEnvelope.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';
import { pad2 } from '../utils/timeFormat.js';

export function Chapter01Countdown({ countdown, journey }) {
  const c = STORY_CONTENT.chapter01;
  const units = [
    ...(countdown.showDays ? [{ key: 'days', value: pad2(countdown.days), label: 'Days' }] : []),
    { key: 'hours', value: pad2(countdown.hours), label: 'Hours' },
    { key: 'minutes', value: pad2(countdown.minutes), label: 'Minutes' },
    { key: 'seconds', value: pad2(countdown.seconds), label: 'Seconds' },
  ];
  const progressPercent = Math.round((journey?.progressRatio ?? 0) * 1000) / 10;

  return (
    <section className="bt-countdown" aria-labelledby="bt-countdown-heading">
      <div className="bt-countdown__ambient" aria-hidden="true" />
      <div className="bt-countdown__grain" aria-hidden="true" />

      <motion.div
        className="bt-countdown__inner"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="bt-eyebrow bt-countdown__eyebrow">{c.eyebrow}</p>

        <div className="bt-countdown__envelope-wrap">
          <WaxSealEnvelope
            stage="sealed"
            showTitleReveal={false}
            monogram={c.sealMonogram}
            label={c.envelopeLabel}
          />
        </div>

        <h1 id="bt-countdown-heading" className="bt-countdown__greeting">
          “{c.headline}”
        </h1>
        <p className="bt-countdown__message">“{c.message}”</p>

        <div
          className={`bt-timer ${countdown.showDays ? 'has-days' : ''}`}
          role="timer"
          aria-live="off"
          aria-label="Countdown until 11:11 PM Philippine Standard Time"
        >
          {units.map((unit, idx) => (
            <div className="bt-timer__cell" key={unit.key}>
              <span className="bt-timer__value">{unit.value}</span>
              <span className="bt-timer__label">{unit.label}</span>
              {idx < units.length - 1 ? (
                <span className="bt-timer__colon" aria-hidden="true">
                  :
                </span>
              ) : null}
            </div>
          ))}
        </div>

        <div className="bt-journey" aria-hidden="true">
          <div className="bt-journey__track">
            <span className="bt-journey__fill" style={{ width: `${progressPercent}%` }} />
            <span className="bt-journey__dot" style={{ left: `${progressPercent}%` }} />
          </div>
          <div className="bt-journey__labels">
            <span>{c.journeyStartLabel}</span>
            <span>{c.journeyEndLabel}</span>
          </div>
        </div>

        <p className="bt-countdown__closing">“{c.closing}”</p>
        <p className="bt-countdown__footnote">{c.footnote}</p>
      </motion.div>
    </section>
  );
}

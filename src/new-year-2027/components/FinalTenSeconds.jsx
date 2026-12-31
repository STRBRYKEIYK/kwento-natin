import { motion, AnimatePresence } from 'framer-motion';

const RING_RADIUS = 116;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function FinalTenSeconds({ seconds, remainingMs, isReplay = false, onDismiss }) {
  const display = Math.max(1, Math.min(10, seconds));
  const safeMs = Number.isFinite(remainingMs) ? remainingMs : display * 1000;
  const fraction = Math.max(0, Math.min(1, safeMs / 10_000));
  const dashOffset = RING_CIRCUMFERENCE * (1 - fraction);

  return (
    <div
      className="ny27-ten-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={isReplay ? 'Replaying final ten seconds countdown' : 'Final ten seconds countdown'}
    >
      <div className="ny27-ten-overlay__halo" aria-hidden="true" />
      <div className="ny27-ten-overlay__inner">
        <p className="ny27-eyebrow">
          {isReplay ? 'Replaying Midnight Countdown' : 'Stepping into 2027'}
        </p>

        <div className="ny27-ten-ring-wrap">
          <svg className="ny27-ten-ring" viewBox="0 0 260 260" aria-hidden="true">
            <defs>
              <linearGradient id="ny27-ring-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff1d6" />
                <stop offset="50%" stopColor="#e9be83" />
                <stop offset="100%" stopColor="#c98b96" />
              </linearGradient>
            </defs>
            <circle
              cx="130"
              cy="130"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(233,190,131,0.16)"
              strokeWidth="2.5"
            />
            <circle
              cx="130"
              cy="130"
              r={RING_RADIUS}
              fill="none"
              stroke="url(#ny27-ring-gold)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 130 130)"
            />
          </svg>

          <AnimatePresence mode="wait">
            <motion.div
              key={display}
              className="ny27-ten-overlay__digit"
              initial={{ opacity: 0, scale: 0.84 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.12 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              {display}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="ny27-ten-overlay__years" aria-hidden="true">2026 &nbsp;···&nbsp; 2027</p>
        <p className="ny27-ten-overlay__caption">With you, my love.</p>
        <button type="button" className="ny27-btn ny27-btn--ghost ny27-btn--sm" onClick={onDismiss}>
          {isReplay ? 'Exit replay' : 'Postpone overlay'}
        </button>
      </div>
    </div>
  );
}

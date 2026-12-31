import { motion, AnimatePresence } from 'framer-motion';

export function FinalTenSeconds({ seconds, onDismiss }) {
  const display = Math.max(1, Math.min(10, seconds));

  return (
    <div className="ny27-ten-overlay" role="dialog" aria-modal="true" aria-label="Final ten seconds countdown">
      <div className="ny27-ten-overlay__inner">
        <p className="ny27-eyebrow">Stepping into 2027</p>
        <AnimatePresence mode="wait">
          <motion.div
            key={display}
            className="ny27-ten-overlay__digit"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            {display}
          </motion.div>
        </AnimatePresence>
        <p className="ny27-ten-overlay__caption">With you, my love.</p>
        <button type="button" className="ny27-btn ny27-btn--link" onClick={onDismiss}>
          Postpone overlay
        </button>
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';

/**
 * Tactile obsidian-charcoal envelope with champagne-gold inner lining and wax seal.
 *
 * `stage`:
 *   - 'sealed'   : intact envelope & champagne-gold 11:11 wax seal (Stage One)
 *   - 'breaking' : wax seal fractures into two halves with a warm gold flash
 *   - 'opened'   : top flap unfolds and warm ivory card rises smoothly
 *
 * `showTitleReveal` MUST remain `false` during Stage One so the reveal title
 * never enters the DOM prior to 11:11 PM PST.
 */
export function WaxSealEnvelope({
  stage = 'sealed',
  showTitleReveal = false,
  monogram = '11:11',
  label = 'For Chica',
  compact = false,
}) {
  const isBreaking = stage === 'breaking';
  const isOpened = stage === 'opened';
  const sealParted = isBreaking || isOpened;

  return (
    <div
      className={`bt-envelope bt-envelope--${stage} ${isOpened ? 'is-opened' : 'is-sealed'} ${compact ? 'is-compact' : ''}`}
      aria-hidden="true"
    >
      <div className="bt-envelope__glow" />
      <div className="bt-envelope__body">
        <div className="bt-envelope__liner" />

        {/* Inner ivory card — completely neutral unless Stage Two title reveal is enabled */}
        {showTitleReveal ? (
          <motion.div
            className="bt-envelope__card"
            initial={false}
            animate={
              isOpened
                ? { y: compact ? '-48%' : '-54%', opacity: 1, scale: 1 }
                : { y: '6%', opacity: 0.92, scale: 0.96 }
            }
            transition={{ duration: 1.05, delay: isOpened ? 0.18 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="bt-envelope__card-eyebrow">11:11 PM</span>
            <span className="bt-envelope__card-title">{label}</span>
            <span className="bt-envelope__card-rule" />
            <span className="bt-envelope__card-sub">Bound Together by Faith</span>
          </motion.div>
        ) : null}

        {/* Bottom and side triangular folds */}
        <div className="bt-envelope__fold-left" />
        <div className="bt-envelope__fold-right" />
        <div className="bt-envelope__fold-bottom" />

        {/* Top flap that unfolds smoothly in Stage Two */}
        <motion.div
          className="bt-envelope__flap"
          initial={false}
          animate={{ rotateX: isOpened ? 178 : 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Hairline champagne glow emitted as the seal cracks */}
        <motion.div
          className="bt-envelope__crack-glow"
          initial={false}
          animate={
            isBreaking
              ? { opacity: [0, 0.95, 0], scale: [0.6, 1.45, 1.85] }
              : { opacity: 0, scale: 0.6 }
          }
          transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Two-part wax seal that splits cleanly when breaking */}
        <div className="bt-envelope__seal-wrap">
          <motion.div
            className="bt-envelope__seal bt-envelope__seal-half bt-envelope__seal-half--left"
            initial={false}
            animate={
              sealParted
                ? { x: -24, y: -12, rotate: -18, opacity: 0, scale: 0.86 }
                : { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="bt-envelope__seal-ring" />
            <span className="bt-envelope__seal-text">{monogram}</span>
          </motion.div>

          <motion.div
            className="bt-envelope__seal bt-envelope__seal-half bt-envelope__seal-half--right"
            initial={false}
            animate={
              sealParted
                ? { x: 24, y: -8, rotate: 16, opacity: 0, scale: 0.86 }
                : { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="bt-envelope__seal-ring" />
            <span className="bt-envelope__seal-text">{monogram}</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';

/**
 * Deep forest-green linen envelope with antique-gold inner lining
 * and an embossed 11:11 wax seal that fractures and unfolds on tap.
 */
export function VintageEnvelope({
  stage = 'sealed',
  onOpen,
  toLabel = 'PARA KAY CHICA',
  fromLabel = 'MULA SA CHICOOO MO · DEC 27, 2026',
  cardTitle = 'LIHAM NG PASASALAMAT',
  cardSubtitle = 'KABANATA ISA · DECEMBER 27, 2026',
}) {
  const isBreaking = stage === 'breaking';
  const isOpened = stage === 'opened';
  const sealParted = isBreaking || isOpened;

  const handleClick = () => {
    if (stage === 'sealed' && typeof onOpen === 'function') {
      onOpen();
    }
  };

  return (
    <div className={`lt-envelope-wrap ${isOpened ? 'is-opened' : ''}`}>
      <button
        type="button"
        className={`lt-envelope lt-envelope--${stage}`}
        onClick={handleClick}
        aria-expanded={isOpened}
        aria-label={
          isOpened
            ? 'Opened envelope addressed to Chica'
            : 'Open the sealed envelope addressed to Chica'
        }
        disabled={isBreaking}
      >
        <span className="lt-envelope__glow" aria-hidden="true" />

        <span className="lt-envelope__body" aria-hidden="true">
          <span className="lt-envelope__liner" />

          <motion.span
            className="lt-envelope__card"
            initial={false}
            animate={
              isOpened
                ? { y: '-44%', opacity: 1, scale: 1 }
                : { y: '8%', opacity: 0.9, scale: 0.96 }
            }
            transition={{ duration: 0.95, delay: isOpened ? 0.14 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="lt-envelope__card-eyebrow">11:11 PM</span>
            <span className="lt-envelope__card-title">{cardTitle}</span>
            <span className="lt-envelope__card-rule" />
            <span className="lt-envelope__card-sub">{cardSubtitle}</span>
          </motion.span>

          <span className="lt-envelope__fold-left" />
          <span className="lt-envelope__fold-right" />
          <span className="lt-envelope__fold-bottom" />

          <span className="lt-envelope__address">
            <span className="lt-envelope__to">{toLabel}</span>
            <span className="lt-envelope__from">{fromLabel}</span>
          </span>

          <motion.span
            className="lt-envelope__flap"
            initial={false}
            animate={{ rotateX: isOpened ? 176 : 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.span
            className="lt-envelope__crack-glow"
            initial={false}
            animate={
              isBreaking
                ? { opacity: [0, 0.95, 0], scale: [0.65, 1.4, 1.8] }
                : { opacity: 0, scale: 0.65 }
            }
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          />

          <span className="lt-envelope__seal-wrap">
            <motion.span
              className="lt-envelope__seal lt-envelope__seal--left"
              initial={false}
              animate={
                sealParted
                  ? { x: -24, y: -12, rotate: -16, opacity: 0, scale: 0.86 }
                  : { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
              }
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="lt-envelope__seal-ring" />
              <span className="lt-envelope__seal-text">11:11</span>
            </motion.span>

            <motion.span
              className="lt-envelope__seal lt-envelope__seal--right"
              initial={false}
              animate={
                sealParted
                  ? { x: 24, y: -8, rotate: 16, opacity: 0, scale: 0.86 }
                  : { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
              }
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="lt-envelope__seal-ring" />
              <span className="lt-envelope__seal-text">11:11</span>
            </motion.span>
          </span>
        </span>
      </button>
    </div>
  );
}

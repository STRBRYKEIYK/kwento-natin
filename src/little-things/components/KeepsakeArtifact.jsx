import { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Interactive scrapbook keepsake with six distinct physical artifact styles.
 * Supports optional secondary photo toggling for multi-shot keepsakes.
 * Tapping flips it to reveal the handwritten note on the back; "Inspect closer"
 * opens the accessible photo & story modal.
 */
export function KeepsakeArtifact({ keepsake, index, onInspect }) {
  const [flipped, setFlipped] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);

  const hasAltPhoto = Boolean(keepsake.secondaryAsset);
  const activeAsset = hasAltPhoto && photoIndex === 1 ? keepsake.secondaryAsset : keepsake.asset;

  const toggleFlip = () => setFlipped(prev => !prev);
  const togglePhoto = event => {
    event.stopPropagation();
    setPhotoIndex(prev => (prev === 0 ? 1 : 0));
  };

  return (
    <motion.article
      className={`lt-artifact lt-artifact--${keepsake.artifactStyle} ${flipped ? 'is-flipped' : ''}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.62, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="lt-artifact__tape" aria-hidden="true" />

      <div className="lt-artifact__scene">
        <div className="lt-artifact__inner">
          {/* FRONT FACE */}
          <div className="lt-artifact__face lt-artifact__front">
            <div className="lt-artifact__meta">
              <span className="lt-artifact__stamp">{keepsake.stamp}</span>
              <span className="lt-artifact__num">NO. {keepsake.index}</span>
            </div>

            <div className="lt-artifact__media">
              <img
                src={activeAsset.src}
                width={activeAsset.width}
                height={activeAsset.height}
                alt={activeAsset.alt}
                className={activeAsset.fit === 'contain' ? 'is-contain' : undefined}
                style={activeAsset.objectPosition ? { objectPosition: activeAsset.objectPosition } : undefined}
                loading="lazy"
                decoding="async"
              />
              {hasAltPhoto ? (
                <button
                  type="button"
                  className="lt-artifact__photo-toggle"
                  onClick={togglePhoto}
                  aria-label={`IPALIT ANG LITRATO PARA SA ${keepsake.title} (${photoIndex + 1} SA 2)`}
                >
                  LITRATO {photoIndex + 1}/2 · SUNOD ↻
                </button>
              ) : null}
            </div>

            <div className="lt-artifact__caption">
              <h3 className="lt-artifact__title">{keepsake.title}</h3>
              <p className="lt-artifact__excerpt">{keepsake.shortCaption}</p>
              {keepsake.receiptMeta ? (
                <p className="lt-artifact__receipt-line">{keepsake.receiptMeta}</p>
              ) : null}
            </div>

            <div className="lt-artifact__actions">
              <button
                type="button"
                className="lt-btn-text"
                onClick={toggleFlip}
                aria-pressed={flipped}
              >
                BALIKTARIN ↻
              </button>
              <button
                type="button"
                className="lt-btn-outline"
                onClick={() => onInspect(index)}
                aria-label={`TINGNAN NANG MALAPITAN: ${keepsake.title}`}
              >
                TINGNAN
              </button>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="lt-artifact__face lt-artifact__back">
            <div className="lt-artifact__back-top">
              <span className="lt-artifact__stamp">{keepsake.detailTag}</span>
              <span className="lt-artifact__date">{keepsake.date}</span>
            </div>

            <div className="lt-artifact__back-body">
              <h3 className="lt-artifact__back-title">{keepsake.backTitle}</h3>
              <p className="lt-artifact__back-note">{keepsake.backNote}</p>
            </div>

            <div className="lt-artifact__actions">
              <button
                type="button"
                className="lt-btn-text"
                onClick={toggleFlip}
                aria-pressed={flipped}
              >
                ↺ BALIK SA LITRATO
              </button>
              <button
                type="button"
                className="lt-btn-outline"
                onClick={() => onInspect(index)}
                aria-label={`BUKSAN ANG BUONG LARAWAN: ${keepsake.title}`}
              >
                BUONG LARAWAN
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

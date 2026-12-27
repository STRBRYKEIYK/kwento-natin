import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function KeepsakeModal({ items, activeIndex, onClose, onSelectIndex }) {
  const closeRef = useRef(null);
  const previousFocusRef = useRef(null);
  const [shotIndex, setShotIndex] = useState(0);
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    setShotIndex(0);
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 20);

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && items.length > 1) {
        onSelectIndex((activeIndex + 1) % items.length);
      } else if (event.key === 'ArrowLeft' && items.length > 1) {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [activeIndex, isOpen, items.length, onClose, onSelectIndex]);

  const hasTwoShots = Boolean(current?.secondaryAsset);
  const activeAsset =
    hasTwoShots && shotIndex === 1 ? current.secondaryAsset : current?.asset;

  return (
    <AnimatePresence>
      {isOpen && current && activeAsset ? (
        <motion.div
          className="lt-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`ALAALA: ${current.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={event => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            className="lt-modal__panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="lt-modal__header">
              <span className="lt-modal__eyebrow">
                {current.stamp} · {activeIndex + 1} / {items.length}
              </span>
              <button
                ref={closeRef}
                type="button"
                className="lt-modal__close"
                onClick={onClose}
                aria-label="ISARA ANG LARAWAN"
              >
                ISARA ×
              </button>
            </div>

            <div className="lt-modal__media">
              <img
                src={activeAsset.src}
                width={activeAsset.width}
                height={activeAsset.height}
                alt={activeAsset.alt}
              />
            </div>

            {hasTwoShots ? (
              <div className="lt-modal__shots" role="tablist" aria-label="Choose photo">
                <button
                  type="button"
                  role="tab"
                  aria-selected={shotIndex === 0}
                  className={`lt-shot-pill ${shotIndex === 0 ? 'is-active' : ''}`}
                  onClick={() => setShotIndex(0)}
                >
                  {current.primaryLabel || 'LITRATO 1'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={shotIndex === 1}
                  className={`lt-shot-pill ${shotIndex === 1 ? 'is-active' : ''}`}
                  onClick={() => setShotIndex(1)}
                >
                  {current.secondaryLabel || 'LITRATO 2'}
                </button>
              </div>
            ) : null}

            <div className="lt-modal__content">
              <h3 className="lt-modal__title">{current.title}</h3>
              <p className="lt-modal__caption">{current.shortCaption}</p>
              <p className="lt-modal__note">{current.backNote}</p>
            </div>

            {items.length > 1 ? (
              <div className="lt-modal__nav">
                <button
                  type="button"
                  className="lt-btn-outline"
                  onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
                >
                  ← NAKARAAN
                </button>
                <button
                  type="button"
                  className="lt-btn-outline"
                  onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
                >
                  SUSUNOD →
                </button>
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function PhotoLightbox({ photos, activeIndex, onClose, onSelectIndex }) {
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length;
  const current = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && photos.length > 1) {
        onSelectIndex((activeIndex + 1) % photos.length);
      } else if (event.key === 'ArrowLeft' && photos.length > 1) {
        onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [activeIndex, isOpen, onClose, onSelectIndex, photos.length]);

  return (
    <AnimatePresence>
      {isOpen && current ? (
        <motion.div
          className="bt-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Original bracelet photograph"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={event => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            className="bt-lightbox__panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bt-lightbox__header">
              <span className="bt-eyebrow">
                {current.tag} · {activeIndex + 1} / {photos.length}
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                className="bt-lightbox__close"
                onClick={onClose}
                aria-label="Close photograph viewer"
              >
                Close ×
              </button>
            </div>

            <div className="bt-lightbox__media">
              <img
                src={current.asset.src}
                width={current.asset.width}
                height={current.asset.height}
                alt={current.asset.alt}
                className="bt-lightbox__img"
              />
            </div>

            <div className="bt-lightbox__footer">
              <p className="bt-lightbox__caption">{current.caption}</p>
              {photos.length > 1 ? (
                <div className="bt-lightbox__nav">
                  <button
                    type="button"
                    className="bt-chip"
                    onClick={() => onSelectIndex((activeIndex - 1 + photos.length) % photos.length)}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className="bt-chip"
                    onClick={() => onSelectIndex((activeIndex + 1) % photos.length)}
                  >
                    Next →
                  </button>
                </div>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

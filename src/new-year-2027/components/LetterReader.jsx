import { useEffect } from 'react';
import { motion } from 'framer-motion';

export function LetterReader({
  eyebrow,
  title,
  salutation,
  paragraphs = [],
  closing,
  signature,
  featured = false,
  onClose,
}) {
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="ny27-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ny27-letter-reader-title"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.article
        className={`ny27-letter-sheet ${featured ? 'is-featured' : ''}`}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ny27-letter-sheet__header">
          <p className="ny27-letter-sheet__eyebrow">{eyebrow}</p>
          <button
            type="button"
            className="ny27-icon-close ny27-icon-close--paper"
            onClick={onClose}
            aria-label="Fold and close letter"
          >
            ×
          </button>
        </div>

        <h3 id="ny27-letter-reader-title" className="ny27-letter-sheet__title">{title}</h3>

        <div className="ny27-letter-sheet__body">
          {salutation ? <p className="ny27-letter-sheet__salutation">{salutation}</p> : null}
          {paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
          {closing ? <p className="ny27-letter-sheet__closing">{closing}</p> : null}
          {signature ? <p className="ny27-letter-sheet__signature">{signature}</p> : null}
        </div>

        <div className="ny27-letter-sheet__footer">
          <button type="button" className="ny27-btn ny27-btn--paper" onClick={onClose}>
            Fold letter back into envelope
          </button>
        </div>
      </motion.article>
    </div>
  );
}

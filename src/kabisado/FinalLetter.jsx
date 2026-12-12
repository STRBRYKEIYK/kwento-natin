import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FINAL_LETTER, KABISADO_META } from './content/scenes.js';
import { libraryHref } from '../pages/libraryData.js';

export function FinalLetter({ isModal = false, onClose, onReplay }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!isModal) return undefined;
    closeRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModal, onClose]);

  const sheet = (
    <motion.article
      className={`kb-letter-sheet ${isModal ? 'kb-letter-sheet--modal' : ''}`}
      aria-labelledby="kb-letter-heading"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 14 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="kb-letter-top">
        <span className="kb-letter-stamp">{FINAL_LETTER.stamp}</span>
        {isModal && onClose && (
          <button
            ref={closeRef}
            type="button"
            className="kb-letter-close"
            onClick={onClose}
            aria-label="Isara ang liham"
          >
            Isara ✕
          </button>
        )}
      </div>

      <header className="kb-letter-header">
        <div className="kb-letter-emblem" aria-hidden="true">
          <svg viewBox="0 0 64 24" className="kb-letter-ornament">
            <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            <circle cx="32" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="32" cy="12" r="1.4" fill="currentColor" />
            <line x1="42" y1="12" x2="62" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          </svg>
        </div>
        <h2 id="kb-letter-heading" className="kb-letter-title">
          {FINAL_LETTER.heading}
        </h2>
      </header>

      <div className="kb-letter-body">
        <p className="kb-letter-salutation">{FINAL_LETTER.salutation}</p>
        {FINAL_LETTER.paragraphs.map((paragraph, index) => (
          <p key={index} className="kb-letter-paragraph">
            {paragraph}
          </p>
        ))}
        <p className="kb-letter-signoff">{FINAL_LETTER.signoff}</p>
      </div>

      <footer className="kb-letter-footer">
        <p className="kb-letter-closing-line">“{KABISADO_META.closingLine}”</p>
        <div className="kb-letter-actions">
          {onReplay && (
            <button type="button" className="kb-btn kb-btn--ink" onClick={onReplay}>
              Ulitin mula sa simula
            </button>
          )}
          <Link to={libraryHref('/kabisado')} className="kb-btn kb-btn--ink-outline">
            Bumalik sa Library
          </Link>
        </div>
      </footer>
    </motion.article>
  );

  if (!isModal) return sheet;

  return (
    <div
      className="kb-letter-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kb-letter-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      {sheet}
    </div>
  );
}

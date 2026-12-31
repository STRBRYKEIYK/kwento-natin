import { Suspense, lazy, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BRACELET_CONFIG } from '../config/experienceConfig.js';
import { PolaroidGallery } from './PolaroidGallery.jsx';

const CapybaraLamp3D = lazy(() => import('./CapybaraLamp3D.jsx'));
const BraceletUnion3D = lazy(() =>
  import('../../bound-together/components/BraceletUnion3D.jsx').then(m => ({ default: m.BraceletUnion3D })),
);

export function MemoryDetail({ memory, onClose, onPrev, onNext }) {
  const [show3D, setShow3D] = useState(false);

  useEffect(() => {
    setShow3D(false);
  }, [memory.id]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  return (
    <div
      className="ny27-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ny27-memory-title"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className={`ny27-memory-modal ${memory.featured ? 'is-featured' : ''}`}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ny27-memory-modal__top">
          <div>
            <p className="ny27-eyebrow">Memory {memory.number} · {memory.dateLabel}</p>
            <h3 id="ny27-memory-title" className="ny27-memory-modal__title">{memory.title}</h3>
          </div>
          <button type="button" className="ny27-icon-close" onClick={onClose} aria-label="Return to constellation">
            ×
          </button>
        </div>

        <blockquote className="ny27-memory-modal__caption">
          “{memory.caption}”
        </blockquote>

        {/* Special memory-specific touches */}
        {memory.variant === 'beginnings' && memory.chatEchoes ? (
          <div className="ny27-echo-list" aria-label="Selected beginnings chat echoes">
            {memory.chatEchoes.map(echo => (
              <div key={echo.stamp} className="ny27-echo-item">
                <span className="ny27-echo-item__meta">{echo.stamp} · {echo.speaker}</span>
                <p>{echo.text}</p>
              </div>
            ))}
          </div>
        ) : null}

        {memory.variant === 'eleven-eleven' && memory.timestamps ? (
          <div className="ny27-1111-timeline" aria-label="11:11 tradition timestamps">
            {memory.timestamps.map(item => (
              <div key={`${item.date}-${item.time}`} className="ny27-1111-ticket">
                <span className="ny27-1111-ticket__time">{item.time}</span>
                <div>
                  <span className="ny27-1111-ticket__date">{item.date}</span>
                  <p>{item.note}</p>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {memory.variant === 'tulips' ? (
          <div className="ny27-petals-bar" aria-hidden="true">
            <span className="ny27-petal ny27-petal--a" />
            <span className="ny27-petal ny27-petal--b" />
            <span className="ny27-petal ny27-petal--c" />
            <span className="ny27-petal ny27-petal--d" />
          </div>
        ) : null}

        {memory.variant === 'capybaras' && memory.ownership ? (
          <div className="ny27-ownership-panel">
            <div className="ny27-ownership-grid">
              {memory.ownership.map(entry => (
                <div key={entry.plush} className="ny27-ownership-card">
                  <span className="ny27-ownership-card__plush">{entry.plush}</span>
                  <span className="ny27-ownership-card__owner">Belongs to {entry.owner}</span>
                  <p>{entry.note}</p>
                </div>
              ))}
            </div>
            <div className="ny27-3d-opt">
              {!show3D ? (
                <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => setShow3D(true)}>
                  View 3D capybaras under the lamp
                </button>
              ) : (
                <Suspense fallback={<p className="ny27-loader-text">Preparing our two capybaras…</p>}>
                  <CapybaraLamp3D />
                </Suspense>
              )}
            </div>
          </div>
        ) : null}

        {memory.variant === 'bracelets' && memory.assignments ? (
          <div className="ny27-ownership-panel">
            <div className="ny27-ownership-grid">
              {memory.assignments.map(item => (
                <div key={item.owner} className="ny27-ownership-card">
                  <span className="ny27-ownership-card__plush">{item.owner}</span>
                  <span className="ny27-ownership-card__owner">{item.reference}</span>
                  <p>“{item.verse}”</p>
                </div>
              ))}
            </div>
            <div className="ny27-3d-opt">
              {!show3D ? (
                <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => setShow3D(true)}>
                  Inspect matching bracelets in 3D
                </button>
              ) : (
                <Suspense fallback={<p className="ny27-loader-text">Loading matching bracelet models…</p>}>
                  <div className="ny27-bracelet-union-wrap">
                    <BraceletUnion3D
                      matthew={BRACELET_CONFIG.matthew}
                      philippians={BRACELET_CONFIG.philippians}
                    />
                  </div>
                </Suspense>
              )}
            </div>
          </div>
        ) : null}

        {memory.variant === 'alagang-chicaaa' ? (
          <div className="ny27-alaga-vignette">
            <div className="ny27-alaga-desk" aria-hidden="true">
              <div className="ny27-coffee-cup">
                <span className="ny27-coffee-cup__steam" />
                <span className="ny27-coffee-cup__rim" />
              </div>
              <div className="ny27-desk-phone">
                <span className="ny27-desk-phone__screen">On call · rest well ♡</span>
              </div>
            </div>
            <ul className="ny27-care-list">
              {memory.careHighlights?.map(line => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {memory.variant === 'ilocos' ? (
          <div className="ny27-ilocos-meta">
            <div className="ny27-tag-row">
              {memory.references?.map(tag => (
                <span key={tag} className="ny27-chip">{tag}</span>
              ))}
            </div>
            {memory.chatNote ? <p className="ny27-detail-note">{memory.chatNote}</p> : null}
          </div>
        ) : null}

        {memory.variant === 'dec-31' ? (
          <div className="ny27-dec31-special">
            <div className="ny27-paper-note ny27-paper-note--compact">
              <p>{memory.handwrittenNote}</p>
            </div>
            {memory.detailNote ? <p className="ny27-detail-note">{memory.detailNote}</p> : null}
          </div>
        ) : null}

        {memory.photos?.length ? <PolaroidGallery photos={memory.photos} /> : null}

        <div className="ny27-memory-modal__nav">
          <button type="button" className="ny27-btn ny27-btn--ghost" onClick={onPrev}>
            ← Previous
          </button>
          <button type="button" className="ny27-btn ny27-btn--link" onClick={onClose}>
            Return to constellation
          </button>
          <button type="button" className="ny27-btn ny27-btn--ghost" onClick={onNext}>
            Next →
          </button>
        </div>
      </motion.div>
    </div>
  );
}

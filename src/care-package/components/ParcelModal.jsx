import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function ParcelModal({
  chapter,
  chapterIndex,
  totalChapters,
  onClose,
  onPrevChapter,
  onNextChapter,
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const closeBtnRef = useRef(null);
  const lightboxCloseRef = useRef(null);
  const touchStartX = useRef(null);

  useEffect(() => {
    setPhotoIndex(0);
    setLightboxOpen(false);
  }, [chapter?.id]);

  useEffect(() => {
    if (!chapter) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (lightboxOpen) {
          setLightboxOpen(false);
          return;
        }
        onClose();
        return;
      }
      if (!chapter.photos.length) return;
      if (e.key === 'ArrowLeft') {
        setPhotoIndex((prev) => (prev - 1 + chapter.photos.length) % chapter.photos.length);
      } else if (e.key === 'ArrowRight') {
        setPhotoIndex((prev) => (prev + 1) % chapter.photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [chapter, lightboxOpen, onClose]);

  useEffect(() => {
    if (lightboxOpen) {
      lightboxCloseRef.current?.focus();
    }
  }, [lightboxOpen]);

  if (!chapter) return null;

  const photos = chapter.photos || [];
  const activePhoto = photos[photoIndex] || null;

  const prevPhoto = () => {
    if (!photos.length) return;
    setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const nextPhoto = () => {
    if (!photos.length) return;
    setPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || photos.length < 2) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 36) return;
    if (delta > 0) prevPhoto();
    else nextPhoto();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="cp-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          className={`cp-modal-sheet${chapter.isNamesake ? ' is-namesake' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cp-modal-title"
          initial={{ opacity: 0, y: 22, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <header className="cp-modal-head">
            <div className="cp-modal-head-meta">
              <span className="cp-modal-chip">PARCEL {chapter.number} / {String(totalChapters).padStart(2, '0')}</span>
              <span className="cp-modal-date">{chapter.dateLabel}</span>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              className="cp-close-btn"
              onClick={onClose}
              aria-label="Close parcel"
            >
              ✕
            </button>
          </header>

          <div className="cp-modal-scroll">
            <div className="cp-modal-title-block">
              <p className="cp-modal-kind">{chapter.kindLabel}</p>
              <h2 id="cp-modal-title" className="cp-modal-title">{chapter.title}</h2>
              <p className="cp-modal-origin">{chapter.origin}</p>
            </div>

            {chapter.isNamesake && (
              <div className="cp-namesake-banner">
                <span className="cp-namesake-quote">“ALAGANG CHICOOOO”</span>
                <p>
                  Not a new delivery—the moment you opened your box of saved care supplies and gave this entire archive its name.
                </p>
              </div>
            )}

            {/* Photo Polaroid Gallery */}
            <div
              className="cp-gallery-stage"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {activePhoto ? (
                <div className="cp-polaroid-frame">
                  <button
                    type="button"
                    className="cp-polaroid-zoom"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`View full size photo: ${activePhoto.caption}`}
                  >
                    <img
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      className="cp-polaroid-img"
                    />
                    <span className="cp-zoom-pill">Tap to enlarge</span>
                  </button>
                  <div className="cp-polaroid-caption">
                    <p>{activePhoto.caption}</p>
                    <span>{activePhoto.timestampLabel}</span>
                  </div>

                  {photos.length > 1 && (
                    <div className="cp-gallery-controls">
                      <button
                        type="button"
                        className="cp-gallery-nav"
                        onClick={prevPhoto}
                        aria-label="Previous photo"
                      >
                        ← Prev
                      </button>
                      <div className="cp-gallery-dots" role="tablist" aria-label="Select photo">
                        {photos.map((p, idx) => (
                          <button
                            key={p.id}
                            type="button"
                            role="tab"
                            aria-selected={idx === photoIndex}
                            aria-label={`Photo ${idx + 1} of ${photos.length}`}
                            className={`cp-dot${idx === photoIndex ? ' is-active' : ''}`}
                            onClick={() => setPhotoIndex(idx)}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        className="cp-gallery-nav"
                        onClick={nextPhoto}
                        aria-label="Next photo"
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="cp-missing-polaroid">
                  <span className="cp-missing-stamp">PHOTO ARCHIVE</span>
                  <p className="cp-missing-title">A little memory still to be added</p>
                  <p className="cp-missing-sub">{chapter.missingPhotoNote}</p>
                </div>
              )}

              {activePhoto && chapter.missingPhotoNote && (
                <p className="cp-partial-note">{chapter.missingPhotoNote}</p>
              )}
            </div>

            {chapter.stages && (
              <div className="cp-stages-grid">
                {chapter.stages.map((st) => (
                  <div key={st.label} className="cp-stage-card">
                    <span className="cp-stage-label">{st.label}</span>
                    <p>{st.text}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="cp-modal-details">
              <div className="cp-packing-slip">
                <h3>Inside This Parcel</h3>
                <ul>
                  {chapter.verifiedContents.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="cp-folded-letter">
                <span className="cp-letter-kicker">FROM CHICOOO</span>
                <p>{chapter.story}</p>
              </div>
            </div>

            <div className="cp-reactions-box">
              <h3>Real WhatsApp Moments</h3>
              <div className="cp-quotes-list">
                {chapter.quotes.map((q, idx) => (
                  <div
                    key={`${q.time}-${idx}`}
                    className={`cp-chat-bubble ${q.speaker === 'Chicaaa' ? 'is-chica' : 'is-chico'}`}
                  >
                    <div className="cp-chat-meta">
                      <span>{q.speaker}</span>
                      <span>{q.time}</span>
                    </div>
                    <p>“{q.text}”</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <footer className="cp-modal-foot">
            <button
              type="button"
              className="cp-foot-btn"
              onClick={onPrevChapter}
              disabled={chapterIndex <= 0}
            >
              ← Previous Parcel
            </button>
            <button
              type="button"
              className="cp-foot-btn"
              onClick={onNextChapter}
              disabled={chapterIndex >= totalChapters - 1}
            >
              Next Parcel →
            </button>
          </footer>
        </motion.div>

        {lightboxOpen && activePhoto && (
          <div
            className="cp-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Full size photograph"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
          >
            <button
              ref={lightboxCloseRef}
              type="button"
              className="cp-lightbox-close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo lightbox"
            >
              ✕ Close
            </button>
            <div className="cp-lightbox-content">
              <img src={activePhoto.src} alt={activePhoto.alt} />
              <p className="cp-lightbox-caption">
                {activePhoto.caption} · <span>{activePhoto.timestampLabel}</span>
              </p>
              {photos.length > 1 && (
                <div className="cp-lightbox-nav">
                  <button type="button" onClick={prevPhoto} aria-label="Previous photo">←</button>
                  <span>{photoIndex + 1} / {photos.length}</span>
                  <button type="button" onClick={nextPhoto} aria-label="Next photo">→</button>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

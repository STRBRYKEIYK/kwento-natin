import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STORY_CONTENT } from '../config/storyContent.js';

export function VintageSuitcase() {
  const { eyebrow, title, subtitle, bannerMessage, luggageTag, items } =
    STORY_CONTENT.chapterThree;
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(items[0].id);
  const [showAltStrip, setShowAltStrip] = useState(false);

  const selectedItem = items.find(item => item.id === selectedId) || items[0];

  const handleToggleSuitcase = () => {
    setIsOpen(prev => !prev);
  };

  const handleSelectItem = id => {
    setSelectedId(id);
    setShowAltStrip(false);
  };

  return (
    <section
      id="chapter-suitcase"
      className="lt-section lt-section--forest"
      aria-labelledby="lt-suitcase-title"
    >
      <div className="lt-shell">
        <div className="lt-section-head">
          <p className="lt-eyebrow">{eyebrow}</p>
          <h2 id="lt-suitcase-title" className="lt-section-title">
            {title}
          </h2>
          <p className="lt-section-subtitle">{subtitle}</p>
        </div>

        <div className={`lt-suitcase ${isOpen ? 'is-open' : 'is-closed'}`}>
          <div className="lt-suitcase__top-bar">
            <div className="lt-suitcase__handle" aria-hidden="true" />
            <span className="lt-luggage-tag" aria-label={`Luggage tag ${luggageTag}`}>
              <span className="lt-luggage-tag__hole" aria-hidden="true" />
              {luggageTag}
            </span>
          </div>

          <button
            type="button"
            className="lt-suitcase__latch-btn"
            onClick={handleToggleSuitcase}
            aria-expanded={isOpen}
            aria-controls="lt-suitcase-interior"
          >
            <span className="lt-brass-clasp" aria-hidden="true" />
            <span>{isOpen ? 'ISARA ANG MALETA' : 'BUKSAN ANG MALETA'}</span>
            <span className="lt-brass-clasp" aria-hidden="true" />
          </button>

          <AnimatePresence initial={false}>
            {isOpen ? (
              <motion.div
                id="lt-suitcase-interior"
                className="lt-suitcase__interior"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="lt-suitcase__grid" role="tablist" aria-label="Items packed in the suitcase">
                  {items.map(item => {
                    const active = item.id === selectedItem.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`lt-packed-item lt-packed-item--${item.position} ${active ? 'is-selected' : ''}`}
                        onClick={() => handleSelectItem(item.id)}
                      >
                        <span className="lt-packed-item__thumb">
                          <img
                            src={item.asset.src}
                            width={item.asset.width}
                            height={item.asset.height}
                            alt={item.asset.alt}
                            loading="lazy"
                            decoding="async"
                          />
                        </span>
                        <span className="lt-packed-item__meta">
                          <span className="lt-packed-item__tag">{item.tag}</span>
                          <span className="lt-packed-item__label">{item.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedItem.id}-${showAltStrip ? 'alt' : 'main'}`}
                    className="lt-packed-detail"
                    role="tabpanel"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="lt-packed-detail__photo">
                      <img
                        src={
                          showAltStrip && selectedItem.secondaryAsset
                            ? selectedItem.secondaryAsset.src
                            : selectedItem.asset.src
                        }
                        width={selectedItem.asset.width}
                        height={selectedItem.asset.height}
                        alt={
                          showAltStrip && selectedItem.secondaryAsset
                            ? selectedItem.secondaryAsset.alt
                            : selectedItem.asset.alt
                        }
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="lt-packed-detail__copy">
                      <p className="lt-packed-detail__tag">{selectedItem.tag}</p>
                      <h3 className="lt-packed-detail__title">{selectedItem.label}</h3>
                      <p className="lt-packed-detail__message">{selectedItem.message}</p>
                      {selectedItem.secondaryAsset ? (
                        <button
                          type="button"
                          className="lt-btn-outline lt-btn-outline--light"
                          onClick={() => setShowAltStrip(prev => !prev)}
                        >
                          {showAltStrip ? 'TINGNAN ANG AFTER-DATE STRIP' : 'SILIPIN ANG ISA PANG STRIP'}
                        </button>
                      ) : null}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            ) : (
              <div className="lt-suitcase__sealed-preview">
                <p>APAT NA MUNTING ALAALA ANG NAKATABI SA LOOB — PINDUTIN ANG MGA LOCK SA ITAAS PARA BUKSAN.</p>
                <div className="lt-suitcase__pills" aria-hidden="true">
                  {items.map(item => (
                    <span key={item.id}>{item.label}</span>
                  ))}
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

        <blockquote className="lt-banner-quote">
          <span className="lt-banner-quote__rule" aria-hidden="true" />
          <p>{bannerMessage}</p>
          <span className="lt-banner-quote__rule" aria-hidden="true" />
        </blockquote>
      </div>
    </section>
  );
}

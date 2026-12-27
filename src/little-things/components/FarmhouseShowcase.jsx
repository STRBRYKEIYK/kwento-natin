import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STORY_CONTENT } from '../config/storyContent.js';

export function FarmhouseShowcase() {
  const { eyebrow, title, conceptBadge, disclaimer, details, messages } =
    STORY_CONTENT.chapterFive;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeDetail = details[activeIndex] || details[0];

  return (
    <section
      id="chapter-farmhouse"
      className="lt-section lt-section--farmhouse"
      aria-labelledby="lt-farmhouse-title"
    >
      <div className="lt-shell">
        <div className="lt-section-head">
          <p className="lt-eyebrow">{eyebrow}</p>
          <h2 id="lt-farmhouse-title" className="lt-section-title lt-section-title--ink">
            {title}
          </h2>
          <p className="lt-concept-badge">{conceptBadge}</p>
          <p className="lt-concept-disclaimer">{disclaimer}</p>
        </div>

        <div className="lt-farmhouse-frame">
          <div className="lt-farmhouse-canvas">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeDetail.id}
                src={activeDetail.asset.src}
                width={activeDetail.asset.width}
                height={activeDetail.asset.height}
                alt={activeDetail.asset.alt}
                className="lt-farmhouse-img"
                initial={{ opacity: 0.25, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25, scale: 0.99 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                loading="lazy"
                decoding="async"
              />
            </AnimatePresence>
            <div className="lt-farmhouse-sunlight" aria-hidden="true" />
            <span className="lt-archival-plaque" aria-hidden="true">
              {conceptBadge} · Banna, Ilocos Norte
            </span>
          </div>

          <div className="lt-farmhouse-caption">
            <p className="lt-farmhouse-caption__label">{activeDetail.label}</p>
            <p className="lt-farmhouse-caption__text">{activeDetail.caption}</p>
          </div>

          <div className="lt-farmhouse-tabs" role="tablist" aria-label="Farmhouse dream details">
            {details.map((detail, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={detail.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`lt-farmhouse-tab ${active ? 'is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="lt-farmhouse-tab__num">0{idx + 1}</span>
                  <span>{detail.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lt-farmhouse-letter">
          {messages.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { STORY_CONTENT } from '../config/storyContent.js';
import { KeepsakeArtifact } from '../components/KeepsakeArtifact.jsx';
import { KeepsakeModal } from '../components/KeepsakeModal.jsx';
import { VintageSuitcase } from '../components/VintageSuitcase.jsx';
import { IlocosRoadtrip } from '../components/IlocosRoadtrip.jsx';
import { FarmhouseShowcase } from '../components/FarmhouseShowcase.jsx';

export default function ScrapbookJourney({ onReturnTop, onRevisitLetter }) {
  const [inspectIndex, setInspectIndex] = useState(null);
  const { chapterTwo, finalChapter } = STORY_CONTENT;

  return (
    <>
      {/* Chapter Two — The Little Memories of Today */}
      <section
        id="chapter-memories"
        className="lt-section lt-section--cream-alt"
        aria-labelledby="lt-memories-title"
      >
        <div className="lt-shell">
          <div className="lt-section-head">
            <p className="lt-eyebrow">{chapterTwo.eyebrow}</p>
            <h2 id="lt-memories-title" className="lt-section-title lt-section-title--ink">
              {chapterTwo.title}
            </h2>
            <p className="lt-section-subtitle lt-section-subtitle--ink">
              {chapterTwo.subtitle}
            </p>
          </div>

          <div className="lt-keepsakes-grid">
            {chapterTwo.keepsakes.map((keepsake, index) => (
              <KeepsakeArtifact
                key={keepsake.id}
                keepsake={keepsake}
                index={index}
                onInspect={setInspectIndex}
              />
            ))}
          </div>
        </div>
      </section>

      <KeepsakeModal
        items={chapterTwo.keepsakes}
        activeIndex={inspectIndex}
        onClose={() => setInspectIndex(null)}
        onSelectIndex={setInspectIndex}
      />

      {/* Chapter Three — Packing a Little Piece of You */}
      <VintageSuitcase />

      {/* Chapter Four — Three Days in Ilocos */}
      <IlocosRoadtrip />

      {/* Chapter Five — Our Little Farmhouse */}
      <FarmhouseShowcase />

      {/* Final Chapter — Tonight's Prayer */}
      <section
        id="chapter-prayer"
        className="lt-section lt-section--moonlit"
        aria-labelledby="lt-prayer-title"
      >
        <div className="lt-moon-backdrop" aria-hidden="true">
          <svg className="lt-moon-svg" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="46" fill="url(#lt-moon-halo)" />
            <path
              d="M72 28 A34 34 0 1 0 88 78 A28 28 0 1 1 72 28 Z"
              fill="#f3e6c7"
              fillOpacity="0.92"
            />
            <defs>
              <radialGradient id="lt-moon-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f3e6c7" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#f3e6c7" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>
          <span className="lt-star lt-star--1" />
          <span className="lt-star lt-star--2" />
          <span className="lt-star lt-star--3" />
          <span className="lt-star lt-star--4" />
          <span className="lt-star lt-star--5" />
          <span className="lt-star lt-star--6" />
        </div>

        <div className="lt-shell lt-prayer-shell">
          <motion.div
            className="lt-prayer-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="lt-eyebrow">{finalChapter.eyebrow}</p>
            <h2 id="lt-prayer-title" className="lt-section-title">
              {finalChapter.title}
            </h2>

            <div className="lt-prayer-rule" aria-hidden="true" />

            <div className="lt-prayer-body">
              {finalChapter.paragraphs.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>

            <p className="lt-prayer-declaration">{finalChapter.closingDeclaration}</p>

            <footer className="lt-prayer-signoff">
              <p className="lt-prayer-closing">{finalChapter.signoff}</p>
              <p className="lt-prayer-signature">{finalChapter.signature}</p>
            </footer>

            <div className="lt-end-nav">
              <button type="button" className="lt-btn-outline lt-btn-outline--light" onClick={onRevisitLetter}>
                BASAHIN ULIT ANG LIHAM
              </button>
              <button type="button" className="lt-btn-outline lt-btn-outline--light" onClick={onReturnTop}>
                BALIK SA 11:11 PM
              </button>
            </div>
          </motion.div>

          <p className="lt-colophon">
            THE LITTLE THINGS I KEEP · December 27, 2026 · 11:11 PM
          </p>
        </div>
      </section>
    </>
  );
}

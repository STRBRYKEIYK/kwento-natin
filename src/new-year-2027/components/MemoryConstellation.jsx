import { useState } from 'react';
import { motion } from 'framer-motion';
import { CONSTELLATION_EDGES, MEMORIES } from '../data/memoriesData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { MemoryDetail } from './MemoryDetail.jsx';

export function MemoryConstellation() {
  const { visitedMemories, markMemoryVisited, scrollToAct, audio, performance } = useExperience();
  const [selectedId, setSelectedId] = useState(null);

  const selectedIndex = MEMORIES.findIndex(m => m.id === selectedId);
  const selectedMemory = selectedIndex >= 0 ? MEMORIES[selectedIndex] : null;

  const openMemory = id => {
    audio.playPaperSound();
    markMemoryVisited(id);
    setSelectedId(id);
  };

  const memoryById = Object.fromEntries(MEMORIES.map(m => [m.id, m]));

  return (
    <section id="ny27-act-3" className="ny27-act ny27-act-constellation" aria-labelledby="ny27-constellation-heading">
      <div className="ny27-container">
        <div className="ny27-section-head">
          <p className="ny27-eyebrow">Act III · Our 2026 Sky</p>
          <h2 id="ny27-constellation-heading" className="ny27-heading">
            The Memory Constellation
          </h2>
          <p className="ny27-lead">
            Ten glowing keepsakes from 2026. Tap any star to step closer into the memory behind it.
          </p>
          <p className="ny27-progress-meta">
            {visitedMemories.length} of {MEMORIES.length} stars visited
          </p>
        </div>

        {/* Interactive Constellation Map */}
        <div className="ny27-constellation-stage" role="region" aria-label="Interactive memory constellation map">
          <svg
            viewBox="0 0 1000 460"
            preserveAspectRatio="none"
            className="ny27-constellation-svg"
            role="presentation"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="ny27-milky" cx="52%" cy="46%" r="58%">
                <stop offset="0%" stopColor="rgba(233,190,131,0.14)" />
                <stop offset="45%" stopColor="rgba(96,120,180,0.08)" />
                <stop offset="100%" stopColor="rgba(6,11,25,0)" />
              </radialGradient>
            </defs>
            <ellipse cx="520" cy="230" rx="460" ry="185" fill="url(#ny27-milky)" />

            {/* Subtle ambient stars */}
            {Array.from({ length: 42 }, (_, i) => (
              <circle
                key={`bg-${i}`}
                cx={(i * 89 + 47) % 980 + 10}
                cy={(i * 53 + 29) % 420 + 20}
                r={0.8 + (i % 3) * 0.5}
                fill="#fff1d6"
                opacity={0.18 + (i % 4) * 0.08}
              />
            ))}

            {/* Golden connecting lines */}
            {CONSTELLATION_EDGES.map(([aId, bId]) => {
              const a = memoryById[aId];
              const b = memoryById[bId];
              if (!a || !b) return null;
              const lit = visitedMemories.includes(aId) || visitedMemories.includes(bId);
              return (
                <line
                  key={`${aId}-${bId}`}
                  x1={a.star.x}
                  y1={a.star.y}
                  x2={b.star.x}
                  y2={b.star.y}
                  stroke={lit ? 'rgba(255,216,163,0.62)' : 'rgba(233,190,131,0.28)'}
                  strokeWidth={lit ? 1.5 : 1}
                  strokeDasharray={lit ? undefined : '4 5'}
                />
              );
            })}
          </svg>

          {/* Accessible interactive star buttons */}
          {MEMORIES.map(mem => {
            const visited = visitedMemories.includes(mem.id);
            const active = selectedId === mem.id;
            return (
              <button
                key={mem.id}
                type="button"
                className={`ny27-star-node ${visited ? 'is-visited' : ''} ${active ? 'is-active' : ''} ${mem.featured ? 'is-featured' : ''}`}
                style={{
                  left: `${(mem.star.x / 1000) * 100}%`,
                  top: `${(mem.star.y / 460) * 100}%`,
                  '--star-scale': mem.star.size,
                }}
                onClick={() => openMemory(mem.id)}
                aria-label={`Memory ${mem.number}: ${mem.title} (${mem.dateLabel})`}
              >
                <span className="ny27-star-node__halo" aria-hidden="true" />
                <span className="ny27-star-node__core" aria-hidden="true">
                  {visited || mem.featured ? <span className="ny27-star-node__spark">✦</span> : null}
                </span>
                <span className="ny27-star-node__label">
                  <span className="ny27-star-node__num">{mem.number}</span>
                  <span>{mem.shortLabel}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Touch-friendly index strip for narrow phones & keyboard browsing */}
        <div className="ny27-memory-pills" aria-label="Browse memories list">
          {MEMORIES.map(mem => {
            const visited = visitedMemories.includes(mem.id);
            return (
              <button
                key={mem.id}
                type="button"
                className={`ny27-memory-pill ${visited ? 'is-visited' : ''} ${mem.featured ? 'is-featured' : ''}`}
                onClick={() => openMemory(mem.id)}
              >
                <span className="ny27-memory-pill__num">{mem.number}</span>
                <span className="ny27-memory-pill__title">{mem.title}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          className="ny27-section-cta"
          initial={performance.reducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <button type="button" className="ny27-btn ny27-btn--gold" onClick={() => scrollToAct('act-4')}>
            Step into the room of letters →
          </button>
        </motion.div>
      </div>

      {selectedMemory ? (
        <MemoryDetail
          memory={selectedMemory}
          onClose={() => setSelectedId(null)}
          onPrev={() => {
            const prevIdx = (selectedIndex - 1 + MEMORIES.length) % MEMORIES.length;
            openMemory(MEMORIES[prevIdx].id);
          }}
          onNext={() => {
            const nextIdx = (selectedIndex + 1) % MEMORIES.length;
            openMemory(MEMORIES[nextIdx].id);
          }}
        />
      ) : null}
    </section>
  );
}

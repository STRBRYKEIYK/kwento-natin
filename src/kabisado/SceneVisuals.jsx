import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { libraryHref } from '../pages/libraryData.js';

function SafePhoto({ src, alt, className = '', fallbackTitle }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={`kb-photo-fallback ${className}`} role="img" aria-label={alt}>
        <span className="kb-photo-fallback-mark" aria-hidden="true">✦</span>
        <span className="kb-photo-fallback-text">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/* 01 — SA PANGALAN PA LANG */
function PangalanScene({ scene }) {
  return (
    <div className="kb-stage-body kb-stage-body--pangalan">
      <div className="kb-names-sculpture" aria-label="Mga pangalan nina Chico at Chica sa telepono ng isa't isa">
        <div className="kb-name-plate kb-name-plate--her">
          <span className="kb-name-role">Sa telepono mo</span>
          <p className="kb-name-display">{scene.names.chicoInHerPhone}</p>
        </div>

        <div className="kb-name-bridge" aria-hidden="true">
          <span className="kb-bridge-line" />
          <span className="kb-heart-pulse">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path
                d="M12 20.2c-.3 0-.6-.1-.8-.3C7 16.3 3.8 13.4 3.8 9.4 3.8 6.8 5.8 4.8 8.3 4.8c1.5 0 2.9.8 3.7 2 .8-1.2 2.2-2 3.7-2 2.5 0 4.5 2 4.5 4.6 0 4-3.2 6.9-7.4 10.5-.2.2-.5.3-.8.3z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="kb-bridge-line" />
        </div>

        <div className="kb-name-plate kb-name-plate--his">
          <span className="kb-name-role">Sa telepono ko</span>
          <p className="kb-name-display">{scene.names.chicaInHisPhone}</p>
        </div>
      </div>

      <p className="kb-scene-copy">{scene.copy}</p>

      <div className="kb-dialogue-stack">
        {scene.exchange.map((entry, idx) => (
          <blockquote
            key={idx}
            className={`kb-dialogue-card kb-dialogue-card--${entry.speaker.toLowerCase()}`}
          >
            <div className="kb-dialogue-meta">
              <span>{entry.speaker}</span>
              <span>{entry.time}</span>
            </div>
            <p>“{entry.text}”</p>
          </blockquote>
        ))}
      </div>

      <p className="kb-scene-footnote">{scene.footnote}</p>
    </div>
  );
}

/* 02 — SA BAWAT HIMIG */
function HimigScene({ scene, isPlaying }) {
  const [activeNote, setActiveNote] = useState(0);
  const current = scene.memoryNotes[activeNote] || scene.memoryNotes[0];

  return (
    <div className="kb-stage-body kb-stage-body--himig">
      <div className={`kb-himig-orb ${isPlaying ? 'is-playing' : ''}`} aria-hidden="true">
        <div className="kb-orb-ring kb-orb-ring--1" />
        <div className="kb-orb-ring kb-orb-ring--2" />
        <div className="kb-orb-core">
          <svg viewBox="0 0 180 64" className="kb-waveform-svg">
            {[14, 28, 42, 56, 70, 84, 98, 112, 126, 140, 154, 166].map((x, idx) => {
              const heights = [12, 22, 34, 18, 44, 52, 36, 48, 26, 38, 20, 14];
              const h = heights[idx];
              return (
                <rect
                  key={x}
                  x={x - 2}
                  y={32 - h / 2}
                  width="4"
                  height={h}
                  rx="2"
                  className="kb-wave-bar"
                  style={{ '--bar-delay': `${idx * 0.11}s` }}
                />
              );
            })}
          </svg>
        </div>
      </div>

      <p className="kb-scene-copy">{scene.copy}</p>

      <div className="kb-himig-selector" role="tablist" aria-label="Mga alaala ng kanta">
        {scene.memoryNotes.map((note, idx) => (
          <button
            key={note.id}
            type="button"
            role="tab"
            aria-selected={activeNote === idx}
            className={`kb-chip ${activeNote === idx ? 'is-active' : ''}`}
            onClick={() => setActiveNote(idx)}
          >
            {note.tag}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.blockquote
          key={current.id}
          className="kb-featured-quote"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32 }}
        >
          <p className="kb-featured-quote-text">“{current.quote}”</p>
          <footer className="kb-featured-quote-meta">
            — {current.speaker} · {current.date}
          </footer>
        </motion.blockquote>
      </AnimatePresence>

      <p className="kb-scene-footnote">{scene.motifCaption}</p>
    </div>
  );
}

/* 03 — SA BAWAT PANLASA */
function PanlasaScene({ scene }) {
  const [tab, setTab] = useState('tasted'); // 'tasted' | 'kitchen'

  return (
    <div className="kb-stage-body kb-stage-body--panlasa">
      <p className="kb-scene-copy">{scene.copy}</p>

      <div className="kb-segmented" role="tablist" aria-label="Mga alaala ng pagkain">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'tasted'}
          className={`kb-seg-btn ${tab === 'tasted' ? 'is-active' : ''}`}
          onClick={() => setTab('tasted')}
        >
          Mga Natikman Na Natin
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'kitchen'}
          className={`kb-seg-btn ${tab === 'kitchen' ? 'is-active' : ''}`}
          onClick={() => setTab('kitchen')}
        >
          Mga Gusto Mong Lutuin
        </button>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'tasted' ? (
          <motion.div
            key="tasted"
            className="kb-panlasa-grid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32 }}
          >
            {scene.tastedMemories.map((item) => (
              <article key={item.id} className="kb-food-card">
                <div className="kb-food-media">
                  <SafePhoto src={item.src} alt={item.alt} fallbackTitle={item.title} />
                </div>
                <div className="kb-food-info">
                  <span className="kb-food-eyebrow">{item.label}</span>
                  <h3 className="kb-food-title">{item.title}</h3>
                  <p className="kb-food-quote">“{item.quote}”</p>
                  <p className="kb-food-note">{item.note}</p>
                </div>
              </article>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="kitchen"
            className="kb-kitchen-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32 }}
          >
            <span className="kb-food-eyebrow">{scene.futureKitchen.eyebrow}</span>
            <p className="kb-kitchen-roles">“{scene.futureKitchen.rolesQuote}”</p>

            <div className="kb-dish-tags" aria-label="Mga pagkaing binanggit ni Chica noong December 10">
              {scene.futureKitchen.dishes.map((dish) => (
                <div key={dish.name} className="kb-dish-tag">
                  <strong>{dish.name}</strong>
                  <span>{dish.kind}</span>
                </div>
              ))}
            </div>

            <div className="kb-kitchen-quotes">
              <p>“{scene.futureKitchen.savoryQuote}”</p>
              <p>“{scene.futureKitchen.dessertQuote}”</p>
              <p className="kb-kitchen-excited">“{scene.futureKitchen.excitedQuote}” — Chica</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* 04 — SA BAWAT ORAS */
function OrasScene({ scene }) {
  const [selectedIdx, setSelectedIdx] = useState(1); // Default to 11:11
  const active = scene.clockMoments[selectedIdx] || scene.clockMoments[1];

  return (
    <div className="kb-stage-body kb-stage-body--oras">
      <div className="kb-clock-stage">
        <div className="kb-clock-dial" role="group" aria-label="Mga oras ng ating mensahe">
          <svg viewBox="0 0 280 280" className="kb-clock-svg" aria-hidden="true">
            <circle cx="140" cy="140" r="126" fill="none" stroke="rgba(214,167,108,0.22)" strokeWidth="1" />
            <circle cx="140" cy="140" r="96" fill="none" stroke="rgba(188,119,125,0.2)" strokeWidth="1" strokeDasharray="2 7" />
            <circle cx="140" cy="140" r="44" fill="rgba(112,43,59,0.26)" stroke="rgba(214,167,108,0.34)" strokeWidth="1" />
            <line
              x1="140"
              y1="140"
              x2={140 + Math.cos(((active.angle - 90) * Math.PI) / 180) * 86}
              y2={140 + Math.sin(((active.angle - 90) * Math.PI) / 180) * 86}
              stroke="#D6A76C"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="140" cy="140" r="4" fill="#D6A76C" />
          </svg>

          <div className="kb-clock-center-readout" aria-live="polite">
            <span className="kb-clock-time">{active.time}</span>
            <span className="kb-clock-sub">{active.label}</span>
          </div>

          {scene.clockMoments.map((item, idx) => {
            const rad = ((item.angle - 90) * Math.PI) / 180;
            const left = 50 + Math.cos(rad) * 42;
            const top = 50 + Math.sin(rad) * 42;
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={item.time}
                type="button"
                className={`kb-clock-node ${isSelected ? 'is-active' : ''}`}
                style={{ left: `${left}%`, top: `${top}%` }}
                aria-pressed={isSelected}
                onClick={() => setSelectedIdx(idx)}
              >
                {item.time}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.blockquote
            key={active.time}
            className="kb-featured-quote kb-featured-quote--clock"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
          >
            <p className="kb-featured-quote-text">“{active.quote}”</p>
            <footer className="kb-featured-quote-meta">
              {active.time} · {active.speaker}
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <p className="kb-scene-copy">{scene.copy}</p>
    </div>
  );
}

/* 05 — SA BAWAT PAGKIKITA */
function PagkikitaScene({ scene }) {
  const [frameIndex, setFrameIndex] = useState(0);
  const current = scene.frames[frameIndex] || scene.frames[0];

  const stepFrame = (delta) => {
    setFrameIndex((prev) => (prev + delta + scene.frames.length) % scene.frames.length);
  };

  return (
    <div className="kb-stage-body kb-stage-body--pagkikita">
      <div className="kb-film-shell">
        <div className="kb-film-sprockets" aria-hidden="true">
          <span>FRAME 0{frameIndex + 1} / 0{scene.frames.length}</span>
          <span>{current.stamp}</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.figure
            key={current.id}
            className="kb-film-frame"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.36 }}
          >
            <div className="kb-film-photo-box">
              <SafePhoto src={current.src} alt={current.alt} fallbackTitle={current.stamp} />
            </div>
            <figcaption className="kb-film-caption">{current.caption}</figcaption>
          </motion.figure>
        </AnimatePresence>

        <div className="kb-film-controls">
          <button
            type="button"
            className="kb-mini-btn"
            onClick={() => stepFrame(-1)}
            aria-label="Nakaraang larawan"
          >
            ← Nakaraan
          </button>
          <div className="kb-film-dots" role="tablist" aria-label="Pumili ng larawan">
            {scene.frames.map((frame, idx) => (
              <button
                key={frame.id}
                type="button"
                role="tab"
                aria-selected={idx === frameIndex}
                aria-label={`Larawan ${idx + 1}: ${frame.stamp}`}
                className={`kb-film-dot ${idx === frameIndex ? 'is-active' : ''}`}
                onClick={() => setFrameIndex(idx)}
              />
            ))}
          </div>
          <button
            type="button"
            className="kb-mini-btn"
            onClick={() => stepFrame(1)}
            aria-label="Susunod na larawan"
          >
            Susunod →
          </button>
        </div>
      </div>

      <p className="kb-scene-copy">{scene.copy}</p>
    </div>
  );
}

/* 06 — SA BAWAT PANGARAP */
function PangarapScene({ scene }) {
  return (
    <div className="kb-stage-body kb-stage-body--pangarap">
      <div className="kb-garden-arch" aria-hidden="true">
        <svg viewBox="0 0 220 220" className="kb-seedling-svg">
          <defs>
            <radialGradient id="seedGlow" cx="50%" cy="62%" r="48%">
              <stop offset="0%" stopColor="#D6A76C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#291C25" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="110" cy="126" r="88" fill="url(#seedGlow)" />
          <path
            d="M42 190 V106 C42 64 72 34 110 34 C148 34 178 64 178 106 V190"
            fill="none"
            stroke="rgba(214,167,108,0.28)"
            strokeWidth="1.2"
          />
          <line x1="60" y1="176" x2="160" y2="176" stroke="rgba(217,189,166,0.4)" strokeWidth="1.2" />
          <motion.path
            d="M110 176 C110 144 109 116 110 86"
            fill="none"
            stroke="#D6A76C"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d="M110 138 C90 134 78 118 82 104 C98 106 108 120 110 138 Z"
            fill="rgba(188,119,125,0.52)"
            stroke="#BC777D"
            strokeWidth="1.2"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.55 }}
            style={{ transformOrigin: '110px 138px' }}
          />
          <motion.path
            d="M110 120 C132 114 146 98 140 82 C124 86 113 100 110 120 Z"
            fill="rgba(214,167,108,0.46)"
            stroke="#D6A76C"
            strokeWidth="1.2"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            style={{ transformOrigin: '110px 120px' }}
          />
          <motion.path
            d="M110 86 C100 72 103 58 110 52 C117 58 120 72 110 86 Z"
            fill="rgba(243,230,211,0.72)"
            stroke="#F3E6D3"
            strokeWidth="1"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.85, delay: 1.05 }}
            style={{ transformOrigin: '110px 86px' }}
          />
        </svg>
      </div>

      <p className="kb-scene-copy">{scene.copy}</p>

      <blockquote className="kb-featured-quote">
        <p className="kb-featured-quote-text">“{scene.gardenQuote.text}”</p>
        <footer className="kb-featured-quote-meta">
          — {scene.gardenQuote.speaker} · {scene.gardenQuote.date}
        </footer>
      </blockquote>

      <div className="kb-tulip-echo">
        <p>{scene.tulipEcho.text}</p>
        <span>{scene.tulipEcho.speaker} · {scene.tulipEcho.date}</span>
      </div>

      <p className="kb-scene-footnote">{scene.prayerNote}</p>
    </div>
  );
}

/* 07 — SA BAWAT PAGKILALA */
function PagkilalaScene({ scene, onOpenLetter, onReplay }) {
  return (
    <div className="kb-stage-body kb-stage-body--pagkilala">
      <div className="kb-portrait-constellation">
        <div className="kb-orbit-tags" aria-hidden="true">
          {scene.orbitFragments.map((frag, idx) => (
            <span key={frag} className={`kb-orbit-tag kb-orbit-tag--${idx + 1}`}>
              {frag}
            </span>
          ))}
        </div>

        <div className="kb-portrait-frame">
          <SafePhoto
            src={scene.portraitSrc}
            alt={scene.portraitAlt}
            className="kb-portrait-img"
            fallbackTitle={scene.portraitName}
          />
        </div>
      </div>

      <p className="kb-scene-copy">{scene.copy}</p>

      <div className="kb-closing-banner">
        <p className="kb-closing-statement">“{scene.closingLine}”</p>
      </div>

      <div className="kb-finale-actions">
        <button type="button" className="kb-btn kb-btn--primary" onClick={onOpenLetter}>
          Basahin ang Liham
        </button>
        <button type="button" className="kb-btn kb-btn--ghost" onClick={onReplay}>
          Ulitin mula sa simula
        </button>
        <Link to={libraryHref('/kabisado')} className="kb-btn kb-btn--ghost">
          Bumalik sa Library
        </Link>
      </div>
    </div>
  );
}

export function SceneStage({ scene, isPlaying, onOpenLetter, onReplay }) {
  return (
    <motion.section
      key={scene.id}
      className="kb-scene-stage"
      aria-labelledby={`kb-scene-title-${scene.id}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="kb-scene-header">
        <span className="kb-scene-num">{scene.num} / 07</span>
        <h2 id={`kb-scene-title-${scene.id}`} className="kb-scene-title">
          {scene.title}
        </h2>
      </header>

      {scene.id === 'pangalan' && <PangalanScene scene={scene} />}
      {scene.id === 'himig' && <HimigScene scene={scene} isPlaying={isPlaying} />}
      {scene.id === 'panlasa' && <PanlasaScene scene={scene} />}
      {scene.id === 'oras' && <OrasScene scene={scene} />}
      {scene.id === 'pagkikita' && <PagkikitaScene scene={scene} />}
      {scene.id === 'pangarap' && <PangarapScene scene={scene} />}
      {scene.id === 'pagkilala' && (
        <PagkilalaScene scene={scene} onOpenLetter={onOpenLetter} onReplay={onReplay} />
      )}
    </motion.section>
  );
}

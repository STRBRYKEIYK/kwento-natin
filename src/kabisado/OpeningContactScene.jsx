import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { KABISADO_META, PROLOGUE_DATA } from './content/scenes.js';

const staggerItem = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] },
  },
});

export function OpeningContactScene({ onStartWithAudio, onStartSilent }) {
  const [cropFailed, setCropFailed] = useState(false);

  return (
    <section className="kb-prologue" aria-labelledby="kb-prologue-title">
      <div className="kb-prologue-halo" aria-hidden="true">
        <span className="kb-ring kb-ring--outer" />
        <span className="kb-ring kb-ring--mid" />
        <span className="kb-ring kb-ring--inner" />
      </div>

      <div className="kb-prologue-grid">
        {/* Left column on desktop: Authentic contact-name artifact & Dec 12 exchange */}
        <div className="kb-prologue-artifact">
          <motion.div className="kb-contact-card" {...staggerItem(0.08)}>
            <div className="kb-contact-card-meta">
              <span className="kb-dot-pulse" aria-hidden="true" />
              <span>DECEMBER 12 · 4:08 PM</span>
            </div>

            {!cropFailed && (
              <div className="kb-contact-crop-wrap">
                <img
                  src={PROLOGUE_DATA.headerCropSrc}
                  alt={PROLOGUE_DATA.headerCropAlt}
                  className="kb-contact-crop"
                  width={313}
                  height={70}
                  decoding="async"
                  onError={() => setCropFailed(true)}
                />
              </div>
            )}

            <p className="kb-contact-name" aria-label={`Contact name: ${PROLOGUE_DATA.contactName}`}>
              {PROLOGUE_DATA.contactName}
            </p>

            <p className="kb-contact-caption">{PROLOGUE_DATA.caption}</p>
          </motion.div>

          <motion.div className="kb-prologue-quotes" {...staggerItem(0.28)}>
            {PROLOGUE_DATA.exchange.map((item) => (
              <blockquote
                key={item.id}
                className={`kb-quote-pill kb-quote-pill--${item.speaker.toLowerCase()}`}
              >
                <span className="kb-quote-speaker">{item.speaker}</span>
                <p className="kb-quote-text">“{item.text}”</p>
              </blockquote>
            ))}
          </motion.div>
        </div>

        {/* Right column on desktop: Monumental editorial title & start controls */}
        <div className="kb-prologue-hero">
          <motion.header className="kb-title-block" {...staggerItem(0.45)}>
            <p className="kb-eyebrow">{KABISADO_META.eyebrow}</p>
            <h1 id="kb-prologue-title" className="kb-main-title">
              <span className="kb-title-spaced">KABISADO</span>
            </h1>
            <div className="kb-title-rule" aria-hidden="true" />
            <p className="kb-main-subtitle">{KABISADO_META.subtitle}</p>
            <p className="kb-central-line">{KABISADO_META.centralLine}</p>
            <p className="kb-date-stamp">{KABISADO_META.dateStamp}</p>
          </motion.header>

          <motion.div className="kb-start-actions" {...staggerItem(0.68)}>
            <button
              type="button"
              className="kb-btn kb-btn--primary"
              onClick={onStartWithAudio}
            >
              <svg viewBox="0 0 24 24" className="kb-btn-icon" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor" />
              </svg>
              <span>Simulan kasama ang musika</span>
            </button>

            <button
              type="button"
              className="kb-btn kb-btn--ghost"
              onClick={onStartSilent}
            >
              <span>Basahin nang tahimik</span>
            </button>

            <p className="kb-audio-credit">
              Kasama ang <em>{KABISADO_META.audioTitle}</em> — {KABISADO_META.audioArtist} · Maaari kang mag-pause o magbasa sa sarili mong bilis anumang oras.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

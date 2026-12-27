import { useState } from 'react';
import { motion } from 'framer-motion';
import { STORY_CONTENT } from '../config/storyContent.js';

export function IlocosRoadtrip() {
  const { eyebrow, title, tripLabel, asset, stops, messages } = STORY_CONTENT.chapterFour;
  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const activeStop = stops[activeStopIndex] || stops[0];

  // Smooth marker positions along the illustrated winding road arc (percent coords).
  const markerCoords = [
    { left: '16%', top: '72%' },
    { left: '50%', top: '54%' },
    { left: '82%', top: '42%' },
  ];
  const currentMarker = markerCoords[activeStopIndex] || markerCoords[0];

  return (
    <section
      id="chapter-ilocos"
      className={`lt-section lt-section--ilocos lt-sky--${activeStop.skyMood}`}
      aria-labelledby="lt-ilocos-title"
    >
      <div className="lt-shell">
        <div className="lt-section-head">
          <p className="lt-eyebrow">{eyebrow}</p>
          <h2 id="lt-ilocos-title" className="lt-section-title">
            {title}
          </h2>
          <p className="lt-trip-meta">{tripLabel}</p>
        </div>

        <div className="lt-postcard">
          <div className="lt-postcard__frame">
            <img
              src={asset.src}
              width={asset.width}
              height={asset.height}
              alt={asset.alt}
              className="lt-postcard__img"
              loading="lazy"
              decoding="async"
            />
            <div className={`lt-postcard__wash lt-postcard__wash--${activeStop.skyMood}`} aria-hidden="true" />

            {/* Subtle animated road-trip route line & stop marker */}
            <svg
              className="lt-route-svg"
              viewBox="0 0 1000 562"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M160 404 C310 382 370 326 500 304 C625 282 700 264 820 236"
                fill="none"
                stroke="#f5e3be"
                strokeWidth="3"
                strokeDasharray="10 10"
                strokeLinecap="round"
                strokeOpacity="0.86"
              />
              <circle cx="160" cy="404" r="8" fill="#f5e3be" fillOpacity="0.72" />
              <circle cx="500" cy="304" r="8" fill="#f5e3be" fillOpacity="0.72" />
              <circle cx="820" cy="236" r="8" fill="#f5e3be" fillOpacity="0.72" />
            </svg>

            <motion.span
              className="lt-route-marker"
              aria-hidden="true"
              initial={false}
              animate={{ left: currentMarker.left, top: currentMarker.top }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="lt-route-marker__pulse" />
              <span className="lt-route-marker__pin" />
            </motion.span>

            <span className="lt-postcard__stamp" aria-hidden="true">
              {activeStop.date.toUpperCase()} · ILOCOS
            </span>
          </div>

          <div className="lt-route-controls" role="tablist" aria-label="Three-day journey stops">
            {stops.map((stop, idx) => {
              const active = idx === activeStopIndex;
              return (
                <button
                  key={stop.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`lt-stop-btn ${active ? 'is-active' : ''}`}
                  onClick={() => setActiveStopIndex(idx)}
                >
                  <span className="lt-stop-btn__date">{stop.date}</span>
                  <span className="lt-stop-btn__label">{stop.label}</span>
                </button>
              );
            })}
          </div>

          <div className="lt-stop-note" role="tabpanel">
            <p className="lt-stop-note__title">
              {activeStop.date} · {activeStop.label}
            </p>
            <p className="lt-stop-note__copy">{activeStop.note}</p>
          </div>
        </div>

        <div className="lt-message-stack">
          {messages.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

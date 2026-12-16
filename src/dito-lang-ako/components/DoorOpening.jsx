import { useEffect, useRef, useState } from 'react';
import { DITO_META, SCENE_MEDIA, VOICE_RECORDINGS, WELCOME_COPY } from '../content/manifest.js';
import { AudioBar } from './AudioBar.jsx';

export function DoorOpening({ onEnter, audio, reducedMotion }) {
  const [opening, setOpening] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleEnter = () => {
    if (opening) return;
    if (reducedMotion) {
      onEnter();
      return;
    }
    setOpening(true);
    timerRef.current = setTimeout(() => {
      setOpening(false);
      onEnter();
    }, 680);
  };

  return (
    <section
      className={`dla-door-stage${opening ? ' is-opening' : ''}`}
      aria-labelledby="dla-door-title"
    >
      <div className="dla-door-backdrop" aria-hidden="true">
        <img
          src={SCENE_MEDIA.door}
          alt=""
          className="dla-door-photo"
          decoding="async"
        />
        <div className="dla-door-scrim" />
      </div>

      <div className="dla-door-card">
        <p className="dla-edition-pill">{DITO_META.editionLabel}</p>
        <h1 id="dla-door-title" className="dla-door-title">
          {DITO_META.title}
        </h1>
        <p className="dla-door-subtitle">{DITO_META.subtitle}</p>

        <blockquote className="dla-welcome-note">{WELCOME_COPY}</blockquote>

        <AudioBar recording={VOICE_RECORDINGS.welcome} audio={audio} />

        <div className="dla-door-actions">
          <button
            type="button"
            className="dla-btn dla-btn--primary"
            onClick={handleEnter}
          >
            {DITO_META.ctaLabel}
          </button>

          <button
            type="button"
            className={`dla-btn dla-btn--ghost${audio.ambientEnabled ? ' is-active' : ''}`}
            onClick={() => void audio.toggleAmbient()}
            aria-pressed={audio.ambientEnabled}
          >
            {audio.ambientEnabled ? 'Tunog ng ulan: Bukas' : 'Tunog ng ulan: Nakapatay'}
          </button>
        </div>

        <button
          type="button"
          className="dla-skip-link"
          onClick={onEnter}
        >
          {DITO_META.skipLabel}
        </button>
      </div>

      <div className="dla-door-threshold-glow" aria-hidden="true" />
    </section>
  );
}

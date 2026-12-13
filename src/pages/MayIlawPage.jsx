import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { MAY_ILAW_META, SCENES } from '../may-ilaw/content/scenes.js';
import { SceneIllustration } from '../may-ilaw/SceneIllustrations.jsx';
import { useMayIlawAudio } from '../may-ilaw/useMayIlawAudio.js';
import './MayIlawPage.css';

const SCENE_CHIMES = [440, 523.25, 587.33, 659.25, 523.25, 698.46];

export default function MayIlawPage() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [doorOpening, setDoorOpening] = useState(false);
  const [lightBrightened, setLightBrightened] = useState(false);
  const doorTimerRef = useRef(null);

  const audio = useMayIlawAudio();
  const scene = SCENES[sceneIndex];
  const isFinalLetter = scene.id === 'final-letter';
  const activeHotspot = scene.hotspots.find((h) => h.id === activeHotspotId) || null;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = MAY_ILAW_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) themeMeta.setAttribute('content', MAY_ILAW_META.themeColor);

    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme) themeMeta.setAttribute('content', prevTheme);
      if (doorTimerRef.current) clearTimeout(doorTimerRef.current);
    };
  }, []);

  useEffect(() => {
    audio.setMood(scene.ambientMood);
  }, [audio, scene.ambientMood]);

  const goToScene = useCallback(
    (nextIndex) => {
      const normalized = ((nextIndex % SCENES.length) + SCENES.length) % SCENES.length;
      setActiveHotspotId(null);
      setSceneIndex(normalized);
      audio.playChime(SCENE_CHIMES[normalized] || 523.25);
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [audio],
  );

  const handlePrimaryAction = useCallback(() => {
    if (sceneIndex === 0) {
      if (doorOpening) return;
      setDoorOpening(true);
      audio.playChime(523.25);
      doorTimerRef.current = setTimeout(() => {
        setDoorOpening(false);
        goToScene(1);
      }, 420);
      return;
    }
    goToScene(sceneIndex + 1);
  }, [audio, doorOpening, goToScene, sceneIndex]);

  const handleHotspotClick = useCallback(
    (hotspot) => {
      if (hotspot.action === 'next') {
        handlePrimaryAction();
        return;
      }
      if (hotspot.id === 'hearth-lamp') {
        setLightBrightened(true);
      }
      setActiveHotspotId((prev) => (prev === hotspot.id ? null : hotspot.id));
      audio.playChime(659.25);
    },
    [audio, handlePrimaryAction],
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.target && ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToScene(sceneIndex + 1);
      } else if (event.key === 'ArrowLeft' && sceneIndex > 0) {
        event.preventDefault();
        goToScene(sceneIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToScene, sceneIndex]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`mi-page mi-page--${scene.id}${lightBrightened && scene.id === 'warm-light' ? ' is-radiant' : ''}`}>
        <div className="mi-ambient-glow" aria-hidden="true" />

        <header className="mi-topbar">
          <Link to="/" className="mi-topbar__back" aria-label="Bumalik sa Library">
            <span aria-hidden="true">←</span> Library
          </Link>
          <span className="mi-topbar__eyebrow">{MAY_ILAW_META.eyebrow}</span>
          <button
            type="button"
            className={`mi-sound-btn${audio.enabled ? ' is-on' : ''}`}
            onClick={audio.toggle}
            aria-pressed={audio.enabled}
            aria-label={audio.enabled ? 'Patayin ang tunog ng gabi' : 'Buksan ang tunog ng gabi'}
          >
            <span className="mi-sound-btn__dot" aria-hidden="true" />
            <span>{audio.enabled ? 'Tunog: On' : 'Tunog'}</span>
          </button>
        </header>

        <main className="mi-main">
          <motion.section
            key={scene.id}
            className={`mi-scene${isFinalLetter ? ' mi-scene--letter' : ''}`}
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
              {!isFinalLetter ? (
                <>
                  <div className="mi-stage-card">
                    <div className="mi-stage-frame">
                      <SceneIllustration
                        sceneId={scene.id}
                        doorOpening={doorOpening}
                        lightBrightened={lightBrightened}
                      />

                      {scene.hotspots.map((hotspot) => {
                        const isSelected = activeHotspotId === hotspot.id;
                        return (
                          <button
                            key={hotspot.id}
                            type="button"
                            className={`mi-hotspot${hotspot.action === 'next' ? ' mi-hotspot--door' : ''}${isSelected ? ' is-active' : ''}`}
                            style={{ left: hotspot.x, top: hotspot.y }}
                            onClick={() => handleHotspotClick(hotspot)}
                            aria-label={hotspot.label}
                            aria-pressed={hotspot.action === 'next' ? undefined : isSelected}
                          >
                            <span className="mi-hotspot__pulse" aria-hidden="true" />
                            <span className="mi-hotspot__core" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>

                    <div className="mi-stage-caption">
                      {activeHotspot ? (
                        <div className="mi-whisper" role="status">
                          <span className="mi-whisper__label">{activeHotspot.label}</span>
                          <p className="mi-whisper__text">{activeHotspot.note}</p>
                        </div>
                      ) : (
                        <p className="mi-stage-hint">{scene.hint}</p>
                      )}
                    </div>
                  </div>

                  <div className="mi-copy">
                    <p className="mi-chapter-label">{scene.chapter}</p>
                    <h1 className="mi-title">{scene.title}</h1>
                    <p className="mi-body">{scene.body}</p>
                  </div>
                </>
              ) : (
                <article className="mi-letter-card" aria-label="Sulat ni Chico para kay Chica">
                  <div className="mi-letter-card__crest" aria-hidden="true">
                    <span>♡</span>
                  </div>
                  <p className="mi-letter-card__stamp">
                    {MAY_ILAW_META.eyebrow} · {MAY_ILAW_META.dateStamp}
                  </p>
                  <h1 className="mi-letter-card__title">{scene.title}</h1>
                  <div className="mi-letter-card__rule" aria-hidden="true" />
                  <p className="mi-letter-card__body">{scene.body}</p>
                  <p className="mi-letter-card__signature">{scene.signature}</p>
                  <p className="mi-letter-card__ps">{scene.postscript}</p>
                </article>
              )}

              <div className="mi-actions">
                {sceneIndex > 0 && (
                  <button
                    type="button"
                    className="mi-btn mi-btn--ghost"
                    onClick={() => goToScene(sceneIndex - 1)}
                  >
                    ← Balik
                  </button>
                )}
                <button
                  type="button"
                  className="mi-btn mi-btn--primary"
                  onClick={handlePrimaryAction}
                >
                  {scene.cta}
                </button>
              </div>
          </motion.section>
        </main>

        <nav className="mi-stepper" aria-label={`Chapter ${sceneIndex + 1} of ${SCENES.length}`}>
          {SCENES.map((item, idx) => {
            const active = idx === sceneIndex;
            const visited = idx < sceneIndex;
            return (
              <button
                key={item.id}
                type="button"
                className={`mi-step${active ? ' is-active' : ''}${visited ? ' is-visited' : ''}`}
                onClick={() => goToScene(idx)}
                aria-current={active ? 'step' : undefined}
                aria-label={`${idx + 1}. ${item.stepLabel}`}
              >
                <span className="mi-step__dot" aria-hidden="true" />
                <span className="mi-step__label">{item.stepLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </MotionConfig>
  );
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { MAY_ILAW_META, SCENES } from '../may-ilaw/content/scenes.js';
import { useMayIlawAudio } from '../may-ilaw/useMayIlawAudio.js';
import './MayIlawPage.css';

const SCENE_CHIMES = [440, 523.25, 587.33, 659.25, 523.25, 698.46];

const SKY_FIREFLIES = [
  { id: 'f1', left: '8%', top: '20%', delay: '0s', dur: '8.2s' },
  { id: 'f2', left: '87%', top: '16%', delay: '1.8s', dur: '9.0s' },
  { id: 'f3', left: '14%', top: '72%', delay: '2.9s', dur: '7.4s' },
  { id: 'f4', left: '90%', top: '66%', delay: '0.9s', dur: '8.6s' },
  { id: 'f5', left: '54%', top: '10%', delay: '3.4s', dur: '9.6s' },
  { id: 'f6', left: '74%', top: '84%', delay: '1.4s', dur: '7.8s' },
];

export default function MayIlawPage() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [discoveredIds, setDiscoveredIds] = useState(() => new Set());
  const [doorOpening, setDoorOpening] = useState(false);
  const [lightBrightened, setLightBrightened] = useState(false);
  const [embersFanned, setEmbersFanned] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);
  const [hugSentCount, setHugSentCount] = useState(0);
  const [userMutedAudio, setUserMutedAudio] = useState(false);

  const doorTimerRef = useRef(null);
  const fanTimerRef = useRef(null);
  const touchStartRef = useRef(null);

  const audio = useMayIlawAudio();
  const scene = SCENES[sceneIndex];
  const isFinalLetter = scene.id === 'final-letter';
  const activeHotspot = scene.hotspots.find((h) => h.id === activeHotspotId) || null;
  const inspectableHotspots = scene.hotspots.filter((h) => h.action !== 'next');
  const discoveredInScene = inspectableHotspots.filter((h) => discoveredIds.has(h.id)).length;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = MAY_ILAW_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) themeMeta.setAttribute('content', MAY_ILAW_META.themeColor);

    // Preload all scene photos in background so room transitions are instant
    if (typeof Image !== 'undefined') {
      SCENES.forEach((s) => {
        if (s.image) {
          const img = new Image();
          img.src = s.image;
        }
      });
    }

    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme) themeMeta.setAttribute('content', prevTheme);
      if (doorTimerRef.current) clearTimeout(doorTimerRef.current);
      if (fanTimerRef.current) clearTimeout(fanTimerRef.current);
    };
  }, []);

  useEffect(() => {
    audio.setMood(scene.ambientMood);
  }, [audio, scene.ambientMood]);

  const goToScene = useCallback(
    (nextIndex) => {
      const normalized = ((nextIndex % SCENES.length) + SCENES.length) % SCENES.length;
      setActiveHotspotId(null);
      if (normalized === 0) {
        setLetterOpened(false);
      }
      setSceneIndex(normalized);
      audio.playChime(SCENE_CHIMES[normalized] || 523.25);
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [audio],
  );

  const handleAudioToggle = useCallback(async () => {
    if (audio.enabled) {
      setUserMutedAudio(true);
      audio.stop();
    } else {
      setUserMutedAudio(false);
      const ok = await audio.start();
      if (ok) audio.playChime(587.33);
    }
  }, [audio]);

  const handlePrimaryAction = useCallback(() => {
    if (sceneIndex === 0) {
      if (doorOpening) return;
      if (!audio.enabled && !userMutedAudio) {
        void audio.start();
      }
      setDoorOpening(true);
      audio.playChime(523.25);
      doorTimerRef.current = setTimeout(() => {
        setDoorOpening(false);
        goToScene(1);
      }, 520);
      return;
    }
    goToScene(sceneIndex + 1);
  }, [audio, doorOpening, goToScene, sceneIndex, userMutedAudio]);

  const handleHotspotClick = useCallback(
    (hotspot) => {
      if (hotspot.action === 'next') {
        handlePrimaryAction();
        return;
      }
      setDiscoveredIds((prev) => {
        const next = new Set(prev);
        next.add(hotspot.id);
        return next;
      });
      if (hotspot.id === 'hearth-lamp') {
        setLightBrightened(true);
      }
      if (hotspot.id === 'charcoal-grill') {
        setEmbersFanned(true);
        if (fanTimerRef.current) clearTimeout(fanTimerRef.current);
        fanTimerRef.current = setTimeout(() => setEmbersFanned(false), 2000);
      }
      setActiveHotspotId((prev) => (prev === hotspot.id ? null : hotspot.id));
      audio.playChime(659.25);
    },
    [audio, handlePrimaryAction],
  );

  const handleOpenLetter = useCallback(() => {
    setLetterOpened(true);
    audio.playChime(698.46);
  }, [audio]);

  const handleSendHug = useCallback(() => {
    setHugSentCount((c) => c + 1);
    audio.playChime(783.99);
  }, [audio]);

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

  const onTouchStart = (event) => {
    if (event.touches.length !== 1) return;
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const onTouchEnd = (event) => {
    if (!touchStartRef.current || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = event.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0 && sceneIndex < SCENES.length - 1) {
      if (sceneIndex === 0) {
        handlePrimaryAction();
      } else {
        goToScene(sceneIndex + 1);
      }
    } else if (dx > 0 && sceneIndex > 0) {
      goToScene(sceneIndex - 1);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`mi-page mi-page--${scene.id}${lightBrightened && scene.id === 'warm-light' ? ' is-radiant' : ''}${doorOpening ? ' is-door-opening' : ''}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Full-viewport color-matched blurred photo ambiance */}
        <div
          className="mi-backdrop-photo"
          style={scene.image ? { backgroundImage: `url(${scene.image})` } : undefined}
          aria-hidden="true"
        />
        <div className="mi-backdrop-scrim" aria-hidden="true" />
        <div className="mi-door-flash" aria-hidden="true" />

        <div className="mi-sky-particles" aria-hidden="true">
          {SKY_FIREFLIES.map((p) => (
            <span
              key={p.id}
              className="mi-sky-particle"
              style={{
                left: p.left,
                top: p.top,
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          ))}
        </div>

        <header className="mi-topbar">
          <Link to="/" className="mi-topbar__back" aria-label="Bumalik sa Library">
            <span aria-hidden="true">←</span> Library
          </Link>
          <span className="mi-topbar__eyebrow">{MAY_ILAW_META.eyebrow}</span>
          <button
            type="button"
            className={`mi-sound-btn${audio.enabled ? ' is-on' : ''}`}
            onClick={handleAudioToggle}
            aria-pressed={audio.enabled}
            aria-label={audio.enabled ? 'Patayin ang tunog ng gabi' : 'Buksan ang tunog ng gabi'}
          >
            <span className="mi-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>{audio.enabled ? 'Tunog' : 'Tahimik'}</span>
          </button>
        </header>

        <main className="mi-main">
          <motion.section
            key={scene.id}
            className={`mi-scene${isFinalLetter ? ' mi-scene--letter' : ''}`}
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            {!isFinalLetter ? (
              <>
                <div className="mi-cinema-card">
                  <div className="mi-cinema-frame">
                    <img
                      src={scene.image}
                      alt={scene.imageAlt}
                      className={`mi-photo${doorOpening ? ' is-zooming-in' : ''}${embersFanned ? ' is-warm-flare' : ''}${lightBrightened && scene.id === 'warm-light' ? ' is-lamp-lit' : ''}`}
                    />

                    {/* Atmospheric cinematic overlays */}
                    <div className="mi-photo-vignette" aria-hidden="true" />
                    {embersFanned && scene.id === 'terrace' && (
                      <div className="mi-ember-bloom" aria-hidden="true" />
                    )}
                    {lightBrightened && scene.id === 'warm-light' && (
                      <div className="mi-lamp-bloom" aria-hidden="true" />
                    )}

                    {/* Top-left subtle scene index badge + top-right discovery badge */}
                    <div className="mi-frame-hud" aria-hidden="true">
                      <span className="mi-hud-pill">
                        {String(sceneIndex + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
                      </span>
                      {inspectableHotspots.length > 0 && (
                        <span className="mi-hud-pill mi-hud-pill--gold">
                          ✦ {discoveredInScene}/{inspectableHotspots.length}
                        </span>
                      )}
                    </div>

                    {/* Precision photorealistic hotspots */}
                    {scene.hotspots.map((hotspot) => {
                      const isSelected = activeHotspotId === hotspot.id;
                      const isDiscovered = discoveredIds.has(hotspot.id);
                      const isDoor = hotspot.action === 'next';
                      return (
                        <button
                          key={hotspot.id}
                          type="button"
                          className={`mi-hotspot${isDoor ? ' mi-hotspot--door' : ''}${isSelected ? ' is-active' : ''}${isDiscovered ? ' is-discovered' : ''}`}
                          style={{ left: hotspot.x, top: hotspot.y }}
                          onClick={() => handleHotspotClick(hotspot)}
                          aria-label={hotspot.label}
                          aria-pressed={isDoor ? undefined : isSelected}
                        >
                          <span className="mi-hotspot__pulse" aria-hidden="true" />
                          <span className="mi-hotspot__core" aria-hidden="true" />
                          <span className="mi-hotspot__tag" aria-hidden="true">
                            {isDiscovered ? '✓ ' : ''}
                            {hotspot.shortLabel}
                          </span>
                        </button>
                      );
                    })}

                    {/* Floating frosted-glass whisper overlay inside frame */}
                    {activeHotspot && (
                      <div className="mi-whisper-overlay" role="status">
                        <div className="mi-whisper-card">
                          <div className="mi-whisper-card__head">
                            <span className="mi-whisper__label">{activeHotspot.label}</span>
                            <button
                              type="button"
                              className="mi-whisper__close"
                              onClick={() => setActiveHotspotId(null)}
                              aria-label="Isara ang tala"
                            >
                              ×
                            </button>
                          </div>
                          <p className="mi-whisper__text">{activeHotspot.note}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Editorial glass caption bar beneath the photograph */}
                  <div className="mi-story-panel">
                    <p className="mi-chapter-label">{scene.chapter}</p>
                    <h1 className="mi-title">{scene.title}</h1>
                    <p className="mi-body">{scene.body}</p>
                    <p className="mi-story-hint">{scene.hint}</p>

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
                  </div>
                </div>
              </>
            ) : !letterOpened ? (
              <div className="mi-envelope-wrap">
                <button
                  type="button"
                  className="mi-envelope"
                  onClick={handleOpenLetter}
                  aria-label="Buksan ang sulat ni Chico para kay Chica"
                >
                  <span className="mi-envelope__flap" aria-hidden="true" />
                  <span className="mi-envelope__kicker">11:11 PM · PARA SA AKING CHICA</span>
                  <span className="mi-envelope__seal" aria-hidden="true">
                    ♡
                  </span>
                  <span className="mi-envelope__title">May sulat na naghihintay sa’yo</span>
                  <span className="mi-envelope__cta">Pindutin ang selyo para buksan</span>
                </button>
                <div className="mi-actions">
                  <button
                    type="button"
                    className="mi-btn mi-btn--ghost"
                    onClick={() => goToScene(sceneIndex - 1)}
                  >
                    ← Balik
                  </button>
                </div>
              </div>
            ) : (
              <>
                <motion.article
                  className="mi-letter-card"
                  aria-label="Sulat ni Chico para kay Chica"
                  initial={{ opacity: 0, scale: 0.97, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mi-letter-card__crest" aria-hidden="true">
                    <span>♡</span>
                  </div>
                  <p className="mi-letter-card__stamp">
                    {MAY_ILAW_META.eyebrow} · {MAY_ILAW_META.dateStamp}
                  </p>
                  <h1 className="mi-letter-card__title">{scene.title}</h1>
                  <div className="mi-letter-card__rule" aria-hidden="true" />
                  <div className="mi-letter-card__paragraphs">
                    {scene.paragraphs.map((line, idx) => (
                      <motion.p
                        key={line}
                        className="mi-letter-card__body"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.1 + idx * 0.14 }}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                  <p className="mi-letter-card__signature">{scene.signature}</p>
                  <p className="mi-letter-card__ps">{scene.postscript}</p>

                  <div className="mi-hug-area">
                    <button
                      type="button"
                      className={`mi-hug-btn${hugSentCount > 0 ? ' is-sent' : ''}`}
                      onClick={handleSendHug}
                    >
                      <span aria-hidden="true">♡</span>
                      <span>
                        {hugSentCount > 0 ? `Nagpadala ng yakap (${hugSentCount})` : 'Magpadala ng yakap kay Chico'}
                      </span>
                    </button>
                    {hugSentCount > 0 && (
                      <p key={hugSentCount} className="mi-hug-toast" role="status">
                        {scene.hugToast}
                      </p>
                    )}
                  </div>
                </motion.article>

                <div className="mi-actions">
                  <button
                    type="button"
                    className="mi-btn mi-btn--ghost"
                    onClick={() => goToScene(sceneIndex - 1)}
                  >
                    ← Balik
                  </button>
                  <button
                    type="button"
                    className="mi-btn mi-btn--primary"
                    onClick={handlePrimaryAction}
                  >
                    {scene.cta}
                  </button>
                </div>
              </>
            )}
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

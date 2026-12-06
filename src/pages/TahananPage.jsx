import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { mediaUrl } from '../media.js';
import { libraryHref } from './libraryData.js';
import {
  TAHANAN_FINALE,
  TAHANAN_GALLERY,
  TAHANAN_JOURNEY,
  TAHANAN_LETTER,
  TAHANAN_META,
  TAHANAN_REMINDERS,
  TAHANAN_SONGS,
} from './tahananData.js';
import { useTahananAudio } from './useTahananAudio.js';
import './TahananPage.css';

const REMINDER_NUMERALS = ['I', 'II', 'III'];

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function DefaultRoomScene({ entered, activePlace, finale }) {
  const mode = !entered ? 'outside' : finale ? 'finale' : activePlace || 'alaala';

  return (
    <div className="th-fallback-scene" data-scene-mode={mode}>
      <svg
        className="th-fallback-svg"
        viewBox="0 0 960 540"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="th-d-wall" x1="480" y1="0" x2="480" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1b1410" />
            <stop offset="56%" stopColor="#261c15" />
            <stop offset="100%" stopColor="#130e0b" />
          </linearGradient>
          <linearGradient id="th-d-floor" x1="480" y1="350" x2="480" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2c1f16" />
            <stop offset="100%" stopColor="#120c09" />
          </linearGradient>
          <radialGradient id="th-d-glow" cx="50%" cy="44%" r="54%">
            <stop offset="0%" stopColor="#f8cc82" stopOpacity="0.48" />
            <stop offset="48%" stopColor="#cf853a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#140f0c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="th-d-garden" x1="760" y1="90" x2="760" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#17202b" />
            <stop offset="58%" stopColor="#24333d" />
            <stop offset="100%" stopColor="#1d2c26" />
          </linearGradient>
          <radialGradient id="th-d-lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff1cc" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#e7a24f" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#e7a24f" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="960" height="540" fill="url(#th-d-wall)" />
        <polygon points="0,540 165,356 795,356 960,540" fill="url(#th-d-floor)" />
        <line x1="165" y1="356" x2="795" y2="356" stroke="rgba(232,178,108,0.22)" strokeWidth="1.5" />
        <line x1="165" y1="54" x2="165" y2="356" stroke="rgba(232,178,108,0.14)" strokeWidth="1.2" />
        <line x1="795" y1="54" x2="795" y2="356" stroke="rgba(232,178,108,0.14)" strokeWidth="1.2" />

        <rect x="0" y="0" width="960" height="36" fill="#17100c" />
        <line x1="0" y1="36" x2="960" y2="36" stroke="rgba(232,178,108,0.2)" strokeWidth="1" />

        <circle className="th-fb-room-glow" cx="480" cy="255" r="340" fill="url(#th-d-glow)" />

        {/* 01 PASILYO: Left photo memory wall */}
        <g className={`th-fb-spot${mode === 'alaala' || mode === 'finale' ? ' is-lit' : ''}`}>
          <rect x="44" y="138" width="44" height="58" rx="3" fill="#2c2119" stroke="#d8a869" strokeWidth="2" />
          <rect x="50" y="144" width="32" height="46" fill="#4f3b2c" />
          <rect x="98" y="118" width="46" height="62" rx="3" fill="#2c2119" stroke="#e8be80" strokeWidth="2" />
          <rect x="104" y="124" width="34" height="50" fill="#684c37" />
          <rect x="56" y="208" width="76" height="50" rx="3" fill="#2c2119" stroke="#d8a869" strokeWidth="2" />
          <rect x="62" y="214" width="64" height="38" fill="#59412f" />
          <rect x="34" y="286" width="114" height="10" rx="2" fill="#3a281c" />
        </g>

        {/* 02 KUSINA: Oak table & two mugs */}
        <g className={`th-fb-spot${mode === 'kusina' || mode === 'finale' ? ' is-lit' : ''}`}>
          <line x1="312" y1="36" x2="312" y2="152" stroke="#c89a5b" strokeWidth="2" />
          <path d="M278 178 Q312 146 346 178 Z" fill="#e6b067" />
          <circle cx="312" cy="186" r="76" fill="url(#th-d-lamp)" opacity="0.55" />
          <rect x="228" y="302" width="168" height="14" rx="4" fill="#5a3c27" />
          <rect x="246" y="316" width="10" height="72" fill="#3c2719" />
          <rect x="368" y="316" width="10" height="72" fill="#3c2719" />
          <rect x="288" y="282" width="18" height="20" rx="3" fill="#efe2cf" />
          <path d="M306 287 C312 287 312 297 306 297" stroke="#efe2cf" strokeWidth="2.5" fill="none" />
          <rect x="318" y="282" width="18" height="20" rx="3" fill="#9fb098" />
          <path d="M336 287 C342 287 342 297 336 297" stroke="#9fb098" strokeWidth="2.5" fill="none" />
        </g>

        {/* 03 SALA: Sofa, credenza, record player & bedside lamp */}
        <g className={`th-fb-spot${mode === 'sala' || mode === 'finale' ? ' is-lit' : ''}`}>
          <ellipse cx="520" cy="442" rx="184" ry="38" fill="#33251c" stroke="rgba(232,178,108,0.22)" strokeWidth="1.5" />
          <rect x="430" y="302" width="186" height="58" rx="12" fill="#6b5645" />
          <rect x="422" y="332" width="202" height="38" rx="10" fill="#826a56" />
          <rect x="448" y="312" width="38" height="28" rx="7" fill="#a86d4c" />
          <rect x="546" y="312" width="38" height="28" rx="7" fill="#778971" />
          <rect x="462" y="388" width="118" height="36" rx="4" fill="#3e2a1d" stroke="rgba(232,178,108,0.25)" />
          <rect x="488" y="374" width="66" height="14" rx="2" fill="#231914" stroke="#d5a667" strokeWidth="1.2" />
          <ellipse cx="516" cy="376" rx="18" ry="5" fill="#120f0d" stroke="#8a6b42" strokeWidth="1" />
          <circle cx="516" cy="376" r="3" fill="#e6a95c" />
          <circle cx="660" cy="252" r="88" fill="url(#th-d-lamp)" opacity="0.65" />
          <path d="M642 222 L678 222 L688 264 L632 264 Z" fill="#f5cf93" />
          <rect x="657" y="264" width="6" height="44" fill="#d3a664" />
          <ellipse cx="660" cy="312" rx="18" ry="6" fill="#593f2d" />
        </g>

        {/* 04 BINTANA: Arched evening garden window & crochet blooms */}
        <g className={`th-fb-spot${mode === 'bintana' || mode === 'finale' ? ' is-lit' : ''}`}>
          <path d="M726 312 L726 168 A72 72 0 0 1 870 168 L870 312 Z" fill="url(#th-d-garden)" stroke="#d8aa6b" strokeWidth="4" />
          <line x1="798" y1="96" x2="798" y2="312" stroke="#c89a5c" strokeWidth="3" />
          <line x1="726" y1="212" x2="870" y2="212" stroke="#c89a5c" strokeWidth="3" />
          <circle cx="762" cy="282" r="24" fill="#283d30" />
          <circle cx="834" cy="278" r="28" fill="#22362a" />
          <circle cx="774" cy="242" r="4.5" fill="#f7cf8d" opacity="0.88" />
          <circle cx="826" cy="232" r="4" fill="#f7cf8d" opacity="0.76" />
          <rect x="716" y="310" width="164" height="12" rx="3" fill="#4f3624" />
          <rect x="772" y="286" width="14" height="24" rx="4" fill="#d9cab8" />
          <circle cx="775" cy="280" r="6" fill="#7eb6cc" />
          <circle cx="784" cy="278" r="5.5" fill="#f3eee6" />
        </g>

        {!entered && (
          <g className="th-fb-doorway">
            <rect x="0" y="0" width="280" height="540" fill="#0f0b08" opacity="0.82" />
            <rect x="680" y="0" width="280" height="540" fill="#0f0b08" opacity="0.82" />
            <path d="M280 540 L280 120 A200 110 0 0 1 680 120 L680 540" fill="none" stroke="rgba(232,178,108,0.42)" strokeWidth="3" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function TahananPage({ roomStage } = {}) {
  const [entered, setEntered] = useState(false);
  const [activePlace, setActivePlace] = useState(TAHANAN_JOURNEY[0].id);
  const [visitedPlaces, setVisitedPlaces] = useState(() => new Set());
  const [finale, setFinale] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(null);

  const letterHeadingRef = useRef(null);
  const stageSectionRef = useRef(null);
  const galleryDialogRef = useRef(null);
  const galleryCloseRef = useRef(null);
  const galleryOpenerRef = useRef(null);

  const audio = useTahananAudio(TAHANAN_SONGS);
  const selectedTrack = audio?.selectedTrack ?? TAHANAN_SONGS[0];

  // Restore document title, body/html backgrounds & margins, and theme-color on unmount
  useEffect(() => {
    const previousTitle = document.title;
    const previousBodyMargin = document.body.style.margin;
    const previousBodyBg = document.body.style.backgroundColor;
    const previousHtmlBg = document.documentElement.style.backgroundColor;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousThemeColor = themeMeta ? themeMeta.getAttribute('content') : null;

    document.title = `${TAHANAN_META.title} · 11:11`;
    document.body.style.margin = '0';
    document.body.style.backgroundColor = '#120e0b';
    document.documentElement.style.backgroundColor = '#120e0b';
    if (themeMeta) {
      themeMeta.setAttribute('content', '#120e0b');
    }

    return () => {
      document.title = previousTitle;
      document.body.style.margin = previousBodyMargin;
      document.body.style.backgroundColor = previousBodyBg;
      document.documentElement.style.backgroundColor = previousHtmlBg;
      if (themeMeta) {
        if (previousThemeColor === null) {
          themeMeta.removeAttribute('content');
        } else {
          themeMeta.setAttribute('content', previousThemeColor);
        }
      }
    };
  }, []);

  const currentPlaceIndex = Math.max(
    0,
    TAHANAN_JOURNEY.findIndex((p) => p.id === activePlace)
  );
  const currentPlace = TAHANAN_JOURNEY[currentPlaceIndex] ?? TAHANAN_JOURNEY[0];
  const [stampDate, stampTime] = TAHANAN_META.stamp.split(' · ');

  const handleEnterHome = useCallback(() => {
    setEntered(true);
    setFinale(false);
    setVisitedPlaces((prev) => {
      const next = new Set(prev);
      next.add(activePlace);
      return next;
    });
  }, [activePlace]);

  const handleSelectPlace = useCallback((placeId) => {
    setEntered(true);
    setFinale(false);
    setActivePlace(placeId);
    setVisitedPlaces((prev) => {
      const next = new Set(prev);
      next.add(placeId);
      return next;
    });
  }, []);

  const handleStepPlace = useCallback(
    (delta) => {
      const nextIndex =
        (currentPlaceIndex + delta + TAHANAN_JOURNEY.length) % TAHANAN_JOURNEY.length;
      handleSelectPlace(TAHANAN_JOURNEY[nextIndex].id);
    },
    [currentPlaceIndex, handleSelectPlace]
  );

  const handleOpenFinale = useCallback(() => {
    setEntered(true);
    setFinale(true);
  }, []);

  const handleReplayArrival = useCallback(() => {
    setFinale(false);
    setEntered(false);
    setActivePlace(TAHANAN_JOURNEY[0].id);
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (stageSectionRef.current && typeof stageSectionRef.current.scrollIntoView === 'function') {
      stageSectionRef.current.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, []);

  const handleJumpToLetter = useCallback((event) => {
    event.preventDefault();
    const heading = letterHeadingRef.current;
    if (!heading) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof heading.scrollIntoView === 'function') {
      heading.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
    heading.focus({ preventScroll: true });
  }, []);

  // Gallery modal controls with Escape close, focus trap, and return focus to opener
  const openGalleryAt = useCallback((index, openerEl) => {
    galleryOpenerRef.current = openerEl ?? document.activeElement;
    setGalleryIndex(index);
  }, []);

  const closeGallery = useCallback(() => {
    setGalleryIndex(null);
    const opener = galleryOpenerRef.current;
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
  }, []);

  const stepGallery = useCallback((delta) => {
    setGalleryIndex((idx) => {
      if (idx === null) return null;
      return (idx + delta + TAHANAN_GALLERY.length) % TAHANAN_GALLERY.length;
    });
  }, []);

  useEffect(() => {
    if (galleryIndex === null) return undefined;

    if (galleryCloseRef.current) {
      galleryCloseRef.current.focus();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeGallery();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepGallery(-1);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepGallery(1);
        return;
      }
      if (e.key === 'Tab' && galleryDialogRef.current) {
        const focusables = galleryDialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [galleryIndex, closeGallery, stepGallery]);

  const activePhoto = galleryIndex !== null ? TAHANAN_GALLERY[galleryIndex] : null;
  const stageProps = {
    entered,
    activePlace,
    onSelectPlace: handleSelectPlace,
    mood: 'pahinga',
    finale,
  };

  const liveAnnouncement = !entered
    ? `${TAHANAN_META.title}. ${TAHANAN_META.subtitle}`
    : finale
      ? `11:11 Finale: ${TAHANAN_FINALE.title}`
      : `${currentPlace.number} ${currentPlace.label}: ${currentPlace.title}`;

  const duration = Number.isFinite(audio?.duration) && audio.duration > 0 ? audio.duration : 0;
  const currentTime = Number.isFinite(audio?.currentTime) ? audio.currentTime : 0;

  return (
    <div
      className="tahanan-page"
      data-entered={entered ? 'true' : 'false'}
      data-place={activePlace}
      data-finale={finale ? 'true' : 'false'}
    >
      <div className="th-grain" aria-hidden="true" />
      <div className="th-room-glow" aria-hidden="true" />

      <div className="th-shell">
        <header className="th-topbar">
          <Link to={libraryHref('/tahanan')} className="th-back">
            <span aria-hidden="true">←</span>
            <span>BALIK SA LIBRARY</span>
          </Link>
          <p className="th-stamp" aria-label={TAHANAN_META.stamp}>
            <span className="th-stamp-date">{stampDate}</span>
            {stampTime ? (
              <>
                <span className="th-stamp-sep" aria-hidden="true">
                  {' · '}
                </span>
                <span className="th-stamp-time">{stampTime}</span>
              </>
            ) : null}
          </p>
        </header>

        <main className="th-main">
          {/* ACT 1 & STAGE VIEWPORT */}
          <section
            ref={stageSectionRef}
            className="th-stage-section"
            aria-labelledby="th-page-title"
          >
            <div className="th-cinema-frame">
              <div className="th-scene-layer">
                {typeof roomStage === 'function' ? (
                  roomStage(stageProps)
                ) : (
                  <DefaultRoomScene
                    entered={entered}
                    activePlace={activePlace}
                    finale={finale}
                  />
                )}
              </div>

              {!entered ? (
                <div className="th-doorstep-overlay">
                  <div className="th-doorstep-card">
                    <p className="th-eyebrow">
                      <span className="th-eyebrow-rule" aria-hidden="true" />
                      <span>{TAHANAN_META.dedication}</span>
                    </p>
                    <h1 id="th-page-title" className="th-title">
                      {TAHANAN_META.title}
                    </h1>
                    <p className="th-subtitle">{TAHANAN_META.subtitle}</p>
                    <p className="th-doorstep-intro">{TAHANAN_META.introduction}</p>
                    <div className="th-doorstep-actions">
                      <button
                        type="button"
                        className="th-enter-btn"
                        onClick={handleEnterHome}
                      >
                        Pumasok sa tahanan
                      </button>
                      <a
                        href="#th-letter-heading"
                        className="th-shortcut-link"
                        onClick={handleJumpToLetter}
                      >
                        Basahin ang liham
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="th-stage-hud">
                  <div className="th-hud-title-wrap">
                    <h1 id="th-page-title" className="th-hud-title">
                      {TAHANAN_META.title}
                    </h1>
                    <span className="th-hud-place">
                      {finale
                        ? '11:11 · ANG FINALE'
                        : `${currentPlace.number} · ${currentPlace.label}`}
                    </span>
                  </div>
                  <p className="th-hud-progress">
                    {visitedPlaces.size} / {TAHANAN_JOURNEY.length} sulok
                  </p>
                </div>
              )}
            </div>

            {/* SPATIAL NAVIGATION CONSOLE — ALWAYS ACCESSIBLE */}
            <div className="th-nav-console">
              <div
                className="th-place-tabs"
                role="group"
                aria-label="Mga sulok ng tahanan"
              >
                {TAHANAN_JOURNEY.map((place) => {
                  const isActive = entered && !finale && activePlace === place.id;
                  const isVisited = visitedPlaces.has(place.id);
                  return (
                    <button
                      key={place.id}
                      type="button"
                      className={`th-place-btn${isActive ? ' is-active' : ''}${
                        isVisited ? ' is-visited' : ''
                      }`}
                      aria-pressed={isActive}
                      onClick={() => handleSelectPlace(place.id)}
                    >
                      <span className="th-place-num">{place.number}</span>
                      <span className="th-place-label">{place.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="th-tour-actions">
                {entered && (
                  <>
                    <div className="th-step-group">
                      <button
                        type="button"
                        className="th-step-btn"
                        onClick={() => handleStepPlace(-1)}
                      >
                        ← Nakaraan
                      </button>
                      <button
                        type="button"
                        className="th-step-btn"
                        onClick={() => handleStepPlace(1)}
                      >
                        Susunod →
                      </button>
                    </div>

                    <button
                      type="button"
                      className={`th-finale-btn${finale ? ' is-active' : ''}`}
                      aria-pressed={finale}
                      onClick={handleOpenFinale}
                    >
                      Ang 11:11 natin
                    </button>
                  </>
                )}

                <a
                  href="#th-letter-heading"
                  className="th-inline-letter-link"
                  onClick={handleJumpToLetter}
                >
                  Basahin ang liham
                </a>
              </div>
            </div>

            <p className="th-sr-only" role="status" aria-live="polite" aria-atomic="true">
              {liveAnnouncement}
            </p>
          </section>

          {/* ACT 2 DISCOVERY OR ACT 3 FINALE */}
          {finale ? (
            <section className="th-finale-panel" aria-labelledby="th-finale-heading">
              <p className="th-section-label">11:11 PM · SA TAMANG PANAHON</p>
              <h2 id="th-finale-heading" className="th-finale-title">
                {TAHANAN_FINALE.title}
              </h2>
              <p className="th-finale-body">{TAHANAN_FINALE.body}</p>
              <p className="th-finale-invitation">{TAHANAN_FINALE.invitation}</p>
              <div className="th-finale-actions">
                <a
                  href="#th-letter-heading"
                  className="th-enter-btn"
                  onClick={handleJumpToLetter}
                >
                  Basahin ang liham
                </a>
                <button
                  type="button"
                  className="th-secondary-btn"
                  onClick={handleReplayArrival}
                >
                  Balikan mula sa pintuan
                </button>
              </div>
            </section>
          ) : (
            <section
              className="th-discovery-panel"
              aria-labelledby="th-place-heading"
            >
              <div className="th-discovery-media">
                <figure className="th-memory-figure">
                  <div
                    className={`th-photo-frame${
                      currentPlace.id === 'alaala' ? ' is-strip' : ''
                    }`}
                  >
                    <img
                      src={mediaUrl(currentPlace.photo.src)}
                      alt={currentPlace.photo.alt}
                      className="th-memory-img"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="th-memory-caption">
                    <span className="th-memory-tag">{currentPlace.memory}</span>
                    <span>{currentPlace.photo.caption}</span>
                  </figcaption>
                </figure>

                {currentPlace.id === 'alaala' && (
                  <div className="th-gallery-strip">
                    <p className="th-gallery-heading">MGA LITRATO SA PASILYO</p>
                    <div className="th-gallery-thumbs">
                      {TAHANAN_GALLERY.map((item, idx) => (
                        <button
                          key={item.src}
                          type="button"
                          className="th-thumb-btn"
                          onClick={(e) => openGalleryAt(idx, e.currentTarget)}
                        >
                          <img
                            src={mediaUrl(item.src)}
                            alt={item.alt}
                            className="th-thumb-img"
                            loading="lazy"
                          />
                          <span className="th-thumb-cap">{item.caption}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="th-discovery-copy">
                <p className="th-section-label">
                  {currentPlace.number} · {currentPlace.label} · {currentPlace.object}
                </p>
                <h2 id="th-place-heading" className="th-place-title">
                  {currentPlace.title}
                </h2>
                <p className="th-place-body">{currentPlace.body}</p>
                <p className="th-place-whisper">{currentPlace.whisper}</p>
                <p className="th-place-promise">{currentPlace.promise}</p>

                <div className="th-place-footer-actions">
                  {currentPlace.id === 'alaala' && (
                    <button
                      type="button"
                      className="th-secondary-btn"
                      onClick={(e) => openGalleryAt(0, e.currentTarget)}
                    >
                      Buksan ang mga litrato
                    </button>
                  )}
                  <button
                    type="button"
                    className="th-text-action-btn"
                    onClick={handleOpenFinale}
                  >
                    Pumunta sa 11:11 natin →
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* SINGLE BESPOKE VINYL RECORD PLAYER (POWERED BY useTahananAudio) */}
          <section
            className={`th-turntable-section${
              entered && !finale && activePlace === 'sala' ? ' is-highlighted' : ''
            }`}
            aria-labelledby="th-player-heading"
          >
            <div className="th-turntable-header">
              <div className="th-vinyl-visual" aria-hidden="true">
                <div className={`th-vinyl-disc${audio?.playing ? ' is-spinning' : ''}`}>
                  <span className="th-vinyl-grooves" />
                  <span className="th-vinyl-label" />
                </div>
                <span className={`th-vinyl-arm${audio?.playing ? ' is-engaged' : ''}`} />
              </div>
              <div className="th-turntable-meta">
                <p className="th-section-label">ANG PLAKA NATIN · ANG SALA</p>
                <h2 id="th-player-heading" className="th-turntable-title">
                  {selectedTrack.title}
                </h2>
                <p className="th-turntable-note">{selectedTrack.note}</p>
              </div>
            </div>

            <div className="th-track-list" role="group" aria-label="Mga kanta sa sala">
              {TAHANAN_SONGS.map((song) => {
                const isSelected = selectedTrack.id === song.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    className={`th-track-btn${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => audio?.selectTrack?.(song.id)}
                  >
                    <span className="th-track-title">{song.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="th-player-controls">
              <button
                type="button"
                className="th-play-btn"
                onClick={() => audio?.togglePlayback?.()}
              >
                {audio?.playing ? 'I-pause' : 'I-play'}
              </button>

              <div className="th-seek-wrap">
                <label htmlFor="th-seek-slider" className="th-sr-only">
                  Oras ng kanta
                </label>
                <input
                  id="th-seek-slider"
                  type="range"
                  className="th-seek-slider"
                  min={0}
                  max={duration}
                  step={0.5}
                  value={Math.min(currentTime, duration || 0)}
                  disabled={!duration}
                  onChange={(e) => audio?.seek?.(Number(e.target.value))}
                />
                <div className="th-time-row">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>

            {(audio?.error || audio?.status === 'error') && (
              <div className="th-audio-error" role="alert">
                <p>{audio.error || 'Hindi ma-play ang kanta ngayon.'}</p>
                <button
                  type="button"
                  className="th-secondary-btn"
                  onClick={() => audio?.retry?.()}
                >
                  Subukan ulit
                </button>
              </div>
            )}
          </section>

          {/* FULL LOVE LETTER — ALWAYS DIRECTLY READABLE */}
          <article className="th-letter" aria-labelledby="th-letter-heading">
            <header className="th-letter-header">
              <p className="th-section-label">LIHAM SA 11:11</p>
              <h2
                id="th-letter-heading"
                ref={letterHeadingRef}
                tabIndex={-1}
                className="th-letter-title"
              >
                {TAHANAN_META.letterTitle}
              </h2>
              <p className="th-letter-hook">{TAHANAN_META.hook}</p>
              <div className="th-letter-rule" aria-hidden="true">
                <span />
                <span className="th-letter-diamond" />
                <span />
              </div>
            </header>

            <div className="th-letter-body">
              <p className="th-salutation">{TAHANAN_META.salutation}</p>

              {TAHANAN_LETTER.map((paragraph, index) => (
                <p key={index} className="th-letter-paragraph">
                  {paragraph}
                </p>
              ))}
            </div>

            <footer className="th-letter-signoff">
              <p className="th-signoff-label">{TAHANAN_META.signoff}</p>
              <p className="th-signature">{TAHANAN_META.signature}</p>
              <p className="th-closing">{TAHANAN_META.closing}</p>
            </footer>
          </article>

          {/* BEFORE-SLEEP REMINDERS */}
          <section className="th-reminders" aria-labelledby="th-reminders-label">
            <p id="th-reminders-label" className="th-section-label">
              BAGO MATULOG
            </p>
            <ol className="th-reminders-list">
              {TAHANAN_REMINDERS.map((item, idx) => (
                <li key={item.id} className="th-reminder-item">
                  <span className="th-reminder-num" aria-hidden="true">
                    {REMINDER_NUMERALS[idx] ?? idx + 1}
                  </span>
                  <h3 className="th-reminder-title">{item.title}</h3>
                  <p className="th-reminder-body">{item.body}</p>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className="th-footer">
          <p className="th-footer-stamp">
            {TAHANAN_META.title} · {TAHANAN_META.stamp}
          </p>
          <div className="th-footer-links">
            <button
              type="button"
              className="th-footer-replay"
              onClick={handleReplayArrival}
            >
              Balikan mula sa pintuan
            </button>
            <Link to={libraryHref('/tahanan')} className="th-footer-back">
              <span aria-hidden="true">←</span>
              <span>BALIK SA LIBRARY</span>
            </Link>
          </div>
        </footer>
      </div>

      {/* ACCESSIBLE PHOTO WALL GALLERY MODAL */}
      {activePhoto && (
        <div
          className="th-gallery-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeGallery();
          }}
        >
          <div
            ref={galleryDialogRef}
            className="th-gallery-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Mga litrato natin"
          >
            <div className="th-gallery-dialog-head">
              <p className="th-gallery-counter">
                {galleryIndex + 1} / {TAHANAN_GALLERY.length}
              </p>
              <button
                ref={galleryCloseRef}
                type="button"
                className="th-dialog-close"
                onClick={closeGallery}
              >
                Isara
              </button>
            </div>

            <div className="th-gallery-stage">
              <img
                src={mediaUrl(activePhoto.src)}
                alt={activePhoto.alt}
                className="th-gallery-full-img"
              />
            </div>

            <p className="th-gallery-dialog-caption">{activePhoto.caption}</p>

            <div className="th-gallery-dialog-nav">
              <button
                type="button"
                className="th-secondary-btn"
                onClick={() => stepGallery(-1)}
              >
                ← Nakaraan
              </button>
              <button
                type="button"
                className="th-secondary-btn"
                onClick={() => stepGallery(1)}
              >
                Susunod →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

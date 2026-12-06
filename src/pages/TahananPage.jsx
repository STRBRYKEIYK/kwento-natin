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

const PLACE_ACTIONS = {
  alaala: [
    { action: 'photo:0', label: 'BUKSAN ANG LARAWAN 1' },
    { action: 'photo:1', label: 'BUKSAN ANG LARAWAN 2' },
    { action: 'photo:2', label: 'BUKSAN ANG LARAWAN 3' },
    { action: 'photo:3', label: 'BUKSAN ANG LARAWAN 4' },
  ],
  kusina: [{ action: 'avocadoria', label: 'BUKSAN ANG AVOCADORIA' }],
  sala: [
    { action: 'plushies', label: 'LAPITAN ANG CHICOBARA AT CHICABARA' },
    { action: 'music', label: 'BUKSAN ANG PLAKA' },
  ],
  bintana: [{ action: 'flowers', label: 'LAPITAN ANG MGA BULAKLAK' }],
};

const ACTION_TO_PLACE = {
  avocadoria: 'kusina',
  plushies: 'sala',
  music: 'sala',
  flowers: 'bintana',
};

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
            <stop offset="0%" stopColor="#2e231c" />
            <stop offset="56%" stopColor="#3c2d23" />
            <stop offset="100%" stopColor="#211812" />
          </linearGradient>
          <linearGradient id="th-d-floor" x1="480" y1="350" x2="480" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4c3525" />
            <stop offset="100%" stopColor="#231810" />
          </linearGradient>
          <radialGradient id="th-d-glow" cx="50%" cy="44%" r="56%">
            <stop offset="0%" stopColor="#ffe0a6" stopOpacity="0.54" />
            <stop offset="48%" stopColor="#d98e40" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#221913" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="th-d-garden" x1="760" y1="90" x2="760" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e2d3b" />
            <stop offset="58%" stopColor="#2c414d" />
            <stop offset="100%" stopColor="#243a31" />
          </linearGradient>
        </defs>

        <rect width="960" height="540" fill="url(#th-d-wall)" />
        <polygon points="0,540 165,356 795,356 960,540" fill="url(#th-d-floor)" />
        <line x1="165" y1="356" x2="795" y2="356" stroke="rgba(244,196,126,0.28)" strokeWidth="1.5" />
        <rect x="0" y="0" width="960" height="34" fill="#241a13" />
        <circle cx="480" cy="255" r="360" fill="url(#th-d-glow)" />

        <g className={`th-fb-spot${mode === 'alaala' || mode === 'finale' ? ' is-lit' : ''}`}>
          <rect x="44" y="138" width="44" height="58" rx="3" fill="#3c2d22" stroke="#e4b678" strokeWidth="2" />
          <rect x="98" y="118" width="46" height="62" rx="3" fill="#3c2d22" stroke="#f0c88c" strokeWidth="2" />
          <rect x="56" y="208" width="76" height="50" rx="3" fill="#3c2d22" stroke="#e4b678" strokeWidth="2" />
          <rect x="34" y="286" width="114" height="10" rx="2" fill="#4f3726" />
        </g>

        <g className={`th-fb-spot${mode === 'kusina' || mode === 'finale' ? ' is-lit' : ''}`}>
          <line x1="312" y1="34" x2="312" y2="152" stroke="#d8ab69" strokeWidth="2" />
          <path d="M278 178 Q312 146 346 178 Z" fill="#f1be75" />
          <rect x="228" y="302" width="168" height="14" rx="4" fill="#6f4b32" />
          <rect x="288" y="282" width="18" height="20" rx="3" fill="#f4e8d6" />
          <rect x="318" y="282" width="18" height="20" rx="3" fill="#a6b99f" />
          <ellipse cx="312" cy="296" rx="18" ry="8" fill="#5e8762" stroke="#e4b678" strokeWidth="1.5" />
        </g>

        <g className={`th-fb-spot${mode === 'sala' || mode === 'finale' ? ' is-lit' : ''}`}>
          <ellipse cx="520" cy="442" rx="184" ry="38" fill="#473426" stroke="rgba(244,196,126,0.26)" strokeWidth="1.5" />
          <rect x="430" y="302" width="186" height="58" rx="12" fill="#846b56" />
          <rect x="422" y="332" width="202" height="38" rx="10" fill="#9a7f68" />
          <ellipse cx="500" cy="322" rx="18" ry="14" fill="#b48a66" />
          <ellipse cx="542" cy="322" rx="18" ry="14" fill="#c29873" />
          <rect x="462" y="388" width="118" height="36" rx="4" fill="#4c3525" stroke="rgba(244,196,126,0.28)" />
          <rect x="488" y="374" width="66" height="14" rx="2" fill="#2c2019" stroke="#e3b574" strokeWidth="1.2" />
          <circle cx="516" cy="376" r="4" fill="#f0b768" />
        </g>

        <g className={`th-fb-spot${mode === 'bintana' || mode === 'finale' ? ' is-lit' : ''}`}>
          <path d="M726 312 L726 168 A72 72 0 0 1 870 168 L870 312 Z" fill="url(#th-d-garden)" stroke="#e4b678" strokeWidth="4" />
          <line x1="798" y1="96" x2="798" y2="312" stroke="#d5a667" strokeWidth="3" />
          <line x1="726" y1="212" x2="870" y2="212" stroke="#d5a667" strokeWidth="3" />
          <rect x="716" y="310" width="164" height="12" rx="3" fill="#5e412c" />
          <circle cx="786" cy="280" r="10" fill="#82bdd4" />
          <circle cx="802" cy="278" r="9" fill="#f5f0e8" />
        </g>

        {!entered && (
          <g className="th-fb-doorway">
            <rect x="0" y="0" width="270" height="540" fill="#130e0b" opacity="0.72" />
            <rect x="690" y="0" width="270" height="540" fill="#130e0b" opacity="0.72" />
            <path d="M270 540 L270 120 A210 112 0 0 1 690 120 L690 540" fill="none" stroke="rgba(244,196,126,0.52)" strokeWidth="3" />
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
  const [resetViewKey, setResetViewKey] = useState(0);
  const [overlay, setOverlay] = useState(null); // null | { type: 'photo', index } | { type: 'note', action } | { type: 'music' }

  const letterHeadingRef = useRef(null);
  const stageSectionRef = useRef(null);
  const overlayDialogRef = useRef(null);
  const overlayCloseRef = useRef(null);
  const overlayOpenerRef = useRef(null);

  const audio = useTahananAudio(TAHANAN_SONGS);
  const selectedTrack = audio?.selectedTrack ?? TAHANAN_SONGS[0];

  // Edge-to-edge walnut canvas & clean unmount restoration
  useEffect(() => {
    const previousTitle = document.title;
    const previousBodyMargin = document.body.style.margin;
    const previousBodyBg = document.body.style.backgroundColor;
    const previousHtmlBg = document.documentElement.style.backgroundColor;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousThemeColor = themeMeta ? themeMeta.getAttribute('content') : null;

    document.title = `${TAHANAN_META.title.toUpperCase()} · 11:11`;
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
    setOverlay(null);
    setVisitedPlaces((prev) => {
      const next = new Set(prev);
      next.add(activePlace);
      return next;
    });
  }, [activePlace]);

  const handleSelectPlace = useCallback((placeId) => {
    setEntered(true);
    setFinale(false);
    setOverlay(null);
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

  const handleResetView = useCallback(() => {
    setResetViewKey((k) => k + 1);
  }, []);

  const handleOpenFinale = useCallback(() => {
    setEntered(true);
    setOverlay(null);
    setFinale(true);
  }, []);

  const handleReplayArrival = useCallback(() => {
    setOverlay(null);
    setFinale(false);
    setEntered(false);
    setActivePlace(TAHANAN_JOURNEY[0].id);
    setResetViewKey((k) => k + 1);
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

  const handleInteract = useCallback((action, openerEl) => {
    if (!action) return;
    overlayOpenerRef.current = openerEl ?? document.activeElement;
    setEntered(true);
    setFinale(false);

    if (action.startsWith('photo:')) {
      const parsed = Number.parseInt(action.slice(6), 10);
      const index =
        Number.isFinite(parsed) && parsed >= 0 && parsed < TAHANAN_GALLERY.length ? parsed : 0;
      setActivePlace('alaala');
      setVisitedPlaces((prev) => new Set(prev).add('alaala'));
      setOverlay({ type: 'photo', index });
      return;
    }

    const mappedPlace = ACTION_TO_PLACE[action];
    if (mappedPlace) {
      setActivePlace(mappedPlace);
      setVisitedPlaces((prev) => new Set(prev).add(mappedPlace));
    }

    if (action === 'music') {
      setOverlay({ type: 'music' });
      return;
    }

    if (action === 'avocadoria' || action === 'plushies' || action === 'flowers') {
      setOverlay({ type: 'note', action });
    }
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlay(null);
    const opener = overlayOpenerRef.current;
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
  }, []);

  const stepPhoto = useCallback((delta) => {
    setOverlay((curr) => {
      if (!curr || curr.type !== 'photo') return curr;
      return {
        type: 'photo',
        index: (curr.index + delta + TAHANAN_GALLERY.length) % TAHANAN_GALLERY.length,
      };
    });
  }, []);

  const handleJumpToLetter = useCallback((event) => {
    event.preventDefault();
    setOverlay(null);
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

  // Accessible dialog Escape, arrow navigation, focus trap, and body scroll lock restoration
  useEffect(() => {
    if (!overlay) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (overlayCloseRef.current) {
      overlayCloseRef.current.focus();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeOverlay();
        return;
      }
      if (overlay.type === 'photo' && e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPhoto(-1);
        return;
      }
      if (overlay.type === 'photo' && e.key === 'ArrowRight') {
        e.preventDefault();
        stepPhoto(1);
        return;
      }
      if (e.key === 'Tab' && overlayDialogRef.current) {
        const focusables = overlayDialogRef.current.querySelectorAll(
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
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [overlay, closeOverlay, stepPhoto]);

  const fallbackScene = (
    <DefaultRoomScene entered={entered} activePlace={activePlace} finale={finale} />
  );

  const stageProps = {
    entered,
    activePlace,
    onSelectPlace: handleSelectPlace,
    onInteract: handleInteract,
    resetViewKey,
    mood: 'pahinga',
    finale,
    fallback: fallbackScene,
  };

  const activeActions = PLACE_ACTIONS[activePlace] ?? [];
  const notePlace =
    overlay?.type === 'note'
      ? TAHANAN_JOURNEY.find((p) => p.id === ACTION_TO_PLACE[overlay.action]) ?? currentPlace
      : null;
  const activePhoto = overlay?.type === 'photo' ? TAHANAN_GALLERY[overlay.index] : null;

  const liveAnnouncement = !entered
    ? `${TAHANAN_META.title}. ${TAHANAN_META.subtitle}`
    : finale
      ? `11:11 FINALE: ${TAHANAN_FINALE.title}`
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
          <p className="th-stamp" aria-label={TAHANAN_META.stamp.toUpperCase()}>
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
          {/* UNIFIED INTERACTIVE HOME STAGE */}
          <section
            ref={stageSectionRef}
            className="th-stage-section"
            aria-labelledby="th-page-title"
          >
            <div className="th-cinema-frame">
              <div className="th-scene-layer">
                {typeof roomStage === 'function' ? roomStage(stageProps) : fallbackScene}
              </div>

              {!entered ? (
                <div className="th-doorstep-overlay">
                  <div className="th-doorstep-card">
                    <p className="th-eyebrow">
                      <span className="th-eyebrow-rule" aria-hidden="true" />
                      <span>HAPPY FOURTH MONTHSARY · {TAHANAN_META.dedication}</span>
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
                        PUMASOK SA TAHANAN
                      </button>
                      <a
                        href="#th-letter-heading"
                        className="th-shortcut-link"
                        onClick={handleJumpToLetter}
                      >
                        BASAHIN ANG LIHAM
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <>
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

                    <div className="th-hud-right">
                      <p className="th-hud-progress">
                        {visitedPlaces.size} / {TAHANAN_JOURNEY.length} SULOK
                      </p>
                      {!finale && (
                        <details className="th-stage-help">
                          <summary className="th-stage-help-toggle">
                            TULONG · MGA BAGAY
                          </summary>
                          <div className="th-stage-help-menu">
                            <p className="th-stage-help-note">
                              PINDUTIN ANG MGA BAGAY SA SILID O PUMILI RITO:
                            </p>
                            <div
                              className="th-object-actions"
                              role="group"
                              aria-label="MGA BAGAY SA SILID"
                            >
                              {activeActions.map((item) => (
                                <button
                                  key={item.action}
                                  type="button"
                                  className="th-object-btn"
                                  onClick={(e) => handleInteract(item.action, e.currentTarget)}
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </details>
                      )}
                    </div>
                  </div>

                  {!finale && (
                    <div className="th-stage-caption-bar">
                      <p className="th-stage-hint">
                        {currentPlace.title} · PINDUTIN ANG MGA BAGAY SA SILID O I-DRAG PARA TUMINGIN
                      </p>
                    </div>
                  )}

                  {/* IN-SCENE 11:11 FINALE OVERLAY */}
                  {finale && (
                    <div className="th-finale-overlay" aria-labelledby="th-finale-heading">
                      <div className="th-finale-card">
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
                            BASAHIN ANG LIHAM
                          </a>
                          <button
                            type="button"
                            className="th-secondary-btn"
                            onClick={handleReplayArrival}
                          >
                            BALIKAN MULA SA PINTUAN
                          </button>
                          <button
                            type="button"
                            className="th-secondary-btn"
                            onClick={() => handleSelectPlace(activePlace)}
                          >
                            BUMALIK SA MGA SILID
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* COMPACT SCENE DOCK: FOUR PLACES + CONTEXTUAL IN-SCENE OBJECT ACTIONS */}
            <div className="th-stage-dock">
              <div
                className="th-place-tabs"
                role="group"
                aria-label="MGA SULOK NG TAHANAN"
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

              <div className="th-dock-utils">
                {entered && (
                  <div className="th-step-group">
                    <button
                      type="button"
                      className="th-step-btn"
                      onClick={() => handleStepPlace(-1)}
                    >
                      ← NAKARAAN
                    </button>
                    <button
                      type="button"
                      className="th-step-btn"
                      onClick={() => handleStepPlace(1)}
                    >
                      SUSUNOD →
                    </button>
                    <button
                      type="button"
                      className="th-step-btn"
                      onClick={handleResetView}
                    >
                      IBALIK ANG TINGIN
                    </button>
                  </div>
                )}

                <div className="th-dock-right">
                  {audio?.playing && overlay?.type !== 'music' && (
                    <button
                      type="button"
                      className="th-now-playing-btn"
                      onClick={(e) => handleInteract('music', e.currentTarget)}
                    >
                      TUMUTUGTOG: {selectedTrack.title} · BUKSAN ANG PLAKA
                    </button>
                  )}
                  {entered && (
                    <button
                      type="button"
                      className={`th-finale-btn${finale ? ' is-active' : ''}`}
                      aria-pressed={finale}
                      onClick={handleOpenFinale}
                    >
                      ANG 11:11 NATIN
                    </button>
                  )}
                  <a
                    href="#th-letter-heading"
                    className="th-inline-letter-link"
                    onClick={handleJumpToLetter}
                  >
                    BASAHIN ANG LIHAM
                  </a>
                </div>
              </div>
            </div>

            <p className="th-sr-only" role="status" aria-live="polite" aria-atomic="true">
              {liveAnnouncement}
            </p>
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
              BALIKAN MULA SA PINTUAN
            </button>
            <Link to={libraryHref('/tahanan')} className="th-footer-back">
              <span aria-hidden="true">←</span>
              <span>BALIK SA LIBRARY</span>
            </Link>
          </div>
        </footer>
      </div>

      {/* INTEGRATED IN-SCENE SHEETS & PHOTO LIGHTBOX */}
      {overlay && (
        <div
          className="th-sheet-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeOverlay();
          }}
        >
          <div
            ref={overlayDialogRef}
            className={`th-sheet-dialog${overlay.type === 'photo' ? ' is-photo' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={
              overlay.type === 'photo'
                ? 'MGA LITRATO SA PASILYO'
                : overlay.type === 'music'
                  ? 'ANG PLAKA NATIN'
                  : notePlace?.label || 'MUNTING PAALALA'
            }
          >
            <div className="th-sheet-head">
              <p className="th-sheet-kicker">
                {overlay.type === 'photo'
                  ? `LARAWAN ${overlay.index + 1} / ${TAHANAN_GALLERY.length}`
                  : overlay.type === 'music'
                    ? 'ANG PLAKA NATIN · ANG SALA'
                    : `${notePlace?.number} · ${notePlace?.label} · ${notePlace?.object}`}
              </p>
              <button
                ref={overlayCloseRef}
                type="button"
                className="th-dialog-close"
                onClick={closeOverlay}
              >
                ISARA
              </button>
            </div>

            {overlay.type === 'photo' && activePhoto && (
              <div className="th-photo-sheet-body">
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
                    onClick={() => stepPhoto(-1)}
                  >
                    ← NAKARAAN
                  </button>
                  <button
                    type="button"
                    className="th-secondary-btn"
                    onClick={() => stepPhoto(1)}
                  >
                    SUSUNOD →
                  </button>
                </div>
              </div>
            )}

            {overlay.type === 'note' && notePlace && (
              <div className="th-note-sheet-body">
                <div className="th-note-sheet-photo">
                  <img
                    src={mediaUrl(notePlace.photo.src)}
                    alt={notePlace.photo.alt}
                    className="th-note-sheet-img"
                  />
                  <p className="th-note-sheet-cap">
                    <span className="th-memory-tag">{notePlace.memory}</span>
                    <span>{notePlace.photo.caption}</span>
                  </p>
                </div>
                <div className="th-note-sheet-copy">
                  <h2 className="th-place-title">{notePlace.title}</h2>
                  <p className="th-place-body">{notePlace.body}</p>
                  <p className="th-place-whisper">{notePlace.whisper}</p>
                  <p className="th-place-promise">{notePlace.promise}</p>
                </div>
              </div>
            )}

            {overlay.type === 'music' && (
              <div className="th-music-sheet-body">
                <div className="th-turntable-header">
                  <div className="th-vinyl-visual" aria-hidden="true">
                    <div className={`th-vinyl-disc${audio?.playing ? ' is-spinning' : ''}`}>
                      <span className="th-vinyl-label" />
                    </div>
                    <span className={`th-vinyl-arm${audio?.playing ? ' is-engaged' : ''}`} />
                  </div>
                  <div className="th-turntable-meta">
                    <h2 className="th-turntable-title">{selectedTrack.title}</h2>
                    <p className="th-turntable-note">{selectedTrack.note}</p>
                  </div>
                </div>

                <div className="th-track-list" role="group" aria-label="MGA KANTA SA SALA">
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
                        {song.title}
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
                    {audio?.playing ? 'I-PAUSE' : 'I-PLAY'}
                  </button>

                  <div className="th-seek-wrap">
                    <label htmlFor="th-seek-slider" className="th-sr-only">
                      ORAS NG KANTA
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
                    <p>{audio.error || 'HINDI MA-PLAY ANG KANTA NGAYON.'}</p>
                    <button
                      type="button"
                      className="th-secondary-btn"
                      onClick={() => audio?.retry?.()}
                    >
                      SUBUKAN ULIT
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

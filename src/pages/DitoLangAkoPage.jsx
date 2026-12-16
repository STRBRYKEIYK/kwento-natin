import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import {
  DITO_META,
  ROOM_OBJECTS,
  SCENE_MEDIA,
} from '../dito-lang-ako/content/manifest.js';
import { useDitoLangAkoAudio } from '../dito-lang-ako/hooks/useDitoLangAkoAudio.js';
import { DoorOpening } from '../dito-lang-ako/components/DoorOpening.jsx';
import { RoomScene } from '../dito-lang-ako/components/RoomScene.jsx';
import { RoomNavigation } from '../dito-lang-ako/components/RoomNavigation.jsx';
import { ListeningNook } from '../dito-lang-ako/components/ListeningNook.jsx';
import { HugCompanion } from '../dito-lang-ako/components/HugCompanion.jsx';
import { PrayerCorner } from '../dito-lang-ako/components/PrayerCorner.jsx';
import { LetterBox } from '../dito-lang-ako/components/LetterBox.jsx';
import { QuietWindow } from '../dito-lang-ako/components/QuietWindow.jsx';
import { PromiseFrame } from '../dito-lang-ako/components/PromiseFrame.jsx';
import './DitoLangAkoPage.css';

export default function DitoLangAkoPage() {
  const [entered, setEntered] = useState(false);
  const [activeObjectId, setActiveObjectId] = useState(null);
  const [listeningStarters, setListeningStarters] = useState(false);
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== 'undefined' && Boolean(document.hidden),
  );
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );

  const audio = useDitoLangAkoAudio();
  const lastTriggerRef = useRef(null);
  const dialogCloseBtnRef = useRef(null);
  const closeGuardRef = useRef(null);

  const visibleObjects = ROOM_OBJECTS.filter((item) => item.visible !== false).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  const registerCloseGuard = useCallback((fn) => {
    closeGuardRef.current = fn;
  }, []);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = DITO_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) themeMeta.setAttribute('content', DITO_META.themeColor);

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(Boolean(mediaQuery?.matches));
    mediaQuery?.addEventListener?.('change', onMotionChange);

    // Preload room and window photos gently unless data-saver is enabled
    const saveData = Boolean(navigator.connection?.saveData);
    if (!saveData && typeof Image !== 'undefined') {
      [SCENE_MEDIA.room, SCENE_MEDIA.window].forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    }

    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme) themeMeta.setAttribute('content', prevTheme);
      mediaQuery?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      const hidden = Boolean(document.hidden);
      setPageHidden(hidden);
      audio.handleVisibilityPause(hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [audio]);

  const closeImmediately = useCallback(() => {
    audio.stopVoice();
    setActiveObjectId(null);
    setListeningStarters(false);
    const trigger = lastTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
    }
  }, [audio]);

  const requestClosePanel = useCallback(() => {
    if (closeGuardRef.current) {
      closeGuardRef.current();
      return;
    }
    closeImmediately();
  }, [closeImmediately]);

  useEffect(() => {
    if (!activeObjectId) return undefined;
    const focusTimer = setTimeout(() => {
      dialogCloseBtnRef.current?.focus({ preventScroll: true });
    }, 20);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClosePanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeObjectId, requestClosePanel]);

  const handleSelectObject = useCallback(
    (objectId, triggerElement = null) => {
      audio.stopVoice();
      if (triggerElement) {
        lastTriggerRef.current = triggerElement;
      }
      setListeningStarters(false);
      setActiveObjectId(objectId);
    },
    [audio],
  );

  const handleSwitchObject = useCallback(
    (objectId) => {
      audio.stopVoice();
      setListeningStarters(false);
      setActiveObjectId(objectId);
    },
    [audio],
  );

  const handleTalkFromPromise = useCallback(() => {
    audio.stopVoice();
    setListeningStarters(true);
    setActiveObjectId('sofa');
  }, [audio]);

  const renderPanelContent = () => {
    switch (activeObjectId) {
      case 'sofa':
        return (
          <ListeningNook
            audio={audio}
            onClose={closeImmediately}
            onNavigateObject={handleSwitchObject}
            startOnStarters={listeningStarters}
            registerCloseGuard={registerCloseGuard}
          />
        );
      case 'capybara':
        return <HugCompanion audio={audio} onClose={closeImmediately} />;
      case 'bible':
        return <PrayerCorner audio={audio} onClose={closeImmediately} />;
      case 'letterbox':
        return <LetterBox onClose={closeImmediately} />;
      case 'window':
        return <QuietWindow audio={audio} onClose={closeImmediately} />;
      case 'frame':
        return (
          <PromiseFrame
            audio={audio}
            onClose={closeImmediately}
            onTalkToChico={handleTalkFromPromise}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="dla-page"
      data-page-hidden={pageHidden ? 'true' : 'false'}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
    >
      <div className="dla-grain" aria-hidden="true" />

      <header className="dla-topbar">
        <Link to={libraryHref('/dito-lang-ako')} className="dla-topbar-link">
          <span aria-hidden="true">←</span> Regalos
        </Link>

        <div className="dla-topbar-brand">
          <span className="dla-topbar-time">11:11 PM</span>
          <span className="dla-topbar-name">Dito Lang Ako</span>
        </div>

        <div className="dla-topbar-controls">
          {entered && (
            <button
              type="button"
              className="dla-topbar-btn"
              onClick={() => {
                setActiveObjectId(null);
                setEntered(false);
              }}
            >
              Pintuan
            </button>
          )}
          <button
            type="button"
            className={`dla-topbar-btn${audio.ambientEnabled ? ' is-active' : ''}`}
            onClick={() => void audio.toggleAmbient()}
            aria-pressed={audio.ambientEnabled}
            aria-label={audio.ambientEnabled ? 'Patayin ang ambient na tunog' : 'Buksan ang ambient na tunog'}
          >
            {audio.ambientEnabled ? 'Tunog: Bukas' : 'Tunog: Off'}
          </button>
        </div>
      </header>

      <main className="dla-main">
        {!entered ? (
          <DoorOpening
            onEnter={() => setEntered(true)}
            audio={audio}
            reducedMotion={reducedMotion}
          />
        ) : (
          <div className="dla-room-view">
            <div className="dla-room-header">
              <p className="dla-edition-pill">{DITO_META.editionLabel}</p>
              <h1 className="dla-room-title">{DITO_META.title}</h1>
              <p className="dla-room-subtitle">{DITO_META.subtitle}</p>
            </div>

            <RoomScene
              objects={visibleObjects}
              activeObjectId={activeObjectId}
              onSelectObject={handleSelectObject}
              reducedMotion={reducedMotion}
            />

            <RoomNavigation
              objects={visibleObjects}
              activeObjectId={activeObjectId}
              onSelectObject={handleSelectObject}
            />
          </div>
        )}
      </main>

      {activeObjectId && (
        <div
          className="dla-modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              requestClosePanel();
            }
          }}
        >
          <div
            className="dla-modal-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dla-panel-title"
          >
            <div className="dla-modal-bar">
              <button
                ref={dialogCloseBtnRef}
                type="button"
                className="dla-modal-close"
                onClick={requestClosePanel}
              >
                <span aria-hidden="true">←</span> Balik sa room
              </button>
            </div>
            {renderPanelContent()}
          </div>
        </div>
      )}
    </div>
  );
}

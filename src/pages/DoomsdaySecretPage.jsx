import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { mediaUrl } from '../media.js';
import { SAFE_ART } from '../doomsday-secret/public-config.js';
import { useReleaseClock } from '../doomsday-secret/useReleaseClock.js';
import { useReveal } from '../doomsday-secret/useReveal.js';
import LockedGiftScene from '../doomsday-secret/LockedGiftScene.jsx';
import GiftRevealScene from '../doomsday-secret/GiftRevealScene.jsx';
import '../styles/doomsday-type.css';
import '../doomsday-secret/doomsday-secret.css';

const AMBIENCE_URL = mediaUrl('/assets/doomsday-clock/clock-tick.mp3');

function SoundIcon({ enabled }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      {enabled ? (
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}

export default function DoomsdaySecretPage() {
  const clock = useReleaseClock();
  const revealState = useReveal({
    releaseStatus: clock.status,
    onServerLocked: clock.forceLocked,
  });

  const headingRef = useRef(null);
  const audioRef = useRef(null);
  const [soundOn, setSoundOn] = useState(false);
  const backHref = useMemo(() => libraryHref('/doomsday-secret'), []);

  const isRevealedStage = revealState.stage === 'revealing' || revealState.stage === 'revealed';
  const realm =
    revealState.stage === 'revealed'
      ? 'imperial'
      : revealState.stage === 'revealing' || clock.status === 'ready'
        ? 'convergence'
        : 'classic';

  const announcement = useMemo(() => {
    if (revealState.stage === 'revealed') return 'Surprise revealed.';
    if (revealState.stage === 'revealing') return 'Opening your surprise.';
    if (revealState.stage === 'requesting') return 'Requesting authorized reveal.';
    if (revealState.errorMessage) return revealState.errorMessage;
    if (clock.status === 'ready') return 'Reveal unlocked and ready to open.';
    if (clock.status === 'unverified') return 'Offline. Verifying reveal time.';
    if (clock.verifyingBoundary) return 'Verifying reveal time with server.';
    return '';
  }, [clock.status, clock.verifyingBoundary, revealState.errorMessage, revealState.stage]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = '11:11 PM · The Doomsday Secret';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeMeta) return undefined;
    const prevTheme = themeMeta.getAttribute('content');
    themeMeta.setAttribute('content', realm === 'imperial' ? '#F6F2E9' : '#080D0A');
    return () => {
      if (prevTheme !== null) themeMeta.setAttribute('content', prevTheme);
    };
  }, [realm]);

  useEffect(() => {
    return () => {
      const el = audioRef.current;
      if (el) {
        el.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleSound = () => {
    const el = audioRef.current;
    if (!el) return;
    if (soundOn) {
      el.pause();
      setSoundOn(false);
      return;
    }
    el.volume = 0.36;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => setSoundOn(true)).catch(() => setSoundOn(false));
    } else {
      setSoundOn(true);
    }
  };

  const backdropSrc =
    realm === 'imperial'
      ? SAFE_ART.imperialHall
      : realm === 'convergence'
        ? SAFE_ART.convergence
        : SAFE_ART.classicHall;

  return (
    <div className="ds-page" data-realm={realm} lang="tl">
      <audio ref={audioRef} src={AMBIENCE_URL} preload="none" loop />

      <div className="ds-backdrop" aria-hidden="true">
        <img
          src={backdropSrc}
          alt=""
          className="ds-backdrop-img"
          loading="eager"
          decoding="async"
        />
        <div className="ds-backdrop-scrim" />
        <div className="ds-particles" />
      </div>

      <div className="ds-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <header className="ds-topbar">
        <Link to={backHref} className="ds-top-link">
          <span aria-hidden="true">←</span>
          <span>LIBRARY</span>
        </Link>

        <span className="ds-top-stamp">
          <span className="ds-hide-tiny">AVENGERS: DOOMSDAY · </span>
          <span>11:11</span>
        </span>

        <div className="ds-topbar-right">
          <button
            type="button"
            className={`ds-top-link ds-sound-btn${soundOn ? ' is-on' : ''}`}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Mute ambience' : 'Play ambience'}
            onClick={toggleSound}
          >
            <SoundIcon enabled={soundOn} />
            <span className="ds-hide-tiny">{soundOn ? 'ON' : 'SOUND'}</span>
          </button>

          <Link to="/doomsday-clock/" className="ds-top-link">
            <span className="ds-hide-tiny">DOOMSDAY </span>
            <span>CLOCK</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>

      {isRevealedStage ? (
        <GiftRevealScene
          stage={revealState.stage}
          reveal={revealState.reveal}
          nowMs={clock.nowMs}
          onSkipCeremony={revealState.skipCeremony}
          onReplayReveal={revealState.replayReveal}
          backHref={backHref}
        />
      ) : (
        <LockedGiftScene
          clock={clock}
          revealState={revealState}
          onRequestReveal={revealState.requestReveal}
          headingRef={headingRef}
          backHref={backHref}
        />
      )}
    </div>
  );
}

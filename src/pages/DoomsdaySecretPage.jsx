import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { SAFE_ART } from '../doomsday-secret/public-config.js';
import { useReleaseClock } from '../doomsday-secret/useReleaseClock.js';
import { useReveal } from '../doomsday-secret/useReveal.js';
import LockedGiftScene from '../doomsday-secret/LockedGiftScene.jsx';
import GiftRevealScene from '../doomsday-secret/GiftRevealScene.jsx';
import '../doomsday-secret/doomsday-secret.css';

export default function DoomsdaySecretPage() {
  const clock = useReleaseClock();
  const revealState = useReveal({
    releaseStatus: clock.status,
    onServerLocked: clock.forceLocked,
  });

  const headingRef = useRef(null);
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

  const backdropSrc =
    realm === 'imperial'
      ? SAFE_ART.imperialHall
      : realm === 'convergence'
        ? SAFE_ART.convergence
        : SAFE_ART.classicHall;

  return (
    <div className="ds-page" data-realm={realm} lang="tl">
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
          <span>Library</span>
        </Link>
        <span className="ds-top-stamp">11:11 PM · DEC 22</span>
        <Link to="/doomsday-clock/" className="ds-top-link">
          <span>Clock</span>
          <span aria-hidden="true">→</span>
        </Link>
      </header>

      {isRevealedStage ? (
        <GiftRevealScene
          stage={revealState.stage}
          reveal={revealState.reveal}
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

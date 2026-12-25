import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { BackLink } from '../library/BackLink.jsx';
import { libraryHref } from './libraryData.js';
import { EXPERIENCE_CONFIG } from '../bound-together/config/experienceConfig.js';
import { useRevealCountdown } from '../bound-together/hooks/useRevealCountdown.js';
import { Chapter01Countdown } from '../bound-together/sections/Chapter01Countdown.jsx';
import { Chapter02OpeningLetter } from '../bound-together/sections/Chapter02OpeningLetter.jsx';
import '../bound-together/styles/bound-together.css';

// Lazily loaded only after Stage Two unlocks and Chica clicks "Open our little story",
// ensuring Stage One (11:11 AM teaser) carries zero reveal chapters or Scripture in DOM.
const BoundTogetherStory = lazy(() => import('../bound-together/sections/BoundTogetherStory.jsx'));

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

export default function BoundTogetherPage() {
  const { isUnlocked, countdown, journey, isDevPreviewAvailable, devPreviewMode, setDevPreviewMode } =
    useRevealCountdown({
      teaserStartIso: EXPERIENCE_CONFIG.teaserStartIso,
      revealTimestampIso: EXPERIENCE_CONFIG.revealTimestampIso,
      unlockStorageKey: EXPERIENCE_CONFIG.unlockStorageKey,
    });

  const [envelopeStage, setEnvelopeStage] = useState('sealed');
  const [storyOpened, setStoryOpened] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [audioOn, setAudioOn] = useState(false);
  const audioRef = useRef(null);

  const backHref = useMemo(() => libraryHref('/bound-together'), []);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = isUnlocked ? EXPERIENCE_CONFIG.browserTitle : EXPERIENCE_CONFIG.teaserBrowserTitle;
    return () => {
      document.title = prevTitle;
    };
  }, [isUnlocked]);

  useEffect(() => {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeMeta) return undefined;
    const prev = themeMeta.getAttribute('content');
    themeMeta.setAttribute('content', '#101010');
    return () => {
      if (prev !== null) themeMeta.setAttribute('content', prev);
    };
  }, []);

  // Choreograph Stage Two entrance: sealed -> breaking wax seal -> unfolded envelope + title reveal.
  useEffect(() => {
    if (!isUnlocked) {
      setEnvelopeStage('sealed');
      setStoryOpened(false);
      setLightboxIndex(null);
      return undefined;
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) {
      setEnvelopeStage('opened');
      return undefined;
    }

    const breakTimer = window.setTimeout(() => setEnvelopeStage('breaking'), 180);
    const openTimer = window.setTimeout(() => setEnvelopeStage('opened'), 820);
    return () => {
      window.clearTimeout(breakTimer);
      window.clearTimeout(openTimer);
    };
  }, [isUnlocked]);

  useEffect(() => {
    return () => {
      const el = audioRef.current;
      if (el) {
        el.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleOpenStory = useCallback(() => {
    if (storyOpened) {
      scrollToSection('chapter-midnight');
      return;
    }
    setStoryOpened(true);
    window.setTimeout(() => scrollToSection('chapter-midnight'), 160);
  }, [storyOpened]);

  const handleRereadLetter = useCallback(() => scrollToSection('chapter-letter'), []);
  const handleRevisitBracelets = useCallback(() => scrollToSection('chapter-unveiling'), []);
  const handleReturnStart = useCallback(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  const handleToggleAudio = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (audioOn) {
      el.pause();
      setAudioOn(false);
      return;
    }
    el.volume = 0.35;
    const promise = el.play();
    if (promise && typeof promise.then === 'function') {
      promise.then(() => setAudioOn(true)).catch(() => setAudioOn(false));
    } else {
      setAudioOn(true);
    }
  }, [audioOn]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bt-page" lang="tl">
        {EXPERIENCE_CONFIG.audio.src ? (
          <audio ref={audioRef} src={EXPERIENCE_CONFIG.audio.src} preload="none" loop />
        ) : null}

        {isUnlocked && storyOpened ? (
          <div className="bt-progress" aria-hidden="true">
            <motion.span className="bt-progress__bar" style={{ scaleX: smoothProgress }} />
          </div>
        ) : null}

        <header className="bt-topbar">
          <BackLink to={backHref} label="Library" />
          {EXPERIENCE_CONFIG.audio.src ? (
            <button
              type="button"
              className="bt-audio-toggle"
              aria-pressed={audioOn}
              onClick={handleToggleAudio}
            >
              {audioOn ? 'Pause' : 'Play'} · {EXPERIENCE_CONFIG.audio.label}
            </button>
          ) : null}
        </header>

        <main>
          {!isUnlocked ? (
            <Chapter01Countdown countdown={countdown} journey={journey} />
          ) : (
            <>
              <Chapter02OpeningLetter
                envelopeStage={envelopeStage}
                storyOpened={storyOpened}
                onOpenStory={handleOpenStory}
              />

              {storyOpened ? (
                <Suspense fallback={null}>
                  <BoundTogetherStory
                    lightboxIndex={lightboxIndex}
                    onOpenPhoto={setLightboxIndex}
                    onClosePhoto={() => setLightboxIndex(null)}
                    onSelectPhotoIndex={setLightboxIndex}
                    onRereadLetter={handleRereadLetter}
                    onRevisitBracelets={handleRevisitBracelets}
                    onReturnStart={handleReturnStart}
                  />
                </Suspense>
              ) : null}
            </>
          )}
        </main>

        {isDevPreviewAvailable ? (
          <aside className="bt-dev-bar" aria-label="Development preview controls">
            <span>Dev</span>
            <button
              type="button"
              className={devPreviewMode === 'countdown' ? 'is-active' : ''}
              onClick={() => setDevPreviewMode('countdown')}
            >
              11:11 AM
            </button>
            <button
              type="button"
              className={devPreviewMode === 'story' ? 'is-active' : ''}
              onClick={() => setDevPreviewMode('story')}
            >
              11:11 PM
            </button>
            {devPreviewMode !== null ? (
              <button type="button" onClick={() => setDevPreviewMode(null)}>
                Live
              </button>
            ) : null}
          </aside>
        ) : null}
      </div>
    </MotionConfig>
  );
}

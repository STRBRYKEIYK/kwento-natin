import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { BackLink } from '../library/BackLink.jsx';
import { libraryHref } from './libraryData.js';
import { EXPERIENCE_CONFIG } from '../little-things/config/experienceConfig.js';
import { STORY_CONTENT } from '../little-things/config/storyContent.js';
import { VintageEnvelope } from '../little-things/components/VintageEnvelope.jsx';
import { Chapter01Letter } from '../little-things/sections/Chapter01Letter.jsx';
import '../little-things/styles/little-things.css';

// Lazily load Chapters 2–5 and Tonight's Prayer until the wax-sealed envelope is opened.
const ScrapbookJourney = lazy(() => import('../little-things/sections/ScrapbookJourney.jsx'));

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

export default function LittleThingsPage() {
  const [envelopeStage, setEnvelopeStage] = useState('sealed');
  const [journeyMounted, setJourneyMounted] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const audioRef = useRef(null);
  const timersRef = useRef([]);

  const backHref = useMemo(() => libraryHref('/little-things'), []);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = EXPERIENCE_CONFIG.browserTitle;
    document.documentElement.classList.add('lt-html-active');
    document.body.classList.add('lt-body-active');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    themeMeta?.setAttribute('content', EXPERIENCE_CONFIG.themeColor);

    return () => {
      document.title = prevTitle;
      document.documentElement.classList.remove('lt-html-active');
      document.body.classList.remove('lt-body-active');
      if (themeMeta && prevTheme !== null && prevTheme !== undefined) {
        themeMeta.setAttribute('content', prevTheme);
      }
      timersRef.current.forEach(id => window.clearTimeout(id));
      timersRef.current = [];
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleOpenEnvelope = useCallback(() => {
    if (envelopeStage !== 'sealed') return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) {
      setEnvelopeStage('opened');
      setJourneyMounted(true);
      timersRef.current.push(window.setTimeout(() => scrollToId('chapter-letter'), 60));
      return;
    }

    setEnvelopeStage('breaking');
    timersRef.current.push(
      window.setTimeout(() => {
        setEnvelopeStage('opened');
        setJourneyMounted(true);
      }, 560),
    );
    timersRef.current.push(
      window.setTimeout(() => {
        scrollToId('chapter-letter');
      }, 1150),
    );
  }, [envelopeStage]);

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

  const handleReturnTop = useCallback(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  const handleRevisitLetter = useCallback(() => scrollToId('chapter-letter'), []);

  const { opening } = STORY_CONTENT;
  const isOpened = envelopeStage === 'opened';

  return (
    <MotionConfig reducedMotion="user">
      <div className="lt-page" lang="tl">
        {EXPERIENCE_CONFIG.audio.src ? (
          <audio ref={audioRef} src={EXPERIENCE_CONFIG.audio.src} preload="none" loop />
        ) : null}

        {isOpened ? (
          <div className="lt-progress" aria-hidden="true">
            <motion.span className="lt-progress__bar" style={{ scaleX: smoothProgress }} />
          </div>
        ) : null}

        <header className="lt-topbar">
          <BackLink to={backHref} label="Library" />
          <span className="lt-topbar__stamp">
            {opening.time} · {opening.date}
          </span>
          {EXPERIENCE_CONFIG.audio.src ? (
            <button
              type="button"
              className="lt-audio-btn"
              aria-pressed={audioOn}
              onClick={handleToggleAudio}
            >
              {audioOn ? 'Pause' : 'Play'} · {EXPERIENCE_CONFIG.audio.label}
            </button>
          ) : null}
        </header>

        <main>
          {/* Opening Experience — 11:11 PM */}
          <section className="lt-hero" aria-labelledby="lt-hero-title">
            <div className="lt-hero__ambient" aria-hidden="true">
              <span className="lt-star lt-star--a" />
              <span className="lt-star lt-star--b" />
              <span className="lt-star lt-star--c" />
              <span className="lt-star lt-star--d" />
              <span className="lt-star lt-star--e" />
            </div>

            <div className="lt-hero__inner">
              <p className="lt-hero__time">{opening.time}</p>
              <h1 id="lt-hero-title" className="lt-hero__title">
                {opening.title}
              </h1>
              <p className="lt-hero__subtitle">{opening.subtitle}</p>
              <p className="lt-hero__epigraph">{opening.epigraph}</p>

              <VintageEnvelope
                stage={envelopeStage}
                onOpen={handleOpenEnvelope}
                toLabel={opening.envelopeTo}
                fromLabel={opening.envelopeFrom}
              />

              {!isOpened ? (
                <div className="lt-hero__cta">
                  <p className="lt-hero__hint">{opening.openPrompt}</p>
                  <button
                    type="button"
                    className="lt-primary-btn"
                    onClick={handleOpenEnvelope}
                    disabled={envelopeStage === 'breaking'}
                  >
                    {envelopeStage === 'breaking' ? 'BINUBUKSAN…' : opening.openButton}
                  </button>
                </div>
              ) : (
                <div className="lt-hero__cta">
                  <button
                    type="button"
                    className="lt-primary-btn lt-primary-btn--ghost"
                    onClick={handleRevisitLetter}
                  >
                    BASAHIN ANG KABANATA ISA ↓
                  </button>
                </div>
              )}
            </div>
          </section>

          {journeyMounted ? (
            <>
              <Chapter01Letter />
              <Suspense
                fallback={
                  <div className="lt-loading" role="status" aria-live="polite">
                    BINUBUKSAN ANG SCRAPBOOK…
                  </div>
                }
              >
                <ScrapbookJourney
                  onReturnTop={handleReturnTop}
                  onRevisitLetter={handleRevisitLetter}
                />
              </Suspense>
            </>
          ) : null}
        </main>
      </div>
    </MotionConfig>
  );
}

import { useEffect, useMemo } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { BackLink } from '../library/BackLink.jsx';
import { libraryHref } from './libraryData.js';
import { DEV_PREVIEW_PRESETS, EXPERIENCE_CONFIG } from '../new-year-2027/config/experienceConfig.js';
import { CHAPTERS } from '../new-year-2027/data/chaptersData.js';
import { ExperienceProvider, useExperience } from '../new-year-2027/context/ExperienceProvider.jsx';
import { ExperienceErrorBoundary } from '../new-year-2027/components/ExperienceErrorBoundary.jsx';
import { AccessibilityManager } from '../new-year-2027/components/AccessibilityManager.jsx';
import { ChapterNavigation } from '../new-year-2027/components/ChapterNavigation.jsx';
import { CinematicIntro } from '../new-year-2027/components/CinematicIntro.jsx';
import { Last1111Clock } from '../new-year-2027/components/Last1111Clock.jsx';
import { MemoryConstellation } from '../new-year-2027/components/MemoryConstellation.jsx';
import { RoomOfLetters } from '../new-year-2027/components/RoomOfLetters.jsx';
import { MidnightCountdown } from '../new-year-2027/components/MidnightCountdown.jsx';
import { MidnightTransition } from '../new-year-2027/components/MidnightTransition.jsx';
import { NewYearLetter } from '../new-year-2027/components/NewYearLetter.jsx';
import { UnwrittenPagesBook } from '../new-year-2027/components/UnwrittenPagesBook.jsx';
import { PrayerScene } from '../new-year-2027/components/PrayerScene.jsx';
import { SunriseFinale } from '../new-year-2027/components/SunriseFinale.jsx';
import '../new-year-2027/styles/new-year-2027.css';

function NewYear2027Shell() {
  const {
    setActiveAct,
    isUnlocked,
    isDevPreviewAvailable,
    devPresetId,
    setDevPreset,
    experienceState,
    scrollToAct,
  } = useExperience();

  const backHref = useMemo(() => libraryHref('/new-year-2027'), []);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 150, damping: 28, restDelta: 0.001 });

  // Track which act is currently in view for navigation highlight & audio crossfades.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observers = [];
    CHAPTERS.forEach(chapter => {
      const el = document.getElementById(chapter.sectionId);
      if (!el) return;
      const obs = new IntersectionObserver(
        entries => {
          if (entries[0]?.isIntersecting) setActiveAct(chapter.id);
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.01 },
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach(o => o.disconnect());
  }, [isUnlocked, setActiveAct]);

  return (
    <div className={`ny27-page ny27-state-${experienceState.toLowerCase()}`} lang="en">
      <AccessibilityManager />
      <div className="ny27-scroll-progress" aria-hidden="true">
        <motion.span className="ny27-scroll-progress__bar" style={{ scaleX: smoothProgress }} />
      </div>

      <header className="ny27-topbar">
        <BackLink to={backHref} label="Library" />
        <span className="ny27-topbar__stamp">
          {isUnlocked ? '2027 · First 12:00' : '2026 · Last 11:11'}
        </span>
      </header>

      <main id="ny27-main" className="ny27-main">
        <CinematicIntro />
        <Last1111Clock />
        <MemoryConstellation />
        <RoomOfLetters />
        <MidnightCountdown />
        <MidnightTransition />
        <NewYearLetter />

        {isUnlocked ? (
          <>
            <UnwrittenPagesBook />
            <PrayerScene />
            <SunriseFinale />
          </>
        ) : (
          <section id="ny27-act-8" className="ny27-act ny27-act-locked-tail" aria-label="Chapters unlocking at midnight">
            <div className="ny27-container ny27-locked-tail__card">
              <p className="ny27-eyebrow">Acts VIII – X · Waiting for Midnight</p>
              <h2 className="ny27-heading">The Next Year Begins at 12:00 AM</h2>
              <p className="ny27-lead">
                Our 365 unwritten pages, our prayer for 2027, and the first sunrise back in our midnight room will open together when the countdown reaches zero.
              </p>
              <div id="ny27-act-9" />
              <div id="ny27-act-10" />
              <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => scrollToAct('act-5')}>
                Return to countdown
              </button>
            </div>
          </section>
        )}
      </main>

      <ChapterNavigation />

      {import.meta.env.DEV && isDevPreviewAvailable ? (
        <aside className="ny27-dev-bar" aria-label="Development time preview controls">
          <span className="ny27-dev-bar__tag">DEV</span>
          {DEV_PREVIEW_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              className={devPresetId === preset.id ? 'is-active' : ''}
              onClick={() => setDevPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </aside>
      ) : null}
    </div>
  );
}

export default function NewYear2027Page() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = EXPERIENCE_CONFIG.browserTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    themeMeta?.setAttribute('content', EXPERIENCE_CONFIG.themeColor);
    document.documentElement.classList.add('ny27-html-active');

    return () => {
      document.title = prevTitle;
      document.documentElement.classList.remove('ny27-html-active');
      if (themeMeta && prevTheme !== null && prevTheme !== undefined) {
        themeMeta.setAttribute('content', prevTheme);
      }
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ExperienceErrorBoundary>
        <ExperienceProvider>
          <NewYear2027Shell />
        </ExperienceProvider>
      </ExperienceErrorBoundary>
    </MotionConfig>
  );
}

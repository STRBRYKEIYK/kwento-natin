import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { BackLink } from '../library/BackLink.jsx';
import { libraryHref } from './libraryData.js';
import { HOME_META } from '../our-little-home/homeContent.js';
import { useRoomExplorer } from '../our-little-home/hooks/useRoomExplorer.js';
import { useHomeAmbience } from '../our-little-home/hooks/useHomeAmbience.js';
import { HomeHero } from '../our-little-home/sections/HomeHero.jsx';
import { TwoRoomsToday } from '../our-little-home/sections/TwoRoomsToday.jsx';
import { WordsFromToday } from '../our-little-home/sections/WordsFromToday.jsx';
import { HomeExplorer } from '../our-little-home/sections/HomeExplorer.jsx';
import { PrayerCorner } from '../our-little-home/sections/PrayerCorner.jsx';
import { ClosingLetter } from '../our-little-home/sections/ClosingLetter.jsx';
import '../our-little-home/OurLittleHome.css';

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  target.scrollIntoView({
    behavior: prefersReduced ? 'auto' : 'smooth',
    block: 'start',
  });
}

export default function OurLittleHomePage() {
  const backHref = useMemo(() => libraryHref('/our-little-home'), []);
  const explorer = useRoomExplorer();
  const ambience = useHomeAmbience();
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = HOME_META.title;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    themeMeta?.setAttribute('content', HOME_META.themeColor);

    const descMeta = document.querySelector('meta[name="description"]');
    const prevDesc = descMeta?.getAttribute('content');
    descMeta?.setAttribute('content', HOME_META.description);

    document.documentElement.classList.add('olh-html-active');
    document.body.classList.add('olh-body-active');

    return () => {
      document.title = prevTitle;
      document.documentElement.classList.remove('olh-html-active');
      document.body.classList.remove('olh-body-active');
      if (themeMeta && prevTheme !== null && prevTheme !== undefined) {
        themeMeta.setAttribute('content', prevTheme);
      }
      if (descMeta && prevDesc !== null && prevDesc !== undefined) {
        descMeta.setAttribute('content', prevDesc);
      }
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Honor direct fragment links like /our-little-home/#letter cleanly on mount.
  useEffect(() => {
    const hash = window.location.hash?.replace(/^#/, '');
    if (!hash) return undefined;
    const el = document.getElementById(hash);
    if (!el) return undefined;
    const timer = window.setTimeout(() => {
      scrollToSection(hash);
    }, 60);
    return () => window.clearTimeout(timer);
  }, []);

  const handleScrollTo = useCallback(sectionId => {
    scrollToSection(sectionId);
  }, []);

  const handleReplayRooms = useCallback(() => {
    explorer.resetExplorer();
    scrollToSection('our-home');
  }, [explorer]);

  const soundLabel = ambience.unavailable
    ? 'Sound unavailable'
    : ambience.playing
      ? 'Pause ambience'
      : 'Quiet ambience';

  return (
    <MotionConfig reducedMotion="user">
      <div className="olh-page" lang="en">
        <a href="#olh-main" className="olh-skip-link">
          Skip to main content
        </a>

        <header className={`olh-topbar${scrolled ? ' is-scrolled' : ' is-over-hero'}`}>
          <div className="olh-progress" aria-hidden="true">
            <motion.span className="olh-progress__bar" style={{ scaleX: smoothProgress }} />
          </div>
          <BackLink to={backHref} label="Library" />
          <div className="olh-topbar__meta">
            <span className="olh-topbar__stamp">{HOME_META.dateLabel}</span>
            <button
              type="button"
              className={`olh-sound-btn${ambience.playing ? ' is-playing' : ''}${ambience.unavailable ? ' is-unavailable' : ''}`}
              aria-pressed={ambience.playing}
              onClick={ambience.toggle}
            >
              <span aria-hidden="true" className="olh-sound-btn__icon">
                {ambience.playing ? '❚❚' : '♪'}
              </span>
              <span>{soundLabel}</span>
            </button>
          </div>
        </header>

        <main id="olh-main">
          <HomeHero
            hasError={Boolean(explorer.assetErrors.hero)}
            onImageError={() => explorer.markAssetError('hero')}
            onScrollTo={handleScrollTo}
          />
          <TwoRoomsToday
            assetErrors={explorer.assetErrors}
            onImageError={explorer.markAssetError}
          />
          <WordsFromToday onScrollTo={handleScrollTo} />
          <HomeExplorer
            rooms={explorer.rooms}
            activeRoom={explorer.activeRoom}
            activeRoomId={explorer.activeRoomId}
            activeObject={explorer.activeObject}
            activeObjectId={explorer.activeObjectId}
            assetErrors={explorer.assetErrors}
            onSelectRoom={explorer.selectRoom}
            onPrevRoom={explorer.selectPrevRoom}
            onNextRoom={explorer.selectNextRoom}
            onToggleObject={explorer.toggleObject}
            onImageError={explorer.markAssetError}
            onScrollTo={handleScrollTo}
          />
          <PrayerCorner />
          <ClosingLetter
            backHref={backHref}
            onReplayRooms={handleReplayRooms}
          />
        </main>
      </div>
    </MotionConfig>
  );
}

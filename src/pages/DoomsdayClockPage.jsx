import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENT, CHAPTERS, LETTER } from '../doomsday-clock/content.js';
import { useDoomsdayClock } from '../doomsday-clock/useDoomsdayClock.js';
import { useJourney } from '../doomsday-clock/useJourney.js';
import { useDoomsdayWizard } from '../doomsday-clock/useDoomsdayWizard.js';
import { formatManilaTime } from '../doomsday-clock/map.js';
import {
  computeCharBudget,
  splitTextIntoPages,
  useViewportMetrics,
} from '../doomsday-clock/pagination.js';
import JourneyPanel from '../doomsday-clock/JourneyPanel.jsx';
import { libraryHref } from './libraryData.js';
import './DoomsdayClockPage.css';

const ASSET_BASE = '/scenes/doomsday-clock/';

const ASSETS = {
  classicClockDesktop: `${ASSET_BASE}doomsday-clock-hero.webp`,
  classicClockMobile: `${ASSET_BASE}doomsday-clock-mobile.webp`,
  imperialClockDesktop: `${ASSET_BASE}god-emperor-clock-hero.webp`,
  imperialClockMobile: `${ASSET_BASE}god-emperor-clock-mobile.webp`,
  convergenceDesktop: `${ASSET_BASE}midnight-convergence.webp`,
  convergenceMobile: `${ASSET_BASE}midnight-convergence-mobile.webp`,
  classicSurface: `${ASSET_BASE}classic-metal-surface.webp`,
  imperialSurface: `${ASSET_BASE}imperial-metal-surface.webp`,
  officialPoster: '/scenes/doomsday-official-poster.jpg',
};

const IMAGE_META = {
  'two-reserved-seats.webp': {
    w: 1672,
    h: 941,
    mw: 999,
    mh: 750,
    alt: 'Illustrative emerald velvet pair of cinema seats facing a glowing screen',
    caption: 'Illustrative cinema seats — not actual Cinema 4.',
  },
  'classic-doom-concept-poster.webp': {
    w: 724,
    h: 1086,
    alt: 'Original emerald-and-obsidian architectural cathedral concept art',
    caption: 'Architectural concept art — not an official poster.',
  },
  'classic-metal-surface.webp': {
    w: 724,
    h: 1086,
    alt: 'Brushed emerald steel and etched marble texture',
    caption: 'Doomsday Green motif.',
  },
  'god-emperor-doom-concept-poster.webp': {
    w: 724,
    h: 1086,
    alt: 'Original ivory-and-gold architectural sanctuary concept art',
    caption: 'Architectural concept art — not an official poster.',
  },
  'midnight-convergence.webp': {
    w: 1672,
    h: 941,
    mw: 941,
    mh: 941,
    alt: 'Emerald steel and imperial gold rings converging around a starry portal',
    caption: 'An imagined convergence.',
  },
};

const PHASE_COPY = {
  'date-day': {
    title: "IT'S DOOMSDAY!",
    announcement: "IT'S DOOMSDAY! Dumating na ang December 23.",
  },
  showtime: {
    title: 'SHOWTIME NA!',
    announcement: 'SHOWTIME NA! Oras na ng 2:45 PM screening.',
  },
  memory: {
    title: 'ISANG ARAW NA PAGBABALIKAN NATIN',
    announcement: 'ISANG ARAW NA PAGBABALIKAN NATIN.',
  },
  countdown: {
    announcement: 'Countdown active.',
  },
};

const pad2 = value => String(Math.max(0, Number.isFinite(value) ? Math.floor(value) : 0)).padStart(2, '0');

function ClockDial({
  variant,
  remaining,
  desktopSrc,
  mobileSrc,
  apertureLabel,
  zeroTitle,
  zeroSubtitle,
  compactMode = false,
  ariaLabel,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const reached = remaining.totalSeconds === 0;
  const showDays = remaining.days > 0;

  if (compactMode) {
    return (
      <div
        className={`dc-dial-compact dc-dial-compact--${variant}`}
        role="timer"
        aria-label={ariaLabel}
      >
        <span className="dc-dial-kicker">{apertureLabel}</span>
        {!reached ? (
          <div className="dc-dial-compact-row">
            {showDays ? (
              <span className="dc-dial-compact-unit">
                <strong>{pad2(remaining.days)}</strong>
                <small>{remaining.days === 1 ? 'DAY' : 'DAYS'}</small>
              </span>
            ) : null}
            <span className="dc-dial-compact-unit">
              <strong>{pad2(remaining.hours)}</strong>
              <small>HRS</small>
            </span>
            <span className="dc-dial-compact-unit">
              <strong>{pad2(remaining.minutes)}</strong>
              <small>MIN</small>
            </span>
            <span className="dc-dial-compact-unit">
              <strong>{pad2(remaining.seconds)}</strong>
              <small>SEC</small>
            </span>
          </div>
        ) : (
          <strong className="dc-dial-zero-title">{zeroTitle}</strong>
        )}
      </div>
    );
  }

  return (
    <div
      className={`dc-dial-stage dc-dial-stage--${variant}${imgFailed ? ' is-art-fallback' : ''}`}
      role="timer"
      aria-label={ariaLabel}
    >
      {!imgFailed ? (
        <picture className="dc-dial-picture" aria-hidden="true">
          <source media="(min-width: 768px)" srcSet={desktopSrc} width={1672} height={941} />
          <img
            src={mobileSrc}
            width={941}
            height={941}
            alt=""
            className="dc-dial-art"
            loading="eager"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        </picture>
      ) : null}

      <div className="dc-dial-aperture">
        <div className="dc-dial-readout">
          <span className="dc-dial-kicker">{apertureLabel}</span>
          {!reached ? (
            <>
              {showDays ? (
                <div className="dc-dial-days">
                  <span className="dc-dial-days-num">{pad2(remaining.days)}</span>
                  <span className="dc-dial-days-unit">
                    {remaining.days === 1 ? 'DAY' : 'DAYS'}
                  </span>
                </div>
              ) : null}
              <div className="dc-dial-hms">
                <div className="dc-dial-unit">
                  <span className="dc-dial-num">{pad2(remaining.hours)}</span>
                  <span className="dc-dial-lbl">HRS</span>
                </div>
                <span className="dc-dial-sep" aria-hidden="true">
                  :
                </span>
                <div className="dc-dial-unit">
                  <span className="dc-dial-num">{pad2(remaining.minutes)}</span>
                  <span className="dc-dial-lbl">MIN</span>
                </div>
                <span className="dc-dial-sep" aria-hidden="true">
                  :
                </span>
                <div className="dc-dial-unit">
                  <span className="dc-dial-num">{pad2(remaining.seconds)}</span>
                  <span className="dc-dial-lbl">SEC</span>
                </div>
              </div>
            </>
          ) : (
            <div className="dc-dial-zero">
              <strong className="dc-dial-zero-title">{zeroTitle}</strong>
              <span className="dc-dial-zero-digits">00 : 00 : 00</span>
              <span className="dc-dial-zero-sub">{zeroSubtitle}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ChapterArtwork({ image, imageMobile, chapterNumber }) {
  const [failed, setFailed] = useState(false);
  if (!image) return null;
  const meta = IMAGE_META[image] || {
    w: 1672,
    h: 941,
    alt: `Original artwork for chapter ${chapterNumber}`,
    caption: 'Original decorative artwork.',
  };
  const desktopUrl = `${ASSET_BASE}${image}`;
  const mobileUrl = imageMobile ? `${ASSET_BASE}${imageMobile}` : null;

  return (
    <figure className={`dc-story-figure${failed ? ' is-fallback' : ''}`}>
      <div className="dc-story-media-box">
        {!failed ? (
          mobileUrl ? (
            <picture className="dc-story-picture">
              <source media="(min-width: 768px)" srcSet={desktopUrl} width={meta.w} height={meta.h} />
              <img
                src={mobileUrl}
                width={meta.mw || meta.w}
                height={meta.mh || meta.h}
                alt={meta.alt}
                loading="eager"
                decoding="async"
                className="dc-story-img"
                onError={() => setFailed(true)}
              />
            </picture>
          ) : (
            <img
              src={desktopUrl}
              width={meta.w}
              height={meta.h}
              alt={meta.alt}
              loading="eager"
              decoding="async"
              className="dc-story-img"
              onError={() => setFailed(true)}
            />
          )
        ) : (
          <div className="dc-story-fallback" aria-hidden="true" />
        )}
      </div>
      <figcaption className="dc-story-caption">{meta.caption}</figcaption>
    </figure>
  );
}

export default function DoomsdayClockPage() {
  // Mounted ONCE at route level so timers and private sharing survive all scenes & subpages.
  const { day, screening, phase, timeSource } = useDoomsdayClock();
  const journey = useJourney();
  const wizard = useDoomsdayWizard();
  const stageRef = useRef(null);
  const textBoxRef = useRef(null);
  const viewport = useViewportMetrics(stageRef);

  const [menuOpen, setMenuOpen] = useState(false);
  const [clockTab, setClockTab] = useState(() => (wizard.requestedShowtime ? 'showtime' : 'day'));
  const [passTab, setPassTab] = useState('details'); // 'details' | 'gifts'
  const [passFactPage, setPassFactPage] = useState(0);
  const [storyScale, setStoryScale] = useState(1);
  const [letterScale, setLetterScale] = useState(1);
  const [phaseAnnouncement, setPhaseAnnouncement] = useState('');
  const [posterFailed, setPosterFailed] = useState(false);
  const prevPhaseRef = useRef(phase);

  const backHref = libraryHref('/doomsday-clock');
  const timeSourceLabel =
    timeSource === 'server' ? 'Philippine time · synced' : 'Philippine time · device clock';
  const seatsLabel = EVENT.seats.join(' & ');
  const activePhase = PHASE_COPY[phase] || PHASE_COPY.countdown;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = '11:11 PM · The Doomsday Clock — Avengers: Doomsday';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content') || null;
    if (themeMeta) themeMeta.setAttribute('content', '#050b08');
    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme !== null) themeMeta.setAttribute('content', prevTheme);
    };
  }, []);

  useEffect(() => {
    if (wizard.requestedShowtime) setClockTab('showtime');
  }, [wizard.requestedShowtime]);

  useEffect(() => {
    if (phase !== prevPhaseRef.current) {
      prevPhaseRef.current = phase;
      setPhaseAnnouncement(PHASE_COPY[phase]?.announcement || '');
    }
  }, [phase]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = e => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Reset adaptive scale factors whenever viewport size, font scale, or active scene changes.
  const activeChapter = wizard.scene.chapterId
    ? CHAPTERS.find(c => c.id === wizard.scene.chapterId) || null
    : null;

  useEffect(() => {
    setStoryScale(1);
  }, [activeChapter?.id, viewport.stageWidth, viewport.stageHeight, viewport.rootFontSize]);

  useEffect(() => {
    setLetterScale(1);
  }, [viewport.stageWidth, viewport.stageHeight, viewport.rootFontSize]);

  const showDualClocks =
    viewport.stageWidth >= 920 && viewport.stageHeight >= 460 && viewport.fontScale <= 1.25;
  const compactClockMode = viewport.stageHeight < 330 || viewport.fontScale >= 1.55;
  const isPassFullDesktop =
    viewport.stageWidth >= 780 && viewport.stageHeight >= 440 && viewport.fontScale <= 1.25;
  const passFactChunkSize =
    viewport.fontScale >= 1.85 && viewport.stageWidth < 430
      ? 1
      : viewport.stageHeight < 340 || viewport.stageWidth < 360 || viewport.fontScale >= 1.2
        ? 2
        : 5;
  const isPassPagedFacts = !isPassFullDesktop && passFactChunkSize < 5;
  const showStoryArtInline =
    Boolean(activeChapter?.image) && viewport.stageHeight >= 390 && viewport.fontScale < 1.55;
  const isStoryWide = viewport.stageWidth >= 768 && showStoryArtInline;
  const passHasThreeTabs = !isPassFullDesktop;
  const effectivePassTab = !passHasThreeTabs && passTab === 'poster' ? 'details' : passTab;

  // Story chapter pagination (never truncates or drops any word).
  const storyPages = useMemo(() => {
    if (!activeChapter) return [[]];
    const items = [{ text: activeChapter.body, kind: 'body' }];
    if (activeChapter.note) items.push({ text: activeChapter.note, kind: 'note' });
    const hasActionBtn = Boolean(activeChapter.href && activeChapter.linkLabel);
    const textW = isStoryWide ? Math.floor(viewport.stageWidth * 0.52) : viewport.stageWidth - 58;
    const actionReserve = hasActionBtn ? 54 : 0;
    const textH = isStoryWide
      ? Math.max(72, viewport.stageHeight - 205 - actionReserve)
      : Math.max(
          56,
          viewport.stageHeight -
            (showStoryArtInline ? 310 : viewport.fontScale >= 1.5 ? 270 : 205) -
            actionReserve,
        );
    const budget = computeCharBudget({
      boxWidth: Math.min(textW, 600),
      boxHeight: textH,
      fontSizePx: viewport.rootFontSize,
      lineHeight: 1.58,
      scaleFactor: storyScale,
    });
    return splitTextIntoPages(items, budget);
  }, [
    activeChapter,
    isStoryWide,
    showStoryArtInline,
    viewport.stageWidth,
    viewport.stageHeight,
    viewport.rootFontSize,
    viewport.fontScale,
    storyScale,
  ]);

  // Complete letter pagination (all 6 paragraphs preserved verbatim in exact order).
  const letterPages = useMemo(() => {
    const items = LETTER.map((text, idx) => ({
      text,
      kind: idx === LETTER.length - 1 ? 'signoff' : 'body',
    }));
    const isShortLandscape = viewport.vh <= 440 && viewport.vw >= 560;
    const textW = Math.min(viewport.stageWidth - 72, 620);
    // Reserve height for folio header + Replay/Library action row on EVERY page
    // so the final page never triggers a mid-letter re-pagination.
    const reserve = isShortLandscape ? 160 : viewport.fontScale >= 1.5 ? 255 : 225;
    const textH = Math.max(40, viewport.stageHeight - reserve);
    const budget = computeCharBudget({
      boxWidth: textW,
      boxHeight: textH,
      fontSizePx: viewport.rootFontSize * 1.12,
      lineHeight: isShortLandscape ? 1.45 : 1.65,
      scaleFactor: letterScale,
    });
    return splitTextIntoPages(items, budget);
  }, [
    viewport.vw,
    viewport.vh,
    viewport.stageWidth,
    viewport.stageHeight,
    viewport.rootFontSize,
    viewport.fontScale,
    letterScale,
  ]);

  const activeSubPageCount = activeChapter
    ? storyPages.length
    : wizard.scene.id === 'letter'
      ? letterPages.length
      : 1;

  const clampedSubPage = Math.min(wizard.currentSubPage, Math.max(0, activeSubPageCount - 1));

  useEffect(() => {
    if (wizard.currentSubPage !== clampedSubPage) {
      wizard.setSubPage(wizard.scene.id, clampedSubPage);
    }
  }, [wizard.currentSubPage, clampedSubPage, wizard.scene.id, wizard.setSubPage]);

  // DOM fit refiner: inspect inner card/body containers too so zero lines clip behind overflow:hidden.
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const isOverflowing = node => Boolean(node && node.scrollHeight > node.clientHeight + 1);
    const storyCard = el.querySelector('.dc-story-card');
    const storyText = el.querySelector('.dc-story-text-col');
    const letterFolio = el.querySelector('.dc-letter-folio');
    const letterBody = el.querySelector('.dc-letter-body');

    if (
      activeChapter &&
      storyScale > 0.14 &&
      (isOverflowing(el) || isOverflowing(storyCard) || isOverflowing(storyText))
    ) {
      setStoryScale(prev => Math.max(0.14, +(prev * 0.78).toFixed(2)));
    } else if (
      wizard.scene.id === 'letter' &&
      letterScale > 0.14 &&
      (isOverflowing(el) || isOverflowing(letterFolio) || isOverflowing(letterBody))
    ) {
      setLetterScale(prev => Math.max(0.14, +(prev * 0.78).toFixed(2)));
    }
  });

  const activeStoryBlocks = activeChapter ? storyPages[clampedSubPage] || [] : [];
  const activeLetterBlocks = wizard.scene.id === 'letter' ? letterPages[clampedSubPage] || [] : [];
  const isStoryLastPage = Boolean(activeChapter) && clampedSubPage >= storyPages.length - 1;
  const isLetterLastPage = wizard.scene.id === 'letter' && clampedSubPage >= letterPages.length - 1;

  const classicZeroTitle =
    phase === 'memory'
      ? 'ISANG ARAW NA PAGBABALIKAN NATIN'
      : phase === 'showtime'
        ? 'SHOWTIME NA!'
        : "IT'S DOOMSDAY!";
  const imperialZeroTitle =
    phase === 'memory' ? 'ISANG ARAW NA PAGBABALIKAN NATIN' : 'SHOWTIME NA!';

  const progressPct = ((wizard.sceneIndex + 1) / wizard.totalScenes) * 100;
  const activeSharingLease = journey.session?.own || null;
  const activeSharingEndTime = activeSharingLease?.expiresAt
    ? formatManilaTime(activeSharingLease.expiresAt)
    : '';
  const globalAnnouncement = wizard.sceneAnnouncement || phaseAnnouncement;

  const passFacts = [
    { label: 'DATE', value: EVENT.dateLabel },
    { label: 'SHOWTIME', value: EVENT.showtimeLabel },
    { label: 'CINEMA', value: `${EVENT.venue} · ${EVENT.cinema}` },
    { label: 'SEATS', value: seatsLabel, seats: true },
    { label: 'TREATS', value: 'Popcorn & drinks · Two classic cheeseburgers', wide: true },
  ];
  const factGroups = [];
  if (isPassPagedFacts) {
    for (let i = 0; i < passFacts.length; i += passFactChunkSize) {
      factGroups.push(passFacts.slice(i, i + passFactChunkSize));
    }
  } else {
    factGroups.push(passFacts);
  }
  const safeFactPage = Math.min(passFactPage, factGroups.length - 1);

  const chapterIdx = activeChapter ? CHAPTERS.findIndex(c => c.id === activeChapter.id) : -1;
  const chapterTone =
    activeChapter?.id === 'convergence'
      ? 'convergence'
      : chapterIdx % 2 === 1
        ? 'imperial'
        : 'classic';

  const handleMenuGo = id => {
    setMenuOpen(false);
    wizard.go(id);
  };

  return (
    <div
      className="dc-page"
      data-phase={phase}
      data-scene={wizard.scene.id}
      style={{ '--dc-vvh': `${viewport.vh}px` }}
      lang="tl"
    >
      <div className="dc-ambient" aria-hidden="true" />
      <div className="dc-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {globalAnnouncement}
      </div>

      {/* Minimal Top Bar — NO numbered 01–10 rail */}
      <header className="dc-topbar">
        <div className="dc-topbar-inner">
          <Link to={backHref} className="dc-chrome-btn">
            <span aria-hidden="true">←</span>
            <span className="dc-hide-tiny">Library</span>
          </Link>

          <span className="dc-topbar-title">{wizard.scene.shortTitle}</span>

          <button
            type="button"
            className="dc-chrome-btn"
            aria-expanded={menuOpen}
            aria-controls="dc-scene-menu"
            onClick={() => setMenuOpen(open => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
        <div className="dc-hairline-progress" aria-hidden="true">
          <div className="dc-hairline-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </header>

      {/* Discreet Named Scene Menu Overlay */}
      {menuOpen ? (
        <div
          id="dc-scene-menu"
          className="dc-menu-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Go to scene"
          onClick={e => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <div className="dc-menu-sheet">
            <div className="dc-menu-head">
              <span className="dc-menu-heading">THE DOOMSDAY CLOCK</span>
              <button
                type="button"
                className="dc-chrome-btn"
                onClick={() => setMenuOpen(false)}
              >
                Close
              </button>
            </div>

            <div className="dc-menu-grid">
              {wizard.scenes.map(item => {
                const isCurrent = item.id === wizard.scene.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`dc-menu-item${isCurrent ? ' is-current' : ''}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => handleMenuGo(item.id)}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}
            </div>

            <p className="dc-menu-note">
              Original fan-inspired 11:11 gift · artwork is decorative, not official movie posters.
            </p>
          </div>
        </div>
      ) : null}

      {/* Compact Global Active-Sharing Bar (always visible while sharing is active) */}
      {activeSharingLease ? (
        <div
          className="dc-global-share-bar"
          role="region"
          aria-label="Active location sharing controls"
        >
          <span className="dc-global-share-status">
            <span className="dc-global-share-dot" aria-hidden="true" />
            <span>
              Until <strong>{activeSharingEndTime}</strong>
            </span>
          </span>
          <div className="dc-global-share-actions">
            {wizard.scene.id !== 'journey' ? (
              <button
                type="button"
                className="dc-global-share-link"
                onClick={() => wizard.go('journey')}
              >
                Journey
              </button>
            ) : null}
            <button
              type="button"
              className="dc-btn dc-btn--stop dc-btn--xs"
              onClick={() => journey.stop()}
              disabled={journey.busy}
            >
              STOP SHARING
            </button>
          </div>
        </div>
      ) : null}

      {/* Finite Zero-Scroll Central Scene Stage */}
      <main ref={stageRef} className="dc-stage">
        {/* Scene 1: Clocks */}
        {wizard.scene.id === 'clocks' ? (
          <section
            key="clocks"
            className={`dc-pane dc-pane--clocks${showDualClocks ? ' is-dual' : ''}`}
            aria-labelledby="dc-hero-title"
          >
            <div className="dc-clocks-head">
              <h1
                id="dc-hero-title"
                ref={wizard.headingRef}
                tabIndex={-1}
                className="dc-clocks-title"
              >
                THE DOOMSDAY CLOCK
              </h1>
              {viewport.stageHeight >= 420 && viewport.fontScale < 1.55 ? (
                <p className="dc-clocks-sub">
                  {phase === 'countdown'
                    ? 'TWO PEOPLE. ONE DESTINATION.'
                    : activePhase.title}
                </p>
              ) : null}
            </div>

            {!showDualClocks ? (
              <div className="dc-subtabs" role="tablist" aria-label="Select countdown clock">
                <button
                  type="button"
                  role="tab"
                  aria-selected={clockTab === 'day'}
                  className={`dc-subtab${clockTab === 'day' ? ' is-active' : ''}`}
                  onClick={() => setClockTab('day')}
                >
                  Date Day
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={clockTab === 'showtime'}
                  className={`dc-subtab${clockTab === 'showtime' ? ' is-active' : ''}`}
                  onClick={() => setClockTab('showtime')}
                >
                  Showtime
                </button>
              </div>
            ) : null}

            <div className={`dc-clocks-grid${showDualClocks ? ' is-dual' : ''}`}>
              {showDualClocks || clockTab === 'day' ? (
                <div className="dc-clock-card dc-clock-card--classic">
                  <ClockDial
                    variant="classic"
                    remaining={day}
                    desktopSrc={ASSETS.classicClockDesktop}
                    mobileSrc={ASSETS.classicClockMobile}
                    apertureLabel="DEC 23 · 12:00 AM"
                    zeroTitle={classicZeroTitle}
                    zeroSubtitle="Dec 23 · Date Day"
                    compactMode={compactClockMode}
                    ariaLabel={`Classic Doomsday countdown until ${EVENT.dayTargetLabel}`}
                  />
                  <p className="dc-clock-target">{EVENT.dayTargetLabel}</p>
                </div>
              ) : null}

              {showDualClocks || clockTab === 'showtime' ? (
                <div
                  id="screening-clock"
                  className="dc-clock-card dc-clock-card--imperial"
                >
                  <ClockDial
                    variant="imperial"
                    remaining={screening}
                    desktopSrc={ASSETS.imperialClockDesktop}
                    mobileSrc={ASSETS.imperialClockMobile}
                    apertureLabel="DEC 23 · 2:45 PM"
                    zeroTitle={imperialZeroTitle}
                    zeroSubtitle="2:45 PM PHT"
                    compactMode={compactClockMode}
                    ariaLabel={`Imperial screening countdown until Wednesday, December 23 at ${EVENT.showtimeLabel}`}
                  />
                  <p className="dc-clock-target dc-clock-target--imperial">
                    Until Wed · Dec 23 · {EVENT.showtimeLabel}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="dc-clocks-foot">
              <span className="dc-source-pill">
                <span
                  className={`dc-source-dot${timeSource === 'server' ? ' is-synced' : ''}`}
                  aria-hidden="true"
                />
                {timeSourceLabel}
              </span>
              {viewport.stageHeight >= 460 && viewport.fontScale < 1.4 ? (
                <div className="dc-clocks-actions">
                  <button
                    type="button"
                    className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                    onClick={() => wizard.go('journey')}
                  >
                    Our Journey
                  </button>
                  <button
                    type="button"
                    className="dc-btn dc-btn--gold-ghost dc-btn--sm"
                    onClick={() => wizard.go('letter')}
                  >
                    Letter
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Scenes 2–7: THE ROAD TO DOOMSDAY (Adaptive Paginated Chapters) */}
        {activeChapter ? (
          <section
            key={activeChapter.id}
            className={`dc-pane dc-pane--story dc-pane--${chapterTone}`}
            aria-labelledby="dc-active-chapter-title"
          >
            <img
              src={chapterTone === 'imperial' ? ASSETS.imperialSurface : ASSETS.classicSurface}
              width={724}
              height={1086}
              alt=""
              aria-hidden="true"
              className={`dc-surface-bg ${chapterTone === 'imperial' ? 'dc-surface-bg--imperial' : 'dc-surface-bg--classic'}`}
            />

            <div className="dc-story-shell">
              <div className="dc-story-banner">
                <h2 className="dc-road-title">THE ROAD TO DOOMSDAY</h2>
              </div>

              <div className={`dc-story-card dc-story-card--${chapterTone}${isStoryWide ? ' is-wide' : ''}`}>
                {showStoryArtInline && (isStoryWide || clampedSubPage === 0) ? (
                  <div className="dc-story-art-col">
                    <ChapterArtwork
                      image={activeChapter.image}
                      imageMobile={activeChapter.imageMobile}
                      chapterNumber={activeChapter.number}
                    />
                  </div>
                ) : null}

                <div ref={textBoxRef} className="dc-story-text-col">
                  <p className="dc-chapter-date">{activeChapter.date}</p>
                  <h1
                    id="dc-active-chapter-title"
                    ref={wizard.headingRef}
                    tabIndex={-1}
                    className="dc-chapter-title"
                  >
                    {activeChapter.title}
                  </h1>
                  <p className="dc-chapter-subtitle">{activeChapter.subtitle}</p>

                  <div className="dc-story-blocks">
                    {activeStoryBlocks.map((block, idx) => (
                      <p
                        key={idx}
                        className={block.kind === 'note' ? 'dc-chapter-note' : 'dc-chapter-copy'}
                      >
                        {block.text}
                      </p>
                    ))}
                  </div>

                  {isStoryLastPage && activeChapter.href && activeChapter.linkLabel ? (
                    <div className="dc-chapter-action">
                      {activeChapter.href.startsWith('#') ? (
                        <button
                          type="button"
                          className="dc-chapter-link"
                          onClick={() => wizard.go(activeChapter.href)}
                        >
                          {activeChapter.linkLabel} ↑
                        </button>
                      ) : (
                        <Link to={activeChapter.href} className="dc-chapter-link">
                          {activeChapter.linkLabel} →
                        </Link>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Scene 8: Imperial Movie-Date Collectible Pass */}
        {wizard.scene.id === 'pass' ? (
          <section
            key="pass"
            className="dc-pane dc-pane--pass"
            aria-labelledby="dc-pass-scene-heading"
          >
            <div className="dc-pass-head">
              <h1
                id="dc-pass-scene-heading"
                ref={wizard.headingRef}
                tabIndex={-1}
                className="dc-pass-heading"
              >
                OUR MOVIE DATE
              </h1>

              {!isPassFullDesktop ? (
                <div className="dc-subtabs" role="tablist" aria-label="Movie pass views">
                  {passHasThreeTabs ? (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={effectivePassTab === 'poster'}
                      className={`dc-subtab${effectivePassTab === 'poster' ? ' is-active' : ''}`}
                      onClick={() => setPassTab('poster')}
                    >
                      Poster
                    </button>
                  ) : null}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={effectivePassTab === 'details'}
                    className={`dc-subtab${effectivePassTab === 'details' ? ' is-active' : ''}`}
                    onClick={() => setPassTab('details')}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={effectivePassTab === 'gifts'}
                    className={`dc-subtab${effectivePassTab === 'gifts' ? ' is-active' : ''}`}
                    onClick={() => setPassTab('gifts')}
                  >
                    Gifts
                  </button>
                </div>
              ) : null}
            </div>

            <div className={`dc-pass-card${isPassFullDesktop ? ' is-desktop' : ''}`}>
              {isPassFullDesktop ||
              (passHasThreeTabs
                ? effectivePassTab === 'poster'
                : effectivePassTab === 'details') ? (
                <div className="dc-pass-poster-col">
                  <div className={`dc-pass-poster-frame${posterFailed ? ' is-fallback' : ''}`}>
                    {!posterFailed ? (
                      <img
                        src={ASSETS.officialPoster}
                        width={250}
                        height={371}
                        alt="Avengers: Doomsday official theatrical poster"
                        loading="eager"
                        decoding="async"
                        className="dc-pass-poster-img"
                        onError={() => setPosterFailed(true)}
                      />
                    ) : (
                      <div className="dc-pass-poster-fallback">
                        <span>AVENGERS: DOOMSDAY</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}

              {isPassFullDesktop || effectivePassTab !== 'poster' ? (
                <div className="dc-pass-details-col">
                  {isPassFullDesktop || effectivePassTab === 'details' ? (
                    <>
                      {viewport.stageHeight >= 310 ? (
                        <div className="dc-pass-title-row">
                          <h2 className="dc-pass-title">AVENGERS: DOOMSDAY</h2>
                        </div>
                      ) : null}

                      <dl className="dc-pass-facts">
                        {factGroups[safeFactPage].map(fact => (
                          <div
                            key={fact.label}
                            className={`dc-pass-fact${fact.wide ? ' dc-pass-fact--wide' : ''}`}
                          >
                            <dt>{fact.label}</dt>
                            <dd className={fact.seats ? 'dc-pass-seats' : undefined}>{fact.value}</dd>
                          </div>
                        ))}
                      </dl>

                      {factGroups.length > 1 ? (
                        <div className="dc-pass-pager">
                          <button
                            type="button"
                            className="dc-chrome-btn dc-chrome-btn--light"
                            onClick={() =>
                              setPassFactPage(p => (p - 1 + factGroups.length) % factGroups.length)
                            }
                          >
                            ← Info
                          </button>
                          <button
                            type="button"
                            className="dc-chrome-btn dc-chrome-btn--light"
                            onClick={() => setPassFactPage(p => (p + 1) % factGroups.length)}
                          >
                            More →
                          </button>
                        </div>
                      ) : null}

                      {!isPassPagedFacts || safeFactPage === factGroups.length - 1 ? (
                        <p className="dc-pass-disclaimer">
                          Sentimental keepsake pass lang ito — hindi official admission ticket.
                        </p>
                      ) : null}
                    </>
                  ) : null}

                  {isPassFullDesktop || effectivePassTab === 'gifts' ? (
                    <div className="dc-pass-links">
                      <Link to={EVENT.plannerHref} className="dc-pass-link">
                        Movie Date Planner
                      </Link>
                      <Link to={EVENT.reservationHref} className="dc-pass-link">
                        Naka-Reserve Sa&rsquo;yo
                      </Link>
                      <Link to={EVENT.wardrobeHref} className="dc-pass-link">
                        Ang Ukay-Ukay ni Chico
                      </Link>
                      <a href={EVENT.calendarHref} className="dc-pass-link">
                        Shared Date Calendar
                      </a>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Scene 9: Our Journey (Focused Named Views + Local Map) */}
        {wizard.scene.id === 'journey' ? (
          <JourneyPanel
            event={EVENT}
            journey={journey}
            viewport={viewport}
            headingRef={wizard.headingRef}
            headingLevel="h1"
            onGoToScene={wizard.go}
          />
        ) : null}

        {/* Scene 10: Warm Ivory Letter (Paginated, Zero Scroll) */}
        {wizard.scene.id === 'letter' ? (
          <section
            key="letter"
            className="dc-pane dc-pane--letter"
            aria-labelledby="dc-letter-heading"
          >
            <div className="dc-letter-folio">
              <div className="dc-letter-head">
                <h1
                  id="dc-letter-heading"
                  ref={wizard.headingRef}
                  tabIndex={-1}
                  className="dc-letter-title"
                >
                  ISANG LIHAM MULA KAY CHICOOO
                </h1>
              </div>

              <div className="dc-letter-body">
                {activeLetterBlocks.map((block, idx) => (
                  <p
                    key={idx}
                    className={block.kind === 'signoff' ? 'dc-letter-signoff' : undefined}
                  >
                    {block.text}
                  </p>
                ))}
              </div>

              {isLetterLastPage ? (
                <div className="dc-letter-actions">
                  <button
                    type="button"
                    className="dc-btn dc-btn--emerald dc-btn--sm"
                    onClick={() => wizard.go('clocks')}
                  >
                    ↻ Replay
                  </button>
                  <Link to={backHref} className="dc-letter-library-link">
                    ← Library
                  </Link>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </main>

      {/* Compact Bottom Navigation Bar */}
      <footer className="dc-bottom-bar" aria-label="Scene navigation">
        {wizard.sceneIndex > 0 || clampedSubPage > 0 ? (
          <button
            type="button"
            className="dc-btn dc-btn--gold-ghost dc-btn--sm dc-foot-btn"
            onClick={() => wizard.previous()}
          >
            ← Back
          </button>
        ) : (
          <button
            type="button"
            className="dc-btn dc-btn--gold-ghost dc-btn--sm dc-foot-btn"
            onClick={() => wizard.go('letter')}
          >
            Letter
          </button>
        )}

        <span className="dc-foot-status">
          {activeSubPageCount > 1
            ? `Page ${clampedSubPage + 1} of ${activeSubPageCount}`
            : wizard.nextScene
              ? wizard.nextScene.shortTitle
              : 'End'}
        </span>

        {wizard.nextScene || clampedSubPage < activeSubPageCount - 1 ? (
          <button
            type="button"
            className="dc-btn dc-btn--emerald dc-btn--sm dc-foot-btn"
            onClick={() => wizard.next(activeSubPageCount)}
          >
            Continue →
          </button>
        ) : (
          <button
            type="button"
            className="dc-btn dc-btn--emerald dc-btn--sm dc-foot-btn"
            onClick={() => wizard.go('clocks')}
          >
            Replay ↻
          </button>
        )}
      </footer>
    </div>
  );
}

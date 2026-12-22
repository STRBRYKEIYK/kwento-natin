import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENT, CHAPTERS, LETTER } from '../doomsday-clock/content.js';
import { useDoomsdayClock } from '../doomsday-clock/useDoomsdayClock.js';
import { useJourney } from '../doomsday-clock/useJourney.js';
import { useDoomsdayWizard } from '../doomsday-clock/useDoomsdayWizard.js';
import { useDoomsdayAudio } from '../doomsday-clock/useDoomsdayAudio.js';
import { mediaUrl } from '../media.js';
import { formatManilaTime } from '../doomsday-clock/map.js';
import {
  computeCharBudget,
  splitTextIntoPages,
  useViewportMetrics,
} from '../doomsday-clock/pagination.js';
import JourneyPanel from '../doomsday-clock/JourneyPanel.jsx';
import { libraryHref } from './libraryData.js';
import '../styles/doomsday-type.css';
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
  classicCathedral: `${ASSET_BASE}classic-doom-concept-poster.webp`,
  imperialSanctuary: `${ASSET_BASE}god-emperor-doom-concept-poster.webp`,
  seatsDesktop: `${ASSET_BASE}two-reserved-seats.webp`,
  seatsMobile: `${ASSET_BASE}two-reserved-seats-mobile.webp`,
  cinemaBackdrop: '/scenes/doomsday-backdrop.jpg',
  cinemaMarquee: '/scenes/doomsday-marquee.jpg',
  officialPoster: '/scenes/doomsday-official-poster.jpg',
};

const AUDIO_ASSETS = {
  clockTick: mediaUrl('/assets/doomsday-clock/doom-transition.mp3'),
  atmosphere: mediaUrl('/assets/doomsday-clock/clock-tick.mp3'),
};

const CHAPTER_SCENES = {
  promise: {
    desktop: ASSETS.cinemaBackdrop,
    mobile: ASSETS.cinemaBackdrop,
    w: 1600,
    h: 900,
    mode: 'cover',
    realm: 'classic',
    alt: 'Atmospheric emerald gothic cinema theater backdrop',
    caption: 'Illustrative grand theater — not actual Cinema 4.',
  },
  invitation: {
    desktop: ASSETS.classicCathedral,
    mobile: ASSETS.classicCathedral,
    w: 724,
    h: 1086,
    mode: 'flank',
    realm: 'classic',
    showOfficialPoster: true,
    alt: 'Original emerald architectural cathedral concept art',
    caption: 'Official Avengers: Doomsday poster · architectural concept art.',
  },
  seats: {
    desktop: ASSETS.seatsDesktop,
    mobile: ASSETS.seatsMobile,
    w: 1672,
    h: 941,
    mode: 'cover',
    realm: 'classic',
    alt: 'Illustrative emerald velvet pair of cinema seats facing a glowing screen',
    caption: 'Illustrative cinema seats — not actual Cinema 4.',
  },
  green: {
    desktop: ASSETS.classicCathedral,
    mobile: ASSETS.classicSurface,
    w: 724,
    h: 1086,
    mode: 'flank',
    realm: 'classic',
    alt: 'Towering emerald Latverian cathedral motif',
    caption: 'Doomsday Green — architectural concept art.',
  },
  sleeps: {
    desktop: ASSETS.imperialSanctuary,
    mobile: ASSETS.imperialSanctuary,
    w: 724,
    h: 1086,
    mode: 'flank',
    realm: 'imperial',
    alt: 'Radiant ivory-and-gold architectural sanctuary concept art',
    caption: 'Architectural concept art — not an official poster.',
  },
  convergence: {
    desktop: ASSETS.convergenceDesktop,
    mobile: ASSETS.convergenceMobile,
    w: 1672,
    h: 941,
    mode: 'cover',
    realm: 'convergence',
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

function SoundIcon({ enabled }) {
  return (
    <svg
      className="dc-sound-icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      {enabled ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5a10 10 0 0 1 0 14" />
        </>
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}

function WorldBackdrop({ desktopSrc, mobileSrc, mode = 'cover', realm = 'classic' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [desktopSrc, mobileSrc]);

  if (!desktopSrc) {
    return (
      <div className={`dc-world-backdrop dc-world-backdrop--${realm}`} aria-hidden="true">
        <div className="dc-world-atmosphere" />
        <div className="dc-world-scrim" />
      </div>
    );
  }

  return (
    <div
      className={`dc-world-backdrop dc-world-backdrop--${realm} is-mode-${mode}`}
      aria-hidden="true"
    >
      {!failed ? (
        <>
          {/* Layer A: Seamless blurred ambient edge-to-edge bleed (never a flat box void) */}
          <picture className="dc-world-bleed">
            {mobileSrc && mobileSrc !== desktopSrc ? (
              <source media="(max-width: 767px)" srcSet={mobileSrc} />
            ) : null}
            <img
              src={desktopSrc}
              alt=""
              className="dc-world-bleed-img"
              loading="eager"
              decoding="async"
              onError={() => setFailed(true)}
            />
          </picture>

          {/* Layer B: Crisp feathered focal artwork integrated into the page itself */}
          {mode !== 'bleed-only' ? (
            <picture className={`dc-world-focal is-mode-${mode}`}>
              {mobileSrc && mobileSrc !== desktopSrc ? (
                <source media="(max-width: 767px)" srcSet={mobileSrc} />
              ) : null}
              <img
                src={desktopSrc}
                alt=""
                className="dc-world-focal-img"
                loading="eager"
                decoding="async"
                onError={() => setFailed(true)}
              />
            </picture>
          ) : null}
        </>
      ) : null}

      <div className="dc-world-atmosphere" />
      <div className="dc-world-scrim" />
    </div>
  );
}

function PortalClock({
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

  useEffect(() => {
    setImgFailed(false);
  }, [desktopSrc, mobileSrc]);

  if (compactMode) {
    return (
      <div
        className={`dc-portal-compact dc-portal-compact--${variant}`}
        role="timer"
        aria-label={ariaLabel}
      >
        <span className="dc-portal-kicker">{apertureLabel}</span>
        {!reached ? (
          <div className="dc-portal-compact-row">
            {showDays ? (
              <span className="dc-portal-compact-unit">
                <strong>{pad2(remaining.days)}</strong>
                <small>{remaining.days === 1 ? 'DAY' : 'DAYS'}</small>
              </span>
            ) : null}
            <span className="dc-portal-compact-unit">
              <strong>{pad2(remaining.hours)}</strong>
              <small>HRS</small>
            </span>
            <span className="dc-portal-compact-unit">
              <strong>{pad2(remaining.minutes)}</strong>
              <small>MIN</small>
            </span>
            <span className="dc-portal-compact-unit">
              <strong>{pad2(remaining.seconds)}</strong>
              <small>SEC</small>
            </span>
          </div>
        ) : (
          <strong className="dc-portal-zero-title">{zeroTitle}</strong>
        )}
      </div>
    );
  }

  return (
    <div
      className={`dc-portal-stage dc-portal-stage--${variant}${imgFailed ? ' is-art-fallback' : ''}`}
      role="timer"
      aria-label={ariaLabel}
    >
      {!imgFailed ? (
        <div className={`dc-portal-ring-box dc-portal-ring-box--${variant}`} aria-hidden="true">
          <picture className="dc-portal-picture">
            <source
              media="(min-width: 768px) and (min-aspect-ratio: 1/1)"
              srcSet={desktopSrc}
              width={1672}
              height={941}
            />
            <img
              src={mobileSrc}
              width={941}
              height={941}
              alt=""
              className="dc-portal-art"
              loading="eager"
              decoding="async"
              onError={() => setImgFailed(true)}
            />
          </picture>
        </div>
      ) : null}

      <div className="dc-portal-aperture">
        <div className="dc-portal-readout">
          <span className="dc-portal-kicker">{apertureLabel}</span>
          {!reached ? (
            <>
              {showDays ? (
                <div className="dc-portal-days">
                  <span className="dc-portal-days-num">{pad2(remaining.days)}</span>
                  <span className="dc-portal-days-unit">
                    {remaining.days === 1 ? 'DAY' : 'DAYS'}
                  </span>
                </div>
              ) : null}
              <div className="dc-portal-hms">
                <div className="dc-portal-unit">
                  <span className="dc-portal-num">{pad2(remaining.hours)}</span>
                  <span className="dc-portal-lbl">HRS</span>
                </div>
                <span className="dc-portal-sep" aria-hidden="true">
                  :
                </span>
                <div className="dc-portal-unit">
                  <span className="dc-portal-num">{pad2(remaining.minutes)}</span>
                  <span className="dc-portal-lbl">MIN</span>
                </div>
                <span className="dc-portal-sep" aria-hidden="true">
                  :
                </span>
                <div className="dc-portal-unit">
                  <span className="dc-portal-num">{pad2(remaining.seconds)}</span>
                  <span className="dc-portal-lbl">SEC</span>
                </div>
              </div>
            </>
          ) : (
            <div className="dc-portal-zero">
              <strong className="dc-portal-zero-title">{zeroTitle}</strong>
              <span className="dc-portal-zero-digits">00 : 00 : 00</span>
              <span className="dc-portal-zero-sub">{zeroSubtitle}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RealmHudReadout({ remaining, zeroShort }) {
  if (remaining.totalSeconds === 0) {
    return <span className="dc-realm-time is-zero">{zeroShort}</span>;
  }
  return (
    <span className="dc-realm-time">
      {remaining.days > 0 ? (
        <>
          <span>{pad2(remaining.days)}</span>
          <small>d</small>{' '}
        </>
      ) : null}
      <span>{pad2(remaining.hours)}</span>
      <small>:</small>
      <span>{pad2(remaining.minutes)}</span>
      <small>:</small>
      <span>{pad2(remaining.seconds)}</span>
    </span>
  );
}

export default function DoomsdayClockPage() {
  // Mounted ONCE at route level so timers, audio, and private sharing survive all scenes & subpages.
  const { day, secret, secretReady, screening, phase, timeSource } = useDoomsdayClock();
  const journey = useJourney();
  const wizard = useDoomsdayWizard();
  const stageRef = useRef(null);
  const textBoxRef = useRef(null);
  const viewport = useViewportMetrics(stageRef);

  const [menuOpen, setMenuOpen] = useState(false);
  const [clockTab, setClockTab] = useState(() =>
    wizard.requestedShowtime ? 'showtime' : wizard.requestedSecret ? 'secret' : 'day',
  );
  const [passTab, setPassTab] = useState('details'); // 'poster' | 'details' | 'gifts'
  const [passFactPage, setPassFactPage] = useState(0);
  const [storyScale, setStoryScale] = useState(1);
  const [letterScale, setLetterScale] = useState(1);
  const [phaseAnnouncement, setPhaseAnnouncement] = useState('');
  const [posterFailed, setPosterFailed] = useState(false);
  const prevPhaseRef = useRef(phase);

  const activeChapter = wizard.scene.chapterId
    ? CHAPTERS.find(c => c.id === wizard.scene.chapterId) || null
    : null;
  const chapterScene = activeChapter ? CHAPTER_SCENES[activeChapter.id] || CHAPTER_SCENES.promise : null;

  // Determine active theatrical realm for cohesive world lighting, soundscape, and forged HUD accents.
  const activeRealm =
    wizard.scene.id === 'clocks'
      ? clockTab === 'showtime'
        ? 'imperial'
        : clockTab === 'secret'
          ? 'convergence'
          : 'classic'
      : activeChapter
        ? chapterScene.realm
        : wizard.scene.id === 'pass'
          ? 'cinema'
          : wizard.scene.id === 'journey'
            ? 'cityscape'
            : wizard.scene.id === 'letter'
              ? 'imperial'
              : 'classic';

  const audio = useDoomsdayAudio({
    clockTrackUrl: AUDIO_ASSETS.clockTick,
    ambientTrackUrl: AUDIO_ASSETS.atmosphere,
    isClockScene: wizard.scene.id === 'clocks',
    isLetterScene: wizard.scene.id === 'letter',
  });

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
    if (themeMeta) themeMeta.setAttribute('content', '#030806');
    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme !== null) themeMeta.setAttribute('content', prevTheme);
    };
  }, []);

  useEffect(() => {
    if (wizard.requestedShowtime) setClockTab('showtime');
    else if (wizard.requestedSecret) setClockTab('secret');
  }, [wizard.requestedShowtime, wizard.requestedSecret]);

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
  useEffect(() => {
    setStoryScale(1);
  }, [activeChapter?.id, viewport.stageWidth, viewport.stageHeight, viewport.rootFontSize]);

  useEffect(() => {
    setLetterScale(1);
  }, [viewport.stageWidth, viewport.stageHeight, viewport.rootFontSize]);

  const compactClockMode = viewport.stageHeight < 270 || viewport.fontScale >= 1.55;
  const isPassFullDesktop =
    viewport.stageWidth >= 780 && viewport.stageHeight >= 440 && viewport.fontScale <= 1.25;
  const passFactChunkSize =
    viewport.fontScale >= 1.85 && viewport.stageWidth < 430
      ? 1
      : viewport.stageHeight < 340 || viewport.stageWidth < 360 || viewport.fontScale >= 1.2
        ? 2
        : 5;
  const isPassPagedFacts = !isPassFullDesktop && passFactChunkSize < 5;
  const showOfficialPosterInInvitation =
    Boolean(chapterScene?.showOfficialPoster) &&
    viewport.stageWidth >= 768 &&
    viewport.stageHeight >= 420 &&
    viewport.fontScale < 1.35;
  const isStoryWide = viewport.stageWidth >= 768 && viewport.stageHeight >= 380 && viewport.fontScale < 1.45;
  const showThreeClockTabs = viewport.stageWidth >= 520 && viewport.fontScale < 1.35;
  const effectiveClockTab = !showThreeClockTabs && clockTab === 'secret' ? 'day' : clockTab;
  const secretShortTimer = secretReady
    ? 'READY!'
    : `${pad2(secret.hours)}:${pad2(secret.minutes)}:${pad2(secret.seconds)}`;
  const passHasThreeTabs = !isPassFullDesktop;
  const effectivePassTab = !passHasThreeTabs && passTab === 'poster' ? 'details' : passTab;

  // Story chapter pagination (never truncates or drops any word).
  const storyPages = useMemo(() => {
    if (!activeChapter) return [[]];
    const items = [{ text: activeChapter.body, kind: 'body' }];
    if (activeChapter.note) items.push({ text: activeChapter.note, kind: 'note' });
    const hasActionBtn = Boolean(activeChapter.href && activeChapter.linkLabel);
    const textW = isStoryWide
      ? Math.floor(viewport.stageWidth * (showOfficialPosterInInvitation ? 0.5 : 0.56))
      : viewport.stageWidth - 52;
    const actionReserve = hasActionBtn ? 54 : 0;
    const headerReserve = viewport.vh <= 440 && viewport.vw >= 560 ? 150 : 200;
    const textH = Math.max(
      48,
      viewport.stageHeight - headerReserve - (viewport.fontScale >= 1.5 ? 60 : 0) - actionReserve,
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
    showOfficialPosterInInvitation,
    viewport.vw,
    viewport.vh,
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

  // DOM fit refiner: inspect inner editorial/folio containers so zero lines clip.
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

  const chapterTone = chapterScene?.realm || 'classic';

  // Full-bleed world backdrop config — artwork IS the living page environment.
  let backdropProps = { desktopSrc: null, mobileSrc: null, mode: 'bleed-only', realm: activeRealm };
  if (wizard.scene.id === 'clocks') {
    backdropProps =
      effectiveClockTab === 'showtime'
        ? {
            desktopSrc: ASSETS.imperialClockDesktop,
            mobileSrc: ASSETS.imperialClockMobile,
            mode: 'bleed-only',
            realm: 'imperial',
          }
        : effectiveClockTab === 'secret'
          ? {
              desktopSrc: ASSETS.convergenceDesktop,
              mobileSrc: ASSETS.convergenceMobile,
              mode: 'bleed-only',
              realm: 'convergence',
            }
          : {
              desktopSrc: ASSETS.classicClockDesktop,
              mobileSrc: ASSETS.classicClockMobile,
              mode: 'bleed-only',
              realm: 'classic',
            };
  } else if (chapterScene) {
    backdropProps = {
      desktopSrc: chapterScene.desktop,
      mobileSrc: chapterScene.mobile,
      mode: chapterScene.mode,
      realm: chapterScene.realm,
    };
  } else if (wizard.scene.id === 'pass') {
    backdropProps = {
      desktopSrc: ASSETS.cinemaMarquee,
      mobileSrc: ASSETS.cinemaMarquee,
      mode: 'cover',
      realm: 'cinema',
    };
  } else if (wizard.scene.id === 'letter') {
    backdropProps = {
      desktopSrc: ASSETS.imperialSanctuary,
      mobileSrc: ASSETS.imperialSanctuary,
      mode: 'cover',
      realm: 'imperial',
    };
  } else if (wizard.scene.id === 'journey') {
    backdropProps = {
      desktopSrc: null,
      mobileSrc: null,
      mode: 'bleed-only',
      realm: 'cityscape',
    };
  }

  const handleClockRealmSelect = next => {
    if (next === clockTab) return;
    setClockTab(next);
  };

  const handleMenuGo = id => {
    setMenuOpen(false);
    wizard.go(id);
  };

  return (
    <div
      className="dc-page"
      data-phase={phase}
      data-scene={wizard.scene.id}
      data-realm={activeRealm}
      style={{ '--dc-vvh': `${viewport.vh}px` }}
      lang="tl"
    >
      {/* Full-Bleed Seamless Environment Layer (bleeds behind header, stage, and footer) */}
      <WorldBackdrop {...backdropProps} />

      <div className="dc-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {globalAnnouncement}
      </div>

      {/* Minimal Translucent Theatrical HUD Topbar */}
      <header className="dc-topbar">
        <div className="dc-topbar-inner">
          <Link to={backHref} className="dc-chrome-btn">
            <span aria-hidden="true">←</span>
            <span className="dc-hide-tiny">Library</span>
          </Link>

          <span className="dc-topbar-title">{wizard.scene.shortTitle}</span>

          <div className="dc-topbar-right">
            {audio.supported ? (
              <button
                type="button"
                className={`dc-chrome-btn dc-sound-btn${audio.enabled ? ' is-on' : ''}`}
                aria-pressed={audio.enabled}
                aria-label={audio.enabled ? 'Mute Doomsday ambience' : 'Enable Doomsday ambience'}
                onClick={audio.toggle}
              >
                <SoundIcon enabled={audio.enabled} />
                <span className="dc-sound-label">{audio.enabled ? 'Sound On' : 'Sound'}</span>
              </button>
            ) : null}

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
              Original fan-inspired 11:11 gift · Avengers: Doomsday countdown &amp; keepsake.
            </p>
            <Link
              to={EVENT.secretHref}
              className={`dc-menu-secret-link${secretReady ? ' is-ready' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <span>The Doomsday Secret</span>
              <span className="dc-menu-secret-time">
                {secretReady ? 'READY! →' : `${secretShortTimer} →`}
              </span>
            </Link>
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
        {/* Scene 1: Colossal Edge-to-Edge Doomsday Chronometer Portal + Dual-Realm Switcher HUD */}
        {wizard.scene.id === 'clocks' ? (
          <section
            key="clocks"
            className="dc-pane dc-pane--clocks"
            aria-labelledby="dc-hero-title"
          >
            <div className="dc-clocks-head">
              {viewport.stageHeight >= 410 && viewport.fontScale < 1.5 ? (
                <p className="dc-clocks-eyebrow">
                  <span className="dc-eyebrow-rule" aria-hidden="true" />
                  <span>AVENGERS: DOOMSDAY · 11:11</span>
                  <span className="dc-eyebrow-rule" aria-hidden="true" />
                </p>
              ) : null}
              <h1
                id="dc-hero-title"
                ref={wizard.headingRef}
                tabIndex={-1}
                className="dc-clocks-title"
              >
                THE DOOMSDAY CLOCK
              </h1>
              {viewport.stageHeight >= 440 && viewport.fontScale < 1.4 ? (
                <p className="dc-clocks-sub">
                  {phase === 'countdown' ? 'TWO PEOPLE. ONE DESTINATION.' : activePhase.title}
                </p>
              ) : null}
            </div>

            <div className="dc-portal-wrap">
              {effectiveClockTab === 'day' ? (
                <PortalClock
                  variant="classic"
                  remaining={day}
                  desktopSrc={ASSETS.classicClockDesktop}
                  mobileSrc={ASSETS.classicClockMobile}
                  apertureLabel="DEC 23 · 11:00 AM"
                  zeroTitle={classicZeroTitle}
                  zeroSubtitle="Dec 23 · Date Day"
                  compactMode={compactClockMode}
                  ariaLabel={`Classic Doomsday countdown until ${EVENT.dayTargetLabel}`}
                />
              ) : effectiveClockTab === 'secret' ? (
                <div id="secret-clock" className="dc-portal-anchor">
                  <PortalClock
                    variant="convergence"
                    remaining={secret}
                    desktopSrc={ASSETS.convergenceDesktop}
                    mobileSrc={ASSETS.convergenceMobile}
                    apertureLabel="DEC 23 · 2:00 PM"
                    zeroTitle="SECRET READY!"
                    zeroSubtitle="Open The Doomsday Secret"
                    compactMode={compactClockMode}
                    ariaLabel={`Doomsday Secret unlock countdown until ${EVENT.secretTargetLabel}`}
                  />
                </div>
              ) : (
                <div id="screening-clock" className="dc-portal-anchor">
                  <PortalClock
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
                </div>
              )}
            </div>

            {/* Live Dual/Triple-Realm Switcher HUD */}
            <div className="dc-clocks-hud">
              <div
                className={`dc-realm-switcher${showThreeClockTabs ? ' has-three' : ''}`}
                role="tablist"
                aria-label="Select countdown realm"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectiveClockTab === 'day'}
                  className={`dc-realm-tab dc-realm-tab--classic${effectiveClockTab === 'day' ? ' is-active' : ''}`}
                  onClick={() => handleClockRealmSelect('day')}
                >
                  <span className="dc-realm-name">Date Day · 11 AM</span>
                  <RealmHudReadout remaining={day} zeroShort="DOOMSDAY!" />
                </button>
                {showThreeClockTabs ? (
                  <button
                    type="button"
                    id={effectiveClockTab !== 'secret' ? 'secret-clock' : undefined}
                    role="tab"
                    aria-selected={effectiveClockTab === 'secret'}
                    className={`dc-realm-tab dc-realm-tab--convergence${effectiveClockTab === 'secret' ? ' is-active' : ''}`}
                    onClick={() => handleClockRealmSelect('secret')}
                  >
                    <span className="dc-realm-name">Secret · 2 PM</span>
                    <RealmHudReadout remaining={secret} zeroShort="READY!" />
                  </button>
                ) : null}
                <button
                  type="button"
                  id={effectiveClockTab !== 'showtime' ? 'screening-clock' : undefined}
                  role="tab"
                  aria-selected={effectiveClockTab === 'showtime'}
                  className={`dc-realm-tab dc-realm-tab--imperial${effectiveClockTab === 'showtime' ? ' is-active' : ''}`}
                  onClick={() => handleClockRealmSelect('showtime')}
                >
                  <span className="dc-realm-name">Showtime · 2:45 PM</span>
                  <RealmHudReadout remaining={screening} zeroShort="SHOWTIME!" />
                </button>
              </div>

              <div className="dc-clocks-meta">
                <span className="dc-source-pill">
                  <span
                    className={`dc-source-dot${timeSource === 'server' ? ' is-synced' : ''}`}
                    aria-hidden="true"
                  />
                  {timeSourceLabel}
                </span>
                {viewport.stageHeight >= 490 && viewport.fontScale < 1.35 ? (
                  <div className="dc-clocks-actions">
                    {viewport.stageWidth >= 430 || viewport.fontScale < 1.2 ? (
                      <Link
                        to={EVENT.secretHref}
                        className={`dc-btn dc-btn--secret dc-btn--sm${secretReady ? ' is-ready' : ''}`}
                      >
                        {viewport.stageWidth >= 430
                          ? secretReady
                            ? '✦ Secret Ready →'
                            : `Secret · ${secretShortTimer}`
                          : secretReady
                            ? 'Secret →'
                            : 'Secret'}
                      </Link>
                    ) : null}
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
            </div>
          </section>
        ) : null}

        {/* Scenes 2–7: THE ROAD TO DOOMSDAY (Full-Bleed Film-Still Compositions) */}
        {activeChapter ? (
          <section
            key={activeChapter.id}
            className={`dc-pane dc-pane--story dc-pane--${chapterTone}`}
            aria-labelledby="dc-active-chapter-title"
          >
            <div className={`dc-story-shell${isStoryWide ? ' is-wide' : ''}`}>
              <div
                ref={textBoxRef}
                className={`dc-story-card dc-story-editorial dc-story-editorial--${chapterTone}`}
              >
                <div className="dc-story-banner">
                  <h2 className="dc-road-title">THE ROAD TO DOOMSDAY</h2>
                </div>

                <div className="dc-story-text-col">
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

                {viewport.stageHeight >= 400 && viewport.fontScale < 1.5 && chapterScene?.caption ? (
                  <p className="dc-story-caption">{chapterScene.caption}</p>
                ) : null}
              </div>

              {showOfficialPosterInInvitation ? (
                <figure className="dc-story-poster-flank">
                  <div className="dc-story-poster-frame">
                    <img
                      src={ASSETS.officialPoster}
                      width={250}
                      height={371}
                      alt="Avengers: Doomsday official theatrical poster"
                      loading="eager"
                      decoding="async"
                      className="dc-story-poster-img"
                    />
                  </div>
                </figure>
              ) : null}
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
                      <Link to={EVENT.secretHref} className="dc-pass-link dc-pass-link--secret">
                        The Doomsday Secret · {secretReady ? 'Ready to open →' : '2:00 PM PHT'}
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Scene 9: Our Journey (Full-Bleed Cityscape Console + Separate Real Local Map) */}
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

        {/* Scene 10: Warm Ivory Letter (Paginated over Radiant Sanctuary Backdrop) */}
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

      {/* Compact Translucent Theatrical Bottom HUD */}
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

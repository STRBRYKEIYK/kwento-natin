import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENT, CHAPTERS, LETTER } from '../doomsday-clock/content.js';
import { useDoomsdayClock } from '../doomsday-clock/useDoomsdayClock.js';
import { useJourney } from '../doomsday-clock/useJourney.js';
import { useDoomsdayWizard } from '../doomsday-clock/useDoomsdayWizard.js';
import { formatManilaTime } from '../doomsday-clock/map.js';
import JourneyPanel from '../doomsday-clock/JourneyPanel.jsx';
import { libraryHref } from './libraryData.js';
import './DoomsdayClockPage.css';

const ASSET_BASE = '/scenes/doomsday-clock/';

const ASSETS = {
  classicClockDesktop: `${ASSET_BASE}doomsday-clock-hero.webp`,
  classicClockMobile: `${ASSET_BASE}doomsday-clock-mobile.webp`,
  imperialClockDesktop: `${ASSET_BASE}god-emperor-clock-hero.webp`,
  imperialClockMobile: `${ASSET_BASE}god-emperor-clock-mobile.webp`,
  classicConcept: `${ASSET_BASE}classic-doom-concept-poster.webp`,
  imperialConcept: `${ASSET_BASE}god-emperor-doom-concept-poster.webp`,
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
    fit: 'cover',
  },
  'classic-doom-concept-poster.webp': {
    w: 724,
    h: 1086,
    alt: 'Original emerald-and-obsidian architectural cathedral concept art',
    caption: 'Original architectural concept art — not an official movie poster.',
    fit: 'poster',
  },
  'classic-metal-surface.webp': {
    w: 724,
    h: 1086,
    alt: 'Brushed emerald steel and etched marble texture',
    caption: 'Doomsday Green — brushed emerald steel & silver motif.',
    fit: 'surface',
  },
  'god-emperor-doom-concept-poster.webp': {
    w: 724,
    h: 1086,
    alt: 'Original ivory-and-gold architectural sanctuary concept art',
    caption: 'Original architectural concept art — not an official movie poster.',
    fit: 'poster',
  },
  'midnight-convergence.webp': {
    w: 1672,
    h: 941,
    mw: 941,
    mh: 941,
    alt: 'Emerald steel and imperial gold rings converging around a starry portal',
    caption: 'An imagined convergence of two chapters.',
    fit: 'cover',
  },
};

const PHASE_COPY = {
  'date-day': {
    eyebrow: 'WEDNESDAY · DECEMBER 23, 2026',
    title: "IT'S DOOMSDAY!",
    note: 'Dumating na ang Wednesday, December 23 — ang araw na matagal nating inabangan.',
    announcement: "IT'S DOOMSDAY! Dumating na ang December 23.",
  },
  showtime: {
    eyebrow: '2:45 PM PHT · SCHEDULE REACHED',
    title: 'SHOWTIME NA!',
    note: "Oras na ng 2:45 PM screening sa schedule natin — enjoy every moment whenever you're settled, mahal ko.",
    announcement: 'SHOWTIME NA! Oras na ng 2:45 PM screening.',
  },
  memory: {
    eyebrow: 'KEEPSAKE · DECEMBER 23, 2026',
    title: 'ISANG ARAW NA PAGBABALIKAN NATIN',
    note: 'Nananatili rito ang kwento, pass, at liham ng December 23 movie date natin.',
    announcement: 'ISANG ARAW NA PAGBABALIKAN NATIN.',
  },
  countdown: {
    announcement: 'Countdown active.',
  },
};

const QUICK_NAV = [
  { id: 'clocks', label: 'Clocks', matchGroup: 'clocks' },
  { id: 'chapter-promise', label: 'Story', matchGroup: 'story' },
  { id: 'pass', label: 'Pass', matchGroup: 'pass' },
  { id: 'journey', label: 'Journey', matchGroup: 'journey' },
  { id: 'letter', label: 'Letter', matchGroup: 'letter' },
];

const pad2 = value => String(Math.max(0, Number.isFinite(value) ? Math.floor(value) : 0)).padStart(2, '0');

function ClockDial({
  variant,
  remaining,
  desktopSrc,
  mobileSrc,
  desktopMedia,
  apertureLabel,
  zeroTitle,
  zeroSubtitle,
  priority = false,
  ariaLabel,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const reached = remaining.totalSeconds === 0;
  const showDays = remaining.days > 0;

  return (
    <div
      className={`dc-dial-stage dc-dial-stage--${variant}${imgFailed ? ' is-art-fallback' : ''}`}
      role="timer"
      aria-label={ariaLabel}
    >
      {!imgFailed ? (
        <picture className="dc-dial-picture" aria-hidden="true">
          <source media={desktopMedia} srcSet={desktopSrc} width={1672} height={941} />
          <img
            src={mobileSrc}
            width={941}
            height={941}
            alt=""
            className="dc-dial-art"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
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

function ConceptPosterCard({ src, alt, label, variant }) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`dc-concept-card dc-concept-card--${variant}${failed ? ' is-fallback' : ''}`}>
      <div className="dc-concept-frame">
        {!failed ? (
          <img
            src={src}
            width={724}
            height={1086}
            alt={alt}
            loading="eager"
            decoding="async"
            className="dc-concept-img"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="dc-concept-fallback" aria-hidden="true" />
        )}
      </div>
      <figcaption className="dc-concept-caption">{label}</figcaption>
    </figure>
  );
}

function ChapterMedia({ image, imageMobile, chapterNumber }) {
  const [failed, setFailed] = useState(false);
  if (!image) return null;

  const meta = IMAGE_META[image] || {
    w: 1672,
    h: 941,
    alt: `Original artwork for chapter ${chapterNumber}`,
    caption: 'Original decorative artwork.',
    fit: 'cover',
  };

  const desktopUrl = `${ASSET_BASE}${image}`;
  const mobileUrl = imageMobile ? `${ASSET_BASE}${imageMobile}` : null;

  return (
    <figure
      className={`dc-chapter-figure dc-chapter-figure--${meta.fit}${failed ? ' is-fallback' : ''}`}
    >
      <div className="dc-chapter-media-frame">
        {!failed ? (
          mobileUrl ? (
            <picture className="dc-chapter-picture">
              <source media="(min-width: 768px)" srcSet={desktopUrl} width={meta.w} height={meta.h} />
              <img
                src={mobileUrl}
                width={meta.mw || meta.w}
                height={meta.mh || meta.h}
                alt={meta.alt}
                loading="eager"
                decoding="async"
                className="dc-chapter-img"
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
              className="dc-chapter-img"
              onError={() => setFailed(true)}
            />
          )
        ) : (
          <div className="dc-chapter-fallback" aria-hidden="true" />
        )}
      </div>
      <figcaption className="dc-chapter-caption">{meta.caption}</figcaption>
    </figure>
  );
}

export default function DoomsdayClockPage() {
  // Mounted ONCE at route level so timers and private sharing survive all scene changes.
  const { day, screening, phase, timeSource } = useDoomsdayClock();
  const journey = useJourney();
  const wizard = useDoomsdayWizard();

  const [phaseAnnouncement, setPhaseAnnouncement] = useState('');
  const [posterFailed, setPosterFailed] = useState(false);
  const [convergenceFailed, setConvergenceFailed] = useState(false);
  const prevPhaseRef = useRef(phase);

  const backHref = libraryHref('/doomsday-clock');
  const timeSourceLabel =
    timeSource === 'server' ? 'Philippine time · synced' : 'Philippine time · device clock';
  const activePhase = PHASE_COPY[phase] || PHASE_COPY.countdown;
  const seatsLabel = EVENT.seats.join(' & ');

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
    if (phase !== prevPhaseRef.current) {
      prevPhaseRef.current = phase;
      // Announce phase change politely without forcibly navigating away from the current scene.
      setPhaseAnnouncement(PHASE_COPY[phase]?.announcement || '');
    }
  }, [phase]);

  const classicZeroTitle =
    phase === 'memory'
      ? 'ISANG ARAW NA PAGBABALIKAN NATIN'
      : phase === 'showtime'
        ? 'SHOWTIME NA!'
        : "IT'S DOOMSDAY!";

  const classicZeroSub =
    phase === 'memory' ? 'December 23, 2026 · Keepsake' : 'Wednesday · December 23';

  const imperialZeroTitle =
    phase === 'memory' ? 'ISANG ARAW NA PAGBABALIKAN NATIN' : 'SHOWTIME NA!';

  const imperialZeroSub =
    phase === 'memory' ? 'December 23, 2026 · Keepsake' : '2:45 PM PHT · Schedule reached';

  const activeChapter = wizard.scene.chapterId
    ? CHAPTERS.find(chapter => chapter.id === wizard.scene.chapterId) || null
    : null;

  const progressPct = ((wizard.sceneIndex + 1) / wizard.totalScenes) * 100;
  const activeSharingLease = journey.session?.own || null;
  const activeSharingEndTime = activeSharingLease?.expiresAt
    ? formatManilaTime(activeSharingLease.expiresAt)
    : '';
  const globalAnnouncement = wizard.sceneAnnouncement || phaseAnnouncement;

  return (
    <div className="dc-page" data-phase={phase} data-scene={wizard.scene.id} lang="tl">
      <div className="dc-ambient" aria-hidden="true" />

      <div className="dc-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {globalAnnouncement}
      </div>

      {/* Persistent Sticky Header & Direct Access */}
      <header className="dc-topbar">
        <div className="dc-container dc-topbar-inner">
          <Link to={backHref} className="dc-back-link">
            <span aria-hidden="true">←</span>
            <span>Library</span>
          </Link>

          <nav className="dc-anchor-nav" aria-label="Direct scene shortcuts">
            {QUICK_NAV.map(item => {
              const isCurrent = wizard.scene.group === item.matchGroup;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`dc-nav-pill${isCurrent ? ' is-current' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => wizard.go(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Global Active-Sharing Privacy Bar (always visible across all scenes while active) */}
      {activeSharingLease ? (
        <div className="dc-global-share-bar" role="region" aria-label="Active location sharing controls">
          <div className="dc-container dc-global-share-inner">
            <span className="dc-global-share-status">
              <span className="dc-global-share-dot" aria-hidden="true" />
              Sharing until <strong>{activeSharingEndTime} PHT</strong>
              {journey.watching ? ' · active' : ''}
            </span>
            <div className="dc-global-share-actions">
              {wizard.scene.id !== 'journey' ? (
                <button
                  type="button"
                  className="dc-global-share-link"
                  onClick={() => wizard.go('journey')}
                >
                  Open Journey
                </button>
              ) : null}
              <button
                type="button"
                className="dc-btn dc-btn--stop dc-btn--sm"
                onClick={() => journey.stop()}
                disabled={journey.busy}
              >
                STOP SHARING
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Wizard Progress Rail */}
      <div className="dc-progress-wrap">
        <div className="dc-container dc-progress-inner">
          <div className="dc-progress-meta">
            <span className="dc-progress-label">
              Scene {wizard.scene.number} of {String(wizard.totalScenes).padStart(2, '0')}
            </span>
            <span className="dc-progress-current">{wizard.scene.shortTitle}</span>
          </div>

          <div className="dc-progress-track" aria-hidden="true">
            <div className="dc-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <nav className="dc-step-rail" aria-label="All scenes">
            {wizard.scenes.map((item, index) => {
              const isCurrent = item.id === wizard.scene.id;
              const isVisited = index < wizard.sceneIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`dc-step-btn${isCurrent ? ' is-current' : ''}${isVisited ? ' is-visited' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Scene ${index + 1}: ${item.title}`}
                  title={item.title}
                  onClick={() => wizard.go(item.id)}
                >
                  {item.number}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Single Active Scene Stage */}
      <main className="dc-main">
        {/* Scene 1: Both Live Clocks */}
        {wizard.scene.id === 'clocks' ? (
          <article key="clocks" className="dc-scene dc-scene--clocks">
            <section className="dc-section dc-hero" aria-labelledby="dc-hero-title">
              <div className="dc-container">
                <div className="dc-hero-head">
                  <p className="dc-eyebrow dc-eyebrow--emerald">11:11 PM · THE NEXT CHAPTER</p>
                  <p className="dc-hero-film">AVENGERS: DOOMSDAY</p>
                  <h1
                    id="dc-hero-title"
                    ref={wizard.headingRef}
                    tabIndex={-1}
                    className="dc-hero-title"
                  >
                    THE DOOMSDAY CLOCK
                  </h1>
                  <p className="dc-hero-subtitle">TWO PEOPLE. ONE DESTINATION.</p>
                </div>

                {phase !== 'countdown' ? (
                  <div className={`dc-phase-banner dc-phase-banner--${phase}`}>
                    {phase === 'date-day' && !convergenceFailed ? (
                      <div className="dc-phase-art-wrap">
                        <picture>
                          <source
                            media="(min-width: 768px)"
                            srcSet={ASSETS.convergenceDesktop}
                            width={1672}
                            height={941}
                          />
                          <img
                            src={ASSETS.convergenceMobile}
                            width={941}
                            height={941}
                            alt="Emerald steel and imperial gold rings converging around a starry portal"
                            decoding="async"
                            className="dc-phase-art"
                            onError={() => setConvergenceFailed(true)}
                          />
                        </picture>
                      </div>
                    ) : null}
                    <div className="dc-phase-banner-copy">
                      <span className="dc-phase-eyebrow">{activePhase.eyebrow}</span>
                      <h2 className="dc-phase-title">{activePhase.title}</h2>
                      <p className="dc-phase-note">{activePhase.note}</p>
                    </div>
                  </div>
                ) : null}

                <div className="dc-hero-triptych">
                  <ConceptPosterCard
                    src={ASSETS.classicConcept}
                    alt="Original emerald-and-obsidian architectural cathedral concept art"
                    label="CLASSIC REALM · CONCEPT ART"
                    variant="classic"
                  />

                  <div className="dc-hero-clock-wrap">
                    <ClockDial
                      variant="classic"
                      remaining={day}
                      desktopSrc={ASSETS.classicClockDesktop}
                      mobileSrc={ASSETS.classicClockMobile}
                      desktopMedia="(min-width: 1024px)"
                      apertureLabel="DEC 23 · 12:00 AM"
                      zeroTitle={classicZeroTitle}
                      zeroSubtitle={classicZeroSub}
                      priority
                      ariaLabel={`Classic Doomsday countdown until ${EVENT.dayTargetLabel}`}
                    />

                    <div className="dc-clock-meta">
                      <p className="dc-clock-target">{EVENT.dayTargetLabel}</p>
                      <span className="dc-source-pill">
                        <span
                          className={`dc-source-dot${timeSource === 'server' ? ' is-synced' : ''}`}
                          aria-hidden="true"
                        />
                        {timeSourceLabel}
                      </span>
                    </div>
                  </div>

                  <ConceptPosterCard
                    src={ASSETS.imperialConcept}
                    alt="Original ivory-and-gold architectural sanctuary concept art"
                    label="IMPERIAL REALM · CONCEPT ART"
                    variant="imperial"
                  />

                  <div className="dc-hero-cta-block">
                    <p className="dc-hero-affection">
                      ASAWAAAA KOOOO, MALAPIT NA TAYONG MAGKATABI ULIT!
                    </p>
                    <div className="dc-hero-actions">
                      <button
                        type="button"
                        className="dc-btn dc-btn--emerald"
                        onClick={() => wizard.go('chapter-promise')}
                      >
                        Simulan: The Road to Doomsday →
                      </button>
                      <button
                        type="button"
                        className="dc-btn dc-btn--gold-ghost"
                        onClick={() => wizard.go('journey')}
                      >
                        OUR JOURNEY
                      </button>
                      <Link to={EVENT.plannerHref} className="dc-btn dc-btn--gold-ghost">
                        Tingnan ang Movie Date Natin
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Independent Imperial Screening Dial on Opening Scene */}
            <section
              id="screening-clock"
              tabIndex={-1}
              className="dc-section dc-screening-section"
              aria-labelledby="dc-screening-heading"
            >
              <img
                src={ASSETS.imperialSurface}
                width={724}
                height={1086}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="dc-surface-bg dc-surface-bg--imperial"
              />

              <div className="dc-container dc-screening-inner">
                <div className="dc-screening-layout">
                  <div className="dc-screening-copy">
                    <p className="dc-eyebrow dc-eyebrow--imperial">
                      IMPERIAL SCREENING DIAL · {EVENT.showtimeLabel}
                    </p>
                    <h2 id="dc-screening-heading" className="dc-section-title dc-section-title--imperial">
                      COUNTDOWN TO SHOWTIME
                    </h2>
                    <p className="dc-section-lead dc-section-lead--imperial">
                      Hiwalay ang orasang ito para mismo sa 2:45 PM screening natin sa {EVENT.venue}{' '}
                      — {EVENT.cinema}.
                    </p>
                    <div className="dc-clock-meta dc-clock-meta--imperial dc-clock-meta--desktop-left">
                      <p className="dc-clock-target dc-clock-target--imperial">
                        Until Wednesday · December 23 · {EVENT.showtimeLabel}
                      </p>
                      <span className="dc-source-pill dc-source-pill--imperial">
                        <span
                          className={`dc-source-dot${timeSource === 'server' ? ' is-synced' : ''}`}
                          aria-hidden="true"
                        />
                        {timeSourceLabel}
                      </span>
                    </div>
                  </div>

                  <div className="dc-screening-clock-wrap">
                    <ClockDial
                      variant="imperial"
                      remaining={screening}
                      desktopSrc={ASSETS.imperialClockDesktop}
                      mobileSrc={ASSETS.imperialClockMobile}
                      desktopMedia="(min-width: 768px)"
                      apertureLabel="SCREENING · 2:45 PM"
                      zeroTitle={imperialZeroTitle}
                      zeroSubtitle={imperialZeroSub}
                      ariaLabel={`Imperial screening countdown until Wednesday, December 23 at ${EVENT.showtimeLabel}`}
                    />
                  </div>
                </div>
              </div>
            </section>
          </article>
        ) : null}

        {/* Scenes 2–7: THE ROAD TO DOOMSDAY (One Chapter per Scene) */}
        {activeChapter ? (
          (() => {
            const chapterIdx = CHAPTERS.findIndex(c => c.id === activeChapter.id);
            const isConvergence = activeChapter.id === 'convergence';
            const tone = isConvergence
              ? 'convergence'
              : chapterIdx % 2 === 1
                ? 'imperial'
                : 'classic';
            const isHashLink = activeChapter.href?.startsWith('#');

            return (
              <article
                key={activeChapter.id}
                className={`dc-scene dc-scene--story dc-scene--${tone}`}
              >
                <section
                  id={`chapter-${activeChapter.id}`}
                  className={`dc-section dc-chapter-stage dc-chapter-stage--${tone}`}
                  aria-labelledby="dc-active-chapter-title"
                >
                  <img
                    src={tone === 'imperial' ? ASSETS.imperialSurface : ASSETS.classicSurface}
                    width={724}
                    height={1086}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className={`dc-surface-bg ${tone === 'imperial' ? 'dc-surface-bg--imperial' : 'dc-surface-bg--classic'}`}
                  />

                  <div className="dc-container dc-story-stage-inner">
                    <div className="dc-road-head">
                      <h2 className="dc-road-title">THE ROAD TO DOOMSDAY</h2>
                      <p className="dc-road-sub">
                        Chapter {activeChapter.number} of 06 · Paano tayo nakarating dito
                      </p>

                      <nav className="dc-chapter-jumps" aria-label="Road to Doomsday chapters">
                        {CHAPTERS.map(chapter => {
                          const isCurrent = chapter.id === activeChapter.id;
                          return (
                            <button
                              key={chapter.id}
                              type="button"
                              className={`dc-chapter-jump${isCurrent ? ' is-current' : ''}`}
                              aria-current={isCurrent ? 'step' : undefined}
                              aria-label={`Chapter ${chapter.number}: ${chapter.title}`}
                              onClick={() => wizard.go(`chapter-${chapter.id}`)}
                            >
                              <span className="dc-chapter-jump-num">{chapter.number}</span>
                              <span className="dc-chapter-jump-label">{chapter.title}</span>
                            </button>
                          );
                        })}
                      </nav>
                    </div>

                    <div
                      className={`dc-chapter dc-chapter--${tone}${activeChapter.image ? ' has-media' : ''}`}
                    >
                      <div className="dc-chapter-body-col">
                        <div className="dc-chapter-meta">
                          <span className="dc-chapter-num">CHAPTER {activeChapter.number}</span>
                          <span className="dc-chapter-date">{activeChapter.date}</span>
                        </div>

                        <h1
                          id="dc-active-chapter-title"
                          ref={wizard.headingRef}
                          tabIndex={-1}
                          className="dc-chapter-title"
                        >
                          {activeChapter.title}
                        </h1>
                        <p className="dc-chapter-subtitle">{activeChapter.subtitle}</p>
                        <p className="dc-chapter-copy">{activeChapter.body}</p>

                        {activeChapter.note ? (
                          <p className="dc-chapter-note">{activeChapter.note}</p>
                        ) : null}

                        {activeChapter.href && activeChapter.linkLabel ? (
                          <div className="dc-chapter-action">
                            {isHashLink ? (
                              <button
                                type="button"
                                className="dc-chapter-link"
                                onClick={() => wizard.go(activeChapter.href)}
                              >
                                <span>{activeChapter.linkLabel}</span>
                                <span aria-hidden="true">↑</span>
                              </button>
                            ) : (
                              <Link to={activeChapter.href} className="dc-chapter-link">
                                <span>{activeChapter.linkLabel}</span>
                                <span aria-hidden="true">→</span>
                              </Link>
                            )}
                          </div>
                        ) : null}
                      </div>

                      {activeChapter.image ? (
                        <div className="dc-chapter-media-col">
                          <ChapterMedia
                            image={activeChapter.image}
                            imageMobile={activeChapter.imageMobile}
                            chapterNumber={activeChapter.number}
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>
                </section>
              </article>
            );
          })()
        ) : null}

        {/* Scene 8: Imperial Movie-Date Collectible Pass */}
        {wizard.scene.id === 'pass' ? (
          <article key="pass" className="dc-scene dc-scene--pass">
            <section
              id="pass"
              className="dc-section dc-pass-section"
              aria-labelledby="dc-pass-scene-heading"
            >
              <div className="dc-container">
                <div className="dc-section-head">
                  <p className="dc-eyebrow dc-eyebrow--gold">
                    COLLECTIBLE KEEPSAKE · {EVENT.showtimeLabel}
                  </p>
                  <h1
                    id="dc-pass-scene-heading"
                    ref={wizard.headingRef}
                    tabIndex={-1}
                    className="dc-section-title"
                  >
                    OUR MOVIE DATE
                  </h1>
                  <p className="dc-section-lead">
                    Dalawang upuan, popcorn at drinks, at dalawang classic cheeseburger — lahat ng
                    detalye ng araw na inaabangan natin.
                  </p>
                </div>

                <div className="dc-pass-card">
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
                          <small>DEC 23 · 2:45 PM</small>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="dc-pass-details-col">
                    <div className="dc-pass-top-stamp">
                      <span>IMPERIAL KEEPSAKE PASS</span>
                      <span className="dc-pass-stamp-sep" aria-hidden="true">
                        ·
                      </span>
                      <span>TWO SEATS TOGETHER</span>
                    </div>

                    <h2 className="dc-pass-title">AVENGERS: DOOMSDAY</h2>

                    <dl className="dc-pass-facts">
                      <div className="dc-pass-fact">
                        <dt>DATE</dt>
                        <dd>{EVENT.dateLabel}</dd>
                      </div>
                      <div className="dc-pass-fact">
                        <dt>SHOWTIME</dt>
                        <dd>{EVENT.showtimeLabel}</dd>
                      </div>
                      <div className="dc-pass-fact">
                        <dt>CINEMA</dt>
                        <dd>
                          {EVENT.venue} · {EVENT.cinema}
                        </dd>
                      </div>
                      <div className="dc-pass-fact">
                        <dt>SEATS</dt>
                        <dd className="dc-pass-seats">{seatsLabel}</dd>
                      </div>
                      <div className="dc-pass-fact dc-pass-fact--wide">
                        <dt>TREATS</dt>
                        <dd>Popcorn &amp; drinks · Two classic cheeseburgers</dd>
                      </div>
                    </dl>

                    <p className="dc-pass-disclaimer">
                      Sentimental movie-date keepsake pass lang ito para sa atin — hindi official
                      cinema admission ticket o credentials.
                    </p>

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
                  </div>
                </div>
              </div>
            </section>
          </article>
        ) : null}

        {/* Scene 9: Our Journey (Independently Authorized Private Sharing & Local Map) */}
        {wizard.scene.id === 'journey' ? (
          <article key="journey" className="dc-scene dc-scene--journey">
            <JourneyPanel
              event={EVENT}
              journey={journey}
              headingRef={wizard.headingRef}
              headingLevel="h1"
              onGoToScene={wizard.go}
            />
          </article>
        ) : null}

        {/* Scene 10: Warm Ivory Letter */}
        {wizard.scene.id === 'letter' ? (
          <article key="letter" className="dc-scene dc-scene--letter">
            <section
              id="letter"
              className="dc-section dc-letter-section"
              aria-labelledby="dc-letter-heading"
            >
              <div className="dc-container">
                <div className="dc-letter-folio">
                  <div className="dc-letter-header-bar">
                    <span className="dc-letter-summary-stamp">11:11 PM · PARA KAY CHICA</span>
                    <span className="dc-letter-summary-hint">DECEMBER 21, 2026</span>
                  </div>

                  <div className="dc-letter-inner">
                    <h1
                      id="dc-letter-heading"
                      ref={wizard.headingRef}
                      tabIndex={-1}
                      className="dc-letter-title"
                    >
                      ISANG LIHAM MULA KAY CHICOOO
                    </h1>
                    <div className="dc-letter-rule" aria-hidden="true" />

                    <div className="dc-letter-body">
                      {LETTER.map((paragraph, index) => (
                        <p
                          key={index}
                          className={index === LETTER.length - 1 ? 'dc-letter-signoff' : undefined}
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    <div className="dc-letter-actions">
                      <button
                        type="button"
                        className="dc-btn dc-btn--emerald"
                        onClick={() => wizard.go('clocks')}
                      >
                        ↻ Balikan mula Simula
                      </button>
                      <Link to={backHref} className="dc-letter-library-link">
                        ← Balik sa Library
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </article>
        ) : null}
      </main>

      {/* Scene Prev / Next Controls */}
      <nav className="dc-scene-nav" aria-label="Scene navigation">
        <div className="dc-container dc-scene-nav-inner">
          {wizard.prevScene ? (
            <button
              type="button"
              className="dc-btn dc-btn--gold-ghost dc-scene-nav-btn"
              onClick={wizard.previous}
            >
              <span aria-hidden="true">←</span>
              <span>{wizard.prevScene.shortTitle}</span>
            </button>
          ) : (
            <span className="dc-scene-nav-spacer" aria-hidden="true" />
          )}

          <span className="dc-scene-nav-count">
            {wizard.scene.number} / {String(wizard.totalScenes).padStart(2, '0')}
          </span>

          {wizard.nextScene ? (
            <button
              type="button"
              className="dc-btn dc-btn--emerald dc-scene-nav-btn"
              onClick={wizard.next}
            >
              <span>{wizard.nextScene.shortTitle}</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button
              type="button"
              className="dc-btn dc-btn--emerald dc-scene-nav-btn"
              onClick={() => wizard.go('clocks')}
            >
              <span>Clocks</span>
              <span aria-hidden="true">↻</span>
            </button>
          )}
        </div>
      </nav>

      {/* Footer */}
      <footer className="dc-footer">
        <div className="dc-container dc-footer-inner">
          <div className="dc-footer-actions">
            <Link to={backHref} className="dc-footer-link">
              ← Balik sa Library
            </Link>
            <button
              type="button"
              className="dc-footer-link dc-footer-link--btn"
              onClick={() => wizard.go('clocks')}
            >
              ↑ Balik sa Orasan
            </button>
          </div>

          <p className="dc-footer-disclaimer">
            Isang original fan-inspired 11:11 gift para kay Chica. Ang custom clock, sanctuary,
            cinema seat, at cityscape illustrations dito ay original decorative artwork — hindi
            official movie artwork ng Avengers: Doomsday o Marvel Studios.
          </p>
        </div>
      </footer>
    </div>
  );
}

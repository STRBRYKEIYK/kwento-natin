import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { PLAKA_TRACK, PLAKA_DEDICATION, PLAKA_LYRICS } from './plakaData.js';
import { usePlakaPlayer } from './usePlakaPlayer.js';
import PlakaScene from './PlakaScene.jsx';
import './PlakaPage.css';

function resolveCoverPath(path) {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith('/public/')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return import.meta.env?.DEV ? `/public${normalized}` : normalized;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const RITUAL_STEPS = [
  { id: 'sealed', label: 'Sleeve' },
  { id: 'opened', label: 'Record' },
  { id: 'mounted', label: 'Spindle' },
  { id: 'ready', label: 'Listen' },
];

const INSERT_TABS = ['dedication', 'lyrics'];

function getStepIndex(phase) {
  if (phase === 'loading' || phase === 'sealed') return 0;
  if (phase === 'opened') return 1;
  if (phase === 'mounted') return 2;
  return 3;
}

export default function PlakaPage() {
  const player = usePlakaPlayer(PLAKA_TRACK);
  const [activeInsert, setActiveInsert] = useState('dedication');
  const tabRefs = useRef({});

  const handleTabKeyDown = (event, currentIndex) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % INSERT_TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + INSERT_TABS.length) % INSERT_TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = INSERT_TABS.length - 1;
    else return;

    event.preventDefault();
    const nextTab = INSERT_TABS[nextIndex];
    setActiveInsert(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const phase = player.phase || 'sealed';
  const isOpenedOrBeyond = !['loading', 'sealed'].includes(phase);
  const isMountedOrBeyond = ['mounted', 'ready', 'playing', 'paused', 'ended', 'error'].includes(phase);
  const isReadyOrBeyond = ['ready', 'playing', 'paused', 'ended', 'error'].includes(phase);
  const isPlaying = phase === 'playing';
  const isEnded = phase === 'ended';

  const canInteractPlayback = Boolean(player.audioAvailable) && isReadyOrBeyond && !player.busy;
  const canSeek = canInteractPlayback && Number.isFinite(player.duration) && player.duration > 0;
  const showNativeFallback =
    player.sceneStatus === 'fallback' && Boolean(player.audioAvailable) && isMountedOrBeyond;

  const coverSrc = resolveCoverPath(PLAKA_TRACK.cover || '/menu/img/plaka.svg');
  const stepIndex = getStepIndex(phase);
  const dedicationParagraphs = Array.isArray(PLAKA_DEDICATION) ? PLAKA_DEDICATION : [];
  const lyricsSections = Array.isArray(PLAKA_LYRICS) ? PLAKA_LYRICS : [];
  const hasSignatureInParagraphs = dedicationParagraphs.some(
    (p) => typeof p === 'string' && p.trim().startsWith('—')
  );

  const safeCurrentTime = Number.isFinite(player.currentTime) ? player.currentTime : 0;
  const safeDuration = Number.isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
  const safeVolume = Number.isFinite(player.volume) ? Math.max(0, Math.min(1, player.volume)) : 0.7;

  const primaryAction = (() => {
    if (phase === 'loading') {
      return {
        label: 'Inihahanda ang Plaka…',
        hint: 'Preparing the turntable and record sleeve',
        onClick: player.openSleeve,
        disabled: true,
      };
    }
    if (phase === 'sealed') {
      return {
        label: 'Buksan ang Sleeve',
        hint: 'Slide the record out of its aged-ivory jacket',
        onClick: player.openSleeve,
        disabled: Boolean(player.busy),
      };
    }
    if (phase === 'opened') {
      return {
        label: 'Ilagay sa Turntable',
        hint: 'Place the 12-inch record onto the center spindle',
        onClick: player.mountRecord,
        disabled: Boolean(player.busy),
      };
    }
    if (phase === 'mounted') {
      return {
        label: 'Ibaba ang Karayom',
        hint: player.audioAvailable
          ? 'Lower the stylus to cue the record'
          : 'Lower the stylus to ready the deck (recording pending)',
        onClick: player.lowerNeedle,
        disabled: Boolean(player.busy),
      };
    }
    if (isPlaying) {
      return {
        label: 'I-pause',
        hint: 'Lift the stylus and pause the platter',
        onClick: player.togglePlayback,
        disabled: !canInteractPlayback,
      };
    }
    if (isEnded) {
      return {
        label: 'Patugtugin Ulit',
        hint: 'Play again from the start without re-unboxing',
        onClick: player.togglePlayback,
        disabled: !canInteractPlayback,
      };
    }
    return {
      label: player.audioAvailable ? 'Patugtugin' : 'Nakaabang ang Audio',
      hint: player.audioAvailable
        ? 'Spin the platter at 33⅓ RPM'
        : 'Final recording is not attached yet',
      onClick: player.togglePlayback,
      disabled: !canInteractPlayback,
    };
  })();

  const deckStatusSub = isPlaying
    ? 'Stylus lowered · 33⅓ RPM'
    : player.needleDown
      ? 'Stylus lowered · Ready on platter'
      : phase === 'ready'
        ? player.audioAvailable
          ? 'Turntable ready · Stylus resting'
          : 'Turntable ready · Audio pending'
        : phase === 'error'
          ? 'Stylus lifted · Audio error'
          : isMountedOrBeyond
            ? 'Stylus lifted · Seated on spindle'
            : isOpenedOrBeyond
              ? 'Sleeve opened · Ready to mount'
              : 'Sealed sleeve · Tap below to begin';

  return (
    <div className="plaka-page" data-phase={phase} data-audio-status={player.audioStatus}>
      <div className="plaka-room-glow" aria-hidden="true" />

      <header className="plaka-topbar">
        <Link to={libraryHref('/plaka')} className="plaka-back-link">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>Library</span>
        </Link>

        <div className="plaka-catalog-pill">
          <span className="plaka-catalog-label">{PLAKA_TRACK.label || 'Chico Records'}</span>
          <span className="plaka-dot" aria-hidden="true">·</span>
          <span>{PLAKA_TRACK.catalog || 'CC-1111-120726'}</span>
        </div>
      </header>

      <main className="plaka-main">
        {/* Editorial Arrival Header */}
        <section className="plaka-intro" aria-labelledby="plaka-title">
          <p className="plaka-eyebrow">
            {PLAKA_TRACK.collection || 'Acoustic Sessions • Vol. 01'} · Edition{' '}
            {PLAKA_TRACK.edition || '001 / 001'}
          </p>
          <h1 id="plaka-title" className="plaka-title">
            {PLAKA_TRACK.title || 'Sa Lahat ng Bukas, Ikaw'}
          </h1>
          <p className="plaka-invitation">May isang plaka na para lamang sa’yo.</p>
        </section>

        {/* Minimal Editorial Ritual Rail */}
        <ol className="plaka-ritual-steps" aria-label="Listening ritual steps">
          {RITUAL_STEPS.map((step, idx) => {
            const state = idx < stepIndex ? 'done' : idx === stepIndex ? 'current' : 'upcoming';
            return (
              <li key={step.id} className={`plaka-step is-${state}`}>
                <span className="plaka-step-dot" aria-hidden="true" />
                <span className="plaka-step-label">
                  <span className="plaka-step-num" aria-hidden="true">0{idx + 1}</span>
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Hero Listening Stage: 3D Turntable + Unified Sleeve & Analog Console */}
        <section className="plaka-hero" aria-label="Turntable and record sleeve">
          <div className="plaka-stage-card">
            <PlakaScene
              phase={phase}
              needleDown={player.needleDown}
              audioRef={player.audioRef}
              onReady={player.onSceneReady}
              onFallback={player.onSceneFallback}
              models={PLAKA_TRACK.models}
              cover={PLAKA_TRACK.cover}
              title={PLAKA_TRACK.title}
              label={PLAKA_TRACK.label}
            />
          </div>

          {/* Unified Listening Console (Sleeve + Tactile Controls) */}
          <aside className="plaka-console" aria-label="Record sleeve and controls">
            {/* Physical Sleeve Display — compact strip on mobile once opened so CTA stays above the fold */}
            <div className={`plaka-sleeve-showcase is-${phase}${isOpenedOrBeyond ? ' is-compact-mobile' : ''}`}>
              <div className="plaka-sleeve-jacket">
                <img
                  src={coverSrc}
                  alt={`${PLAKA_TRACK.label || 'Chico Records'} — ${PLAKA_TRACK.title || 'Sa Lahat ng Bukas, Ikaw'} sleeve`}
                  className="plaka-sleeve-art"
                />
                {!isOpenedOrBeyond && (
                  <span className="plaka-seal-band" aria-label="Sealed private release 001 of 001">
                    SEALED · {PLAKA_TRACK.edition || '001 / 001'}
                  </span>
                )}
              </div>
              <div className="plaka-sleeve-meta">
                <span className="plaka-hand-note">{PLAKA_TRACK.dedication || 'Para kay Chica'}</span>
                <span className="plaka-release-stamp">
                  {PLAKA_TRACK.release || 'December 7, 2026 — 11:11 PM'}
                </span>
              </div>
            </div>

            <div className="plaka-console-divider" aria-hidden="true" />

            {/* Tactile Control Deck */}
            <div className="plaka-deck">
              <div className="plaka-deck-header">
                <div className="plaka-deck-info">
                  <span className="plaka-deck-side">SIDE A · 33⅓ RPM</span>
                  <p className="plaka-deck-sub">{deckStatusSub}</p>
                </div>
                <span
                  className={`plaka-status-badge is-${
                    player.audioStatus === 'error'
                      ? 'error'
                      : isPlaying
                        ? 'playing'
                        : player.audioAvailable
                          ? 'ready'
                          : 'pending'
                  }`}
                >
                  {player.audioStatus === 'error'
                    ? 'Audio Error'
                    : isPlaying
                      ? 'Playing'
                      : player.audioAvailable
                        ? isEnded
                          ? 'Finished'
                          : 'Ready'
                        : 'Pending'}
                </span>
              </div>

              {/* Primary CTA for current ritual phase */}
              <div className="plaka-primary-row">
                <button
                  type="button"
                  className="plaka-primary-btn"
                  onClick={primaryAction.onClick}
                  disabled={primaryAction.disabled}
                >
                  {primaryAction.label}
                </button>
                <p className="plaka-action-hint">{primaryAction.hint}</p>
              </div>

              {/* Quiet Editorial Pending Audio Note */}
              {!player.audioAvailable && (
                <div className="plaka-notice is-pending" role="status">
                  <p>
                    <strong>Final recording pending.</strong> Buksan ang sleeve, ilagay ang plaka
                    sa turntable, ibaba ang karayom, at basahin ang sulat at liriko habang
                    hinihintay ang huling rekording.
                  </p>
                </div>
              )}

              {/* Recoverable audio error notice */}
              {(player.error || player.audioStatus === 'error' || phase === 'error') && (
                <div className="plaka-notice is-error" role="alert">
                  <p>{player.error || 'Hindi ma-play ang audio sa ngayon.'}</p>
                  <button
                    type="button"
                    className="plaka-secondary-btn"
                    onClick={player.retryAudio}
                    disabled={Boolean(player.busy)}
                  >
                    Subukan Ulit ang Audio
                  </button>
                </div>
              )}

              {/* Scrubbing & Volume Controls (visible once mounted/ready) */}
              {isMountedOrBeyond && (
                <div className="plaka-transport" aria-label="Playback progress and volume">
                  <div className="plaka-progress-row">
                    <label className="plaka-sr-only" htmlFor="plaka-seek">
                      Playback progress
                    </label>
                    <input
                      id="plaka-seek"
                      type="range"
                      className="plaka-range"
                      min={0}
                      max={safeDuration || 1}
                      step={0.1}
                      value={canSeek ? Math.min(safeCurrentTime, safeDuration) : 0}
                      onChange={(e) => player.seek?.(Number(e.target.value))}
                      disabled={!canSeek}
                      aria-label="Seek audio position"
                    />
                    <div className="plaka-time-row">
                      <span>{player.audioAvailable ? formatTime(safeCurrentTime) : '—:—'}</span>
                      <span>
                        {player.audioAvailable && safeDuration > 0
                          ? formatTime(safeDuration)
                          : 'Recording pending'}
                      </span>
                    </div>
                  </div>

                  <div className="plaka-volume-row">
                    <label htmlFor="plaka-volume" className="plaka-volume-label">
                      Vol
                    </label>
                    <input
                      id="plaka-volume"
                      type="range"
                      className="plaka-range plaka-volume-range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={safeVolume}
                      onChange={(e) => player.setVolume?.(Number(e.target.value))}
                      disabled={!player.audioAvailable}
                      aria-label="Playback volume"
                    />
                    <span className="plaka-volume-val">{Math.round(safeVolume * 100)}%</span>
                  </div>
                </div>
              )}

              {/* Single authoritative <audio> element owned by Codex's usePlakaPlayer hook */}
              <div className={showNativeFallback ? 'plaka-native-audio-wrap' : 'plaka-audio-hidden'}>
                {showNativeFallback && (
                  <p className="plaka-native-audio-label">Accessible audio controls</p>
                )}
                <audio
                  ref={player.audioRef}
                  src={PLAKA_TRACK.audioSrc || undefined}
                  preload="metadata"
                  controls={showNativeFallback}
                  className="plaka-audio-el"
                />
              </div>
            </div>
          </aside>
        </section>

        {/* Sleeve Inserts: Private Written Dedication & Original Lyric Booklet */}
        {isOpenedOrBeyond ? (
          <section className="plaka-inserts" aria-label="Sleeve inserts">
            <div className="plaka-insert-bar">
              <div className="plaka-insert-tabs" role="tablist" aria-label="Record sleeve inserts">
                <button
                  ref={(el) => {
                    tabRefs.current.dedication = el;
                  }}
                  type="button"
                  role="tab"
                  id="plaka-tab-dedication"
                  tabIndex={activeInsert === 'dedication' ? 0 : -1}
                  aria-selected={activeInsert === 'dedication'}
                  aria-controls="plaka-panel-dedication"
                  className={`plaka-tab-btn${activeInsert === 'dedication' ? ' is-active' : ''}`}
                  onClick={() => setActiveInsert('dedication')}
                  onKeyDown={(e) => handleTabKeyDown(e, 0)}
                >
                  Para kay Chica
                </button>
                <button
                  ref={(el) => {
                    tabRefs.current.lyrics = el;
                  }}
                  type="button"
                  role="tab"
                  id="plaka-tab-lyrics"
                  tabIndex={activeInsert === 'lyrics' ? 0 : -1}
                  aria-selected={activeInsert === 'lyrics'}
                  aria-controls="plaka-panel-lyrics"
                  className={`plaka-tab-btn${activeInsert === 'lyrics' ? ' is-active' : ''}`}
                  onClick={() => setActiveInsert('lyrics')}
                  onKeyDown={(e) => handleTabKeyDown(e, 1)}
                >
                  Lyric Sheet
                </button>
              </div>
            </div>

            {activeInsert === 'dedication' && (
              <article
                id="plaka-panel-dedication"
                role="tabpanel"
                aria-labelledby="plaka-tab-dedication"
                className="plaka-paper-sheet plaka-dedication-sheet"
              >
                <div className="plaka-sheet-inner">
                  <div className="plaka-sheet-meta">
                    <span>WRITTEN INSERT</span>
                    <span>{PLAKA_TRACK.catalog || 'CC-1111-120726'}</span>
                  </div>

                  <h2 className="plaka-dedication-heading">PARA SA’YO, MI CHICAAAA</h2>

                  <div className="plaka-dedication-body">
                    {dedicationParagraphs.map((paragraph, idx) => {
                      const isSig = typeof paragraph === 'string' && paragraph.trim().startsWith('—');
                      return (
                        <p
                          key={idx}
                          className={isSig ? 'plaka-dedication-sig' : 'plaka-dedication-para'}
                        >
                          {paragraph}
                        </p>
                      );
                    })}
                    {!hasSignatureInParagraphs && (
                      <p className="plaka-dedication-sig">
                        — CHICOOO • 11:11 PM • DECEMBER 7, 2026
                      </p>
                    )}
                  </div>
                </div>
              </article>
            )}

            {activeInsert === 'lyrics' && (
              <article
                id="plaka-panel-lyrics"
                role="tabpanel"
                aria-labelledby="plaka-tab-lyrics"
                className="plaka-paper-sheet plaka-lyrics-sheet"
              >
                <div className="plaka-sheet-inner">
                  <div className="plaka-sheet-meta">
                    <span>LYRIC BOOKLET · SIDE A</span>
                    <span>NO TIMESTAMPS</span>
                  </div>

                  <div className="plaka-lyrics-header">
                    <h2 className="plaka-lyrics-title">
                      {PLAKA_TRACK.title || 'Sa Lahat ng Bukas, Ikaw'}
                    </h2>
                    <p className="plaka-lyrics-status">
                      {PLAKA_TRACK.lyricsStatus || 'Original lyric draft; final recording pending'}
                    </p>
                  </div>

                  <div className="plaka-lyrics-grid">
                    {lyricsSections.map((section, idx) => (
                      <section key={`${section.title || 'section'}-${idx}`} className="plaka-stanza">
                        {section.title && <h3 className="plaka-stanza-title">{section.title}</h3>}
                        {Array.isArray(section.lines) && section.lines.length > 0 ? (
                          <div className="plaka-stanza-lines">
                            {section.lines.map((line, lineIdx) =>
                              line === '' ? (
                                <span key={lineIdx} className="plaka-stanza-break" aria-hidden="true" />
                              ) : (
                                <p key={lineIdx} className="plaka-lyric-line">
                                  {line}
                                </p>
                              )
                            )}
                          </div>
                        ) : (
                          <p className="plaka-lyric-instrumental">(Instrumental)</p>
                        )}
                      </section>
                    ))}
                  </div>
                </div>
              </article>
            )}
          </section>
        ) : (
          <section className="plaka-sealed-note" aria-label="Sealed sleeve note">
            <span className="plaka-ornament" aria-hidden="true">✦</span>
            <p>
              Nasa loob ng sleeve ang isang pribadong sulat at ang orihinal na lyric sheet. Buksan
              ang sleeve sa itaas upang ilabas ang plaka at mabasa ang mga ito.
            </p>
          </section>
        )}
      </main>

      <footer className="plaka-footer">
        <div className="plaka-footer-inner">
          <p className="plaka-footer-release">
            {PLAKA_TRACK.label || 'Chico Records'} · {PLAKA_TRACK.collection || 'Acoustic Sessions • Vol. 01'} ·{' '}
            {PLAKA_TRACK.catalog || 'CC-1111-120726'} · Edition {PLAKA_TRACK.edition || '001 / 001'}
          </p>
          <p className="plaka-footer-credit">
            {PLAKA_TRACK.release || 'December 7, 2026 — 11:11 PM'} ·{' '}
            {PLAKA_TRACK.credit || 'Original lyrics for Chica; AI-generated performance via Suno'}
          </p>
        </div>
      </footer>
    </div>
  );
}

import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CHAPTER_LINKS, PREDICTION_STORAGE_KEY } from './public-config.js';
import AuthorizedProductGallery from './AuthorizedProductGallery.jsx';
import SecretLetter from './SecretLetter.jsx';
import { DoomsdayTimelineBar } from './DoomsdayVaultExtras.jsx';

// Strictly lazy-loaded ONLY after authorized reveal & user tab selection.
const CapViewer = lazy(() => import('./CapViewer.jsx'));

function readSavedGuess() {
  try {
    return window.localStorage?.getItem(PREDICTION_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export default function GiftRevealScene({
  stage, // 'revealing' | 'revealed'
  reveal,
  nowMs,
  onSkipCeremony,
  onReplayReveal,
  backHref,
}) {
  const [viewMode, setViewMode] = useState('photos'); // 'photos' | '3d'
  const headingRef = useRef(null);
  const prevStageRef = useRef(stage);
  const savedGuess = useMemo(() => readSavedGuess(), []);

  useEffect(() => {
    if (stage === 'revealed' && prevStageRef.current !== 'revealed') {
      headingRef.current?.focus({ preventScroll: false });
    }
    prevStageRef.current = stage;
  }, [stage]);

  if (!reveal) return null;

  const gallery = Array.isArray(reveal.gallery) ? reveal.gallery : [];
  const hasModel = Boolean(reveal.model?.available && reveal.model?.url);
  const pairFirst = gallery[0] || null;
  const pairSecond = gallery[1] || gallery[0] || null;
  const storyItems = Array.isArray(reveal.storyDiptych?.items) ? reveal.storyDiptych.items : [];

  if (stage === 'revealing') {
    return (
      <main className="ds-main ds-main--ceremony" aria-label="Opening surprise">
        <div className="ds-ceremony-stage">
          <div className="ds-ceremony-burst" aria-hidden="true" />
          <div className="ds-ceremony-box" aria-hidden="true">
            <div className="ds-ceremony-lid" />
            <div className="ds-ceremony-core" />
            <div className="ds-ceremony-base" />
          </div>
          <p className="ds-ceremony-kicker">{reveal.eyebrow || 'REVEALING'}</p>
          <p className="ds-ceremony-title">{reveal.pairHeadline || 'ONE FOR YOU. ONE FOR ME.'}</p>
          <button type="button" className="ds-skip-btn" onClick={onSkipCeremony}>
            SKIP ANIMATION
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="ds-main ds-main--revealed">
      <header className="ds-reveal-header">
        <p className="ds-reveal-eyebrow">{reveal.pairHeadline || 'FOR BOTH OF US'}</p>
        <h1 ref={headingRef} tabIndex={-1} className="ds-reveal-title">
          {reveal.title}
        </h1>
        {reveal.pairSubhead ? <p className="ds-reveal-sub">{reveal.pairSubhead}</p> : null}
        <button type="button" className="ds-replay-btn" onClick={onReplayReveal}>
          REPLAY REVEAL
        </button>
      </header>

      {/* Primary Exhibit: Authentic Photos + Optional 360° 3D Viewer */}
      <section className="ds-exhibit" aria-label="Surprise showcase">
        {hasModel ? (
          <div className="ds-mode-switch" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'photos'}
              className={`ds-mode-tab${viewMode === 'photos' ? ' is-active' : ''}`}
              onClick={() => setViewMode('photos')}
            >
              PHOTOS
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === '3d'}
              className={`ds-mode-tab${viewMode === '3d' ? ' is-active' : ''}`}
              onClick={() => setViewMode('3d')}
            >
              360° 3D VIEW
            </button>
          </div>
        ) : null}

        <div className="ds-exhibit-stage">
          {viewMode === '3d' && hasModel ? (
            <Suspense
              fallback={
                <div className="ds-viewer-status" role="status">
                  <span>Preparing 3D viewer…</span>
                </div>
              }
            >
              <CapViewer model={reveal.model} onFallbackToPhotos={() => setViewMode('photos')} />
            </Suspense>
          ) : (
            <AuthorizedProductGallery items={gallery} productLabel={reveal.productLabel || reveal.title} />
          )}
        </div>

        <div className="ds-exhibit-meta">
          {reveal.productLabel ? <p className="ds-product-label">{reveal.productLabel}</p> : null}
          {reveal.shortNote ? <p className="ds-product-note">{reveal.shortNote}</p> : null}
          {reveal.attribution ? <p className="ds-attribution">{reveal.attribution}</p> : null}
        </div>
      </section>

      {/* Optional Guess Comparison if Chica Sealed a Prediction Before 2 PM */}
      {savedGuess ? (
        <section className="ds-guess-compare" aria-label="Your 11:11 prediction">
          <p className="ds-section-eyebrow">CHICAAAA&apos;S 11:11 GUESS</p>
          <p className="ds-guess-compare-quote">“{savedGuess}”</p>
          <p className="ds-guess-compare-sub">
            ETO YUNG HULA MO KAGABI — TUMAMA BA, ASAWAAAA?
          </p>
        </section>
      ) : null}

      {/* Matching Pair Visualization */}
      {pairFirst ? (
        <section className="ds-pair-section" aria-labelledby="ds-pair-heading">
          <div className="ds-section-head">
            <p className="ds-section-eyebrow">{reveal.pairSubhead || 'ONE FOR YOU. ONE FOR ME.'}</p>
            <h2 id="ds-pair-heading" className="ds-section-title">
              {reveal.pairHeadline || 'THE MATCHING PAIR'}
            </h2>
          </div>

          <div className="ds-pair-grid">
            <figure className="ds-pair-card">
              <div className="ds-pair-frame">
                <img
                  src={pairFirst.url}
                  width={pairFirst.w || 1024}
                  height={pairFirst.h || 1024}
                  alt={pairFirst.alt || 'First matching piece'}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="ds-pair-label">FOR CHICOOOO</figcaption>
            </figure>

            <figure className="ds-pair-card">
              <div className="ds-pair-frame">
                <img
                  src={pairSecond.url}
                  width={pairSecond.w || 1024}
                  height={pairSecond.h || 1024}
                  alt={pairSecond.alt || 'Second matching piece'}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="ds-pair-label">FOR CHICAAAA</figcaption>
            </figure>
          </div>

          {reveal.pairCaption ? <p className="ds-pair-caption">{reveal.pairCaption}</p> : null}
        </section>
      ) : null}

      {/* Two Surprises · Two Spoilers Diptych (Post-Unlock Only) */}
      {storyItems.length > 0 ? (
        <section className="ds-diptych-section" aria-labelledby="ds-diptych-heading">
          <div className="ds-section-head">
            {reveal.storyDiptych.eyebrow ? (
              <p className="ds-section-eyebrow">{reveal.storyDiptych.eyebrow}</p>
            ) : null}
            <h2 id="ds-diptych-heading" className="ds-section-title">
              {reveal.storyDiptych.title}
            </h2>
            {reveal.storyDiptych.subtitle ? (
              <p className="ds-section-sub">{reveal.storyDiptych.subtitle}</p>
            ) : null}
          </div>

          <div className="ds-diptych-grid">
            {storyItems.map(item => (
              <figure key={item.id} className="ds-diptych-card">
                <div className="ds-diptych-frame">
                  <img
                    src={item.url}
                    width={item.w || 1024}
                    height={item.h || 1024}
                    alt={item.alt || item.owner}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="ds-diptych-copy">
                  <span className="ds-diptych-owner">{item.owner}</span>
                  <p className="ds-diptych-caption">{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {/* Full Romantic Letter */}
      <SecretLetter title={reveal.letterTitle} paragraphs={reveal.letterParagraphs} />

      {/* Synchronized Dec 23 Timeline (Imperial Theme) */}
      <DoomsdayTimelineBar nowMs={nowMs} secretStatus="revealed" variant="imperial" />

      {/* Connected Chapters */}
      <nav className="ds-chapters-nav ds-chapters-nav--imperial" aria-label="Continue the Doomsday journey">
        {CHAPTER_LINKS.map(item => (
          <Link key={item.to} to={item.to} className="ds-chapter-card ds-chapter-card--imperial">
            <span className="ds-chapter-card-label">{item.label}</span>
            <span className="ds-chapter-card-note">{item.note}</span>
          </Link>
        ))}
        <Link to={backHref} className="ds-chapter-card ds-chapter-card--imperial">
          <span className="ds-chapter-card-label">LIBRARY NI CHICO</span>
          <span className="ds-chapter-card-note">BACK TO SHELF</span>
        </Link>
      </nav>
    </main>
  );
}

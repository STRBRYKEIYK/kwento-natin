import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import {
  CHOCO_FINALE,
  INTRO_COPY,
  LETTER_SCENE,
  MALING_CAPTION_ASSETS,
  MALING_CAPTION_META,
  MEMORIES_SCENE,
  PORTRAIT_SCENE,
  PUZZLE_ITEMS,
  PUZZLE_RESOLUTION,
} from '../maling-caption/content.js';
import {
  MALING_CAPTION_MUSIC,
  useMalingCaptionAudio,
} from '../maling-caption/useMalingCaptionAudio.js';
import './MalingCaptionPage.css';

const ChocoStage = lazy(() => import('../maling-caption/ChocoStage.jsx'));

const STAGE_ORDER = ['intro', 'puzzle', 'portrait', 'memories', 'letter'];

function hasReached(currentStage, targetStage) {
  return STAGE_ORDER.indexOf(currentStage) >= STAGE_ORDER.indexOf(targetStage);
}

function AudioControls({ audio, variant = 'card' }) {
  return (
    <div className={`mc-audio-bar mc-audio-bar--${variant}`}>
      <button
        type="button"
        className={`mc-audio-toggle${audio.enabled ? ' is-playing' : ''}`}
        onClick={() => void audio.toggle()}
        aria-pressed={audio.enabled}
        aria-label={
          audio.enabled
            ? `I-pause ang ${MALING_CAPTION_MUSIC.title} (cover ni ${MALING_CAPTION_MUSIC.coverArtist})`
            : `Patugtugin ang ${MALING_CAPTION_MUSIC.title} (cover ni ${MALING_CAPTION_MUSIC.coverArtist})`
        }
      >
        <span aria-hidden="true">{audio.enabled ? '❚❚' : '▶'}</span>
        <span>
          {audio.enabled ? 'Pause' : 'Play'} · {MALING_CAPTION_MUSIC.title}
        </span>
      </button>

      <label className="mc-audio-volume">
        <span className="mc-sr-only">Volume ng kanta</span>
        <span className="mc-volume-label" aria-hidden="true">
          Vol
        </span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={audio.volume}
          onChange={(event) => audio.setVolume(event.target.value)}
          aria-label="Volume ng The Woman I Love"
        />
      </label>
    </div>
  );
}

export default function MalingCaptionPage() {
  const audio = useMalingCaptionAudio();
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );

  const [stage, setStage] = useState('intro');
  const [fruitAnswers, setFruitAnswers] = useState({ apple: null, banana: null });
  const [fruitNudges, setFruitNudges] = useState({ apple: '', banana: '' });
  const [puzzleSkipped, setPuzzleSkipped] = useState(false);
  const [portraitChoice, setPortraitChoice] = useState(null);
  const [postscriptOpened, setPostscriptOpened] = useState(false);
  const [chocoRevealed, setChocoRevealed] = useState(false);

  const puzzleRef = useRef(null);
  const portraitRef = useRef(null);
  const memoriesRef = useRef(null);
  const letterRef = useRef(null);
  const chocoSectionRef = useRef(null);
  const chocoRevealRef = useRef(null);
  const topRef = useRef(null);

  const appleSolved = fruitAnswers.apple === 'MANSANAS';
  const bananaSolved = fruitAnswers.banana === 'SAGING';
  const puzzleComplete = (appleSolved && bananaSolved) || puzzleSkipped;
  const portraitChosen = portraitChoice !== null;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = MALING_CAPTION_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) {
      themeMeta.setAttribute('content', MALING_CAPTION_META.themeColor);
    }

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(Boolean(mediaQuery?.matches));
    mediaQuery?.addEventListener?.('change', onMotionChange);

    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme) {
        themeMeta.setAttribute('content', prevTheme);
      }
      mediaQuery?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  function scrollToElement(element) {
    if (!element?.scrollIntoView) return;
    element.scrollIntoView({
      block: 'start',
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  function startInvestigation() {
    setStage((current) => (hasReached(current, 'puzzle') ? current : 'puzzle'));
    window.requestAnimationFrame(() => scrollToElement(puzzleRef.current));
  }

  function handleFruitSelect(item, choice) {
    if (choice === item.correctChoice) {
      setFruitAnswers((prev) => ({ ...prev, [item.id]: choice }));
      setFruitNudges((prev) => ({ ...prev, [item.id]: '' }));
    } else {
      setFruitNudges((prev) => ({ ...prev, [item.id]: item.nudge }));
    }
  }

  function advanceToPortrait() {
    setStage((current) => (hasReached(current, 'portrait') ? current : 'portrait'));
    window.requestAnimationFrame(() => scrollToElement(portraitRef.current));
  }

  function advanceToMemories() {
    setStage((current) => (hasReached(current, 'memories') ? current : 'memories'));
    window.requestAnimationFrame(() => scrollToElement(memoriesRef.current));
  }

  function advanceToLetter() {
    setStage((current) => (hasReached(current, 'letter') ? current : 'letter'));
    window.requestAnimationFrame(() => scrollToElement(letterRef.current));
  }

  function openPostscript() {
    setPostscriptOpened(true);
    window.requestAnimationFrame(() => scrollToElement(chocoSectionRef.current));
  }

  function revealChocoRegistration() {
    setChocoRevealed(true);
    window.requestAnimationFrame(() => scrollToElement(chocoRevealRef.current));
  }

  function handleReplay() {
    setStage('intro');
    setFruitAnswers({ apple: null, banana: null });
    setFruitNudges({ apple: '', banana: '' });
    setPuzzleSkipped(false);
    setPortraitChoice(null);
    setPostscriptOpened(false);
    setChocoRevealed(false);
    window.requestAnimationFrame(() => scrollToElement(topRef.current));
  }

  return (
    <div
      ref={topRef}
      className={`mc-page${postscriptOpened ? ' is-finale-open' : ''}${chocoRevealed ? ' is-choco-revealed' : ''}`}
      lang="tl"
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
    >
      <div className="mc-paper-grain" aria-hidden="true" />

      <header className="mc-topbar">
        <Link to={libraryHref('/maling-caption')} className="mc-topbar-link">
          <span aria-hidden="true">←</span> Library
        </Link>

        <span className="mc-topbar-stamp">{MALING_CAPTION_META.editionLabel}</span>

        <button
          type="button"
          className={`mc-topbar-audio${audio.enabled ? ' is-playing' : ''}`}
          onClick={() => void audio.toggle()}
          aria-pressed={audio.enabled}
          aria-label={
            audio.enabled
              ? 'I-pause ang The Woman I Love (cover ni Chico)'
              : 'Patugtugin ang The Woman I Love (cover ni Chico)'
          }
        >
          <span aria-hidden="true">♪</span>
          {audio.enabled ? 'Playing' : 'Song'}
        </button>
      </header>

      <main className="mc-shell">
        {/* Scene A — Opener */}
        <section className="mc-section mc-hero" aria-labelledby="mc-hero-title">
          <p className="mc-kicker">{INTRO_COPY.kicker}</p>
          <h1 id="mc-hero-title" className="mc-hero-title">
            {INTRO_COPY.heading}
          </h1>
          <div className="mc-hero-copy">
            {INTRO_COPY.lines.map((line, index) => (
              <p key={index}>{line}</p>
            ))}
          </div>

          <button
            type="button"
            className="mc-primary-btn"
            onClick={startInvestigation}
            aria-expanded={hasReached(stage, 'puzzle')}
          >
            {INTRO_COPY.button}
          </button>
        </section>

        {/* Scene A — Interactive Apple & Banana Investigation */}
        {hasReached(stage, 'puzzle') && (
          <section
            ref={puzzleRef}
            className="mc-section mc-puzzle"
            aria-labelledby="mc-puzzle-heading"
          >
            <div className="mc-section-head">
              <p className="mc-kicker">SCENE 01 · VERY SERIOUS INVESTIGATION</p>
              <h2 id="mc-puzzle-heading" className="mc-section-title">
                AYUSIN NATIN ANG CAPTION NI CHICOOO
              </h2>
            </div>

            <div className="mc-puzzle-grid">
              {PUZZLE_ITEMS.map((item) => {
                const asset = MALING_CAPTION_ASSETS[item.assetKey];
                const solved = fruitAnswers[item.id] === item.correctChoice;
                const nudge = fruitNudges[item.id];
                const activeSticker = solved ? item.correctChoice : item.wrongCaption;

                return (
                  <article
                    key={item.id}
                    className={`mc-polaroid${solved ? ' is-solved' : ''}`}
                    aria-label={`${item.number}: ${solved ? item.correctChoice : item.wrongCaption}`}
                  >
                    <div className="mc-tape" aria-hidden="true" />
                    <div className="mc-polaroid-head">
                      <span>{item.number}</span>
                      <span>{item.sentTime}</span>
                    </div>

                    <div className="mc-photo-frame mc-photo-frame--tall">
                      <img
                        src={asset.src}
                        alt={asset.alt}
                        width={asset.width}
                        height={asset.height}
                        loading="eager"
                      />
                    </div>

                    <div className="mc-caption-strip">
                      <span className="mc-caption-meta">
                        Caption kanina: “{item.sentCaption}”
                      </span>
                      <div className={`mc-sticker${solved ? ' is-fixed' : ' is-wrong'}`}>
                        {!solved && (
                          <span className="mc-sticker-strike" aria-hidden="true">
                            ×
                          </span>
                        )}
                        <span>{activeSticker}</span>
                      </div>
                    </div>

                    {!solved ? (
                      <div className="mc-choice-group" role="group" aria-label={`Piliin ang tamang label para sa ${item.number}`}>
                        {['MANSANAS', 'SAGING'].map((choice) => (
                          <button
                            key={choice}
                            type="button"
                            className="mc-choice-btn"
                            onClick={() => handleFruitSelect(item, choice)}
                          >
                            {choice}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="mc-solved-reply" role="status">
                        {item.correctResponse}
                      </p>
                    )}

                    {nudge && !solved && (
                      <p className="mc-nudge-note" role="status">
                        {nudge}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>

            {!puzzleComplete && (
              <div className="mc-skip-row">
                <button
                  type="button"
                  className="mc-ghost-link"
                  onClick={() => setPuzzleSkipped(true)}
                >
                  Diretso na sa sagot ni Chicaaa →
                </button>
              </div>
            )}

            {puzzleComplete && (
              <div className="mc-resolution-card" role="region" aria-label="Sagot ni Chica">
                <div className="mc-chat-proof">
                  <img
                    src={MALING_CAPTION_ASSETS.fruitChatReply.src}
                    alt={MALING_CAPTION_ASSETS.fruitChatReply.alt}
                    width={MALING_CAPTION_ASSETS.fruitChatReply.width}
                    height={MALING_CAPTION_ASSETS.fruitChatReply.height}
                    loading="lazy"
                  />
                </div>
                <blockquote className="mc-chica-quote">
                  <p>“{PUZZLE_RESOLUTION.chicaQuote}”</p>
                  <footer>— {PUZZLE_RESOLUTION.chicaAttribution}</footer>
                </blockquote>
                <p className="mc-chico-reply">
                  <strong>{PUZZLE_RESOLUTION.chicoReply}</strong>
                </p>
                <p className="mc-transition-line">{PUZZLE_RESOLUTION.transition}</p>
                <button
                  type="button"
                  className="mc-primary-btn"
                  onClick={advanceToPortrait}
                >
                  {PUZZLE_RESOLUTION.nextButton}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Scene B — The One Caption That Is Already Correct */}
        {hasReached(stage, 'portrait') && (
          <section
            ref={portraitRef}
            className="mc-section mc-portrait-scene"
            aria-labelledby="mc-portrait-heading"
          >
            <div className="mc-section-head">
              <p className="mc-kicker">{PORTRAIT_SCENE.kicker}</p>
              <h2 id="mc-portrait-heading" className="mc-section-title">
                {PORTRAIT_SCENE.heading}
              </h2>
            </div>

            <article className={`mc-portrait-card${portraitChosen ? ' is-flipped' : ''}`}>
              <div className="mc-tape mc-tape--cherry" aria-hidden="true" />
              <div className="mc-photo-frame mc-photo-frame--portrait">
                <img
                  src={MALING_CAPTION_ASSETS.chicaPortrait.src}
                  alt={MALING_CAPTION_ASSETS.chicaPortrait.alt}
                  width={MALING_CAPTION_ASSETS.chicaPortrait.width}
                  height={MALING_CAPTION_ASSETS.chicaPortrait.height}
                  loading="lazy"
                />
              </div>

              <div className="mc-portrait-caption-wrap" aria-live="polite">
                <span className="mc-handwritten-label">
                  {portraitChosen
                    ? PORTRAIT_SCENE.flippedCaption
                    : PORTRAIT_SCENE.initialCaption}
                </span>
              </div>

              {!portraitChosen ? (
                <div className="mc-action-pair">
                  <button
                    type="button"
                    className="mc-primary-btn"
                    onClick={() => setPortraitChoice('confirm')}
                  >
                    {PORTRAIT_SCENE.actions.confirm}
                  </button>
                  <button
                    type="button"
                    className="mc-secondary-btn"
                    onClick={() => setPortraitChoice('doubleCheck')}
                  >
                    {PORTRAIT_SCENE.actions.doubleCheck}
                  </button>
                </div>
              ) : (
                <div className="mc-portrait-confirmation">
                  {portraitChoice === 'doubleCheck' && (
                    <p className="mc-doublecheck-note">{PORTRAIT_SCENE.doubleCheckNote}</p>
                  )}
                  {PORTRAIT_SCENE.confirmationParagraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  <button
                    type="button"
                    className="mc-primary-btn"
                    onClick={advanceToMemories}
                  >
                    {PORTRAIT_SCENE.nextButton}
                  </button>
                </div>
              )}
            </article>
          </section>
        )}

        {/* Scene C — Mga ngiting gusto kong itabi */}
        {hasReached(stage, 'memories') && (
          <section
            ref={memoriesRef}
            className="mc-section mc-memories"
            aria-labelledby="mc-memories-heading"
          >
            <div className="mc-section-head">
              <p className="mc-kicker">{MEMORIES_SCENE.kicker}</p>
              <h2 id="mc-memories-heading" className="mc-section-title">
                {MEMORIES_SCENE.heading}
              </h2>
            </div>

            <div className="mc-memories-list">
              {MEMORIES_SCENE.cards.map((card) => (
                <article key={card.id} className="mc-memory-card">
                  <span className="mc-memory-stamp">{card.stamp}</span>
                  <h3 className="mc-memory-title">{card.title}</h3>
                  {card.hasImage && (
                    <div className="mc-memory-shot">
                      <img
                        src={MALING_CAPTION_ASSETS.fruitChatSend.src}
                        alt={MALING_CAPTION_ASSETS.fruitChatSend.alt}
                        width={MALING_CAPTION_ASSETS.fruitChatSend.width}
                        height={MALING_CAPTION_ASSETS.fruitChatSend.height}
                        loading="lazy"
                      />
                    </div>
                  )}
                  <p className="mc-memory-note">{card.note}</p>
                  {card.isAudioCard && <AudioControls audio={audio} variant="memory" />}
                </article>
              ))}
            </div>

            <div className="mc-reflection-box">
              {MEMORIES_SCENE.reflectionParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mc-center-action">
              <button
                type="button"
                className="mc-primary-btn"
                onClick={advanceToLetter}
              >
                {MEMORIES_SCENE.nextButton}
              </button>
            </div>
          </section>
        )}

        {/* Scene D — The 11:11 Letter + Natural Postscript */}
        {hasReached(stage, 'letter') && (
          <section
            ref={letterRef}
            className="mc-section mc-letter-section"
            aria-labelledby="mc-letter-heading"
          >
            <article className="mc-letter-paper">
              <header className="mc-letter-top">
                <p className="mc-kicker">{LETTER_SCENE.kicker}</p>
                <h2 id="mc-letter-heading" className="mc-letter-title">
                  {LETTER_SCENE.heading}
                </h2>
                <div className="mc-letter-music">
                  <span className="mc-letter-music-note">
                    Optional cover ni {MALING_CAPTION_MUSIC.coverArtist}:{' '}
                    <em>{MALING_CAPTION_MUSIC.title}</em> ({MALING_CAPTION_MUSIC.originalArtist})
                  </span>
                  <AudioControls audio={audio} variant="letter" />
                </div>
              </header>

              <p className="mc-letter-salutation">{LETTER_SCENE.salutation}</p>

              <div className="mc-letter-body">
                {LETTER_SCENE.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <footer className="mc-letter-closing">
                {LETTER_SCENE.closingLines.map((line, index) => (
                  <p key={index} className="mc-closing-line">
                    {line}
                  </p>
                ))}
                <p className="mc-letter-signature">{LETTER_SCENE.signature}</p>
              </footer>
            </article>

            {/* Unexpected Postscript */}
            <aside className="mc-postscript" aria-label="Postscript">
              <div className="mc-postscript-rule" aria-hidden="true" />
              <p className="mc-postscript-text">{LETTER_SCENE.postscriptText}</p>
              <button
                type="button"
                className="mc-postscript-btn"
                onClick={openPostscript}
                aria-expanded={postscriptOpened}
              >
                {LETTER_SCENE.postscriptButton}
              </button>
            </aside>
          </section>
        )}

        {/* Scene E — Secret Finale: CHICOOO & CHOCOOO UPDATE */}
        {postscriptOpened && (
          <section
            ref={chocoSectionRef}
            className="mc-section mc-finale"
            aria-labelledby="mc-finale-heading"
          >
            <div className="mc-finale-card">
              <p className="mc-finale-kicker">{CHOCO_FINALE.kicker}</p>
              <h2 id="mc-finale-heading" className="mc-finale-title">
                {chocoRevealed ? 'REGISTERED NA SI CHOCOOOOO!' : 'MAY ISA PANG CAPTION UPDATE'}
              </h2>

              <Suspense
                fallback={
                  <div className="mc-choco-stage">
                    <div className="mc-choco-status" role="status">
                      <span>Inihahanda si CHOCOOO…</span>
                    </div>
                  </div>
                }
              >
                <ChocoStage revealed={chocoRevealed} reducedMotion={reducedMotion} />
              </Suspense>

              <div className="mc-choco-caption-box">
                <button
                  type="button"
                  className={`mc-choco-stamp-btn${chocoRevealed ? ' is-stamped' : ''}`}
                  onClick={revealChocoRegistration}
                  aria-pressed={chocoRevealed}
                >
                  <span className="mc-choco-old-label">
                    {CHOCO_FINALE.beforeCaption}
                  </span>
                  {chocoRevealed && (
                    <span className="mc-choco-new-stamp">{CHOCO_FINALE.afterStamp}</span>
                  )}
                </button>
                {!chocoRevealed && (
                  <p className="mc-choco-tap-hint">{CHOCO_FINALE.tapHint}</p>
                )}
              </div>

              {chocoRevealed && (
                <div ref={chocoRevealRef} className="mc-choco-reveal-content">
                  <div className="mc-reveal-headlines">
                    {CHOCO_FINALE.revealLines.map((line, index) => (
                      <p key={index} className={index === 2 ? 'is-emphasis' : undefined}>
                        {line}
                      </p>
                    ))}
                  </div>

                  <div className="mc-milestone-card" aria-label="CHOCOOO Registration Milestone">
                    <div className="mc-milestone-head">
                      <strong>{CHOCO_FINALE.milestoneCard.title}</strong>
                      <span>{CHOCO_FINALE.milestoneCard.subtitle}</span>
                    </div>
                    <dl className="mc-milestone-rows">
                      {CHOCO_FINALE.milestoneCard.rows.map((row) => (
                        <div key={row.label} className="mc-milestone-row">
                          <dt>{row.label}</dt>
                          <dd>{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mc-milestone-note">{CHOCO_FINALE.milestoneCard.note}</p>
                  </div>

                  <div className="mc-finale-letter">
                    {CHOCO_FINALE.finaleParagraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>

                  <p className="mc-final-caption">{CHOCO_FINALE.finalCaption}</p>

                  <div className="mc-finale-actions">
                    <button
                      type="button"
                      className="mc-replay-btn"
                      onClick={handleReplay}
                    >
                      {CHOCO_FINALE.replayLabel}
                    </button>
                    <Link
                      to={libraryHref('/maling-caption')}
                      className="mc-finale-library-link"
                    >
                      ← Balik sa Library
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

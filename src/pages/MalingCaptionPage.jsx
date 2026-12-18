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

const CHAPTER_STEPS = [
  { id: 'intro', num: '01', label: 'Simula' },
  { id: 'puzzle', num: '02', label: 'Captions' },
  { id: 'portrait', num: '03', label: 'Crush' },
  { id: 'memories', num: '04', label: 'Ngiti' },
  { id: 'letter', num: '05', label: '11:11' },
];

function hasReached(currentStage, targetStage) {
  return STAGE_ORDER.indexOf(currentStage) >= STAGE_ORDER.indexOf(targetStage);
}

function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = String(total % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function MiniAppleStamp() {
  return (
    <svg className="mc-fruit-ornament" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M18 9C12 9 8.5 13.5 9.2 20C9.8 26 13.8 29.5 18 28.3C22.2 29.5 26.2 26 26.8 20C27.5 13.5 24 9 18 9Z"
        fill="#C43B4C"
      />
      <path d="M18 9.2C18.4 6.4 19.8 4.4 22 3.5" stroke="#694436" strokeWidth="2" strokeLinecap="round" />
      <path d="M19 6.8C22 5.2 24.8 6.5 23.8 9.2C21.5 9.5 19.8 8.4 19 6.8Z" fill="#5D8753" />
    </svg>
  );
}

function MiniBananaStamp() {
  return (
    <svg className="mc-fruit-ornament" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M8 23C14.5 26.5 23.5 22.5 26.8 11.5C27.4 9.5 26.4 7.5 25 7.5C24 7.5 23.2 9.8 22 12.6C19.6 18.2 14 20.6 8.4 20C6.8 19.8 6.4 22.1 8 23Z"
        fill="#ECC03E"
        stroke="#B08114"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function WaxSealEmblem() {
  return (
    <svg className="mc-wax-seal" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#A93243" />
      <circle cx="32" cy="32" r="23" stroke="#F4B9A2" strokeOpacity="0.6" strokeWidth="1.3" strokeDasharray="3 2" />
      <text
        x="32"
        y="36"
        textAnchor="middle"
        fill="#FFF7EB"
        fontFamily="'Courier Prime', monospace"
        fontSize="13"
        fontWeight="700"
        letterSpacing="1"
      >
        11:11
      </text>
    </svg>
  );
}

function HeartFlourish() {
  return (
    <svg className="mc-heart-flourish" viewBox="0 0 24 22" fill="none" aria-hidden="true">
      <path
        d="M12 19.6C12 19.6 3.5 14 3.5 7.8C3.5 5 5.7 3 8.3 3C10 3 11.4 3.9 12 5.2C12.6 3.9 14 3 15.7 3C18.3 3 20.5 5 20.5 7.8C20.5 14 12 19.6 12 19.6Z"
        fill="#A93243"
      />
    </svg>
  );
}

function EqualizerBars({ active }) {
  return (
    <span className={`mc-eq-bars${active ? ' is-active' : ''}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function AudioControls({ audio, variant = 'card' }) {
  const timeText = formatClock(audio.currentTime);
  const durText = formatClock(audio.duration);
  const progressPct =
    audio.duration > 0 ? Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)) : 0;

  return (
    <div className={`mc-audio-bar mc-audio-bar--${variant}`}>
      <div className="mc-audio-row">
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
          <EqualizerBars active={audio.enabled} />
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

      {(audio.enabled || timeText) && (
        <div className="mc-audio-progress-wrap" aria-hidden="true">
          <div className="mc-audio-track">
            <div className="mc-audio-fill" style={{ width: `${progressPct}%` }} />
          </div>
          {timeText && (
            <span className="mc-audio-time">
              {timeText}
              {durText ? ` / ${durText}` : ''}
            </span>
          )}
        </div>
      )}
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
  const [wiggleId, setWiggleId] = useState(null);
  const [puzzleSkipped, setPuzzleSkipped] = useState(false);
  const [portraitChoice, setPortraitChoice] = useState(null);
  const [postscriptOpened, setPostscriptOpened] = useState(false);
  const [chocoRevealed, setChocoRevealed] = useState(false);

  const wiggleTimerRef = useRef(null);
  const puzzleRef = useRef(null);
  const portraitRef = useRef(null);
  const memoriesRef = useRef(null);
  const letterRef = useRef(null);
  const chocoSectionRef = useRef(null);
  const chocoRevealRef = useRef(null);
  const topRef = useRef(null);

  const appleSolved = fruitAnswers.apple === 'MANSANAS';
  const bananaSolved = fruitAnswers.banana === 'SAGING';
  const solvedCount = Number(appleSolved) + Number(bananaSolved);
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
      if (wiggleTimerRef.current) {
        window.clearTimeout(wiggleTimerRef.current);
      }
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
      setWiggleId(null);
    } else {
      setFruitNudges((prev) => ({ ...prev, [item.id]: item.nudge }));
      setWiggleId(item.id);
      if (wiggleTimerRef.current) window.clearTimeout(wiggleTimerRef.current);
      wiggleTimerRef.current = window.setTimeout(() => setWiggleId(null), 380);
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
    setWiggleId(null);
    setPuzzleSkipped(false);
    setPortraitChoice(null);
    setPostscriptOpened(false);
    setChocoRevealed(false);
    window.requestAnimationFrame(() => scrollToElement(topRef.current));
  }

  const activeStepIndex = STAGE_ORDER.indexOf(stage);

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
          <span>{audio.enabled ? 'Playing' : 'Song'}</span>
          <EqualizerBars active={audio.enabled} />
        </button>
      </header>

      {/* Subtle Editorial Progress Rail — zero spoiler before postscript */}
      <nav className="mc-progress-rail" aria-label="Daloy ng kwento">
        <ol className="mc-progress-list">
          {CHAPTER_STEPS.map((step, idx) => {
            const reached = idx <= activeStepIndex;
            const current = idx === activeStepIndex && !postscriptOpened;
            return (
              <li
                key={step.id}
                className={`mc-progress-item${reached ? ' is-reached' : ''}${current ? ' is-current' : ''}`}
              >
                <span className="mc-progress-dot">{step.num}</span>
                <span className="mc-progress-label">{step.label}</span>
              </li>
            );
          })}
          {postscriptOpened && (
            <li className="mc-progress-item is-reached is-current is-bonus">
              <span className="mc-progress-dot">★</span>
              <span className="mc-progress-label">P.S.</span>
            </li>
          )}
        </ol>
      </nav>

      <main className="mc-shell">
        {/* Scene A — Opener */}
        <section className="mc-section mc-hero mc-scene-enter" aria-labelledby="mc-hero-title">
          <span className="mc-corner-mark mc-corner-mark--tl" aria-hidden="true" />
          <span className="mc-corner-mark mc-corner-mark--tr" aria-hidden="true" />
          <span className="mc-corner-mark mc-corner-mark--bl" aria-hidden="true" />
          <span className="mc-corner-mark mc-corner-mark--br" aria-hidden="true" />

          <div className="mc-hero-ornaments" aria-hidden="true">
            <MiniAppleStamp />
            <span className="mc-case-stamp">CASE № 12·18 · 6:13 PM</span>
            <MiniBananaStamp />
          </div>

          <p className="mc-kicker">{INTRO_COPY.kicker}</p>
          <h1 id="mc-hero-title" className="mc-hero-title">
            MALING CAPTION, <em>TAMANG TAO.</em>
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
            className="mc-section mc-puzzle mc-scene-enter"
            aria-labelledby="mc-puzzle-heading"
          >
            <div className="mc-section-head">
              <p className="mc-kicker">SCENE 01 · VERY SERIOUS INVESTIGATION</p>
              <h2 id="mc-puzzle-heading" className="mc-section-title">
                AYUSIN NATIN ANG CAPTION NI CHICOOO
              </h2>
              <div className={`mc-solve-pill${puzzleComplete ? ' is-done' : ''}`} role="status">
                <span>
                  {solvedCount} / 2 NAAYOS {puzzleComplete ? '✓' : ''}
                </span>
              </div>
            </div>

            <div className="mc-puzzle-grid">
              {PUZZLE_ITEMS.map((item, idx) => {
                const asset = MALING_CAPTION_ASSETS[item.assetKey];
                const solved = fruitAnswers[item.id] === item.correctChoice;
                const nudge = fruitNudges[item.id];
                const nudged = wiggleId === item.id;
                const activeSticker = solved ? item.correctChoice : item.wrongCaption;

                return (
                  <article
                    key={item.id}
                    className={`mc-polaroid mc-polaroid--${idx === 0 ? 'left' : 'right'}${solved ? ' is-solved' : ''}${nudged ? ' is-nudged' : ''}`}
                    aria-label={`${item.number}: ${solved ? item.correctChoice : item.wrongCaption}`}
                  >
                    <div className="mc-tape" aria-hidden="true" />
                    <div className="mc-polaroid-head">
                      <span>{item.number}</span>
                      <span className="mc-polaroid-badge">
                        {solved ? '✓ FIXED' : item.sentTime}
                      </span>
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
                      <div
                        className="mc-choice-group"
                        role="group"
                        aria-label={`Piliin ang tamang label para sa ${item.number}`}
                      >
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
              <div className="mc-resolution-card mc-scene-enter" role="region" aria-label="Sagot ni Chica">
                <div className="mc-tape mc-tape--cherry" aria-hidden="true" />
                <p className="mc-resolution-eyebrow">EVIDENCE FROM 6:14 PM</p>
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
            className="mc-section mc-portrait-scene mc-scene-enter"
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
              <div className="mc-gallery-mat">
                <div className="mc-photo-frame mc-photo-frame--portrait">
                  <img
                    src={MALING_CAPTION_ASSETS.chicaPortrait.src}
                    alt={MALING_CAPTION_ASSETS.chicaPortrait.alt}
                    width={MALING_CAPTION_ASSETS.chicaPortrait.width}
                    height={MALING_CAPTION_ASSETS.chicaPortrait.height}
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="mc-portrait-caption-wrap" aria-live="polite">
                <span className="mc-handwritten-label">
                  {portraitChosen
                    ? PORTRAIT_SCENE.flippedCaption
                    : PORTRAIT_SCENE.initialCaption}
                  {portraitChosen && <HeartFlourish />}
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
                <div className="mc-portrait-confirmation mc-scene-enter">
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
            className="mc-section mc-memories mc-scene-enter"
            aria-labelledby="mc-memories-heading"
          >
            <div className="mc-section-head">
              <p className="mc-kicker">{MEMORIES_SCENE.kicker}</p>
              <h2 id="mc-memories-heading" className="mc-section-title">
                {MEMORIES_SCENE.heading}
              </h2>
            </div>

            <div className="mc-memories-list">
              {MEMORIES_SCENE.cards.map((card, idx) => (
                <article
                  key={card.id}
                  className={`mc-memory-card mc-memory-card--${card.id}`}
                >
                  <div className="mc-memory-top">
                    <span className="mc-memory-stamp">{card.stamp}</span>
                    <span className="mc-memory-index">0{idx + 1}</span>
                  </div>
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
            className="mc-section mc-letter-section mc-scene-enter"
            aria-labelledby="mc-letter-heading"
          >
            <article className="mc-letter-paper">
              <header className="mc-letter-top">
                <WaxSealEmblem />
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
              <div className="mc-postscript-slip">
                <span className="mc-postscript-badge">P.S. NOTE</span>
                <p className="mc-postscript-text">{LETTER_SCENE.postscriptText}</p>
                <button
                  type="button"
                  className="mc-postscript-btn"
                  onClick={openPostscript}
                  aria-expanded={postscriptOpened}
                >
                  {LETTER_SCENE.postscriptButton}
                </button>
              </div>
            </aside>
          </section>
        )}

        {/* Scene E — Secret Finale: CHICOOO & CHOCOOO UPDATE */}
        {postscriptOpened && (
          <section
            ref={chocoSectionRef}
            className="mc-section mc-finale mc-scene-enter"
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
                  {!chocoRevealed && <span className="mc-wait-dot" aria-hidden="true" />}
                  <span className="mc-choco-old-label">
                    {CHOCO_FINALE.beforeCaption}
                  </span>
                  {chocoRevealed && (
                    <span className="mc-choco-new-stamp">{CHOCO_FINALE.afterStamp}</span>
                  )}
                </button>
                {chocoRevealed && (
                  <div className="mc-sparkle-ring" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                )}
                {!chocoRevealed && (
                  <p className="mc-choco-tap-hint">{CHOCO_FINALE.tapHint}</p>
                )}
              </div>

              {chocoRevealed && (
                <div ref={chocoRevealRef} className="mc-choco-reveal-content mc-scene-enter">
                  <div className="mc-reveal-headlines">
                    {CHOCO_FINALE.revealLines.map((line, index) => (
                      <p key={index} className={index === 2 ? 'is-emphasis' : undefined}>
                        {line}
                      </p>
                    ))}
                  </div>

                  <div className="mc-milestone-card" aria-label="CHOCOOO Registration Milestone">
                    <div className="mc-milestone-head">
                      <div className="mc-milestone-title-row">
                        <strong>{CHOCO_FINALE.milestoneCard.title}</strong>
                        <span className="mc-active-pill">
                          <i aria-hidden="true" />
                          ACTIVE
                        </span>
                      </div>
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

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { libraryHref } from './libraryData.js';
import {
  FUTURE_LETTERS,
  ORIGIN_CONTENT,
  PRAYER_DEDICATION,
  PRESENT_REFLECTION,
  PROLOGUE_MEMORY,
  SA_WAKAS_META,
} from './saWakasData.js';
import {
  LetterIllustration,
  OliveSprigDivider,
  PrologueIllustration,
} from './SaWakasIllustrations.jsx';
import { useSaWakasSound } from './useSaWakasSound.js';
import './SaWakasPage.css';

const VALID_STAGES = new Set(['envelope', 'origin', 'prologue', 'letter', 'present', 'dedication']);

function readSavedProgress() {
  if (typeof window === 'undefined') return { stage: 'envelope', letterIndex: 0 };
  try {
    const raw = window.localStorage.getItem(SA_WAKAS_META.storageKey);
    if (!raw) return { stage: 'envelope', letterIndex: 0 };
    const parsed = JSON.parse(raw);
    const stage = VALID_STAGES.has(parsed?.stage) ? parsed.stage : 'envelope';
    const rawIdx = Number(parsed?.letterIndex);
    const letterIndex =
      Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < FUTURE_LETTERS.length ? rawIdx : 0;
    return { stage, letterIndex };
  } catch {
    return { stage: 'envelope', letterIndex: 0 };
  }
}

function writeSavedProgress(stage, letterIndex) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage, letterIndex }),
    );
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function drawDedicationCardPng() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm archival paper background
  ctx.fillStyle = '#F4EFE5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine editorial borders
  ctx.strokeStyle = '#AD895A';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);
  ctx.strokeStyle = 'rgba(173, 137, 90, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, canvas.width - 144, canvas.height - 144);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#68735C';
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.fillText('11:11 PM SPECIAL · SA WAKAS', 540, 168);

  ctx.fillStyle = '#25241F';
  ctx.font = 'italic 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Bago ang lahat ng SA WAKAS,', 540, 290);
  ctx.fillText('may SA NGAYON.', 540, 360);

  // Subtle brass rule
  ctx.strokeStyle = '#AD895A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(460, 420);
  ctx.lineTo(620, 420);
  ctx.stroke();

  // Wrapped prayer text
  ctx.fillStyle = '#3B3932';
  ctx.font = '400 28px "Cormorant Garamond", Georgia, serif';
  const words = PRAYER_DEDICATION.prayer.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 800 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  let y = 500;
  for (const l of lines) {
    ctx.fillText(l, 540, y);
    y += 46;
  }

  ctx.fillStyle = '#68735C';
  ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`— ${PRAYER_DEDICATION.scriptureRef}`, 540, y + 26);

  // Dedication block
  const dedY = Math.max(y + 128, 970);
  ctx.fillStyle = '#25241F';
  ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(PRAYER_DEDICATION.salutation, 540, dedY);

  ctx.fillStyle = '#4A473E';
  ctx.font = '400 26px "DM Sans", sans-serif';
  ctx.fillText('From the Chico who once saw only yero,', 540, dedY + 52);
  ctx.fillText('and now looks forward to sharing the ordinary days of life with you.', 540, dedY + 90);

  ctx.fillStyle = '#AD895A';
  ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(PRAYER_DEDICATION.signOff, 540, dedY + 168);

  ctx.fillStyle = '#68735C';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillText(PRAYER_DEDICATION.timestamp.toUpperCase(), 540, 1235);

  return canvas.toDataURL('image/png');
}

export default function SaWakasPage() {
  const initial = readSavedProgress();
  const [stage, setStage] = useState(initial.stage);
  const [letterIndex, setLetterIndex] = useState(initial.letterIndex);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [revealedDetails, setRevealedDetails] = useState({});
  const [saveNotice, setSaveNotice] = useState('');

  const headingRef = useRef(null);
  const hasMountedRef = useRef(false);
  const { muted, toggleMute, playPaperUnfold } = useSaWakasSound();

  useEffect(() => {
    document.title = SA_WAKAS_META.documentTitle;
    return () => {
      document.title = 'Library ni Chico para kay Chica';
    };
  }, []);

  useEffect(() => {
    writeSavedProgress(stage, letterIndex);
  }, [stage, letterIndex]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (headingRef.current && typeof headingRef.current.focus === 'function') {
      headingRef.current.focus({ preventScroll: false });
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [stage, letterIndex]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const navigateTo = useCallback(
    (nextStage, nextIndex = letterIndex) => {
      playPaperUnfold();
      setStage(nextStage);
      setLetterIndex(nextIndex);
      setDrawerOpen(false);
      setSaveNotice('');
    },
    [letterIndex, playPaperUnfold],
  );

  const handleNext = useCallback(() => {
    if (stage === 'envelope') {
      navigateTo('origin', 0);
    } else if (stage === 'origin') {
      navigateTo('prologue', 0);
    } else if (stage === 'prologue') {
      navigateTo('letter', 0);
    } else if (stage === 'letter') {
      if (letterIndex < FUTURE_LETTERS.length - 1) {
        navigateTo('letter', letterIndex + 1);
      } else {
        navigateTo('present', FUTURE_LETTERS.length - 1);
      }
    } else if (stage === 'present') {
      navigateTo('dedication', FUTURE_LETTERS.length - 1);
    }
  }, [stage, letterIndex, navigateTo]);

  const handleBack = useCallback(() => {
    if (stage === 'origin') {
      navigateTo('envelope', 0);
    } else if (stage === 'prologue') {
      navigateTo('origin', 0);
    } else if (stage === 'letter') {
      if (letterIndex > 0) {
        navigateTo('letter', letterIndex - 1);
      } else {
        navigateTo('prologue', 0);
      }
    } else if (stage === 'present') {
      navigateTo('letter', FUTURE_LETTERS.length - 1);
    } else if (stage === 'dedication') {
      navigateTo('present', FUTURE_LETTERS.length - 1);
    }
  }, [stage, letterIndex, navigateTo]);

  const handleRestart = useCallback(() => {
    setRevealedDetails({});
    navigateTo('envelope', 0);
  }, [navigateTo]);

  const toggleDetail = useCallback((letterId) => {
    setRevealedDetails((prev) => ({ ...prev, [letterId]: !prev[letterId] }));
  }, []);

  const handleSaveDedication = useCallback(() => {
    try {
      const dataUrl = drawDedicationCardPng();
      if (!dataUrl) {
        setSaveNotice('Hindi ma-generate ang larawan sa browser na ito.');
        return;
      }
      const link = document.createElement('a');
      link.download = 'sa-wakas-dedication.png';
      link.href = dataUrl;
      link.click();
      setSaveNotice('Nai-save na sa device mo.');
    } catch {
      setSaveNotice('Hindi ma-save ngayon, pero laging nandito ang liham.');
    }
  }, []);

  const activeLetter = FUTURE_LETTERS[letterIndex] || FUTURE_LETTERS[0];
  const isEvening = stage === 'letter' && activeLetter.atmosphere === 'evening';
  const isStillness = stage === 'present' || stage === 'dedication';

  const screenKey = stage === 'letter' ? `letter-${activeLetter.id}` : stage;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`sw-root ${isEvening ? 'is-evening' : ''} ${isStillness ? 'is-stillness' : ''}`}
      >
        <div className="sw-paper-grain" aria-hidden="true" />

        <header className="sw-topbar">
          <Link to={libraryHref('/sa-wakas')} className="sw-topbar-link">
            <span aria-hidden="true">←</span>
            <span>Library</span>
          </Link>

          <div className="sw-topbar-center" aria-live="polite">
            {stage === 'letter' ? (
              <span className="sw-progress-pill">
                Liham {letterIndex + 1} / {FUTURE_LETTERS.length}
              </span>
            ) : (
              <span className="sw-topbar-stamp">10 DEC 2026 · 11:11 PM</span>
            )}
          </div>

          <div className="sw-topbar-actions">
            {stage !== 'envelope' && (
              <button
                type="button"
                className="sw-icon-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buksan ang talaan ng mga liham"
                aria-haspopup="dialog"
                aria-expanded={drawerOpen}
              >
                <span>Mga Liham</span>
              </button>
            )}
            <button
              type="button"
              className="sw-icon-btn"
              onClick={toggleMute}
              aria-pressed={!muted}
              aria-label={muted ? 'I-on ang marahang tunog' : 'I-mute ang tunog'}
            >
              <span aria-hidden="true">{muted ? '🔇' : '♪'}</span>
              <span className="sw-sound-label">{muted ? 'Tahimik' : 'Tunog'}</span>
            </button>
          </div>
        </header>

        <main className="sw-main">
          <AnimatePresence mode="wait">
            <motion.section
              key={screenKey}
              className="sw-stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {stage === 'envelope' && (
                <div className="sw-envelope-scene">
                  <div className="sw-envelope-card">
                    <div className="sw-envelope-flap" aria-hidden="true" />
                    <div className="sw-postmark" aria-hidden="true">
                      <span>11:11</span>
                      <small>DEC 10</small>
                    </div>

                    <div className="sw-envelope-body">
                      <p className="sw-eyebrow">{SA_WAKAS_META.dateFull}</p>
                      <h1 ref={headingRef} tabIndex={-1} className="sw-envelope-title">
                        {SA_WAKAS_META.addressee}
                      </h1>
                      <p className="sw-envelope-subtitle">{SA_WAKAS_META.subtitle}</p>

                      <div className="sw-wax-seal" aria-hidden="true">
                        <span>SW</span>
                      </div>

                      <button
                        type="button"
                        className="sw-primary-btn"
                        onClick={handleNext}
                      >
                        Buksan natin, asawa ko
                      </button>
                    </div>
                  </div>
                  <p className="sw-quiet-note">
                    Walang countdown, walang kailangan sagutin — basahin mo lang sa sarili mong oras.
                  </p>
                </div>
              )}

              {stage === 'origin' && (
                <article className="sw-letter-sheet">
                  <p className="sw-eyebrow">{ORIGIN_CONTENT.eyebrow}</p>
                  <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                    Kung bakit naisulat ang mga liham na ito
                  </h1>

                  <blockquote className="sw-origin-quote">
                    <p>“{ORIGIN_CONTENT.quote}”</p>
                    <footer>— {ORIGIN_CONTENT.attribution}</footer>
                  </blockquote>

                  <OliveSprigDivider />

                  <div className="sw-prose">
                    {ORIGIN_CONTENT.narration.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <nav className="sw-nav-row" aria-label="Paglipat ng pahina">
                    <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                      ← Sobre
                    </button>
                    <button type="button" className="sw-primary-btn" onClick={handleNext}>
                      {ORIGIN_CONTENT.cta} →
                    </button>
                  </nav>
                </article>
              )}

              {stage === 'prologue' && (
                <article className="sw-letter-sheet">
                  <div className="sw-badge-row">
                    <span className="sw-mode-badge is-memory">{PROLOGUE_MEMORY.label}</span>
                  </div>
                  <p className="sw-eyebrow">{PROLOGUE_MEMORY.eyebrow}</p>
                  <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                    {PROLOGUE_MEMORY.title}
                  </h1>
                  <p className="sw-source-note">{PROLOGUE_MEMORY.sourceNote}</p>

                  <PrologueIllustration />

                  <div className="sw-prose">
                    {PROLOGUE_MEMORY.body.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <nav className="sw-nav-row" aria-label="Paglipat ng pahina">
                    <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                      ← Pinagmulan
                    </button>
                    <button type="button" className="sw-primary-btn" onClick={handleNext}>
                      {PROLOGUE_MEMORY.cta} →
                    </button>
                  </nav>
                </article>
              )}

              {stage === 'letter' && (
                <article className="sw-letter-sheet sw-future-sheet">
                  <div className="sw-letter-meta-top">
                    <span className="sw-letter-num">LIHAM {activeLetter.number}</span>
                    <span className="sw-mode-badge is-imagined">Balang araw · Hinaharap</span>
                  </div>

                  <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                    {activeLetter.title}
                  </h1>
                  <p className="sw-source-note">{activeLetter.sourceNote}</p>

                  <LetterIllustration
                    visualKey={activeLetter.visualKey}
                    detailRevealed={Boolean(revealedDetails[activeLetter.id])}
                    onToggleDetail={
                      activeLetter.optionalDetail ? () => toggleDetail(activeLetter.id) : undefined
                    }
                    detailPrompt={activeLetter.optionalDetail?.prompt}
                  />

                  <div className="sw-prose">
                    {activeLetter.body.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  {activeLetter.sourceQuote && (
                    <aside className="sw-source-inset" aria-label="Hango sa usapan natin">
                      <p className="sw-source-inset-quote">“{activeLetter.sourceQuote}”</p>
                      {activeLetter.sourceAttribution && (
                        <p className="sw-source-inset-attr">— {activeLetter.sourceAttribution}</p>
                      )}
                    </aside>
                  )}

                  <nav className="sw-nav-row" aria-label="Paglipat ng mga liham">
                    <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                      ← {letterIndex === 0 ? 'Prologue' : `Liham ${String(letterIndex).padStart(2, '0')}`}
                    </button>
                    <button type="button" className="sw-primary-btn" onClick={handleNext}>
                      {letterIndex < FUTURE_LETTERS.length - 1
                        ? `Susunod na liham →`
                        : `Ang huling liham →`}
                    </button>
                  </nav>
                </article>
              )}

              {stage === 'present' && (
                <article className="sw-letter-sheet sw-present-sheet">
                  <p className="sw-eyebrow">{PRESENT_REFLECTION.eyebrow}</p>
                  <h1 ref={headingRef} tabIndex={-1} className="sw-present-headline">
                    {PRESENT_REFLECTION.headline}
                  </h1>

                  <OliveSprigDivider />

                  <div className="sw-prose">
                    {PRESENT_REFLECTION.paragraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <p className="sw-hand-sign">With love, your Chico.</p>

                  <nav className="sw-nav-row" aria-label="Paglipat ng pahina">
                    <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                      ← Liham 08
                    </button>
                    <button type="button" className="sw-primary-btn" onClick={handleNext}>
                      {PRESENT_REFLECTION.cta} →
                    </button>
                  </nav>
                </article>
              )}

              {stage === 'dedication' && (
                <article className="sw-letter-sheet sw-dedication-sheet">
                  <p className="sw-eyebrow">{PRAYER_DEDICATION.eyebrow}</p>
                  <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                    Isang tahimik na panalangin
                  </h1>

                  <div className="sw-prayer-box">
                    <p>{PRAYER_DEDICATION.prayer}</p>
                    <p className="sw-scripture-ref">{PRAYER_DEDICATION.scriptureRef}</p>
                  </div>

                  <OliveSprigDivider />

                  <div className="sw-dedication-block">
                    <p className="sw-dedication-salutation">{PRAYER_DEDICATION.salutation}</p>
                    <p className="sw-dedication-line">{PRAYER_DEDICATION.dedicationLine}</p>
                    <p className="sw-hand-sign">{PRAYER_DEDICATION.signOff}</p>
                    <p className="sw-dedication-time">{PRAYER_DEDICATION.timestamp}</p>
                  </div>

                  <div className="sw-closing-actions">
                    <button type="button" className="sw-primary-btn" onClick={handleRestart}>
                      Basahin ulit
                    </button>
                    <button
                      type="button"
                      className="sw-secondary-btn"
                      onClick={() => setDrawerOpen(true)}
                    >
                      Balik sa mga liham
                    </button>
                    <button
                      type="button"
                      className="sw-ghost-btn"
                      onClick={handleSaveDedication}
                    >
                      I-save ang dedication card
                    </button>
                  </div>
                  {saveNotice && (
                    <p className="sw-save-notice" role="status">
                      {saveNotice}
                    </p>
                  )}
                </article>
              )}
            </motion.section>
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {drawerOpen && (
            <motion.div
              className="sw-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            >
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="Talaan ng mga Liham"
                className="sw-drawer"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sw-drawer-head">
                  <div>
                    <p className="sw-eyebrow">SA WAKAS</p>
                    <h2 className="sw-drawer-title">Talaan ng mga Liham</h2>
                  </div>
                  <button
                    type="button"
                    className="sw-icon-btn"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Isara ang talaan"
                  >
                    Isara ✕
                  </button>
                </div>

                <ul className="sw-drawer-list">
                  <li>
                    <button
                      type="button"
                      className={`sw-drawer-item ${stage === 'origin' ? 'is-current' : ''}`}
                      onClick={() => navigateTo('origin', 0)}
                    >
                      <span className="sw-drawer-num">00</span>
                      <span>The Origin · 12:07 PM</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className={`sw-drawer-item ${stage === 'prologue' ? 'is-current' : ''}`}
                      onClick={() => navigateTo('prologue', 0)}
                    >
                      <span className="sw-drawer-num">ICCT</span>
                      <span>Prologue · Yero lang ang nakita ko</span>
                    </button>
                  </li>
                  {FUTURE_LETTERS.map((item, idx) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`sw-drawer-item ${
                          stage === 'letter' && letterIndex === idx ? 'is-current' : ''
                        }`}
                        onClick={() => navigateTo('letter', idx)}
                      >
                        <span className="sw-drawer-num">{item.number}</span>
                        <span>{item.shortTitle}</span>
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      className={`sw-drawer-item ${stage === 'present' ? 'is-current' : ''}`}
                      onClick={() => navigateTo('present', FUTURE_LETTERS.length - 1)}
                    >
                      <span className="sw-drawer-num">★</span>
                      <span>SA NGAYON · The Final Letter</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className={`sw-drawer-item ${stage === 'dedication' ? 'is-current' : ''}`}
                      onClick={() => navigateTo('dedication', FUTURE_LETTERS.length - 1)}
                    >
                      <span className="sw-drawer-num">✝</span>
                      <span>Panalangin at Dedikasyon</span>
                    </button>
                  </li>
                </ul>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

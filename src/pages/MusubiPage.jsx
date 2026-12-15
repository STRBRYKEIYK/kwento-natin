import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { BackLink } from '../library/BackLink.jsx';
import { libraryHref } from './libraryData.js';
import {
  CELEBRATION_DATA,
  CHAPTER_NAV,
  CHAPTER_ONE,
  CHAPTER_THREE,
  CHAPTER_TWO,
  COOKING_DIARY,
  MUSUBI_META,
  ORIGINAL_RECIPE,
  PRACTICAL_NOTES,
  SOMEDAY_DATA,
} from '../musubi/content/musubiData.js';
import { useMusubiSound } from '../musubi/useMusubiSound.js';
import {
  FutureKitchenIllustration,
  HeroMusubiEmblem,
  TwoPiecesPlateIllustration,
} from '../musubi/components/MusubiIllustrations.jsx';
import { MusubiBuilder } from '../musubi/components/MusubiBuilder.jsx';
import { CelebrationCertificate } from '../musubi/components/CelebrationCertificate.jsx';
import './MusubiPage.css';

const CONFETTI_PIECES = [
  { id: 'c1', left: '8%', color: '#293B2B', delay: '0s' },
  { id: 'c2', left: '16%', color: '#EFC66C', delay: '0.15s' },
  { id: 'c3', left: '25%', color: '#AD603B', delay: '0.3s' },
  { id: 'c4', left: '34%', color: '#BC6455', delay: '0.08s' },
  { id: 'c5', left: '44%', color: '#EFC66C', delay: '0.24s' },
  { id: 'c6', left: '55%', color: '#293B2B', delay: '0.12s' },
  { id: 'c7', left: '66%', color: '#AD603B', delay: '0.28s' },
  { id: 'c8', left: '76%', color: '#BC6455', delay: '0.06s' },
  { id: 'c9', left: '86%', color: '#EFC66C', delay: '0.2s' },
  { id: 'c10', left: '93%', color: '#293B2B', delay: '0.35s' },
];

const HERO_SHORTCUTS = [
  { href: '#chapter-4', label: 'Her Recipe', hint: 'Dec 15 · 12:14 AM' },
  { href: '#chapter-5', label: 'Cooking Diary', hint: '10 real moments' },
  { href: '#chapter-6', label: 'Build Musubi', hint: '6-step stack' },
  { href: '#chapter-8', label: 'Final Letter', hint: 'Someday' },
];

const DIARY_SHORTCUTS = [
  { id: 'prep-rice', label: 'Prep' },
  { id: 'broken-spam', label: 'Broken Spam' },
  { id: 'golden-spam', label: 'Golden Spam' },
  { id: 'egg-steamer', label: 'Steamer' },
  { id: 'egg-bubbles', label: 'Air Bubbles' },
  { id: 'egg-breakthrough', label: 'Smooth Egg' },
  { id: 'pink-mold', label: 'Pink Mold' },
  { id: 'late-dinner', label: 'Plating' },
  { id: 'success-reveal', label: 'Success!' },
];

export default function MusubiPage() {
  const [twoPiecesRevealed, setTwoPiecesRevealed] = useState(false);
  const [kissCount, setKissCount] = useState(0);
  const [recipeUnlocked, setRecipeUnlocked] = useState(false);
  const [recipeExpanded, setRecipeExpanded] = useState(true);
  const [recipeTab, setRecipeTab] = useState('typeset'); // 'typeset' | 'facsimile' | 'practical'
  const [copyStatus, setCopyStatus] = useState('');
  const [confettiBurstKey, setConfettiBurstKey] = useState(1);
  const [lightbox, setLightbox] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState(CHAPTER_NAV[0].id);
  const [scrollProgress, setScrollProgress] = useState(0);

  const sound = useMusubiSound(MUSUBI_META.musicUrl);

  const activeChapterIndex = useMemo(
    () => Math.max(0, CHAPTER_NAV.findIndex((c) => c.id === activeChapterId)),
    [activeChapterId],
  );
  const activeChapter = CHAPTER_NAV[activeChapterIndex] || CHAPTER_NAV[0];

  useEffect(() => {
    const prevTitle = document.title;
    document.title = MUSUBI_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) themeMeta.setAttribute('content', MUSUBI_META.themeColor);

    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme) themeMeta.setAttribute('content', prevTheme);
    };
  }, []);

  // Reading progress bar + active chapter tracking
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const updateProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setScrollProgress(pct);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });

    let observer = null;
    if (typeof window.IntersectionObserver === 'function') {
      observer = new window.IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting && e.intersectionRatio > 0)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible[0]?.target?.id) {
            setActiveChapterId(visible[0].target.id);
          }
        },
        { rootMargin: '-22% 0px -58% 0px', threshold: [0.05, 0.25, 0.5] },
      );
      CHAPTER_NAV.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    return () => {
      window.removeEventListener('scroll', updateProgress);
      if (observer) observer.disconnect();
    };
  }, []);

  // Escape key & scroll lock for modals (Lightbox + Chapter Drawer)
  useEffect(() => {
    if (!lightbox && !drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else if (drawerOpen) setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, lightbox]);

  const jumpToElement = useCallback((id) => {
    setDrawerOpen(false);
    setActiveChapterId(id);
    if (typeof document === 'undefined') return;
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handlePrevChapter = useCallback(() => {
    if (activeChapterIndex <= 0) {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    jumpToElement(CHAPTER_NAV[activeChapterIndex - 1].id);
  }, [activeChapterIndex, jumpToElement]);

  const handleNextChapter = useCallback(() => {
    const nextIdx = Math.min(CHAPTER_NAV.length - 1, activeChapterIndex + 1);
    jumpToElement(CHAPTER_NAV[nextIdx].id);
  }, [activeChapterIndex, jumpToElement]);

  const handleSendKiss = useCallback(() => {
    setKissCount((c) => c + 1);
    setRecipeUnlocked(true);
    setRecipeExpanded(true);
    sound.playKiss();
  }, [sound]);

  const handleSkipKiss = useCallback(() => {
    setRecipeUnlocked(true);
    setRecipeExpanded(true);
  }, []);

  const handleCopyRecipe = useCallback(async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(ORIGINAL_RECIPE.facsimileText);
        setCopyStatus('Copied recipe!');
      } else {
        setCopyStatus('Use Original Message Facsimile tab to select & copy.');
      }
    } catch {
      setCopyStatus('Could not copy automatically; open Facsimile tab.');
    }
  }, []);

  const handleCelebrate = useCallback(() => {
    setConfettiBurstKey((k) => k + 1);
    sound.playCelebrate();
  }, [sound]);

  const scrollToTop = () => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="ms-page">
        <div className="ms-paper-grain" aria-hidden="true" />
        <audio ref={sound.audioRef} src={MUSUBI_META.musicUrl} loop preload="none" />

        {/* Sticky Header & Controls */}
        <header className="ms-topbar">
          <div className="ms-topbar-inner">
            <div className="ms-topbar-left">
              <BackLink to={libraryHref('/musubi')} label="Regalos" />
              <button
                type="button"
                className="ms-pill-btn ms-chapters-trigger"
                onClick={() => setDrawerOpen(true)}
                aria-expanded={drawerOpen}
                aria-controls="ms-chapter-drawer"
              >
                Ch. {activeChapter.num}/08 ▾
              </button>
            </div>

            <nav className="ms-chapter-nav" aria-label="Story chapters">
              {CHAPTER_NAV.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveChapterId(item.id)}
                  className={`ms-nav-pill ${activeChapterId === item.id ? 'is-current' : ''}`}
                >
                  <span className="ms-nav-num">{item.num}</span>
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>

            <div className="ms-audio-controls">
              <button
                type="button"
                className={`ms-pill-btn ${sound.musicPlaying ? 'is-active' : ''}`}
                onClick={sound.toggleMusic}
                aria-pressed={sound.musicPlaying}
              >
                {sound.musicPlaying ? 'Pause Palagi' : 'Play Palagi'}
              </button>
              <button
                type="button"
                className={`ms-pill-btn ${!sound.fxMuted ? 'is-active' : ''}`}
                onClick={sound.toggleFxMuted}
                aria-pressed={!sound.fxMuted}
                aria-label={sound.fxMuted ? 'Sound effects off' : 'Sound effects on'}
              >
                {sound.fxMuted ? 'FX Off' : 'FX On'}
              </button>
            </div>
          </div>

          <div className="ms-read-progress" aria-hidden="true">
            <span className="ms-read-progress-fill" style={{ width: `${scrollProgress}%` }} />
          </div>

          {sound.musicError && (
            <p className="ms-audio-error" role="status">
              {sound.musicError}
            </p>
          )}
        </header>

        <main className="ms-main">
          {/* HERO */}
          <section className="ms-hero" aria-labelledby="ms-hero-title">
            <motion.div
              className="ms-hero-card"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <p className="ms-date-stamp">{MUSUBI_META.dateStamp}</p>
              <HeroMusubiEmblem className="ms-hero-emblem" />
              <p className="ms-hero-kicker">{MUSUBI_META.title}</p>
              <h1 id="ms-hero-title" className="ms-hero-title">
                {MUSUBI_META.openingHeadline}
              </h1>
              <p className="ms-hero-subtitle">{MUSUBI_META.subtitle}</p>
              <div className="ms-arc-strip" aria-label="Emotional journey">
                <span>She made it</span>
                <span aria-hidden="true">→</span>
                <span>I shared it</span>
                <span aria-hidden="true">→</span>
                <span>She taught me</span>
                <span aria-hidden="true">→</span>
                <span>I recreated it</span>
                <span aria-hidden="true">→</span>
                <span>Someday together</span>
              </div>
              <div className="ms-hero-actions">
                <a href="#chapter-1" className="ms-btn ms-btn-primary">
                  Read Our Story
                </a>
                <a href="#chapter-6" className="ms-btn ms-btn-outline">
                  Build Our Musubi
                </a>
              </div>

              <div className="ms-quick-shortcuts" aria-label="Quick section shortcuts">
                {HERO_SHORTCUTS.map((sc) => (
                  <a key={sc.href} href={sc.href} className="ms-shortcut-card">
                    <span className="ms-shortcut-label">{sc.label}</span>
                    <span className="ms-shortcut-hint">{sc.hint}</span>
                  </a>
                ))}
              </div>
            </motion.div>
          </section>

          {/* CHAPTER 1 — IT BEGAN WITH HER */}
          <section id="chapter-1" className="ms-section" aria-labelledby="ch1-title">
            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter {CHAPTER_ONE.num}</span>
              <p className="ms-eyebrow">{CHAPTER_ONE.eyebrow}</p>
              <h2 id="ch1-title" className="ms-section-title">
                {CHAPTER_ONE.headline}
              </h2>
              <p className="ms-section-lead">{CHAPTER_ONE.lead}</p>
            </div>

            <div className="ms-two-col">
              <article className="ms-card">
                <p className="ms-card-date">{CHAPTER_ONE.anticipation.dateLabel}</p>
                <p className="ms-card-copy">{CHAPTER_ONE.anticipation.summary}</p>
                <div className="ms-quote-stack">
                  {CHAPTER_ONE.anticipation.quotes.map((q) => (
                    <div
                      key={`${q.sourceLines}-${q.time}`}
                      className={`ms-chat-bubble ${q.speaker === 'Chica' ? 'is-chica' : 'is-chico'}`}
                    >
                      <span className="ms-bubble-meta">
                        {q.speaker} · {q.time}
                      </span>
                      <p className="ms-bubble-text">{q.text}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="ms-card">
                <p className="ms-card-date">{CHAPTER_ONE.reunion.dateLabel}</p>
                <p className="ms-card-copy">{CHAPTER_ONE.reunion.summary}</p>
                <div className="ms-quote-stack">
                  {CHAPTER_ONE.reunion.quotes.map((q) => (
                    <div
                      key={`${q.sourceLines}-${q.time}`}
                      className={`ms-chat-bubble ${q.speaker === 'Chica' ? 'is-chica' : 'is-chico'}`}
                    >
                      <span className="ms-bubble-meta">
                        {q.speaker} · {q.time}
                      </span>
                      <p className="ms-bubble-text">{q.text}</p>
                    </div>
                  ))}
                </div>
                <blockquote className="ms-letter-snippet">
                  <span className="ms-snippet-time">{CHAPTER_ONE.reunion.letterExcerpt.time}</span>
                  <p>{CHAPTER_ONE.reunion.letterExcerpt.text}</p>
                </blockquote>
              </article>
            </div>

            <div className="ms-photo-trio">
              {CHAPTER_ONE.reunion.photos.map((photo) => (
                <figure key={photo.src} className="ms-polaroid">
                  <button
                    type="button"
                    className="ms-photo-trigger"
                    onClick={() => setLightbox(photo)}
                    aria-label={`View larger photo: ${photo.caption}`}
                  >
                    <img src={photo.src} alt={photo.alt} loading="lazy" />
                    <span className="ms-zoom-pill" aria-hidden="true">Zoom</span>
                  </button>
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>

            <aside className="ms-lutong-callout">
              <div>
                <p className="ms-eyebrow">{CHAPTER_ONE.lutongReference.eyebrow}</p>
                <h3 className="ms-callout-title">{CHAPTER_ONE.lutongReference.title}</h3>
                <p className="ms-callout-copy">{CHAPTER_ONE.lutongReference.description}</p>
              </div>
              <Link to={CHAPTER_ONE.lutongReference.href} className="ms-btn ms-btn-outline">
                {CHAPTER_ONE.lutongReference.cta}
              </Link>
            </aside>
          </section>

          {/* CHAPTER 2 — TWO PIECES OF LOVE */}
          <section id="chapter-2" className="ms-section" aria-labelledby="ch2-title">
            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter {CHAPTER_TWO.num}</span>
              <p className="ms-eyebrow">{CHAPTER_TWO.eyebrow}</p>
              <h2 id="ch2-title" className="ms-section-title">
                {CHAPTER_TWO.headline}
              </h2>
              <p className="ms-section-lead">{CHAPTER_TWO.lead}</p>
            </div>

            <div className="ms-card ms-two-pieces-card">
              <div className="ms-plate-wrap">
                <TwoPiecesPlateIllustration revealed={twoPiecesRevealed} />
                <button
                  type="button"
                  className="ms-btn ms-btn-primary"
                  onClick={() => setTwoPiecesRevealed((v) => !v)}
                  aria-expanded={twoPiecesRevealed}
                >
                  {twoPiecesRevealed
                    ? 'Hide Family Note Excerpts'
                    : 'Reveal the Two Musubi Messages'}
                </button>
                <p className="ms-muted-note">{CHAPTER_TWO.note}</p>
              </div>

              {twoPiecesRevealed && (
                <div className="ms-quote-stack ms-reveal-panel">
                  {CHAPTER_TWO.messages.map((msg) => (
                    <div
                      key={`${msg.sourceLines}-${msg.time}`}
                      className={`ms-chat-bubble ${msg.speaker === 'Chica' ? 'is-chica' : 'is-chico'}`}
                    >
                      <span className="ms-bubble-meta">
                        {msg.speaker} · {msg.time}
                      </span>
                      <p className="ms-bubble-text">{msg.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* CHAPTER 3 — KISS MUNA */}
          <section id="chapter-3" className="ms-section" aria-labelledby="ch3-title">
            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter {CHAPTER_THREE.num}</span>
              <p className="ms-eyebrow">{CHAPTER_THREE.eyebrow}</p>
              <h2 id="ch3-title" className="ms-section-title">
                {CHAPTER_THREE.headline}
              </h2>
              <p className="ms-section-lead">{CHAPTER_THREE.lead}</p>
            </div>

            <div className="ms-card ms-kiss-card">
              <div className="ms-quote-stack">
                {CHAPTER_THREE.sequence.map((q) => (
                  <div key={q.sourceLines} className="ms-chat-bubble is-chico">
                    <span className="ms-bubble-meta">
                      {q.speaker} · {q.time}
                    </span>
                    <p className="ms-bubble-text">{q.text}</p>
                  </div>
                ))}

                <div className="ms-gate-sequence" aria-label="Chica's three-part condition">
                  {CHAPTER_THREE.gateLines.map((line, index) => (
                    <motion.div
                      key={line.sourceLines}
                      className="ms-chat-bubble is-chica is-gate-step"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.35, delay: index * 0.12 }}
                    >
                      <span className="ms-bubble-meta">
                        {line.speaker} · {line.time}
                      </span>
                      <p className="ms-bubble-text ms-gate-word">{line.text}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="ms-kiss-actions">
                <button
                  type="button"
                  className="ms-btn ms-btn-terracotta"
                  onClick={handleSendKiss}
                >
                  Tap to Send Kiss Muna {kissCount > 0 ? `(${kissCount})` : ''}
                </button>
                {!recipeUnlocked && (
                  <button
                    type="button"
                    className="ms-btn ms-btn-ghost"
                    onClick={handleSkipKiss}
                  >
                    Skip to Recipe
                  </button>
                )}
              </div>

              {recipeUnlocked && (
                <div className="ms-unlock-banner" role="status" aria-live="polite">
                  <div className="ms-unlock-top">
                    <strong>{CHAPTER_THREE.unlockBanner}</strong>
                    <a href="#chapter-4" className="ms-btn ms-btn-outline ms-btn-sm">
                      Jump to Her Recipe ↓
                    </a>
                  </div>
                  <div className="ms-quote-stack">
                    {CHAPTER_THREE.replySequence.map((q) => (
                      <div
                        key={q.sourceLines}
                        className={`ms-chat-bubble ${q.speaker === 'Chica' ? 'is-chica' : 'is-chico'}`}
                      >
                        <span className="ms-bubble-meta">
                          {q.speaker} · {q.time}
                        </span>
                        <p className="ms-bubble-text">{q.text}</p>
                      </div>
                    ))}
                  </div>
                  <blockquote className="ms-letter-snippet">
                    <span className="ms-snippet-time">{CHAPTER_THREE.midnightNote.time}</span>
                    <p>{CHAPTER_THREE.midnightNote.text}</p>
                  </blockquote>
                </div>
              )}
            </div>
          </section>

          {/* CHAPTER 4 — THE ORIGINAL CHICA RECIPE */}
          <section id="chapter-4" className="ms-section" aria-labelledby="ch4-title">
            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter {ORIGINAL_RECIPE.num}</span>
              <p className="ms-eyebrow">{ORIGINAL_RECIPE.eyebrow}</p>
              <h2 id="ch4-title" className="ms-section-title">
                {ORIGINAL_RECIPE.headline}
              </h2>
              <p className="ms-section-lead">{ORIGINAL_RECIPE.lead}</p>
            </div>

            <div className="ms-card ms-recipe-archive">
              <div className="ms-recipe-header">
                <div>
                  <p className="ms-recipe-author">
                    Original Author: <strong>{ORIGINAL_RECIPE.author}</strong> ·{' '}
                    <span>{ORIGINAL_RECIPE.timestamp}</span>
                  </p>
                  <h3 className="ms-recipe-doc-title">{ORIGINAL_RECIPE.cardTitle}</h3>
                </div>
                <div className="ms-recipe-actions">
                  <button
                    type="button"
                    className="ms-btn ms-btn-ghost ms-btn-sm"
                    onClick={handleCopyRecipe}
                  >
                    Copy Recipe
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn-outline ms-btn-sm"
                    onClick={() => setRecipeExpanded((v) => !v)}
                    aria-expanded={recipeExpanded}
                  >
                    {recipeExpanded ? 'Collapse Recipe Card' : 'Expand Recipe Card'}
                  </button>
                </div>
              </div>

              {copyStatus && (
                <p className="ms-copy-status" role="status" aria-live="polite">
                  {copyStatus}
                </p>
              )}

              {!recipeUnlocked && (
                <div className="ms-recipe-softlock">
                  <p>
                    Chef Chica’s password is “KISS MUNA” above — or open her recipe directly right here anytime.
                  </p>
                  <button
                    type="button"
                    className="ms-btn ms-btn-primary"
                    onClick={handleSkipKiss}
                  >
                    Open Recipe Card Now
                  </button>
                </div>
              )}

              {(recipeUnlocked || recipeExpanded) && (
                <div className="ms-recipe-body">
                  <div className="ms-tab-row" role="tablist" aria-label="Recipe document views">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={recipeTab === 'typeset'}
                      className={`ms-tab-btn ${recipeTab === 'typeset' ? 'is-active' : ''}`}
                      onClick={() => setRecipeTab('typeset')}
                    >
                      Typeset Recipe Card
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={recipeTab === 'facsimile'}
                      className={`ms-tab-btn ${recipeTab === 'facsimile' ? 'is-active' : ''}`}
                      onClick={() => setRecipeTab('facsimile')}
                    >
                      Original Message Facsimile
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={recipeTab === 'practical'}
                      className={`ms-tab-btn ${recipeTab === 'practical' ? 'is-active' : ''}`}
                      onClick={() => setRecipeTab('practical')}
                    >
                      Practical Kitchen Notes
                    </button>
                  </div>

                  {recipeTab === 'typeset' && (
                    <div className="ms-recipe-typeset" role="tabpanel">
                      <div className="ms-ingredients-box">
                        <h4>Ingredients (Verbatim)</h4>
                        <ul>
                          {ORIGINAL_RECIPE.ingredients.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="ms-procedure-list">
                        <h4>Procedure (All 7 Original Sections)</h4>
                        <ol>
                          {ORIGINAL_RECIPE.sections.map((sec) => (
                            <li key={sec.num} className="ms-procedure-step">
                              <span className="ms-step-title">
                                {sec.num}. {sec.title}
                              </span>
                              <p>{sec.body}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}

                  {recipeTab === 'facsimile' && (
                    <div className="ms-facsimile-box" role="tabpanel">
                      <p className="ms-facsimile-meta">
                        WhatsApp Archival Facsimile · {ORIGINAL_RECIPE.timestamp} · Source lines{' '}
                        {ORIGINAL_RECIPE.sourceLines}
                      </p>
                      <pre className="ms-facsimile-pre">{ORIGINAL_RECIPE.facsimileText}</pre>
                    </div>
                  )}

                  {recipeTab === 'practical' && (
                    <div className="ms-practical-box" role="tabpanel">
                      <h4>{PRACTICAL_NOTES.title}</h4>
                      <p className="ms-practical-sub">{PRACTICAL_NOTES.subtitle}</p>
                      <ul>
                        {PRACTICAL_NOTES.items.map((note) => (
                          <li key={note}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* CHAPTER 5 — TWO KITCHENS, ONE COOKING ADVENTURE */}
          <section id="chapter-5" className="ms-section" aria-labelledby="ch5-title">
            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter {COOKING_DIARY.num}</span>
              <p className="ms-eyebrow">{COOKING_DIARY.eyebrow}</p>
              <h2 id="ch5-title" className="ms-section-title">
                {COOKING_DIARY.headline}
              </h2>
              <p className="ms-section-lead">{COOKING_DIARY.lead}</p>
            </div>

            <div className="ms-diary-jump-rail" aria-label="Jump to cooking moment">
              {DIARY_SHORTCUTS.map((item) => (
                <a
                  key={item.id}
                  href={`#diary-${item.id}`}
                  className="ms-diary-jump-pill"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <ol className="ms-diary-timeline">
              {COOKING_DIARY.entries.map((entry) => (
                <li
                  key={entry.id}
                  id={`diary-${entry.id}`}
                  className="ms-diary-entry"
                >
                  <div className="ms-diary-meta">
                    <span className="ms-diary-time">{entry.time}</span>
                    <span className="ms-diary-tag">{entry.tag}</span>
                  </div>
                  <div className="ms-diary-card">
                    <div className="ms-diary-media">
                      {entry.mediaType === 'video' ? (
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          poster={entry.posterSrc}
                          aria-label={entry.alt}
                          className="ms-diary-video"
                        >
                          <source src={entry.mediaSrc} type="video/mp4" />
                        </video>
                      ) : (
                        <button
                          type="button"
                          className="ms-photo-trigger"
                          onClick={() =>
                            setLightbox({ src: entry.mediaSrc, alt: entry.alt, caption: entry.title })
                          }
                          aria-label={`View larger photo: ${entry.title}`}
                        >
                          <img src={entry.mediaSrc} alt={entry.alt} loading="lazy" />
                          <span className="ms-zoom-pill" aria-hidden="true">Zoom</span>
                        </button>
                      )}

                      {entry.secondaryVideo && (
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          poster={entry.secondaryVideo.posterSrc}
                          aria-label={entry.secondaryVideo.alt}
                          className="ms-diary-video is-secondary"
                        >
                          <source src={entry.secondaryVideo.mediaSrc} type="video/mp4" />
                        </video>
                      )}
                    </div>

                    <div className="ms-diary-content">
                      <h3>{entry.title}</h3>
                      <p className="ms-diary-narration">{entry.narration}</p>
                      <p className="ms-chef-note">{entry.chefNote}</p>
                      {entry.quotes.length > 0 && (
                        <div className="ms-quote-stack">
                          {entry.quotes.map((q) => (
                            <div
                              key={`${entry.id}-${q.sourceLines}`}
                              className={`ms-chat-bubble ${q.speaker === 'Chica' ? 'is-chica' : 'is-chico'}`}
                            >
                              <span className="ms-bubble-meta">
                                {q.speaker} · {q.time}
                              </span>
                              <p className="ms-bubble-text">{q.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* CHAPTER 6 — BUILD OUR MUSUBI */}
          <section id="chapter-6" className="ms-section" aria-labelledby="ch6-title">
            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter 06</span>
              <p className="ms-eyebrow">INTERACTIVE RECREATION · CHICO’S EXACT ORDER</p>
              <h2 id="ch6-title" className="ms-section-title">
                Build Our Musubi
              </h2>
              <p className="ms-section-lead">
                From bottom to top, layer by layer: crisp nori strip, rectangular steamed egg, thin glossy teriyaki-style glaze (oyster sauce, ketchup, sugar &amp; black pepper), molded Japanese rice, glazed Chicken Spam, and a snug nori wrap.
              </p>
            </div>

            <MusubiBuilder
              onPlayStep={sound.playStepSound}
              onPlayHint={sound.playHint}
              onCelebrate={handleCelebrate}
            />
          </section>

          {/* CHAPTER 7 — THE CELEBRATION */}
          <section id="chapter-7" className="ms-section ms-celebration-section" aria-labelledby="ch7-title">
            <div className="ms-confetti-layer" aria-hidden="true" key={confettiBurstKey}>
              {CONFETTI_PIECES.map((piece) => (
                <span
                  key={piece.id}
                  className="ms-confetti-piece"
                  style={{
                    left: piece.left,
                    backgroundColor: piece.color,
                    animationDelay: piece.delay,
                  }}
                />
              ))}
            </div>

            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter {CELEBRATION_DATA.num}</span>
              <p className="ms-eyebrow">{CELEBRATION_DATA.eyebrow}</p>
              <h2 id="ch7-title" className="ms-section-title">
                {CELEBRATION_DATA.headline}
              </h2>
              <p className="ms-section-lead">{CELEBRATION_DATA.subheading}</p>
              <div className="ms-worth-it-row">
                <span className="ms-worth-it-stamp">{CELEBRATION_DATA.worthItBanner}</span>
                <button
                  type="button"
                  className="ms-btn ms-btn-ghost"
                  onClick={handleCelebrate}
                >
                  Replay Celebration
                </button>
              </div>
            </div>

            <div className="ms-photo-trio">
              {CELEBRATION_DATA.photos.map((photo) => {
                const isSelfie = photo.src.includes('thumbs-up-selfie');
                return (
                  <figure key={photo.src} className="ms-polaroid ms-celebrate-card">
                    <span className="ms-polaroid-stamp">{photo.stamp}</span>
                    <button
                      type="button"
                      className="ms-photo-trigger"
                      onClick={() => setLightbox(photo)}
                      aria-label={`View larger photo: ${photo.caption}`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className={isSelfie ? 'is-portrait-top' : ''}
                      />
                      <span className="ms-zoom-pill" aria-hidden="true">Zoom</span>
                    </button>
                    <figcaption>{photo.caption}</figcaption>
                  </figure>
                );
              })}
            </div>

            <div className="ms-card ms-celebration-quotes">
              <div className="ms-quote-stack">
                {CELEBRATION_DATA.quotes.map((q) => (
                  <div key={q.sourceLines} className="ms-chat-bubble is-chico">
                    <span className="ms-bubble-meta">
                      {q.speaker} · {q.time}
                    </span>
                    <p className="ms-bubble-text">{q.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <CelebrationCertificate />
          </section>

          {/* CHAPTER 8 — SOMEDAY, IN OUR KITCHEN */}
          <section id="chapter-8" className="ms-section" aria-labelledby="ch8-title">
            <div className="ms-section-head">
              <span className="ms-chapter-badge">Chapter {SOMEDAY_DATA.num}</span>
              <p className="ms-eyebrow">{SOMEDAY_DATA.eyebrow}</p>
              <h2 id="ch8-title" className="ms-section-title">
                {SOMEDAY_DATA.headline}
              </h2>
              <span className="ms-future-badge">{SOMEDAY_DATA.badge}</span>
              <p className="ms-section-lead">{SOMEDAY_DATA.lead}</p>
            </div>

            <div className="ms-future-illustration-wrap">
              <FutureKitchenIllustration />
            </div>

            <article className="ms-dedication-card" aria-label="Final dedication letter">
              <p className="ms-eyebrow">FINAL DEDICATION · 11:11 PM</p>
              <div className="ms-dedication-body">
                {SOMEDAY_DATA.dedicationParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0 || idx >= SOMEDAY_DATA.dedicationParagraphs.length - 3
                        ? 'is-emphasis'
                        : ''
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </article>

            <div className="ms-ending-screen" aria-label="Summary of our musubi story">
              {SOMEDAY_DATA.endingLines.map((line) => (
                <div key={line.date} className="ms-ending-line">
                  <span className="ms-ending-date">{line.date}</span>
                  <span className="ms-ending-dash" aria-hidden="true">
                    —
                  </span>
                  <span className="ms-ending-text">{line.text}</span>
                </div>
              ))}
            </div>

            <footer className="ms-footer-actions">
              <button type="button" className="ms-btn ms-btn-outline" onClick={scrollToTop}>
                Replay from Top
              </button>
              <Link to="/lutong-pagmamahal" className="ms-btn ms-btn-outline">
                Visit Lutong May Pagmamahal
              </Link>
              <Link to={libraryHref('/musubi')} className="ms-btn ms-btn-primary">
                Return to Regalos
              </Link>
            </footer>
          </section>
        </main>

        {/* Mobile Floating Bottom Navigation Bar */}
        <nav className="ms-mobile-dock" aria-label="Quick chapter navigation">
          <button
            type="button"
            className="ms-dock-btn"
            onClick={handlePrevChapter}
            aria-label="Previous chapter"
          >
            ← Prev
          </button>
          <button
            type="button"
            className="ms-dock-center"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-controls="ms-chapter-drawer"
          >
            <span className="ms-dock-step">Ch. {activeChapter.num} / 08</span>
            <span className="ms-dock-title">{activeChapter.label} ▾</span>
          </button>
          <button
            type="button"
            className="ms-dock-btn"
            onClick={handleNextChapter}
            disabled={activeChapterIndex >= CHAPTER_NAV.length - 1}
            aria-label="Next chapter"
          >
            Next →
          </button>
        </nav>

        {/* Accessible Chapter Jump Bottom Sheet / Drawer */}
        {drawerOpen && (
          <div
            className="ms-drawer-backdrop"
            role="presentation"
            onClick={() => setDrawerOpen(false)}
          >
            <div
              id="ms-chapter-drawer"
              className="ms-drawer-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Jump to any chapter"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ms-drawer-head">
                <div>
                  <p className="ms-eyebrow">TABLE OF CONTENTS</p>
                  <h3>Jump to Chapter</h3>
                </div>
                <button
                  type="button"
                  className="ms-btn ms-btn-ghost ms-btn-sm"
                  onClick={() => setDrawerOpen(false)}
                >
                  Close
                </button>
              </div>
              <div className="ms-drawer-list">
                {CHAPTER_NAV.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`ms-drawer-item ${activeChapterId === item.id ? 'is-current' : ''}`}
                    onClick={() => jumpToElement(item.id)}
                  >
                    <span className="ms-drawer-num">{item.num}</span>
                    <span className="ms-drawer-label">{item.label}</span>
                    <span className="ms-drawer-arrow" aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Photo Lightbox */}
        {lightbox && (
          <div
            className="ms-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.caption || 'Photo preview'}
            onClick={() => setLightbox(null)}
          >
            <div className="ms-lightbox-inner" onClick={(e) => e.stopPropagation()}>
              <div className="ms-lightbox-top">
                <span className="ms-lightbox-hint">Tap outside or press Esc to close</span>
                <button
                  type="button"
                  className="ms-btn ms-btn-primary ms-btn-sm"
                  onClick={() => setLightbox(null)}
                >
                  × Close
                </button>
              </div>
              <img src={lightbox.src} alt={lightbox.alt} />
              {lightbox.caption && <p className="ms-lightbox-caption">{lightbox.caption}</p>}
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

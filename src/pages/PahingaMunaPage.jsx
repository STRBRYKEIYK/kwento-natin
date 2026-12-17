import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import {
  GENTLE_CLOSING,
  HANDWRITTEN_LETTER,
  NIGHT_PRAYER,
  PAHINGA_META,
  SCRIPTURE_ATTRIBUTION,
  SCRIPTURE_PASSAGES,
} from '../pahinga-muna/content.js';
import { PAHINGA_MUSIC, usePahingaAudio } from '../pahinga-muna/usePahingaAudio.js';
import './PahingaMunaPage.css';

function LampEmblem() {
  return (
    <svg className="pm-lamp-emblem" viewBox="0 0 96 88" fill="none" aria-hidden="true">
      <circle cx="48" cy="30" r="28" fill="url(#pm-emblem-glow)" />
      <defs>
        <radialGradient id="pm-emblem-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5EDE0" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#D9B47F" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#D9B47F" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="48" cy="74" rx="18" ry="3.5" fill="#332A26" stroke="#D9B47F" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="39" y="42" width="18" height="31" rx="4" fill="#F5EDE0" />
      <ellipse cx="48" cy="42" rx="9" ry="2.2" fill="#FFF7EB" />
      <line x1="48" y1="41" x2="48" y2="36" stroke="#68594F" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M48 18 C53.5 26 54 33 48 36 C42 33 42.5 26 48 18 Z" fill="#D9B47F" />
      <path d="M48 24 C50.5 28.5 51 32.5 48 34.5 C45 32.5 45.5 28.5 48 24 Z" fill="#FFF7EB" />
    </svg>
  );
}

export default function PahingaMunaPage() {
  const audio = usePahingaAudio();
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );

  useEffect(() => {
    const prevTitle = document.title;
    document.title = PAHINGA_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) {
      themeMeta.setAttribute('content', PAHINGA_META.themeColor);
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

  return (
    <div
      className="pm-page"
      lang="tl"
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
    >
      <div className="pm-ambient" aria-hidden="true">
        <div className="pm-lamp-vignette" />
        <div className="pm-paper-grain" />
      </div>

      <header className="pm-topbar">
        <Link to={libraryHref('/pahinga-muna')} className="pm-topbar-link">
          <span aria-hidden="true">←</span> Library
        </Link>

        <span className="pm-topbar-stamp">{PAHINGA_META.editionLabel}</span>

        <button
          type="button"
          className={`pm-topbar-btn${audio.enabled ? ' is-active' : ''}`}
          onClick={() => void audio.toggle()}
          aria-pressed={audio.enabled}
          aria-label={
            audio.enabled
              ? 'I-pause ang Rainbow (cover ni Chico)'
              : 'Patugtugin ang Rainbow (cover ni Chico)'
          }
        >
          <span aria-hidden="true">♪</span>
          {audio.enabled
            ? `${PAHINGA_MUSIC.title} · Playing`
            : `${PAHINGA_MUSIC.title} · Play`}
        </button>
      </header>

      <main className="pm-shell">
        <section className="pm-hero" aria-labelledby="pm-title">
          <LampEmblem />
          <p className="pm-edition">{PAHINGA_META.editionLabel}</p>
          <h1 id="pm-title" className="pm-title">
            {PAHINGA_META.title}
          </h1>
          <p className="pm-subtitle">{PAHINGA_META.subtitle}</p>
          <p className="pm-music-credit">
            {audio.enabled
              ? `Now playing: ${PAHINGA_MUSIC.title} — cover by ${PAHINGA_MUSIC.coverArtist}`
              : `Optional music: ${PAHINGA_MUSIC.title} (cover by ${PAHINGA_MUSIC.coverArtist})`}
          </p>
        </section>

        <article className="pm-letter" aria-labelledby="pm-letter-heading">
          <header className="pm-letter-top">
            <span className="pm-letter-date">{HANDWRITTEN_LETTER.dateLine}</span>
          </header>

          <h2 id="pm-letter-heading" className="pm-letter-title">
            {HANDWRITTEN_LETTER.title}
          </h2>

          <p className="pm-letter-salutation">{HANDWRITTEN_LETTER.salutation}</p>

          <div className="pm-letter-body">
            {HANDWRITTEN_LETTER.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <footer className="pm-letter-signoff">
            <p className="pm-letter-closing">{HANDWRITTEN_LETTER.closing}</p>
            <p className="pm-letter-signature">{HANDWRITTEN_LETTER.signature}</p>
          </footer>
        </article>

        <section className="pm-prayer-section" aria-labelledby="pm-prayer-heading">
          <details className="pm-prayer-details" open>
            <summary id="pm-prayer-heading" className="pm-prayer-summary">
              <span>{NIGHT_PRAYER.heading}</span>
              <span className="pm-prayer-chevron" aria-hidden="true">
                ▾
              </span>
            </summary>

            <div className="pm-prayer-content">
              <p className="pm-prayer-subtitle">{NIGHT_PRAYER.subheading}</p>
              <div className="pm-prayer-body">
                {NIGHT_PRAYER.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              <p className="pm-prayer-amen">{NIGHT_PRAYER.amen}</p>
            </div>
          </details>
        </section>

        <section className="pm-scripture-section" aria-labelledby="pm-scripture-heading">
          <h2 id="pm-scripture-heading" className="pm-scripture-heading">
            Mga Talata ng Kapayapaan
          </h2>

          <div className="pm-scripture-list">
            {SCRIPTURE_PASSAGES.map((passage) => (
              <article
                key={passage.id}
                className={`pm-scripture-card${passage.featured ? ' is-featured' : ''}`}
              >
                <p className="pm-scripture-ref">{passage.reference}</p>
                <blockquote className="pm-scripture-quote">“{passage.text}”</blockquote>
                <p className="pm-scripture-reflection">{passage.reflection}</p>
              </article>
            ))}
          </div>

          <p className="pm-scripture-attribution">{SCRIPTURE_ATTRIBUTION}</p>
        </section>

        <footer className="pm-closing">
          <p className="pm-closing-heading">{GENTLE_CLOSING.heading}</p>
          <p className="pm-closing-quote">{GENTLE_CLOSING.quote}</p>
          <p className="pm-closing-whisper">{GENTLE_CLOSING.whisper}</p>
          <p className="pm-closing-signature">{GENTLE_CLOSING.signature}</p>
          <Link to={libraryHref('/pahinga-muna')} className="pm-closing-link">
            Balik sa Library
          </Link>
        </footer>
      </main>
    </div>
  );
}

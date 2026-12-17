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
import { usePahingaAudio } from '../pahinga-muna/usePahingaAudio.js';
import './PahingaMunaPage.css';

const AMBIENT_MOTES = [
  { id: 'm1', left: '14%', top: '18%', size: 5, delay: '0s', duration: '15s' },
  { id: 'm2', left: '84%', top: '24%', size: 4, delay: '3.2s', duration: '18s' },
  { id: 'm3', left: '22%', top: '58%', size: 4, delay: '6.1s', duration: '16s' },
  { id: 'm4', left: '78%', top: '66%', size: 6, delay: '1.8s', duration: '19s' },
  { id: 'm5', left: '48%', top: '84%', size: 4, delay: '4.7s', duration: '17s' },
];

function CandleEmblem() {
  return (
    <svg
      className="pm-candle-emblem"
      viewBox="0 0 120 112"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="60" cy="34" r="32" fill="url(#pm-emblem-glow)" />
      <defs>
        <radialGradient id="pm-emblem-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5d5a4" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#d8ae78" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#d8ae78" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M24 94 Q48 101 60 96 Q72 101 96 94"
        stroke="#969e8a"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="40"
        cy="93"
        rx="6"
        ry="2.8"
        transform="rotate(-14 40 93)"
        fill="#969e8a"
        fillOpacity="0.4"
      />
      <ellipse
        cx="80"
        cy="93"
        rx="6"
        ry="2.8"
        transform="rotate(14 80 93)"
        fill="#969e8a"
        fillOpacity="0.4"
      />
      <ellipse cx="60" cy="90" rx="22" ry="4.5" fill="#3a2e26" stroke="#d8ae78" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="49" y="52" width="22" height="37" rx="5" fill="#ebe1d1" />
      <ellipse cx="60" cy="52" rx="11" ry="2.8" fill="#f7efe2" />
      <line x1="60" y1="51" x2="60" y2="45" stroke="#594737" strokeWidth="1.6" strokeLinecap="round" />
      <path
        className="pm-candle-flame"
        d="M60 22 C66.5 31.5 67 40.5 60 44 C53 40.5 53.5 31.5 60 22 Z"
        fill="#d8ae78"
      />
      <path
        d="M60 29 C63 34.5 63.5 39.5 60 41.8 C56.5 39.5 57 34.5 60 29 Z"
        fill="#fff2d6"
      />
    </svg>
  );
}

function OliveCrossDivider() {
  return (
    <div className="pm-divider" aria-hidden="true">
      <span className="pm-divider-line" />
      <svg className="pm-divider-icon" viewBox="0 0 28 28" fill="none">
        <path d="M14 5 V23 M8 11 H20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className="pm-divider-line" />
    </div>
  );
}

export default function PahingaMunaPage() {
  const audio = usePahingaAudio();
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== 'undefined' && Boolean(document.hidden),
  );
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

  useEffect(() => {
    const onVisibility = () => {
      const hidden = Boolean(document.hidden);
      setPageHidden(hidden);
      audio.handleVisibilityPause(hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [audio]);

  return (
    <div
      className="pm-page"
      lang="tl"
      data-page-hidden={pageHidden ? 'true' : 'false'}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
    >
      <div className="pm-ambient" aria-hidden="true">
        <div className="pm-lamp-halo" />
        <div className="pm-paper-grain" />
        {AMBIENT_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="pm-mote"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}
      </div>

      <header className="pm-topbar">
        <Link to={libraryHref('/pahinga-muna')} className="pm-topbar-link">
          <span aria-hidden="true">←</span> Library
        </Link>

        <span className="pm-topbar-stamp">11:11 PM · DEC 17</span>

        <button
          type="button"
          className={`pm-topbar-btn${audio.enabled ? ' is-active' : ''}`}
          onClick={() => void audio.toggle()}
          aria-pressed={audio.enabled}
          aria-label={
            audio.enabled
              ? 'Patayin ang marahang tunog ng ulan'
              : 'Buksan ang marahang tunog ng ulan'
          }
        >
          {audio.enabled ? 'Ulan: Bukas' : 'Ulan: Off'}
        </button>
      </header>

      <main className="pm-shell">
        <section className="pm-hero" aria-labelledby="pm-title">
          <CandleEmblem />
          <p className="pm-edition">{PAHINGA_META.editionLabel}</p>
          <h1 id="pm-title" className="pm-title">
            {PAHINGA_META.title}
          </h1>
          <p className="pm-subtitle">{PAHINGA_META.subtitle}</p>
        </section>

        <article className="pm-letter" aria-labelledby="pm-letter-heading">
          <div className="pm-letter-top">
            <span className="pm-letter-date">{HANDWRITTEN_LETTER.dateLine}</span>
            <span className="pm-letter-tag" aria-hidden="true">
              11:11
            </span>
          </div>

          <h2 id="pm-letter-heading" className="pm-letter-title">
            {HANDWRITTEN_LETTER.title}
          </h2>

          <p className="pm-letter-salutation">
            {HANDWRITTEN_LETTER.salutation}
          </p>

          <div className="pm-letter-body">
            {HANDWRITTEN_LETTER.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="pm-letter-signoff">
            <p className="pm-letter-closing">{HANDWRITTEN_LETTER.closing}</p>
            <p className="pm-letter-signature">{HANDWRITTEN_LETTER.signature}</p>
          </div>
        </article>

        <section className="pm-scripture-section" aria-labelledby="pm-scripture-heading">
          <header className="pm-section-head">
            <p className="pm-section-eyebrow">SALITA NG KAPAYAPAAN</p>
            <h2 id="pm-scripture-heading" className="pm-section-title">
              Mga Talatang Puwede Mong Sandalan
            </h2>
          </header>

          <div className="pm-scripture-list">
            {SCRIPTURE_PASSAGES.map((passage) => (
              <article
                key={passage.id}
                className={`pm-scripture-card${passage.featured ? ' is-featured' : ''}`}
              >
                <p className="pm-scripture-ref">{passage.reference}</p>
                <blockquote className="pm-scripture-quote">
                  “{passage.text}”
                </blockquote>
                <p className="pm-scripture-reflection">{passage.reflection}</p>
              </article>
            ))}
          </div>

          <p className="pm-scripture-attribution">{SCRIPTURE_ATTRIBUTION}</p>
        </section>

        <section className="pm-prayer-section" aria-labelledby="pm-prayer-heading">
          <div className="pm-prayer-card">
            <OliveCrossDivider />
            <p className="pm-section-eyebrow">PANALANGIN NGAYONG GABI</p>
            <h2 id="pm-prayer-heading" className="pm-prayer-title">
              {NIGHT_PRAYER.heading}
            </h2>
            <p className="pm-prayer-subtitle">{NIGHT_PRAYER.subheading}</p>

            <div className="pm-prayer-body">
              {NIGHT_PRAYER.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <p className="pm-prayer-amen">{NIGHT_PRAYER.amen}</p>
          </div>
        </section>

        <footer className="pm-closing">
          <div className="pm-closing-glow" aria-hidden="true" />
          <p className="pm-closing-quote">{GENTLE_CLOSING.quote}</p>
          <p className="pm-closing-whisper">{GENTLE_CLOSING.whisper}</p>
          <Link to={libraryHref('/pahinga-muna')} className="pm-closing-link">
            Balik sa Library
          </Link>
        </footer>
      </main>
    </div>
  );
}

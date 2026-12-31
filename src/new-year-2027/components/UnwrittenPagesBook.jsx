import { useEffect, useState } from 'react';
import { UNWRITTEN_BOOK } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { PageTurnController } from './PageTurnController.jsx';

export function UnwrittenPagesBook() {
  const { audio, scrollToAct } = useExperience();
  // 0 = closed cover, 1..pages.length = open page index + 1
  const [spreadIndex, setSpreadIndex] = useState(0);
  const totalPages = UNWRITTEN_BOOK.pages.length;

  const goTo = nextIdx => {
    const clamped = Math.max(0, Math.min(totalPages, nextIdx));
    if (clamped !== spreadIndex) {
      audio.playPaperSound();
      setSpreadIndex(clamped);
    }
  };

  useEffect(() => {
    const onKey = e => {
      if (spreadIndex === 0) return;
      if (e.key === 'ArrowRight') goTo(spreadIndex + 1);
      if (e.key === 'ArrowLeft') goTo(spreadIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const currentPage = spreadIndex > 0 ? UNWRITTEN_BOOK.pages[spreadIndex - 1] : null;

  return (
    <section id="ny27-act-8" className="ny27-act ny27-act-book" aria-labelledby="ny27-book-heading">
      <div className="ny27-container">
        <div className="ny27-section-head">
          <p className="ny27-eyebrow">Act VIII · 2027 Unwritten</p>
          <h2 id="ny27-book-heading" className="ny27-heading">
            365 Unwritten Pages
          </h2>
          <p className="ny27-lead">
            Tap, swipe, or use the controls below to turn through quiet hopes — leaving the rest of the year open for God to write with us.
          </p>
        </div>

        <PageTurnController
          onPrev={() => goTo(spreadIndex - 1)}
          onNext={() => goTo(spreadIndex + 1)}
        >
          {spreadIndex === 0 ? (
            <button
              type="button"
              className="ny27-book-cover"
              onClick={() => goTo(1)}
              aria-label={`Open book: ${UNWRITTEN_BOOK.title}`}
            >
              <span className="ny27-book-cover__spine" aria-hidden="true" />
              <span className="ny27-book-cover__frame" aria-hidden="true" />
              <span className="ny27-book-cover__edges" aria-hidden="true" />
              <span className="ny27-book-cover__ribbon" aria-hidden="true" />
              <span className="ny27-book-cover__eyebrow">{UNWRITTEN_BOOK.subtitle}</span>
              <span className="ny27-book-cover__title">{UNWRITTEN_BOOK.title}</span>
              <span className="ny27-book-cover__ornament" aria-hidden="true">✦</span>
              <span className="ny27-book-cover__note">{UNWRITTEN_BOOK.coverNote}</span>
              <span className="ny27-book-cover__cta">Tap to open</span>
            </button>
          ) : (
            <div className={`ny27-book-spread ${currentPage.isBlankFinale ? 'is-blank' : ''}`}>
              {/* Left facing folio (visible as full open spread on desktop) */}
              <div className="ny27-book-folio ny27-book-folio--left" aria-hidden="true">
                <span className="ny27-book-folio__year">2027</span>
                <span className="ny27-book-folio__rule" />
                <span className="ny27-book-folio__num">{currentPage.pageNumber}</span>
                <span className="ny27-book-folio__sub">
                  {currentPage.isBlankFinale ? 'The rest is unwritten' : 'A page we pray for'}
                </span>
                <span className="ny27-book-folio__mark">✦</span>
              </div>

              <div className="ny27-book-page__gutter" aria-hidden="true" />

              {/* Right active reading page */}
              <div className={`ny27-book-page ${currentPage.isBlankFinale ? 'is-blank' : ''}`}>
                <span className="ny27-book-page__ribbon" aria-hidden="true" />
                <div className="ny27-book-page__meta">
                  <span>Page {currentPage.pageNumber} of 365</span>
                  <span>{UNWRITTEN_BOOK.title}</span>
                </div>

                <div className="ny27-book-page__body">
                  <h3 className="ny27-book-page__title">{currentPage.title}</h3>
                  {currentPage.image ? (
                    <figure className="ny27-book-page__photo">
                      <img src={currentPage.image} alt={currentPage.imageAlt} loading="lazy" decoding="async" />
                    </figure>
                  ) : null}
                  <p className="ny27-book-page__text">{currentPage.body}</p>
                  {currentPage.isBlankFinale ? (
                    <div className="ny27-book-page__blank-lines" aria-hidden="true">
                      <span /><span /><span /><span />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </PageTurnController>

        {/* Controls & quick jump */}
        <div className="ny27-book-controls">
          <button
            type="button"
            className="ny27-btn ny27-btn--ghost"
            onClick={() => goTo(spreadIndex - 1)}
            disabled={spreadIndex === 0}
          >
            ← Previous
          </button>
          <button
            type="button"
            className="ny27-btn ny27-btn--link"
            onClick={() => goTo(0)}
            disabled={spreadIndex === 0}
          >
            Return to cover
          </button>
          <button
            type="button"
            className="ny27-btn ny27-btn--gold"
            onClick={() => goTo(spreadIndex + 1)}
            disabled={spreadIndex >= totalPages}
          >
            Next →
          </button>
        </div>

        <div className="ny27-book-jump" aria-label="Jump to book page">
          <button
            type="button"
            className={`ny27-book-jump__pill ${spreadIndex === 0 ? 'is-active' : ''}`}
            onClick={() => goTo(0)}
          >
            Cover
          </button>
          {UNWRITTEN_BOOK.pages.map((p, idx) => (
            <button
              key={p.pageNumber}
              type="button"
              className={`ny27-book-jump__pill ${spreadIndex === idx + 1 ? 'is-active' : ''}`}
              onClick={() => goTo(idx + 1)}
            >
              {p.pageNumber}
            </button>
          ))}
        </div>

        <div className="ny27-section-cta">
          <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => scrollToAct('act-9')}>
            Read our prayer for 2027 →
          </button>
        </div>
      </div>
    </section>
  );
}

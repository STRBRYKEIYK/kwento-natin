import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HOME_CONTENT, HOME_META } from '../homeContent.js';

function WaxSeal() {
  return (
    <span className="olh-wax-seal" aria-hidden="true">
      <span className="olh-wax-seal__inner">11:11</span>
    </span>
  );
}

export function ClosingLetter({ backHref, onReplayRooms }) {
  const { letterSection } = HOME_CONTENT;
  const [folded, setFolded] = useState(false);

  return (
    <section
      id={letterSection.sectionId}
      className="olh-section olh-letter"
      aria-labelledby="olh-letter-heading"
    >
      <div className="olh-container olh-container--letter">
        <header className="olh-section-head olh-letter__head">
          <div>
            <p className="olh-label">{letterSection.eyebrow}</p>
            <h2 id="olh-letter-heading" className="olh-h2">
              {letterSection.heading}
            </h2>
          </div>
          <button
            type="button"
            className="olh-letter__fold-toggle"
            aria-expanded={!folded}
            aria-controls="olh-letter-sheet"
            onClick={() => setFolded(prev => !prev)}
          >
            {folded ? 'Open my letter' : 'Fold letter'}
          </button>
        </header>

        <article
          id="olh-letter-sheet"
          className={`olh-letter__paper${folded ? ' is-folded' : ''}`}
          aria-label="Tonight's letter"
        >
          {folded ? (
            <div className="olh-letter__envelope">
              <div className="olh-letter__envelope-flap" aria-hidden="true" />
              <div className="olh-letter__envelope-body">
                <WaxSeal />
                <p className="olh-letter__envelope-stamp">{HOME_META.dateLabel}</p>
                <p className="olh-letter__envelope-to">For my dearest Chicaaaa</p>
                <p className="olh-letter__envelope-from">From your Chicoooo</p>
                <button
                  type="button"
                  className="olh-btn olh-btn--olive"
                  onClick={() => setFolded(false)}
                >
                  Open my letter
                </button>
              </div>
            </div>
          ) : (
            <div className="olh-letter__content">
              <div className="olh-letter__stationery-top">
                <div className="olh-letter__meta-lines">
                  <span>January 1, 2027 · 11:11 PM</span>
                  <span>Our first night of the year</span>
                </div>
                <WaxSeal />
              </div>

              <p className="olh-letter__salutation">{letterSection.salutation}</p>

              <div className="olh-prose olh-letter__body">
                {letterSection.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <footer className="olh-letter__signoff">
                <p className="olh-letter__signoff-lead">{letterSection.signOff}</p>
                <p className="olh-letter__signature">{letterSection.signature}</p>
                <svg
                  className="olh-letter__flourish"
                  viewBox="0 0 180 14"
                  width="150"
                  height="12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9C44 2 108 13 177 5"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                  />
                </svg>
              </footer>
            </div>
          )}
        </article>

        <p className="olh-closing-line">{letterSection.closingLine}</p>

        <nav className="olh-closing-nav" aria-label="Where to go next">
          <button
            type="button"
            className="olh-btn olh-btn--olive"
            onClick={onReplayRooms}
          >
            {letterSection.actions.exploreAgain}
          </button>
          <Link to={HOME_META.newYearPath} className="olh-btn olh-btn--outline">
            {letterSection.actions.newYear}
          </Link>
          <Link to={backHref} className="olh-text-link">
            {letterSection.actions.library}
          </Link>
        </nav>
      </div>
    </section>
  );
}

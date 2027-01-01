import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HOME_CONTENT, HOME_META } from '../homeContent.js';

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
          <p className="olh-label">{letterSection.eyebrow}</p>
          <h2 id="olh-letter-heading" className="olh-h2">
            {letterSection.heading}
          </h2>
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
              <p className="olh-letter__envelope-stamp">January 1, 2027 · 11:11 PM</p>
              <p className="olh-letter__envelope-to">For my dearest Chicaaaa</p>
              <button
                type="button"
                className="olh-btn olh-btn--olive"
                onClick={() => setFolded(false)}
              >
                Open my letter
              </button>
            </div>
          ) : (
            <div className="olh-letter__content">
              <p className="olh-letter__salutation">{letterSection.salutation}</p>
              <div className="olh-prose olh-letter__body">
                {letterSection.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
              <footer className="olh-letter__signoff">
                <p className="olh-letter__signoff-lead">{letterSection.signOff}</p>
                <p className="olh-letter__signature">{letterSection.signature}</p>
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

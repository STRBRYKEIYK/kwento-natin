import { HOME_CONTENT } from '../homeContent.js';

export function WordsFromToday({ onScrollTo }) {
  const { words } = HOME_CONTENT;

  return (
    <section id={words.sectionId} className="olh-section olh-words" aria-labelledby="olh-words-heading">
      <div className="olh-container olh-container--narrow">
        <h2 id="olh-words-heading" className="olh-sr-only">
          {words.heading}
        </h2>

        <div className="olh-words__stack">
          {words.quotes.map(quote => (
            <blockquote
              key={quote.id}
              className={`olh-words__quote${quote.featured ? ' is-featured' : ''}`}
            >
              {quote.text}
            </blockquote>
          ))}
        </div>

        <p className="olh-words__caption">{words.caption}</p>

        <div className="olh-words__divider" aria-hidden="true" />

        <div className="olh-prose olh-words__response">
          {words.response.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="olh-words__cta-row">
          <button
            type="button"
            className="olh-btn olh-btn--lamp-outline"
            onClick={() => onScrollTo('our-home')}
          >
            {words.cta}
          </button>
        </div>
      </div>
    </section>
  );
}

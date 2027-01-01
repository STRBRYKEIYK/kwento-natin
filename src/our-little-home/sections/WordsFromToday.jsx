import { motion } from 'framer-motion';
import { HOME_CONTENT } from '../homeContent.js';

export function WordsFromToday({ onScrollTo }) {
  const { words } = HOME_CONTENT;

  return (
    <section id={words.sectionId} className="olh-section olh-words" aria-labelledby="olh-words-heading">
      <div className="olh-words__ambient" aria-hidden="true" />

      <div className="olh-container olh-container--narrow olh-words__inner">
        <span className="olh-words__ornament" aria-hidden="true">“</span>

        <h2 id="olh-words-heading" className="olh-sr-only">
          {words.heading}
        </h2>

        <div className="olh-words__stack">
          {words.quotes.map((quote, idx) => (
            <motion.blockquote
              key={quote.id}
              className={`olh-words__quote${quote.featured ? ' is-featured' : ''}`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              {quote.text}
            </motion.blockquote>
          ))}
        </div>

        <p className="olh-words__caption">{words.caption}</p>

        <div className="olh-words__divider" aria-hidden="true" />

        <div className="olh-prose olh-words__response">
          {words.response.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="olh-words__door-motif" aria-hidden="true">
          <svg viewBox="0 0 64 78" width="44" height="54" fill="none">
            <path d="M12 76V30C12 15.64 20.95 4 32 4C43.05 4 52 15.64 52 30V76" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
            <path d="M19 76V31C19 20.2 24.82 11.5 32 11.5C39.18 11.5 45 20.2 45 31V76" stroke="currentColor" strokeWidth="0.85" strokeOpacity="0.35" />
            <circle cx="40" cy="46" r="2" fill="currentColor" fillOpacity="0.8" />
            <line x1="4" y1="76" x2="60" y2="76" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" />
          </svg>
        </div>

        <div className="olh-words__cta-row">
          <button
            type="button"
            className="olh-btn olh-btn--lamp-outline"
            onClick={() => onScrollTo('our-home')}
          >
            <span>{words.cta}</span>
            <span className="olh-btn__arrow" aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </section>
  );
}

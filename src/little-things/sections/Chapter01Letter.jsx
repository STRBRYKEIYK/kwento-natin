import { motion } from 'framer-motion';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter01Letter() {
  const { eyebrow, title, postmark, salutation, paragraphs, signoff, signature } =
    STORY_CONTENT.chapterOne;

  return (
    <section
      id="chapter-letter"
      className="lt-section lt-section--cream"
      aria-labelledby="lt-letter-title"
    >
      <div className="lt-shell">
        <div className="lt-section-head">
          <p className="lt-eyebrow">{eyebrow}</p>
          <h2 id="lt-letter-title" className="lt-section-title lt-section-title--ink">
            {title}
          </h2>
        </div>

        <motion.article
          className="lt-letter-paper"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="lt-letter-tape" aria-hidden="true" />

          <header className="lt-letter-header">
            <span className="lt-letter-origin">BANNA · MANILA · LAGING INIINGATAN</span>
            <span className="lt-postmark" aria-label={`Postmark ${postmark}`}>
              <svg viewBox="0 0 112 112" aria-hidden="true">
                <circle cx="56" cy="56" r="50" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx="56" cy="56" r="39" fill="none" stroke="currentColor" strokeWidth="1" />
                <path d="M18 56 H94" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.6" />
                <path d="M18 66 H94" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.4" />
              </svg>
              <span className="lt-postmark__text">{postmark}</span>
            </span>
          </header>

          <p className="lt-letter-salutation">{salutation}</p>

          <div className="lt-letter-body">
            {paragraphs.map((line, index) => (
              <p key={index} className={index === paragraphs.length - 1 ? 'lt-letter-body__final' : ''}>
                {line}
              </p>
            ))}
          </div>

          <footer className="lt-letter-footer">
            <span className="lt-letter-botanical" aria-hidden="true">
              <svg viewBox="0 0 96 42" fill="none">
                <path d="M8 34 C30 24 58 18 88 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                <ellipse cx="28" cy="24" rx="9" ry="3.8" transform="rotate(-24 28 24)" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1" />
                <ellipse cx="48" cy="18" rx="9" ry="3.6" transform="rotate(-18 48 18)" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1" />
                <ellipse cx="68" cy="16" rx="8" ry="3.2" transform="rotate(14 68 16)" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1" />
              </svg>
            </span>
            <div className="lt-letter-signoff">
              <p className="lt-letter-closing">{signoff}</p>
              <p className="lt-letter-signature">{signature}</p>
            </div>
          </footer>
        </motion.article>
      </div>
    </section>
  );
}

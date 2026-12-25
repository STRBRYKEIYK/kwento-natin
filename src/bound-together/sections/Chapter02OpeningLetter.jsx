import { motion } from 'framer-motion';
import { WaxSealEnvelope } from '../components/WaxSealEnvelope.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter02OpeningLetter({ envelopeStage = 'opened', storyOpened, onOpenStory }) {
  const c = STORY_CONTENT.chapter02;
  const isRevealed = envelopeStage === 'opened';

  return (
    <section
      id="chapter-opening"
      className="bt-section bt-opening"
      aria-labelledby="bt-opening-heading"
    >
      <div className="bt-opening__ambient" aria-hidden="true" />
      <motion.div
        className="bt-container bt-opening__inner"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="bt-eyebrow">{c.eyebrow}</p>

        <div className="bt-opening__envelope">
          <WaxSealEnvelope
            stage={envelopeStage}
            showTitleReveal
            monogram="11:11"
            label="For Chica"
            compact
          />
        </div>

        <motion.div
          className="bt-opening__brand"
          initial={false}
          animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.85, delay: isRevealed ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="bt-opening__brand-title">{c.revealTitle}</p>
          <p className="bt-opening__brand-sub">{c.revealSubtitle}</p>
          <span className="bt-opening__brand-rule" aria-hidden="true" />
        </motion.div>

        <motion.div
          initial={false}
          animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.85, delay: isRevealed ? 0.28 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 id="bt-opening-heading" className="bt-opening__headline">
            {c.headline}
          </h1>

          <p className="bt-opening__message">“{c.message}”</p>

          <div className="bt-opening__actions">
            <button
              type="button"
              className="bt-btn bt-btn--primary"
              onClick={onOpenStory}
            >
              {storyOpened ? 'Continue reading our story' : c.cta}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

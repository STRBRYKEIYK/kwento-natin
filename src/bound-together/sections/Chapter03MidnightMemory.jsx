import { motion } from 'framer-motion';
import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter03MidnightMemory({ onOpenPhoto }) {
  const c = STORY_CONTENT.chapter03;

  return (
    <section
      id="chapter-midnight"
      className="bt-section bt-midnight"
      aria-labelledby="bt-midnight-heading"
    >
      <div className="bt-container">
        <ChapterReveal className="bt-section__head">
          <p className="bt-eyebrow">{c.eyebrow}</p>
          <h2 id="bt-midnight-heading" className="bt-h2">
            {c.title}
          </h2>
          <p className="bt-midnight__stamp">{c.timestamp}</p>
        </ChapterReveal>

        <div className="bt-midnight__grid">
          <div className="bt-midnight__messages">
            <p className="bt-midnight__sender">Chica</p>
            {c.messages.map((msg, idx) => (
              <motion.blockquote
                key={msg.id}
                className="bt-note-bubble"
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.65, delay: idx * 0.14, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="bt-note-bubble__text">{msg.text}</span>
                <span className="bt-note-bubble__time">{msg.time}</span>
              </motion.blockquote>
            ))}

            <motion.div
              className="bt-note-reply"
              initial={{ opacity: 0, x: 14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.7, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="bt-note-reply__label">{c.chicoReaction.label}</span>
              <p className="bt-note-reply__text">{c.chicoReaction.text}</p>
            </motion.div>
          </div>

          <div className="bt-midnight__photos">
            {c.photos.map((photo, idx) => (
              <motion.button
                key={photo.id}
                type="button"
                className={`bt-archival-photo bt-archival-photo--${idx + 1}`}
                onClick={() => onOpenPhoto(idx)}
                aria-label={`Enlarge ${photo.tag}: ${photo.caption}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="bt-archival-photo__frame">
                  <img
                    src={photo.asset.src}
                    width={photo.asset.width}
                    height={photo.asset.height}
                    alt={photo.asset.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="bt-archival-photo__zoom" aria-hidden="true">
                    Tap to enlarge
                  </span>
                </span>
                <span className="bt-archival-photo__meta">
                  <span className="bt-archival-photo__tag">{photo.tag}</span>
                  <span className="bt-archival-photo__cap">{photo.caption}</span>
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        <ChapterReveal className="bt-midnight__narration">
          <p className="bt-midnight__quote">{c.narration}</p>
          <p className="bt-midnight__transition">“{c.transition}”</p>
        </ChapterReveal>
      </div>
    </section>
  );
}

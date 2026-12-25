import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { ScriptureBlock } from '../components/ScriptureBlock.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter05Matthew() {
  const c = STORY_CONTENT.chapter05;

  return (
    <section
      id="chapter-matthew"
      className="bt-section bt-verse-chapter"
      aria-labelledby="bt-matthew-heading"
    >
      <div className="bt-container bt-verse-split">
        <ChapterReveal className="bt-verse-split__media">
          <div className="bt-velvet-display">
            <span className="bt-velvet-display__glow" aria-hidden="true" />
            <img
              src={c.asset.src}
              width={c.asset.width}
              height={c.asset.height}
              alt={c.asset.alt}
              loading="lazy"
              decoding="async"
              className="bt-velvet-display__img"
            />
            <span className="bt-velvet-display__label">{c.braceletLabel}</span>
          </div>
        </ChapterReveal>

        <div className="bt-verse-split__content">
          <h2 id="bt-matthew-heading" className="bt-sr-only">
            {c.reference}
          </h2>
          <ScriptureBlock
            eyebrow={c.eyebrow}
            verse={c.verse}
            reference={c.reference}
            contextNote={c.contextNote}
          />
          <ChapterReveal className="bt-reflection" delay={0.12}>
            {c.paragraphs.map((line, idx) => (
              <p key={idx}>
                {idx === 0 ? '“' : ''}
                {line}
                {idx === c.paragraphs.length - 1 ? '”' : ''}
              </p>
            ))}
          </ChapterReveal>
        </div>
      </div>
    </section>
  );
}

import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter10FuturePrayedFor() {
  const c = STORY_CONTENT.chapter10;

  return (
    <section
      id="chapter-future"
      className="bt-future"
      aria-labelledby="bt-future-heading"
    >
      <div className="bt-container">
        <ChapterReveal className="bt-section__head bt-future__head">
          <p className="bt-eyebrow bt-eyebrow--bronze">{c.eyebrow}</p>
          <h2 id="bt-future-heading" className="bt-h2 bt-h2--ink">
            {c.title}
          </h2>
          <p className="bt-future__lead">{c.lead}</p>
        </ChapterReveal>

        <div className="bt-future__stories">
          {c.editorialBlocks.map((block, idx) => (
            <ChapterReveal
              key={block.id}
              className={`bt-future-row ${idx % 2 === 1 ? 'is-reversed' : ''}`}
              delay={0.05}
            >
              <div className="bt-future-row__media">
                <figure className={`bt-future-photo ${block.isBraceletFeature ? 'is-square' : ''}`}>
                  <img
                    src={block.asset.src}
                    width={block.asset.width}
                    height={block.asset.height}
                    alt={block.asset.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
              </div>
              <div className="bt-future-row__copy">
                <span className="bt-future-row__num">{block.number}</span>
                {block.themes.map(theme => (
                  <div className="bt-future-theme" key={theme.title}>
                    <h3 className="bt-future-theme__title">{theme.title}</h3>
                    <p className="bt-future-theme__caption">{theme.caption}</p>
                  </div>
                ))}
              </div>
            </ChapterReveal>
          ))}
        </div>

        <p className="bt-future__photo-note">{c.photoNote}</p>

        <ChapterReveal className="bt-sleep-call" delay={0.1}>
          <p className="bt-eyebrow bt-eyebrow--bronze">{c.sleepCallEyebrow}</p>
          <div className="bt-sleep-call__rule" aria-hidden="true" />
          <div className="bt-sleep-call__body">
            {c.sleepCallParagraphs.map((line, idx) => (
              <p key={idx}>
                {idx === 0 ? '“' : ''}
                {line}
                {idx === c.sleepCallParagraphs.length - 1 ? '”' : ''}
              </p>
            ))}
          </div>
        </ChapterReveal>
      </div>
    </section>
  );
}

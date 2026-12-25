import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { HandwrittenSignature } from '../components/HandwrittenSignature.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter09TitaBeth() {
  const c = STORY_CONTENT.chapter09;

  return (
    <section
      id="chapter-gratitude"
      className="bt-section bt-tita"
      aria-labelledby="bt-tita-heading"
    >
      <div className="bt-container">
        <ChapterReveal className="bt-tita__card">
          <span className="bt-tita__pin" aria-hidden="true" />
          <p className="bt-eyebrow bt-tita__eyebrow">{c.eyebrow}</p>
          <h2 id="bt-tita-heading" className="bt-tita__title">
            {c.title}
          </h2>
          <p className="bt-tita__greeting">{c.greeting}</p>
          <div className="bt-tita__body">
            {c.paragraphs.map((line, idx) => (
              <p key={idx}>
                {idx === 0 ? '“' : ''}
                {line}
                {idx === c.paragraphs.length - 1 ? '”' : ''}
              </p>
            ))}
          </div>
          <HandwrittenSignature
            name={`— ${c.signature}`}
            signoff={c.signoff}
            align="right"
            className="bt-tita__sig"
          />
          <p className="bt-tita__footnote">{c.footnote}</p>
        </ChapterReveal>
      </div>
    </section>
  );
}

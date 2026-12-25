import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { HandwrittenSignature } from '../components/HandwrittenSignature.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter11FinalLoveLetter() {
  const c = STORY_CONTENT.chapter11;

  return (
    <section
      id="chapter-letter"
      className="bt-section bt-letter-section"
      aria-labelledby="bt-letter-heading"
    >
      <div className="bt-container">
        <ChapterReveal className="bt-letter-eyebrow-wrap">
          <p className="bt-eyebrow">{c.eyebrow}</p>
        </ChapterReveal>

        <ChapterReveal className="bt-letter-paper" delay={0.08}>
          <header className="bt-letter-paper__header">
            <span className="bt-letter-paper__double-rule" aria-hidden="true" />
            <h2 id="bt-letter-heading" className="bt-letter-paper__title">
              {c.header}
            </h2>
            <span className="bt-letter-paper__double-rule" aria-hidden="true" />
          </header>

          <div className="bt-letter-paper__body">
            <p className="bt-letter-paper__salutation">{c.salutation}</p>

            {c.paragraphs.map((line, idx) => (
              <p key={`p-${idx}`}>{line}</p>
            ))}

            <div className="bt-letter-paper__verses">
              {c.verses.map(verse => (
                <p key={verse} className="bt-letter-paper__verse">
                  {verse}
                </p>
              ))}
            </div>

            {c.closingParagraphs.map((line, idx) => (
              <p
                key={`c-${idx}`}
                className={idx === c.closingParagraphs.length - 1 ? 'bt-letter-paper__mwa' : ''}
              >
                {line}
              </p>
            ))}
          </div>

          <HandwrittenSignature
            signoff={c.signoff}
            name={c.signature}
            align="left"
            className="bt-letter-paper__sig"
          />
        </ChapterReveal>
      </div>
    </section>
  );
}

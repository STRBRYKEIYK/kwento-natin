import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter08NecklacesBracelets() {
  const c = STORY_CONTENT.chapter08;

  return (
    <section
      id="chapter-keepsakes"
      className="bt-section bt-keepsakes"
      aria-labelledby="bt-keepsakes-heading"
    >
      <div className="bt-container">
        <ChapterReveal className="bt-section__head">
          <p className="bt-eyebrow">{c.eyebrow}</p>
          <h2 id="bt-keepsakes-heading" className="bt-h2 bt-keepsakes__headline">
            {c.headline}
          </h2>
        </ChapterReveal>

        <div className="bt-keepsakes__diptych">
          <ChapterReveal className="bt-keepsake-panel">
            <div className="bt-keepsake-panel__emblem" aria-hidden="true">
              {/* Minimal symbolic line motif — does not invent a physical necklace photograph */}
              <svg viewBox="0 0 120 100" fill="none">
                <path
                  d="M24 12 C28 54, 48 68, 60 68 C72 68, 92 54, 96 12"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <circle cx="60" cy="74" r="9" stroke="currentColor" strokeWidth="1.2" />
                <path
                  d="M60 77.5 C57.2 75.5, 55.6 74, 55.6 72.3 C55.6 70.9, 56.7 69.9, 58 69.9 C58.9 69.9, 59.6 70.4, 60 71.1 C60.4 70.4, 61.1 69.9, 62 69.9 C63.3 69.9, 64.4 70.9, 64.4 72.3 C64.4 74, 62.8 75.5, 60 77.5 Z"
                  fill="currentColor"
                  opacity="0.82"
                />
              </svg>
            </div>
            <span className="bt-eyebrow">{c.leftItem.label}</span>
            <h3 className="bt-keepsake-panel__title">{c.leftItem.title}</h3>
            <p className="bt-keepsake-panel__phrase">“{c.leftItem.phrase}”</p>
            <p className="bt-keepsake-panel__note">{c.leftItem.note}</p>
          </ChapterReveal>

          <div className="bt-keepsakes__divider" aria-hidden="true" />

          <ChapterReveal className="bt-keepsake-panel" delay={0.12}>
            <div className="bt-keepsake-panel__emblem" aria-hidden="true">
              {/* Minimal symbolic wrist curve & cross motif */}
              <svg viewBox="0 0 120 100" fill="none">
                <ellipse
                  cx="60"
                  cy="54"
                  rx="42"
                  ry="20"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  opacity="0.72"
                />
                <rect
                  x="38"
                  y="45"
                  width="44"
                  height="18"
                  rx="5"
                  fill="#101010"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M60 49.5v9M56.5 52.5h7"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="bt-eyebrow">{c.rightItem.label}</span>
            <h3 className="bt-keepsake-panel__title">{c.rightItem.title}</h3>
            <p className="bt-keepsake-panel__phrase">“{c.rightItem.phrase}”</p>
            <p className="bt-keepsake-panel__note">{c.rightItem.note}</p>
          </ChapterReveal>
        </div>

        <ChapterReveal className="bt-reflection bt-keepsakes__reflection" delay={0.16}>
          {c.paragraphs.map((line, idx) => (
            <p key={idx}>
              {idx === 0 ? '“' : ''}
              {line}
              {idx === c.paragraphs.length - 1 ? '”' : ''}
            </p>
          ))}
        </ChapterReveal>
      </div>
    </section>
  );
}

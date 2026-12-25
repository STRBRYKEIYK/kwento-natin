import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { Bracelet3DStage } from '../components/Bracelet3DStage.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter04BraceletUnveiling() {
  const c = STORY_CONTENT.chapter04;

  return (
    <section
      id="chapter-unveiling"
      className="bt-section bt-unveiling"
      aria-labelledby="bt-unveiling-heading"
    >
      <div className="bt-container">
        <ChapterReveal className="bt-section__head">
          <p className="bt-eyebrow">{c.eyebrow}</p>
          <h2 id="bt-unveiling-heading" className="bt-h2">
            {c.title}
          </h2>
          <p className="bt-section__sub">{c.subtitle}</p>
        </ChapterReveal>

        <div className="bt-3d-sequence">
          {c.bracelets.map((bracelet, idx) => (
            <Bracelet3DStage key={bracelet.id} bracelet={bracelet} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}

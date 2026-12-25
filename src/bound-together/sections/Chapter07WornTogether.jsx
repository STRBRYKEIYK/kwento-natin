import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { BraceletUnion3D } from '../components/BraceletUnion3D.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter07WornTogether() {
  const c = STORY_CONTENT.chapter07;
  const [matthew, philippians] = STORY_CONTENT.chapter04.bracelets;

  return (
    <section
      id="chapter-together"
      className="bt-section bt-together"
      aria-labelledby="bt-together-heading"
    >
      <div className="bt-container">
        <ChapterReveal className="bt-section__head">
          <p className="bt-eyebrow">{c.eyebrow}</p>
          <h2 id="bt-together-heading" className="bt-h2">
            {c.headline}
          </h2>
        </ChapterReveal>

        <BraceletUnion3D matthew={matthew} philippians={philippians} />

        <ChapterReveal className="bt-together__copy" delay={0.1}>
          <p className="bt-together__supporting">“{c.supporting}”</p>
          <p className="bt-together__poetic">{c.poeticLine}</p>
          <p className="bt-together__symbolic">{c.symbolicNote}</p>
          <p className="bt-together__closing">{c.closing}</p>
        </ChapterReveal>

        <ChapterReveal className="bt-together__editorial" delay={0.16}>
          <figure className="bt-editorial-frame">
            <img
              src={c.editorialPhoto.src}
              width={c.editorialPhoto.width}
              height={c.editorialPhoto.height}
              alt={c.editorialPhoto.alt}
              loading="lazy"
              decoding="async"
            />
            <figcaption>{c.editorialCaption}</figcaption>
          </figure>
        </ChapterReveal>
      </div>
    </section>
  );
}

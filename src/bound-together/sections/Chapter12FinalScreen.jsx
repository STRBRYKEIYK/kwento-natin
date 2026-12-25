import { ChapterReveal } from '../components/ChapterReveal.jsx';
import { HandwrittenSignature } from '../components/HandwrittenSignature.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';

export function Chapter12FinalScreen({ onRereadLetter, onRevisitBracelets, onReturnStart }) {
  const c = STORY_CONTENT.chapter12;
  const [matthew, philippians] = STORY_CONTENT.chapter04.bracelets;

  return (
    <section
      id="chapter-finale"
      className="bt-section bt-finale"
      aria-labelledby="bt-finale-heading"
    >
      <div className="bt-finale__glow" aria-hidden="true" />
      <div className="bt-container bt-finale__inner">
        <ChapterReveal className="bt-finale__pair">
          <figure className="bt-finale__item">
            <img
              src={matthew.angleAsset.src}
              width={matthew.angleAsset.width}
              height={matthew.angleAsset.height}
              alt={matthew.angleAsset.alt}
              loading="lazy"
              decoding="async"
              className="bt-finale__img"
            />
            <figcaption className="bt-finale__cap">
              <span>{matthew.owner}</span> · {matthew.reference}
            </figcaption>
          </figure>
          <figure className="bt-finale__item">
            <img
              src={philippians.angleAsset.src}
              width={philippians.angleAsset.width}
              height={philippians.angleAsset.height}
              alt={philippians.angleAsset.alt}
              loading="lazy"
              decoding="async"
              className="bt-finale__img"
            />
            <figcaption className="bt-finale__cap">
              <span>{philippians.owner}</span> · {philippians.reference}
            </figcaption>
          </figure>
        </ChapterReveal>

        <ChapterReveal className="bt-finale__copy" delay={0.1}>
          <p className="bt-eyebrow">{c.eyebrow}</p>
          <h2 id="bt-finale-heading" className="bt-finale__title">
            {c.title}
          </h2>
          <p className="bt-finale__subtitle">{c.subtitle}</p>
          <p className="bt-finale__declaration">{c.declaration}</p>
          <HandwrittenSignature name={c.signature} align="center" className="bt-finale__sig" />
        </ChapterReveal>

        <ChapterReveal className="bt-finale__actions" delay={0.18}>
          <button type="button" className="bt-btn bt-btn--primary" onClick={onRereadLetter}>
            {c.actions.rereadLetter}
          </button>
          <button type="button" className="bt-btn bt-btn--ghost" onClick={onRevisitBracelets}>
            {c.actions.revisitBracelets}
          </button>
          <button type="button" className="bt-btn bt-btn--text" onClick={onReturnStart}>
            {c.actions.returnStart}
          </button>
        </ChapterReveal>
      </div>
    </section>
  );
}

import { HOME_CONTENT } from '../homeContent.js';

export function HomeHero({ hasError, onImageError, onScrollTo }) {
  const { hero } = HOME_CONTENT;
  const { image } = hero;

  return (
    <section className="olh-hero" aria-labelledby="olh-hero-title">
      <div className={`olh-hero__media${hasError ? ' is-fallback' : ''}`} aria-hidden="true">
        {!hasError ? (
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet={image.mobileSrcSet}
              type="image/webp"
              sizes="100vw"
            />
            <source
              srcSet={image.desktopSrcSet}
              type="image/webp"
              sizes={image.sizes}
            />
            <img
              className="olh-hero__img"
              src={image.desktopSrc}
              alt=""
              width={image.width}
              height={image.height}
              decoding="async"
              fetchPriority="high"
              onError={onImageError}
            />
          </picture>
        ) : (
          <div className="olh-hero__fallback-art">
            <span className="olh-hero__fallback-window" />
            <span className="olh-hero__fallback-door" />
            <span className="olh-hero__fallback-window" />
          </div>
        )}
        <div className="olh-hero__window-glow" />
        <div className="olh-hero__scrim" />
      </div>

      <div className="olh-hero__content">
        <div className="olh-hero__eyebrow-row">
          <span className="olh-hero__rule" aria-hidden="true" />
          <p className="olh-hero__eyebrow">{hero.eyebrow}</p>
        </div>

        <h1 id="olh-hero-title" className="olh-hero__title">
          A little home <em>for us.</em>
        </h1>

        <p className="olh-hero__subtitle">{hero.subtitle}</p>

        <div className="olh-hero__actions">
          <button
            type="button"
            className="olh-btn olh-btn--lamp"
            onClick={() => onScrollTo('today')}
          >
            <span>{hero.primaryCta}</span>
            <span className="olh-btn__arrow" aria-hidden="true">↓</span>
          </button>
          <a
            href="#letter"
            className="olh-hero__text-link"
            onClick={e => {
              e.preventDefault();
              onScrollTo('letter');
            }}
          >
            {hero.secondaryCta}
          </a>
        </div>

        <div className="olh-hero__footer-row">
          <p className="olh-hero__dedication">{hero.signatureCaption}</p>
          <span className="olh-hero__scroll-cue" aria-hidden="true">
            Scroll slowly ↓
          </span>
        </div>
      </div>
    </section>
  );
}

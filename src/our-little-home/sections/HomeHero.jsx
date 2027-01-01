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
        <div className="olh-hero__scrim" />
      </div>

      <div className="olh-hero__content">
        <p className="olh-hero__eyebrow">{hero.eyebrow}</p>
        <h1 id="olh-hero-title" className="olh-hero__title">
          {hero.heading}
        </h1>
        <p className="olh-hero__subtitle">{hero.subtitle}</p>
        <div className="olh-hero__actions">
          <button
            type="button"
            className="olh-btn olh-btn--lamp"
            onClick={() => onScrollTo('today')}
          >
            {hero.primaryCta}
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
        <p className="olh-hero__dedication">{hero.signatureCaption}</p>
      </div>
    </section>
  );
}

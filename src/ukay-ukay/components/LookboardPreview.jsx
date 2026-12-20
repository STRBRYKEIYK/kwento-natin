import { useEffect, useState } from 'react';
import { describeOutfit } from '../wardrobeData.js';

function GarmentSlot({ item, label, className, placeholderText }) {
  const [failedSrc, setFailedSrc] = useState(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [item?.image]);

  const showFallback = !item || failedSrc === item.image;

  return (
    <figure className={`uk-board-slot ${className}${!item ? ' is-empty' : ''}`}>
      {item && !showFallback ? (
        <img
          key={item.id}
          src={item.image}
          width={item.width}
          height={item.height}
          alt={item.alt}
          loading="lazy"
          decoding="async"
          className="uk-board-img"
          onError={() => setFailedSrc(item.image)}
        />
      ) : (
        <div className="uk-board-fallback" aria-label={item ? item.name : placeholderText}>
          {item ? (
            <>
              <div className="uk-board-swatches" aria-hidden="true">
                {item.swatches.map(hex => (
                  <span key={hex} style={{ backgroundColor: hex }} />
                ))}
              </div>
              <strong>{item.name}</strong>
              <span>{item.shortNote}</span>
            </>
          ) : (
            <>
              <span className="uk-board-empty-mark" aria-hidden="true">
                +
              </span>
              <strong>{placeholderText}</strong>
            </>
          )}
        </div>
      )}
      <figcaption className="uk-board-caption">
        <span className="uk-board-role">{label}</span>
        <span className="uk-board-name">{item ? item.name : 'Wala pa'}</span>
      </figcaption>
    </figure>
  );
}

export default function LookboardPreview({ selection, resolved, variant = 'studio' }) {
  const { top, bottom, finalTouch, palette } = resolved;
  const twoPiece = !finalTouch;

  return (
    <div
      className={`uk-lookboard uk-lookboard--${variant}${twoPiece ? ' is-two-piece' : ''}`}
      role="region"
      aria-label={`Outfit preview: ${describeOutfit(selection)}`}
    >
      <div className="uk-lookboard-head">
        <span className="uk-lookboard-eyebrow">Styled by Chica</span>
        <span className="uk-lookboard-meta">
          {finalTouch ? '3 pieces' : '2 pieces'}
          {palette ? ` · ${palette.name}` : ''}
        </span>
      </div>

      <div className="uk-board-grid">
        <GarmentSlot
          item={top}
          label="Top"
          className="uk-board-slot--top"
          placeholderText="Pili ka muna ng top, ASAWAAAA"
        />
        <GarmentSlot
          item={bottom}
          label="Bottom"
          className="uk-board-slot--bottom"
          placeholderText="Bottom"
        />
        {finalTouch ? (
          <GarmentSlot
            item={finalTouch}
            label="Final touch"
            className="uk-board-slot--shoe"
            placeholderText="Final touch"
          />
        ) : null}
      </div>

      {palette ? (
        <div className="uk-lookboard-palette">
          <div className="uk-swatch-row" aria-hidden="true">
            {palette.colors.map(color => (
              <span
                key={color.label}
                className="uk-swatch-dot"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
          <span>Matching palette: {palette.name}</span>
        </div>
      ) : null}
    </div>
  );
}

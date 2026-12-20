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

export default function LookboardPreview({
  selection,
  resolved,
  subject = 'chico',
  variant = 'studio',
}) {
  const isChica = subject === 'chica';
  const top = isChica ? resolved.chica.top : resolved.top;
  const bottom = isChica ? resolved.chica.bottom : resolved.bottom;
  const finalTouch = isChica ? resolved.chica.finalTouch : resolved.finalTouch;
  const isOnePiece = isChica && resolved.chica.isOnePiece;
  const palette = resolved.palette;

  const pieceCount = [top, bottom, finalTouch].filter(Boolean).length;
  const layoutClass =
    pieceCount === 1
      ? 'is-one-piece'
      : !bottom || !finalTouch
        ? 'is-two-piece'
        : '';

  const eyebrow = isChica ? 'Para kay Chica' : 'Styled by Chica';
  const topRole = isChica ? (isOnePiece ? 'Dress' : 'Top') : 'Top';
  const finalRole = isChica ? 'Shoes & Bag' : 'Final touch';
  const topPlaceholder = isChica
    ? 'Pili ka ng top o dress mo, ASAWAAAA'
    : 'Pili ka muna ng top, ASAWAAAA';

  return (
    <div
      className={`uk-lookboard uk-lookboard--${variant} ${layoutClass}${isChica ? ' is-chica' : ''}${top?.isSquare ? ' has-square-top' : ''}`}
      role="region"
      aria-label={`${isChica ? "Chica's" : "Chico's"} outfit preview: ${describeOutfit(selection)}`}
    >
      <div className="uk-lookboard-head">
        <span className="uk-lookboard-eyebrow">{eyebrow}</span>
        <span className="uk-lookboard-meta">
          {pieceCount} {pieceCount === 1 ? 'piece' : 'pieces'}
          {palette ? ` · ${palette.name}` : ''}
        </span>
      </div>

      <div className="uk-board-grid">
        <GarmentSlot
          item={top}
          label={topRole}
          className="uk-board-slot--top"
          placeholderText={topPlaceholder}
        />
        {bottom ? (
          <GarmentSlot
            item={bottom}
            label="Bottom"
            className="uk-board-slot--bottom"
            placeholderText="Bottom"
          />
        ) : null}
        {finalTouch ? (
          <GarmentSlot
            item={finalTouch}
            label={finalRole}
            className="uk-board-slot--shoe"
            placeholderText={finalRole}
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

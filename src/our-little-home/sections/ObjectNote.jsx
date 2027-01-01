export function ObjectNote({ activeObject, roomLabel, assetErrors, onImageError }) {
  return (
    <div
      className={`olh-object-note${activeObject ? ' is-filled' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {activeObject ? (
        <div key={activeObject.id} className="olh-object-note__body">
          <div className="olh-object-note__head">
            <span className="olh-object-note__dot" aria-hidden="true" />
            <p className="olh-object-note__eyebrow">
              {roomLabel} · {activeObject.label}
            </p>
          </div>
          <p className="olh-object-note__text">{activeObject.note}</p>
          {activeObject.caption ? (
            <p className="olh-object-note__caption">{activeObject.caption}</p>
          ) : null}
          {activeObject.media && !assetErrors[activeObject.id] ? (
            <figure className="olh-object-note__figure">
              <img
                src={activeObject.media.src}
                alt={activeObject.media.alt}
                width={activeObject.media.width}
                height={activeObject.media.height}
                loading="lazy"
                decoding="async"
                onError={() => onImageError(activeObject.id)}
              />
              <figcaption>
                Matthew 19:26 (Chico) · Philippians 4:13 (Chica)
              </figcaption>
            </figure>
          ) : null}
        </div>
      ) : (
        <p className="olh-object-note__placeholder">
          Tap one of the details below the photo to read a little note I left in this room.
        </p>
      )}
    </div>
  );
}

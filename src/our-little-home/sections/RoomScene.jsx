export function RoomScene({ room, activeObjectId, hasError, onImageError, onToggleObject }) {
  return (
    <div className="olh-scene">
      <div className={`olh-scene__frame olh-scene__frame--${room.fallbackTone}${hasError ? ' is-fallback' : ''}`}>
        {!hasError ? (
          <img
            key={room.id}
            className="olh-scene__img"
            src={room.image.src}
            srcSet={room.image.srcSet}
            sizes={room.image.sizes}
            width={room.image.width}
            height={room.image.height}
            alt={room.image.alt}
            loading="lazy"
            decoding="async"
            onError={() => onImageError(room.image.key)}
          />
        ) : (
          <div className="olh-img-fallback" role="img" aria-label={room.image.alt}>
            <span className="olh-img-fallback__eyebrow">An imagined space</span>
            <span className="olh-img-fallback__title">{room.sceneTitle}</span>
            <span className="olh-img-fallback__sub">{room.mood}</span>
          </div>
        )}
      </div>

      <div className="olh-object-controls" role="group" aria-label={`Details in ${room.label}`}>
        <p className="olh-object-controls__hint">Little things inside</p>
        <div className="olh-object-controls__list">
          {room.objects.map(item => {
            const selected = activeObjectId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`olh-object-btn${selected ? ' is-active' : ''}`}
                aria-pressed={selected}
                onClick={() => onToggleObject(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

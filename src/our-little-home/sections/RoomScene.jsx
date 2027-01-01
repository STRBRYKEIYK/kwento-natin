export function RoomScene({ room, totalRooms, roomIndex, activeObjectId, hasError, onImageError, onToggleObject }) {
  const plateNum = room.number || String(roomIndex + 1).padStart(2, '0');
  const totalNum = String(totalRooms).padStart(2, '0');

  return (
    <div className="olh-scene">
      <div className="olh-plate olh-plate--room">
        <div className={`olh-scene__frame olh-scene__frame--${room.fallbackTone}${hasError ? ' is-fallback' : ''}`}>
          {!hasError ? (
            <>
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
              <div className="olh-hotspots" aria-hidden="false">
                {room.objects.map(item => {
                  if (!item.hotspot) return null;
                  const selected = activeObjectId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`olh-hotspot${selected ? ' is-active' : ''}`}
                      style={{ left: `${item.hotspot.x}%`, top: `${item.hotspot.y}%` }}
                      aria-label={`Inspect ${item.label} in the room`}
                      aria-pressed={selected}
                      onClick={() => onToggleObject(item.id)}
                    >
                      <span className="olh-hotspot__ring" aria-hidden="true" />
                      <span className="olh-hotspot__dot" aria-hidden="true" />
                      <span className="olh-hotspot__tip" aria-hidden="true">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="olh-img-fallback" role="img" aria-label={room.image.alt}>
              <span className="olh-img-fallback__eyebrow">An imagined space</span>
              <span className="olh-img-fallback__title">{room.sceneTitle}</span>
              <span className="olh-img-fallback__sub">{room.mood}</span>
            </div>
          )}
        </div>

        <div className="olh-plate__caption-strip">
          <span>
            Room {plateNum} / {totalNum}
          </span>
          <span>An imagined space · Lord willing</span>
        </div>
      </div>

      <div className="olh-object-controls" role="group" aria-label={`Details in ${room.label}`}>
        <p className="olh-object-controls__hint">Tap a glowing dot or pick a detail below</p>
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
                <span className="olh-object-btn__dot" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

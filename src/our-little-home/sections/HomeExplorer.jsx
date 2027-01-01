import { HOME_CONTENT } from '../homeContent.js';
import { RoomScene } from './RoomScene.jsx';
import { ObjectNote } from './ObjectNote.jsx';

export function HomeExplorer({
  rooms,
  activeRoom,
  activeRoomId,
  activeObject,
  activeObjectId,
  assetErrors,
  onSelectRoom,
  onPrevRoom,
  onNextRoom,
  onToggleObject,
  onImageError,
  onScrollTo,
}) {
  const { house } = HOME_CONTENT;
  const activeIndex = Math.max(
    0,
    rooms.findIndex(room => room.id === activeRoomId),
  );

  return (
    <section id={house.sectionId} className="olh-section olh-house" aria-labelledby="olh-house-heading">
      <div className="olh-container">
        <header className="olh-section-head olh-house__head">
          <p className="olh-label">{house.badge}</p>
          <h2 id="olh-house-heading" className="olh-h2">
            {house.heading}
          </h2>
          <p className="olh-house__subtitle">{house.subtitle}</p>
          <p className="olh-house__disclosure">{house.disclosure}</p>
        </header>

        <nav className="olh-room-nav" aria-label="Choose a room to explore">
          <div className="olh-room-nav__list">
            {rooms.map((room, index) => {
              const selected = room.id === activeRoomId;
              const num = room.number || String(index + 1).padStart(2, '0');
              return (
                <button
                  key={room.id}
                  type="button"
                  className={`olh-room-btn${selected ? ' is-active' : ''}`}
                  aria-pressed={selected}
                  onClick={() => onSelectRoom(room.id)}
                >
                  <span className="olh-room-btn__num" aria-hidden="true">
                    {num}
                  </span>
                  <span>{room.label}</span>
                </button>
              );
            })}
          </div>
          <div className="olh-room-nav__arrows">
            <button
              type="button"
              className="olh-arrow-btn"
              onClick={onPrevRoom}
              aria-label="Previous room"
            >
              ← Prev
            </button>
            <button
              type="button"
              className="olh-arrow-btn"
              onClick={onNextRoom}
              aria-label="Next room"
            >
              Next →
            </button>
          </div>
        </nav>

        <div
          className="olh-room-region"
          role="region"
          aria-labelledby="olh-active-room-title"
        >
          <RoomScene
            room={activeRoom}
            totalRooms={rooms.length}
            roomIndex={activeIndex}
            activeObjectId={activeObjectId}
            hasError={Boolean(assetErrors[activeRoom.image.key])}
            onImageError={onImageError}
            onToggleObject={onToggleObject}
          />

          <div key={activeRoom.id} className="olh-room-copy">
            <p className="olh-room-copy__label">
              {activeRoom.number || String(activeIndex + 1).padStart(2, '0')} · An imagined space · Lord willing
            </p>
            <h3 id="olh-active-room-title" className="olh-room-copy__title">
              {activeRoom.sceneTitle}
            </h3>
            <p className="olh-room-copy__mood">{activeRoom.mood}</p>

            <ObjectNote
              activeObject={activeObject}
              roomLabel={activeRoom.label}
              assetErrors={assetErrors}
              onImageError={onImageError}
            />

            <div className="olh-prose olh-room-copy__letter">
              {activeRoom.letter.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {activeRoom.scriptureNote ? (
              <aside className="olh-scripture" aria-label="Scripture references">
                <p className="olh-scripture__refs">
                  {activeRoom.scriptureNote.references.join(' · ')}
                </p>
                <p className="olh-scripture__text">{activeRoom.scriptureNote.reflection}</p>
              </aside>
            ) : null}

            <div className="olh-room-copy__footer">
              <a
                href="#letter"
                className="olh-text-link"
                onClick={e => {
                  e.preventDefault();
                  onScrollTo('letter');
                }}
              >
                Read the letter →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

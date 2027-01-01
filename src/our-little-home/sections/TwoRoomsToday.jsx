import { HOME_CONTENT } from '../homeContent.js';

export function TwoRoomsToday({ assetErrors, onImageError }) {
  const { today } = HOME_CONTENT;

  return (
    <section id={today.sectionId} className="olh-section olh-today" aria-labelledby="olh-today-heading">
      <div className="olh-container">
        <header className="olh-section-head">
          <p className="olh-label">{today.badge}</p>
          <h2 id="olh-today-heading" className="olh-h2">
            {today.heading}
          </h2>
        </header>

        <figure className="olh-today__figure">
          <div className="olh-today__grid">
            {today.rooms.map(room => {
              const failed = Boolean(assetErrors[room.image.key]);
              return (
                <div key={room.id} className="olh-today__card">
                  <div className={`olh-today__frame${failed ? ' is-fallback' : ''}`}>
                    {!failed ? (
                      <img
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
                        <span className="olh-img-fallback__title">{room.label}</span>
                        <span className="olh-img-fallback__sub">An imagined little scene</span>
                      </div>
                    )}
                  </div>
                  <div className="olh-today__meta">
                    <h3 className="olh-h3">{room.label}</h3>
                    <p className="olh-today__detail">{room.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <figcaption className="olh-today__caption">{today.sharedCaption}</figcaption>
        </figure>

        <div className="olh-prose olh-today__prose">
          {today.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        <aside className="olh-day-notes" aria-labelledby="olh-day-notes-heading">
          <p id="olh-day-notes-heading" className="olh-day-notes__title">
            {today.notesHeading}
          </p>
          <ul className="olh-day-notes__list">
            {today.notes.map(note => (
              <li key={note.id} className="olh-day-notes__item">
                <p className="olh-day-notes__quote">{note.text}</p>
                <p className="olh-day-notes__source">{note.source}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

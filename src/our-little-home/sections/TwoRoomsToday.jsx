import { motion } from 'framer-motion';
import { HOME_CONTENT } from '../homeContent.js';

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.18 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
};

export function TwoRoomsToday({ assetErrors, onImageError }) {
  const { today } = HOME_CONTENT;

  return (
    <section id={today.sectionId} className="olh-section olh-today" aria-labelledby="olh-today-heading">
      <div className="olh-container">
        <motion.header className="olh-section-head olh-today__head" {...REVEAL_PROPS}>
          <p className="olh-label">{today.badge}</p>
          <h2 id="olh-today-heading" className="olh-h2">
            {today.heading}
          </h2>
        </motion.header>

        <figure className="olh-today__figure">
          <div className="olh-today__grid">
            {today.rooms.map((room, index) => {
              const failed = Boolean(assetErrors[room.image.key]);
              return (
                <motion.div
                  key={room.id}
                  className={`olh-today__card${index === 1 ? ' is-offset' : ''}`}
                  {...REVEAL_PROPS}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="olh-plate">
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
                    <div className="olh-plate__foot">
                      <h3 className="olh-h3">{room.label}</h3>
                      {room.timeStamp ? (
                        <span className="olh-plate__stamp">{room.timeStamp}</span>
                      ) : null}
                    </div>
                    <p className="olh-today__detail">{room.detail}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="olh-today__caption-row">
            <span className="olh-today__rule" aria-hidden="true" />
            <figcaption className="olh-today__caption">{today.sharedCaption}</figcaption>
            <span className="olh-today__rule" aria-hidden="true" />
          </div>
        </figure>

        <div className="olh-today__editorial">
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
              {today.notes.map((note, idx) => (
                <li
                  key={note.id}
                  className={`olh-day-notes__item${idx === 0 ? ' is-rose' : ' is-sage'}`}
                >
                  <p className="olh-day-notes__quote">{note.text}</p>
                  <p className="olh-day-notes__source">{note.source}</p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

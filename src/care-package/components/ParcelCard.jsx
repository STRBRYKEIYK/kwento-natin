import { motion } from 'framer-motion';

export function ParcelCard({ chapter, index, isOpened, onOpen }) {
  const photoCount = chapter.photos.length;
  const coverPhoto = chapter.photos[0] || null;

  return (
    <motion.article
      className={`cp-parcel-card${chapter.isNamesake ? ' is-namesake' : ''}${isOpened ? ' is-opened' : ''}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.04, 0.24) }}
    >
      <button
        type="button"
        className="cp-parcel-trigger"
        onClick={() => onOpen(chapter.id)}
        aria-label={`Open parcel ${chapter.number}: ${chapter.title} (${chapter.dateLabel})`}
      >
        <div className="cp-parcel-lid" aria-hidden="true">
          <span className="cp-parcel-tape" />
          <span className="cp-parcel-ribbon" />
          <span className="cp-parcel-no">NO. {chapter.number}</span>
          <span className="cp-parcel-stamp">{chapter.stamp}</span>
        </div>

        <div className="cp-parcel-body">
          <div className="cp-parcel-meta-row">
            <span className="cp-parcel-kind">{chapter.kindLabel}</span>
            {isOpened ? (
              <span className="cp-opened-badge">Opened ✓</span>
            ) : (
              <span className="cp-unbox-hint">Tap to unbox</span>
            )}
          </div>

          <div className="cp-parcel-preview">
            {coverPhoto ? (
              <div className="cp-mini-polaroid">
                <img
                  src={coverPhoto.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                {photoCount > 1 && (
                  <span className="cp-photo-count">+{photoCount - 1}</span>
                )}
              </div>
            ) : (
              <div className="cp-mini-placeholder" aria-hidden="true">
                <span>Memory Note</span>
              </div>
            )}

            <div className="cp-parcel-copy">
              <p className="cp-parcel-date">{chapter.dateLabel}</p>
              <h3 className="cp-parcel-title">{chapter.title}</h3>
              <p className="cp-parcel-sub">{chapter.subtitle}</p>
            </div>
          </div>

          {chapter.isNamesake && (
            <p className="cp-namesake-ribbon">
              ★ The moment our collection got its name: “ALAGANG CHICOOOO”
            </p>
          )}
        </div>
      </button>
    </motion.article>
  );
}

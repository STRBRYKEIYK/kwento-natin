import { useState } from 'react';
import { PRAYER_CORNER, VOICE_RECORDINGS } from '../content/manifest.js';
import { AudioBar } from './AudioBar.jsx';

export function PrayerCorner({ audio, onClose }) {
  const [selectedId, setSelectedId] = useState(PRAYER_CORNER.scriptures[0].id);
  const current =
    PRAYER_CORNER.scriptures.find((item) => item.id === selectedId) ||
    PRAYER_CORNER.scriptures[0];

  return (
    <div className="dla-panel-body dla-prayer">
      <p className="dla-kicker">BIBLIYA · PANALANGIN</p>
      <h2 id="dla-panel-title" className="dla-panel-title">
        {PRAYER_CORNER.title}
      </h2>
      <p className="dla-muted-note">{PRAYER_CORNER.subtitle}</p>

      <div className="dla-bible-spread">
        <div className="dla-scripture-tabs" role="tablist" aria-label="Mga talata sa Bibliya">
          {PRAYER_CORNER.scriptures.map((verse) => {
            const active = verse.id === current.id;
            return (
              <button
                key={verse.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`dla-scripture-tab${active ? ' is-active' : ''}`}
                onClick={() => setSelectedId(verse.id)}
              >
                {verse.reference}
              </button>
            );
          })}
        </div>

        <article className="dla-bible-page" role="tabpanel" aria-label={current.reference}>
          <div className="dla-bible-meta">
            <span className="dla-bible-ref">{current.reference}</span>
            <span className="dla-bible-badge">{current.labelType}</span>
          </div>
          <h3 className="dla-bible-theme">{current.theme}</h3>
          <p className="dla-bible-text">{current.text}</p>
          <p className="dla-bible-note">{current.note}</p>
        </article>

        <p className="dla-colophon">{PRAYER_CORNER.colophon}</p>
      </div>

      <section className="dla-prayer-card" aria-labelledby="dla-prayer-heading">
        <h3 id="dla-prayer-heading" className="dla-prayer-heading">
          {PRAYER_CORNER.prayerHeading}
        </h3>
        <p className="dla-prayer-text">{PRAYER_CORNER.prayerText}</p>
        <AudioBar recording={VOICE_RECORDINGS.prayer} audio={audio} />
      </section>

      <div className="dla-panel-footer">
        <button type="button" className="dla-btn dla-btn--ghost" onClick={onClose}>
          Balik sa room
        </button>
      </div>
    </div>
  );
}

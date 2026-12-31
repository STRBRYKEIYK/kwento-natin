import { ASSETS } from '../config/experienceConfig.js';
import { ACT_IX_PRAYER } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';

export function PrayerScene() {
  const { scrollToAct } = useExperience();

  return (
    <section id="ny27-act-9" className="ny27-act ny27-act-prayer" aria-labelledby="ny27-prayer-heading">
      <div className="ny27-prayer__rays" aria-hidden="true" />
      <div className="ny27-container">
        <div className="ny27-section-head">
          <p className="ny27-eyebrow">{ACT_IX_PRAYER.eyebrow}</p>
          <h2 id="ny27-prayer-heading" className="ny27-heading">
            {ACT_IX_PRAYER.title}
          </h2>
        </div>

        <div className="ny27-prayer__layout">
          <div className="ny27-prayer__media">
            <figure className="ny27-prayer__frame">
              <img
                src={ASSETS.futurePrayerLamp}
                alt="An open Bible beside a warm lamp in quiet early-morning light"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <figure className="ny27-prayer__bracelets">
              <img
                src={ASSETS.braceletsWood}
                alt="Our matching Scripture bracelets resting side by side"
                loading="lazy"
                decoding="async"
              />
              <figcaption>CHICOOOO · Matthew 19:26 &nbsp;|&nbsp; CHICAAAA · Philippians 4:13</figcaption>
            </figure>
          </div>

          <div className="ny27-prayer__text">
            {ACT_IX_PRAYER.paragraphs.map(line => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>

        <div className="ny27-scriptures" aria-label="Scripture passages">
          {ACT_IX_PRAYER.scriptures.map(item => (
            <blockquote key={item.ref} className="ny27-scripture-card">
              <p className="ny27-scripture-card__text">{item.text}</p>
              <footer className="ny27-scripture-card__ref">
                <span>{item.ref} · NASB 2020</span>
                {item.note ? <span className="ny27-scripture-card__note">{item.note}</span> : null}
              </footer>
            </blockquote>
          ))}
        </div>

        <p className="ny27-scripture-colophon">{ACT_IX_PRAYER.colophon}</p>

        <div className="ny27-section-cta">
          <button type="button" className="ny27-btn ny27-btn--gold" onClick={() => scrollToAct('act-10')}>
            Step into the first sunrise →
          </button>
        </div>
      </div>
    </section>
  );
}

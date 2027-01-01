import { HOME_CONTENT } from '../homeContent.js';

export function PrayerCorner() {
  const { prayerSection } = HOME_CONTENT;

  return (
    <section
      id={prayerSection.sectionId}
      className="olh-section olh-prayer"
      aria-labelledby="olh-prayer-heading"
    >
      <div className="olh-container olh-container--narrow">
        <div className="olh-prayer__card">
          <div className="olh-prayer__ornament" aria-hidden="true">
            <span />
          </div>
          <p className="olh-label">{prayerSection.eyebrow}</p>
          <h2 id="olh-prayer-heading" className="olh-h2 olh-prayer__heading">
            {prayerSection.heading}
          </h2>
          <div className="olh-prose olh-prayer__text">
            {prayerSection.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={idx === prayerSection.paragraphs.length - 1 ? 'olh-prayer__amen' : undefined}
              >
                {paragraph}
              </p>
            ))}
          </div>
          <div className="olh-prayer__ornament" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}

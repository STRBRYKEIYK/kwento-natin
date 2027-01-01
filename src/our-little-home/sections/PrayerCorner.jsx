import { motion } from 'framer-motion';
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
        <motion.div
          className="olh-prayer__sanctuary"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="olh-prayer__card">
            <div className="olh-prayer__sprig" aria-hidden="true">
              <svg viewBox="0 0 88 28" width="76" height="24" fill="none">
                <line x1="2" y1="14" x2="32" y2="14" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
                <line x1="56" y1="14" x2="86" y2="14" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
                <path d="M44 22V6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M44 16C40 16 37 13 37 9C41 9 44 12 44 16Z" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
                <path d="M44 14C48 14 51 11 51 7C47 7 44 10 44 14Z" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
              </svg>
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
        </motion.div>
      </div>
    </section>
  );
}

import { motion } from 'framer-motion';
import { BackLink } from '../../library/BackLink.jsx';
import { libraryHref } from '../../pages/libraryData.js';
import { ARRIVAL_COPY } from '../content/chapters.js';

export function ArrivalParcel({ onOpen, opening }) {
  return (
    <section className="cp-arrival" aria-labelledby="cp-arrival-title">
      <div className="cp-arrival-topbar">
        <BackLink to={libraryHref('/care-package')} label="Library" />
        <span className="cp-stamp-pill">11:11 PM SPECIAL</span>
      </div>

      <motion.div
        className="cp-arrival-inner"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="cp-eyebrow">{ARRIVAL_COPY.eyebrow}</p>
        <h1 id="cp-arrival-title" className="cp-hero-title">
          {ARRIVAL_COPY.title}
        </h1>
        <p className="cp-hero-sub">{ARRIVAL_COPY.subtitle}</p>
        <p className="cp-hero-tagline">{ARRIVAL_COPY.tagline}</p>

        <div className={`cp-parcel-stage${opening ? ' is-opening' : ''}`}>
          <button
            type="button"
            className="cp-sealed-box"
            onClick={onOpen}
            disabled={opening}
            aria-label="Buksan ang archive ng Alagang Chicooo"
          >
            <span className="cp-box-flap cp-box-flap--left" aria-hidden="true" />
            <span className="cp-box-flap cp-box-flap--right" aria-hidden="true" />
            <span className="cp-box-tape" aria-hidden="true" />
            <span className="cp-box-ribbon-v" aria-hidden="true" />
            <span className="cp-box-ribbon-h" aria-hidden="true" />

            <span className="cp-shipping-tag">
              <span className="cp-tag-to">TO:</span>
              <span className="cp-tag-name">{ARRIVAL_COPY.parcelLabel}</span>
              <span className="cp-tag-note">Oct – Dec 2026 · 8 Memories + 1 Sealed</span>
            </span>

            <span className="cp-wax-seal" aria-hidden="true">
              <span className="cp-wax-ring">11:11</span>
            </span>

            <span className="cp-open-pill">
              {opening ? 'Opening parcels...' : ARRIVAL_COPY.openCta}
            </span>
          </button>
        </div>

        <blockquote className="cp-arrival-dedication">
          “{ARRIVAL_COPY.dedication}”
        </blockquote>
        <p className="cp-arrival-intro">{ARRIVAL_COPY.intro}</p>
      </motion.div>
    </section>
  );
}

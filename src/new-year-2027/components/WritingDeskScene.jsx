import { ASSETS } from '../config/experienceConfig.js';

/**
 * The quiet wooden writing desk beneath the window.
 * Act I (mode="midnight"): lamp, sealed envelope, analog clock, scattered Polaroids, single tulip.
 * Act X (mode="sunrise"): exact same desk at sunrise, now holding the opened 2026 & 2027 letters,
 * the hardcover book, both capybaras (CHICOOOBARA & CHICAAABARAAA), lamp, and single tulip.
 */
export function WritingDeskScene({ mode = 'midnight', focused = false, onOpenEnvelope }) {
  const isSunrise = mode === 'sunrise';

  return (
    <div className={`ny27-desk-wrap ${isSunrise ? 'is-sunrise' : 'is-midnight'} ${focused ? 'is-focused' : ''}`}>
      <div className="ny27-desk__glow" aria-hidden="true" />
      <div className="ny27-desk__surface">
        {/* Warm desk lamp */}
        <div className="ny27-desk-lamp" aria-hidden="true">
          <div className="ny27-desk-lamp__halo" />
          <div className="ny27-desk-lamp__shade" />
          <div className="ny27-desk-lamp__stem" />
          <div className="ny27-desk-lamp__base" />
        </div>

        {/* Single tulip in a glass bud vase */}
        <div className="ny27-desk-tulip" aria-hidden="true">
          <svg viewBox="0 0 64 110" className="ny27-desk-tulip__svg">
            <path d="M32 70 C31 54 32 42 33 28" stroke="#4d7a5b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M31 58 C20 52 16 42 18 34 C24 38 28 45 31 52" fill="#3f6b4e" opacity="0.9" />
            <path d="M33 52 C43 47 47 39 46 31 C40 36 36 42 33 48" fill="#4f805f" opacity="0.9" />
            <path d="M33 32 C22 28 21 15 27 8 C30 14 31 19 33 24 C35 19 36 14 39 8 C45 15 44 28 33 32 Z" fill="#c98b96" />
            <path d="M33 32 C26 24 26 14 33 6 C40 14 40 24 33 32 Z" fill="#e2a5af" opacity="0.92" />
            <path d="M23 70 L41 70 L39 102 C39 104 37 105 32 105 C27 105 25 104 25 102 Z" fill="rgba(255,241,214,0.16)" stroke="rgba(255,241,214,0.42)" strokeWidth="1.2" />
            <path d="M26 84 L38 84 L37 101 C37 102 35 103 32 103 C29 103 27 102 27 101 Z" fill="rgba(233,190,131,0.14)" />
          </svg>
        </div>

        {!isSunrise ? (
          <>
            {/* Small antique desk clock displaying 11:11 */}
            <div className="ny27-desk-clock" aria-hidden="true">
              <div className="ny27-desk-clock__face">
                <span className="ny27-desk-clock__hand ny27-desk-clock__hand--h" />
                <span className="ny27-desk-clock__hand ny27-desk-clock__hand--m" />
                <span className="ny27-desk-clock__dot" />
              </div>
              <span className="ny27-desk-clock__time">11:11</span>
            </div>

            {/* Scattered real mini Polaroids */}
            <div className="ny27-desk-polaroids" aria-hidden="true">
              <figure className="ny27-mini-polaroid ny27-mini-polaroid--a">
                <img src={ASSETS.binondo} alt="" loading="eager" decoding="async" />
              </figure>
              <figure className="ny27-mini-polaroid ny27-mini-polaroid--b">
                <img src={ASSETS.sMaisonA0} alt="" loading="eager" decoding="async" />
              </figure>
            </div>

            {/* Sealed envelope centerpiece */}
            <button
              type="button"
              className="ny27-desk-envelope"
              onClick={onOpenEnvelope}
              aria-label="Open sealed letter envelope to begin our story"
            >
              <span className="ny27-desk-envelope__flap" aria-hidden="true" />
              <span className="ny27-desk-envelope__seal" aria-hidden="true">♡</span>
              <span className="ny27-desk-envelope__label">For CHICAAAA</span>
            </button>
          </>
        ) : (
          <>
            {/* Opened 2026 & 2027 letters resting together */}
            <div className="ny27-desk-letter ny27-desk-letter--2026" aria-label="Opened 2026 letter">
              <span className="ny27-desk-letter__tag">2026</span>
              <span className="ny27-desk-letter__lines" aria-hidden="true" />
            </div>
            <div className="ny27-desk-letter ny27-desk-letter--2027" aria-label="Opened 2027 letter">
              <span className="ny27-desk-letter__tag">2027</span>
              <span className="ny27-desk-letter__lines" aria-hidden="true" />
            </div>

            {/* Hardcover book: The Days We Have Yet to Remember */}
            <div className="ny27-desk-book" aria-label="The Days We Have Yet to Remember hardcover book">
              <span className="ny27-desk-book__title">365</span>
              <span className="ny27-desk-book__ribbon" aria-hidden="true" />
            </div>

            {/* Both capybaras side by side — strict ownership labels */}
            <div className="ny27-desk-capybaras" aria-label="CHICOOOBARA and CHICAAABARAAA sitting together">
              <div className="ny27-desk-capy">
                <span className="ny27-desk-capy__body" aria-hidden="true">
                  <span className="ny27-desk-capy__ear" />
                  <span className="ny27-desk-capy__ear ny27-desk-capy__ear--r" />
                  <span className="ny27-desk-capy__snout" />
                </span>
                <span className="ny27-desk-capy__name">CHICOOOBARA</span>
              </div>
              <div className="ny27-desk-capy">
                <span className="ny27-desk-capy__body" aria-hidden="true">
                  <span className="ny27-desk-capy__ear" />
                  <span className="ny27-desk-capy__ear ny27-desk-capy__ear--r" />
                  <span className="ny27-desk-capy__snout" />
                </span>
                <span className="ny27-desk-capy__name">CHICAAABARAAA</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

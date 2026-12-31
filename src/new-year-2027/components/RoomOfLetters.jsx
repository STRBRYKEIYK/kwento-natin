import { useState } from 'react';
import { ASSETS } from '../config/experienceConfig.js';
import { ACT_IV_LETTERS } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { InteractiveEnvelope } from './InteractiveEnvelope.jsx';
import { LetterReader } from './LetterReader.jsx';

export function RoomOfLetters() {
  const { readLetters, markLetterRead, setIsReadingLetter, scrollToAct, audio } = useExperience();
  const [openLetterId, setOpenLetterId] = useState(null);

  const openLetter = ACT_IV_LETTERS.find(l => l.id === openLetterId) || null;

  const handleOpen = letter => {
    audio.playPaperSound();
    markLetterRead(letter.id);
    setOpenLetterId(letter.id);
    setIsReadingLetter(true);
  };

  const handleClose = () => {
    setOpenLetterId(null);
    setIsReadingLetter(false);
  };

  return (
    <section id="ny27-act-4" className="ny27-act ny27-act-letters" aria-labelledby="ny27-letters-heading">
      {/* Curved catenary fairy-light garland */}
      <div className="ny27-garland" aria-hidden="true">
        <svg viewBox="0 0 1200 72" preserveAspectRatio="none" className="ny27-garland__svg">
          <path d="M-20 8 Q300 70 600 18 Q900 70 1220 8" fill="none" stroke="rgba(233,190,131,0.34)" strokeWidth="1.4" />
          {[
            [60, 22], [150, 34], [240, 42], [330, 42], [420, 36], [510, 26],
            [600, 19], [690, 26], [780, 36], [870, 42], [960, 42], [1050, 34], [1140, 22],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy + 6} r="14" fill="rgba(255,216,163,0.16)" />
              <circle cx={cx} cy={cy + 6} r="4.2" fill="#ffe7bc" />
              <rect x={cx - 2} y={cy} width="4" height="3.5" rx="1" fill="#8b6633" />
            </g>
          ))}
        </svg>
      </div>

      <div className="ny27-container">
        <div className="ny27-section-head">
          <p className="ny27-eyebrow">Act IV · Words to Carry Into 2027</p>
          <h2 id="ny27-letters-heading" className="ny27-heading">
            The Room of Letters
          </h2>
          <p className="ny27-lead">
            Five envelopes hung beside our memories — open each one gently, at your own pace.
          </p>
          <p className="ny27-progress-meta">
            {readLetters.length} of {ACT_IV_LETTERS.length} letters opened
          </p>
        </div>

        {/* Corkboard accent with pinned real Polaroids */}
        <div className="ny27-corkboard" aria-label="Memory corkboard">
          <div className="ny27-corkboard__pins" aria-hidden="true">
            <figure className="ny27-pinned-photo ny27-pinned-photo--a">
              <img src={ASSETS.photoboothStrip} alt="" loading="lazy" decoding="async" />
            </figure>
            <figure className="ny27-pinned-photo ny27-pinned-photo--b">
              <img src={ASSETS.lettersPinned} alt="" loading="lazy" decoding="async" />
            </figure>
            <figure className="ny27-pinned-photo ny27-pinned-photo--c">
              <img src={ASSETS.braceletsWood} alt="" loading="lazy" decoding="async" />
            </figure>
          </div>
          <div className="ny27-candle" aria-hidden="true">
            <span className="ny27-candle__glow" />
            <span className="ny27-candle__flame" />
            <span className="ny27-candle__wax" />
          </div>
        </div>

        {/* Five individually openable envelopes */}
        <div className="ny27-envelopes-grid">
          {ACT_IV_LETTERS.map(letter => (
            <InteractiveEnvelope
              key={letter.id}
              number={letter.number}
              title={letter.title}
              subtitle={letter.subtitle}
              stamp={letter.stamp}
              featured={Boolean(letter.featured)}
              isRead={readLetters.includes(letter.id)}
              onOpen={() => handleOpen(letter)}
            />
          ))}
        </div>

        <div className="ny27-section-cta">
          <button type="button" className="ny27-btn ny27-btn--gold" onClick={() => scrollToAct('act-5')}>
            Approach midnight →
          </button>
        </div>
      </div>

      {openLetter ? (
        <LetterReader
          eyebrow={`Letter ${openLetter.number} · ${openLetter.stamp}`}
          title={openLetter.title}
          salutation={openLetter.salutation}
          paragraphs={openLetter.paragraphs}
          closing={openLetter.closing}
          signature={openLetter.signature}
          featured={Boolean(openLetter.featured)}
          onClose={handleClose}
        />
      ) : null}
    </section>
  );
}

import { ACT_VII_NEW_YEAR_LETTER } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { LetterReader } from './LetterReader.jsx';

export function NewYearLetter() {
  const {
    isUnlocked,
    hasOpenedNewYearLetter,
    setHasOpenedNewYearLetter,
    setIsReadingLetter,
    scrollToAct,
    audio,
  } = useExperience();

  const handleOpen = () => {
    if (!isUnlocked) return;
    audio.playPaperSound();
    setHasOpenedNewYearLetter(true);
    setIsReadingLetter(true);
  };

  const handleClose = () => {
    setHasOpenedNewYearLetter(false);
    setIsReadingLetter(false);
  };

  return (
    <section id="ny27-act-7" className="ny27-act ny27-act-ny-letter" aria-labelledby="ny27-ny-letter-heading">
      <div className="ny27-container ny27-ny-letter__inner">
        <p className="ny27-eyebrow">Act VII · {ACT_VII_NEW_YEAR_LETTER.timestamp}</p>
        <h2 id="ny27-ny-letter-heading" className="ny27-heading">
          My First 12:00 Love Letter
        </h2>

        <div className={`ny27-gold-envelope ${isUnlocked ? 'is-unlocked' : 'is-locked'}`}>
          <span className="ny27-gold-envelope__shimmer" aria-hidden="true" />
          <span className="ny27-gold-envelope__border" aria-hidden="true" />
          <div className="ny27-gold-envelope__flap" aria-hidden="true" />
          <div className="ny27-gold-envelope__face">
            <span className="ny27-gold-envelope__stamp">{ACT_VII_NEW_YEAR_LETTER.timestamp}</span>
            <div className="ny27-gold-envelope__seal" aria-hidden="true">♡</div>
            <p className="ny27-gold-envelope__title">
              {isUnlocked ? 'My first love letter of 2027 is yours.' : 'Sealed until 12:00 AM PHT'}
            </p>

            {isUnlocked ? (
              <button type="button" className="ny27-btn ny27-btn--gold ny27-btn--lg" onClick={handleOpen}>
                Break seal & read letter
              </button>
            ) : (
              <p className="ny27-gold-envelope__note">
                Unlocks automatically at January 1, 2027 · 12:00 AM Philippine Standard Time.
              </p>
            )}
          </div>
        </div>

        {isUnlocked ? (
          <div className="ny27-section-cta">
            <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => scrollToAct('act-8')}>
              Turn to 365 unwritten pages →
            </button>
          </div>
        ) : null}
      </div>

      {isUnlocked && hasOpenedNewYearLetter ? (
        <LetterReader
          eyebrow={ACT_VII_NEW_YEAR_LETTER.timestamp}
          title={ACT_VII_NEW_YEAR_LETTER.heading}
          salutation={ACT_VII_NEW_YEAR_LETTER.salutation}
          paragraphs={ACT_VII_NEW_YEAR_LETTER.paragraphs}
          signature={ACT_VII_NEW_YEAR_LETTER.signature}
          featured
          onClose={handleClose}
        />
      ) : null}
    </section>
  );
}

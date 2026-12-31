import { ACT_X_FINALE } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { MidnightWindow } from './MidnightWindow.jsx';
import { WritingDeskScene } from './WritingDeskScene.jsx';

export function SunriseFinale() {
  const { scrollToAct, startCountdownReplay } = useExperience();

  return (
    <section id="ny27-act-10" className="ny27-act ny27-act-sunrise" aria-labelledby="ny27-finale-heading">
      <MidnightWindow mode="sunrise">
        <div className="ny27-sunrise__content">
          <div className="ny27-sunrise__copy">
            <p className="ny27-eyebrow">{ACT_X_FINALE.eyebrow}</p>
            <h2 id="ny27-finale-heading" className="ny27-sunrise__title">
              {ACT_X_FINALE.lines.map(line => (
                <span key={line}>{line}</span>
              ))}
              <strong className="ny27-sunrise__name">{ACT_X_FINALE.highlightName}</strong>
            </h2>

            <p className="ny27-sunrise__greeting">{ACT_X_FINALE.greeting}</p>
            <p className="ny27-sunrise__closing">{ACT_X_FINALE.closing}</p>
            <p className="ny27-sunrise__signature">{ACT_X_FINALE.signature}</p>

            <div className="ny27-sunrise__actions">
              <button type="button" className="ny27-btn ny27-btn--gold" onClick={() => startCountdownReplay(10)}>
                Replay countdown
              </button>
              <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => scrollToAct('act-3')}>
                Revisit our memories
              </button>
              <button type="button" className="ny27-btn ny27-btn--ghost" onClick={() => scrollToAct('act-7')}>
                Read my midnight letter again
              </button>
              <button type="button" className="ny27-btn ny27-btn--link" onClick={() => scrollToAct('act-1')}>
                Return to the beginning
              </button>
            </div>
          </div>

          <div className="ny27-sunrise__desk-slot">
            <WritingDeskScene mode="sunrise" />
          </div>
        </div>
      </MidnightWindow>
    </section>
  );
}

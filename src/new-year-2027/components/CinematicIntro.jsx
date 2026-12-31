import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ACT_I_INTRO } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';
import { MidnightWindow } from './MidnightWindow.jsx';
import { WritingDeskScene } from './WritingDeskScene.jsx';

export function CinematicIntro() {
  const { completeIntro, skipIntro, scrollToAct, audio, performance, introComplete } = useExperience();
  const [stage, setStage] = useState(() => (performance.reducedMotion || introComplete ? 4 : 0));
  const [focusDesk, setFocusDesk] = useState(false);

  // Opening choreography:
  // 0–1.5s fade in darkness | 1.5–3s window & moonlight | 3–4.5s desk lamp | 4.5–6s title & message
  useEffect(() => {
    if (performance.reducedMotion || introComplete) {
      setStage(4);
      return undefined;
    }
    const t1 = window.setTimeout(() => setStage(1), 650);
    const t2 = window.setTimeout(() => setStage(2), 1500);
    const t3 = window.setTimeout(() => setStage(3), 3000);
    const t4 = window.setTimeout(() => setStage(4), 4500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [performance.reducedMotion, introComplete]);

  const handleOpenStory = () => {
    audio.playPaperSound();
    completeIntro();
    if (performance.reducedMotion) {
      scrollToAct('act-2');
      return;
    }
    setFocusDesk(true);
    window.setTimeout(() => {
      setFocusDesk(false);
      scrollToAct('act-2');
    }, 620);
  };

  return (
    <section
      id="ny27-act-1"
      className={`ny27-act ny27-act-intro stage-${stage}`}
      aria-labelledby="ny27-intro-title"
    >
      <MidnightWindow mode="midnight">
        <div className={`ny27-intro__darkveil ${stage >= 1 ? 'is-lifted' : ''}`} aria-hidden="true" />

        {stage < 4 ? (
          <button
            type="button"
            className="ny27-skip-intro"
            onClick={skipIntro}
          >
            Skip intro
          </button>
        ) : null}

        <div className="ny27-intro__content">
          <motion.div
            className="ny27-intro__copy"
            initial={performance.reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: stage >= 4 ? 1 : 0, y: stage >= 4 ? 0 : 18 }}
            transition={{ duration: performance.reducedMotion ? 0 : 1.0, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="ny27-eyebrow">{ACT_I_INTRO.eyebrow}</p>
            <h1 id="ny27-intro-title" className="ny27-intro__title">
              <span>{ACT_I_INTRO.titleLine1}</span>
              <span className="ny27-text-gold">{ACT_I_INTRO.titleLine2}</span>
            </h1>
            <p className="ny27-intro__subtitle">{ACT_I_INTRO.subtitle}</p>

            <div className="ny27-intro__message">
              <p className="ny27-intro__greeting">{ACT_I_INTRO.greeting}</p>
              {ACT_I_INTRO.message.map(line => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="ny27-intro__actions">
              <button
                type="button"
                className="ny27-btn ny27-btn--gold ny27-btn--lg"
                onClick={handleOpenStory}
              >
                {ACT_I_INTRO.cta}
              </button>
              <button
                type="button"
                className="ny27-btn ny27-btn--link"
                onClick={skipIntro}
              >
                Skip to Act II
              </button>
            </div>
          </motion.div>

          <div className={`ny27-intro__desk-slot ${stage >= 3 ? 'is-lit' : ''}`}>
            <WritingDeskScene mode="midnight" focused={focusDesk} onOpenEnvelope={handleOpenStory} />
          </div>
        </div>
      </MidnightWindow>
    </section>
  );
}

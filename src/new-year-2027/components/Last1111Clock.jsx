import { motion } from 'framer-motion';
import { ACT_II_1111 } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';

const HOUR_TICKS = Array.from({ length: 12 }, (_, i) => i * 30);

export function Last1111Clock() {
  const { scrollToAct, audio, performance } = useExperience();

  const handleContinue = () => {
    audio.playPaperSound();
    scrollToAct('act-3');
  };

  return (
    <section id="ny27-act-2" className="ny27-act ny27-act-1111" aria-labelledby="ny27-1111-heading">
      <div className="ny27-container ny27-1111__grid">
        <motion.div
          className="ny27-1111__clock-col"
          initial={performance.reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="ny27-antique-clock" role="img" aria-label="Symbolic antique analog clock displaying 11:11">
            <svg viewBox="0 0 260 260" className="ny27-antique-clock__svg">
              <defs>
                <radialGradient id="ny27-dial-grad" cx="50%" cy="44%" r="54%">
                  <stop offset="0%" stopColor="#faf4e8" />
                  <stop offset="72%" stopColor="#f2e6cf" />
                  <stop offset="100%" stopColor="#dfc9a3" />
                </radialGradient>
                <linearGradient id="ny27-bezel-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffe2b5" />
                  <stop offset="50%" stopColor="#c79a5b" />
                  <stop offset="100%" stopColor="#6f5027" />
                </linearGradient>
              </defs>
              <circle cx="130" cy="130" r="122" fill="url(#ny27-bezel-grad)" />
              <circle cx="130" cy="130" r="112" fill="url(#ny27-dial-grad)" stroke="#8b6633" strokeWidth="1.5" />
              <circle cx="130" cy="130" r="102" fill="none" stroke="rgba(139,102,51,0.34)" strokeWidth="1" />

              {HOUR_TICKS.map(angle => {
                const rad = ((angle - 90) * Math.PI) / 180;
                const major = angle % 90 === 0;
                const x1 = 130 + Math.cos(rad) * (major ? 84 : 89);
                const y1 = 130 + Math.sin(rad) * (major ? 84 : 89);
                const x2 = 130 + Math.cos(rad) * 98;
                const y2 = 130 + Math.sin(rad) * 98;
                return (
                  <line
                    key={angle}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={major ? '#7c5522' : '#a88147'}
                    strokeWidth={major ? 3.2 : 1.8}
                    strokeLinecap="round"
                  />
                );
              })}

              <text x="130" y="64" textAnchor="middle" className="ny27-antique-clock__roman">XII</text>
              <text x="196" y="135" textAnchor="middle" className="ny27-antique-clock__roman">III</text>
              <text x="130" y="206" textAnchor="middle" className="ny27-antique-clock__roman">VI</text>
              <text x="64" y="135" textAnchor="middle" className="ny27-antique-clock__roman">IX</text>

              {/* Hour hand at ~11:11 (335.5° from 12) */}
              <g transform="rotate(335.5 130 130)">
                <line x1="130" y1="138" x2="130" y2="74" stroke="#2c2116" strokeWidth="5.2" strokeLinecap="round" />
              </g>
              {/* Minute hand at 11 minutes (66° from 12) */}
              <g transform="rotate(66 130 130)">
                <line x1="130" y1="142" x2="130" y2="52" stroke="#3c2b1a" strokeWidth="3.6" strokeLinecap="round" />
              </g>
              {/* Delicate champagne second hand resting gracefully */}
              <g transform="rotate(14 130 130)" className="ny27-antique-clock__sec">
                <line x1="130" y1="148" x2="130" y2="44" stroke="#b37b3d" strokeWidth="1.2" strokeLinecap="round" />
              </g>
              <circle cx="130" cy="130" r="6" fill="#7c5522" />
              <circle cx="130" cy="130" r="2.6" fill="#fff1d6" />
            </svg>
          </div>
          <p className="ny27-clock-caption">
            <span className="ny27-clock-caption__num">11:11 PM</span>
            <span>Symbolic Clock · Our Tradition</span>
          </p>
        </motion.div>

        <motion.div
          className="ny27-1111__note-col"
          initial={performance.reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="ny27-eyebrow">{ACT_II_1111.eyebrow}</p>
          <h2 id="ny27-1111-heading" className="ny27-heading">
            {ACT_II_1111.heading}
          </h2>

          <div className="ny27-paper-note">
            <p className="ny27-paper-note__salutation">{ACT_II_1111.salutation}</p>
            {ACT_II_1111.paragraphs.map(text => (
              <p key={text}>{text}</p>
            ))}
            <p className="ny27-paper-note__signature">{ACT_II_1111.signature}</p>
          </div>

          <button type="button" className="ny27-btn ny27-btn--gold" onClick={handleContinue}>
            {ACT_II_1111.cta}
          </button>
        </motion.div>
      </div>
    </section>
  );
}

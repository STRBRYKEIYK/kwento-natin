import { motion } from 'framer-motion';
import { ACT_II_1111 } from '../data/lettersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';

const HOUR_TICKS = Array.from({ length: 12 }, (_, i) => i * 30);
const MINUTE_TICKS = Array.from({ length: 60 }, (_, i) => i * 6).filter(a => a % 30 !== 0);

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
                  <stop offset="0%" stopColor="#fdf8ee" />
                  <stop offset="68%" stopColor="#f2e5cd" />
                  <stop offset="100%" stopColor="#d9c096" />
                </radialGradient>
                <linearGradient id="ny27-bezel-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff0d0" />
                  <stop offset="35%" stopColor="#d8ad6b" />
                  <stop offset="72%" stopColor="#9c7036" />
                  <stop offset="100%" stopColor="#5e411d" />
                </linearGradient>
                <linearGradient id="ny27-glass-arc" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                  <stop offset="55%" stopColor="rgba(255,255,255,0.03)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>
                <filter id="ny27-hand-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="1.5" dy="2" stdDeviation="1.6" floodColor="#2b1e0e" floodOpacity="0.32" />
                </filter>
              </defs>
              <circle cx="130" cy="130" r="124" fill="url(#ny27-bezel-grad)" />
              <circle cx="130" cy="130" r="115" fill="none" stroke="rgba(255,244,218,0.45)" strokeWidth="1" />
              <circle cx="130" cy="130" r="111" fill="url(#ny27-dial-grad)" stroke="#7a5627" strokeWidth="1.5" />
              <circle cx="130" cy="130" r="102" fill="none" stroke="rgba(139,102,51,0.38)" strokeWidth="0.9" />
              <circle cx="130" cy="130" r="76" fill="none" stroke="rgba(139,102,51,0.22)" strokeWidth="0.7" strokeDasharray="2 4" />

              {MINUTE_TICKS.map(angle => {
                const rad = ((angle - 90) * Math.PI) / 180;
                const x1 = 130 + Math.cos(rad) * 96;
                const y1 = 130 + Math.sin(rad) * 96;
                const x2 = 130 + Math.cos(rad) * 100.5;
                const y2 = 130 + Math.sin(rad) * 100.5;
                return (
                  <line
                    key={`m-${angle}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="rgba(139,102,51,0.45)"
                    strokeWidth="0.9"
                  />
                );
              })}

              {HOUR_TICKS.map(angle => {
                const rad = ((angle - 90) * Math.PI) / 180;
                const major = angle % 90 === 0;
                const x1 = 130 + Math.cos(rad) * (major ? 84 : 89);
                const y1 = 130 + Math.sin(rad) * (major ? 84 : 89);
                const x2 = 130 + Math.cos(rad) * 100;
                const y2 = 130 + Math.sin(rad) * 100;
                return (
                  <line
                    key={angle}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={major ? '#6b471c' : '#a37b40'}
                    strokeWidth={major ? 3.2 : 1.7}
                    strokeLinecap="round"
                  />
                );
              })}

              <text x="130" y="64" textAnchor="middle" className="ny27-antique-clock__roman">XII</text>
              <text x="196" y="135" textAnchor="middle" className="ny27-antique-clock__roman">III</text>
              <text x="130" y="206" textAnchor="middle" className="ny27-antique-clock__roman">VI</text>
              <text x="64" y="135" textAnchor="middle" className="ny27-antique-clock__roman">IX</text>
              <text x="130" y="164" textAnchor="middle" className="ny27-antique-clock__brand">2026</text>

              <g filter="url(#ny27-hand-shadow)">
                {/* Tapered Breguet-inspired hour hand at ~11:11 (335.5° from 12) */}
                <g transform="rotate(335.5 130 130)">
                  <path d="M127.6 138 L128.4 82 L130 70 L131.6 82 L132.4 138 Z" fill="#23190f" />
                </g>
                {/* Tapered minute hand at 11 minutes (66° from 12) */}
                <g transform="rotate(66 130 130)">
                  <path d="M128.2 142 L128.9 62 L130 49 L131.1 62 L131.8 142 Z" fill="#2e2114" />
                </g>
                {/* Delicate champagne second hand resting gracefully */}
                <g transform="rotate(14 130 130)" className="ny27-antique-clock__sec">
                  <line x1="130" y1="150" x2="130" y2="42" stroke="#b37b3d" strokeWidth="1.2" strokeLinecap="round" />
                  <circle cx="130" cy="144" r="2.6" fill="none" stroke="#b37b3d" strokeWidth="1.1" />
                </g>
              </g>

              <circle cx="130" cy="130" r="6.5" fill="#6d481b" />
              <circle cx="130" cy="130" r="2.6" fill="#fff1d6" />

              {/* Subtle convex crystal glass sheen */}
              <path d="M36 96 A108 108 0 0 1 206 54 A145 145 0 0 0 58 186 A108 108 0 0 1 36 96 Z" fill="url(#ny27-glass-arc)" pointerEvents="none" />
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

          <div className="ny27-paper-note ny27-paper-note--ornate">
            <div className="ny27-paper-note__crest" aria-hidden="true">
              <span className="ny27-paper-note__crest-seal">11:11</span>
            </div>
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

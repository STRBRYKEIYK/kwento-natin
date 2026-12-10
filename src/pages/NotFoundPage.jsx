import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import './NotFoundPage.css';

function UnwrittenBookIllustration() {
  return (
    <svg viewBox="0 0 180 120" className="nf-book-svg" aria-hidden="true">
      {/* Soft glow behind the open book */}
      <ellipse cx="90" cy="96" rx="64" ry="12" fill="rgba(231, 199, 130, 0.14)" />

      {/* Hardcover back board */}
      <path
        d="M22 84 C44 76, 68 76, 90 88 C112 76, 136 76, 158 84 L162 90 C138 82, 112 83, 90 95 C68 83, 42 82, 18 90 Z"
        fill="#2c3a2f"
        stroke="rgba(231, 199, 130, 0.45)"
        strokeWidth="1"
      />

      {/* Left cream page */}
      <path
        d="M26 32 C48 25, 70 28, 90 40 L90 87 C70 76, 48 74, 26 81 Z"
        fill="#f7efdf"
        stroke="rgba(133, 108, 76, 0.35)"
        strokeWidth="1"
      />

      {/* Right cream page (blank, waiting to be written) */}
      <path
        d="M154 32 C132 25, 110 28, 90 40 L90 87 C110 76, 132 74, 154 81 Z"
        fill="#fbf5e8"
        stroke="rgba(133, 108, 76, 0.35)"
        strokeWidth="1"
      />

      {/* Faint ruled lines on left page (already written chapters) */}
      <g stroke="rgba(133, 108, 76, 0.32)" strokeWidth="1.2" strokeLinecap="round">
        <line x1="38" y1="45" x2="78" y2="50" />
        <line x1="38" y1="55" x2="74" y2="60" />
        <line x1="38" y1="65" x2="66" y2="69" />
      </g>

      {/* Delicate dashed future lines on right page */}
      <g stroke="rgba(196, 143, 54, 0.42)" strokeWidth="1.1" strokeDasharray="3 4" strokeLinecap="round">
        <line x1="104" y1="50" x2="142" y2="45" />
        <line x1="104" y1="60" x2="138" y2="55" />
        <line x1="104" y1="70" x2="130" y2="66" />
      </g>

      {/* Mustard silk bookmark ribbon */}
      <polygon points="86,40 94,40 94,104 90,97 86,104" fill="#c9933b" />

      {/* Little floating starlight sparkles */}
      <g fill="#f0d38c">
        <circle cx="90" cy="18" r="2.2" />
        <circle cx="122" cy="16" r="1.4" opacity="0.75" />
        <circle cx="58" cy="20" r="1.3" opacity="0.65" />
      </g>
    </svg>
  );
}

export default function NotFoundPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = 'Hindi Pa Nasusulat · Library ni Chico para kay Chica';
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="nf-shell">
        <div className="nf-ambient-glow" aria-hidden="true" />
        <div className="nf-grain" aria-hidden="true" />

        <main className="nf-stage">
          <motion.section
            className="nf-card"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="nf-card-inner">
              <p className="nf-eyebrow">PAHINANG WALA PA · 404</p>

              <UnwrittenBookIllustration />

              <h1 className="nf-title">
                Ang kwento na ito ay hindi pa nasusulat.
              </h1>

              <p className="nf-body">
                Abangan natin ito — marami pa tayong pahinang pupunuin nang magkasama,
                asawa ko. <span className="nf-mwua">Mwuaaaaaaaaaaaa! ❤️</span>
              </p>

              <p className="nf-sign">— Chico, para kay Chica</p>

              <div className="nf-actions">
                <Link to="/" className="nf-home-btn">
                  <span aria-hidden="true">←</span> Bumalik sa Library Natin
                </Link>
              </div>
            </div>
          </motion.section>
        </main>
      </div>
    </MotionConfig>
  );
}

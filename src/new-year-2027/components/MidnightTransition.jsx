import { useEffect, useRef, useState } from 'react';
import { useExperience } from '../context/ExperienceProvider.jsx';

/**
 * Generates target pixel coordinates for a given numeral string ("2026" or "2027")
 * on an offscreen canvas so golden particles smoothly dissolve & morph between years.
 */
function sampleTextPoints(text, width, height, step = 6) {
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.floor(width));
  off.height = Math.max(1, Math.floor(height));
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  const fontSize = Math.min(width * 0.27, height * 0.38, 190);
  ctx.clearRect(0, 0, off.width, off.height);
  ctx.fillStyle = '#fff';
  ctx.font = `700 ${Math.round(fontSize)}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, off.width / 2, off.height * 0.44);

  const img = ctx.getImageData(0, 0, off.width, off.height).data;
  const pts = [];
  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      if (img[(y * off.width + x) * 4 + 3] > 140) {
        pts.push({ x, y });
      }
    }
  }
  return pts;
}

export function MidnightTransition() {
  const {
    isUnlocked,
    isTransitionPlaying,
    replayMidnightTransition,
    finishMidnightTransition,
    performance,
    audio,
  } = useExperience();

  const canvasRef = useRef(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!isTransitionPlaying) {
      setElapsedSec(0);
      return undefined;
    }

    const start = performanceNow();
    const timer = window.setInterval(() => {
      const s = (performanceNow() - start) / 1000;
      setElapsedSec(Math.min(10, s));
      if (s >= 10) window.clearInterval(timer);
    }, 100);

    return () => window.clearInterval(timer);
  }, [isTransitionPlaying]);

  useEffect(() => {
    if (!isTransitionPlaying || performance.reducedMotion) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    const width = Math.min(window.innerWidth || 960, 1280);
    const height = Math.min(window.innerHeight || 640, 760);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const step = performance.isMobile ? 9 : 6;
    const pts2026 = sampleTextPoints('2026', width, height, step);
    const pts2027 = sampleTextPoints('2027', width, height, step);
    const count = Math.min(performance.isMobile ? 220 : 380, Math.max(pts2026.length, pts2027.length, 140));

    const particles = Array.from({ length: count }, (_, i) => {
      const a = pts2026[i % Math.max(1, pts2026.length)] || { x: width / 2, y: height * 0.44 };
      const b = pts2027[i % Math.max(1, pts2027.length)] || { x: width / 2, y: height * 0.44 };
      return {
        ax: a.x,
        ay: a.y,
        bx: b.x,
        by: b.y,
        sx: Math.random() * width,
        sy: Math.random() * height,
        r: 1.2 + Math.random() * 1.8,
        drift: Math.random() * Math.PI * 2,
      };
    });

    const start = performanceNow();
    const render = now => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      // Gentle radial moonlight bloom after 4.8s
      if (t > 4.6) {
        const bloom = Math.min(1, (t - 4.6) / 1.8);
        const grad = ctx.createRadialGradient(width / 2, height * 0.44, 12, width / 2, height * 0.44, width * 0.45);
        grad.addColorStop(0, `rgba(255, 216, 163, ${(0.28 * bloom).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(233, 190, 131, ${(0.1 * bloom).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(6, 11, 25, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let x;
        let y;
        let alpha = 1;

        if (t < 0.8) {
          x = p.ax;
          y = p.ay;
          alpha = t / 0.8;
        } else if (t < 2.0) {
          x = p.ax + Math.sin(t * 2 + p.drift) * 2;
          y = p.ay + Math.cos(t * 2 + p.drift) * 2;
        } else if (t < 3.5) {
          const e = easeInOut((t - 2.0) / 1.5);
          x = p.ax + (p.sx - p.ax) * e;
          y = p.ay + (p.sy - p.ay) * e;
          alpha = 0.72 + 0.28 * (1 - e);
        } else if (t < 5.0) {
          const e = easeInOut((t - 3.5) / 1.5);
          x = p.sx + (p.bx - p.sx) * e;
          y = p.sy + (p.by - p.sy) * e;
        } else if (t < 6.8) {
          x = p.bx + Math.sin(t * 1.4 + p.drift) * 1.8;
          y = p.by + Math.cos(t * 1.2 + p.drift) * 1.8;
        } else {
          const e = Math.min(1, (t - 6.8) / 2.2);
          x = p.bx + (p.sx - p.bx) * e * 0.45;
          y = p.by - e * 40 + Math.sin(t + p.drift) * 8;
          alpha = Math.max(0.18, 1 - e * 0.65);
        }

        ctx.fillStyle = `rgba(255, 226, 178, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (t < 10.2) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [isTransitionPlaying, performance.reducedMotion, performance.isMobile]);

  return (
    <>
      <section id="ny27-act-6" className="ny27-act ny27-act-transition" aria-labelledby="ny27-transition-heading">
        <div className="ny27-container ny27-transition-card">
          <p className="ny27-eyebrow">Act VI · 2026 → 2027</p>
          <h2 id="ny27-transition-heading" className="ny27-heading">
            The Transition
          </h2>

          {!isUnlocked ? (
            <p className="ny27-lead">
              When the clock strikes 12:00 AM Philippine Standard Time, 2026 will dissolve into golden stars and gather again as 2027.
            </p>
          ) : (
            <div className="ny27-transition-summary">
              <div className="ny27-year-pair" aria-hidden="true">
                <span className="ny27-year-pair__old">2026</span>
                <span className="ny27-year-pair__arrow">→</span>
                <span className="ny27-year-pair__new">2027</span>
              </div>
              <p className="ny27-lead">
                Happy New Year, my beautiful CHICAAAA. Replay the midnight star morph whenever you’d like.
              </p>
              <div className="ny27-transition-summary__actions">
                <button type="button" className="ny27-btn ny27-btn--gold" onClick={replayMidnightTransition}>
                  Play 2026 → 2027 sequence
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {isTransitionPlaying ? (
        <div className="ny27-cinema-overlay" role="dialog" aria-modal="true" aria-label="2026 to 2027 midnight transition">
          {!performance.reducedMotion ? (
            <canvas ref={canvasRef} className="ny27-cinema-canvas" aria-hidden="true" />
          ) : (
            <div className="ny27-cinema-static-years" aria-hidden="true">
              <span>{elapsedSec < 3.5 ? '2026' : '2027'}</span>
            </div>
          )}

          <div className="ny27-cinema-text">
            {elapsedSec >= 6.2 ? (
              <div className="ny27-cinema-greeting">
                <p className="ny27-eyebrow">January 1, 2027 · 12:00 AM</p>
                <h2>
                  HAPPY NEW YEARRRR,
                  <span>ASAWAAAA KOOOOOO!</span>
                </h2>
              </div>
            ) : null}

            {elapsedSec >= 7.8 ? (
              <div className="ny27-cinema-envelope-cta">
                <div className="ny27-cinema-seal" aria-hidden="true">♡</div>
                <p>My first love letter of 2027 is yours.</p>
                <button
                  type="button"
                  className="ny27-btn ny27-btn--gold ny27-btn--lg"
                  onClick={() => {
                    audio.playPaperSound();
                    finishMidnightTransition(true);
                  }}
                >
                  Open my 12:00 AM letter
                </button>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="ny27-skip-intro"
            onClick={() => finishMidnightTransition(true)}
          >
            Continue to letter
          </button>
        </div>
      ) : null}
    </>
  );
}

function easeInOut(x) {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function performanceNow() {
  return typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now();
}

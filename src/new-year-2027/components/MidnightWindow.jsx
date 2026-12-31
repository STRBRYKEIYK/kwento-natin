import { useEffect, useRef, useState } from 'react';
import { useExperience } from '../context/ExperienceProvider.jsx';

/**
 * Layered atmospheric window scene shared between Act I (Midnight) and Act X (First Sunrise).
 * The exact same architectural window frames both the final moments of 2026 and
 * the first light of 2027.
 */
export function MidnightWindow({ mode = 'midnight', children }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [inView, setInView] = useState(true);
  const { performance } = useExperience();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      entries => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.04 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !inView || performance.reducedMotion) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const baseStarCount = mode === 'sunrise' ? 24 : mode === 'countdown-warm' ? 96 : 82;
    const baseDustCount = mode === 'sunrise' ? 32 : 24;
    const starCount = Math.max(12, Math.round(baseStarCount * performance.particleScale));
    const dustCount = Math.max(8, Math.round(baseDustCount * performance.particleScale));

    const stars = Array.from({ length: starCount }, (_, i) => ({
      x: ((i * 73.137) % 100) / 100,
      y: ((i * 39.713) % 68) / 100,
      r: 0.7 + ((i * 17) % 10) * 0.14,
      phase: i * 1.3,
      speed: 0.45 + (i % 5) * 0.18,
    }));

    const dust = Array.from({ length: dustCount }, (_, i) => ({
      x: ((i * 41.3) % 100) / 100,
      y: ((i * 67.9) % 100) / 100,
      r: 0.9 + (i % 3) * 0.75,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.000018 + (i % 4) * 0.000008)),
      vy: -(0.00002 + (i % 3) * 0.00001),
      alpha: 0.2 + (i % 5) * 0.08,
    }));

    let last = performanceNow();
    const tick = now => {
      const dt = Math.min(64, now - last);
      last = now;
      ctx.clearRect(0, 0, width, height);

      // Twinkling stars
      stars.forEach(s => {
        const twinkle = 0.45 + 0.55 * Math.sin(now * 0.0014 * s.speed + s.phase);
        const opacity = mode === 'sunrise' ? twinkle * 0.28 : twinkle * (mode === 'countdown-warm' ? 0.95 : 0.78);
        ctx.fillStyle = `rgba(255, 241, 214, ${opacity.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Delicate golden dust drifting across moonlight / dawn rays
      dust.forEach(p => {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt + 1) % 1;
        const glow = mode === 'sunrise' ? '255, 216, 163' : '233, 190, 131';
        ctx.fillStyle = `rgba(${glow}, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [inView, mode, performance.reducedMotion, performance.particleScale]);

  return (
    <div ref={wrapRef} className={`ny27-room ny27-room--${mode}`}>
      <div className="ny27-room__wall" aria-hidden="true" />
      <div className="ny27-window" aria-hidden="true">
        <div className="ny27-window__sky">
          <div className="ny27-window__horizon" />
          <div className={`ny27-window__moon ${mode === 'sunrise' ? 'is-setting' : ''}`} />
          <div className="ny27-window__cloud ny27-window__cloud--a" />
          <div className="ny27-window__cloud ny27-window__cloud--b" />
          <canvas ref={canvasRef} className="ny27-window__canvas" />
          <div className="ny27-window__citylights">
            <span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
          </div>
          {mode === 'sunrise' ? <div className="ny27-window__dawn-sun" /> : null}
        </div>
        <div className="ny27-window__mullions">
          <span className="ny27-window__mullion-v" />
          <span className="ny27-window__mullion-h" />
          <span className="ny27-window__glass-sheen" />
        </div>
      </div>

      {mode === 'sunrise' ? <div className="ny27-room__sunbeams" aria-hidden="true" /> : null}
      <div className={`ny27-room__ray ny27-room__ray--${mode}`} aria-hidden="true" />
      <div className="ny27-room__grain" aria-hidden="true" />

      {children}
    </div>
  );
}

function performanceNow() {
  return typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now();
}

import { useEffect, useState } from 'react';

function detectReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function detectTier() {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth || 1280;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function detectLowPower() {
  if (typeof navigator === 'undefined') return false;
  const mem = navigator.deviceMemory;
  const cores = navigator.hardwareConcurrency;
  return (Number.isFinite(mem) && mem <= 4) || (Number.isFinite(cores) && cores <= 4);
}

export function usePerformanceManager() {
  const [systemReducedMotion, setSystemReducedMotion] = useState(detectReducedMotion);
  const [readingMode, setReadingMode] = useState(false);
  const [tier, setTier] = useState(detectTier);
  const [lowPower] = useState(detectLowPower);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = e => setSystemReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let raf = 0;
    const onResize = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => setTier(detectTier()));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const reducedMotion = systemReducedMotion || readingMode;
  const isMobile = tier === 'mobile';
  const particleScale = reducedMotion ? 0 : lowPower || isMobile ? 0.5 : 1;

  return {
    tier,
    isMobile,
    lowPower,
    reducedMotion,
    systemReducedMotion,
    readingMode,
    setReadingMode,
    particleScale,
  };
}

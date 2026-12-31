import { useRef } from 'react';

/**
 * Reliable pointer-swipe / touch-swipe page turn wrapper for the 365-page book.
 */
export function PageTurnController({ onPrev, onNext, children }) {
  const startXRef = useRef(null);

  const onPointerDown = e => {
    startXRef.current = e.clientX;
  };

  const onPointerUp = e => {
    if (startXRef.current === null) return;
    const dx = e.clientX - startXRef.current;
    startXRef.current = null;
    if (Math.abs(dx) < 48) return;
    if (dx < 0) onNext?.();
    else onPrev?.();
  };

  return (
    <div
      className="ny27-book-stage"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { startXRef.current = null; }}
    >
      {children}
    </div>
  );
}

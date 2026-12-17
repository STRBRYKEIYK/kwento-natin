import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MOVIE_META } from '../branches.js';

const DODGE_TEASES = [
  'Wehhh, sure ka ba pooo? HSHSHSHHSSH!',
  'Ayaw niya magpa-click, gusto ka niya makasama!',
  'Bawal tumanggi sa Chicooo mo, Asawaaaa! 🤭',
  'Dulo seats ulit gaya ng E-8 & E-7 natin? Pleaseee? 🥺',
  'Libre popcorn at extra yakap! YES na tayo ❤️',
  'Haha hindi mo mahahabol yan — pindutin mo na yung YES! 🎟️',
];

const FALLBACK_POSITIONS = [
  { x: 184, y: 18 },
  { x: 24, y: 108 },
  { x: 196, y: 112 },
  { x: 120, y: 16 },
  { x: 210, y: 66 },
  { x: 140, y: 116 },
];

function overlaps(ax, ay, aw, ah, bx, by, bw, bh, pad = 12) {
  return !(
    ax + aw + pad <= bx ||
    ax >= bx + bw + pad ||
    ay + ah + pad <= by ||
    ay >= by + bh + pad
  );
}

export function InviteGate({ backHref, onAccept, hasSavedBooking = false, onViewSaved }) {
  const arenaRef = useRef(null);
  const yesRef = useRef(null);
  const noRef = useRef(null);
  const dodgeCountRef = useRef(0);
  const noPosRef = useRef(null);

  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState(null);

  const dodge = useCallback((event) => {
    if (event?.type === 'touchstart' || event?.type === 'click') {
      event.preventDefault?.();
    }
    event?.stopPropagation?.();

    const nextCount = dodgeCountRef.current + 1;
    dodgeCountRef.current = nextCount;

    const arena = arenaRef.current;
    const noBtn = noRef.current;
    const yesBtn = yesRef.current;

    let chosen = FALLBACK_POSITIONS[(nextCount - 1) % FALLBACK_POSITIONS.length];

    if (arena && noBtn) {
      const arenaRect = arena.getBoundingClientRect();
      const noRect = noBtn.getBoundingClientRect();
      const yesRect = yesBtn?.getBoundingClientRect();

      const pad = 10;
      const validLayout =
        arenaRect.width > noRect.width + pad * 2 &&
        arenaRect.height > noRect.height + pad * 2 &&
        !(yesRect && yesRect.width >= arenaRect.width && yesRect.height >= arenaRect.height);

      if (validLayout) {
        const maxX = Math.max(pad, arenaRect.width - noRect.width - pad);
        const maxY = Math.max(pad, arenaRect.height - noRect.height - pad);

        const prevPos = noPosRef.current;
        const curX = prevPos ? prevPos.x : noRect.left - arenaRect.left;
        const curY = prevPos ? prevPos.y : noRect.top - arenaRect.top;

        const yesRel = yesRect
          ? {
              x: yesRect.left - arenaRect.left,
              y: yesRect.top - arenaRect.top,
              w: yesRect.width,
              h: yesRect.height,
            }
          : null;

        let found = null;
        for (let attempt = 0; attempt < 28; attempt++) {
          const cx = pad + Math.random() * Math.max(1, maxX - pad);
          const cy = pad + Math.random() * Math.max(1, maxY - pad);
          const dist = Math.hypot(cx - curX, cy - curY);
          const hitsYes =
            yesRel && overlaps(cx, cy, noRect.width, noRect.height, yesRel.x, yesRel.y, yesRel.w, yesRel.h);
          if (!hitsYes && dist >= 72) {
            found = { x: Math.round(cx), y: Math.round(cy) };
            break;
          }
        }

        if (!found) {
          const candidates = [
            { x: maxX, y: pad },
            { x: pad, y: maxY },
            { x: maxX, y: maxY },
            { x: pad, y: pad },
          ].filter(
            (c) =>
              !yesRel ||
              !overlaps(c.x, c.y, noRect.width, noRect.height, yesRel.x, yesRel.y, yesRel.w, yesRel.h, 6),
          );
          candidates.sort((a, b) => Math.hypot(b.x - curX, b.y - curY) - Math.hypot(a.x - curX, a.y - curY));
          found = candidates[0] || { x: maxX, y: maxY };
        }

        chosen = found;
      }
    }

    noPosRef.current = chosen;
    setNoPos(chosen);
    setDodgeCount(nextCount);
  }, []);

  const yesScale = Math.min(1.14, 1 + dodgeCount * 0.025);
  const teaseText =
    dodgeCount > 0
      ? DODGE_TEASES[(dodgeCount - 1) % DODGE_TEASES.length]
      : 'Isa lang ang tamang sagot dito, Asawaaaa. 🤭';

  return (
    <div className="dm-gate-page">
      <div className="dm-spotlight" aria-hidden="true" />

      <header className="dm-topbar">
        <Link className="dm-back-link" to={backHref}>
          ← Balik sa Library
        </Link>
        <span className="dm-edition-pill">{MOVIE_META.edition}</span>
        <Link className="dm-memory-link" to="/tickets">
          Unang Movie Date Natin ♡
        </Link>
      </header>

      <main className="dm-gate-shell">
        <article className="dm-gate-card">
          <div className="dm-gate-crest" aria-hidden="true">
            <svg viewBox="0 0 96 44" fill="none">
              <rect
                x="6"
                y="8"
                width="44"
                height="28"
                rx="5"
                fill="#f6eedb"
                stroke="#dfb668"
                strokeWidth="1.5"
                transform="rotate(-6 28 22)"
              />
              <rect
                x="46"
                y="8"
                width="44"
                height="28"
                rx="5"
                fill="#f6eedb"
                stroke="#dfb668"
                strokeWidth="1.5"
                transform="rotate(6 68 22)"
              />
              <circle cx="48" cy="22" r="11" fill="#183b2b" stroke="#f4dca2" strokeWidth="1.5" />
              <path
                d="M48 27.5S42.5 24 42.5 20.5C42.5 18 45.8 17.2 48 19.6C50.2 17.2 53.5 18 53.5 20.5C53.5 24 48 27.5 48 27.5Z"
                fill="#f4dca2"
              />
            </svg>
          </div>

          <p className="dm-kicker">AVENGERS: DOOMSDAY · PARA KAY JERSEY ANNE</p>
          <h1 className="dm-gate-title">Will you have this movie date with me?</h1>

          <p className="dm-gate-copy">
            Noong August 6, ako ang namili ng <strong>S Maison</strong> at ng{' '}
            <strong>E-8 &amp; E-7</strong> natin. Ngayon, ikaw naman ang pipili ng{' '}
            <strong>branch</strong>, <strong>petsa</strong>, <strong>oras</strong>, at{' '}
            <strong>upuan natin</strong> sa live SM Cinema — ako na agad ang bibili ng tickets.
          </p>

          <div className="dm-arena" ref={arenaRef}>
            <button
              ref={yesRef}
              type="button"
              className="dm-btn dm-btn-gold dm-yes-btn"
              style={{ transform: `scale(${yesScale})` }}
              onClick={onAccept}
            >
              YES, LET&apos;S GO! ❤️
            </button>

            <button
              ref={noRef}
              type="button"
              className={`dm-no-btn${noPos ? ' is-dodging' : ''}`}
              style={noPos ? { left: `${noPos.x}px`, top: `${noPos.y}px` } : undefined}
              aria-label="No (hindi mahuhuli)"
              onMouseEnter={dodge}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') dodge(e);
              }}
              onTouchStart={dodge}
              onPointerDown={(e) => {
                if (e.pointerType === 'touch') dodge(e);
              }}
              onFocus={dodge}
              onClick={dodge}
            >
              No
            </button>
          </div>

          <p className="dm-tease-line" aria-live="polite">
            {teaseText}
          </p>

          {hasSavedBooking && onViewSaved && (
            <button type="button" className="dm-gate-saved-link" onClick={onViewSaved}>
              May naka-lock na tayong schedule — tingnan ang tickets →
            </button>
          )}
        </article>
      </main>
    </div>
  );
}

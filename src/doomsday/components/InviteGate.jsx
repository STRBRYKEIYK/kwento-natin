import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DOOMSDAY_MEDIA, MOVIE_META } from '../branches.js';

const DODGE_TEASES = [
  '⚡ DOOM’S MAGIC! Hindi pwedeng pindutin ang No, Asawaaaa! HSHSHSHHSSH!',
  '💚 Pinigilan ni Doctor Doom! Sa timeline na ’to, movie date natin ’to!',
  '⚡ Bawal tumanggi sa Chicooo mo — pati multiverse sang-ayon! 🤭',
  '💚 Dulo seats ulit gaya ng E-8 & E-7 natin? Kahit si Doom aprubado! 🥺',
  '⚡ Kahit ilang portal pa buksan niyan, YES lang ang kapalaran natin! ❤️',
  '💚 Haha na-teleport na naman! Pindutin mo na yung YES, Asawaaaa! 🎟️',
];

const FALLBACK_POSITIONS = [
  { x: 184, y: 18 },
  { x: 24, y: 108 },
  { x: 196, y: 112 },
  { x: 120, y: 16 },
  { x: 210, y: 66 },
  { x: 140, y: 116 },
];

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

function overlaps(ax, ay, aw, ah, bx, by, bw, bh, pad = 12) {
  return !(
    ax + aw + pad <= bx ||
    ax >= bx + bw + pad ||
    ay + ah + pad <= by ||
    ay >= by + bh + pad
  );
}

function buildLightningPath(x1, y1, x2, y2, seed) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const segments = 5;
  const points = [`M ${Math.round(x1)} ${Math.round(y1)}`];

  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const wave = (((seed * 17 + i * 31) % 2 === 0 ? 1 : -1) * (12 + ((seed + i * 7) % 14)));
    const px = x1 + dx * t + nx * wave;
    const py = y1 + dy * t + ny * wave;
    points.push(`L ${Math.round(px)} ${Math.round(py)}`);
  }

  points.push(`L ${Math.round(x2)} ${Math.round(y2)}`);
  return points.join(' ');
}

export function InviteGate({ backHref, onAccept, hasSavedBooking = false, onViewSaved }) {
  const arenaRef = useRef(null);
  const yesRef = useRef(null);
  const noRef = useRef(null);
  const dodgeCountRef = useRef(0);
  const noPosRef = useRef(null);
  const fxTimerRef = useRef(null);

  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState(null);
  const [warpFx, setWarpFx] = useState(null);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) clearTimeout(fxTimerRef.current);
    };
  }, []);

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

    const prevPos = noPosRef.current;
    let halfW = 46;
    let halfH = 23;
    let fromX = prevPos ? prevPos.x + halfW : 280;
    let fromY = prevPos ? prevPos.y + halfH : 92;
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
        halfW = noRect.width / 2;
        halfH = noRect.height / 2;
        const maxX = Math.max(pad, arenaRect.width - noRect.width - pad);
        const maxY = Math.max(pad, arenaRect.height - noRect.height - pad);

        const curX = prevPos ? prevPos.x : noRect.left - arenaRect.left;
        const curY = prevPos ? prevPos.y : noRect.top - arenaRect.top;
        fromX = curX + halfW;
        fromY = curY + halfH;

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

    const toX = chosen.x + halfW;
    const toY = chosen.y + halfH;

    noPosRef.current = chosen;
    setNoPos(chosen);
    setDodgeCount(nextCount);

    if (fxTimerRef.current) clearTimeout(fxTimerRef.current);
    setWarpFx({ id: nextCount, fromX, fromY, toX, toY });
    fxTimerRef.current = setTimeout(() => {
      setWarpFx(null);
    }, 650);
  }, []);

  const yesScale = Math.min(1.14, 1 + dodgeCount * 0.025);
  const teaseText =
    dodgeCount > 0
      ? DODGE_TEASES[(dodgeCount - 1) % DODGE_TEASES.length]
      : 'Isa lang ang tamang sagot dito, Asawaaaa. 🤭';

  const lightningPath = warpFx
    ? buildLightningPath(warpFx.fromX, warpFx.fromY, warpFx.toX, warpFx.toY, warpFx.id)
    : '';

  return (
    <div className="dm-gate-page">
      <div
        className="dm-backdrop-layer"
        aria-hidden="true"
        style={{ backgroundImage: `url(${DOOMSDAY_MEDIA.backdrop})` }}
      />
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
          <div className="dm-gate-grid">
            <div className="dm-gate-poster-col">
              <div className="dm-poster-frame">
                <img
                  src={DOOMSDAY_MEDIA.officialPoster}
                  alt="Avengers: Doomsday official theatrical poster"
                  className="dm-poster-img"
                />
                <span className="dm-poster-ribbon">NOW SHOWING · SM CINEMA</span>
              </div>
            </div>

            <div className="dm-gate-body-col">
              <p className="dm-kicker">AVENGERS: DOOMSDAY · PARA KAY JERSEY ANNE</p>
              <h1 className="dm-gate-title">Will you have this movie date with me?</h1>

              <p className="dm-gate-copy">
                Noong August 6, ako ang namili ng <strong>S Maison</strong> at ng{' '}
                <strong>E-8 &amp; E-7</strong> natin. Ngayon, ikaw naman ang pipili ng{' '}
                <strong>branch</strong>, <strong>petsa</strong>, <strong>oras</strong>, at{' '}
                <strong>upuan natin</strong> sa live SM Cinema — ako na agad ang bibili ng tickets.
              </p>

              <div className={`dm-arena${warpFx ? ' is-doomed' : ''}`} ref={arenaRef}>
                {warpFx && (
                  <div key={warpFx.id} className="dm-doom-fx-layer" aria-hidden="true">
                    <svg className="dm-doom-bolt-svg">
                      <path className="dm-doom-bolt-glow" d={lightningPath} />
                      <path className="dm-doom-bolt-core" d={lightningPath} />
                    </svg>

                    <div
                      className="dm-doom-portal"
                      style={{ left: `${warpFx.fromX}px`, top: `${warpFx.fromY}px` }}
                    >
                      <svg viewBox="0 0 100 100" fill="none">
                        <circle cx="50" cy="50" r="42" stroke="#2cff88" strokeWidth="2" strokeDasharray="7 5" />
                        <circle cx="50" cy="50" r="30" stroke="#a6ffcb" strokeWidth="1.5" strokeDasharray="4 4" />
                        <polygon points="50,12 83,69 17,69" stroke="#2cff88" strokeWidth="1.4" />
                        <polygon points="50,88 17,31 83,31" stroke="#dfb668" strokeWidth="1.2" />
                        <circle cx="50" cy="50" r="10" fill="#2cff88" fillOpacity="0.4" />
                      </svg>
                    </div>

                    <div
                      className="dm-doom-arrival"
                      style={{ left: `${warpFx.toX}px`, top: `${warpFx.toY}px` }}
                    >
                      <span className="dm-doom-arrival-ring" />
                      {SPARK_ANGLES.map((deg) => (
                        <span
                          key={deg}
                          className="dm-doom-spark"
                          style={{ '--dm-spark-rot': `${deg}deg` }}
                        />
                      ))}
                    </div>
                  </div>
                )}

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
                  data-doom-active={dodgeCount > 0 ? 'true' : 'false'}
                  className={`dm-no-btn${noPos ? ' is-dodging' : ''}${dodgeCount > 0 ? ' is-doomed' : ''}${warpFx ? ' is-warping' : ''}`}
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
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}

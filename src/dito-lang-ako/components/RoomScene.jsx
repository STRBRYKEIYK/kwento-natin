import { useState } from 'react';
import { SCENE_MEDIA } from '../content/manifest.js';

function FallbackRoomArt() {
  return (
    <svg
      className="dla-room-fallback-svg"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dla-fb-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2c261f" />
          <stop offset="64%" stopColor="#3c3328" />
          <stop offset="100%" stopColor="#251d17" />
        </linearGradient>
        <radialGradient id="dla-fb-lamp" cx="15%" cy="46%" r="42%">
          <stop offset="0%" stopColor="#d6ac73" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#d6ac73" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#252a25" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#dla-fb-wall)" />
      <rect y="520" width="1600" height="380" fill="#3a2c20" />
      <rect width="1600" height="900" fill="url(#dla-fb-lamp)" />
      {/* Frame */}
      <rect x="440" y="108" width="280" height="200" rx="6" fill="#ede4d3" stroke="#594737" strokeWidth="14" />
      {/* Window */}
      <rect x="1130" y="96" width="270" height="390" rx="8" fill="#182220" stroke="#594737" strokeWidth="12" />
      <path d="M1090 88 Q1145 290 1110 500 L1070 500 L1070 88 Z" fill="#ede4d3" fillOpacity="0.72" />
      <path d="M1440 88 Q1385 290 1420 500 L1460 500 L1460 88 Z" fill="#ede4d3" fillOpacity="0.72" />
      {/* Sofa */}
      <rect x="300" y="445" width="650" height="230" rx="34" fill="#6f7b62" stroke="#444c3c" strokeWidth="6" />
      {/* Capybara silhouette */}
      <ellipse cx="855" cy="500" rx="68" ry="86" fill="#d9b98c" />
      <ellipse cx="855" cy="472" rx="30" ry="20" fill="#4f3321" />
      {/* Side table & Bible */}
      <rect x="95" y="610" width="240" height="230" rx="8" fill="#594737" />
      <rect x="195" y="592" width="104" height="28" rx="4" fill="#2d201a" />
      {/* Coffee table & letterbox */}
      <rect x="880" y="655" width="430" height="190" rx="10" fill="#4f3b2b" />
      <rect x="1040" y="605" width="150" height="62" rx="6" fill="#6b4f39" stroke="#d6ac73" strokeWidth="2" />
    </svg>
  );
}

const DUST_MOTES = [
  { id: 'm1', left: '16%', top: '34%', delay: '0s', dur: '9s' },
  { id: 'm2', left: '28%', top: '48%', delay: '2.1s', dur: '11s' },
  { id: 'm3', left: '62%', top: '28%', delay: '1.4s', dur: '10.4s' },
  { id: 'm4', left: '78%', top: '52%', delay: '3.2s', dur: '8.8s' },
];

export function RoomScene({ objects, activeObjectId, onSelectObject, reducedMotion }) {
  const [imageReady, setImageReady] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handlePointerMove = (event) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * -8, y: ny * -5 });
  };

  const resetParallax = () => {
    if (parallax.x !== 0 || parallax.y !== 0) {
      setParallax({ x: 0, y: 0 });
    }
  };

  return (
    <div
      className="dla-room-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetParallax}
    >
      <div
        className="dla-room-canvas"
        style={
          reducedMotion
            ? undefined
            : { transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.02)` }
        }
      >
        <FallbackRoomArt />
        {imageReady && (
          <img
            src={SCENE_MEDIA.room}
            alt="Isang maaliwalas at tahimik na cottage sitting room sa gabi na may sofa, capybara plush, Bibliya, kahon ng mga sulat, bintana, at naka-frame na pangako."
            className="dla-room-photo"
            onError={() => setImageReady(false)}
          />
        )}
        <div className="dla-room-lamplight" aria-hidden="true" />
        <div className="dla-room-curtain-shimmer" aria-hidden="true" />
        <div className="dla-room-vignette" aria-hidden="true" />

        <div className="dla-motes" aria-hidden="true">
          {DUST_MOTES.map((mote) => (
            <span
              key={mote.id}
              className="dla-mote"
              style={{
                left: mote.left,
                top: mote.top,
                animationDelay: mote.delay,
                animationDuration: mote.dur,
              }}
            />
          ))}
        </div>
      </div>

      <div className="dla-hotspot-layer" aria-label="Mga bagay sa room">
        {objects.map((obj) => {
          const isActive = activeObjectId === obj.id;
          return (
            <button
              key={obj.id}
              type="button"
              data-object-id={obj.id}
              className={`dla-hotspot${isActive ? ' is-active' : ''}`}
              style={{ left: obj.x, top: obj.y }}
              aria-label={`${obj.shortLabel} — ${obj.accessibleLabel}`}
              onClick={(event) => onSelectObject(obj.id, event.currentTarget)}
            >
              <span className="dla-hotspot-beacon" aria-hidden="true" />
              <span className="dla-hotspot-pill">{obj.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

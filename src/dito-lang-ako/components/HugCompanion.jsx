import { useEffect, useRef, useState } from 'react';
import { HUG_COMPANION, SCENE_MEDIA, VOICE_RECORDINGS } from '../content/manifest.js';
import { mediaUrl } from '../../media.js';
import { AudioBar } from './AudioBar.jsx';

function ChicobaraSvgFallback() {
  return (
    <svg
      className="dla-chicobara-svg"
      viewBox="0 0 220 220"
      role="img"
      aria-label="Ilustrasyon ni Chicobara — light-brown na capybara plush na may dark brown snout at nakapikit na mata"
    >
      <ellipse cx="110" cy="192" rx="62" ry="12" fill="#252a25" fillOpacity="0.22" />
      <ellipse cx="70" cy="56" rx="12" ry="11" fill="#462a19" />
      <ellipse cx="72" cy="58" rx="9" ry="8" fill="#e5cfa9" />
      <ellipse cx="150" cy="56" rx="12" ry="11" fill="#462a19" />
      <ellipse cx="148" cy="58" rx="9" ry="8" fill="#e5cfa9" />
      <path
        d="M54 114C50 86 64 46 110 46C156 46 170 86 166 114C172 138 168 178 148 188C136 194 126 186 110 186C94 186 84 194 72 188C52 178 48 138 54 114Z"
        fill="#e5cfa9"
        stroke="#b69469"
        strokeWidth="2"
      />
      <path d="M68 92C72 95 77 95 81 92" stroke="#3b2618" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M139 92C143 95 148 95 152 92" stroke="#3b2618" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <rect x="73" y="94" width="74" height="46" rx="22" fill="#462a19" />
      <path
        d="M96 114L110 121L124 114M110 121V138"
        stroke="#231209"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function HugCompanion({ audio, onClose }) {
  const [embraced, setEmbraced] = useState(false);
  const [showAlternate, setShowAlternate] = useState(false);
  const [holding, setHolding] = useState(false);
  const [showMissYou, setShowMissYou] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);
  const [heartKey, setHeartKey] = useState(0);
  const viewerRef = useRef(null);

  useEffect(() => {
    if (!use3D) return undefined;
    let cancelled = false;
    import('@google/model-viewer')
      .then(() => {
        if (!cancelled && viewerRef.current) {
          viewerRef.current.addEventListener('error', () => {
            if (!cancelled) setModelFailed(true);
          });
        }
      })
      .catch(() => {
        if (!cancelled) setModelFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [use3D]);

  const handleHug = () => {
    if (embraced) {
      setShowAlternate((prev) => !prev);
    } else {
      setEmbraced(true);
    }
    setHeartKey((k) => k + 1);
  };

  return (
    <div className="dla-panel-body dla-hug">
      <p className="dla-kicker">CHICOBARA · LAMBING</p>
      <h2 id="dla-panel-title" className="dla-panel-title">
        {HUG_COMPANION.title}
      </h2>
      <p className="dla-muted-note">{HUG_COMPANION.companionNote}</p>

      <div
        className={`dla-hug-stage${embraced ? ' is-embraced' : ''}${holding ? ' is-holding' : ''}`}
      >
        <div className="dla-hug-aura" aria-hidden="true" />
        {embraced && (
          <span key={heartKey} className="dla-hug-heart" aria-hidden="true">
            ♥
          </span>
        )}

        <div className="dla-hug-media">
          {use3D && !modelFailed ? (
            <model-viewer
              ref={viewerRef}
              src={SCENE_MEDIA.chicobaraModel}
              poster={mediaUrl(SCENE_MEDIA.chicobaraPhoto)}
              alt="3D model ni Chicobara — cream capybara plush na nakapikit"
              camera-controls
              disable-pan
              disable-zoom
              camera-orbit="0deg 78deg 2.6m"
              exposure="1"
              shadow-intensity="0.6"
              style={{ width: '100%', height: '240px', borderRadius: '16px' }}
            />
          ) : !photoFailed ? (
            <img
              src={mediaUrl(SCENE_MEDIA.chicobaraPhoto)}
              alt="Si Chicobara — cream na capybara plush katabi ang red tulips"
              className="dla-chicobara-photo"
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <ChicobaraSvgFallback />
          )}
        </div>

        <div className="dla-hug-controls">
          <button
            type="button"
            className="dla-btn dla-btn--primary"
            onClick={handleHug}
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            onPointerCancel={() => setHolding(false)}
          >
            {embraced ? HUG_COMPANION.replayLabel : HUG_COMPANION.buttonLabel}
          </button>

          {!modelFailed && (
            <button
              type="button"
              className="dla-btn dla-btn--ghost"
              onClick={() => setUse3D((prev) => !prev)}
            >
              {use3D ? 'Balik sa litrato ni Chicobara' : 'Tingnan sa 3D'}
            </button>
          )}
        </div>
        <p className="dla-hint-small">{HUG_COMPANION.holdHint}</p>
      </div>

      {embraced && (
        <div className="dla-hug-message" role="status">
          <p>{HUG_COMPANION.primaryCopy}</p>
          {showAlternate && (
            <p className="dla-hug-bonus">{HUG_COMPANION.alternateCopy}</p>
          )}
        </div>
      )}

      <AudioBar recording={VOICE_RECORDINGS.hug} audio={audio} />

      <div className="dla-miss-you-card">
        <button
          type="button"
          className="dla-text-link"
          onClick={() => setShowMissYou((prev) => !prev)}
          aria-expanded={showMissYou}
        >
          {showMissYou ? 'Itago muna' : HUG_COMPANION.missYouLabel}
        </button>
        {showMissYou && (
          <div className="dla-miss-you-body">
            <p>{HUG_COMPANION.missYouCopy}</p>
            <AudioBar recording={VOICE_RECORDINGS.missYou} audio={audio} />
          </div>
        )}
      </div>

      <div className="dla-panel-footer">
        <button type="button" className="dla-btn dla-btn--ghost" onClick={onClose}>
          Balik sa room
        </button>
      </div>
    </div>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import { loadMotorcycleViewer } from '../pages/motorcycleViewerRuntime.js';

const MODEL = `${import.meta.env.DEV ? '/public' : ''}/models/biyahe-scooter.glb`;
const ORBIT = '155deg 76deg 108%';

function ChocoSvgFallback({ revealed }) {
  const uid = useId().replace(/:/g, '');
  const gBronze = `mc-bronze-${uid}`;
  const gWheel = `mc-wheel-${uid}`;
  const gBeam = `mc-beam-${uid}`;

  return (
    <svg
      className="mc-choco-svg-fallback"
      viewBox="0 0 640 380"
      role="img"
      aria-label="Illustration ng Honda ADV 160 RS na kulay Quartz Brown Metallic — si CHOCOOO."
    >
      <defs>
        <linearGradient id={gBronze} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9B7250" />
          <stop offset="48%" stopColor="#694436" />
          <stop offset="100%" stopColor="#2B1C16" />
        </linearGradient>
        <linearGradient id={gWheel} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DFB784" />
          <stop offset="100%" stopColor="#7C5839" />
        </linearGradient>
        <linearGradient id={gBeam} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FFF0CA" stopOpacity={revealed ? '0.68' : '0.28'} />
          <stop offset="100%" stopColor="#EAB362" stopOpacity="0" />
        </linearGradient>
      </defs>

      <line x1="36" y1="304" x2="604" y2="304" stroke="#D7AD7B" strokeOpacity="0.35" strokeWidth="1.5" />
      <ellipse cx="320" cy="304" rx="180" ry="13" fill="#140C09" fillOpacity="0.7" />

      <g transform="translate(314 220)">
        <path d="M148 -42 L310 -82 L310 38 L148 -18 Z" fill={`url(#${gBeam})`} />
        <g transform="translate(-114 39)">
          <circle r="48" fill="#171514" stroke="#312B28" strokeWidth="3.5" />
          <circle r="31" fill="#100E0D" stroke={`url(#${gWheel})`} strokeWidth="5.4" />
          <circle r="11" fill="#2D2621" stroke="#C89E6E" strokeWidth="1.5" />
        </g>
        <g transform="translate(124 36)">
          <circle r="51" fill="#171514" stroke="#312B28" strokeWidth="3.5" />
          <circle r="34" fill="#100E0D" stroke={`url(#${gWheel})`} strokeWidth="5.4" />
          <circle r="11" fill="#2D2621" stroke="#C89E6E" strokeWidth="1.5" />
        </g>
        <line x1="90" y1="-50" x2="124" y2="36" stroke="#534942" strokeWidth="10" strokeLinecap="round" />
        <path d="M85 -8 C108 -21 142 -21 164 -5 L154 3 C133 -8 109 -8 90 2 Z" fill={`url(#${gBronze})`} stroke="#B38860" strokeWidth="1.2" />
        <path d="M-68 50 L46 50 L90 14 L76 -10 L14 13 L-46 10 Z" fill="#191615" stroke="#3F3631" strokeWidth="1.4" />
        <path d="M-146 -42 L-58 -34 L18 -13 L43 13 L-39 22 L-119 -8 L-153 -29 Z" fill={`url(#${gBronze})`} stroke="#B38860" strokeWidth="1.4" />
        <path d="M-114 -21 L-45 -13 L-35 -8 L-106 -15 Z" fill="#D1483B" />
        <text x="-66" y="-17" fontFamily="sans-serif" fontSize="8.8" fontWeight="800" letterSpacing="1.5" fill="#FFF7EB">ADV 160</text>
        <text x="-16" y="-17" fontFamily="sans-serif" fontSize="8.8" fontWeight="900" letterSpacing="1.1" fill="#E65345">RS</text>
        <path d="M37 11 L71 -61 L124 -58 L151 -34 L141 -16 L95 -3 L60 16 Z" fill={`url(#${gBronze})`} stroke="#B38860" strokeWidth="1.5" />
        <path d="M121 -50 L149 -34 L143 -26 L116 -39 Z" fill="#FFF2D2" stroke="#F0BE74" strokeWidth="1.2" />
        <path d="M-130 -45 C-108 -55 -72 -55 -42 -45 C-22 -38 -11 -26 18 -24 C35 -22 44 -14 37 -6 L-47 -13 L-125 -32 Z" fill="#221E1C" stroke="#4D4642" strokeWidth="1.3" />
        <path d="M96 -60 L116 -130 C119 -140 130 -140 135 -129 L134 -56 Z" fill="#E6F0FA" fillOpacity="0.28" stroke="#E6F0FA" strokeOpacity="0.7" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export default function ChocoStage({ revealed = false, reducedMotion = false }) {
  const viewer = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const model = viewer.current;
    if (!model) return undefined;
    let cancelled = false;
    const onLoad = () => {
      if (!cancelled) {
        setLoaded(true);
        setFailed(false);
        setProgress(100);
      }
    };
    const onError = () => {
      if (!cancelled) {
        setLoaded(false);
        setFailed(true);
      }
    };
    const onProgress = (event) => {
      if (!cancelled) {
        setProgress(Math.round(Math.max(0, Math.min(1, event.detail?.totalProgress || 0)) * 100));
      }
    };
    model.addEventListener('load', onLoad);
    model.addEventListener('error', onError);
    model.addEventListener('progress', onProgress);

    loadMotorcycleViewer()
      .then(async ({ ModelViewerElement }) => {
        if (cancelled) return;
        ModelViewerElement.dracoDecoderLocation = import.meta.env.DEV
          ? '/public/models/draco/'
          : '/models/draco/';
        await customElements.whenDefined('model-viewer');
        if (!cancelled && model.loaded) onLoad();
      })
      .catch(onError);

    return () => {
      cancelled = true;
      model.removeEventListener('load', onLoad);
      model.removeEventListener('error', onError);
      model.removeEventListener('progress', onProgress);
    };
  }, [attempt]);

  function retry() {
    setLoaded(false);
    setFailed(false);
    setProgress(0);
    setAttempt((value) => value + 1);
  }

  function resetView() {
    if (!viewer.current) return;
    viewer.current.cameraOrbit = ORBIT;
    viewer.current.fieldOfView = '30deg';
    if (reducedMotion) viewer.current.jumpCameraToGoal?.();
  }

  return (
    <div
      className={`mc-choco-stage${loaded ? ' is-loaded' : ''}${failed ? ' is-failed' : ''}${revealed ? ' is-revealed' : ''}`}
    >
      <div className="mc-choco-viewport">
        <model-viewer
          key={attempt}
          ref={viewer}
          src={attempt ? `${MODEL}?retry=${attempt}` : MODEL}
          alt="3D render ng Honda ADV 160 RS na kulay Quartz Brown Metallic — si CHOCOOO."
          camera-controls=""
          disable-pan
          disable-zoom
          touch-action="pan-y"
          loading="eager"
          reveal="auto"
          auto-rotate={revealed && !reducedMotion ? '' : undefined}
          auto-rotate-delay="400"
          rotation-per-second="14deg"
          camera-orbit={ORBIT}
          field-of-view="30deg"
          min-camera-orbit="auto 42deg auto"
          max-camera-orbit="auto 98deg auto"
          environment-image="neutral"
          exposure="1.18"
          shadow-intensity="0.85"
          shadow-softness="1"
          interaction-prompt="none"
        >
          <div slot="progress-bar" />
        </model-viewer>

        {!loaded && (
          <div className="mc-choco-fallback">
            <ChocoSvgFallback revealed={revealed} />
          </div>
        )}
      </div>

      {!loaded && !failed && (
        <div className="mc-choco-status" role="status">
          <span>Inihahanda si CHOCOOO… {progress}%</span>
        </div>
      )}

      {failed && (
        <div className="mc-choco-status" role="alert">
          <span>Narito pa rin ang illustration ni CHOCOOO.</span>
          <button type="button" className="mc-choco-mini-btn" onClick={retry}>
            Subukan ulit
          </button>
        </div>
      )}

      {loaded && (
        <div className="mc-choco-controls">
          <span>Hilain para paikuting si CHOCOOO</span>
          <button type="button" className="mc-choco-mini-btn" onClick={resetView}>
            Ibalik ang anggulo
          </button>
        </div>
      )}
    </div>
  );
}

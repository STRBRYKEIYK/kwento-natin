import { useEffect, useRef, useState } from 'react';

import { mediaUrl } from '../media.js';
import { AVOCADORIA_PHOTOS } from './avocadoriaData.js';

const MODEL = `${import.meta.env.DEV ? '/public' : ''}/models/avocadoria.glb`;
export const AVOCADORIA_ORBIT = '0deg 60deg 105%';

export default function AvocadoriaModel({ opened, onOpen }) {
  const viewer = useRef(null);
  const pointerStart = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!preference) return;
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const model = viewer.current;
    let cancelled = false;
    const onLoad = () => {
      if (!cancelled) { setLoaded(true); setFailed(false); setProgress(100); }
    };
    const onError = () => {
      if (!cancelled) { setLoaded(false); setFailed(true); }
    };
    const onProgress = event => {
      if (!cancelled) setProgress(Math.round(Math.max(0, Math.min(1, event.detail?.totalProgress || 0)) * 100));
    };
    model.addEventListener('load', onLoad);
    model.addEventListener('error', onError);
    model.addEventListener('progress', onProgress);
    import('@google/model-viewer').then(async ({ ModelViewerElement }) => {
      if (cancelled) return;
      ModelViewerElement.dracoDecoderLocation = import.meta.env.DEV ? '/public/models/draco/' : '/models/draco/';
      await customElements.whenDefined('model-viewer');
      if (!cancelled && model.loaded) onLoad();
    }).catch(onError);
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
    setAttempt(value => value + 1);
  }

  function resetView() {
    if (!viewer.current) return;
    viewer.current.cameraOrbit = AVOCADORIA_ORBIT;
    viewer.current.fieldOfView = '30deg';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) viewer.current.jumpCameraToGoal?.();
  }

  return <div className={`av-model-stage${loaded ? ' is-loaded' : ''}${failed ? ' is-failed' : ''}`}>
    <model-viewer key={attempt} ref={viewer} class="av-model-viewer"
      src={attempt ? `${MODEL}?retry=${attempt}` : MODEL}
      alt="ANG AVOCADORIA TIN NA NAGING LALAGYAN NG MGA ALAALA NINA CHICOOO AT CHICAAA."
      onPointerDown={event => {
        pointerStart.current = event.isPrimary === false ? null : { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      }}
      onPointerMove={event => {
        const start = pointerStart.current;
        if (start && event.pointerId === start.id && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 8) start.moved = true;
      }}
      onPointerCancel={() => { pointerStart.current = null; }}
      onPointerUp={event => {
        const start = pointerStart.current;
        pointerStart.current = null;
        if (loaded && !opened && start && event.pointerId === start.id && !start.moved && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) onOpen?.();
      }}
      style={{ width: '100%', height: '100%', minHeight: '320px', display: failed ? 'none' : 'block' }}
      auto-rotate={!opened && !reducedMotion ? '' : undefined} rotation-per-second="8deg"
      camera-controls disable-pan touch-action="pan-y" loading="eager" reveal="auto"
      camera-orbit={AVOCADORIA_ORBIT} field-of-view="30deg"
      min-camera-orbit="auto 5deg 60%" max-camera-orbit="auto 85deg 160%"
      environment-image="neutral" exposure="1.1" shadow-intensity="0.6" shadow-softness="1" interaction-prompt="none">
      <div slot="progress-bar" />
    </model-viewer>
    {!loaded && !failed && <div className="av-model-status" role="status">
      <span>INIHAHANDA ANG LATA NATIN… {progress}%</span>
      <progress value={progress} max="100" aria-label="PAGHAHANDA NG LATA" />
    </div>}
    {failed && <img className="av-model-fallback" src={mediaUrl(AVOCADORIA_PHOTOS[0].src)} alt={AVOCADORIA_PHOTOS[0].alt} />}
    {failed && <div className="av-model-status" role="alert">
      <p>HINDI LUMITAW ANG 3D LATA. MAAARI MO PA RING BUKSAN ANG MGA ALAALA AT BASAHIN ANG SULAT.</p>
      <button type="button" onClick={retry}>SUBUKAN ULIT</button>
    </div>}
    <div className="av-model-controls">
      <span>{loaded ? 'HILAIN PARA PAIKUTIN · KURUTIN PARA ILAPIT' : 'ISANG LATA, MARAMING ALAALA'}</span>
      <button type="button" onClick={resetView} disabled={!loaded}>IBALIK ANG TINGIN</button>
    </div>
  </div>;
}


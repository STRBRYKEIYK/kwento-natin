import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../media.js';
import { GANTSILYO_PHOTO } from './gantsilyoData.js';

const MODEL = `${import.meta.env.DEV ? '/public' : ''}/models/gantsilyo.glb`;
export const GANTSILYO_ORBIT = '180deg 65deg 105%';

export default function GantsilyoModel() {
  const viewer = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [decoderReady, setDecoderReady] = useState(false);

  useEffect(() => {
    const model = viewer.current;
    let cancelled = false;
    const onLoad = () => { if (!cancelled) { setLoaded(true); setFailed(false); setProgress(100); } };
    const onError = () => { if (!cancelled) { setLoaded(false); setFailed(true); } };
    const onProgress = event => {
      if (!cancelled) setProgress(Math.round(Math.max(0, Math.min(1, event.detail?.totalProgress || 0)) * 100));
    };
    model.addEventListener('load', onLoad);
    model.addEventListener('error', onError);
    model.addEventListener('progress', onProgress);
    import('@google/model-viewer').then(async ({ ModelViewerElement }) => {
      if (cancelled) return;
      ModelViewerElement.dracoDecoderLocation = import.meta.env.DEV ? '/public/models/draco/' : '/models/draco/';
      setDecoderReady(true);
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
    viewer.current.cameraOrbit = GANTSILYO_ORBIT;
    viewer.current.fieldOfView = '30deg';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) viewer.current.jumpCameraToGoal?.();
  }

  return <div className="gnt-viewer-shell">
    <model-viewer key={attempt} ref={viewer}
      src={decoderReady ? (attempt ? `${MODEL}?retry=${attempt}` : MODEL) : undefined}
      alt="3D NA ALAALA NG BLUE AT WHITE NA CROCHET BOUQUET NA IBINIGAY MO SA AKIN."
      style={{ width: '100%', height: '430px', display: failed ? 'none' : 'block' }}
      camera-controls disable-pan touch-action="pan-y" loading="eager" reveal="auto"
      camera-orbit={GANTSILYO_ORBIT} field-of-view="30deg"
      min-camera-orbit="auto 5deg 60%" max-camera-orbit="auto 90deg 170%"
      environment-image="neutral" exposure="1.2" shadow-intensity="0.5" shadow-softness="1" interaction-prompt="none">
      <div slot="progress-bar" />
    </model-viewer>
    {!loaded && !failed && <div role="status">
      <p>INIHAHANDA ANG MGA BULAKLAK… {progress}%</p>
      <progress value={progress} max="100" aria-label="PAGHAHANDA NG BOUQUET" />
    </div>}
    {failed && <div role="alert">
      <img src={mediaUrl(GANTSILYO_PHOTO.src)} alt={GANTSILYO_PHOTO.alt} style={{ width: '100%', maxHeight: '430px', objectFit: 'contain' }} />
      <p>HINDI LUMITAW ANG 3D BOUQUET. BUKSAN PA RIN ANG MGA BULAKLAK SA IBABA AT BASAHIN ANG SULAT.</p>
      <button className="gnt-btn" type="button" onClick={retry}>SUBUKAN ULIT</button>
    </div>}
    <p>{loaded ? 'HILAIN PARA PAIKUTIN · KURUTIN PARA ILAPIT' : 'MGA BULAKLAK MONG INIINGATAN KO'}</p>
    <button className="gnt-btn" type="button" disabled={!loaded} onClick={resetView}>IBALIK ANG TINGIN</button>
  </div>;
}

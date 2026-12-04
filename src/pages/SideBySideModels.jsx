import { useEffect, useRef, useState } from 'react';
import modelUrl from '../assets/sidebyside-capybara-web.glb?url';
import { mediaUrl } from '../media';

let viewerModule;
export function loadSideBySideViewer() {
  viewerModule ||= import('@google/model-viewer').catch(error => { viewerModule = null; throw error; });
  return viewerModule;
}

function Plush({ name, kind, poster }) {
  const viewer = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('loading');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const element = viewer.current;
    let cancelled = false;
    setStatus('loading');
    setProgress(0);
    const finish = () => { clearTimeout(timeout); if (!cancelled) setStatus('loaded'); };
    const fail = () => { clearTimeout(timeout); if (!cancelled) setStatus('failed'); };
    const update = event => { if (!cancelled) setProgress(Math.round((event.detail?.totalProgress || 0) * 100)); };
    const timeout = setTimeout(fail, 45000);
    element.addEventListener('load', finish);
    element.addEventListener('error', fail);
    element.addEventListener('progress', update);
    loadSideBySideViewer().then(() => { if (!cancelled && element.loaded) finish(); }).catch(fail);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      element.removeEventListener('load', finish);
      element.removeEventListener('error', fail);
      element.removeEventListener('progress', update);
    };
  }, [attempt]);

  return <div className={`sbs-model-unit sbs-model-${kind} is-${status}`}>
    <model-viewer key={attempt} ref={viewer} src={attempt ? `${modelUrl}?retry=${attempt}` : modelUrl}
      poster={mediaUrl(poster)} alt={`${name}, ISANG LIGHT BROWN NA CAPYBARA NA MAY NAKAPIKIT NA MATA.`}
      style={{ width: '100%', height: '100%', minHeight: '180px' }}
      camera-controls disable-pan disable-zoom touch-action="pan-y" loading="eager" reveal="auto"
      camera-orbit="0deg 78deg 2.8m" field-of-view="30deg" interaction-prompt="none"
      environment-image="neutral" exposure="1" shadow-intensity="0.7" shadow-softness="1">
      <div slot="progress-bar" />
    </model-viewer>
    {status === 'loading' && <div className="sbs-model-status" role="status">
      <span>PARATING NA SI {name}…</span><progress value={progress} max="100" aria-label={`PAG-LOAD KAY ${name}`} />
    </div>}
    {status === 'failed' && <div className="sbs-model-status sbs-model-error" role="alert">
      <span>NANDITO PA RIN ANG MGA LITRATO AT KWENTO NI {name}.</span>
      <button type="button" onClick={() => setAttempt(value => value + 1)}>SUBUKAN ULIT SI {name}</button>
    </div>}
  </div>;
}

// Two instances of the same reference model represent the matching plushies.
export default function SideBySideModels({ together = false }) {
  return <div className={`sbs-model-pair${together ? ' is-together' : ''}`}>
    <Plush name="CHICOBARA" kind="chicobara" poster="/assets/sidebyside/chicobara-tulips.jpg" />
    <Plush name="CHICABARA" kind="chicabara" poster="/assets/sidebyside/chicabara-flowers.jpg" />
  </div>;
}

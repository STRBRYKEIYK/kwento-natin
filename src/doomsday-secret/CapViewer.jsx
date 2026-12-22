import { useEffect, useRef, useState } from 'react';

const DEFAULT_ORBIT = '26deg 76deg 108%';

export default function CapViewer({ model, onFallbackToPhotos }) {
  const viewerRef = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  const initialOrbit = model?.cameraOrbit || DEFAULT_ORBIT;
  const srcUrl = model?.url ? (attempt ? `${model.url}?retry=${attempt}` : model.url) : '';

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !srcUrl) return undefined;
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
    const onProgress = event => {
      if (!cancelled) {
        setProgress(Math.round(Math.max(0, Math.min(1, event.detail?.totalProgress || 0)) * 100));
      }
    };

    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    el.addEventListener('progress', onProgress);

    import('@google/model-viewer')
      .then(async ({ ModelViewerElement }) => {
        if (cancelled) return;
        ModelViewerElement.dracoDecoderLocation = import.meta.env.DEV
          ? '/public/models/draco/'
          : '/models/draco/';
        await customElements.whenDefined('model-viewer');
        if (!cancelled && el.loaded) onLoad();
      })
      .catch(onError);

    return () => {
      cancelled = true;
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
      el.removeEventListener('progress', onProgress);
    };
  }, [attempt, srcUrl]);

  const resetView = () => {
    if (!viewerRef.current) return;
    viewerRef.current.cameraOrbit = initialOrbit;
    viewerRef.current.fieldOfView = '30deg';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      viewerRef.current.jumpCameraToGoal?.();
    }
  };

  const retry = () => {
    setLoaded(false);
    setFailed(false);
    setProgress(0);
    setAttempt(v => v + 1);
  };

  if (!model?.url) return null;

  return (
    <div className={`ds-viewer-stage${loaded ? ' is-loaded' : ''}${failed ? ' is-failed' : ''}`}>
      <model-viewer
        key={attempt}
        ref={viewerRef}
        class="ds-model-viewer"
        src={srcUrl}
        poster={model.posterUrl || undefined}
        alt={model.alt || 'Interactive 3D view'}
        camera-controls
        disable-pan
        touch-action="pan-y"
        loading="eager"
        reveal="auto"
        camera-orbit={initialOrbit}
        field-of-view="30deg"
        min-camera-orbit="auto 12deg 65%"
        max-camera-orbit="auto 100deg 175%"
        environment-image="neutral"
        exposure="1.05"
        shadow-intensity="0.65"
        shadow-softness="0.9"
        interaction-prompt="none"
        style={{ width: '100%', height: '100%', display: failed ? 'none' : 'block' }}
      >
        <div slot="progress-bar" />
      </model-viewer>

      {!loaded && !failed ? (
        <div className="ds-viewer-status" role="status">
          <span>Loading 3D view… {progress}%</span>
          <progress value={progress} max="100" aria-label="Loading 3D view" />
        </div>
      ) : null}

      {failed ? (
        <div className="ds-viewer-fallback" role="alert">
          <p>Hindi ma-load ang 3D view sa device na ito. Pwede mo pa ring tingnan lahat ng photos.</p>
          <div className="ds-viewer-fallback-actions">
            <button type="button" className="ds-retry-btn ds-retry-btn--dark" onClick={retry}>
              Subukan ulit
            </button>
            {onFallbackToPhotos ? (
              <button
                type="button"
                className="ds-retry-btn ds-retry-btn--dark"
                onClick={onFallbackToPhotos}
              >
                Balik sa Photos
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="ds-viewer-controls">
        <span>{loaded ? 'Drag to rotate · Pinch to zoom' : 'Interactive 360° preview'}</span>
        <button type="button" className="ds-viewer-reset" onClick={resetView} disabled={!loaded}>
          Reset view
        </button>
      </div>
    </div>
  );
}

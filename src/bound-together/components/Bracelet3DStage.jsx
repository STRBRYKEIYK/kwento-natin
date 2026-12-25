import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  createContactShadow,
  createStudioLighting,
  easeOutCubic,
  isWebGLSupported,
  loadBraceletModel,
} from '../three/braceletLoader.js';

const CLOSEUP_CAM = { x: 0, y: 0.14, z: 2.38 };
const INSPECT_CAM = { x: 1.05, y: 0.85, z: 2.95 };

// Computes a responsive camera distance so the entire 1.84-unit bracelet + silver bezel clips
// always fit cleanly inside narrow portrait mobile viewports (360px–430px) with breathing room.
function responsiveCloseUpZ(w, h) {
  const aspect = w / Math.max(h, 1);
  return Math.min(4.65, Math.max(CLOSEUP_CAM.z, 4.12 / aspect));
}

function responsiveInspectZ(w, h) {
  const aspect = w / Math.max(h, 1);
  return Math.min(5.2, Math.max(INSPECT_CAM.z, 4.65 / aspect));
}

export function Bracelet3DStage({ bracelet, index = 0 }) {
  const containerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const apiRef = useRef(null);

  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState(() => (isWebGLSupported() ? 'idle' : 'fallback'));
  const [viewMode, setViewMode] = useState('closeup');

  // Track viewport visibility to lazy-load on approach and pause rAF off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry?.isIntersecting) setInView(true);
        else setInView(false);
      },
      { rootMargin: '180px 0px', threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const inViewRef = useRef(inView);
  inViewRef.current = inView;
  const hasEnteredRef = useRef(false);
  if (inView) hasEnteredRef.current = true;

  // Mount Three.js scene once the stage approaches the viewport
  useEffect(() => {
    if (!hasEnteredRef.current || status === 'fallback') return undefined;
    const host = canvasHostRef.current;
    if (!host) return undefined;
    if (!isWebGLSupported()) {
      setStatus('fallback');
      return undefined;
    }

    let disposed = false;
    let rafId = 0;
    let resizeObserver = null;
    let cleanupThree = null;

    setStatus('loading');

    Promise.all([
      import('three'),
      import('three/examples/jsm/controls/OrbitControls.js'),
      loadBraceletModel(bracelet.modelUrl),
    ])
      .then(([THREE, { OrbitControls }, model]) => {
        if (disposed || !host) return;

        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          });
        } catch {
          if (!disposed) setStatus('fallback');
          return;
        }

        const width = host.clientWidth || 340;
        const height = host.clientHeight || 300;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
        renderer.domElement.className = 'bt-3d-canvas';
        renderer.domElement.setAttribute(
          'aria-label',
          `${bracelet.owner} interactive 3D ${bracelet.reference} bracelet`,
        );
        host.textContent = '';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 30);
        camera.position.set(CLOSEUP_CAM.x, CLOSEUP_CAM.y, responsiveCloseUpZ(width, height));

        const studio = createStudioLighting(renderer, scene, {
          accentIntensity: bracelet.revealStyle === 'champagne-emerge' ? 1.5 : 1.05,
        });
        const shadow = createContactShadow({ radius: 1.48, opacity: 0.56 });
        scene.add(shadow.mesh);

        const pivot = new THREE.Group();
        pivot.add(model);
        scene.add(pivot);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.065;
        controls.enablePan = false;
        controls.minDistance = 1.75;
        controls.maxDistance = 5.4;
        controls.minPolarAngle = 0.3;
        controls.maxPolarAngle = Math.PI - 0.3;
        controls.target.set(0, 0, 0);

        const reducedMotion = Boolean(
          window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
        );

        let revealElapsed = reducedMotion ? 99 : 0;
        let revealActive = !reducedMotion;
        let cameraGoal = null;
        let userInteracted = false;

        controls.addEventListener('start', () => {
          userInteracted = true;
          revealActive = false;
          cameraGoal = null;
        });

        const startReveal = () => {
          userInteracted = false;
          cameraGoal = null;
          const nw = host.clientWidth || 340;
          const nh = host.clientHeight || 300;
          const restZ = responsiveCloseUpZ(nw, nh);
          pivot.position.set(0, 0, 0);
          pivot.rotation.set(0, 0, 0);
          pivot.scale.setScalar(1);
          camera.position.set(CLOSEUP_CAM.x, CLOSEUP_CAM.y, restZ);
          controls.target.set(0, 0, 0);
          controls.update();

          if (reducedMotion) {
            revealActive = false;
            revealElapsed = 99;
            return;
          }
          revealElapsed = 0;
          revealActive = true;
        };

        const tweenCamera = (pos, mode) => {
          setViewMode(mode);
          revealActive = false;
          pivot.rotation.set(0, 0, 0);
          pivot.position.set(0, 0, 0);
          pivot.scale.setScalar(1);
          const nw = host.clientWidth || 340;
          const nh = host.clientHeight || 300;
          const targetZ = mode === 'inspect' ? responsiveInspectZ(nw, nh) : responsiveCloseUpZ(nw, nh);
          if (reducedMotion) {
            camera.position.set(pos.x, pos.y, targetZ);
            controls.target.set(0, 0, 0);
            controls.update();
            cameraGoal = null;
          } else {
            cameraGoal = new THREE.Vector3(pos.x, pos.y, targetZ);
          }
        };

        apiRef.current = {
          focusCloseUp: () => tweenCamera(CLOSEUP_CAM, 'closeup'),
          focusInspect: () => tweenCamera(INSPECT_CAM, 'inspect'),
          replayReveal: () => {
            setViewMode('closeup');
            startReveal();
          },
        };

        startReveal();
        setStatus('ready');

        resizeObserver = new ResizeObserver(() => {
          if (disposed || !host) return;
          const nw = host.clientWidth || 340;
          const nh = host.clientHeight || 300;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
          if (!userInteracted) {
            camera.position.z = responsiveCloseUpZ(nw, nh);
          }
          renderer.render(scene, camera);
        });
        resizeObserver.observe(host);

        let lastTime = performance.now();
        const animate = now => {
          if (disposed) return;
          rafId = window.requestAnimationFrame(animate);
          const dt = Math.min(0.05, (now - lastTime) / 1000);
          lastTime = now;

          if (!inViewRef.current) return;

          if (revealActive && !userInteracted) {
            revealElapsed += dt;
            const nw = host.clientWidth || 340;
            const nh = host.clientHeight || 300;
            const restZ = responsiveCloseUpZ(nw, nh);
            if (bracelet.revealStyle === 'rotate-to-closeup') {
              // Chico's Matthew 19:26: graceful showcase turn settling into centered Scripture close-up
              const duration = 2.45;
              const p = easeOutCubic(revealElapsed / duration);
              pivot.rotation.y = (1 - p) * Math.PI * 0.48;
              pivot.rotation.x = (1 - p) * 0.16;
              camera.position.set(
                0,
                0.48 - 0.34 * p,
                (restZ + 0.92) - 0.92 * p,
              );
              studio.champagneSpot.intensity = 1.6 * (1 - p * 0.65);
              if (revealElapsed >= duration) {
                pivot.rotation.set(0, 0, 0);
                camera.position.set(CLOSEUP_CAM.x, CLOSEUP_CAM.y, restZ);
                revealActive = false;
              }
            } else {
              // Chica's Philippians 4:13: emerges softly from warm champagne-gold illumination
              const duration = 2.35;
              const p = easeOutCubic(revealElapsed / duration);
              pivot.position.y = (1 - p) * -0.16;
              pivot.rotation.y = (1 - p) * -0.36;
              pivot.scale.setScalar(0.92 + 0.08 * p);
              camera.position.set(0, 0.24 - 0.1 * p, (restZ + 0.72) - 0.72 * p);
              studio.champagneSpot.intensity = 4.2 * Math.sin(p * Math.PI) + 0.7 * p;
              if (revealElapsed >= duration) {
                pivot.position.set(0, 0, 0);
                pivot.rotation.set(0, 0, 0);
                pivot.scale.setScalar(1);
                camera.position.set(CLOSEUP_CAM.x, CLOSEUP_CAM.y, restZ);
                studio.champagneSpot.intensity = 0.7;
                revealActive = false;
              }
            }
          }

          if (cameraGoal) {
            camera.position.lerp(cameraGoal, 0.085);
            controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.1);
            if (camera.position.distanceTo(cameraGoal) < 0.015) {
              camera.position.copy(cameraGoal);
              cameraGoal = null;
            }
          }

          controls.update();
          renderer.render(scene, camera);
        };
        rafId = window.requestAnimationFrame(animate);

        cleanupThree = () => {
          window.cancelAnimationFrame(rafId);
          resizeObserver?.disconnect();
          controls.dispose();
          shadow.dispose();
          studio.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
          apiRef.current = null;
        };
      })
      .catch(() => {
        if (!disposed) setStatus('fallback');
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      cleanupThree?.();
    };
  }, [bracelet.modelUrl, bracelet.owner, bracelet.reference, bracelet.revealStyle, hasEnteredRef.current]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCloseUp = useCallback(() => apiRef.current?.focusCloseUp(), []);
  const handleInspect = useCallback(() => apiRef.current?.focusInspect(), []);
  const handleReplay = useCallback(() => apiRef.current?.replayReveal(), []);

  return (
    <motion.article
      ref={containerRef}
      className={`bt-3d-stage bt-3d-stage--${bracelet.id}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.9, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="bt-3d-stage__head">
        <div className="bt-owner-badge">
          <span className="bt-owner-badge__label">{bracelet.owner}</span>
          <span className="bt-owner-badge__sep" aria-hidden="true">·</span>
          <span className="bt-owner-badge__ref">{bracelet.reference}</span>
        </div>
        <p className="bt-3d-stage__cue">
          {status === 'ready' ? 'Drag to rotate 360° · Pinch to zoom' : bracelet.craftShort}
        </p>
      </div>

      <div className="bt-3d-canvas-wrap">
        <span className="bt-bstage__spotlight" aria-hidden="true" />
        <div className="bt-3d-canvas-host" ref={canvasHostRef} />

        {/* Graceful photographic cutout shown while loading or on non-WebGL devices */}
        {status !== 'ready' ? (
          <div className="bt-3d-fallback">
            <img
              src={bracelet.frontAsset.src}
              width={bracelet.frontAsset.width}
              height={bracelet.frontAsset.height}
              alt={bracelet.frontAsset.alt}
              loading="lazy"
              decoding="async"
              className="bt-3d-fallback__img"
            />
            {status === 'loading' ? (
              <span className="bt-3d-loader" role="status">
                Preparing 3D keepsake…
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {status === 'ready' ? (
        <div className="bt-3d-toolbar" role="group" aria-label={`${bracelet.owner} 3D camera controls`}>
          <button
            type="button"
            className={`bt-chip ${viewMode === 'closeup' ? 'is-active' : ''}`}
            aria-pressed={viewMode === 'closeup'}
            onClick={handleCloseUp}
          >
            Engraving Close-Up
          </button>
          <button
            type="button"
            className={`bt-chip ${viewMode === 'inspect' ? 'is-active' : ''}`}
            aria-pressed={viewMode === 'inspect'}
            onClick={handleInspect}
          >
            360° Inspect
          </button>
          <button type="button" className="bt-chip" onClick={handleReplay}>
            Replay Reveal
          </button>
        </div>
      ) : null}

      <div className="bt-3d-copy">
        <p className="bt-3d-copy__verse">“{bracelet.verse}”</p>
        <p className="bt-3d-copy__ref">{bracelet.reference}</p>
        <p className="bt-personal-note">“{bracelet.personalMessage}”</p>
        <p className="bt-bstage__craft">{bracelet.craftNote}</p>
      </div>
    </motion.article>
  );
}

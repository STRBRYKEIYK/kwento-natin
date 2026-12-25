import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createContactShadow,
  createStudioLighting,
  easeOutCubic,
  isWebGLSupported,
  loadBraceletModel,
} from '../three/braceletLoader.js';

/**
 * Single-canvas Three.js Cinematic Union scene.
 *
 * Chico's Matthew 19:26 bracelet enters from the LEFT.
 * Chica's Philippians 4:13 bracelet enters from the RIGHT.
 * Both rotate gracefully toward each other and settle side by side
 * with engravings facing the camera and zero clipping.
 */
export function BraceletUnion3D({ matthew, philippians }) {
  const wrapRef = useRef(null);
  const hostRef = useRef(null);
  const apiRef = useRef(null);

  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState(() => (isWebGLSupported() ? 'idle' : 'fallback'));

  useEffect(() => {
    const el = wrapRef.current;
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
      { rootMargin: '200px 0px', threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const inViewRef = useRef(inView);
  inViewRef.current = inView;
  const hasEnteredRef = useRef(false);
  if (inView) hasEnteredRef.current = true;

  useEffect(() => {
    if (!hasEnteredRef.current || status === 'fallback') return undefined;
    const host = hostRef.current;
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
      loadBraceletModel(matthew.modelUrl),
      loadBraceletModel(philippians.modelUrl),
    ])
      .then(([THREE, { OrbitControls }, leftModel, rightModel]) => {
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

        const isStackedLayout = (w, h) => w / Math.max(h, 1) < 1.38;

        const getCameraZ = (w, h) => {
          const aspect = w / Math.max(h, 1);
          if (isStackedLayout(w, h)) {
            // Portrait mobile: bracelets stack vertically so BOTH show large and uncropped
            return Math.min(5.1, Math.max(3.65, 4.15 / aspect));
          }
          // Desktop side-by-side: symmetric frame fitting both bracelets with generous margins
          return Math.min(5.6, Math.max(4.15, 4.9 / aspect * 1.18));
        };

        const width = host.clientWidth || 360;
        const height = host.clientHeight || 340;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.domElement.className = 'bt-3d-canvas';
        renderer.domElement.setAttribute(
          'aria-label',
          'Chico Matthew 19:26 bracelet and Chica Philippians 4:13 bracelet coming together in 3D',
        );
        host.textContent = '';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 35);
        camera.position.set(0, 0.18, getCameraZ(width, height));

        const studio = createStudioLighting(renderer, scene, { accentIntensity: 1.35 });
        const leftShadow = createContactShadow({ radius: 1.25, opacity: 0.48 });
        const rightShadow = createContactShadow({ radius: 1.25, opacity: 0.48 });
        scene.add(leftShadow.mesh);
        scene.add(rightShadow.mesh);

        // Official Union Placement: CHICO (Matthew 19:26) LEFT / TOP, CHICA (Philippians 4:13) RIGHT / BOTTOM
        const leftGroup = new THREE.Group();
        leftGroup.add(leftModel);
        scene.add(leftGroup);

        const rightGroup = new THREE.Group();
        rightGroup.add(rightModel);
        scene.add(rightGroup);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.065;
        controls.enablePan = false;
        controls.minDistance = 2.6;
        controls.maxDistance = 7.4;
        controls.minPolarAngle = 0.32;
        controls.maxPolarAngle = Math.PI - 0.32;
        controls.target.set(0, 0, 0);

        const reducedMotion = Boolean(
          window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
        );

        let unionElapsed = reducedMotion ? 99 : 0;
        let unionActive = !reducedMotion;
        let cameraGoal = null;
        let userInteracted = false;

        controls.addEventListener('start', () => {
          userInteracted = true;
          unionActive = false;
          cameraGoal = null;
        });

        const applyUnionPose = p => {
          const nw = host.clientWidth || 360;
          const nh = host.clientHeight || 340;
          const stacked = isStackedLayout(nw, nh);

          if (stacked) {
            // Portrait mobile: Chico slides in from left -> upper center; Chica from right -> lower center
            leftGroup.position.set(-2.3 * (1 - p), 0.56, 0);
            rightGroup.position.set(2.3 * (1 - p), -0.56, 0);
            leftShadow.mesh.position.set(leftGroup.position.x, 0.24, 0);
            rightShadow.mesh.position.set(rightGroup.position.x, -0.88, 0);
          } else {
            // Wide desktop: Chico left (-1.14), Chica right (+1.14) — clean breathing room, zero clipping
            leftGroup.position.set(-3.1 + (3.1 - 1.14) * p, 0, 0);
            rightGroup.position.set(3.1 - (3.1 - 1.14) * p, 0, 0);
            leftShadow.mesh.position.set(leftGroup.position.x, -0.32, 0);
            rightShadow.mesh.position.set(rightGroup.position.x, -0.32, 0);
          }

          // Keep engraved front plates turned gently inward (never flashing back-side straps mid-spin)
          leftGroup.rotation.y = (1 - p) * 0.34;
          rightGroup.rotation.y = -(1 - p) * 0.34;
          studio.champagneSpot.intensity = 2.4 * Math.sin(p * Math.PI) + 0.45 * p;
        };

        const startUnion = () => {
          userInteracted = false;
          cameraGoal = null;
          const nw = host.clientWidth || 360;
          const nh = host.clientHeight || 340;
          camera.position.set(0, 0.18, getCameraZ(nw, nh));
          controls.target.set(0, 0, 0);
          controls.update();

          if (reducedMotion) {
            applyUnionPose(1);
            unionActive = false;
            unionElapsed = 99;
          } else {
            applyUnionPose(0);
            unionElapsed = 0;
            unionActive = true;
          }
        };

        apiRef.current = {
          replayUnion: startUnion,
          focusPair: () => {
            unionActive = false;
            applyUnionPose(1);
            const nw = host.clientWidth || 360;
            const nh = host.clientHeight || 340;
            const goal = new THREE.Vector3(0, 0.16, getCameraZ(nw, nh) * 0.94);
            if (reducedMotion) {
              camera.position.copy(goal);
              controls.target.set(0, 0, 0);
              controls.update();
            } else {
              cameraGoal = goal;
            }
          },
        };

        startUnion();
        setStatus('ready');

        resizeObserver = new ResizeObserver(() => {
          if (disposed || !host) return;
          const nw = host.clientWidth || 360;
          const nh = host.clientHeight || 340;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
          if (!unionActive) applyUnionPose(1);
          if (!userInteracted) {
            camera.position.set(0, 0.18, getCameraZ(nw, nh));
            controls.target.set(0, 0, 0);
            controls.update();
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

          if (unionActive && !userInteracted) {
            const duration = 2.8;
            unionElapsed += dt;
            const p = easeOutCubic(unionElapsed / duration);
            applyUnionPose(p);
            if (unionElapsed >= duration) {
              applyUnionPose(1);
              unionActive = false;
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
          leftShadow.dispose();
          rightShadow.dispose();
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
  }, [matthew.modelUrl, philippians.modelUrl, hasEnteredRef.current]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleReplay = useCallback(() => apiRef.current?.replayUnion(), []);
  const handleFocusPair = useCallback(() => apiRef.current?.focusPair(), []);

  return (
    <div ref={wrapRef} className="bt-union-stage">
      <div className="bt-union-stage__canvas-wrap">
        <span className="bt-union-stage__glow" aria-hidden="true" />
        <div ref={hostRef} className="bt-3d-canvas-host" />

        {status !== 'ready' ? (
          <div className="bt-union-fallback">
            <div className="bt-union-fallback__item">
              <img
                src={matthew.frontAsset.src}
                width={matthew.frontAsset.width}
                height={matthew.frontAsset.height}
                alt={matthew.frontAsset.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="bt-union-fallback__item">
              <img
                src={philippians.frontAsset.src}
                width={philippians.frontAsset.width}
                height={philippians.frontAsset.height}
                alt={philippians.frontAsset.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            {status === 'loading' ? (
              <span className="bt-3d-loader" role="status">
                Bringing both bracelets together…
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="bt-union-labels">
        <div className="bt-union-label">
          <span className="bt-owner-badge__label">{matthew.owner}</span>
          <span className="bt-union-label__ref">{matthew.reference}</span>
        </div>
        <span className="bt-union-labels__thread" aria-hidden="true" />
        <div className="bt-union-label">
          <span className="bt-owner-badge__label">{philippians.owner}</span>
          <span className="bt-union-label__ref">{philippians.reference}</span>
        </div>
      </div>

      {status === 'ready' ? (
        <div className="bt-3d-toolbar bt-3d-toolbar--center" role="group" aria-label="Cinematic union camera controls">
          <button type="button" className="bt-chip" onClick={handleFocusPair}>
            Close-Up Pair
          </button>
          <button type="button" className="bt-chip" onClick={handleReplay}>
            Replay Union
          </button>
        </div>
      ) : null}
    </div>
  );
}

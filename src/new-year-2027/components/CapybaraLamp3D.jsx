import { useEffect, useRef, useState } from 'react';
import { MODELS, resolveAsset } from '../config/experienceConfig.js';
import { ASSETS } from '../config/experienceConfig.js';

function supportsWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Interactive Three.js duo scene reusing `/models/tahanan/capybara.glb`.
 * CHICOOOBARA (left, belongs to CHICAAAA) and CHICAAABARAAA (right, belongs to CHICOOOO)
 * sitting warmly together under a soft golden lamp.
 */
export default function CapybaraLamp3D() {
  const hostRef = useRef(null);
  const [status, setStatus] = useState(() => (supportsWebGL() ? 'loading' : 'fallback'));

  useEffect(() => {
    const host = hostRef.current;
    if (!host || status === 'fallback') return undefined;

    let disposed = false;
    let rafId = 0;
    let cleanup = null;

    Promise.all([
      import('three'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
      import('three/examples/jsm/loaders/DRACOLoader.js'),
      import('three/examples/jsm/controls/OrbitControls.js'),
    ])
      .then(([THREE, { GLTFLoader }, { DRACOLoader }, { OrbitControls }]) => {
        if (disposed || !host) return;
        const width = host.clientWidth || 320;
        const height = host.clientHeight || 240;

        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        } catch {
          if (!disposed) setStatus('fallback');
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        host.textContent = '';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 25);
        camera.position.set(0, 1.15, 3.6);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.minDistance = 2.0;
        controls.maxDistance = 5.8;
        controls.target.set(0, 0.35, 0);

        // Warm lamp lighting
        scene.add(new THREE.AmbientLight(0xfff1d6, 0.72));
        scene.add(new THREE.HemisphereLight(0xffe4b5, 0x101a32, 0.75));
        const lamp = new THREE.PointLight(0xffd292, 4.2, 8, 1.8);
        lamp.position.set(0, 2.2, 0.6);
        scene.add(lamp);
        const rim = new THREE.DirectionalLight(0xe9be83, 0.9);
        rim.position.set(-2.2, 2.5, -2.5);
        scene.add(rim);

        // Subtle warm tabletop disc
        const discGeo = new THREE.CylinderGeometry(1.75, 1.85, 0.08, 40);
        const discMat = new THREE.MeshStandardMaterial({ color: 0x2a1f18, roughness: 0.85, metalness: 0.05 });
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.position.y = -0.04;
        scene.add(disc);

        const draco = new DRACOLoader();
        draco.setDecoderPath(import.meta.env.DEV ? '/public/models/draco/' : '/models/draco/');
        const loader = new GLTFLoader();
        loader.setDRACOLoader(draco);

        loader.load(
          resolveAsset(MODELS.capybara),
          gltf => {
            if (disposed) return;
            const template = gltf.scene;
            const left = template.clone(true);
            left.position.set(-0.56, 0, 0);
            left.rotation.y = 0.28;
            left.scale.setScalar(0.96);

            const right = template.clone(true);
            right.position.set(0.56, 0, 0);
            right.rotation.y = -0.28;
            right.scale.setScalar(0.96);

            scene.add(left, right);
            setStatus('ready');
          },
          undefined,
          () => {
            if (!disposed) setStatus('fallback');
          },
        );

        const onResize = () => {
          if (disposed || !host) return;
          const w = host.clientWidth || 320;
          const h = host.clientHeight || 240;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize, { passive: true });

        const tick = () => {
          if (disposed) return;
          rafId = window.requestAnimationFrame(tick);
          controls.update();
          renderer.render(scene, camera);
        };
        rafId = window.requestAnimationFrame(tick);

        cleanup = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener('resize', onResize);
          controls.dispose();
          discGeo.dispose();
          discMat.dispose();
          draco.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
        };
      })
      .catch(() => {
        if (!disposed) setStatus('fallback');
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      cleanup?.();
    };
  }, [status]);

  if (status === 'fallback') {
    return (
      <div className="ny27-capy-fallback">
        <img src={ASSETS.togetherOnCall} alt="CHICOOOBARA and CHICAAABARAAA together on video call" loading="lazy" />
      </div>
    );
  }

  return (
    <div className="ny27-capy-3d-wrap">
      <div ref={hostRef} className="ny27-capy-3d-host" aria-label="Interactive 3D scene of CHICOOOBARA and CHICAAABARAAA under a warm lamp" />
      <div className="ny27-capy-3d-labels">
        <span>CHICOOOBARA (Chica’s)</span>
        <span>CHICAAABARAAA (Chico’s)</span>
      </div>
      {status === 'loading' ? <p className="ny27-loader-text">Setting them under the lamp…</p> : null}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DEFAULT_MODELS = {
  turntable: '/models/plaka/turntable.glb',
  vinyl: '/models/plaka/vinyl.glb',
};

const DEFAULT_COVER = '/menu/img/plaka.svg';
const RPM_33_RAD_PER_SEC = ((33 + 1 / 3) * Math.PI * 2) / 60;
const TURNTABLE_SCALE = 2.05;
const VINYL_TARGET_THICKNESS = 0.024;
const MOUNTED_PHASES = new Set(['mounted', 'ready', 'playing', 'paused', 'ended', 'error']);

function resolveAssetPath(path) {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith('/public/')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return import.meta.env?.DEV ? `/public${normalized}` : normalized;
}

function disposeObject3D(root) {
  if (!root) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse((node) => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material) {
      const list = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of list) {
        materials.add(mat);
        for (const value of Object.values(mat)) {
          if (value && value.isTexture) textures.add(value);
        }
      }
    }
  });

  root.removeFromParent();
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) {
    const img = texture.image;
    texture.dispose();
    if (img && typeof img.close === 'function') img.close();
  }
}

// Calibrated from the supplied source mesh in native coordinates, then scaled once.
// Spindle tip vertices y > .37 average x=-.108786,z=-.031566;
// the platter surface's 99th-percentile height is .359650 (no tonearm vertices).
function detectPlatterPlacementWorld() {
  return {
    x: -0.108786 * TURNTABLE_SCALE,
    y: 0.359650 * TURNTABLE_SCALE,
    z: -0.031566 * TURNTABLE_SCALE,
    diameter: 0.603 * TURNTABLE_SCALE,
  };
}

function getTargetVinylPose(phase, platterWorld) {
  const mountedY = platterWorld.y + VINYL_TARGET_THICKNESS * 0.5 + 0.004;

  if (phase === 'opened') {
    // Coherent handoff: disc has slid out from the sleeve on the left, angled gently toward the platter
    return {
      visible: true,
      pos: new THREE.Vector3(platterWorld.x - 1.12, mountedY + 0.34, platterWorld.z + 0.42),
      rot: new THREE.Euler(0.32, 0.16, -0.22),
      scale: 0.96,
    };
  }

  if (MOUNTED_PHASES.has(phase)) {
    return {
      visible: true,
      pos: new THREE.Vector3(platterWorld.x, mountedY, platterWorld.z),
      rot: new THREE.Euler(0, 0, 0),
      scale: 1,
    };
  }

  // Sealed / loading: tucked inside sleeve off to the left
  return {
    visible: false,
    pos: new THREE.Vector3(platterWorld.x - 1.5, mountedY + 0.24, platterWorld.z + 0.54),
    rot: new THREE.Euler(0.42, 0.2, -0.28),
    scale: 0.9,
  };
}

function getTargetCameraPose(phase, isCompact) {
  const distScale = isCompact ? 1.24 : 1.0;

  if (phase === 'loading' || phase === 'sealed') {
    return {
      pos: new THREE.Vector3(-0.35 * distScale, 2.05 * distScale, 2.75 * distScale),
      target: new THREE.Vector3(-0.04, 0.36, 0.02),
    };
  }
  if (phase === 'opened') {
    return {
      pos: new THREE.Vector3(-0.62 * distScale, 1.98 * distScale, 2.86 * distScale),
      target: new THREE.Vector3(-0.36, 0.44, 0.12),
    };
  }
  if (phase === 'ready' || phase === 'playing') {
    return {
      pos: new THREE.Vector3(0.18 * distScale, 1.72 * distScale, 2.18 * distScale),
      target: new THREE.Vector3(-0.1, 0.46, 0.0),
    };
  }
  return {
    pos: new THREE.Vector3(0.08 * distScale, 1.88 * distScale, 2.44 * distScale),
    target: new THREE.Vector3(-0.1, 0.44, 0.0),
  };
}

function getNeedleStatusLabel(phase, needleDown) {
  if (phase === 'playing') return 'Stylus lowered · Spinning 33⅓ RPM';
  if (needleDown) return 'Stylus lowered · Ready on platter';
  if (phase === 'ready') return 'Turntable ready · Audio pending';
  if (phase === 'paused') return 'Stylus lifted · Paused';
  if (phase === 'ended') return 'Stylus lifted · End of side';
  if (phase === 'error') return 'Stylus lifted · Audio error';
  if (phase === 'mounted') return 'Record seated on spindle · Stylus resting';
  if (phase === 'opened') return 'Record out of sleeve · Ready to mount';
  return 'Turntable resting · Sleeve sealed';
}

export default function PlakaScene({
  phase = 'sealed',
  needleDown = false,
  audioRef = null,
  onReady,
  onFallback,
  models = DEFAULT_MODELS,
  cover = DEFAULT_COVER,
  title = 'Sa Lahat ng Bukas, Ikaw',
  label = 'Chico Records',
}) {
  const hostRef = useRef(null);
  const phaseRef = useRef(phase);
  const needleDownRef = useRef(needleDown);
  const audioRefCurrent = useRef(audioRef);
  const onReadyRef = useRef(onReady);
  const onFallbackRef = useRef(onFallback);

  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'ready' | 'fallback'
  const [loadProgress, setLoadProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  phaseRef.current = phase;
  needleDownRef.current = needleDown;
  audioRefCurrent.current = audioRef;
  onReadyRef.current = onReady;
  onFallbackRef.current = onFallback;

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let rafId = 0;
    let renderer = null;
    let canvas = null;
    let resizeObserver = null;
    let dracoLoader = null;
    let turntableRoot = null;
    let vinylLoadedScene = null;
    let tableMesh = null;
    let matMesh = null;
    let cueLamp = null;
    let cueLampMat = null;
    let cueGlowLight = null;
    let fallbackTriggered = false;

    const triggerFallback = () => {
      if (cancelled || fallbackTriggered) return;
      fallbackTriggered = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setLoadState('fallback');
      onFallbackRef.current?.();
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#231912');
    scene.fog = new THREE.Fog('#231912', 5.2, 10.5);

    const width = Math.max(1, container.clientWidth || 320);
    const height = Math.max(1, container.clientHeight || 320);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    const initialCam = getTargetCameraPose(phaseRef.current, width < 520);
    camera.position.copy(initialCam.pos);
    const currentLookTarget = initialCam.target.clone();
    camera.lookAt(currentLookTarget);

    // Allocate the single WebGLRenderer directly (no extra probe WebGL context)
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      triggerFallback();
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    canvas = renderer.domElement;
    canvas.className = 'plaka-scene-canvas';
    canvas.setAttribute('aria-label', `${label} 3D turntable and vinyl record`);
    container.appendChild(canvas);

    const onContextLost = (event) => {
      event.preventDefault();
      triggerFallback();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    // Warm rustic listening-room lighting (natural afternoon window light + warm wood bounce)
    const hemiLight = new THREE.HemisphereLight('#fff3df', '#4d3523', 1.15);
    scene.add(hemiLight);

    const windowKey = new THREE.DirectionalLight('#ffe4bc', 2.05);
    windowKey.position.set(-2.6, 4.2, 2.4);
    windowKey.castShadow = true;
    windowKey.shadow.mapSize.set(1024, 1024);
    windowKey.shadow.camera.near = 0.5;
    windowKey.shadow.camera.far = 12;
    windowKey.shadow.camera.left = -2.6;
    windowKey.shadow.camera.right = 2.6;
    windowKey.shadow.camera.top = 2.6;
    windowKey.shadow.camera.bottom = -2.6;
    windowKey.shadow.bias = -0.0005;
    scene.add(windowKey);

    const warmRim = new THREE.PointLight('#e7ac69', 1.1, 8, 1.6);
    warmRim.position.set(2.1, 1.75, -1.35);
    scene.add(warmRim);

    // Subtle warm tabletop surface
    const tableGeo = new THREE.CylinderGeometry(3.8, 3.8, 0.14, 48);
    const tableMat = new THREE.MeshStandardMaterial({
      color: '#342317',
      roughness: 0.86,
      metalness: 0.04,
    });
    tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.set(0, -0.07, 0);
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    // Soft woven linen coaster/mat beneath the turntable
    const matGeo = new THREE.BoxGeometry(2.38, 0.012, 1.98);
    const matMaterial = new THREE.MeshStandardMaterial({
      color: '#463223',
      roughness: 0.94,
      metalness: 0.0,
    });
    matMesh = new THREE.Mesh(matGeo, matMaterial);
    matMesh.position.set(0, 0.004, 0);
    matMesh.receiveShadow = true;
    scene.add(matMesh);

    // Subtle physical pilot lamp beside the plinth (honest visual cue for stylus-down / playing)
    const lampGeo = new THREE.SphereGeometry(0.026, 16, 16);
    cueLampMat = new THREE.MeshStandardMaterial({
      color: '#6b533b',
      emissive: new THREE.Color('#d8933f'),
      emissiveIntensity: 0.05,
      roughness: 0.35,
      metalness: 0.2,
    });
    cueLamp = new THREE.Mesh(lampGeo, cueLampMat);
    cueLamp.position.set(0.86, 0.04, 0.72);
    scene.add(cueLamp);

    cueGlowLight = new THREE.PointLight('#e8a34c', 0, 1.4, 2);
    cueGlowLight.position.set(0.86, 0.14, 0.72);
    scene.add(cueGlowLight);

    // Vinyl hierarchy:
    // vinylCarrier (handles sealed -> opened -> mounted translation & tilt)
    //   -> vinylSpinGroup (handles Y-axis 33 1/3 RPM rotation synced to audio.currentTime)
    //        -> vinylFlatHolder (rotates upright XY model by -PI/2 around X to lay flat in XZ)
    const vinylCarrier = new THREE.Group();
    const vinylSpinGroup = new THREE.Group();
    const vinylFlatHolder = new THREE.Group();
    vinylFlatHolder.rotation.x = -Math.PI / 2;
    vinylSpinGroup.add(vinylFlatHolder);
    vinylCarrier.add(vinylSpinGroup);
    vinylCarrier.visible = false;
    scene.add(vinylCarrier);

    let platterWorld = { x: -0.22, y: 0.61, z: -0.02, diameter: 1.18 };
    let isCompact = width < 520;

    // Gentle pointer parallax / inspection offset
    const pointerOffset = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      pointerOffset.targetX = Math.max(-1, Math.min(1, nx)) * 0.22;
      pointerOffset.targetY = Math.max(-1, Math.min(1, ny)) * 0.12;
    };
    const onPointerLeave = () => {
      pointerOffset.targetX = 0;
      pointerOffset.targetY = 0;
    };
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // ResizeObserver for crisp responsive viewport
    const handleResize = () => {
      if (!renderer || !container || fallbackTriggered) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      isCompact = w < 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
    };

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', handleResize);

    // Load actual supplied Draco GLBs without altering their materials
    dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(resolveAssetPath('/models/draco/'));
    dracoLoader.setWorkerLimit(1);
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const progressMap = { turntable: 0, vinyl: 0 };
    const reportProgress = () => {
      if (cancelled || fallbackTriggered) return;
      const combined = Math.round((progressMap.turntable * 0.65 + progressMap.vinyl * 0.35) * 100);
      setLoadProgress(Math.max(0, Math.min(99, combined)));
    };

    // Track each individual loaded scene so partial failures or late unmounts always dispose cleanly
    const pendingLoadedScenes = new Set();

    const loadGltf = (url, key) =>
      new Promise((resolve, reject) => {
        gltfLoader.load(
          resolveAssetPath(url),
          (gltf) => {
            if (cancelled || fallbackTriggered) {
              disposeObject3D(gltf.scene);
              reject(new Error('Scene disposed before load completed'));
              return;
            }
            pendingLoadedScenes.add(gltf.scene);
            progressMap[key] = 1;
            reportProgress();
            resolve(gltf);
          },
          (xhr) => {
            if (xhr.lengthComputable && xhr.total > 0) {
              progressMap[key] = Math.min(1, xhr.loaded / xhr.total);
              reportProgress();
            }
          },
          reject
        );
      });

    const turntableUrl = models?.turntable || DEFAULT_MODELS.turntable;
    const vinylUrl = models?.vinyl || DEFAULT_MODELS.vinyl;

    let modelsReady = false;
    let lastSpinAngle = 0;

    Promise.all([loadGltf(turntableUrl, 'turntable'), loadGltf(vinylUrl, 'vinyl')])
      .then(([turntableGltf, vinylGltf]) => {
        if (cancelled || fallbackTriggered) {
          for (const loaded of pendingLoadedScenes) disposeObject3D(loaded);
          pendingLoadedScenes.clear();
          return;
        }

        // Mount turntable preserving original materials & mesh
        turntableRoot = turntableGltf.scene;
        turntableRoot.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        const ttBox = new THREE.Box3().setFromObject(turntableRoot);
        const ttCenter = ttBox.getCenter(new THREE.Vector3());
        turntableRoot.position.set(-ttCenter.x, -ttBox.min.y, -ttCenter.z);

        const ttGroup = new THREE.Group();
        ttGroup.scale.setScalar(TURNTABLE_SCALE);
        ttGroup.add(turntableRoot);
        scene.add(ttGroup);

        // Measure platter directly in WORLD space (no double-scaling)
        platterWorld = detectPlatterPlacementWorld(ttGroup);

        // Center upright vinyl geometry at its actual bounding center (y ≈ 0.5)
        // then lay flat via vinylFlatHolder.rotation.x = -Math.PI / 2
        vinylLoadedScene = vinylGltf.scene;
        vinylLoadedScene.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        const vBox = new THREE.Box3().setFromObject(vinylLoadedScene);
        const vCenter = vBox.getCenter(new THREE.Vector3());
        const vSize = vBox.getSize(new THREE.Vector3());
        const nativeDiameter = Math.max(vSize.x, vSize.y, 0.001);
        const nativeThickness = Math.max(vSize.z, 0.001);

        vinylLoadedScene.position.set(-vCenter.x, -vCenter.y, -vCenter.z);

        const xyScale = platterWorld.diameter / nativeDiameter;
        const zScale = Math.min(xyScale, VINYL_TARGET_THICKNESS / nativeThickness);
        vinylFlatHolder.scale.set(xyScale, xyScale, zScale);
        vinylFlatHolder.add(vinylLoadedScene);

        const startPose = getTargetVinylPose(phaseRef.current, platterWorld);
        vinylCarrier.visible = startPose.visible;
        vinylCarrier.position.copy(startPose.pos);
        vinylCarrier.rotation.copy(startPose.rot);
        vinylCarrier.scale.setScalar(startPose.scale);

        pendingLoadedScenes.clear();
        modelsReady = true;
        setLoadProgress(100);
        setLoadState('ready');
        onReadyRef.current?.();
      })
      .catch(() => {
        for (const loaded of pendingLoadedScenes) disposeObject3D(loaded);
        pendingLoadedScenes.clear();
        triggerFallback();
      });

    // Animation loop
    let prevTime = performance.now();
    const animate = (now) => {
      if (cancelled || fallbackTriggered) return;
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const isReduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      const currentPhase = phaseRef.current;
      const isNeedleDown = Boolean(needleDownRef.current);
      const audioEl = audioRefCurrent.current?.current || null;

      // Smooth pointer parallax (disabled in reduced motion)
      const pointerLerp = isReduced ? 1 : 1 - Math.exp(-dt * 5);
      pointerOffset.x += ((isReduced ? 0 : pointerOffset.targetX) - pointerOffset.x) * pointerLerp;
      pointerOffset.y += ((isReduced ? 0 : pointerOffset.targetY) - pointerOffset.y) * pointerLerp;

      // Camera transition toward phase preset
      const camPreset = getTargetCameraPose(currentPhase, isCompact);
      const desiredCamPos = camPreset.pos.clone();
      desiredCamPos.x += pointerOffset.x;
      desiredCamPos.y -= pointerOffset.y * 0.6;

      const camLerp = isReduced ? 1 : 1 - Math.exp(-dt * 4.2);
      camera.position.lerp(desiredCamPos, camLerp);
      currentLookTarget.lerp(camPreset.target, camLerp);
      camera.lookAt(currentLookTarget);

      // Vinyl pose choreography (sealed -> opened -> mounted/ready/playing/paused/ended/error)
      if (modelsReady) {
        const pose = getTargetVinylPose(currentPhase, platterWorld);
        if (pose.visible) {
          vinylCarrier.visible = true;
          const poseLerp = isReduced ? 1 : 1 - Math.exp(-dt * 6.5);
          vinylCarrier.position.lerp(pose.pos, poseLerp);
          vinylCarrier.rotation.x += (pose.rot.x - vinylCarrier.rotation.x) * poseLerp;
          vinylCarrier.rotation.y += (pose.rot.y - vinylCarrier.rotation.y) * poseLerp;
          vinylCarrier.rotation.z += (pose.rot.z - vinylCarrier.rotation.z) * poseLerp;
          const nextScale = vinylCarrier.scale.x + (pose.scale - vinylCarrier.scale.x) * poseLerp;
          vinylCarrier.scale.setScalar(nextScale);
        } else {
          vinylCarrier.visible = false;
          vinylCarrier.position.copy(pose.pos);
          vinylCarrier.rotation.copy(pose.rot);
          vinylCarrier.scale.setScalar(pose.scale);
        }

        // Derive 33 1/3 RPM spin strictly from audio.currentTime ONLY when actively playing
        const activelyPlaying =
          currentPhase === 'playing' &&
          audioEl &&
          !audioEl.paused &&
          !audioEl.ended &&
          Number.isFinite(audioEl.currentTime);

        if (activelyPlaying && !isReduced) {
          lastSpinAngle = -(audioEl.currentTime * RPM_33_RAD_PER_SEC);
          vinylSpinGroup.rotation.y = lastSpinAngle;
        } else if (currentPhase === 'sealed' || currentPhase === 'opened' || currentPhase === 'mounted') {
          lastSpinAngle = 0;
          vinylSpinGroup.rotation.y = 0;
        } else if (isReduced) {
          vinylSpinGroup.rotation.y = 0;
        }
      }

      // Honest physical pilot lamp cue: lit only when actually playing or needleDown is true
      if (cueLampMat && cueGlowLight) {
        const targetIntensity =
          currentPhase === 'playing' ? 1.55 : isNeedleDown ? 0.72 : 0.06;
        const lampLerp = isReduced ? 1 : 1 - Math.exp(-dt * 6);
        cueLampMat.emissiveIntensity += (targetIntensity - cueLampMat.emissiveIntensity) * lampLerp;
        cueGlowLight.intensity = cueLampMat.emissiveIntensity * 0.45;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      if (canvas) {
        canvas.removeEventListener('webglcontextlost', onContextLost, false);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerleave', onPointerLeave);
      }
      for (const loaded of pendingLoadedScenes) disposeObject3D(loaded);
      pendingLoadedScenes.clear();
      disposeObject3D(turntableRoot);
      disposeObject3D(vinylLoadedScene);
      disposeObject3D(tableMesh);
      disposeObject3D(matMesh);
      disposeObject3D(cueLamp);
      dracoLoader?.dispose();
      renderer?.dispose();
      if (canvas && canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [models?.turntable, models?.vinyl, label]);

  const statusText = getNeedleStatusLabel(phase, needleDown);
  const isSpinningFallback = phase === 'playing' && !reducedMotion;

  return (
    <div
      className={`plaka-scene-shell is-${loadState} phase-${phase}${needleDown ? ' is-needle-down' : ''}`}
      data-scene-status={loadState}
      data-phase={phase}
    >
      <div className="plaka-scene-viewport" ref={hostRef} aria-hidden={loadState === 'fallback'} />

      {loadState === 'loading' && (
        <div className="plaka-scene-loading" role="status" aria-live="polite">
          <div className="plaka-scene-loading-card">
            <span className="plaka-scene-loading-eyebrow">CHICO RECORDS · LISTENING ROOM</span>
            <p className="plaka-scene-loading-text">
              Inihahanda ang plaka at turntable… {loadProgress}%
            </p>
            <progress
              className="plaka-scene-progress"
              value={loadProgress}
              max="100"
              aria-label="Loading 3D turntable and vinyl record"
            />
          </div>
        </div>
      )}

      {loadState === 'fallback' && (
        <div className="plaka-scene-fallback" role="region" aria-label="Album cover and vinyl view">
          <div className="plaka-fallback-stage">
            <img
              className="plaka-fallback-cover"
              src={resolveAssetPath(cover)}
              alt={`${label} — ${title} album sleeve`}
            />
            <div
              className={`plaka-fallback-disc${
                phase === 'sealed' || phase === 'loading' ? ' is-tucked' : ''
              }${phase === 'opened' ? ' is-slid' : ''}${
                MOUNTED_PHASES.has(phase) ? ' is-mounted' : ''
              }${isSpinningFallback ? ' is-spinning' : ''}`}
              aria-hidden="true"
            >
              <span className="plaka-fallback-label">
                <span>CHICO</span>
                <span>33⅓</span>
              </span>
            </div>
          </div>
          <p className="plaka-fallback-note">
            2D listening-room view · Ang buong ritwal ng plaka, sulat, at liriko ay bukas pa rin.
          </p>
        </div>
      )}

      <div className="plaka-scene-hud" aria-live="polite">
        <span className={`plaka-stylus-dot${needleDown || phase === 'playing' ? ' is-active' : ''}`} aria-hidden="true" />
        <span className="plaka-scene-status-text">{statusText}</span>
      </div>
    </div>
  );
}

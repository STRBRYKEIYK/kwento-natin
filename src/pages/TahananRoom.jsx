import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { mediaUrl } from '../media.js';
import { TAHANAN_GALLERY } from './tahananData.js';
import { createTahananModelLoader } from './tahananModels.js';

const CAMERA_PRESETS = {
  outside: { pos: [0, 1.72, 6.8], target: [0, 1.48, 0.2] },
  alaala: { pos: [-0.45, 1.62, 2.25], target: [-3.45, 1.65, 0.2] },
  kusina: { pos: [-0.65, 1.75, 0.95], target: [-2.35, 1.12, -2.55] },
  sala: { pos: [0.45, 1.56, 2.25], target: [2.3, 1.08, 0.25] },
  bintana: { pos: [0.75, 1.68, 0.55], target: [2.4, 1.68, -3.15] },
  finale: { pos: [0, 2.18, 4.95], target: [0, 1.38, -1.2] },
};

const PLACE_MODEL_KEY = {
  kusina: 'avocadoria',
  sala: 'capybara',
  bintana: 'flowers',
};

function getCameraKey(entered, activePlace, finale) {
  if (!entered) return 'outside';
  if (finale) return 'finale';
  return CAMERA_PRESETS[activePlace] ? activePlace : 'alaala';
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function TahananRoomFallback({ entered, activePlace, finale }) {
  const mode = !entered ? 'outside' : finale ? 'finale' : activePlace || 'alaala';

  return (
    <div className="th-fallback-scene" data-scene-mode={mode}>
      <svg
        className="th-fallback-svg"
        viewBox="0 0 960 540"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="th-fb-wall" x1="480" y1="0" x2="480" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2e231c" />
            <stop offset="56%" stopColor="#3c2d23" />
            <stop offset="100%" stopColor="#211812" />
          </linearGradient>
          <linearGradient id="th-fb-floor" x1="480" y1="350" x2="480" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4c3525" />
            <stop offset="100%" stopColor="#231810" />
          </linearGradient>
          <radialGradient id="th-fb-glow" cx="50%" cy="44%" r="56%">
            <stop offset="0%" stopColor="#ffe0a6" stopOpacity="0.54" />
            <stop offset="48%" stopColor="#d98e40" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#221913" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="th-fb-garden" x1="760" y1="90" x2="760" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e2d3b" />
            <stop offset="58%" stopColor="#2c414d" />
            <stop offset="100%" stopColor="#243a31" />
          </linearGradient>
        </defs>

        <rect width="960" height="540" fill="url(#th-fb-wall)" />
        <polygon points="0,540 165,356 795,356 960,540" fill="url(#th-fb-floor)" />
        <line x1="165" y1="356" x2="795" y2="356" stroke="rgba(244,196,126,0.28)" strokeWidth="1.5" />
        <rect x="0" y="0" width="960" height="34" fill="#241a13" />
        <circle cx="480" cy="255" r="360" fill="url(#th-fb-glow)" />

        <g className={`th-fb-spot${mode === 'alaala' || mode === 'finale' ? ' is-lit' : ''}`}>
          <rect x="44" y="138" width="44" height="58" rx="3" fill="#3c2d22" stroke="#e4b678" strokeWidth="2" />
          <rect x="98" y="118" width="46" height="62" rx="3" fill="#3c2d22" stroke="#f0c88c" strokeWidth="2" />
          <rect x="56" y="208" width="76" height="50" rx="3" fill="#3c2d22" stroke="#e4b678" strokeWidth="2" />
          <rect x="34" y="286" width="114" height="10" rx="2" fill="#4f3726" />
        </g>

        <g className={`th-fb-spot${mode === 'kusina' || mode === 'finale' ? ' is-lit' : ''}`}>
          <line x1="312" y1="34" x2="312" y2="152" stroke="#d8ab69" strokeWidth="2" />
          <path d="M278 178 Q312 146 346 178 Z" fill="#f1be75" />
          <rect x="228" y="302" width="168" height="14" rx="4" fill="#6f4b32" />
          <rect x="288" y="282" width="18" height="20" rx="3" fill="#f4e8d6" />
          <rect x="318" y="282" width="18" height="20" rx="3" fill="#a6b99f" />
          <ellipse cx="312" cy="296" rx="18" ry="8" fill="#5e8762" stroke="#e4b678" strokeWidth="1.5" />
        </g>

        <g className={`th-fb-spot${mode === 'sala' || mode === 'finale' ? ' is-lit' : ''}`}>
          <ellipse cx="520" cy="442" rx="184" ry="38" fill="#473426" stroke="rgba(244,196,126,0.26)" strokeWidth="1.5" />
          <rect x="430" y="302" width="186" height="58" rx="12" fill="#846b56" />
          <rect x="422" y="332" width="202" height="38" rx="10" fill="#9a7f68" />
          <ellipse cx="500" cy="322" rx="18" ry="14" fill="#b48a66" />
          <ellipse cx="542" cy="322" rx="18" ry="14" fill="#c29873" />
          <rect x="462" y="388" width="118" height="36" rx="4" fill="#4c3525" stroke="rgba(244,196,126,0.28)" />
          <rect x="488" y="374" width="66" height="14" rx="2" fill="#2c2019" stroke="#e3b574" strokeWidth="1.2" />
          <circle cx="516" cy="376" r="4" fill="#f0b768" />
        </g>

        <g className={`th-fb-spot${mode === 'bintana' || mode === 'finale' ? ' is-lit' : ''}`}>
          <path d="M726 312 L726 168 A72 72 0 0 1 870 168 L870 312 Z" fill="url(#th-fb-garden)" stroke="#e4b678" strokeWidth="4" />
          <line x1="798" y1="96" x2="798" y2="312" stroke="#d5a667" strokeWidth="3" />
          <line x1="726" y1="212" x2="870" y2="212" stroke="#d5a667" strokeWidth="3" />
          <rect x="716" y="310" width="164" height="12" rx="3" fill="#5e412c" />
          <circle cx="786" cy="280" r="10" fill="#82bdd4" />
          <circle cx="802" cy="278" r="9" fill="#f5f0e8" />
        </g>

        {!entered && (
          <g className="th-fb-doorway">
            <rect x="0" y="0" width="270" height="540" fill="#130e0b" opacity="0.72" />
            <rect x="690" y="0" width="270" height="540" fill="#130e0b" opacity="0.72" />
            <path d="M270 540 L270 120 A210 112 0 0 1 690 120 L690 540" fill="none" stroke="rgba(244,196,126,0.52)" strokeWidth="3" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function TahananRoom({
  entered = false,
  activePlace = 'alaala',
  onSelectPlace,
  onInteract,
  resetViewKey = 0,
  mood = 'pahinga',
  finale = false,
}) {
  const containerRef = useRef(null);
  const onSelectRef = useRef(onSelectPlace);
  const onInteractRef = useRef(onInteract);
  const sceneStateRef = useRef({ entered, activePlace, mood, finale });
  const triggerTransitionRef = useRef(null);
  const resetOrbitRef = useRef(null);
  const reloadModelRef = useRef(null);

  const [webglFailed, setWebglFailed] = useState(false);
  const [modelStatus, setModelStatus] = useState({ state: 'idle', percent: 0 });

  useEffect(() => {
    onSelectRef.current = onSelectPlace;
  }, [onSelectPlace]);

  useEffect(() => {
    onInteractRef.current = onInteract;
  }, [onInteract]);

  useEffect(() => {
    sceneStateRef.current = { entered, activePlace, mood, finale };
    if (triggerTransitionRef.current) {
      triggerTransitionRef.current();
    }
  }, [entered, activePlace, mood, finale]);

  useEffect(() => {
    if (resetOrbitRef.current) {
      resetOrbitRef.current();
    }
  }, [resetViewKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || webglFailed) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      setWebglFailed(true);
      return undefined;
    }

    let disposed = false;
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.26;
    renderer.domElement.className = 'th-webgl-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1d1611');
    scene.fog = new THREE.Fog('#1d1611', 9.5, 19);

    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 32);

    // Camera transition + bounded look-around orbit state
    const initialKey = getCameraKey(
      sceneStateRef.current.entered,
      sceneStateRef.current.activePlace,
      sceneStateRef.current.finale
    );
    const initialPreset = CAMERA_PRESETS[initialKey];
    const baseCamPos = new THREE.Vector3(...initialPreset.pos);
    const baseCamTarget = new THREE.Vector3(...initialPreset.target);
    const fromCamPos = baseCamPos.clone();
    const fromCamTarget = baseCamTarget.clone();
    const toCamPos = baseCamPos.clone();
    const toCamTarget = baseCamTarget.clone();

    let yawOffset = 0;
    let pitchOffset = 0;
    let zoomFactor = 1;
    let fromYaw = 0;
    let fromPitch = 0;
    let fromZoom = 1;
    let toYaw = 0;
    let toPitch = 0;
    let toZoom = 1;

    const MAX_YAW = 0.44;
    const MAX_PITCH = 0.18;
    const MIN_ZOOM = 0.78;
    const MAX_ZOOM = 1.18;

    function applyCameraPose() {
      const offset = baseCamPos.clone().sub(baseCamTarget);
      offset.multiplyScalar(zoomFactor);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta += yawOffset;
      spherical.phi = clamp(spherical.phi - pitchOffset, 0.35, Math.PI * 0.49);
      offset.setFromSpherical(spherical);
      camera.position.copy(baseCamTarget).add(offset);
      camera.lookAt(baseCamTarget);
    }

    applyCameraPose();

    // Warm, bright, legible architectural materials
    const matFloor = new THREE.MeshStandardMaterial({ color: '#61442f', roughness: 0.74, metalness: 0.04 });
    const matWall = new THREE.MeshStandardMaterial({ color: '#59473a', roughness: 0.9, metalness: 0.02 });
    const matWainscot = new THREE.MeshStandardMaterial({ color: '#463427', roughness: 0.82, metalness: 0.04 });
    const matTrim = new THREE.MeshStandardMaterial({ color: '#694a33', roughness: 0.68, metalness: 0.06 });
    const matWood = new THREE.MeshStandardMaterial({ color: '#745036', roughness: 0.62, metalness: 0.05 });
    const matDarkWood = new THREE.MeshStandardMaterial({ color: '#463020', roughness: 0.66, metalness: 0.06 });
    const matBrass = new THREE.MeshStandardMaterial({ color: '#e6ba74', roughness: 0.32, metalness: 0.76 });
    const matLinen = new THREE.MeshStandardMaterial({ color: '#9c836c', roughness: 0.88, metalness: 0.02 });
    const matPillowWarm = new THREE.MeshStandardMaterial({ color: '#ba7652', roughness: 0.86 });
    const matPillowSage = new THREE.MeshStandardMaterial({ color: '#7e9478', roughness: 0.86 });
    const matRug = new THREE.MeshStandardMaterial({ color: '#543f30', roughness: 0.94 });
    const matShade = new THREE.MeshStandardMaterial({
      color: '#fae0ad',
      emissive: '#eba752',
      emissiveIntensity: 0.92,
      roughness: 0.55,
    });
    const matCream = new THREE.MeshStandardMaterial({ color: '#f4ead9', roughness: 0.42 });
    const matSageMug = new THREE.MeshStandardMaterial({ color: '#9eb597', roughness: 0.46 });
    const matVinyl = new THREE.MeshStandardMaterial({ color: '#1b1714', roughness: 0.28, metalness: 0.28 });
    const matSky = new THREE.MeshStandardMaterial({
      color: '#223344',
      emissive: '#263a4d',
      emissiveIntensity: 0.72,
      roughness: 0.88,
    });
    const matFoliage = new THREE.MeshStandardMaterial({ color: '#314c3a', roughness: 0.86 });
    const matLantern = new THREE.MeshStandardMaterial({
      color: '#ffe6b5',
      emissive: '#f7bc66',
      emissiveIntensity: 1.5,
      roughness: 0.28,
    });
    const matMatte = new THREE.MeshStandardMaterial({ color: '#efe3d1', roughness: 0.85 });

    // Interactive mesh registry (rebuildable when dynamic models swap)
    const staticInteractive = [];
    const dynamicInteractive = [];

    function tagGroup(group, { placeId, action }, targetList = staticInteractive) {
      group.traverse((obj) => {
        if (obj.isMesh) {
          if (placeId) obj.userData.placeId = placeId;
          if (action) obj.userData.action = action;
          targetList.push(obj);
        }
      });
    }

    // ---- ARCHITECTURAL SHELL ----
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), matFloor);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.3, 0.2), matWall);
    backWall.position.set(0, 2.15, -4.1);
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.3, 10), matWall);
    leftWall.position.set(-4.3, 2.15, 0.8);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.3, 10), matWall);
    rightWall.position.set(4.3, 2.15, 0.8);
    scene.add(rightWall);

    // Subtle timber wainscoting on lower walls for architectural warmth
    const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 9.6), matWainscot);
    leftWainscot.position.set(-4.18, 0.46, 0.8);
    const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.92, 0.06), matWainscot);
    backWainscot.position.set(0, 0.46, -3.98);
    const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 9.6), matWainscot);
    rightWainscot.position.set(4.18, 0.46, 0.8);
    scene.add(leftWainscot, backWainscot, rightWainscot);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), matDarkWood);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 4.2;
    scene.add(ceiling);

    [-2.4, -0.4, 1.6, 3.6].forEach((z) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.16, 0.18), matTrim);
      beam.position.set(0, 4.1, z);
      scene.add(beam);
    });

    // ---- FRONT ENTRY THRESHOLD & SWINGING DOOR ----
    const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.3, 0.22), matWall);
    frontLeftWall.position.set(-2.6, 2.15, 4.4);
    const frontRightWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.3, 0.22), matWall);
    frontRightWall.position.set(2.6, 2.15, 4.4);
    const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.5, 0.22), matWall);
    frontHeader.position.set(0, 3.5, 4.4);
    const porchGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), matLantern);
    porchGlobe.position.set(0, 2.98, 4.65);
    scene.add(frontLeftWall, frontRightWall, frontHeader, porchGlobe);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.88, 0, 4.4);
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.76, 2.68, 0.1), matWood);
    doorMesh.position.set(0.88, 1.34, 0);
    const doorHandle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), matBrass);
    doorHandle.position.set(1.56, 1.24, 0.08);
    doorPivot.add(doorMesh, doorHandle);
    scene.add(doorPivot);

    // ---- 01. ANG PASILYO: REAL FRAMED PHOTO MEMORY WALL (LEFT WALL) ----
    const pasilyoGroup = new THREE.Group();
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 2.45), matWood);
    consoleTop.position.set(-3.92, 0.86, 0.22);
    pasilyoGroup.add(consoleTop);

    [-0.85, 1.3].forEach((z) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.84, 0.07), matDarkWood);
      leg.position.set(-3.92, 0.42, z);
      pasilyoGroup.add(leg);
    });

    const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 16), matShade);
    sconce.position.set(-4.04, 2.66, 0.22);
    pasilyoGroup.add(sconce);
    tagGroup(pasilyoGroup, { placeId: 'alaala' });
    scene.add(pasilyoGroup);

    // 4 real photo frames with matte & loaded textures
    const frameLayout = [
      { z: -0.78, y: 1.72, w: 0.62, h: 0.78 },
      { z: -0.06, y: 1.74, w: 0.56, h: 0.92 }, // Tall frame for photobooth strip
      { z: 0.64, y: 1.74, w: 0.62, h: 0.78 },
      { z: 1.34, y: 1.72, w: 0.62, h: 0.78 },
    ];

    const loadedTextures = [];
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');

    frameLayout.forEach((fc, idx) => {
      const frameGroup = new THREE.Group();
      const action = `photo:${idx}`;

      const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, fc.h, fc.w), matBrass);
      outerFrame.position.set(-4.16, fc.y, fc.z);

      const innerW = fc.w - 0.09;
      const innerH = fc.h - 0.09;
      const mattePlane = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), matMatte);
      mattePlane.rotation.y = Math.PI / 2;
      mattePlane.position.set(-4.125, fc.y, fc.z);

      const photoMat = new THREE.MeshStandardMaterial({
        color: '#8f6c50',
        roughness: 0.7,
        metalness: 0.02,
      });
      const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(innerW - 0.04, innerH - 0.04), photoMat);
      photoMesh.rotation.y = Math.PI / 2;
      photoMesh.position.set(-4.118, fc.y, fc.z);

      frameGroup.add(outerFrame, mattePlane, photoMesh);
      tagGroup(frameGroup, { placeId: 'alaala', action });
      scene.add(frameGroup);

      const galleryItem = TAHANAN_GALLERY[idx];
      if (galleryItem) {
        textureLoader.load(
          mediaUrl(galleryItem.src),
          (tex) => {
            if (disposed) {
              tex.dispose();
              return;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            loadedTextures.push(tex);

            // Preserve natural image aspect ratio inside matte (contain fit)
            const imgW = tex.image?.naturalWidth || tex.image?.width || 1;
            const imgH = tex.image?.naturalHeight || tex.image?.height || 1;
            const imgAspect = imgW / imgH;
            const boxW = innerW - 0.04;
            const boxH = innerH - 0.04;
            const boxAspect = boxW / boxH;

            let fitW = boxW;
            let fitH = boxH;
            if (imgAspect > boxAspect) {
              fitH = boxW / imgAspect;
            } else {
              fitW = boxH * imgAspect;
            }

            photoMesh.geometry.dispose();
            photoMesh.geometry = new THREE.PlaneGeometry(fitW, fitH);
            photoMat.color.set('#ffffff');
            photoMat.map = tex;
            photoMat.needsUpdate = true;
            renderFrame();
          },
          undefined,
          () => {
            // Keep warm matte placeholder on texture failure
          }
        );
      }
    });

    // ---- 02. ANG KUSINA (OAK TABLE, TWO MUGS & AVOCADORIA ANCHOR — BACK LEFT) ----
    const kusinaGroup = new THREE.Group();
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 1.15), matWood);
    tableTop.position.set(-2.3, 0.82, -2.55);
    kusinaGroup.add(tableTop);

    [
      [-3.04, -3.02],
      [-1.56, -3.02],
      [-3.04, -2.08],
      [-1.56, -2.08],
    ].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.8, 10), matDarkWood);
      leg.position.set(x, 0.4, z);
      kusinaGroup.add(leg);
    });

    [-3.38, -1.22].forEach((x) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), matWood);
      seat.position.set(x, 0.48, -2.55);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.44), matWood);
      back.position.set(x < -2.3 ? x - 0.2 : x + 0.2, 0.76, -2.55);
      kusinaGroup.add(seat, back);
    });

    const mugOne = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.15, 16), matCream);
    mugOne.position.set(-2.68, 0.94, -2.42);
    const mugTwo = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.15, 16), matSageMug);
    mugTwo.position.set(-1.92, 0.94, -2.62);
    kusinaGroup.add(mugOne, mugTwo);

    const pendantCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), matBrass);
    pendantCord.position.set(-2.3, 3.35, -2.55);
    const pendantShade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 20, 1, true), matShade);
    pendantShade.position.set(-2.3, 2.55, -2.55);
    kusinaGroup.add(pendantCord, pendantShade);
    tagGroup(kusinaGroup, { placeId: 'kusina' });
    scene.add(kusinaGroup);

    // Fallback clickable placeholder for Avocadoria until real GLB loads
    const avocadoriaPlaceholder = new THREE.Group();
    const avoFallbackTin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.11, 20), matSageMug);
    avoFallbackTin.position.set(-2.3, 0.92, -2.55);
    avocadoriaPlaceholder.add(avoFallbackTin);
    tagGroup(avocadoriaPlaceholder, { placeId: 'kusina', action: 'avocadoria' });
    scene.add(avocadoriaPlaceholder);

    // ---- 03. ANG SALA (LINEN SOFA, CHICOBARA/CHICABARA ANCHOR & RECORD PLAYER — RIGHT) ----
    const salaGroup = new THREE.Group();
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.02, 32), matRug);
    rug.position.set(2.45, 0.01, 0.25);
    salaGroup.add(rug);

    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.44, 2.3), matLinen);
    sofaBase.position.set(3.42, 0.24, 0.22);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 2.3), matLinen);
    sofaBack.position.set(3.84, 0.7, 0.22);
    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.42), matPillowWarm);
    pillow1.position.set(3.62, 0.64, -0.62);
    pillow1.rotation.z = 0.16;
    const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.42), matPillowSage);
    pillow2.position.set(3.62, 0.64, 1.04);
    pillow2.rotation.z = 0.16;
    salaGroup.add(sofaBase, sofaBack, pillow1, pillow2);

    // Side table & warm pleated lamp
    const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.62, 18), matWood);
    sideTable.position.set(3.45, 0.31, -1.25);
    const lampBase = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), matDarkWood);
    lampBase.position.set(3.45, 0.76, -1.25);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 10), matBrass);
    lampStem.position.set(3.45, 0.96, -1.25);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.34, 20), matShade);
    lampShade.position.set(3.45, 1.18, -1.25);
    salaGroup.add(sideTable, lampBase, lampStem, lampShade);
    tagGroup(salaGroup, { placeId: 'sala' });
    scene.add(salaGroup);

    // Tappable vinyl record player on low walnut credenza in front-left of sofa
    const musicGroup = new THREE.Group();
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 1.15), matDarkWood);
    credenza.position.set(2.22, 0.24, 0.96);
    const turntableDeck = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.09, 0.62), matWood);
    turntableDeck.position.set(2.22, 0.52, 0.96);
    const vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), matVinyl);
    vinylDisc.position.set(2.22, 0.58, 0.96);
    const vinylLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.024, 16), matBrass);
    vinylLabel.position.set(2.22, 0.58, 0.96);
    const tonearm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.34), matBrass);
    tonearm.position.set(2.4, 0.61, 1.06);
    tonearm.rotation.y = 0.4;
    musicGroup.add(credenza, turntableDeck, vinylDisc, vinylLabel, tonearm);
    tagGroup(musicGroup, { placeId: 'sala', action: 'music' });
    scene.add(musicGroup);

    // Fallback tappable placeholder for Chicobara & Chicabara until real GLB loads
    const plushiesPlaceholder = new THREE.Group();
    const capyFb1 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), matWood);
    capyFb1.position.set(3.36, 0.61, -0.02);
    const capyFb2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), matTrim);
    capyFb2.position.set(3.36, 0.61, 0.4);
    plushiesPlaceholder.add(capyFb1, capyFb2);
    tagGroup(plushiesPlaceholder, { placeId: 'sala', action: 'plushies' });
    scene.add(plushiesPlaceholder);

    // ---- 04. ANG BINTANA (ARCHED GARDEN WINDOW & CROCHET FLOWERS ANCHOR — BACK RIGHT) ----
    const bintanaGroup = new THREE.Group();
    const windowBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.3), matSky);
    windowBackdrop.position.set(2.35, 1.98, -3.96);
    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.14), matBrass);
    frameLeft.position.set(1.4, 1.98, -3.92);
    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.14), matBrass);
    frameRight.position.set(3.3, 1.98, -3.92);
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.12, 0.14), matBrass);
    frameTop.position.set(2.35, 3.16, -3.92);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.34, 0.08), matTrim);
    mullionV.position.set(2.35, 1.98, -3.91);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.08), matTrim);
    mullionH.position.set(2.35, 2.02, -3.91);

    const bush1 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), matFoliage);
    bush1.position.set(1.88, 1.25, -3.95);
    const bush2 = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), matFoliage);
    bush2.position.set(2.8, 1.22, -3.95);
    const gardenLight1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), matLantern);
    gardenLight1.position.set(1.96, 1.68, -3.94);
    const gardenLight2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), matLantern);
    gardenLight2.position.set(2.74, 1.76, -3.94);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.64), matWood);
    sill.position.set(2.35, 0.84, -3.72);
    bintanaGroup.add(
      windowBackdrop,
      frameLeft,
      frameRight,
      frameTop,
      mullionV,
      mullionH,
      bush1,
      bush2,
      gardenLight1,
      gardenLight2,
      sill
    );
    tagGroup(bintanaGroup, { placeId: 'bintana' });
    scene.add(bintanaGroup);

    // Fallback tappable placeholder for Crochet Flowers until real GLB loads
    const flowersPlaceholder = new THREE.Group();
    const flVase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 14), matCream);
    flVase.position.set(2.25, 1.03, -3.68);
    flowersPlaceholder.add(flVase);
    tagGroup(flowersPlaceholder, { placeId: 'bintana', action: 'flowers' });
    scene.add(flowersPlaceholder);

    // ---- WARM, BRIGHT LIGHTING CHOREOGRAPHY ----
    const hemiLight = new THREE.HemisphereLight('#ffebd0', '#4f3a2a', 1.15);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#ffe4ba', 0.85);
    dirLight.position.set(1.5, 4.0, 2.5);
    scene.add(dirLight);

    const porchLight = new THREE.PointLight('#ffd28c', 2.8, 9, 1.5);
    porchLight.position.set(0, 2.85, 5.2);
    scene.add(porchLight);

    const pasilyoLight = new THREE.PointLight('#ffcf86', 2.6, 8, 1.4);
    pasilyoLight.position.set(-2.9, 2.45, 0.22);
    scene.add(pasilyoLight);

    const kusinaLight = new THREE.PointLight('#ffd896', 3.4, 8.5, 1.4);
    kusinaLight.position.set(-2.3, 2.35, -2.35);
    scene.add(kusinaLight);

    const salaLight = new THREE.PointLight('#ffd084', 3.4, 9, 1.4);
    salaLight.position.set(2.6, 1.95, -0.3);
    scene.add(salaLight);

    const bintanaLight = new THREE.PointLight('#d2e4f0', 2.2, 8, 1.4);
    bintanaLight.position.set(2.25, 2.05, -3.1);
    scene.add(bintanaLight);

    // ---- DYNAMIC 3D KEEPSAKE MODEL LOADER (ACTIVE VIGNETTE ONLY) ----
    const assets = createTahananModelLoader();
    const dynamicModelContainer = new THREE.Group();
    scene.add(dynamicModelContainer);

    let activeLease = null;
    let activeModelKey = null;
    let loadGeneration = 0;

    function clearDynamicModel() {
      dynamicInteractive.length = 0;
      while (dynamicModelContainer.children.length > 0) {
        dynamicModelContainer.remove(dynamicModelContainer.children[0]);
      }
      if (activeLease) {
        activeLease.dispose();
        activeLease = null;
      }
      activeModelKey = null;
      avocadoriaPlaceholder.visible = true;
      plushiesPlaceholder.visible = true;
      flowersPlaceholder.visible = true;
    }

    function syncActiveModel(forceReload = false) {
      const { entered: isIn, activePlace: place, finale: isFinale } = sceneStateRef.current;
      const neededKey = isIn && !isFinale ? PLACE_MODEL_KEY[place] || null : null;

      if (!forceReload && neededKey === activeModelKey && activeLease) {
        return;
      }

      loadGeneration += 1;
      const myGen = loadGeneration;
      clearDynamicModel();

      if (!neededKey) {
        setModelStatus({ state: 'idle', percent: 0 });
        renderFrame();
        return;
      }

      setModelStatus({ state: 'loading', percent: 5 });

      assets
        .load(neededKey, {
          onProgress(percent) {
            if (disposed || myGen !== loadGeneration) return;
            setModelStatus({
              state: 'loading',
              percent: Math.max(5, Math.min(99, Math.round(percent || 0))),
            });
          },
        })
        .then((lease) => {
          if (disposed || myGen !== loadGeneration) {
            lease.dispose();
            return;
          }

          activeLease = lease;
          activeModelKey = neededKey;

          if (neededKey === 'avocadoria') {
            avocadoriaPlaceholder.visible = false;
            const avo = lease.root;
            avo.scale.setScalar(0.38);
            avo.position.set(-2.3, 0.865, -2.55);
            avo.rotation.y = Math.PI * 0.14;
            tagGroup(avo, { placeId: 'kusina', action: 'avocadoria' }, dynamicInteractive);
            dynamicModelContainer.add(avo);
          } else if (neededKey === 'capybara') {
            plushiesPlaceholder.visible = false;
            const chicobara = lease.root.clone(true);
            chicobara.scale.setScalar(0.46);
            chicobara.position.set(3.34, 0.46, -0.06);
            chicobara.rotation.y = -Math.PI * 0.42;

            const chicabara = lease.root.clone(true);
            chicabara.scale.setScalar(0.44);
            chicabara.position.set(3.34, 0.46, 0.42);
            chicabara.rotation.y = -Math.PI * 0.58;

            tagGroup(chicobara, { placeId: 'sala', action: 'plushies' }, dynamicInteractive);
            tagGroup(chicabara, { placeId: 'sala', action: 'plushies' }, dynamicInteractive);
            dynamicModelContainer.add(chicobara, chicabara);
          } else if (neededKey === 'flowers') {
            flowersPlaceholder.visible = false;
            const bouquet = lease.root;
            bouquet.scale.setScalar(0.62);
            bouquet.position.set(2.25, 0.91, -3.68);
            bouquet.rotation.y = Math.PI;
            tagGroup(bouquet, { placeId: 'bintana', action: 'flowers' }, dynamicInteractive);
            dynamicModelContainer.add(bouquet);
          }

          setModelStatus({ state: 'ready', percent: 100 });
          renderFrame();
        })
        .catch(() => {
          if (disposed || myGen !== loadGeneration) return;
          setModelStatus({ state: 'error', percent: 0 });
          renderFrame();
        });
    }

    reloadModelRef.current = () => syncActiveModel(true);

    // ---- DEMAND-DRIVEN ANIMATION LOOP ----
    let rafId = 0;
    let animStart = 0;
    let isAnimating = false;
    const ANIM_DURATION = 900;

    let currentDoorAngle = sceneStateRef.current.entered ? -Math.PI * 0.62 : 0;
    let fromDoorAngle = currentDoorAngle;
    let toDoorAngle = currentDoorAngle;
    doorPivot.rotation.y = currentDoorAngle;

    function updateLightingForState() {
      const { entered: isIn, activePlace: place, finale: isFinale } = sceneStateRef.current;
      hemiLight.intensity = isFinale ? 1.45 : isIn ? 1.18 : 0.9;
      porchLight.intensity = isIn ? 1.4 : 3.4;
      pasilyoLight.intensity = isFinale ? 2.8 : place === 'alaala' ? 3.8 : 1.8;
      kusinaLight.intensity = isFinale ? 3.2 : place === 'kusina' ? 4.2 : 2.1;
      salaLight.intensity = isFinale ? 3.4 : place === 'sala' ? 4.2 : 2.3;
      bintanaLight.intensity = isFinale ? 2.6 : place === 'bintana' ? 3.2 : 1.5;
      renderer.toneMappingExposure = isFinale ? 1.35 : 1.24;
    }

    function renderFrame() {
      if (disposed) return;
      renderer.render(scene, camera);
    }

    function tick(now) {
      if (!isAnimating || disposed) return;
      const elapsed = now - animStart;
      const rawT = Math.min(1, elapsed / ANIM_DURATION);
      const t = easeOutCubic(rawT);

      baseCamPos.lerpVectors(fromCamPos, toCamPos, t);
      baseCamTarget.lerpVectors(fromCamTarget, toCamTarget, t);
      yawOffset = fromYaw + (toYaw - fromYaw) * t;
      pitchOffset = fromPitch + (toPitch - fromPitch) * t;
      zoomFactor = fromZoom + (toZoom - fromZoom) * t;
      currentDoorAngle = fromDoorAngle + (toDoorAngle - fromDoorAngle) * t;

      applyCameraPose();
      doorPivot.rotation.y = currentDoorAngle;
      renderFrame();

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        isAnimating = false;
        rafId = 0;
      }
    }

    function startAnimationTo({ pos, target, doorAngle, yaw = 0, pitch = 0, zoom = 1 }) {
      fromCamPos.copy(baseCamPos);
      fromCamTarget.copy(baseCamTarget);
      toCamPos.set(...pos);
      toCamTarget.set(...target);

      fromYaw = yawOffset;
      fromPitch = pitchOffset;
      fromZoom = zoomFactor;
      toYaw = yaw;
      toPitch = pitch;
      toZoom = zoom;

      fromDoorAngle = currentDoorAngle;
      toDoorAngle = doorAngle;

      if (prefersReduced) {
        baseCamPos.copy(toCamPos);
        baseCamTarget.copy(toCamTarget);
        yawOffset = toYaw;
        pitchOffset = toPitch;
        zoomFactor = toZoom;
        currentDoorAngle = toDoorAngle;
        applyCameraPose();
        doorPivot.rotation.y = currentDoorAngle;
        isAnimating = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        renderFrame();
        return;
      }

      animStart = performance.now();
      if (!isAnimating) {
        isAnimating = true;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function syncTransition() {
      const { entered: isIn, activePlace: place, finale: isFinale } = sceneStateRef.current;
      const targetKey = getCameraKey(isIn, place, isFinale);
      const preset = CAMERA_PRESETS[targetKey];

      updateLightingForState();
      syncActiveModel(false);
      startAnimationTo({
        pos: preset.pos,
        target: preset.target,
        doorAngle: isIn ? -Math.PI * 0.62 : 0,
        yaw: 0,
        pitch: 0,
        zoom: 1,
      });
    }

    function resetOrbitOnly() {
      const { entered: isIn, activePlace: place, finale: isFinale } = sceneStateRef.current;
      const targetKey = getCameraKey(isIn, place, isFinale);
      const preset = CAMERA_PRESETS[targetKey];
      startAnimationTo({
        pos: preset.pos,
        target: preset.target,
        doorAngle: isIn ? -Math.PI * 0.62 : 0,
        yaw: 0,
        pitch: 0,
        zoom: 1,
      });
    }

    triggerTransitionRef.current = syncTransition;
    resetOrbitRef.current = resetOrbitOnly;
    updateLightingForState();
    syncActiveModel(false);

    // ---- RESIZE OBSERVER ----
    function handleResize() {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderFrame();
    }

    handleResize();
    const resizeObserver =
      typeof ResizeObserver === 'function' ? new ResizeObserver(handleResize) : null;
    if (resizeObserver) {
      resizeObserver.observe(container);
    }

    // ---- TOUCH LOOK-AROUND (BOUNDED ORBIT/PINCH) + TAP RAYCASTING ----
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const activePointers = new Map();
    let dragPointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let isOrbitDragging = false;
    let pinchStartDist = 0;
    let pinchStartZoom = 1;

    function getNearestHit(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const candidates = [...dynamicInteractive, ...staticInteractive].filter(
        (m) => m.visible && (!m.parent || m.parent.visible)
      );
      const hits = raycaster.intersectObjects(candidates, false);
      return hits.length > 0 ? hits[0].object : null;
    }

    function getPinchDistance() {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return 0;
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      return Math.hypot(dx, dy);
    }

    function onPointerDown(e) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        dragPointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        isOrbitDragging = false;
      } else if (activePointers.size === 2) {
        isOrbitDragging = true;
        pinchStartDist = getPinchDistance();
        pinchStartZoom = zoomFactor;
      }
    }

    function onPointerMove(e) {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        // Two-finger pinch zoom
        if (activePointers.size === 2 && pinchStartDist > 0 && sceneStateRef.current.entered) {
          const dist = getPinchDistance();
          if (dist > 0) {
            zoomFactor = clamp(pinchStartZoom * (pinchStartDist / dist), MIN_ZOOM, MAX_ZOOM);
            isAnimating = false;
            applyCameraPose();
            renderFrame();
          }
          return;
        }

        // Deliberate horizontal drag orbits the current vignette without blocking vertical scroll
        if (e.pointerId === dragPointerId && sceneStateRef.current.entered) {
          const totalDx = e.clientX - startX;
          const totalDy = e.clientY - startY;
          if (!isOrbitDragging && Math.abs(totalDx) > 10 && Math.abs(totalDx) > Math.abs(totalDy)) {
            isOrbitDragging = true;
          }
          if (isOrbitDragging) {
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            yawOffset = clamp(yawOffset - dx * 0.0045, -MAX_YAW, MAX_YAW);
            pitchOffset = clamp(pitchOffset + dy * 0.0022, -MAX_PITCH, MAX_PITCH);
            isAnimating = false;
            applyCameraPose();
            renderFrame();
          }
          lastX = e.clientX;
          lastY = e.clientY;
        }
        return;
      }

      // Desktop hover cursor hint
      if (!sceneStateRef.current.entered) {
        renderer.domElement.style.cursor = 'default';
        return;
      }
      const hit = getNearestHit(e.clientX, e.clientY);
      renderer.domElement.style.cursor =
        hit && (hit.userData.action || hit.userData.placeId) ? 'pointer' : 'grab';
    }

    function onPointerUp(e) {
      const wasSingle = activePointers.size === 1 && e.pointerId === dragPointerId;
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        pinchStartDist = 0;
      }
      if (!wasSingle || !sceneStateRef.current.entered) return;

      const dx = Math.abs(e.clientX - startX);
      const dy = Math.abs(e.clientY - startY);
      if (isOrbitDragging || dx > 10 || dy > 10) {
        isOrbitDragging = false;
        return;
      }

      const hit = getNearestHit(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.userData.action && typeof onInteractRef.current === 'function') {
        onInteractRef.current(hit.userData.action);
      } else if (hit.userData.placeId && typeof onSelectRef.current === 'function') {
        onSelectRef.current(hit.userData.placeId);
      }
    }

    function onPointerCancel(e) {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        isOrbitDragging = false;
        dragPointerId = null;
      }
    }

    function onContextLost(e) {
      e.preventDefault();
      setWebglFailed(true);
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      loadGeneration += 1;
      triggerTransitionRef.current = null;
      resetOrbitRef.current = null;
      reloadModelRef.current = null;
      isAnimating = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      clearDynamicModel();
      assets.dispose();
      loadedTextures.forEach((t) => t.dispose());

      scene.traverse((obj) => {
        if (obj.isMesh) {
          if (obj.geometry) obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglFailed]);

  if (webglFailed) {
    return (
      <TahananRoomFallback
        entered={entered}
        activePlace={activePlace}
        finale={finale}
      />
    );
  }

  return (
    <div ref={containerRef} className="th-webgl-host">
      {modelStatus.state === 'loading' && (
        <div className="th-model-badge" role="status" aria-live="polite">
          <span>INIHAHANDA ANG SILID · {modelStatus.percent}%</span>
        </div>
      )}
      {modelStatus.state === 'error' && (
        <div className="th-model-badge is-error" role="alert">
          <span>HINDI NA-LOAD ANG MODEL NGAYON</span>
          <button
            type="button"
            className="th-model-retry"
            onClick={() => reloadModelRef.current?.()}
          >
            SUBUKAN ULIT
          </button>
        </div>
      )}
    </div>
  );
}

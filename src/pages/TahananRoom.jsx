import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const CAMERA_PRESETS = {
  outside: { pos: [0, 1.72, 6.8], target: [0, 1.48, 0.2] },
  alaala: { pos: [-0.45, 1.62, 2.25], target: [-3.45, 1.65, 0.2] },
  kusina: { pos: [-0.65, 1.75, 0.95], target: [-2.35, 1.12, -2.55] },
  sala: { pos: [0.45, 1.56, 2.25], target: [2.3, 1.08, 0.25] },
  bintana: { pos: [0.75, 1.68, 0.55], target: [2.4, 1.68, -3.15] },
  finale: { pos: [0, 2.18, 4.95], target: [0, 1.38, -1.2] },
};

function getCameraKey(entered, activePlace, finale) {
  if (!entered) return 'outside';
  if (finale) return 'finale';
  return CAMERA_PRESETS[activePlace] ? activePlace : 'alaala';
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Rich architectural SVG fallback rendered immediately on WebGL failure / context loss
 * or when TahananRoomFallback is used without WebGL (e.g., tests / low-end devices).
 */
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
            <stop offset="0%" stopColor="#1b1410" />
            <stop offset="56%" stopColor="#261c15" />
            <stop offset="100%" stopColor="#130e0b" />
          </linearGradient>
          <linearGradient id="th-fb-floor" x1="480" y1="350" x2="480" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2c1f16" />
            <stop offset="100%" stopColor="#120c09" />
          </linearGradient>
          <radialGradient id="th-fb-glow" cx="50%" cy="44%" r="54%">
            <stop offset="0%" stopColor="#f8cc82" stopOpacity="0.45" />
            <stop offset="48%" stopColor="#cf853a" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#140f0c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="th-fb-garden" x1="760" y1="90" x2="760" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#17202b" />
            <stop offset="58%" stopColor="#24333d" />
            <stop offset="100%" stopColor="#1d2c26" />
          </linearGradient>
          <radialGradient id="th-fb-lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff1cc" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#e7a24f" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#e7a24f" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Room walls and perspective floor */}
        <rect width="960" height="540" fill="url(#th-fb-wall)" />
        <polygon points="0,540 165,356 795,356 960,540" fill="url(#th-fb-floor)" />
        <line x1="165" y1="356" x2="795" y2="356" stroke="rgba(232,178,108,0.22)" strokeWidth="1.5" />
        <line x1="165" y1="54" x2="165" y2="356" stroke="rgba(232,178,108,0.14)" strokeWidth="1.2" />
        <line x1="795" y1="54" x2="795" y2="356" stroke="rgba(232,178,108,0.14)" strokeWidth="1.2" />

        {/* Timber ceiling beams */}
        <rect x="0" y="0" width="960" height="36" fill="#17100c" />
        <line x1="0" y1="36" x2="960" y2="36" stroke="rgba(232,178,108,0.2)" strokeWidth="1" />

        {/* Warm central ambient glow */}
        <circle className="th-fb-room-glow" cx="480" cy="255" r="340" fill="url(#th-fb-glow)" />

        {/* 01 PASILYO: Left photo memory wall */}
        <g className={`th-fb-spot${mode === 'alaala' || mode === 'finale' ? ' is-lit' : ''}`}>
          <rect x="44" y="138" width="44" height="58" rx="3" fill="#2c2119" stroke="#d8a869" strokeWidth="2" />
          <rect x="50" y="144" width="32" height="46" fill="#4f3b2c" />
          <rect x="98" y="118" width="46" height="62" rx="3" fill="#2c2119" stroke="#e8be80" strokeWidth="2" />
          <rect x="104" y="124" width="34" height="50" fill="#684c37" />
          <rect x="56" y="208" width="76" height="50" rx="3" fill="#2c2119" stroke="#d8a869" strokeWidth="2" />
          <rect x="62" y="214" width="64" height="38" fill="#59412f" />
          <rect x="34" y="286" width="114" height="10" rx="2" fill="#3a281c" />
        </g>

        {/* 02 KUSINA: Back-left oak table & two mugs */}
        <g className={`th-fb-spot${mode === 'kusina' || mode === 'finale' ? ' is-lit' : ''}`}>
          <line x1="312" y1="36" x2="312" y2="152" stroke="#c89a5b" strokeWidth="2" />
          <path d="M278 178 Q312 146 346 178 Z" fill="#e6b067" />
          <circle cx="312" cy="186" r="76" fill="url(#th-fb-lamp)" opacity="0.55" />
          <rect x="228" y="302" width="168" height="14" rx="4" fill="#5a3c27" />
          <rect x="246" y="316" width="10" height="72" fill="#3c2719" />
          <rect x="368" y="316" width="10" height="72" fill="#3c2719" />
          {/* Two ceramic mugs side by side */}
          <rect x="288" y="282" width="18" height="20" rx="3" fill="#efe2cf" />
          <path d="M306 287 C312 287 312 297 306 297" stroke="#efe2cf" strokeWidth="2.5" fill="none" />
          <rect x="318" y="282" width="18" height="20" rx="3" fill="#9fb098" />
          <path d="M336 287 C342 287 342 297 336 297" stroke="#9fb098" strokeWidth="2.5" fill="none" />
        </g>

        {/* 03 SALA: Center-right sofa, credenza, record player & warm lamp */}
        <g className={`th-fb-spot${mode === 'sala' || mode === 'finale' ? ' is-lit' : ''}`}>
          {/* Woven rug */}
          <ellipse cx="520" cy="442" rx="184" ry="38" fill="#33251c" stroke="rgba(232,178,108,0.22)" strokeWidth="1.5" />
          {/* Warm linen sofa */}
          <rect x="430" y="302" width="186" height="58" rx="12" fill="#6b5645" />
          <rect x="422" y="332" width="202" height="38" rx="10" fill="#826a56" />
          <rect x="448" y="312" width="38" height="28" rx="7" fill="#a86d4c" />
          <rect x="546" y="312" width="38" height="28" rx="7" fill="#778971" />
          {/* Low walnut credenza & turntable */}
          <rect x="462" y="388" width="118" height="36" rx="4" fill="#3e2a1d" stroke="rgba(232,178,108,0.25)" />
          <rect x="488" y="374" width="66" height="14" rx="2" fill="#231914" stroke="#d5a667" strokeWidth="1.2" />
          <ellipse cx="516" cy="376" rx="18" ry="5" fill="#120f0d" stroke="#8a6b42" strokeWidth="1" />
          <circle cx="516" cy="376" r="3" fill="#e6a95c" />
          {/* Pleated bedside lamp */}
          <circle cx="660" cy="252" r="88" fill="url(#th-fb-lamp)" opacity="0.65" />
          <path d="M642 222 L678 222 L688 264 L632 264 Z" fill="#f5cf93" />
          <rect x="657" y="264" width="6" height="44" fill="#d3a664" />
          <ellipse cx="660" cy="312" rx="18" ry="6" fill="#593f2d" />
        </g>

        {/* 04 BINTANA: Arched evening garden window & crochet blooms */}
        <g className={`th-fb-spot${mode === 'bintana' || mode === 'finale' ? ' is-lit' : ''}`}>
          <path d="M726 312 L726 168 A72 72 0 0 1 870 168 L870 312 Z" fill="url(#th-fb-garden)" stroke="#d8aa6b" strokeWidth="4" />
          <line x1="798" y1="96" x2="798" y2="312" stroke="#c89a5c" strokeWidth="3" />
          <line x1="726" y1="212" x2="870" y2="212" stroke="#c89a5c" strokeWidth="3" />
          {/* Soft garden foliage & warm lantern dots */}
          <circle cx="762" cy="282" r="24" fill="#283d30" />
          <circle cx="834" cy="278" r="28" fill="#22362a" />
          <circle cx="774" cy="242" r="4.5" fill="#f7cf8d" opacity="0.88" />
          <circle cx="826" cy="232" r="4" fill="#f7cf8d" opacity="0.76" />
          {/* Window sill & small vase of blue/white blooms */}
          <rect x="716" y="310" width="164" height="12" rx="3" fill="#4f3624" />
          <rect x="772" y="286" width="14" height="24" rx="4" fill="#d9cab8" />
          <circle cx="775" cy="280" r="6" fill="#7eb6cc" />
          <circle cx="784" cy="278" r="5.5" fill="#f3eee6" />
        </g>

        {/* Doorstep threshold veil when outside (!entered) */}
        {!entered && (
          <g className="th-fb-doorway">
            <rect x="0" y="0" width="280" height="540" fill="#0f0b08" opacity="0.82" />
            <rect x="680" y="0" width="280" height="540" fill="#0f0b08" opacity="0.82" />
            <path d="M280 540 L280 120 A200 110 0 0 1 680 120 L680 540" fill="none" stroke="rgba(232,178,108,0.42)" strokeWidth="3" />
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
  mood = 'pahinga',
  finale = false,
}) {
  const containerRef = useRef(null);
  const onSelectRef = useRef(onSelectPlace);
  const sceneStateRef = useRef({ entered, activePlace, mood, finale });
  const triggerTransitionRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectPlace;
  }, [onSelectPlace]);

  useEffect(() => {
    sceneStateRef.current = { entered, activePlace, mood, finale };
    if (triggerTransitionRef.current) {
      triggerTransitionRef.current();
    }
  }, [entered, activePlace, mood, finale]);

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

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.className = 'th-webgl-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#120e0b');
    scene.fog = new THREE.Fog('#120e0b', 7.5, 16);

    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 30);
    const initialKey = getCameraKey(
      sceneStateRef.current.entered,
      sceneStateRef.current.activePlace,
      sceneStateRef.current.finale
    );
    const initialPreset = CAMERA_PRESETS[initialKey];
    const currentCamPos = new THREE.Vector3(...initialPreset.pos);
    const currentCamTarget = new THREE.Vector3(...initialPreset.target);
    const fromCamPos = currentCamPos.clone();
    const fromCamTarget = currentCamTarget.clone();
    const toCamPos = currentCamPos.clone();
    const toCamTarget = currentCamTarget.clone();

    camera.position.copy(currentCamPos);
    camera.lookAt(currentCamTarget);

    // Materials palette — warm timber, linen, plaster, brass, stoneware
    const matFloor = new THREE.MeshStandardMaterial({ color: '#3b281c', roughness: 0.78, metalness: 0.05 });
    const matWall = new THREE.MeshStandardMaterial({ color: '#2b211a', roughness: 0.92, metalness: 0.02 });
    const matTrim = new THREE.MeshStandardMaterial({ color: '#4d3423', roughness: 0.7, metalness: 0.08 });
    const matWood = new THREE.MeshStandardMaterial({ color: '#5c3d28', roughness: 0.65, metalness: 0.06 });
    const matDarkWood = new THREE.MeshStandardMaterial({ color: '#332116', roughness: 0.68, metalness: 0.08 });
    const matBrass = new THREE.MeshStandardMaterial({ color: '#dfb16b', roughness: 0.34, metalness: 0.78 });
    const matLinen = new THREE.MeshStandardMaterial({ color: '#866e59', roughness: 0.9, metalness: 0.02 });
    const matPillowWarm = new THREE.MeshStandardMaterial({ color: '#a86745', roughness: 0.88 });
    const matPillowSage = new THREE.MeshStandardMaterial({ color: '#6f816a', roughness: 0.88 });
    const matRug = new THREE.MeshStandardMaterial({ color: '#3f2e22', roughness: 0.95 });
    const matShade = new THREE.MeshStandardMaterial({
      color: '#f4ce90',
      emissive: '#e69f48',
      emissiveIntensity: 0.78,
      roughness: 0.6,
    });
    const matCream = new THREE.MeshStandardMaterial({ color: '#eee2d0', roughness: 0.45 });
    const matSageMug = new THREE.MeshStandardMaterial({ color: '#94a78d', roughness: 0.48 });
    const matVinyl = new THREE.MeshStandardMaterial({ color: '#151210', roughness: 0.3, metalness: 0.25 });
    const matSky = new THREE.MeshStandardMaterial({
      color: '#1b2734',
      emissive: '#1e2c3a',
      emissiveIntensity: 0.6,
      roughness: 0.9,
    });
    const matFoliage = new THREE.MeshStandardMaterial({ color: '#273c2e', roughness: 0.88 });
    const matBlueFlower = new THREE.MeshStandardMaterial({ color: '#7bb5cb', roughness: 0.65 });
    const matWhiteFlower = new THREE.MeshStandardMaterial({ color: '#f3ede3', roughness: 0.65 });
    const matLantern = new THREE.MeshStandardMaterial({
      color: '#ffe3ad',
      emissive: '#f5b762',
      emissiveIntensity: 1.4,
      roughness: 0.3,
    });

    // Clickable interactive meshes list
    const interactiveMeshes = [];
    function tagPlace(group, placeId) {
      group.traverse((obj) => {
        if (obj.isMesh) {
          obj.userData.placeId = placeId;
          interactiveMeshes.push(obj);
        }
      });
    }

    // ---- ARCHITECTURAL SHELL ----
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), matFloor);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 0.2), matWall);
    backWall.position.set(0, 2.1, -4.1);
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.2, 10), matWall);
    leftWall.position.set(-4.3, 2.1, 0.8);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.2, 10), matWall);
    rightWall.position.set(4.3, 2.1, 0.8);
    scene.add(rightWall);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), matDarkWood);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 4.15;
    scene.add(ceiling);

    // Timber ceiling beams
    [-2.4, -0.4, 1.6, 3.6].forEach((z) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.16, 0.18), matTrim);
      beam.position.set(0, 4.05, z);
      scene.add(beam);
    });

    // Baseboard trim
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 0.08), matTrim);
    backTrim.position.set(0, 0.08, -3.98);
    scene.add(backTrim);

    // ---- FRONT ENTRY THRESHOLD & SWINGING DOOR ----
    const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.2, 0.22), matWall);
    frontLeftWall.position.set(-2.6, 2.1, 4.4);
    scene.add(frontLeftWall);

    const frontRightWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.2, 0.22), matWall);
    frontRightWall.position.set(2.6, 2.1, 4.4);
    scene.add(frontRightWall);

    const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.5, 0.22), matWall);
    frontHeader.position.set(0, 3.45, 4.4);
    scene.add(frontHeader);

    // Warm porch lantern above doorway
    const porchGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), matLantern);
    porchGlobe.position.set(0, 2.95, 4.65);
    scene.add(porchGlobe);

    // Door pivot so it swings inward smoothly on entry
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.88, 0, 4.4);
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.76, 2.68, 0.1), matWood);
    doorMesh.position.set(0.88, 1.34, 0);
    const doorHandle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), matBrass);
    doorHandle.position.set(1.56, 1.24, 0.08);
    doorPivot.add(doorMesh, doorHandle);
    scene.add(doorPivot);

    // ---- 01. ANG PASILYO (PHOTO MEMORY WALL — LEFT WALL) ----
    const pasilyoGroup = new THREE.Group();
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 2.2), matWood);
    consoleTop.position.set(-3.9, 0.88, 0.2);
    pasilyoGroup.add(consoleTop);

    [-0.75, 1.15].forEach((z) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), matDarkWood);
      leg.position.set(-3.9, 0.43, z);
      pasilyoGroup.add(leg);
    });

    const frameConfigs = [
      { z: -0.58, y: 1.82, w: 0.48, h: 0.64, tone: '#7c5b43' },
      { z: 0.06, y: 1.98, w: 0.56, h: 0.72, tone: '#987255' },
      { z: 0.76, y: 1.84, w: 0.52, h: 0.66, tone: '#6b4f3b' },
      { z: 0.14, y: 1.28, w: 0.76, h: 0.42, tone: '#88654b' },
    ];
    frameConfigs.forEach((fc) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, fc.h, fc.w), matBrass);
      frame.position.set(-4.16, fc.y, fc.z);
      const art = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, fc.h - 0.08, fc.w - 0.08),
        new THREE.MeshStandardMaterial({ color: fc.tone, roughness: 0.75 })
      );
      art.position.set(-4.15, fc.y, fc.z);
      pasilyoGroup.add(frame, art);
    });

    // Wall sconce above memory wall
    const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 16), matShade);
    sconce.position.set(-4.02, 2.6, 0.1);
    pasilyoGroup.add(sconce);
    tagPlace(pasilyoGroup, 'alaala');
    scene.add(pasilyoGroup);

    // ---- 02. ANG KUSINA (OAK TABLE & TWO MUGS — BACK LEFT) ----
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

    // Two chairs facing each other
    [-3.38, -1.22].forEach((x) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), matWood);
      seat.position.set(x, 0.48, -2.55);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.44), matWood);
      back.position.set(x < -2.3 ? x - 0.2 : x + 0.2, 0.76, -2.55);
      kusinaGroup.add(seat, back);
    });

    // Two ceramic mugs side by side
    const mugOne = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.16, 16), matCream);
    mugOne.position.set(-2.46, 0.94, -2.48);
    const mugTwo = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.16, 16), matSageMug);
    mugTwo.position.set(-2.14, 0.94, -2.58);
    const dessertTin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 20), matBrass);
    dessertTin.position.set(-2.3, 0.9, -2.84);
    kusinaGroup.add(mugOne, mugTwo, dessertTin);

    // Warm pendant lamp over dining table
    const pendantCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), matBrass);
    pendantCord.position.set(-2.3, 3.35, -2.55);
    const pendantShade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 20, 1, true), matShade);
    pendantShade.position.set(-2.3, 2.55, -2.55);
    kusinaGroup.add(pendantCord, pendantShade);
    tagPlace(kusinaGroup, 'kusina');
    scene.add(kusinaGroup);

    // ---- 03. ANG SALA (SOFA, RECORD PLAYER & BEDSIDE LAMP — RIGHT) ----
    const salaGroup = new THREE.Group();
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.02, 32), matRug);
    rug.position.set(2.15, 0.01, 0.3);
    salaGroup.add(rug);

    // Cozy linen sofa
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 2.25), matLinen);
    sofaBase.position.set(3.45, 0.24, 0.25);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 2.25), matLinen);
    sofaBack.position.set(3.84, 0.68, 0.25);
    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.42), matPillowWarm);
    pillow1.position.set(3.62, 0.64, -0.35);
    pillow1.rotation.z = 0.18;
    const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.42), matPillowSage);
    pillow2.position.set(3.62, 0.64, 0.78);
    pillow2.rotation.z = 0.16;
    salaGroup.add(sofaBase, sofaBack, pillow1, pillow2);

    // Low walnut credenza + vintage vinyl record player
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.52, 1.32), matDarkWood);
    credenza.position.set(1.95, 0.26, 0.32);
    const turntableDeck = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.64), matWood);
    turntableDeck.position.set(1.95, 0.56, 0.26);
    const vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), matVinyl);
    vinylDisc.position.set(1.95, 0.62, 0.26);
    const vinylLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.024, 16), matBrass);
    vinylLabel.position.set(1.95, 0.62, 0.26);
    const tonearm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.34), matBrass);
    tonearm.position.set(2.14, 0.65, 0.36);
    tonearm.rotation.y = 0.4;
    salaGroup.add(credenza, turntableDeck, vinylDisc, vinylLabel, tonearm);

    // Signature warm bedside/side-table lamp
    const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.62, 18), matWood);
    sideTable.position.set(3.45, 0.31, -1.22);
    const lampBase = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), matDarkWood);
    lampBase.position.set(3.45, 0.76, -1.22);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 10), matBrass);
    lampStem.position.set(3.45, 0.96, -1.22);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.34, 20), matShade);
    lampShade.position.set(3.45, 1.18, -1.22);
    salaGroup.add(sideTable, lampBase, lampStem, lampShade);
    tagPlace(salaGroup, 'sala');
    scene.add(salaGroup);

    // ---- 04. ANG BINTANA (ARCHED GARDEN WINDOW & CROCHET BLOOMS — BACK RIGHT) ----
    const bintanaGroup = new THREE.Group();
    const windowBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.3), matSky);
    windowBackdrop.position.set(2.35, 1.98, -3.96);
    bintanaGroup.add(windowBackdrop);

    // Timber mullions & outer frame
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
    bintanaGroup.add(frameLeft, frameRight, frameTop, mullionV, mullionH);

    // Dream garden foliage & warm lanterns outside window
    const bush1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), matFoliage);
    bush1.position.set(1.88, 1.25, -3.95);
    const bush2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), matFoliage);
    bush2.position.set(2.8, 1.22, -3.95);
    const gardenLight1 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), matLantern);
    gardenLight1.position.set(1.96, 1.68, -3.94);
    const gardenLight2 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), matLantern);
    gardenLight2.position.set(2.74, 1.76, -3.94);
    bintanaGroup.add(bush1, bush2, gardenLight1, gardenLight2);

    // Cushioned window sill & vase of blue/white blooms
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.56), matWood);
    sill.position.set(2.35, 0.84, -3.76);
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.24, 14), matCream);
    vase.position.set(2.05, 1.03, -3.72);
    const flower1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), matBlueFlower);
    flower1.position.set(2.01, 1.19, -3.72);
    const flower2 = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), matWhiteFlower);
    flower2.position.set(2.11, 1.21, -3.7);
    bintanaGroup.add(sill, vase, flower1, flower2);
    tagPlace(bintanaGroup, 'bintana');
    scene.add(bintanaGroup);

    // ---- LIGHTING CHOREOGRAPHY ----
    const ambientLight = new THREE.AmbientLight('#f2d9b8', 0.55);
    scene.add(ambientLight);

    const porchLight = new THREE.PointLight('#ffca80', 2.4, 8, 1.6);
    porchLight.position.set(0, 2.8, 5.2);
    scene.add(porchLight);

    const pasilyoLight = new THREE.PointLight('#f5bc72', 1.8, 7, 1.6);
    pasilyoLight.position.set(-3.4, 2.55, 0.2);
    scene.add(pasilyoLight);

    const kusinaLight = new THREE.PointLight('#ffcf87', 2.6, 8, 1.5);
    kusinaLight.position.set(-2.3, 2.35, -2.55);
    scene.add(kusinaLight);

    const salaLight = new THREE.PointLight('#f8c275', 2.8, 8.5, 1.5);
    salaLight.position.set(3.2, 1.65, -1.0);
    scene.add(salaLight);

    const bintanaLight = new THREE.PointLight('#a6c7d9', 1.4, 7, 1.6);
    bintanaLight.position.set(2.35, 2.2, -3.3);
    scene.add(bintanaLight);

    // ---- DEMAND-DRIVEN ANIMATION LOOP ----
    let rafId = 0;
    let animStart = 0;
    let isAnimating = false;
    const ANIM_DURATION = 950;

    let currentDoorAngle = sceneStateRef.current.entered ? -Math.PI * 0.62 : 0;
    let fromDoorAngle = currentDoorAngle;
    let toDoorAngle = currentDoorAngle;
    doorPivot.rotation.y = currentDoorAngle;

    function updateLightingForState() {
      const { entered: isIn, activePlace: place, finale: isFinale } = sceneStateRef.current;
      ambientLight.intensity = isFinale ? 0.88 : isIn ? 0.58 : 0.42;
      porchLight.intensity = isIn ? 1.2 : 3.2;
      pasilyoLight.intensity = isFinale ? 2.6 : place === 'alaala' ? 3.2 : 1.4;
      kusinaLight.intensity = isFinale ? 3.0 : place === 'kusina' ? 3.6 : 1.8;
      salaLight.intensity = isFinale ? 3.4 : place === 'sala' ? 3.8 : 2.1;
      bintanaLight.intensity = isFinale ? 2.2 : place === 'bintana' ? 2.4 : 1.1;
      matShade.emissiveIntensity = isFinale ? 1.15 : 0.82;
      renderer.toneMappingExposure = isFinale ? 1.18 : 1.06;
    }

    function renderFrame() {
      renderer.render(scene, camera);
    }

    function tick(now) {
      if (!isAnimating) return;
      const elapsed = now - animStart;
      const rawT = Math.min(1, elapsed / ANIM_DURATION);
      const t = easeOutCubic(rawT);

      currentCamPos.lerpVectors(fromCamPos, toCamPos, t);
      currentCamTarget.lerpVectors(fromCamTarget, toCamTarget, t);
      currentDoorAngle = fromDoorAngle + (toDoorAngle - fromDoorAngle) * t;

      camera.position.copy(currentCamPos);
      camera.lookAt(currentCamTarget);
      doorPivot.rotation.y = currentDoorAngle;

      renderFrame();

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        isAnimating = false;
        rafId = 0;
      }
    }

    function syncTransition() {
      const { entered: isIn, activePlace: place, finale: isFinale } = sceneStateRef.current;
      const targetKey = getCameraKey(isIn, place, isFinale);
      const preset = CAMERA_PRESETS[targetKey];

      fromCamPos.copy(currentCamPos);
      fromCamTarget.copy(currentCamTarget);
      toCamPos.set(...preset.pos);
      toCamTarget.set(...preset.target);

      fromDoorAngle = currentDoorAngle;
      toDoorAngle = isIn ? -Math.PI * 0.62 : 0;

      updateLightingForState();

      if (prefersReduced) {
        currentCamPos.copy(toCamPos);
        currentCamTarget.copy(toCamTarget);
        currentDoorAngle = toDoorAngle;
        camera.position.copy(currentCamPos);
        camera.lookAt(currentCamTarget);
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

    triggerTransitionRef.current = syncTransition;
    updateLightingForState();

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

    // ---- RAYCAST INTERACTION (TAP VS SCROLL SAFE) ----
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    function getHitPlace(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.placeId : null;
    }

    function onPointerDown(e) {
      downX = e.clientX;
      downY = e.clientY;
    }

    function onPointerUp(e) {
      if (!sceneStateRef.current.entered) return;
      const dx = Math.abs(e.clientX - downX);
      const dy = Math.abs(e.clientY - downY);
      if (dx > 10 || dy > 10) return; // Ignore scroll/drag gestures
      const placeId = getHitPlace(e.clientX, e.clientY);
      if (placeId && typeof onSelectRef.current === 'function') {
        onSelectRef.current(placeId);
      }
    }

    function onPointerMove(e) {
      if (!sceneStateRef.current.entered) {
        renderer.domElement.style.cursor = 'default';
        return;
      }
      const placeId = getHitPlace(e.clientX, e.clientY);
      renderer.domElement.style.cursor = placeId ? 'pointer' : 'default';
    }

    function onContextLost(e) {
      e.preventDefault();
      setWebglFailed(true);
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      triggerTransitionRef.current = null;
      isAnimating = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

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

  return <div ref={containerRef} className="th-webgl-host" />;
}

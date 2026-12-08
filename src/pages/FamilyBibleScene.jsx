import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BIBLE_BOOKMARKS, BIBLE_META } from './familyBibleData.js';

function createWalnutWoodTextures() {
  const width = 512;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  if (!ctx || !bctx) return null;

  // Base warm dark walnut
  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, '#2a1810');
  baseGrad.addColorStop(0.5, '#1e110b');
  baseGrad.addColorStop(1, '#26150d');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, width, height);

  // Flowing wood grain bands
  for (let i = 0; i < 160; i += 1) {
    const y = (i / 160) * height;
    const tone = i % 3 === 0 ? 'rgba(66, 39, 22, 0.24)' : 'rgba(14, 8, 5, 0.22)';
    ctx.strokeStyle = tone;
    ctx.lineWidth = 1 + (i % 4) * 0.9;
    ctx.beginPath();
    bctx.strokeStyle = i % 2 === 0 ? 'rgba(155,155,155,0.22)' : 'rgba(95,95,95,0.22)';
    bctx.lineWidth = ctx.lineWidth;
    bctx.beginPath();

    for (let x = 0; x <= width; x += 16) {
      const wave =
        Math.sin((x / width) * Math.PI * 2 + i * 0.14) * 4.5 +
        Math.sin((x / width) * Math.PI * 5 + i * 0.37) * 1.4;
      if (x === 0) {
        ctx.moveTo(x, y + wave);
        bctx.moveTo(x, y + wave);
      } else {
        ctx.lineTo(x, y + wave);
        bctx.lineTo(x, y + wave);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Plank join seams
  ctx.strokeStyle = 'rgba(8, 4, 2, 0.52)';
  ctx.lineWidth = 2;
  for (const seamY of [128, 256, 384]) {
    ctx.beginPath();
    ctx.moveTo(0, seamY);
    ctx.lineTo(width, seamY);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 2.5);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 2.5);

  return { map, bumpMap };
}

function createLeatherCoverTextures() {
  const width = 1024;
  const height = 1400;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = width;
  metalCanvas.height = height;
  const mctx = metalCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rctx = roughCanvas.getContext('2d');

  if (!ctx || !bctx || !mctx || !rctx) return null;

  // 1. Rich full-grain dark espresso/oxblood leather base
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#4a2219');
  grad.addColorStop(0.45, '#351712');
  grad.addColorStop(1, '#210e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle edge burnishing vignette
  const vig = ctx.createRadialGradient(
    width * 0.52,
    height * 0.45,
    width * 0.12,
    width * 0.5,
    height * 0.5,
    height * 0.65
  );
  vig.addColorStop(0, 'rgba(130, 62, 42, 0.16)');
  vig.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(12, 4, 2, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // Base bump / metal / roughness maps
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, width, height);
  mctx.fillStyle = '#080808'; // leather is non-metallic
  mctx.fillRect(0, 0, width, height);
  rctx.fillStyle = '#c8c8c8'; // matte/satin pebbled leather roughness
  rctx.fillRect(0, 0, width, height);

  // 2. Pebbled full-grain leather micro-texture
  for (let i = 0; i < 16000; i += 1) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(x) * width;
    const py = Math.abs(y) * height;
    const rad = 1.2 + (i % 3) * 0.9;
    const bright = i % 2 === 0;

    ctx.fillStyle = bright ? 'rgba(110, 56, 38, 0.09)' : 'rgba(14, 5, 3, 0.16)';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = bright ? 'rgba(205, 205, 205, 0.28)' : 'rgba(55, 55, 55, 0.28)';
    bctx.beginPath();
    bctx.arc(px, py, rad, 0, Math.PI * 2);
    bctx.fill();
  }

  // 3. Blind-debossed Victorian double frame
  const padX = 96;
  const padY = 86;
  const frameW = width - padX * 2;
  const frameH = height - padY * 2;

  // Debossed recess in bump + dark shadow in diffuse
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 10;
  bctx.strokeRect(padX, padY, frameW, frameH);
  bctx.lineWidth = 4;
  bctx.strokeRect(padX + 26, padY + 26, frameW - 52, frameH - 52);

  // Helper to stamp hot-pressed 24k gold foil onto diffuse, bump, metal, and roughness
  const stampGold = (drawFn) => {
    const goldGrad = ctx.createLinearGradient(padX, padY, width - padX, height - padY);
    goldGrad.addColorStop(0, '#c89b42');
    goldGrad.addColorStop(0.32, '#fae2a0');
    goldGrad.addColorStop(0.55, '#d6a64c');
    goldGrad.addColorStop(0.78, '#fff0be');
    goldGrad.addColorStop(1, '#a97b2c');

    ctx.save();
    ctx.strokeStyle = goldGrad;
    ctx.fillStyle = goldGrad;
    drawFn(ctx);
    ctx.restore();

    mctx.save();
    mctx.strokeStyle = '#f2f2f2'; // high metalness for gold leaf!
    mctx.fillStyle = '#f2f2f2';
    drawFn(mctx);
    mctx.restore();

    rctx.save();
    rctx.strokeStyle = '#363636'; // glossy specular gold foil!
    rctx.fillStyle = '#363636';
    drawFn(rctx);
    rctx.restore();

    bctx.save();
    bctx.strokeStyle = '#484848'; // slightly pressed into the leather
    bctx.fillStyle = '#484848';
    drawFn(bctx);
    bctx.restore();
  };

  // Gold filigree double border
  stampGold((c) => {
    c.lineWidth = 4.5;
    c.strokeRect(padX, padY, frameW, frameH);
    c.lineWidth = 2;
    c.strokeRect(padX + 24, padY + 24, frameW - 48, frameH - 48);
  });

  // Top label: HOLY BIBLE · NASB 2020
  stampGold((c) => {
    c.font = '600 26px "Cinzel", Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('H O L Y   B I B L E   ·   N A S B   2 0 2 0', width / 2, 206);
  });

  // Heirloom Cross & Laurel Crest
  stampGold((c) => {
    const cx = width / 2;
    const cy = 440;
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(cx, cy, 108, 0, Math.PI * 2);
    c.stroke();

    c.lineWidth = 1.6;
    c.setLineDash([5, 7]);
    c.beginPath();
    c.arc(cx, cy, 94, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    // Cross
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx, cy - 72);
    c.lineTo(cx, cy + 72);
    c.moveTo(cx - 46, cy - 18);
    c.lineTo(cx + 46, cy - 18);
    c.stroke();

    // Olive sprigs
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(cx - 56, cy + 44);
    c.bezierCurveTo(cx - 72, cy + 16, cx - 72, cy - 16, cx - 50, cy - 42);
    c.moveTo(cx + 56, cy + 44);
    c.bezierCurveTo(cx + 72, cy + 16, cx + 72, cy - 16, cx + 50, cy - 42);
    c.stroke();
  });

  // Engraved Names: CHICO & CHICA
  stampGold((c) => {
    c.font = '600 72px "Cinzel", Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(BIBLE_META.coverNames, width / 2, 706);

    // Ornamental divider line
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(width / 2 - 140, 774);
    c.lineTo(width / 2 + 140, 774);
    c.stroke();

    // Motto (two balanced lines)
    c.font = 'italic 500 44px "Cormorant Garamond", Georgia, serif';
    c.fillText('Ang Panginoon ang pundasyon', width / 2, 852);
    c.fillText('ng ating tahanan.', width / 2, 912);

    // Bottom heirloom stamp
    c.font = '600 22px "Cinzel", Georgia, serif';
    c.fillText('T H E   F E L I P E   F A M I L Y   ·   E S T .   I N   P R A Y E R', width / 2, 1218);
  });

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;

  const metalnessMap = new THREE.CanvasTexture(metalCanvas);
  metalnessMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  return { map, bumpMap, metalnessMap, roughnessMap };
}

function createGiltPagesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#d4ad58';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255, 236, 178, 0.65)' : 'rgba(118, 84, 24, 0.42)';
    ctx.fillRect(0, y, 256, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createMarbledEndpaperTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#efe2ca';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 42; i += 1) {
    ctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(139, 38, 53, 0.16)'
        : i % 3 === 1
          ? 'rgba(180, 134, 54, 0.22)'
          : 'rgba(66, 44, 30, 0.12)';
    ctx.lineWidth = 6 + (i % 5) * 3;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const y = (i * 14) + Math.sin(x * 0.025 + i * 0.45) * 28;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeSceneResources(root) {
  if (!root) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        materials.add(mat);
        for (const val of Object.values(mat)) {
          if (val && val.isTexture) textures.add(val);
        }
      }
    }
  });

  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
  for (const t of textures) t.dispose();
}

export default function FamilyBibleScene({ opening = false, onOpen, onFallback }) {
  const mountRef = useRef(null);
  const openingRef = useRef(opening);
  const openStartRef = useRef(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    openingRef.current = opening;
    if (opening && openStartRef.current === null) {
      openStartRef.current = performance.now();
    } else if (!opening) {
      openStartRef.current = null;
    }
  }, [opening]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onFallback?.();
      return undefined;
    }

    const gl = renderer.getContext?.();
    if (!gl) {
      renderer.dispose?.();
      onFallback?.();
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height, false);
    renderer.domElement.className = 'fb-webgl-canvas';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0.38, 4.1, 4.45);
    camera.lookAt(0, 0.22, 0.05);

    // Warm candlelight + studio rim lighting
    const ambient = new THREE.AmbientLight(0xffe7c4, 0.52);
    scene.add(ambient);

    const candleLight = new THREE.PointLight(0xffbe6b, 14, 16, 1.5);
    candleLight.position.set(-2.3, 3.6, 2.2);
    candleLight.castShadow = true;
    candleLight.shadow.mapSize.set(1024, 1024);
    candleLight.shadow.bias = -0.0005;
    candleLight.shadow.radius = 4;
    scene.add(candleLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.65);
    keyLight.position.set(2.4, 5.2, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xaec6ff, 0.42);
    rimLight.position.set(-2.8, 2.2, -3.5);
    scene.add(rimLight);

    // 1. Dark Walnut Wooden Table Surface
    const woodTextures = createWalnutWoodTextures();
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: woodTextures?.map || null,
      bumpMap: woodTextures?.bumpMap || null,
      bumpScale: 0.025,
      roughness: 0.72,
      metalness: 0.06,
    });
    const table = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), tableMat);
    table.rotation.x = -Math.PI / 2;
    table.position.y = 0;
    table.receiveShadow = true;
    scene.add(table);

    // 2. Heirloom 3D Family Bible Group
    const bibleGroup = new THREE.Group();
    bibleGroup.position.set(0, 0.02, 0.08);
    bibleGroup.rotation.y = -0.14;
    scene.add(bibleGroup);

    const bookW = 2.24;
    const bookD = 3.04;
    const boardThick = 0.075;
    const pageBlockH = 0.42;

    const leatherTextures = createLeatherCoverTextures();
    const giltTex = createGiltPagesTexture();
    const marbledTex = createMarbledEndpaperTexture();

    const leatherBaseMat = new THREE.MeshStandardMaterial({
      color: 0x331712,
      bumpMap: leatherTextures?.bumpMap || null,
      bumpScale: 0.016,
      roughness: 0.78,
      metalness: 0.06,
    });

    const frontFaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: leatherTextures?.map || null,
      bumpMap: leatherTextures?.bumpMap || null,
      bumpScale: 0.024,
      metalnessMap: leatherTextures?.metalnessMap || null,
      roughnessMap: leatherTextures?.roughnessMap || null,
      metalness: 0.94,
      roughness: 0.92,
    });

    const endpaperMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: marbledTex || null,
      roughness: 0.85,
      metalness: 0.02,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd9ae55,
      metalness: 0.9,
      roughness: 0.24,
    });

    // Back leather cover resting on the walnut table
    const backBoard = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, boardThick, bookD),
      leatherBaseMat
    );
    backBoard.position.set(0, boardThick / 2, 0);
    backBoard.castShadow = true;
    backBoard.receiveShadow = true;
    bibleGroup.add(backBoard);

    // Recessed gold-gilt page block
    const creamTopMat = new THREE.MeshStandardMaterial({
      color: 0xf4ead5,
      roughness: 0.88,
      metalness: 0.02,
    });
    const giltEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xf0cf7b,
      map: giltTex || null,
      bumpMap: giltTex || null,
      bumpScale: 0.014,
      metalness: 0.86,
      roughness: 0.28,
    });
    const pageBlock = new THREE.Mesh(
      new THREE.BoxGeometry(bookW - 0.14, pageBlockH, bookD - 0.14),
      [giltEdgeMat, leatherBaseMat, creamTopMat, creamTopMat, giltEdgeMat, giltEdgeMat]
    );
    pageBlock.position.set(0.02, boardThick + pageBlockH / 2, 0);
    pageBlock.castShadow = true;
    pageBlock.receiveShadow = true;
    bibleGroup.add(pageBlock);

    // Sculpted 3D rounded leather spine along left edge (-X)
    const spineRadius = (pageBlockH + boardThick * 2) * 0.51;
    const spineGeo = new THREE.CylinderGeometry(
      spineRadius,
      spineRadius,
      bookD,
      28,
      1,
      false,
      Math.PI,
      Math.PI
    );
    const spineMesh = new THREE.Mesh(spineGeo, leatherBaseMat);
    spineMesh.rotation.x = Math.PI / 2;
    spineMesh.position.set(-bookW / 2 + 0.02, boardThick + pageBlockH / 2, 0);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;
    bibleGroup.add(spineMesh);

    // Five sculpted 3D raised leather spine hubs + subtle gold fillets
    const hubZPositions = [-1.08, -0.54, 0, 0.54, 1.08];
    for (const hz of hubZPositions) {
      const hubGeo = new THREE.TorusGeometry(spineRadius + 0.012, 0.032, 12, 24, Math.PI);
      const hub = new THREE.Mesh(hubGeo, leatherBaseMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(-bookW / 2 + 0.02, boardThick + pageBlockH / 2, hz);
      hub.castShadow = true;
      bibleGroup.add(hub);

      const filletGeo = new THREE.TorusGeometry(spineRadius + 0.008, 0.008, 8, 24, Math.PI);
      const fillet = new THREE.Mesh(filletGeo, brassMat);
      fillet.rotation.z = Math.PI / 2;
      fillet.position.set(-bookW / 2 + 0.02, boardThick + pageBlockH / 2, hz + 0.045);
      bibleGroup.add(fillet);
    }

    // Hinged Front Leather Cover Pivot (pivots along left spine edge!)
    const coverPivot = new THREE.Group();
    coverPivot.position.set(-bookW / 2 + 0.02, boardThick + pageBlockH + boardThick / 2, 0);
    bibleGroup.add(coverPivot);

    const frontBoard = new THREE.Mesh(
      new THREE.BoxGeometry(bookW, boardThick, bookD),
      [
        leatherBaseMat,
        leatherBaseMat,
        frontFaceMat, // top face with gold-foil engraving & pebbled leather PBR
        endpaperMat, // underside marbled endpaper revealed as cover swings open
        leatherBaseMat,
        leatherBaseMat,
      ]
    );
    frontBoard.position.set(bookW / 2 - 0.02, 0, 0);
    frontBoard.castShadow = true;
    frontBoard.receiveShadow = true;
    coverPivot.add(frontBoard);

    // Sculpted 3D Brass Corner Protectors on front right corners
    const cornerPositions = [
      [bookW - 0.14, bookD / 2 - 0.14, 0],
      [bookW - 0.14, -bookD / 2 + 0.14, -Math.PI / 2],
    ];
    for (const [cx, cz, rotY] of cornerPositions) {
      const cornerGroup = new THREE.Group();
      const legA = new THREE.Mesh(new THREE.BoxGeometry(0.26, boardThick + 0.022, 0.065), brassMat);
      legA.position.set(-0.02, 0, 0.1);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.065, boardThick + 0.022, 0.26), brassMat);
      legB.position.set(0.1, 0, -0.02);
      cornerGroup.add(legA, legB);
      cornerGroup.rotation.y = rotY;
      cornerGroup.position.set(cx, 0, cz);
      coverPivot.add(cornerGroup);
    }

    // Five 3D Hanging Silk Ribbon Bookmarks cascading onto the wooden table
    const ribbonMeshes = [];
    BIBLE_BOOKMARKS.forEach((bm, idx) => {
      const rx = -0.62 + idx * 0.34;
      const tailLen = 0.72 + (idx % 3) * 0.15;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, boardThick + 0.06, bookD / 2 - 0.12),
        new THREE.Vector3(rx + 0.02, boardThick + 0.02, bookD / 2 + 0.08),
        new THREE.Vector3(rx + (idx % 2 === 0 ? 0.06 : -0.05), 0.018, bookD / 2 + tailLen * 0.55),
        new THREE.Vector3(rx + (idx % 2 === 0 ? 0.11 : -0.09), 0.012, bookD / 2 + tailLen),
      ]);

      const ribbonGeo = new THREE.TubeGeometry(curve, 20, 0.042, 6, false);
      ribbonGeo.scale(1, 0.22, 1);
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(bm.ribbonColor),
        roughness: 0.42,
        metalness: 0.16,
      });
      const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
      ribbonMesh.castShadow = true;
      ribbonMesh.receiveShadow = true;
      bibleGroup.add(ribbonMesh);
      ribbonMeshes.push({ mesh: ribbonMesh, baseX: rx, phase: idx * 1.1 });
    });

    // Floating 3D Golden Dust Motes
    const moteCount = 48;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = (Math.random() - 0.5) * 6.5;
      motePositions[i * 3 + 1] = 0.4 + Math.random() * 3.4;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xf7dca0,
      size: 0.038,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(moteGeo, moteMat);
    scene.add(dustPoints);

    setWebglReady(true);

    // Smooth pointer orbit interaction
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };
    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (now - startTime) * 0.001;

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      // Subtle living candlelight warmth
      if (!prefersReduced) {
        candleLight.intensity = 13.6 + Math.sin(elapsed * 3.1) * 0.65 + Math.sin(elapsed * 7.4) * 0.25;
        dustPoints.rotation.y = elapsed * 0.028;
        dustPoints.position.y = Math.sin(elapsed * 0.55) * 0.1;

        for (const r of ribbonMeshes) {
          r.mesh.rotation.y = Math.sin(elapsed * 1.15 + r.phase) * 0.015;
        }
      }

      if (openingRef.current && openStartRef.current !== null) {
        const t = Math.min(1, (now - openStartRef.current) / 760);
        // Smooth cubic ease-out for real 3D front cover swing
        const ease = 1 - Math.pow(1 - t, 3);
        coverPivot.rotation.z = ease * 2.48; // swings open to the left in 3D!
        bibleGroup.rotation.y = -0.14 * (1 - ease);
        camera.position.lerp(new THREE.Vector3(0, 3.65, 2.75), 0.09);
        camera.lookAt(0, 0.3, 0);
      } else {
        const idleY = prefersReduced ? -0.14 : -0.14 + Math.sin(elapsed * 0.45) * 0.04;
        bibleGroup.rotation.y = idleY + pointer.x * 0.34;
        bibleGroup.rotation.x = pointer.y * 0.14;

        const targetCamX = 0.38 + pointer.x * 0.72;
        const targetCamY = 4.05 - pointer.y * 0.36;
        const targetCamZ = 4.45;
        camera.position.x += (targetCamX - camera.position.x) * 0.06;
        camera.position.y += (targetCamY - camera.position.y) * 0.06;
        camera.position.z += (targetCamZ - camera.position.z) * 0.06;
        camera.lookAt(0, 0.24, 0.08);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onFallback]);

  return (
    <div
      ref={mountRef}
      className={`fb-webgl-stage${webglReady ? ' is-ready' : ''}`}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label="Buksan ang 3D Family Bible nina Chico at Chica"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.();
        }
      }}
    >
      {/* Screen-reader accessible mirror of the engraved 3D leather cover */}
      <span className="fb-sr-only">
        {BIBLE_META.coverNames} — {BIBLE_META.coverEngraving}
      </span>
      <span className="fb-3d-orbit-hint" aria-hidden="true">
        Igalaw ang cursor upang makita ang 3D leather at gintong ukit · Pindutin upang buksan
      </span>
    </div>
  );
}

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const modelCache = new Map();
let sharedDracoLoader = null;
let sharedGltfLoader = null;

export function resolveModelUrl(path) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return import.meta.env.DEV ? `/public${clean}` : clean;
}

export function resolveDracoPath() {
  return import.meta.env.DEV ? '/public/models/draco/' : '/models/draco/';
}

export function isWebGLSupported() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

function getLoader() {
  if (!sharedGltfLoader) {
    sharedDracoLoader = new DRACOLoader();
    sharedDracoLoader.setDecoderPath(resolveDracoPath());
    sharedGltfLoader = new GLTFLoader();
    sharedGltfLoader.setDRACOLoader(sharedDracoLoader);
  }
  return sharedGltfLoader;
}

/**
 * Loads and Draco-decodes each bracelet GLB at most once per session,
 * returning a freshly cloned Object3D centered at the origin, normalized
 * to a consistent ~1.84-unit diameter, and rotated so the engraved Scripture
 * plate (authored facing -Z by Meshy) faces +Z directly toward the camera.
 */
export async function loadBraceletModel(modelPath) {
  const url = resolveModelUrl(modelPath);
  if (!modelCache.has(url)) {
    const promise = new Promise((resolve, reject) => {
      getLoader().load(
        url,
        gltf => {
          const root = gltf.scene;
          // Orient so the engraved front plate faces +Z
          root.rotation.y = Math.PI;
          root.updateMatrixWorld(true);

          const box = new THREE.Box3().setFromObject(root);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxHoriz = Math.max(size.x, size.z, 0.001);
          const scale = 1.84 / maxHoriz;

          const normalized = new THREE.Group();
          root.position.sub(center);
          normalized.add(root);
          normalized.scale.setScalar(scale);
          normalized.updateMatrixWorld(true);

          normalized.traverse(child => {
            if (!child.isMesh) return;
            child.castShadow = false;
            child.receiveShadow = false;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const mat of mats) {
              if (!mat) continue;
              // Restrained studio sheen so metallic lugs gleam without washing out gold engravings
              if ('envMapIntensity' in mat) mat.envMapIntensity = 0.88;
              if ('roughness' in mat) mat.roughness = Math.min(1, Math.max(mat.roughness ?? 1, 0.36));
              if (mat.map) {
                mat.map.anisotropy = 8;
                mat.map.needsUpdate = true;
              }
              mat.needsUpdate = true;
            }
          });

          resolve(normalized);
        },
        undefined,
        err => {
          modelCache.delete(url);
          reject(err);
        },
      );
    });
    modelCache.set(url, promise);
  }

  const template = await modelCache.get(url);
  return template.clone(true);
}

/**
 * Configures balanced jewelry studio lighting, neutral PMREM reflections,
 * and a soft champagne-gold rim light tuned for engraved Scripture readability.
 */
export function createStudioLighting(renderer, scene, { accentIntensity = 1.15 } = {}) {
  const disposables = [];

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;
  pmrem.dispose();
  envScene.dispose?.();
  disposables.push(envRT);

  const ambient = new THREE.AmbientLight(0xf3ebde, 0.62);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xfbf6ec, 0x1c1914, 0.78);
  scene.add(hemi);

  // Clean front-top key light so engraved gold letters stay crisp without mirror glare
  const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.85);
  keyLight.position.set(1.8, 3.6, 4.4);
  scene.add(keyLight);

  // Soft side fill to define the matte black band contour & brushed lugs
  const fillLight = new THREE.DirectionalLight(0xdad4c8, 0.88);
  fillLight.position.set(-3.8, 1.5, 2.8);
  scene.add(fillLight);

  // Subtle champagne-gold rim light from behind-above
  const goldRim = new THREE.DirectionalLight(0xe4cfa4, accentIntensity);
  goldRim.position.set(0.6, 2.4, -4.0);
  scene.add(goldRim);

  // Soft warm accent from low front-right for Chica's champagne-emerge reveal
  const champagneSpot = new THREE.PointLight(0xe4cfa4, 0, 8, 2);
  champagneSpot.position.set(0, 0.4, 2.6);
  scene.add(champagneSpot);

  return {
    goldRim,
    champagneSpot,
    dispose() {
      for (const item of disposables) item.dispose?.();
    },
  };
}

/**
 * Generates a lightweight radial contact shadow disc sitting beneath a bracelet.
 */
export function createContactShadow({ radius = 1.45, opacity = 0.56 } = {}) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.49);
  grad.addColorStop(0, `rgba(0, 0, 0, ${opacity})`);
  grad.addColorStop(0.55, `rgba(0, 0, 0, ${opacity * 0.36})`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  const geometry = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.32;

  return {
    mesh,
    dispose() {
      texture.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

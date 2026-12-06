import { Box3, Group, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const prefix = import.meta.env?.DEV ? '/public' : '';
export const TAHANAN_MODEL_FILES = {
  capybara: `${prefix}/models/tahanan/capybara.glb`,
  avocadoria: `${prefix}/models/tahanan/avocadoria.glb`,
  flowers: `${prefix}/models/tahanan/flowers.glb`,
};

export function disposeTahananObject(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);
    for (const material of [].concat(object.material || [])) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  root.removeFromParent();
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  const images = new Set();
  for (const texture of textures) { images.add(texture.image); texture.dispose(); }
  for (const image of images) if (typeof image?.close === 'function') image.close();
}

export function createTahananModelLoader() {
  const decoder = new DRACOLoader().setDecoderPath(`${prefix}/models/draco/`).setWorkerLimit(1);
  const loader = new GLTFLoader().setDRACOLoader(decoder);
  const controllers = new Set();
  const leases = new Set();
  let disposed = false;
  let parsing = 0;
  let decoderDisposed = false;
  const abortError = () => new DOMException('HINDI NA KAILANGAN ANG MODELONG ITO.', 'AbortError');
  const finishDecoder = () => {
    if (disposed && parsing === 0 && !decoderDisposed) { decoderDisposed = true; decoder.dispose(); }
  };

  async function load(kind, { onProgress } = {}) {
    if (disposed) throw abortError();
    const url = TAHANAN_MODEL_FILES[kind];
    if (!url) throw new Error('WALANG GANITONG 3D ALAALA.');
    const controller = new AbortController();
    controllers.add(controller);
    const notify = progress => { if (!disposed && !controller.signal.aborted) onProgress?.(progress); };
    try {
      notify(0);
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('HINDI MA-LOAD ANG 3D ALAALA.');
      let buffer;
      if (response.body?.getReader) {
        const reader = response.body.getReader();
        const total = Number(response.headers.get('content-length'));
        const chunks = [];
        let received = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (disposed || controller.signal.aborted) { await reader.cancel(); throw abortError(); }
          chunks.push(value);
          received += value.length;
          if (total > 0) notify(Math.min(99, Math.floor(received / total * 100)));
        }
        const bytes = new Uint8Array(received);
        let offset = 0;
        for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
        buffer = bytes.buffer;
      } else {
        buffer = await response.arrayBuffer();
      }
      if (disposed || controller.signal.aborted) throw abortError();
      let gltf;
      parsing++;
      try { gltf = await loader.parseAsync(buffer, ''); }
      finally { parsing--; finishDecoder(); }
      if (disposed || controller.signal.aborted) { disposeTahananObject(gltf.scene); throw abortError(); }

      const inner = new Group();
      inner.add(gltf.scene);
      const originalBounds = new Box3().setFromObject(inner);
      const height = originalBounds.getSize(new Vector3()).y;
      if (!Number.isFinite(height) || height <= 0) {
        disposeTahananObject(inner);
        throw new Error('HINDI MAIHANDA ANG 3D ALAALA.');
      }
      inner.scale.setScalar(1 / height);
      inner.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(inner);
      const center = bounds.getCenter(new Vector3());
      inner.position.set(-center.x, -bounds.min.y, -center.z);
      const root = new Group();
      root.name = `TAHANAN_${kind.toUpperCase()}`;
      root.add(inner);
      let released = false;
      const lease = {
        root,
        dispose() {
          if (released) return;
          released = true;
          leases.delete(lease);
          disposeTahananObject(root);
        },
      };
      leases.add(lease);
      notify(100);
      return lease;
    } finally {
      controllers.delete(controller);
      finishDecoder();
    }
  }

  return {
    load,
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const controller of controllers) controller.abort();
      for (const lease of [...leases]) lease.dispose();
      finishDecoder();
    },
  };
}

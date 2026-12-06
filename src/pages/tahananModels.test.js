import { Box3, BoxGeometry, Group, Mesh, MeshStandardMaterial, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { createTahananModelLoader } from './tahananModels.js';

function asset() {
  const geometry = new BoxGeometry(2, 4, 1);
  const bitmap = { close: vi.fn() };
  const texture = new Texture(bitmap);
  const material = new MeshStandardMaterial({ map: texture });
  const mesh = new Mesh(geometry, material);
  mesh.position.set(2, 4, 3);
  const scene = new Group();
  scene.add(mesh);
  return { scene, geometry, material, texture, bitmap };
}

function mockFetch() {
  const signals = [];
  vi.stubGlobal('fetch', vi.fn(async (_url, options) => {
    signals.push(options.signal);
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
  }));
  return signals;
}

describe('Tahanan model asset lifecycle', () => {
  it('normalizes a model to unit height, centers it, and disposes shared resources once', async () => {
    mockFetch();
    const model = asset();
    const geometryDispose = vi.spyOn(model.geometry, 'dispose');
    const textureDispose = vi.spyOn(model.texture, 'dispose');
    vi.spyOn(GLTFLoader.prototype, 'parseAsync').mockResolvedValue(model);
    const loader = createTahananModelLoader();
    const progress = vi.fn();
    const lease = await loader.load('capybara', { onProgress: progress });
    const bounds = new Box3().setFromObject(lease.root);
    expect(bounds.getSize(new Vector3()).y).toBeCloseTo(1);
    expect(bounds.min.y).toBeCloseTo(0);
    expect(bounds.getCenter(new Vector3()).x).toBeCloseTo(0);
    expect(bounds.getCenter(new Vector3()).z).toBeCloseTo(0);
    expect(progress).toHaveBeenLastCalledWith(100);
    lease.dispose();
    lease.dispose();
    loader.dispose();
    expect(geometryDispose).toHaveBeenCalledTimes(1);
    expect(textureDispose).toHaveBeenCalledTimes(1);
    expect(model.bitmap.close).toHaveBeenCalledTimes(1);
  });

  it('aborts fetches and disposes late decoded models after leaving the scene', async () => {
    const signals = mockFetch();
    const model = asset();
    const dispose = vi.spyOn(model.geometry, 'dispose');
    let finish;
    const parsing = new Promise(resolve => { finish = resolve; });
    const parse = vi.spyOn(GLTFLoader.prototype, 'parseAsync').mockReturnValue(parsing);
    const loader = createTahananModelLoader();
    const progress = vi.fn();
    const pending = loader.load('flowers', { onProgress: progress });
    const rejected = expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(parse).toHaveBeenCalled();
    loader.dispose();
    expect(signals[0].aborted).toBe(true);
    finish(model);
    await rejected;
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(progress).not.toHaveBeenCalledWith(100);
    await expect(loader.load('flowers')).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('allows retry after a failed load without keeping a failed asset', async () => {
    mockFetch();
    const parse = vi.spyOn(GLTFLoader.prototype, 'parseAsync')
      .mockRejectedValueOnce(new Error('Decode failed'))
      .mockResolvedValueOnce(asset());
    const loader = createTahananModelLoader();
    await expect(loader.load('avocadoria')).rejects.toThrow('Decode failed');
    const lease = await loader.load('avocadoria');
    expect(parse).toHaveBeenCalledTimes(2);
    expect(lease.root.name).toBe('TAHANAN_AVOCADORIA');
    loader.dispose();
  });
});

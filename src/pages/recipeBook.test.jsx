// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ snapshot: null, fail: null, setDoc: vi.fn(), uploadBytes: vi.fn(), unsubscribe: vi.fn() }));
vi.mock('../firebase.js', () => ({ db: {}, storage: {} }));
vi.mock('firebase/firestore', () => ({
  collection: (_, name) => name,
  doc: (_, collection, id) => ({ collection, id }),
  setDoc: mocks.setDoc,
  onSnapshot: (_, options, next, error) => { mocks.snapshot = next; mocks.fail = error; return mocks.unsubscribe; },
}));
vi.mock('firebase/storage', () => ({ ref: vi.fn(), uploadBytes: mocks.uploadBytes, getDownloadURL: vi.fn() }));
import { mergeRecipes, SEED_RECIPES, FINAL_DEDICATION } from './recipeBookData.js';
import { useRecipeBook, recipePatch, RECIPE_COLLECTION } from './useRecipeBook.js';

beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); mocks.setDoc.mockResolvedValue(undefined); Object.defineProperty(navigator, 'onLine', { configurable: true, value: true }); });
describe('Family recipe book', () => {
  it('keeps real recipes blank and preserves all six chapters and seven future pages', () => {
    expect(SEED_RECIPES).toHaveLength(13);
    expect(SEED_RECIPES.slice(0, 6).map(r => r.id)).toEqual(['musubi', 'baked-sushi', 'maja-blanca', 'banana-latte', 'oatmeal', 'mahi-mahi']);
    for (const recipe of SEED_RECIPES) { expect(recipe.ingredients).toBe(''); expect(recipe.instructions).toBe(''); }
    expect(SEED_RECIPES[5].firstPrepared).toBe('');
    expect(SEED_RECIPES[0].videoUrl).toContain('firebasestorage.googleapis.com');
    expect(SEED_RECIPES[0].videoUrl).not.toBe(SEED_RECIPES[1].videoUrl);
    expect(FINAL_DEDICATION.join(' ')).toContain('THANK YOU FOR TODAY, ASAWA KO.');
  });
  it('merges cloud edits without discarding untouched chapters or authentic media', () => {
    const recipes = mergeRecipes([{ id: 'musubi', ingredients: 'Actual family recipe', photos: [] }, { id: 'recipe-new', title: 'A shared dish', order: 50 }]);
    expect(recipes).toHaveLength(14);
    expect(recipes[0].ingredients).toBe('Actual family recipe');
    expect(recipes[0].photos).toEqual([]);
    expect(recipes.find(r => r.id === 'baked-sushi').videoUrl).toBeTruthy();
    expect(recipes.at(-1).num).toBe('14');
  });
  it('saves only editable fields, validates attachments, and does not accept video injection', () => {
    expect(recipePatch({ title: '  Carbonara  ', videoUrl: 'javascript:bad', order: -1 })).toEqual({ title: 'Carbonara' });
    expect(() => recipePatch({ title: ' ' })).toThrow();
    expect(() => recipePatch({ photos: [{ url: 'javascript:bad' }] })).toThrow();
  });
  it('receives shared edits, preserves cached pages while offline, and unsubscribes', async () => {
    const { result, unmount } = renderHook(useRecipeBook);
    act(() => mocks.snapshot({ docs: [{ id: 'musubi', data: () => ({ memory: 'Shared memory' }) }], metadata: { fromCache: false } }));
    expect(result.current.recipes[0].memory).toBe('Shared memory');
    expect(result.current.status).toBe('live');
    act(() => mocks.snapshot({ docs: [], metadata: { fromCache: true } }));
    expect(result.current.recipes[0].memory).toBe('Shared memory');
    expect(result.current.status).toBe('offline');
    await act(async () => result.current.saveRecipe('musubi', { dedication: 'For us' }));
    expect(mocks.setDoc).toHaveBeenCalledWith({ collection: RECIPE_COLLECTION, id: 'musubi' }, expect.objectContaining({ dedication: 'For us' }), { merge: true });
    unmount(); expect(mocks.unsubscribe).toHaveBeenCalled();
  });
  it('surfaces failed writes and rejects invalid photos before upload', async () => {
    mocks.setDoc.mockRejectedValueOnce(new Error('permission denied'));
    const { result } = renderHook(useRecipeBook);
    await expect(result.current.saveRecipe('musubi', { memory: 'Keep this draft' })).rejects.toThrow('permission denied');
    await expect(result.current.uploadPhoto('musubi', new File(['x'], 'bad.svg', { type: 'image/svg+xml' }))).rejects.toThrow();
    expect(mocks.uploadBytes).not.toHaveBeenCalled();
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    await expect(result.current.saveRecipe('musubi', { memory: 'draft' })).rejects.toThrow('koneksyon');
  });
  it('adds a unique recipe that remains available before the next snapshot', async () => {
    const { result } = renderHook(useRecipeBook);
    let id;
    await act(async () => { id = await result.current.addRecipe({ title: 'Our new favorite', byline: 'Chico & Chica' }); });
    await waitFor(() => expect(result.current.recipes.find(r => r.id === id)?.title).toBe('Our new favorite'));
  });
});

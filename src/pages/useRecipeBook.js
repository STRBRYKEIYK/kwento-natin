import { useCallback, useEffect, useState } from 'react';
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../firebase.js';
import { mergeRecipes } from './recipeBookData.js';

export const RECIPE_COLLECTION = 'familyRecipeBook';
const CACHE_KEY = 'chica.recipe-book.v1';
function cachedRecipes() {
  try { return mergeRecipes(JSON.parse(localStorage.getItem(CACHE_KEY) || '[]')); }
  catch { return mergeRecipes(); }
}
function cache(recipes) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(recipes)); } catch { /* Cloud is the source of truth. */ }
}
export function recipePatch(patch) {
  const clean = {};
  for (const key of ['title', 'byline', 'memory', 'firstPrepared', 'ingredients', 'instructions', 'dedication']) {
    if (typeof patch[key] === 'string') clean[key] = patch[key].trim().slice(0, 20000);
  }
  if ('title' in clean && !clean.title) throw new Error('Lagyan muna ng pangalan ang recipe.');
  if (clean.firstPrepared && !/^\d{4}-\d{2}-\d{2}$/.test(clean.firstPrepared)) throw new Error('Pumili ng wastong petsa.');
  if (patch.photos !== undefined) {
    if (!Array.isArray(patch.photos) || patch.photos.length > 20) throw new Error('Hanggang 20 litrato bawat recipe.');
    clean.photos = patch.photos.map(p => {
      if (!p || typeof p.url !== 'string' || !/^https:\/\//.test(p.url)) throw new Error('Hindi wastong litrato.');
      return { url: p.url, caption: String(p.caption || '').trim().slice(0, 500) };
    });
  }
  return clean;
}
function deadline(promise, milliseconds = 15000) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Hindi pa makumpirma ang pag-save. Nandito pa ang edits mo; kumonekta at subukang muli.')), milliseconds);
  })]).finally(() => clearTimeout(timer));
}
function validId(id) {
  if (!/^[a-zA-Z0-9-]{1,100}$/.test(id)) throw new Error('Hindi wastong recipe.');
  return id;
}
export function useRecipeBook() {
  const [recipes, setRecipes] = useState(cachedRecipes);
  const [status, setStatus] = useState('connecting');
  useEffect(() => {
    const offline = () => setStatus('offline');
    window.addEventListener('offline', offline);
    const unsubscribe = onSnapshot(collection(db, RECIPE_COLLECTION), { includeMetadataChanges: true }, snapshot => {
      const next = mergeRecipes(snapshot.docs.map(d => ({ ...d.data(), id: d.id })));
      if (!snapshot.metadata.fromCache || snapshot.docs.length) { setRecipes(next); cache(next); }
      setStatus(snapshot.metadata.fromCache ? 'offline' : 'live');
    }, () => setStatus('offline'));
    return () => { unsubscribe(); window.removeEventListener('offline', offline); };
  }, []);
  const saveRecipe = useCallback(async (id, patch) => {
    if (!navigator.onLine) throw new Error('Walang koneksyon. Nandito pa ang edits mo; subukang muli kapag online na.');
    const payload = { ...recipePatch(patch), updatedAt: Date.now() };
    await deadline(setDoc(doc(db, RECIPE_COLLECTION, validId(id)), payload, { merge: true }));
    return id;
  }, []);
  const addRecipe = useCallback(async ({ title, byline = '' }) => {
    if (!navigator.onLine) throw new Error('Kumonekta muna para makapagdagdag ng recipe.');
    const id = `recipe-${crypto.randomUUID()}`;
    const payload = { ...recipePatch({ title, byline }), order: Date.now(), updatedAt: Date.now() };
    await deadline(setDoc(doc(db, RECIPE_COLLECTION, id), payload));
    // Subscription normally arrives first, but this also supports slow snapshot delivery.
    setRecipes(current => { const next = mergeRecipes([...current, { ...payload, id }]); cache(next); return next; });
    return id;
  }, []);
  const uploadPhoto = useCallback(async (id, file) => {
    validId(id);
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Pumili ng JPG, PNG o WebP na litrato.');
    if (file.size > 10 * 1024 * 1024) throw new Error('Hanggang 10 MB ang bawat litrato.');
    if (!navigator.onLine) throw new Error('Kumonekta muna para makapag-upload ng litrato.');
    const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type];
    const target = ref(storage, `family-recipe-book/${id}/${crypto.randomUUID()}.${extension}`);
    await deadline(uploadBytes(target, file, { contentType: file.type }), 60000);
    return getDownloadURL(target);
  }, []);
  return { recipes, status, saveRecipe, addRecipe, uploadPhoto };
}

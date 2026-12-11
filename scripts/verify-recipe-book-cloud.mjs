import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { doc, setDoc, getDoc, deleteDoc, terminate } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../src/firebase.js';

const id = `verification-${randomUUID()}`;
const entry = doc(db, 'familyRecipeBook', id);
const photo = ref(storage, `family-recipe-book/${id}/pixel.png`);
let documentCreated = false;
let photoCreated = false;
try {
  await setDoc(entry, { title: 'Temporary integration verification', order: Date.now(), ingredients: '', updatedAt: Date.now() });
  documentCreated = true;
  await setDoc(entry, { dedication: 'Round-trip verified' }, { merge: true });
  const saved = await getDoc(entry);
  assert.equal(saved.data().dedication, 'Round-trip verified');
  assert.equal(saved.data().title, 'Temporary integration verification');
  const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64');
  await uploadBytes(photo, bytes, { contentType: 'image/png' });
  photoCreated = true;
  const url = await getDownloadURL(photo);
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
  console.log('PASS unauthenticated browser SDK: shared recipe create/read/merge and photo upload/download');
} finally {
  if (documentCreated) await deleteDoc(entry);
  if (photoCreated) await deleteObject(photo);
  await terminate(db);
  console.log('Removed temporary verification document and photo.');
}

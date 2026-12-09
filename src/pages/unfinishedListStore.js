import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../firebase.js';
import { CHAPTER_MAP, ORIGIN_MAP, SEED_ENTRIES, STAGE_MAP } from './unfinishedListData.js';

export const COLLECTION_NAME = 'unfinishedListEntries';
export const CACHE_STORAGE_KEY = 'chica.unfinished-list.cache.v2';
export const AUTHOR_STORAGE_KEY = 'chica.unfinished-list.author.v1';

const SEED_BY_ID = Object.fromEntries(SEED_ENTRIES.map((item) => [item.id, item]));

export function normalizeEntry(raw, fallbackId = '') {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id || fallbackId || '').trim();
  const title = String(raw.title || '').trim();
  if (!id || !title) return null;

  const seed = SEED_BY_ID[id] || null;
  const chapterId = CHAPTER_MAP[raw.chapterId] ? raw.chapterId : seed?.chapterId || 'adventures';
  const stage = STAGE_MAP[raw.stage] ? raw.stage : 'pangarap';
  const origin = ORIGIN_MAP[raw.origin] ? raw.origin : seed?.origin || 'new';
  const addedBy = raw.addedBy === 'chica' ? 'chica' : 'chico';
  const updatedBy = raw.updatedBy === 'chica' || raw.updatedBy === 'chico' ? raw.updatedBy : addedBy;
  const order = Number.isFinite(Number(raw.order)) ? Number(raw.order) : Date.now();

  const relatedRegalo =
    raw.relatedRegalo && typeof raw.relatedRegalo === 'object' && raw.relatedRegalo.href
      ? {
          href: String(raw.relatedRegalo.href),
          label: String(raw.relatedRegalo.label || 'Regalo'),
        }
      : seed?.relatedRegalo || null;

  return {
    id,
    chapterId,
    title,
    description: typeof raw.description === 'string' ? raw.description.trim() : seed?.description || '',
    stage,
    origin,
    addedBy,
    updatedBy,
    order,
    speaker: typeof raw.speaker === 'string' && raw.speaker.trim() ? raw.speaker.trim() : seed?.speaker || '',
    sourceDate: typeof raw.sourceDate === 'string' && raw.sourceDate.trim() ? raw.sourceDate.trim() : seed?.sourceDate || '',
    sourceRef: typeof raw.sourceRef === 'string' && raw.sourceRef.trim() ? raw.sourceRef.trim() : seed?.sourceRef || '',
    sourceQuote: typeof raw.sourceQuote === 'string' && raw.sourceQuote.trim() ? raw.sourceQuote.trim() : seed?.sourceQuote || '',
    relatedRegalo,
    memoryDate: typeof raw.memoryDate === 'string' ? raw.memoryDate.trim() : '',
    memoryNote: typeof raw.memoryNote === 'string' ? raw.memoryNote.trim() : '',
    photoUrl: typeof raw.photoUrl === 'string' ? raw.photoUrl.trim() : '',
    createdAt: Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : order,
    updatedAt: Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : order,
  };
}

export function sortEntries(entries) {
  return [...entries].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return String(a.id).localeCompare(String(b.id));
  });
}

export function defaultEntries() {
  return SEED_ENTRIES.map((item) =>
    normalizeEntry({
      ...item,
      memoryDate: '',
      memoryNote: '',
      photoUrl: '',
      createdAt: item.order,
      updatedAt: item.order,
    })
  );
}

export function readCachedEntries() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaultEntries();
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return defaultEntries();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultEntries();
    const clean = parsed.map((item) => normalizeEntry(item)).filter(Boolean);
    return clean.length > 0 ? sortEntries(clean) : defaultEntries();
  } catch {
    return defaultEntries();
  }
}

export function writeCachedEntries(entries) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function readSavedAuthor() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'chica';
    const saved = window.localStorage.getItem(AUTHOR_STORAGE_KEY);
    return saved === 'chico' ? 'chico' : 'chica';
  } catch {
    return 'chica';
  }
}

export function writeSavedAuthor(authorId) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(AUTHOR_STORAGE_KEY, authorId === 'chico' ? 'chico' : 'chica');
  } catch {
    // Ignore storage errors
  }
}

export async function seedInitialEntries() {
  const now = Date.now();
  await Promise.all(
    SEED_ENTRIES.map((item) =>
      setDoc(
        doc(db, COLLECTION_NAME, item.id),
        {
          chapterId: item.chapterId,
          title: item.title,
          description: item.description || '',
          stage: item.stage,
          origin: item.origin,
          addedBy: item.addedBy,
          updatedBy: item.addedBy,
          speaker: item.speaker || '',
          sourceDate: item.sourceDate || '',
          sourceRef: item.sourceRef || '',
          sourceQuote: item.sourceQuote || '',
          relatedRegalo: item.relatedRegalo || null,
          order: item.order,
          memoryDate: '',
          memoryNote: '',
          photoUrl: '',
          createdAt: now - (SEED_ENTRIES.length - item.order) * 1000,
          updatedAt: now - (SEED_ENTRIES.length - item.order) * 1000,
        },
        { merge: true }
      )
    )
  );
}

export function subscribeUnfinishedList({ onEntries, onStatus }) {
  let seededOnce = false;
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy('order', 'asc'));
    return onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededOnce) {
            seededOnce = true;
            onStatus?.('syncing');
            seedInitialEntries().catch(() => {
              onStatus?.('offline');
            });
          }
          return;
        }
        const items = [];
        snapshot.forEach((snapDoc) => {
          const normalized = normalizeEntry(snapDoc.data(), snapDoc.id);
          if (normalized) items.push(normalized);
        });
        const sorted = sortEntries(items);
        writeCachedEntries(sorted);
        onEntries?.(sorted);
        onStatus?.('live');
      },
      () => {
        onStatus?.('offline');
      }
    );
  } catch {
    onStatus?.('offline');
    return () => {};
  }
}

export async function createUnfinishedEntry({ chapterId, title, description = '', addedBy, order }) {
  const now = Date.now();
  const id = `entry-${now}-${Math.random().toString(36).slice(2, 7)}`;
  const speakerLabel = addedBy === 'chica' ? 'Chica' : 'Chico';
  const entry = normalizeEntry({
    id,
    chapterId,
    title,
    description,
    stage: 'pangarap',
    origin: 'new',
    addedBy,
    updatedBy: addedBy,
    speaker: speakerLabel,
    sourceDate: '',
    sourceRef: 'Added directly in The Unfinished List',
    sourceQuote: '',
    relatedRegalo: null,
    order: Number.isFinite(order) ? order : now,
    memoryDate: '',
    memoryNote: '',
    photoUrl: '',
    createdAt: now,
    updatedAt: now,
  });

  if (!entry) throw new Error('Invalid entry');

  const payload = {
    chapterId: entry.chapterId,
    title: entry.title,
    description: entry.description,
    stage: entry.stage,
    origin: entry.origin,
    addedBy: entry.addedBy,
    updatedBy: entry.updatedBy,
    speaker: entry.speaker,
    sourceDate: entry.sourceDate,
    sourceRef: entry.sourceRef,
    sourceQuote: entry.sourceQuote,
    relatedRegalo: entry.relatedRegalo,
    order: entry.order,
    memoryDate: entry.memoryDate,
    memoryNote: entry.memoryNote,
    photoUrl: entry.photoUrl,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };

  await setDoc(doc(db, COLLECTION_NAME, entry.id), payload);
  return entry;
}

export async function updateUnfinishedEntry(entryId, patch) {
  const safePatch = {
    updatedAt: Date.now(),
  };
  if (typeof patch.title === 'string' && patch.title.trim()) {
    safePatch.title = patch.title.trim();
  }
  if (typeof patch.description === 'string') {
    safePatch.description = patch.description.trim();
  }
  if (patch.chapterId && CHAPTER_MAP[patch.chapterId]) {
    safePatch.chapterId = patch.chapterId;
  }
  if (patch.stage && STAGE_MAP[patch.stage]) {
    safePatch.stage = patch.stage;
  }
  if (patch.updatedBy === 'chica' || patch.updatedBy === 'chico') {
    safePatch.updatedBy = patch.updatedBy;
  }
  if (typeof patch.memoryDate === 'string') {
    safePatch.memoryDate = patch.memoryDate.trim();
  }
  if (typeof patch.memoryNote === 'string') {
    safePatch.memoryNote = patch.memoryNote.trim();
  }
  if (typeof patch.photoUrl === 'string') {
    safePatch.photoUrl = patch.photoUrl.trim();
  }

  await updateDoc(doc(db, COLLECTION_NAME, entryId), safePatch);
  return safePatch;
}

export async function removeUnfinishedEntry(entryId) {
  await deleteDoc(doc(db, COLLECTION_NAME, entryId));
}

function resizePhotoToBlob(file) {
  return new Promise((resolve, reject) => {
    if (!file || typeof document === 'undefined') {
      reject(new Error('Walang napiling litrato.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#faf4e8';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (blob) resolve(blob);
            else reject(new Error('Hindi maihanda ang litrato.'));
          },
          'image/jpeg',
          0.84
        );
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Hindi mabasa ang litrato.'));
    };
    img.src = url;
  });
}

export async function uploadMemoryPhoto(entryId, file) {
  const blob = await resizePhotoToBlob(file);
  const path = `unfinished-list/${entryId}-${Date.now()}.jpg`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, {
    contentType: 'image/jpeg',
    cacheControl: 'public, max-age=31536000',
  });
  return getDownloadURL(storageRef);
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { libraryHref } from './libraryData.js';
import { useRecipeBook } from './useRecipeBook.js';
import { BOOK_META, FINAL_DEDICATION } from './recipeBookData.js';
import './LutongPagmamahalPage.css';

const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB

const spreadVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 30 : -30,
    rotateY: direction >= 0 ? 7 : -7,
    transformPerspective: 1800,
  }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    transformPerspective: 1800,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -24 : 24,
    rotateY: direction >= 0 ? -7 : 7,
    transformPerspective: 1800,
    transition: {
      duration: 0.24,
      ease: [0.4, 0, 0.2, 1],
    },
  }),
};

/**
 * Subtle Web Audio synthesizer for warm cotton-paper page turns & cover open.
 * Safe when AudioContext is unavailable (SSR / jsdom / restricted browsers).
 */
function useBookAudioFx() {
  const [fxMuted, setFxMuted] = useState(false);
  const ctxRef = useRef(null);

  const ensureCtx = useCallback(() => {
    if (fxMuted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, [fxMuted]);

  useEffect(() => {
    return () => {
      if (ctxRef.current && typeof ctxRef.current.close === 'function') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playPageTurn = useCallback(() => {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const sampleRate = ctx.sampleRate || 44100;
      const length = Math.max(1, Math.floor(sampleRate * 0.22));
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.14 * white) / 1.14;
        data[i] = last * 2.1;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1050, now);
      filter.frequency.exponentialRampToValueAtTime(2100, now + 0.09);
      filter.frequency.exponentialRampToValueAtTime(640, now + 0.21);
      filter.Q.value = 1.3;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 0.22);
    } catch {
      // Ignore Web Audio errors gracefully
    }
  }, [ensureCtx]);

  const playCoverOpen = useCallback(() => {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.16);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // Ignore Web Audio errors gracefully
    }
  }, [ensureCtx]);

  return {
    fxMuted,
    toggleFxMuted: useCallback(() => setFxMuted((prev) => !prev), []),
    playPageTurn,
    playCoverOpen,
  };
}

function OliveWreathEmblem({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="1.2" opacity="0.62" />
      <circle cx="60" cy="60" r="40" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 4" opacity="0.48" />
      <path d="M32 82 C22 62, 26 36, 48 26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.86" />
      <path d="M88 82 C98 62, 94 36, 72 26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.86" />
      <ellipse cx="32" cy="62" rx="6.5" ry="3.2" transform="rotate(-35 32 62)" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="38" cy="42" rx="6.5" ry="3.2" transform="rotate(-18 38 42)" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="88" cy="62" rx="6.5" ry="3.2" transform="rotate(35 88 62)" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="82" cy="42" rx="6.5" ry="3.2" transform="rotate(18 82 42)" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1" />
      <path
        d="M60 47 C55 40, 45 43, 45 52 C45 61, 60 72, 60 72 C60 72, 75 61, 75 52 C75 43, 65 40, 60 47 Z"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function PhotoFrameIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden="true" fill="none">
      <rect x="4" y="4" width="56" height="40" rx="4" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 3" />
      <circle cx="22" cy="18" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 38 L24 25 L35 34 L43 27 L54 38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function parseLines(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function formatChapterNum(recipe, index) {
  if (recipe?.num) return String(recipe.num).padStart(2, '0');
  return String(index + 1).padStart(2, '0');
}

function getStatusCopy(status) {
  if (status === 'live') return 'Live';
  if (status === 'offline') return 'Offline';
  return 'Connecting';
}

function normalizeFinalParagraphs(finalDedication) {
  if (Array.isArray(finalDedication)) {
    return finalDedication.filter((p) => typeof p === 'string' && p.trim().length > 0);
  }
  if (finalDedication && Array.isArray(finalDedication.paragraphs)) {
    return finalDedication.paragraphs.filter((p) => typeof p === 'string' && p.trim().length > 0);
  }
  return [];
}

function getParagraphClass(paragraph, index, total) {
  const upper = paragraph.trim().toUpperCase();
  if (index === 0 && upper.startsWith('ASAWA KO')) return 'is-salutation';
  if (upper === 'YOUR CHICO') return 'is-signature is-signature-name';
  if (upper.includes('WITH LOVE') || upper.includes('YOUR CHICO')) return 'is-signature';
  if (index === total - 1 && (upper.includes('2026') || upper.includes('11:11'))) return 'is-date';
  return '';
}

function createDraftFromRecipe(recipe) {
  return {
    title: recipe?.title ?? '',
    byline: recipe?.byline ?? '',
    firstPrepared: recipe?.firstPrepared ?? '',
    memory: recipe?.memory ?? '',
    ingredients: recipe?.ingredients ?? '',
    instructions: recipe?.instructions ?? '',
    dedication: recipe?.dedication ?? '',
  };
}

export default function LutongPagmamahalPage() {
  const {
    recipes: rawRecipes,
    status = 'connecting',
    saveRecipe,
    addRecipe,
    uploadPhoto,
  } = useRecipeBook();

  const recipes = useMemo(
    () => (Array.isArray(rawRecipes) ? rawRecipes : []),
    [rawRecipes]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0); // 0 = TOC, 1..N = recipes, N+1 = Final Page
  const [direction, setDirection] = useState(1);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  // Recipe editor state
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [savingRecipe, setSavingRecipe] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null); // { type: 'success'|'error', message: string }
  const [focusTargetField, setFocusTargetField] = useState('title');

  // Photo upload, caption editing & removal state
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState(null); // { type: 'success'|'error', message: string }
  const [editingCaptionIdx, setEditingCaptionIdx] = useState(null);
  const [captionDraft, setCaptionDraft] = useState('');
  const [savingCaption, setSavingCaption] = useState(false);
  const [confirmRemoveIdx, setConfirmRemoveIdx] = useState(null);
  const [removingPhotoIdx, setRemovingPhotoIdx] = useState(null);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  // Add new recipe state (on TOC spread)
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newByline, setNewByline] = useState('');
  const [addingRecipe, setAddingRecipe] = useState(false);
  const [addError, setAddError] = useState('');
  const [pendingRecipeId, setPendingRecipeId] = useState(null);

  // Background music (Bawat Daan — user initiated only)
  const audioRef = useRef(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicError, setMusicError] = useState('');

  // Refs for focus management & swipe
  const bookTopRef = useRef(null);
  const titleInputRef = useRef(null);
  const ingredientsInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const addTitleInputRef = useRef(null);
  const touchStartRef = useRef(null);

  const audioFx = useBookAudioFx();

  const totalSpreads = recipes.length + 2;
  const finalSpreadIndex = recipes.length + 1;

  // Derived chapter groups for TOC: first 6 are the opening chapters (01-06),
  // the rest are Our Future Recipe Collection + newly added recipes.
  const { openingChapters, futureChapters } = useMemo(() => {
    const opening = [];
    const future = [];
    recipes.forEach((recipe, idx) => {
      const entry = { recipe, spreadIndex: idx + 1, listIndex: idx };
      if (idx < 6) {
        opening.push(entry);
      } else {
        future.push(entry);
      }
    });
    return { openingChapters: opening, futureChapters: future };
  }, [recipes]);

  const activeRecipe = useMemo(() => {
    if (spreadIndex >= 1 && spreadIndex <= recipes.length) {
      return recipes[spreadIndex - 1];
    }
    return null;
  }, [recipes, spreadIndex]);

  const finalParagraphs = useMemo(
    () => normalizeFinalParagraphs(FINAL_DEDICATION),
    []
  );

  // Document title sync
  useEffect(() => {
    const prevTitle = document.title;
    document.title =
      BOOK_META?.documentTitle ||
      'Lutong May Pagmamahal — The Felipe Family Recipe Book';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  // Clamp spread index if recipes shrink
  useEffect(() => {
    if (spreadIndex > finalSpreadIndex) {
      setSpreadIndex(finalSpreadIndex);
    }
  }, [spreadIndex, finalSpreadIndex]);

  // Navigate to newly added recipe once it appears in recipes array
  useEffect(() => {
    if (!pendingRecipeId) return;
    const foundIdx = recipes.findIndex((r) => r.id === pendingRecipeId);
    if (foundIdx !== -1) {
      setDirection(1);
      setSpreadIndex(foundIdx + 1);
      setPendingRecipeId(null);
      setIsEditing(true);
      setDraft(createDraftFromRecipe(recipes[foundIdx]));
      setFocusTargetField('ingredients');
      setSaveFeedback(null);
      setPhotoFeedback(null);
      setLiveAnnouncement(`Added new recipe: ${recipes[foundIdx].title || 'Untitled'}`);
    }
  }, [pendingRecipeId, recipes]);

  // Focus editor field when entering edit mode
  useEffect(() => {
    if (!isEditing) return;
    const timer = window.setTimeout(() => {
      if (focusTargetField === 'ingredients' && ingredientsInputRef.current) {
        ingredientsInputRef.current.focus();
      } else if (titleInputRef.current) {
        titleInputRef.current.focus();
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isEditing, focusTargetField]);

  // Focus add-recipe title input when opened
  useEffect(() => {
    if (!showAddForm) return;
    const timer = window.setTimeout(() => {
      addTitleInputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [showAddForm]);

  // Pause music cleanly on unmount
  useEffect(() => {
    const el = audioRef.current;
    return () => {
      if (el) {
        el.pause();
      }
    };
  }, []);

  const resetPageLocalState = useCallback(() => {
    setIsEditing(false);
    setDraft(null);
    setSaveFeedback(null);
    setPhotoFeedback(null);
    setEditingCaptionIdx(null);
    setCaptionDraft('');
    setConfirmRemoveIdx(null);
  }, []);

  const goToSpread = useCallback(
    (nextIndex, customDirection) => {
      const clamped = Math.max(0, Math.min(finalSpreadIndex, nextIndex));
      if (clamped === spreadIndex && isOpen) return;
      const dir =
        typeof customDirection === 'number'
          ? customDirection
          : clamped >= spreadIndex
            ? 1
            : -1;
      resetPageLocalState();
      setDirection(dir);
      setSpreadIndex(clamped);
      setIsOpen(true);
      audioFx.playPageTurn();

      if (clamped === 0) {
        setLiveAnnouncement('Table of Contents');
      } else if (clamped === finalSpreadIndex) {
        setLiveAnnouncement('Final Page: The Secret Ingredient');
      } else {
        const target = recipes[clamped - 1];
        setLiveAnnouncement(
          target ? `Page: ${target.title || 'Recipe'}` : `Page ${clamped}`
        );
      }

      if (bookTopRef.current && typeof bookTopRef.current.scrollIntoView === 'function') {
        bookTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    },
    [audioFx, finalSpreadIndex, isOpen, recipes, resetPageLocalState, spreadIndex]
  );

  const handleOpenBook = useCallback(() => {
    audioFx.playCoverOpen();
    resetPageLocalState();
    setDirection(1);
    setSpreadIndex(0);
    setIsOpen(true);
    setLiveAnnouncement('Opened The Felipe Family Recipe Book to Table of Contents');
  }, [audioFx, resetPageLocalState]);

  const handleCloseBook = useCallback(() => {
    audioFx.playCoverOpen();
    resetPageLocalState();
    setLightboxPhoto(null);
    setShowAddForm(false);
    setIsOpen(false);
    setLiveAnnouncement('Closed The Felipe Family Recipe Book');
  }, [audioFx, resetPageLocalState]);

  // Music toggle (user initiated)
  const handleToggleMusic = useCallback(async () => {
    const el = audioRef.current;
    if (!el || !BOOK_META?.musicUrl) return;
    setMusicError('');
    if (musicPlaying) {
      el.pause();
      setMusicPlaying(false);
      return;
    }
    try {
      await el.play();
      setMusicPlaying(true);
    } catch {
      setMusicPlaying(false);
      setMusicError('Hindi ma-play ang kanta sa ngayon.');
    }
  }, [musicPlaying]);

  const handlePauseMusic = useCallback(() => {
    const el = audioRef.current;
    if (el && !el.paused) {
      el.pause();
    }
    setMusicPlaying(false);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (lightboxPhoto) {
          setLightboxPhoto(null);
          return;
        }
        if (showAddForm && !addingRecipe) {
          setShowAddForm(false);
          return;
        }
      }

      if (!isOpen || lightboxPhoto || isEditing) return;

      const tag = event.target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        event.target?.isContentEditable
      ) {
        return;
      }

      if (event.key === 'ArrowRight') {
        if (spreadIndex < finalSpreadIndex) {
          event.preventDefault();
          goToSpread(spreadIndex + 1, 1);
        }
      } else if (event.key === 'ArrowLeft') {
        if (spreadIndex > 0) {
          event.preventDefault();
          goToSpread(spreadIndex - 1, -1);
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        goToSpread(0, -1);
      } else if (event.key === 'End') {
        event.preventDefault();
        goToSpread(finalSpreadIndex, 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    addingRecipe,
    finalSpreadIndex,
    goToSpread,
    isEditing,
    isOpen,
    lightboxPhoto,
    showAddForm,
    spreadIndex,
  ]);

  // Swipe handlers for mobile page turning
  const handleTouchStart = useCallback(
    (e) => {
      if (isEditing || lightboxPhoto || e.touches.length !== 1) return;
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    },
    [isEditing, lightboxPhoto]
  );

  const handleTouchEnd = useCallback(
    (e) => {
      if (!touchStartRef.current || isEditing || lightboxPhoto) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      touchStartRef.current = null;

      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0 && spreadIndex < finalSpreadIndex) {
          goToSpread(spreadIndex + 1, 1);
        } else if (dx > 0 && spreadIndex > 0) {
          goToSpread(spreadIndex - 1, -1);
        }
      }
    },
    [finalSpreadIndex, goToSpread, isEditing, lightboxPhoto, spreadIndex]
  );

  // Start editing active recipe
  const handleStartEdit = useCallback(
    (field = 'title') => {
      if (!activeRecipe) return;
      setDraft(createDraftFromRecipe(activeRecipe));
      setFocusTargetField(field);
      setSaveFeedback(null);
      setIsEditing(true);
    },
    [activeRecipe]
  );

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setDraft(null);
    setSaveFeedback(null);
  }, []);

  const handleDraftChange = useCallback((field, value) => {
    setDraft((prev) => ({ ...(prev || {}), [field]: value }));
    setSaveFeedback((prev) => (prev?.type === 'success' ? null : prev));
  }, []);

  const handleSaveRecipe = useCallback(
    async (event) => {
      if (event) event.preventDefault();
      if (!activeRecipe || !draft || savingRecipe) return;

      const trimmedTitle = (draft.title || '').trim();
      if (!trimmedTitle) {
        setSaveFeedback({
          type: 'error',
          message: 'Pakilagyan ng pamagat ang recipe bago i-save.',
        });
        titleInputRef.current?.focus();
        return;
      }

      setSavingRecipe(true);
      setSaveFeedback(null);

      const patch = {
        title: trimmedTitle,
        byline: (draft.byline || '').trim(),
        firstPrepared: (draft.firstPrepared || '').trim(),
        memory: draft.memory ?? '',
        ingredients: draft.ingredients ?? '',
        instructions: draft.instructions ?? '',
        dedication: draft.dedication ?? '',
      };

      try {
        await saveRecipe(activeRecipe.id, patch);
        setIsEditing(false);
        setDraft(null);
        setSaveFeedback({
          type: 'success',
          message: 'Nai-save na sa recipe book natin.',
        });
        setLiveAnnouncement(`Saved changes to ${trimmedTitle}`);
      } catch (err) {
        // Preserve all edits on error and explain clearly for retry
        setSaveFeedback({
          type: 'error',
          message:
            err?.message
              ? `Hindi nai-save ang mga pagbabago: ${err.message}. Nananatili ang sinulat mo — pindutin ang Subukan Ulit.`
              : 'Hindi nai-save ang mga pagbabago. Nananatili ang sinulat mo — pakisubukan ulit.',
        });
        setLiveAnnouncement('Error saving recipe changes. Your edits were preserved.');
      } finally {
        setSavingRecipe(false);
      }
    },
    [activeRecipe, draft, saveRecipe, savingRecipe]
  );

  // Add new recipe on TOC
  const handleAddRecipeSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      const title = newTitle.trim();
      const byline = newByline.trim();
      if (!title) {
        setAddError('Pakilagay ang pangalan ng bagong recipe.');
        addTitleInputRef.current?.focus();
        return;
      }

      setAddingRecipe(true);
      setAddError('');
      try {
        const createdId = await addRecipe({ title, byline });
        setNewTitle('');
        setNewByline('');
        setShowAddForm(false);
        if (createdId) {
          setPendingRecipeId(createdId);
        }
      } catch (err) {
        setAddError(
          err?.message
            ? `Hindi naidagdag ang recipe: ${err.message}. Pakisubukan ulit.`
            : 'Hindi naidagdag ang recipe ngayon. Pakisubukan ulit.'
        );
      } finally {
        setAddingRecipe(false);
      }
    },
    [addRecipe, newByline, newTitle]
  );

  // Photo upload (JPEG, PNG, WebP only, <= 10MB)
  const handlePhotoFileSelected = useCallback(
    async (event) => {
      const file = event.target.files?.[0];
      // Reset input so selecting the same file again triggers onChange
      event.target.value = '';
      if (!file || !activeRecipe || uploadingPhoto) return;

      setPhotoFeedback(null);

      if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
        setPhotoFeedback({
          type: 'error',
          message:
            'JPEG, PNG, o WebP na litrato lang ang tinatanggap para sa recipe book.',
        });
        return;
      }

      if (file.size > MAX_PHOTO_BYTES) {
        setPhotoFeedback({
          type: 'error',
          message:
            'Masyadong malaki ang litrato (lagpas 10MB). Pumili ng mas maliit na file.',
        });
        return;
      }

      setUploadingPhoto(true);
      try {
        const url = await uploadPhoto(activeRecipe.id, file);
        const existing = Array.isArray(activeRecipe.photos)
          ? activeRecipe.photos
          : [];
        await saveRecipe(activeRecipe.id, {
          photos: [...existing, { url, caption: '' }],
        });
        setPhotoFeedback({
          type: 'success',
          message: 'Naidikit na ang litrato sa pahinang ito.',
        });
        setLiveAnnouncement('Photo uploaded and saved to recipe page');
      } catch (err) {
        setPhotoFeedback({
          type: 'error',
          message:
            err?.message
              ? `Hindi na-upload ang litrato: ${err.message}. Pakisubukan ulit.`
              : 'Hindi na-upload ang litrato. Pakisubukan ulit.',
        });
      } finally {
        setUploadingPhoto(false);
      }
    },
    [activeRecipe, saveRecipe, uploadPhoto, uploadingPhoto]
  );

  // Photo caption editing
  const handleStartCaptionEdit = useCallback((idx, currentCaption) => {
    setEditingCaptionIdx(idx);
    setCaptionDraft(currentCaption || '');
    setConfirmRemoveIdx(null);
    setPhotoFeedback(null);
  }, []);

  const handleSaveCaption = useCallback(
    async (idx) => {
      if (!activeRecipe || savingCaption) return;
      const existing = Array.isArray(activeRecipe.photos)
        ? activeRecipe.photos
        : [];
      const updated = existing.map((photo, i) =>
        i === idx ? { ...photo, caption: captionDraft.trim() } : photo
      );

      setSavingCaption(true);
      setPhotoFeedback(null);
      try {
        await saveRecipe(activeRecipe.id, { photos: updated });
        setEditingCaptionIdx(null);
        setCaptionDraft('');
        setPhotoFeedback({
          type: 'success',
          message: 'Nai-save ang caption ng litrato.',
        });
      } catch (err) {
        setPhotoFeedback({
          type: 'error',
          message:
            err?.message
              ? `Hindi nai-save ang caption: ${err.message}.`
              : 'Hindi nai-save ang caption. Pakisubukan ulit.',
        });
      } finally {
        setSavingCaption(false);
      }
    },
    [activeRecipe, captionDraft, saveRecipe, savingCaption]
  );

  // Remove photo from recipe page (does not delete Storage object)
  const handleRemovePhoto = useCallback(
    async (idx) => {
      if (!activeRecipe || removingPhotoIdx !== null) return;
      const existing = Array.isArray(activeRecipe.photos)
        ? activeRecipe.photos
        : [];
      const updated = existing.filter((_, i) => i !== idx);

      setRemovingPhotoIdx(idx);
      setPhotoFeedback(null);
      try {
        await saveRecipe(activeRecipe.id, { photos: updated });
        setConfirmRemoveIdx(null);
        setPhotoFeedback({
          type: 'success',
          message: 'Inalis ang litrato sa pahinang ito.',
        });
      } catch (err) {
        setPhotoFeedback({
          type: 'error',
          message:
            err?.message
              ? `Hindi naalis ang litrato: ${err.message}.`
              : 'Hindi naalis ang litrato. Pakisubukan ulit.',
        });
      } finally {
        setRemovingPhotoIdx(null);
      }
    },
    [activeRecipe, removingPhotoIdx, saveRecipe]
  );

  // Cover copy with exact fallback identity
  const coverTitle = BOOK_META?.title || 'The Felipe Family Recipe Book';
  const coverSubtitle =
    BOOK_META?.subtitle ||
    'Mga pagkaing may kasamang kwento, alaala at pagmamahal.';
  const coverEditionLine = useMemo(() => {
    const edition = BOOK_META?.edition || 'FIRST EDITION · DECEMBER 11, 2026';
    const dateStamp = BOOK_META?.dateStamp || 'DECEMBER 11, 2026';
    if (
      edition.includes('2026') ||
      edition.toUpperCase().includes(dateStamp.toUpperCase())
    ) {
      return edition;
    }
    return `${edition} · ${dateStamp}`;
  }, []);

  // Current spread label for bottom nav
  const currentSpreadLabel = useMemo(() => {
    if (spreadIndex === 0) return 'Talaan ng mga Lutuin';
    if (spreadIndex === finalSpreadIndex) return 'The Secret Ingredient';
    if (activeRecipe) {
      const num = formatChapterNum(activeRecipe, spreadIndex - 1);
      return `${num} — ${activeRecipe.title || 'Untitled Recipe'}`;
    }
    return 'Recipe Book';
  }, [activeRecipe, finalSpreadIndex, spreadIndex]);

  const writtenRecipesCount = useMemo(
    () =>
      recipes.filter(
        (r) =>
          (r.ingredients && r.ingredients.trim().length > 0) ||
          (r.instructions && r.instructions.trim().length > 0)
      ).length,
    [recipes]
  );

  const totalPhotosCount = useMemo(
    () =>
      recipes.reduce(
        (acc, r) => acc + (Array.isArray(r.photos) ? r.photos.length : 0),
        0
      ),
    [recipes]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="lmp-root">
        {/* Screen-reader live region */}
        <div className="lmp-sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        {/* Optional Bawat Daan audio element (user-initiated only) */}
        {BOOK_META?.musicUrl ? (
          <audio
            ref={audioRef}
            src={BOOK_META.musicUrl}
            loop
            preload="none"
            onEnded={() => setMusicPlaying(false)}
          />
        ) : null}

        {/* Floating Top Kitchen Table Bar */}
        <header className="lmp-topbar">
          <div className="lmp-topbar-group lmp-topbar-primary">
            <Link to={libraryHref('/lutong-pagmamahal')} className="lmp-back-link">
              <span aria-hidden="true">←</span>
              <span>Library</span>
            </Link>

            <span
              className={`lmp-status-pill is-${status}`}
              role="status"
              aria-label={`Book sync status: ${getStatusCopy(status)}`}
            >
              <span className="lmp-status-dot" aria-hidden="true" />
              <span>{getStatusCopy(status)}</span>
            </span>

            <div className="lmp-topbar-audio">
              {BOOK_META?.musicUrl ? (
                <button
                  type="button"
                  className={`lmp-top-btn ${musicPlaying ? 'is-active' : ''}`}
                  onClick={handleToggleMusic}
                  aria-pressed={musicPlaying}
                  aria-label={
                    musicPlaying
                      ? 'Pause Bawat Daan background music'
                      : 'Play Bawat Daan background music'
                  }
                  title="Bawat Daan — Ebe Dancel"
                >
                  <span className="lmp-top-btn-icon" aria-hidden="true">
                    {musicPlaying ? '❚❚' : '♪'}
                  </span>
                  <span className="lmp-top-label-desktop">
                    {musicPlaying ? 'Pause Music' : 'Bawat Daan'}
                  </span>
                </button>
              ) : null}

              <button
                type="button"
                className="lmp-top-btn lmp-top-btn-icon-only"
                onClick={audioFx.toggleFxMuted}
                aria-pressed={!audioFx.fxMuted}
                aria-label={
                  audioFx.fxMuted
                    ? 'Unmute page turn sound'
                    : 'Mute page turn sound'
                }
                title={audioFx.fxMuted ? 'Page sound muted' : 'Page sound on'}
              >
                <span className="lmp-top-btn-icon" aria-hidden="true">
                  {audioFx.fxMuted ? '🔇' : '🔊'}
                </span>
                <span className="lmp-sr-only">
                  {audioFx.fxMuted ? 'Unmute page sound' : 'Mute page sound'}
                </span>
              </button>
            </div>
          </div>

          {isOpen ? (
            <div className="lmp-topbar-group lmp-topbar-book-actions">
              <button
                type="button"
                className={`lmp-top-btn ${spreadIndex === 0 ? 'is-active' : ''}`}
                onClick={() => goToSpread(0, -1)}
              >
                Contents
              </button>
              <button
                type="button"
                className={`lmp-top-btn ${spreadIndex === finalSpreadIndex ? 'is-active' : ''}`}
                onClick={() => goToSpread(finalSpreadIndex, 1)}
              >
                Final Page
              </button>
              <button
                type="button"
                className="lmp-top-btn"
                onClick={handleCloseBook}
              >
                Close Book
              </button>
            </div>
          ) : null}
        </header>

        {musicError ? (
          <div style={{ maxWidth: 680, margin: '0 auto 8px', padding: '0 14px', width: '100%' }}>
            <div className="lmp-banner is-error" role="alert">
              <span>{musicError}</span>
            </div>
          </div>
        ) : null}

        {/* Main Kitchen Table Stage */}
        <main className="lmp-stage" ref={bookTopRef}>
          <AnimatePresence mode="wait">
            {!isOpen ? (
              /* ============================================================
                 OPENING SCENE: CLOSED PERSONALIZED RECIPE BOOK ON WOOD TABLE
                 ============================================================ */
              <motion.section
                key="closed-book"
                className="lmp-cover-scene"
                aria-label="The Felipe Family Recipe Book Cover"
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.22 } }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="lmp-cover-eyebrow">
                  11:11 SPECIAL · LUTONG MAY PAGMAMAHAL
                </p>

                <button
                  type="button"
                  className="lmp-closed-book-btn"
                  onClick={handleOpenBook}
                  aria-label="Open The Felipe Family Recipe Book"
                >
                  <div className="lmp-closed-book">
                    <span className="lmp-closed-spine" aria-hidden="true" />
                    <span className="lmp-closed-ribbon" aria-hidden="true" />
                    <span className="lmp-brass-corner is-tr" aria-hidden="true" />
                    <span className="lmp-brass-corner is-br" aria-hidden="true" />

                    <div className="lmp-cover-frame">
                      <span className="lmp-cover-est">EST. 2026</span>

                      <OliveWreathEmblem className="lmp-cover-wreath" />

                      <div className="lmp-cover-title-group">
                        <h1 className="lmp-cover-title">{coverTitle}</h1>
                        <span className="lmp-cover-rule" aria-hidden="true" />
                        <p className="lmp-cover-subtitle">{coverSubtitle}</p>
                      </div>

                      <div className="lmp-cover-footer">
                        <span className="lmp-cover-names">CHICO &amp; CHICA</span>
                        <span className="lmp-cover-edition">
                          {coverEditionLine}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  className="lmp-cover-cta"
                  onClick={handleOpenBook}
                >
                  <span>Buksan ang Recipe Book</span>
                  <span aria-hidden="true">→</span>
                </button>

                <p className="lmp-cover-hint">
                  Every recipe has a love story. Tap the cover to open.
                </p>

                {/* Subtle decorative golden kitchen tin accent on desktop */}
                <div className="lmp-table-tin" aria-hidden="true">
                  <span>LUTONG BAHAY</span>
                </div>
              </motion.section>
            ) : (
              /* ============================================================
                 OPEN PHYSICAL RECIPE BOOK SPREAD
                 ============================================================ */
              <motion.section
                key="open-book"
                className="lmp-book-viewport"
                aria-label="Open Recipe Book"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  className="lmp-book-board"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <div className="lmp-spread-wrap">
                    <AnimatePresence mode="wait" custom={direction}>
                      {spreadIndex === 0 ? (
                        /* ==================================================
                           SPREAD 0: TABLE OF CONTENTS & FUTURE COLLECTION
                           ================================================== */
                        <motion.div
                          key="spread-toc"
                          className="lmp-spread"
                          custom={direction}
                          variants={spreadVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                        >
                          {/* LEFT PAGE: OPENING CHAPTERS */}
                          <article className="lmp-page lmp-page-left">
                            <div className="lmp-page-running">
                              <span>THE FELIPE FAMILY RECIPE BOOK</span>
                              <strong>CONTENTS</strong>
                            </div>

                            <div className="lmp-toc-hero">
                              <p className="lmp-toc-kicker">
                                LUTONG MAY PAGMAMAHAL
                              </p>
                              <h1 className="lmp-toc-heading">
                                Talaan ng mga Lutuin
                              </h1>
                              <p className="lmp-toc-intro">
                                Every recipe has a love story — ang mga unang
                                pahina ay isinulat na ng mga pagkaing
                                pinagsaluhan natin.
                              </p>
                            </div>

                            <h2 className="lmp-toc-section-title">
                              <span>The Recipe Chapters</span>
                              <span>{openingChapters.length} entries</span>
                            </h2>

                            <ol className="lmp-toc-list">
                              {openingChapters.map(({ recipe, spreadIndex: targetIdx, listIndex }) => {
                                const hasPhotos =
                                  Array.isArray(recipe.photos) &&
                                  recipe.photos.length > 0;
                                const hasVideo = Boolean(recipe.videoUrl);
                                return (
                                  <li key={recipe.id}>
                                    <button
                                      type="button"
                                      className="lmp-toc-item-btn"
                                      onClick={() => goToSpread(targetIdx, 1)}
                                    >
                                      <span className="lmp-toc-item-main">
                                        <span className="lmp-toc-num">
                                          {formatChapterNum(recipe, listIndex)}
                                        </span>
                                        <span className="lmp-toc-title-wrap">
                                          <span className="lmp-toc-title">
                                            {recipe.title}
                                          </span>
                                          {recipe.byline ? (
                                            <span className="lmp-toc-byline">
                                              {recipe.byline}
                                            </span>
                                          ) : null}
                                        </span>
                                      </span>
                                      <span className="lmp-toc-badges">
                                        {hasPhotos ? (
                                          <span className="lmp-pill-mini is-warm">
                                            {recipe.photos.length} photo
                                            {recipe.photos.length > 1 ? 's' : ''}
                                          </span>
                                        ) : null}
                                        {hasVideo ? (
                                          <span className="lmp-pill-mini is-warm">
                                            Video
                                          </span>
                                        ) : null}
                                      </span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ol>
                          </article>

                          {/* RIGHT PAGE: FUTURE RECIPE COLLECTION & ADD RECIPE */}
                          <article className="lmp-page lmp-page-right">
                            <div className="lmp-page-running">
                              <span>GROWING COLLECTION</span>
                              <strong>FUTURE PAGES</strong>
                            </div>

                            <h2 className="lmp-toc-section-title">
                              <span>Our Future Recipe Collection</span>
                              <span>{futureChapters.length} pages</span>
                            </h2>

                            <p className="lmp-toc-intro" style={{ marginTop: 0 }}>
                              Mga pahinang sadyang naghihintay ng mga lutuing
                              sabay nating matututunan at pupunuin sa mga darating
                              na taon.
                            </p>

                            <ol className="lmp-toc-list">
                              {futureChapters.map(({ recipe, spreadIndex: targetIdx, listIndex }) => {
                                const hasWrittenRecipe = Boolean(
                                  (recipe.ingredients && recipe.ingredients.trim()) ||
                                    (recipe.instructions && recipe.instructions.trim())
                                );
                                return (
                                  <li key={recipe.id}>
                                    <button
                                      type="button"
                                      className="lmp-toc-item-btn"
                                      onClick={() => goToSpread(targetIdx, 1)}
                                    >
                                      <span className="lmp-toc-item-main">
                                        <span className="lmp-toc-num">
                                          {formatChapterNum(recipe, listIndex)}
                                        </span>
                                        <span className="lmp-toc-title-wrap">
                                          <span className="lmp-toc-title">
                                            {recipe.title}
                                          </span>
                                          {recipe.byline ? (
                                            <span className="lmp-toc-byline">
                                              {recipe.byline}
                                            </span>
                                          ) : null}
                                        </span>
                                      </span>
                                      <span className="lmp-toc-badges">
                                        <span className="lmp-pill-mini">
                                          {hasWrittenRecipe ? 'Written' : 'To fill'}
                                        </span>
                                      </span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ol>

                            {/* Add New Recipe Card */}
                            <div className="lmp-add-card">
                              <div className="lmp-add-card-head">
                                <div>
                                  <h3 className="lmp-add-card-title">
                                    Magdagdag ng Bagong Pahina
                                  </h3>
                                  <p className="lmp-add-card-sub">
                                    Original recipe ni Chico, lutuin ni Chica, o
                                    bagong paborito nating dalawa.
                                  </p>
                                </div>
                                {!showAddForm ? (
                                  <button
                                    type="button"
                                    className="lmp-btn lmp-btn-primary"
                                    onClick={() => {
                                      setAddError('');
                                      setShowAddForm(true);
                                    }}
                                  >
                                    + Add Recipe
                                  </button>
                                ) : null}
                              </div>

                              {showAddForm ? (
                                <form
                                  className="lmp-add-form"
                                  onSubmit={handleAddRecipeSubmit}
                                >
                                  <div className="lmp-field">
                                    <label
                                      htmlFor="lmp-new-title"
                                      className="lmp-field-label"
                                    >
                                      Pangalan ng Lutuin
                                    </label>
                                    <input
                                      ref={addTitleInputRef}
                                      id="lmp-new-title"
                                      type="text"
                                      className="lmp-input"
                                      value={newTitle}
                                      onChange={(e) => setNewTitle(e.target.value)}
                                      placeholder="Hal. Sinigang ni Chico at Chica"
                                      disabled={addingRecipe}
                                      required
                                    />
                                  </div>

                                  <div className="lmp-field">
                                    <label
                                      htmlFor="lmp-new-byline"
                                      className="lmp-field-label"
                                    >
                                      Mula kay (Optional)
                                    </label>
                                    <input
                                      id="lmp-new-byline"
                                      type="text"
                                      className="lmp-input"
                                      value={newByline}
                                      onChange={(e) => setNewByline(e.target.value)}
                                      placeholder="Hal. ni Chica, ni Chico, o nating dalawa"
                                      disabled={addingRecipe}
                                    />
                                  </div>

                                  {addError ? (
                                    <div className="lmp-banner is-error" role="alert">
                                      <span>{addError}</span>
                                    </div>
                                  ) : null}

                                  <div className="lmp-editor-actions">
                                    <button
                                      type="submit"
                                      className="lmp-btn lmp-btn-primary"
                                      disabled={addingRecipe}
                                    >
                                      {addingRecipe
                                        ? 'Idinadagdag...'
                                        : 'Idagdag sa Libro'}
                                    </button>
                                    <button
                                      type="button"
                                      className="lmp-btn lmp-btn-ghost"
                                      onClick={() => {
                                        setShowAddForm(false);
                                        setAddError('');
                                      }}
                                      disabled={addingRecipe}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              ) : null}
                            </div>

                            <div className="lmp-final-jump">
                              <span className="lmp-toc-byline">
                                Huling Pahina · The Secret Ingredient
                              </span>
                              <button
                                type="button"
                                className="lmp-btn lmp-btn-olive"
                                onClick={() => goToSpread(finalSpreadIndex, 1)}
                              >
                                Basahin ang Dedikasyon →
                              </button>
                            </div>
                          </article>
                        </motion.div>
                      ) : spreadIndex === finalSpreadIndex ? (
                        /* ==================================================
                           FINAL SPREAD: THE SECRET INGREDIENT
                           ================================================== */
                        <motion.div
                          key="spread-final"
                          className="lmp-spread"
                          custom={direction}
                          variants={spreadVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                        >
                          {/* LEFT PAGE: HEIRLOOM PLATE */}
                          <article className="lmp-page lmp-page-left">
                            <div className="lmp-page-running">
                              <span>THE FELIPE FAMILY RECIPE BOOK</span>
                              <strong>FINAL PAGE</strong>
                            </div>

                            <div className="lmp-final-plate">
                              <OliveWreathEmblem className="lmp-final-crest" />
                              <h1 className="lmp-final-plate-title">
                                THE SECRET INGREDIENT
                              </h1>
                              <span className="lmp-cover-rule" aria-hidden="true" />
                              <p className="lmp-final-plate-sub">
                                Hindi lang ito cookbook tungkol sa hinaharap — ang
                                mga unang pahina nito ay isinulat na ng mga
                                alaalang pinagsaluhan natin.
                              </p>

                              <div className="lmp-final-stats">
                                <span className="lmp-final-stat-chip">
                                  {recipes.length} Total Pages
                                </span>
                                <span className="lmp-final-stat-chip">
                                  {writtenRecipesCount} Recipes Written
                                </span>
                                <span className="lmp-final-stat-chip">
                                  {totalPhotosCount} Photos Pinned
                                </span>
                              </div>
                            </div>
                          </article>

                          {/* RIGHT PAGE: EXACT FINAL DEDICATION LETTER */}
                          <article className="lmp-page lmp-page-right">
                            <div className="lmp-page-running">
                              <span>DEDICATION</span>
                              <strong>11:11 PM</strong>
                            </div>

                            <div className="lmp-letter-body">
                              <h2 className="lmp-letter-heading">
                                THE SECRET INGREDIENT
                              </h2>

                              {finalParagraphs.map((paragraph, idx) => (
                                <p
                                  key={idx}
                                  className={`lmp-letter-p ${getParagraphClass(
                                    paragraph,
                                    idx,
                                    finalParagraphs.length
                                  )}`.trim()}
                                >
                                  {paragraph}
                                </p>
                              ))}
                            </div>

                            <div className="lmp-final-actions">
                              <button
                                type="button"
                                className="lmp-btn lmp-btn-olive"
                                onClick={() => goToSpread(0, -1)}
                              >
                                ← Balik sa Contents
                              </button>
                              <button
                                type="button"
                                className="lmp-btn lmp-btn-ghost"
                                onClick={handleCloseBook}
                              >
                                Isara ang Libro
                              </button>
                            </div>
                          </article>
                        </motion.div>
                      ) : activeRecipe ? (
                        /* ==================================================
                           RECIPE CHAPTER SPREAD (READ + IN-PAGE EDIT)
                           ================================================== */
                        <motion.div
                          key={`spread-recipe-${activeRecipe.id}`}
                          className="lmp-spread"
                          custom={direction}
                          variants={spreadVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                        >
                          {/* LEFT PAGE: STORY, PHOTOS, VIDEO, DEDICATION */}
                          <article className="lmp-page lmp-page-left">
                            <div className="lmp-page-running">
                              <span>
                                {activeRecipe.future
                                  ? 'OUR FUTURE COLLECTION'
                                  : `CHAPTER ${formatChapterNum(activeRecipe, spreadIndex - 1)}`}
                              </span>
                              <strong>
                                PAGE {spreadIndex} OF {recipes.length}
                              </strong>
                            </div>

                            <div className="lmp-chapter-head">
                              <div className="lmp-chapter-meta-row">
                                <span
                                  className={`lmp-chapter-badge ${
                                    activeRecipe.future ? 'is-future' : ''
                                  }`}
                                >
                                  {activeRecipe.future
                                    ? `Future Page · ${formatChapterNum(
                                        activeRecipe,
                                        spreadIndex - 1
                                      )}`
                                    : `Chapter ${formatChapterNum(
                                        activeRecipe,
                                        spreadIndex - 1
                                      )}`}
                                </span>

                                {!isEditing ? (
                                  <button
                                    type="button"
                                    className="lmp-btn lmp-btn-sm"
                                    onClick={() => handleStartEdit('title')}
                                  >
                                    ✎ Edit Page
                                  </button>
                                ) : null}
                              </div>

                              <h1 className="lmp-recipe-title">
                                {activeRecipe.title || 'Untitled Recipe'}
                              </h1>

                              <div className="lmp-recipe-byline-row">
                                {activeRecipe.byline ? (
                                  <span className="lmp-recipe-byline">
                                    {activeRecipe.byline}
                                  </span>
                                ) : null}
                                {activeRecipe.firstPrepared ? (
                                  <span className="lmp-date-stamp">
                                    First prepared: {activeRecipe.firstPrepared}
                                  </span>
                                ) : null}
                              </div>
                            </div>

                            {/* Save confirmation banner (only shown after await success) */}
                            {saveFeedback && !isEditing ? (
                              <div
                                className={`lmp-banner is-${saveFeedback.type}`}
                                role={
                                  saveFeedback.type === 'error' ? 'alert' : 'status'
                                }
                              >
                                <span>{saveFeedback.message}</span>
                              </div>
                            ) : null}

                            {/* PHOTO GALLERY & UPLOAD */}
                            <section
                              className="lmp-media-section"
                              aria-label="Recipe Photos and Video"
                            >
                              {Array.isArray(activeRecipe.photos) &&
                              activeRecipe.photos.length > 0 ? (
                                <div className="lmp-photo-grid">
                                  {activeRecipe.photos.map((photo, idx) => (
                                    <figure
                                      key={`${photo.url}-${idx}`}
                                      className="lmp-polaroid"
                                    >
                                      <button
                                        type="button"
                                        className="lmp-polaroid-img-btn"
                                        onClick={() => setLightboxPhoto(photo)}
                                        aria-label={`View photo ${idx + 1} full size`}
                                      >
                                        <img
                                          src={photo.url}
                                          alt={
                                            photo.caption ||
                                            `${activeRecipe.title} photo ${idx + 1}`
                                          }
                                          className="lmp-polaroid-img"
                                          loading="lazy"
                                        />
                                      </button>

                                      <figcaption className="lmp-polaroid-foot">
                                        {editingCaptionIdx === idx ? (
                                          <div className="lmp-caption-form">
                                            <label
                                              htmlFor={`lmp-caption-${idx}`}
                                              className="lmp-sr-only"
                                            >
                                              Photo caption
                                            </label>
                                            <input
                                              id={`lmp-caption-${idx}`}
                                              type="text"
                                              className="lmp-caption-input"
                                              value={captionDraft}
                                              onChange={(e) =>
                                                setCaptionDraft(e.target.value)
                                              }
                                              placeholder="Maglagay ng maikling caption..."
                                              disabled={savingCaption}
                                            />
                                            <div className="lmp-polaroid-actions">
                                              <button
                                                type="button"
                                                className="lmp-btn lmp-btn-primary lmp-btn-sm"
                                                onClick={() =>
                                                  handleSaveCaption(idx)
                                                }
                                                disabled={savingCaption}
                                              >
                                                {savingCaption
                                                  ? 'Saving...'
                                                  : 'Save'}
                                              </button>
                                              <button
                                                type="button"
                                                className="lmp-btn lmp-btn-ghost lmp-btn-sm"
                                                onClick={() =>
                                                  setEditingCaptionIdx(null)
                                                }
                                                disabled={savingCaption}
                                              >
                                                Cancel
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <>
                                            <p
                                              className={`lmp-polaroid-caption ${
                                                photo.caption ? '' : 'is-empty'
                                              }`}
                                            >
                                              {photo.caption ||
                                                'Walang caption pa...'}
                                            </p>
                                            <div className="lmp-polaroid-actions">
                                              <button
                                                type="button"
                                                className="lmp-btn lmp-btn-ghost lmp-btn-sm"
                                                onClick={() =>
                                                  handleStartCaptionEdit(
                                                    idx,
                                                    photo.caption
                                                  )
                                                }
                                              >
                                                {photo.caption
                                                  ? 'Edit caption'
                                                  : 'Add caption'}
                                              </button>

                                              {confirmRemoveIdx === idx ? (
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                  <button
                                                    type="button"
                                                    className="lmp-btn-danger-ghost"
                                                    onClick={() =>
                                                      handleRemovePhoto(idx)
                                                    }
                                                    disabled={
                                                      removingPhotoIdx === idx
                                                    }
                                                  >
                                                    {removingPhotoIdx === idx
                                                      ? 'Removing...'
                                                      : 'Confirm'}
                                                  </button>
                                                  <button
                                                    type="button"
                                                    className="lmp-btn lmp-btn-ghost lmp-btn-sm"
                                                    onClick={() =>
                                                      setConfirmRemoveIdx(null)
                                                    }
                                                    disabled={
                                                      removingPhotoIdx === idx
                                                    }
                                                  >
                                                    Keep
                                                  </button>
                                                </div>
                                              ) : (
                                                <button
                                                  type="button"
                                                  className="lmp-btn-danger-ghost"
                                                  onClick={() =>
                                                    setConfirmRemoveIdx(idx)
                                                  }
                                                >
                                                  Remove
                                                </button>
                                              )}
                                            </div>
                                          </>
                                        )}
                                      </figcaption>
                                    </figure>
                                  ))}
                                </div>
                              ) : (
                                <div className="lmp-photo-empty">
                                  <PhotoFrameIcon className="lmp-photo-empty-corners" />
                                  <p className="lmp-photo-empty-hand">
                                    Espasyo para sa totoong litrato ng lutuing ito
                                  </p>
                                  <p className="lmp-photo-empty-sub">
                                    Walang stock photo rito — magdikit ng sarili
                                    nating kuha kapag handa na.
                                  </p>
                                </div>
                              )}

                              {/* Upload photo button + hidden file input */}
                              <div className="lmp-upload-bar">
                                <input
                                  ref={fileInputRef}
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="lmp-file-input"
                                  onChange={handlePhotoFileSelected}
                                  aria-label="Upload a food photo (JPEG, PNG, or WebP up to 10MB)"
                                />
                                <button
                                  type="button"
                                  className="lmp-btn lmp-btn-sm"
                                  onClick={() => fileInputRef.current?.click()}
                                  disabled={uploadingPhoto}
                                >
                                  {uploadingPhoto
                                    ? 'Nag-a-upload ng litrato...'
                                    : '+ Magdagdag ng Litrato'}
                                </button>
                                <span className="lmp-field-hint">
                                  JPEG, PNG, o WebP · hanggang 10MB
                                </span>
                              </div>

                              {photoFeedback ? (
                                <div
                                  className={`lmp-banner is-${photoFeedback.type}`}
                                  role={
                                    photoFeedback.type === 'error'
                                      ? 'alert'
                                      : 'status'
                                  }
                                >
                                  <span>{photoFeedback.message}</span>
                                </div>
                              ) : null}

                              {/* Seeded video memory (only if videoUrl provided) */}
                              {activeRecipe.videoUrl ? (
                                <div className="lmp-video-card">
                                  <div className="lmp-video-label">
                                    <span>Kitchen Video Memory</span>
                                    <span>▶</span>
                                  </div>
                                  <video
                                    key={activeRecipe.videoUrl}
                                    className="lmp-video-el"
                                    controls
                                    preload="metadata"
                                    playsInline
                                    src={activeRecipe.videoUrl}
                                    onPlay={handlePauseMusic}
                                  />
                                </div>
                              ) : null}
                            </section>

                            {/* MEMORY STORY & HANDWRITTEN DEDICATION (READ VIEW) */}
                            {!isEditing ? (
                              <>
                                <section className="lmp-section-block">
                                  <h2 className="lmp-section-label">
                                    <span>Ang Kwento at Alaala</span>
                                  </h2>
                                  {activeRecipe.memory &&
                                  activeRecipe.memory.trim() ? (
                                    <p className="lmp-memory-text">
                                      {activeRecipe.memory}
                                    </p>
                                  ) : (
                                    <div className="lmp-empty-ruled">
                                      <p className="lmp-empty-ruled-hand">
                                        Wala pang nakasulat na kwento — pindutin
                                        ang Edit Page para itala ang alaala natin
                                        dito.
                                      </p>
                                    </div>
                                  )}
                                </section>

                                {activeRecipe.dedication &&
                                activeRecipe.dedication.trim() ? (
                                  <aside className="lmp-dedication-note">
                                    <span className="lmp-dedication-kicker">
                                      Handwritten Note
                                    </span>
                                    <p className="lmp-dedication-text">
                                      {activeRecipe.dedication}
                                    </p>
                                  </aside>
                                ) : null}
                              </>
                            ) : null}
                          </article>

                          {/* RIGHT PAGE: ACTUAL RECIPE (INGREDIENTS & INSTRUCTIONS) OR FULL EDITOR */}
                          <article className="lmp-page lmp-page-right">
                            <div className="lmp-page-running">
                              <span>
                                {isEditing ? 'EDITING RECIPE PAGE' : 'THE RECIPE'}
                              </span>
                              <strong>
                                {activeRecipe.updatedAt
                                  ? 'SAVED'
                                  : 'FIRST EDITION'}
                              </strong>
                            </div>

                            {isEditing && draft ? (
                              /* ============================================
                                 IN-PAGE STATIONERY RECIPE EDITOR
                                 ============================================ */
                              <form
                                className="lmp-editor"
                                onSubmit={handleSaveRecipe}
                                aria-label={`Edit ${activeRecipe.title || 'recipe'}`}
                              >
                                {saveFeedback ? (
                                  <div
                                    className={`lmp-banner is-${saveFeedback.type}`}
                                    role={
                                      saveFeedback.type === 'error'
                                        ? 'alert'
                                        : 'status'
                                    }
                                  >
                                    <span>{saveFeedback.message}</span>
                                    {saveFeedback.type === 'error' ? (
                                      <button
                                        type="submit"
                                        className="lmp-btn lmp-btn-primary lmp-btn-sm"
                                        disabled={savingRecipe}
                                      >
                                        Subukan Ulit
                                      </button>
                                    ) : null}
                                  </div>
                                ) : null}

                                <div className="lmp-field">
                                  <label
                                    htmlFor="lmp-edit-title"
                                    className="lmp-field-label"
                                  >
                                    Pamagat ng Recipe
                                  </label>
                                  <input
                                    ref={titleInputRef}
                                    id="lmp-edit-title"
                                    type="text"
                                    className="lmp-input"
                                    value={draft.title}
                                    onChange={(e) =>
                                      handleDraftChange('title', e.target.value)
                                    }
                                    disabled={savingRecipe}
                                    required
                                  />
                                </div>

                                <div className="lmp-field">
                                  <label
                                    htmlFor="lmp-edit-byline"
                                    className="lmp-field-label"
                                  >
                                    Mula kay (Byline)
                                  </label>
                                  <input
                                    id="lmp-edit-byline"
                                    type="text"
                                    className="lmp-input"
                                    value={draft.byline}
                                    onChange={(e) =>
                                      handleDraftChange('byline', e.target.value)
                                    }
                                    placeholder="Hal. ni Chica, ni Tita Beth, ni Chico"
                                    disabled={savingRecipe}
                                  />
                                </div>

                                <div className="lmp-field">
                                  <label
                                    htmlFor="lmp-edit-first-prepared"
                                    className="lmp-field-label"
                                  >
                                    Petsa Unang Niluto (First Prepared)
                                  </label>
                                  <input
                                    id="lmp-edit-first-prepared"
                                    type="date"
                                    className="lmp-input"
                                    value={draft.firstPrepared}
                                    onChange={(e) =>
                                      handleDraftChange(
                                        'firstPrepared',
                                        e.target.value
                                      )
                                    }
                                    disabled={savingRecipe}
                                  />
                                </div>

                                <div className="lmp-field">
                                  <label
                                    htmlFor="lmp-edit-memory"
                                    className="lmp-field-label"
                                  >
                                    Kwento at Alaala
                                  </label>
                                  <textarea
                                    id="lmp-edit-memory"
                                    className="lmp-textarea"
                                    value={draft.memory}
                                    onChange={(e) =>
                                      handleDraftChange('memory', e.target.value)
                                    }
                                    placeholder="Isulat ang totoong kwento o alaala sa likod ng pagkaing ito..."
                                    disabled={savingRecipe}
                                  />
                                </div>

                                <div className="lmp-field">
                                  <label
                                    htmlFor="lmp-edit-ingredients"
                                    className="lmp-field-label"
                                  >
                                    Mga Sangkap (Ingredients)
                                  </label>
                                  <span className="lmp-field-hint">
                                    Isang sangkap bawat linya. Iwanang blangko
                                    kung hindi pa nakukuha ang eksaktong sukat.
                                  </span>
                                  <textarea
                                    ref={ingredientsInputRef}
                                    id="lmp-edit-ingredients"
                                    className="lmp-textarea is-tall"
                                    value={draft.ingredients}
                                    onChange={(e) =>
                                      handleDraftChange(
                                        'ingredients',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Ilagay ang mga totoong sangkap at sukat dito..."
                                    disabled={savingRecipe}
                                  />
                                </div>

                                <div className="lmp-field">
                                  <label
                                    htmlFor="lmp-edit-instructions"
                                    className="lmp-field-label"
                                  >
                                    Paraan ng Pagluluto (Instructions)
                                  </label>
                                  <span className="lmp-field-hint">
                                    Isang hakbang bawat linya.
                                  </span>
                                  <textarea
                                    id="lmp-edit-instructions"
                                    className="lmp-textarea is-tall"
                                    value={draft.instructions}
                                    onChange={(e) =>
                                      handleDraftChange(
                                        'instructions',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Isulat ang bawat hakbang ng pagluluto..."
                                    disabled={savingRecipe}
                                  />
                                </div>

                                <div className="lmp-field">
                                  <label
                                    htmlFor="lmp-edit-dedication"
                                    className="lmp-field-label"
                                  >
                                    Handwritten Dedication / Note
                                  </label>
                                  <textarea
                                    id="lmp-edit-dedication"
                                    className="lmp-textarea"
                                    value={draft.dedication}
                                    onChange={(e) =>
                                      handleDraftChange(
                                        'dedication',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Munting mensahe o paalala sa pahinang ito..."
                                    disabled={savingRecipe}
                                  />
                                </div>

                                <div className="lmp-editor-actions">
                                  <button
                                    type="submit"
                                    className="lmp-btn lmp-btn-primary"
                                    disabled={savingRecipe}
                                  >
                                    {savingRecipe
                                      ? 'Sini-save...'
                                      : 'Save to Recipe Book'}
                                  </button>
                                  <button
                                    type="button"
                                    className="lmp-btn lmp-btn-ghost"
                                    onClick={handleCancelEdit}
                                    disabled={savingRecipe}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              /* ============================================
                                 READ VIEW: INGREDIENTS & INSTRUCTIONS
                                 ============================================ */
                              <>
                                <section className="lmp-section-block">
                                  <h2 className="lmp-section-label">
                                    <span>Mga Sangkap</span>
                                    <span>Ingredients</span>
                                  </h2>

                                  {parseLines(activeRecipe.ingredients).length >
                                  0 ? (
                                    <ul className="lmp-recipe-list">
                                      {parseLines(activeRecipe.ingredients).map(
                                        (item, idx) => (
                                          <li key={idx}>{item}</li>
                                        )
                                      )}
                                    </ul>
                                  ) : (
                                    <div className="lmp-empty-ruled">
                                      <p className="lmp-empty-ruled-hand">
                                        Blangko pa ang mga sangkap at sukat —
                                        naghihintay ng totoong recipe natin.
                                      </p>
                                    </div>
                                  )}
                                </section>

                                <section className="lmp-section-block">
                                  <h2 className="lmp-section-label">
                                    <span>Paraan ng Pagluluto</span>
                                    <span>Instructions</span>
                                  </h2>

                                  {parseLines(activeRecipe.instructions).length >
                                  0 ? (
                                    <ol className="lmp-steps-list">
                                      {parseLines(activeRecipe.instructions).map(
                                        (step, idx) => (
                                          <li key={idx}>{step}</li>
                                        )
                                      )}
                                    </ol>
                                  ) : (
                                    <div className="lmp-empty-ruled">
                                      <p className="lmp-empty-ruled-hand">
                                        Isulat ang bawat hakbang kapag sabay na
                                        nating niluto o nakuha ang eksaktong
                                        paraan.
                                      </p>
                                    </div>
                                  )}
                                </section>

                                <div className="lmp-final-actions">
                                  <button
                                    type="button"
                                    className="lmp-btn lmp-btn-primary"
                                    onClick={() => handleStartEdit('ingredients')}
                                  >
                                    ✎{' '}
                                    {parseLines(activeRecipe.ingredients).length >
                                      0 ||
                                    parseLines(activeRecipe.instructions).length >
                                      0
                                      ? 'Edit Recipe & Notes'
                                      : 'Isulat ang Totoong Recipe'}
                                  </button>
                                  <button
                                    type="button"
                                    className="lmp-btn lmp-btn-ghost"
                                    onClick={() => goToSpread(0, -1)}
                                  >
                                    Talaan ng mga Lutuin
                                  </button>
                                </div>
                              </>
                            )}
                          </article>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </div>

                {/* BOTTOM PAGE-TURN NAVIGATION */}
                <nav
                  className="lmp-book-nav"
                  aria-label="Recipe book page navigation"
                >
                  <button
                    type="button"
                    className="lmp-nav-btn"
                    onClick={() => goToSpread(spreadIndex - 1, -1)}
                    disabled={spreadIndex <= 0}
                    aria-label="Previous page"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Prev</span>
                  </button>

                  <div className="lmp-nav-indicator">
                    <span className="lmp-nav-spread-name">
                      {currentSpreadLabel}
                    </span>
                    <span className="lmp-nav-spread-count">
                      Spread {spreadIndex + 1} / {totalSpreads}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="lmp-nav-btn"
                    onClick={() => goToSpread(spreadIndex + 1, 1)}
                    disabled={spreadIndex >= finalSpreadIndex}
                    aria-label="Next page"
                  >
                    <span>Next</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </nav>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* FULL-SIZE PHOTO LIGHTBOX */}
        <AnimatePresence>
          {lightboxPhoto ? (
            <motion.div
              className="lmp-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Recipe photo preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
            >
              <div
                className="lmp-lightbox-card"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={lightboxPhoto.url}
                  alt={lightboxPhoto.caption || 'Recipe memory photo'}
                  className="lmp-lightbox-img"
                />
                <div className="lmp-lightbox-foot">
                  <p className="lmp-lightbox-caption">
                    {lightboxPhoto.caption || 'Lutong May Pagmamahal'}
                  </p>
                  <button
                    type="button"
                    className="lmp-btn lmp-btn-primary lmp-btn-sm"
                    onClick={() => setLightboxPhoto(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

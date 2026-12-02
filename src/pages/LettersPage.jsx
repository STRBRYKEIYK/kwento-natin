import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { mediaUrl } from '../media.js';
import {
  BOARD_PHOTO,
  LETTER_PARAGRAPHS,
  LETTERS,
  PIN_STORAGE_KEY,
} from './lettersData.js';
import '../library/styles.css';
import './LettersPage.css';

const PAGE_TITLE = '11:11 PM · THE LETTERS I NEVER PUT AWAY';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const ZOOM_STEPS = [1, 1.5, 2.25];

const VALID_LETTER_IDS = new Set(LETTERS.map((letter) => letter.id));

/* Exact object crops inside each 2560x1920 (4:3) photograph so only the real physical paper artifact sits on linen,
   with zero distortion and zero cropped handwriting. Full 2560x1920 originals remain intact in the reading lightbox. */
const ARTIFACT_CROPS = {
  flower: {
    closed: { x1: 0.333, y1: 0.35, x2: 0.68, y2: 0.672 },
    back: { x1: 0.293, y1: 0.305, x2: 0.698, y2: 0.687 },
    'stage-0': { x1: 0.326, y1: 0.184, x2: 0.701, y2: 0.762 },
    'stage-1': { x1: 0.332, y1: 0.336, x2: 0.708, y2: 0.922 },
    'stage-2': { x1: 0.308, y1: 0.068, x2: 0.688, y2: 0.946 },
  },
  scrapbook: {
    closed: { x1: 0.399, y1: 0.229, x2: 0.634, y2: 0.873 },
    'stage-0': { x1: 0.134, y1: 0.184, x2: 0.616, y2: 0.871 },
    'stage-1': { x1: 0.1, y1: 0.198, x2: 0.832, y2: 0.888 },
  },
};

const LETTER_COPY = {
  flower: {
    closedLabel: 'Nakasara · Harap',
    closedPrompt: 'Pindutin ang bulaklak sa takip ng sobre para buksan.',
    closedNote: 'Kraft na sobre na may puting papel na bulaklak at munting tala sa ibaba.',
    backLabel: 'Likod ng sobre',
    backPrompt: 'Likod ng sobre — pindutin ang papel o “Harap” para ibalik.',
    backNote: 'Ang likod ng sobre kung saan nakasulat ang mga pangalan natin.',
    stagePrompts: [
      'Bukas na ang takip — pindutin o hilahin pataas ang sumisilip na papel.',
      'Pindutin o hilahin ang munting avocado para buklatin ang buong liham.',
      'Ang buong liham — pindutin ang sulat para basahin nang malapitan.',
    ],
    stageNotes: [
      'Bukas na ang takip ng sobre at sumisilip ang nakatagong munting avocado sa loob.',
      'Ang nakatuping papel na may nakangiting sticker ng avocado at puso.',
      'Ang buong liham ng monthsary — kumpleto ang bawat sulat-kamay at litrato.',
    ],
  },
  scrapbook: {
    closedLabel: 'Nakasara · Pabalat',
    closedPrompt: 'Pindutin ang pabalat para buklatin ang unang pahina.',
    closedNote: 'Ang pabalat ng munting kraft scrapbook na may puso at mga pangalan natin.',
    stagePrompts: [
      'Pindutin ang kanang tupi para buksan nang buo ang scrapbook.',
      'Buklat na nang buo — pindutin ang pahina para basahin nang malapitan.',
    ],
    stageNotes: [
      'Unang buklat — mga litrato natin at ang munting 11:11 sa kaliwang pahina.',
      'Tatlong bahaging buklat na may mga litrato, buong sulat-kamay sa gitna, at kalendaryo ng Agosto.',
    ],
  },
};

function resolveLetterMedia(path) {
  const resolved = mediaUrl(path);
  if (
    import.meta.env.DEV &&
    import.meta.env.MODE !== 'test' &&
    resolved === path &&
    resolved.startsWith('/')
  ) {
    return `/public${resolved}`;
  }
  return resolved;
}

function getCropGeometry(letterId, viewKey) {
  const crop = ARTIFACT_CROPS[letterId]?.[viewKey];
  if (!crop) {
    return {
      frameStyle: { aspectRatio: '4 / 3' },
      imgStyle: { width: '100%', height: 'auto', left: '0%', top: '0%' },
    };
  }
  const cw = crop.x2 - crop.x1;
  const ch = crop.y2 - crop.y1;
  const aspect = ((cw * 4) / (ch * 3)).toFixed(4);
  return {
    frameStyle: { aspectRatio: aspect, '--thumb-ar': aspect },
    imgStyle: {
      width: `${(100 / cw).toFixed(3)}%`,
      left: `${((-crop.x1 / cw) * 100).toFixed(3)}%`,
      top: `${((-crop.y1 / ch) * 100).toFixed(3)}%`,
    },
  };
}

function getLetterCopy(letter) {
  return (
    LETTER_COPY[letter.id] || {
      closedLabel: 'Nakasara',
      closedPrompt: 'Pindutin ang liham para buksan.',
      closedNote: letter.title,
      backLabel: 'Likod',
      backPrompt: 'Pindutin para ibalik sa harap.',
      backNote: `Likod ng ${letter.title}`,
      stagePrompts: letter.labels,
      stageNotes: letter.labels,
    }
  );
}

function getLetterViews(letter) {
  const copy = getLetterCopy(letter);
  const views = [
    {
      key: 'closed',
      view: 'closed',
      stageIndex: -1,
      label: copy.closedLabel,
      prompt: copy.closedPrompt,
      note: copy.closedNote,
      src: letter.closed,
      alt: `${letter.title} — ${copy.closedLabel}`,
    },
  ];

  if (letter.back) {
    views.push({
      key: 'back',
      view: 'back',
      stageIndex: -1,
      label: copy.backLabel,
      prompt: copy.backPrompt,
      note: copy.backNote,
      src: letter.back,
      alt: `${letter.title} — ${copy.backLabel}`,
    });
  }

  letter.stages.forEach((src, index) => {
    const stageLabel = letter.labels[index] || `Yugto ${index + 1}`;
    views.push({
      key: `stage-${index}`,
      view: 'stage',
      stageIndex: index,
      label: stageLabel,
      prompt: copy.stagePrompts[index] || stageLabel,
      note: copy.stageNotes[index] || stageLabel,
      src,
      alt: `${letter.title} — ${stageLabel}`,
    });
  });

  return views;
}

function getActiveView(letter, letterState) {
  const views = getLetterViews(letter);
  if (letterState.view === 'back' && letter.back) {
    return views.find((item) => item.view === 'back') || views[0];
  }
  if (letterState.view === 'stage') {
    const safeIndex = Math.max(0, Math.min(letterState.stageIndex, letter.stages.length - 1));
    return views.find((item) => item.view === 'stage' && item.stageIndex === safeIndex) || views[0];
  }
  return views[0];
}

function createInitialLetterStates() {
  return Object.fromEntries(
    LETTERS.map((letter) => [letter.id, { view: 'closed', stageIndex: 0 }])
  );
}

function readPinnedStorage() {
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    if (!storage) {
      return { ids: [], status: 'unavailable' };
    }
    const raw = storage.getItem(PIN_STORAGE_KEY);
    if (raw === null) {
      return { ids: [], status: 'idle' };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ids: [], status: 'malformed' };
    }
    const cleaned = [];
    let hadInvalid = false;
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_LETTER_IDS.has(item)) {
        if (!cleaned.includes(item)) cleaned.push(item);
      } else {
        hadInvalid = true;
      }
    }
    return { ids: cleaned, status: hadInvalid ? 'sanitized' : 'saved' };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { ids: [], status: 'malformed' };
    }
    return { ids: [], status: 'blocked' };
  }
}

function writePinnedStorage(ids) {
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    if (!storage) return 'unavailable';
    storage.setItem(PIN_STORAGE_KEY, JSON.stringify(ids));
    return 'saved';
  } catch {
    return 'write-failed';
  }
}

function getStorageWarningCopy(status) {
  switch (status) {
    case 'malformed':
      return 'Hindi mabasa ang lumang tala sa browser kaya nagsimula nang malinis.';
    case 'blocked':
    case 'unavailable':
      return 'Hindi ma-access ang browser storage — pansamantala lang sa sesyong ito ang nakadikit.';
    case 'write-failed':
      return 'Na-update sa sesyong ito, pero hindi ma-save sa browser storage.';
    default:
      return '';
  }
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 12H5M11 6L5 12L11 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EnvelopeMark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 34 24" fill="none" aria-hidden="true">
      <rect x="2" y="3" width="30" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M3 5L17 14L31 5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="13.5" r="2.6" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function PushpinIcon({ pinned = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.5 4.5L19.5 9.5L16.5 12.5L15 17L11 13L5.5 18.5L11 13L7 9L11.5 7.5L14.5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={pinned ? 'currentColor' : 'none'}
        fillOpacity={pinned ? '0.24' : '0'}
      />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M15.5 15.5L20.5 20.5M10.5 7.5V13.5M7.5 10.5H13.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FlipIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 9C6.2 5.8 9.2 4.5 12.6 4.7C16.4 5 19.3 7.4 20 11M20 11L17 8.8M20 11L21.5 7.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 15C17.8 18.2 14.8 19.5 11.4 19.3C7.6 19 4.7 16.6 4 13M4 13L7 15.2M4 13L2.5 16.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LettersPage() {
  const [activeLetterId, setActiveLetterId] = useState(LETTERS[0]?.id || 'flower');
  const [letterStates, setLetterStates] = useState(createInitialLetterStates);
  const [pinStore, setPinStore] = useState(() => readPinnedStorage());
  const [motionTone, setMotionTone] = useState('rest');
  const [lightboxState, setLightboxState] = useState(null);
  const [zoomIndex, setZoomIndex] = useState(0);

  const pinnedIds = pinStore.ids;
  const storageStatus = pinStore.status;
  const bothPinned =
    LETTERS.length > 0 && LETTERS.every((letter) => pinnedIds.includes(letter.id));

  const shellRef = useRef(null);
  const tableSectionRef = useRef(null);
  const artifactHeadingRef = useRef(null);
  const boardSectionRef = useRef(null);
  const lightboxDialogRef = useRef(null);
  const lightboxViewportRef = useRef(null);
  const lightboxCloseRef = useRef(null);
  const lastLightboxTriggerRef = useRef(null);
  const pullStartYRef = useRef(null);
  const pullConsumedRef = useRef(false);
  const prevBothPinnedRef = useRef(bothPinned);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, scrollX: 0, scrollY: 0 });
  const pinchRef = useRef({ dist: 0, baseIndex: 0 });

  const activeLetter = LETTERS.find((letter) => letter.id === activeLetterId) || LETTERS[0];
  const activeState = letterStates[activeLetter.id] || { view: 'closed', stageIndex: 0 };
  const currentView = getActiveView(activeLetter, activeState);
  const isActivePinned = pinnedIds.includes(activeLetter.id);

  const isClosed = currentView.view === 'closed';
  const isBack = currentView.view === 'back';
  const isOpenStage = currentView.view === 'stage';
  const isFinalStage = isOpenStage && currentView.stageIndex === activeLetter.stages.length - 1;

  const isLightboxOpen = lightboxState !== null;
  const zoomScale = ZOOM_STEPS[zoomIndex] || 1;
  const storageWarning = getStorageWarningCopy(storageStatus);

  const cropGeometry = getCropGeometry(activeLetter.id, currentView.key);

  const lightboxPayload = (() => {
    if (!lightboxState) return null;
    if (lightboxState.kind === 'board') {
      return {
        kind: 'board',
        kicker: 'AKTWAL NA KUHA · ULUNAN NG HIGAAN',
        title: 'Ang corkboard sa ulunan ng higaan ko',
        caption:
          'Totoong kuha ng corkboard sa ulunan ng higaan ko kung saan nakadikit ang sobre na may bulaklak at ang nakabuklat na kraft scrapbook.',
        src: BOARD_PHOTO,
        alt: 'Aktwal na litrato ng corkboard sa ulunan ng higaan ni Chico kung saan nakadikit ang dalawang sulat-kamay mula kay Chica.',
      };
    }
    const letter = LETTERS.find((item) => item.id === lightboxState.letterId) || activeLetter;
    const allViews = getLetterViews(letter);
    const stageViews = allViews.filter((v) => v.view === 'stage');
    const browseViews = stageViews.length > 0 ? stageViews : allViews;
    const viewPos = Math.max(0, Math.min(lightboxState.viewPos ?? 0, browseViews.length - 1));
    const view = browseViews[viewPos] || allViews[0];
    return {
      kind: 'letter',
      letter,
      views: browseViews,
      view,
      viewPos,
      kicker: letter.title,
      title: `${letter.title} — ${view.label}`,
      caption: view.note,
      src: view.src,
      alt: view.alt,
    };
  })();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (bothPinned && !prevBothPinnedRef.current) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      boardSectionRef.current?.scrollIntoView?.({
        block: 'start',
        behavior: reduced ? 'instant' : 'smooth',
      });
    }
    prevBothPinnedRef.current = bothPinned;
  }, [bothPinned]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const shellEl = shellRef.current;
    const prevInert = shellEl ? Boolean(shellEl.inert) : false;
    const prevHadInertAttr = shellEl ? shellEl.hasAttribute('inert') : false;
    const prevAriaHidden = shellEl ? shellEl.getAttribute('aria-hidden') : null;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    if (shellEl) {
      shellEl.inert = true;
      shellEl.setAttribute('inert', '');
      shellEl.setAttribute('aria-hidden', 'true');
    }

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    lightboxCloseRef.current?.focus({ preventScroll: true });

    function onWindowKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setLightboxState(null);
        setZoomIndex(0);
      } else if (event.key === 'Tab') {
        const dialogEl = lightboxDialogRef.current;
        if (!dialogEl) return;
        const focusables = Array.from(dialogEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !dialogEl.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogEl.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', onWindowKeyDown);

    return () => {
      window.removeEventListener('keydown', onWindowKeyDown);

      if (shellEl) {
        shellEl.inert = prevInert;
        if (!prevInert && !prevHadInertAttr) {
          shellEl.removeAttribute('inert');
        }
        if (prevAriaHidden === null) {
          shellEl.removeAttribute('aria-hidden');
        } else {
          shellEl.setAttribute('aria-hidden', prevAriaHidden);
        }
      }

      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;

      const triggerEl = lastLightboxTriggerRef.current;
      if (triggerEl && triggerEl.isConnected) {
        triggerEl.focus({ preventScroll: true });
      } else if (artifactHeadingRef.current) {
        artifactHeadingRef.current.focus({ preventScroll: true });
      }
    };
  }, [isLightboxOpen]);

  function resetLightboxScroll() {
    if (lightboxViewportRef.current) {
      lightboxViewportRef.current.scrollTop = 0;
      lightboxViewportRef.current.scrollLeft = 0;
    }
  }

  function handleViewportWheel(event) {
    if (!isLightboxOpen) return;
    if (Math.abs(event.deltaY) < 4) return;
    event.preventDefault();
    if (event.deltaY < 0) {
      setZoomIndex((i) => Math.min(ZOOM_STEPS.length - 1, i + 1));
    } else {
      setZoomIndex((i) => {
        const next = Math.max(0, i - 1);
        if (next === 0) resetLightboxScroll();
        return next;
      });
    }
  }

  function handleViewportPointerDown(event) {
    if (zoomIndex === 0 || event.pointerType === 'touch') return;
    const vp = lightboxViewportRef.current;
    if (!vp) return;
    dragRef.current = { active: true, startX: event.clientX, startY: event.clientY, scrollX: vp.scrollLeft, scrollY: vp.scrollTop };
    vp.setPointerCapture(event.pointerId);
    vp.style.cursor = 'grabbing';
  }

  function handleViewportPointerMove(event) {
    const d = dragRef.current;
    if (!d.active) return;
    const vp = lightboxViewportRef.current;
    if (!vp) return;
    vp.scrollLeft = d.scrollX - (event.clientX - d.startX);
    vp.scrollTop = d.scrollY - (event.clientY - d.startY);
  }

  function handleViewportPointerUp(event) {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const vp = lightboxViewportRef.current;
    if (vp) {
      vp.releasePointerCapture(event.pointerId);
      vp.style.cursor = '';
    }
  }

  function getTouchDist(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  function handleViewportTouchStart(event) {
    if (event.touches.length === 2) {
      pinchRef.current = { dist: getTouchDist(event.touches), baseIndex: zoomIndex };
    }
  }

  function handleViewportTouchMove(event) {
    if (event.touches.length !== 2) return;
    const dist = getTouchDist(event.touches);
    const ratio = dist / pinchRef.current.dist;
    const base = pinchRef.current.baseIndex;
    if (ratio > 1.3) {
      const next = Math.min(ZOOM_STEPS.length - 1, base + 1);
      if (next !== zoomIndex) setZoomIndex(next);
    } else if (ratio < 0.7) {
      const next = Math.max(0, base - 1);
      if (next !== zoomIndex) {
        if (next === 0) resetLightboxScroll();
        setZoomIndex(next);
      }
    }
  }

  function updateLetterState(letterId, nextState, tone = 'unfold') {
    const targetLetter = LETTERS.find((item) => item.id === letterId);
    if (!targetLetter) return;
    if (nextState.view === 'back' && !targetLetter.back) return;
    setMotionTone(tone);
    setLetterStates((current) => ({
      ...current,
      [letterId]: nextState,
    }));
  }

  function selectLetter(letterId) {
    setMotionTone('rest');
    setActiveLetterId(letterId);
  }

  function advanceActiveLetter() {
    if (isBack) {
      updateLetterState(activeLetter.id, { view: 'closed', stageIndex: 0 }, 'flip');
      return;
    }
    if (isClosed) {
      const tone = activeLetter.id === 'flower' ? 'flap-open' : 'panel-open';
      updateLetterState(activeLetter.id, { view: 'stage', stageIndex: 0 }, tone);
      return;
    }
    if (isOpenStage && currentView.stageIndex < activeLetter.stages.length - 1) {
      const nextIndex = currentView.stageIndex + 1;
      const tone =
        activeLetter.id === 'flower'
          ? nextIndex === 1
            ? 'note-pull'
            : 'note-unfold'
          : 'panel-open';
      updateLetterState(activeLetter.id, { view: 'stage', stageIndex: nextIndex }, tone);
    }
  }

  function foldBackOneStep() {
    if (isOpenStage && currentView.stageIndex > 0) {
      updateLetterState(
        activeLetter.id,
        { view: 'stage', stageIndex: currentView.stageIndex - 1 },
        'fold'
      );
      return;
    }
    if (isOpenStage || isBack) {
      updateLetterState(activeLetter.id, { view: 'closed', stageIndex: 0 }, isBack ? 'flip' : 'fold');
    }
  }

  function closeActiveLetter() {
    updateLetterState(activeLetter.id, { view: 'closed', stageIndex: 0 }, isBack ? 'flip' : 'fold');
  }

  function toggleBackView() {
    if (!activeLetter.back) return;
    if (isBack) {
      updateLetterState(activeLetter.id, { view: 'closed', stageIndex: 0 }, 'flip');
    } else {
      updateLetterState(activeLetter.id, { view: 'back', stageIndex: 0 }, 'flip');
    }
  }

  function togglePinLetter(letterId, { fromBoard = false } = {}) {
    if (!VALID_LETTER_IDS.has(letterId)) return;
    const nextPinned = pinnedIds.includes(letterId)
      ? pinnedIds.filter((id) => id !== letterId)
      : [...pinnedIds, letterId];
    const writeResult = writePinnedStorage(nextPinned);
    setPinStore({ ids: nextPinned, status: writeResult });
    if (fromBoard && nextPinned.length < LETTERS.length) {
      artifactHeadingRef.current?.focus({ preventScroll: true });
    }
  }

  function reopenFromBoard(letterId) {
    setActiveLetterId(letterId);
    setMotionTone('rest');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    tableSectionRef.current?.scrollIntoView?.({
      block: 'start',
      behavior: reduced ? 'instant' : 'smooth',
    });
    artifactHeadingRef.current?.focus({ preventScroll: true });
  }

  function openLetterLightbox(letterId, triggerEl) {
    const letter = LETTERS.find((item) => item.id === letterId) || activeLetter;
    const state = letterStates[letter.id] || { view: 'closed', stageIndex: 0 };
    const allViews = getLetterViews(letter);
    const stageViews = allViews.filter((v) => v.view === 'stage');
    const browseViews = stageViews.length > 0 ? stageViews : allViews;
    const view = getActiveView(letter, state);
    const viewPos = Math.max(0, browseViews.findIndex((item) => item.key === view.key));
    lastLightboxTriggerRef.current = triggerEl || null;
    setZoomIndex(0);
    setLightboxState({ kind: 'letter', letterId: letter.id, viewPos });
  }

  function openBoardLightbox(triggerEl) {
    lastLightboxTriggerRef.current = triggerEl || null;
    setZoomIndex(0);
    setLightboxState({ kind: 'board' });
  }

  function closeLightbox() {
    setLightboxState(null);
    setZoomIndex(0);
  }

  function stepLightboxView(delta) {
    if (!lightboxPayload || lightboxPayload.kind !== 'letter') return;
    const { views, viewPos } = lightboxPayload;
    const nextPos = viewPos + delta;
    if (nextPos < 0 || nextPos >= views.length) return;
    setZoomIndex(0);
    resetLightboxScroll();
    setLightboxState((current) =>
      current && current.kind === 'letter' ? { ...current, viewPos: nextPos } : current
    );
  }

  /* Optional tactile upward pull on emerging note / avocado insert, with full tap & keyboard parity */
  function handlePullPointerDown(event) {
    pullStartYRef.current = event.clientY;
    pullConsumedRef.current = false;
  }

  function handlePullPointerUp(event) {
    if (pullStartYRef.current === null) return;
    const deltaY = pullStartYRef.current - event.clientY;
    pullStartYRef.current = null;
    if (deltaY >= 26) {
      pullConsumedRef.current = true;
      advanceActiveLetter();
    }
  }

  function handlePullClick() {
    if (pullConsumedRef.current) {
      pullConsumedRef.current = false;
      return;
    }
    advanceActiveLetter();
  }

  /* Direct on-object primary interaction descriptor */
  const primaryHotspot = (() => {
    if (activeLetter.id === 'flower') {
      if (isClosed) {
        return {
          className: 'lt-hotspot lt-hotspot-flap',
          ariaLabel: 'Buksan ang takip ng sobre',
          cue: 'Buksan ang sobre',
          onClick: advanceActiveLetter,
          pullable: false,
        };
      }
      if (isBack) {
        return {
          className: 'lt-hotspot lt-hotspot-full',
          ariaLabel: 'Ibalik sa harap ng sobre',
          cue: 'Harap ng sobre',
          onClick: toggleBackView,
          pullable: false,
        };
      }
      if (currentView.stageIndex === 0) {
        return {
          className: 'lt-hotspot lt-hotspot-peek',
          ariaLabel: 'Hilain palabas ang munting avocado',
          cue: 'Hilain ang papel',
          onClick: handlePullClick,
          pullable: true,
        };
      }
      if (currentView.stageIndex === 1) {
        return {
          className: 'lt-hotspot lt-hotspot-insert',
          ariaLabel: 'Buklatin ang buong liham',
          cue: 'Buklatin ang liham',
          onClick: handlePullClick,
          pullable: true,
        };
      }
      return {
        className: 'lt-hotspot lt-hotspot-letter',
        ariaLabel: `Basahin nang malapitan: ${activeLetter.title}`,
        cue: 'Basahin nang malapitan',
        onClick: (event) => openLetterLightbox(activeLetter.id, event.currentTarget),
        pullable: false,
      };
    }

    /* scrapbook */
    if (isClosed) {
      return {
        className: 'lt-hotspot lt-hotspot-cover',
        ariaLabel: 'Buklatin ang unang pahina ng scrapbook',
        cue: 'Buklatin',
        onClick: advanceActiveLetter,
        pullable: false,
      };
    }
    if (currentView.stageIndex === 0) {
      return {
        className: 'lt-hotspot lt-hotspot-right-flap',
        ariaLabel: 'Buksan ang buong scrapbook',
        cue: 'Buksan nang buo',
        onClick: advanceActiveLetter,
        pullable: false,
      };
    }
    return {
      className: 'lt-hotspot lt-hotspot-full',
      ariaLabel: `Basahin nang malapitan: ${activeLetter.title}`,
      cue: 'Basahin nang malapitan',
      onClick: (event) => openLetterLightbox(activeLetter.id, event.currentTarget),
      pullable: false,
    };
  })();

  const artifactShapeClass = `lt-artifact-${activeLetter.id} lt-state-${currentView.key}`;
  const salutation = LETTER_PARAGRAPHS[0] || '';
  const bodyParagraphs = LETTER_PARAGRAPHS.slice(1, -1);
  const closingLine = LETTER_PARAGRAPHS[LETTER_PARAGRAPHS.length - 1] || '';

  return (
    <div className="lt-page" lang="tl">
      <div ref={shellRef} className="lt-shell">
        <header className="lt-nav">
          <Link to={libraryHref('/letters')} className="lt-back-link">
            <span className="lt-back-arrow" aria-hidden="true">
              <BackArrowIcon />
            </span>
            <span className="lt-back-text">
              <strong>BALIK SA LIHAM</strong>
              <span>LIBRARY NI CHICO</span>
            </span>
          </Link>

          <span className="lt-nav-time" aria-label="11:11 PM">
            11:11 PM <EnvelopeMark />
          </span>
        </header>

        <main>
          {/* QUIET INTIMATE INTRO */}
          <section className="lt-intro" aria-labelledby="lt-hero-title">
            <p className="lt-eyebrow">11:11 PM · SULAT-KAMAY</p>
            <h1 id="lt-hero-title" className="lt-title">
              The Letters <em>I Never Put Away.</em>
            </h1>
            <p className="lt-lede">
              Dalawang sulat-kamay na hindi ko itinago sa kahon — hawakan, buklatin nang
              dahan-dahan, at idikit kapag handa ka na.
            </p>
          </section>

          {/* SECTION 1: SINGLE-ARTIFACT TACTILE PAPER TABLE */}
          <section
            ref={tableSectionRef}
            id="lt-table"
            className="lt-table-section"
            aria-labelledby="lt-active-letter-title"
          >
            {/* QUIET TWO-LETTER SWITCHER */}
            <nav className="lt-switcher" aria-label="Pumili ng liham">
              {LETTERS.map((letter) => {
                const selected = letter.id === activeLetter.id;
                const pinned = pinnedIds.includes(letter.id);
                return (
                  <button
                    key={letter.id}
                    type="button"
                    className={`lt-switch-tab${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => selectLetter(letter.id)}
                  >
                    <span className="lt-switch-title">{letter.title}</span>
                    {pinned && (
                      <span className="lt-switch-pin-dot" aria-label="Nakadikit" title="Nakadikit" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* LINEN SURFACE HOLDING ONE CONTINUOUS PHYSICAL ARTIFACT */}
            <article className="lt-linen-stage" aria-labelledby="lt-active-letter-title">
              <div className="lt-stage-header">
                <h2
                  id="lt-active-letter-title"
                  ref={artifactHeadingRef}
                  tabIndex={-1}
                  className="lt-artifact-title"
                >
                  {activeLetter.title}
                </h2>
                <span className="lt-stage-whisper">{currentView.label}</span>
              </div>

              <div className={`lt-artifact-canvas ${artifactShapeClass}`}>
                <div className="lt-artifact-shadow-wrap">
                  <div
                    className={`lt-artifact-paper lt-cutout-${activeLetter.id}-${currentView.key}`}
                    style={cropGeometry.frameStyle}
                  >
                    <div
                      key={`${activeLetter.id}-${currentView.key}`}
                      className={`lt-artifact-media lt-motion-${motionTone}`}
                    >
                      <img
                        src={resolveLetterMedia(currentView.src)}
                        alt={currentView.alt}
                        style={cropGeometry.imgStyle}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                      />
                    </div>

                    {/* DIRECT ON-PAPER INTERACTION HOTSPOT */}
                    <button
                      type="button"
                      className={primaryHotspot.className}
                      aria-label={primaryHotspot.ariaLabel}
                      onClick={primaryHotspot.onClick}
                      onPointerDown={primaryHotspot.pullable ? handlePullPointerDown : undefined}
                      onPointerUp={primaryHotspot.pullable ? handlePullPointerUp : undefined}
                      onPointerCancel={
                        primaryHotspot.pullable
                          ? () => {
                              pullStartYRef.current = null;
                            }
                          : undefined
                      }
                    >
                      <span className="lt-hotspot-cue" aria-hidden="true">
                        {primaryHotspot.cue}
                      </span>
                    </button>

                    {/* ON-OBJECT TUCK-BACK EDGE ON FULLY EXTENDED FLOWER LETTER */}
                    {activeLetter.id === 'flower' && isFinalStage && (
                      <button
                        type="button"
                        className="lt-hotspot lt-hotspot-pocket-tuck"
                        aria-label="Itiklop pabalik sa munting avocado"
                        onClick={foldBackOneStep}
                      >
                        <span className="lt-hotspot-cue lt-hotspot-cue-subtle" aria-hidden="true">
                          Itiklop pabalik
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* ONE CONTEXTUAL PROMPT */}
              <p className="lt-context-prompt" role="status" aria-live="polite">
                {currentView.prompt}
              </p>

              {/* QUIET UTILITY ACTIONS (CLOSE, BACK FOR LETTER 1 ONLY, READ CLOSER, PIN) */}
              <div className="lt-utility-bar">
                {!isClosed && (
                  <button
                    type="button"
                    className="lt-utility-btn"
                    onClick={closeActiveLetter}
                  >
                    Isara
                  </button>
                )}

                {activeLetter.back && (
                  <button
                    type="button"
                    className={`lt-utility-btn${isBack ? ' is-active' : ''}`}
                    aria-pressed={isBack}
                    onClick={toggleBackView}
                  >
                    <FlipIcon />
                    {isBack ? 'Harap' : 'Likod'}
                  </button>
                )}

                <button
                  type="button"
                  className="lt-utility-btn"
                  onClick={(event) => openLetterLightbox(activeLetter.id, event.currentTarget)}
                >
                  <ZoomIcon />
                  Basahin nang malapitan
                </button>

                <button
                  type="button"
                  className={`lt-utility-btn lt-utility-pin${isActivePinned ? ' is-pinned' : ''}`}
                  aria-pressed={isActivePinned}
                  onClick={() => togglePinLetter(activeLetter.id)}
                >
                  <PushpinIcon pinned={isActivePinned} />
                  {isActivePinned ? 'Nakadikit' : 'Idikit'}
                </button>
              </div>

              {/* SUBTLE PIN COUNT / STORAGE NOTICE — NO CORK TEXTURE OR EMPTY BOARD */}
              {(pinnedIds.length > 0 || storageWarning) && (
                <div className="lt-quiet-status" role="status" aria-live="polite">
                  {pinnedIds.length === 1 && (
                    <span>1 sa {LETTERS.length} liham ang nakadikit — idikit ang isa pa.</span>
                  )}
                  {bothPinned && (
                    <span>Parehong liham ay nakadikit na sa ulunan ng higaan.</span>
                  )}
                  {storageWarning && <span className="is-warning">{storageWarning}</span>}
                </div>
              )}
            </article>
          </section>

          {/* SECTION 2: CORKBOARD AT HEAD OF BED — COMPLETELY ABSENT UNTIL BOTH LETTERS ARE PINNED */}
          {bothPinned && (
            <section
              ref={boardSectionRef}
              id="lt-corkboard"
              className="lt-board-section lt-board-reveal"
              aria-labelledby="lt-board-heading"
            >
              <div className="lt-board-head">
                <p className="lt-eyebrow">ULUNAN NG HIGAAN · 11:11 PM</p>
                <h2 id="lt-board-heading" className="lt-board-title">
                  Ang corkboard sa <em>ulunan ng higaan ko.</em>
                </h2>
                <p className="lt-board-sub">
                  Pareho nang nakadikit — sa tuwing gising o pahinga, isang tingala lang at nariyan
                  agad ang mga sulat-kamay mo.
                </p>
              </div>

              <div className="lt-cork-frame">
                <div className="lt-cork-surface">
                  <figure className="lt-board-photo-card">
                    <span className="lt-tape lt-tape-left" aria-hidden="true" />
                    <span className="lt-tape lt-tape-right" aria-hidden="true" />

                    <button
                      type="button"
                      className="lt-board-photo-btn"
                      onClick={(event) => openBoardLightbox(event.currentTarget)}
                      aria-label="Palakihin ang aktwal na litrato ng corkboard sa ulunan ng higaan"
                    >
                      <img
                        src={resolveLetterMedia(BOARD_PHOTO)}
                        alt="Aktwal na litrato ng corkboard sa ulunan ng higaan ni Chico kung saan nakadikit ang dalawang sulat-kamay mula kay Chica."
                        decoding="async"
                      />
                      <span className="lt-photo-pill" aria-hidden="true">
                        <ZoomIcon />
                        Tingnan nang malapitan
                      </span>
                    </button>

                    <figcaption>
                      <strong>Ang aktwal na corkboard sa ulunan ng higaan ko</strong>
                      <span>
                        Dati nakalagay lang sa mesa, ngayo’y nakadikit na para laging kita.
                      </span>
                    </figcaption>
                  </figure>

                  <div className="lt-pinned-row">
                    {LETTERS.map((letter, idx) => {
                      const state = letterStates[letter.id] || { view: 'closed', stageIndex: 0 };
                      const view = getActiveView(letter, state);
                      const thumbCrop = getCropGeometry(letter.id, view.key);
                      return (
                        <article
                          key={letter.id}
                          className={`lt-pinned-mini${idx % 2 === 1 ? ' lt-pinned-mini-alt' : ''}`}
                        >
                          <span
                            className={`lt-pushpin${idx % 2 === 1 ? ' lt-pushpin-moss' : ''}`}
                            aria-hidden="true"
                          />

                          <button
                            type="button"
                            className="lt-pinned-mini-photo"
                            onClick={(event) => openLetterLightbox(letter.id, event.currentTarget)}
                            aria-label={`Palakihin ang nakadikit na liham: ${letter.title}`}
                          >
                            <span className="lt-mini-crop-box" style={thumbCrop.frameStyle}>
                              <img
                                src={resolveLetterMedia(view.src)}
                                alt={`Nakadikit sa corkboard: ${view.alt}`}
                                style={thumbCrop.imgStyle}
                                decoding="async"
                              />
                            </span>
                          </button>

                          <div className="lt-pinned-mini-info">
                            <h3>{letter.title}</h3>
                            <div className="lt-pinned-mini-actions">
                              <button
                                type="button"
                                className="lt-mini-open-btn"
                                onClick={() => reopenFromBoard(letter.id)}
                              >
                                Buksan ulit
                              </button>
                              <button
                                type="button"
                                className="lt-mini-unpin-btn"
                                aria-pressed={true}
                                onClick={() => togglePinLetter(letter.id, { fromBoard: true })}
                              >
                                Alisin
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SECTION 3: VERBATIM 11:11 PAPER LETTER */}
          <section
            id="lt-letter"
            className="lt-letter-section"
            aria-labelledby="lt-letter-heading"
          >
            <article className="lt-letter-sheet">
              {/* Lace doily border — top */}
              <img src="/stickers/lace-border.svg" alt="" className="lt-stk lt-stk-lace lt-stk-lace--top" aria-hidden="true" draggable="false" />
              {/* Lace doily border — bottom */}
              <img src="/stickers/lace-border.svg" alt="" className="lt-stk lt-stk-lace lt-stk-lace--bottom" aria-hidden="true" draggable="false" />

              {/* Washi tape — top left corner */}
              <img src="/stickers/washi-tape-pink.svg" alt="" className="lt-stk lt-stk-washi lt-stk-washi--tl" aria-hidden="true" draggable="false" />
              {/* Washi tape — top right corner */}
              <img src="/stickers/washi-tape-cream.svg" alt="" className="lt-stk lt-stk-washi lt-stk-washi--tr" aria-hidden="true" draggable="false" />

              {/* Big pink heart sticker — top right */}
              <img src="/stickers/heart-pink.svg" alt="" className="lt-stk lt-stk-heart-big" aria-hidden="true" draggable="false" />

              {/* Butterfly sticker — left side */}
              <img src="/stickers/butterfly.svg" alt="" className="lt-stk lt-stk-butterfly" aria-hidden="true" draggable="false" />

              {/* Printed text strip — typewriter style */}
              <div className="lt-scrap-strip lt-scrap-strip--a" aria-hidden="true">
                11:11 PM · Sulat mula sa Chicooo mo
              </div>

              {/* Handwritten strip header */}
              <header className="lt-letter-header">
                <span className="lt-scrap-strip lt-scrap-strip--handwritten">
                  for you, a thousand times over.
                </span>
              </header>

              {/* Large hand-drawn 11:11 */}
              <span className="lt-letter-time-badge" aria-hidden="true">11:11</span>

              <h2 id="lt-letter-heading" className="lt-letter-salutation">
                {salutation}
              </h2>

              {/* Body panel — dark bordered, the heart of the scrapbook */}
              <div className="lt-letter-body">
                {bodyParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {/* Quote strip */}
              <div className="lt-scrap-strip lt-scrap-strip--b" aria-hidden="true">
                Moon or the stars? —Your eyes
              </div>

              <p className="lt-letter-closing">{closingLine}</p>

              {/* Dictionary cutout */}
              <div className="lt-scrap-cutout" aria-hidden="true">
                <strong>love·able</strong> /ˈlʌv.ə.bəl/ <em>qualities to attract love</em>
              </div>

              <footer className="lt-letter-footer">
                <span className="lt-scrap-strip lt-scrap-strip--c">The Letters I Never Put Away</span>
                <span className="lt-letter-signature">With love, your Chicooo</span>
              </footer>

              {/* "Always." strip */}
              <div className="lt-scrap-strip lt-scrap-strip--always" aria-hidden="true">"Always."</div>

              {/* Scattered stickers — bottom area */}
              <img src="/stickers/wax-seal.svg" alt="" className="lt-stk lt-stk-seal" aria-hidden="true" draggable="false" />
              <img src="/stickers/flower-pressed.svg" alt="" className="lt-stk lt-stk-flower" aria-hidden="true" draggable="false" />
              <img src="/stickers/heart-red.svg" alt="" className="lt-stk lt-stk-heart-sm" aria-hidden="true" draggable="false" />
              <img src="/stickers/heart-small.svg" alt="" className="lt-stk lt-stk-heart-xs" aria-hidden="true" draggable="false" />
              <img src="/stickers/star-sparkle.svg" alt="" className="lt-stk lt-stk-star" aria-hidden="true" draggable="false" />
              <img src="/stickers/flower-small.svg" alt="" className="lt-stk lt-stk-flower-sm" aria-hidden="true" draggable="false" />

              {/* Washi tape — bottom, taping the letter closed */}
              <img src="/stickers/washi-tape-pink.svg" alt="" className="lt-stk lt-stk-washi lt-stk-washi--bl" aria-hidden="true" draggable="false" />
            </article>
          </section>

          {/* SECTION 4: QUIET 11:11 & FUTURE MEMORY-WALL CLOSING */}
          <section className="lt-memory-wall" aria-labelledby="lt-wall-heading">
            <div className="lt-wall-clock" aria-hidden="true">
              <span>11</span>
              <span className="lt-wall-colon">:</span>
              <span>11</span>
            </div>

            <p className="lt-eyebrow">BALANG ARAW · MEMORY WALL SA TAHANAN NATIN</p>
            <h2 id="lt-wall-heading" className="lt-wall-title">
              Hanggang sa manilaw ang papel at kumupas ang tinta — buhay na buhay pa rin ang
              pagmamahal na nakasulat diyan.
            </h2>
            <p className="lt-wall-copy">
              Kasama ang mga sulat-kamay mo, ang mga litrato natin, at maliliit na bagay na may
              kwento tungkol sa ating dalawa.
            </p>
          </section>
        </main>

        <footer className="lt-footer">
          <Link to={libraryHref('/letters')} className="lt-footer-back">
            ← BALIK SA LIHAM
          </Link>
          <span className="lt-footer-center">11:11 PM · THE LETTERS I NEVER PUT AWAY</span>
          <span className="lt-footer-sign">SA ULUNAN NG HIGAAN · HANGGANG SA TAHANAN NATIN</span>
        </footer>
      </div>

      {/* ORIGINAL-PHOTO ZOOMABLE READING LIGHTBOX */}
      {lightboxPayload && (
        <div
          className="lt-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lt-lightbox-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div ref={lightboxDialogRef} className="lt-lightbox-dialog">
            <div className="lt-lightbox-bar">
              <span className="lt-lightbox-kicker">{lightboxPayload.kicker}</span>

              <button
                ref={lightboxCloseRef}
                type="button"
                className="lt-lightbox-close"
                onClick={closeLightbox}
              >
                Isara (Esc)
              </button>
            </div>

            <div className="lt-lightbox-zoombar">
              <span className="lt-zoom-hint">
                {zoomScale > 1
                  ? 'I-scroll o hilahin ang larawan para basahin ang bawat detalye'
                  : 'Ilapit para mabasa nang malinaw ang sulat-kamay'}
              </span>
              <div className="lt-zoom-controls" role="group" aria-label="Laki ng larawan">
                <button
                  type="button"
                  className="lt-zoom-btn"
                  disabled={zoomIndex === 0}
                  onClick={() => {
                    setZoomIndex((current) => Math.max(0, current - 1));
                    if (zoomIndex <= 1) resetLightboxScroll();
                  }}
                  aria-label="Ilayo ang larawan"
                >
                  −
                </button>
                <span className="lt-zoom-readout" aria-live="polite">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  type="button"
                  className="lt-zoom-btn"
                  disabled={zoomIndex === ZOOM_STEPS.length - 1}
                  onClick={() =>
                    setZoomIndex((current) => Math.min(ZOOM_STEPS.length - 1, current + 1))
                  }
                  aria-label="Ilapit ang larawan"
                >
                  +
                </button>
                {zoomIndex > 0 && (
                  <button
                    type="button"
                    className="lt-zoom-reset"
                    onClick={() => {
                      setZoomIndex(0);
                      resetLightboxScroll();
                    }}
                  >
                    Sakto
                  </button>
                )}
              </div>
            </div>

            <div
              ref={lightboxViewportRef}
              className={`lt-lightbox-viewport${zoomScale > 1 ? ' is-zoomed' : ''}`}
              onWheel={handleViewportWheel}
              onPointerDown={handleViewportPointerDown}
              onPointerMove={handleViewportPointerMove}
              onPointerUp={handleViewportPointerUp}
              onPointerCancel={handleViewportPointerUp}
              onTouchStart={handleViewportTouchStart}
              onTouchMove={handleViewportTouchMove}
              style={zoomScale > 1 ? { cursor: 'grab' } : undefined}
            >
              <img
                src={resolveLetterMedia(lightboxPayload.src)}
                alt={lightboxPayload.alt}
                className="lt-lightbox-img"
                style={zoomScale > 1 ? { width: `${zoomScale * 100}%` } : undefined}
              />
            </div>

            <div className="lt-lightbox-caption">
              <h3 id="lt-lightbox-title">{lightboxPayload.title}</h3>
              <p>{lightboxPayload.caption}</p>
            </div>

            {lightboxPayload.kind === 'letter' && (
              <div className="lt-lightbox-nav">
                <button
                  type="button"
                  disabled={lightboxPayload.viewPos <= 0}
                  onClick={() => stepLightboxView(-1)}
                >
                  ← Naunang larawan
                </button>
                <span aria-live="polite">
                  {lightboxPayload.viewPos + 1} / {lightboxPayload.views.length}
                </span>
                <button
                  type="button"
                  disabled={lightboxPayload.viewPos >= lightboxPayload.views.length - 1}
                  onClick={() => stepLightboxView(1)}
                >
                  Susunod na larawan →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

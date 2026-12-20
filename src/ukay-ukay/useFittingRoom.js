import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOTTOM_BY_ID,
  DEFAULT_SELECTION,
  FOOTWEAR_BY_ID,
  PALETTE_BY_ID,
  SURPRISE_LOOKS,
  TOP_BY_ID,
  WARDROBE_STORAGE_KEY,
  describeOutfit,
  resolveSelection,
} from './wardrobeData.js';
import { KEEPSAKE_FILENAME, renderKeepsakeBlob, triggerBlobDownload } from './keepsakeExport.js';

function sanitizeSelection(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SELECTION };
  const top = typeof raw.top === 'string' && TOP_BY_ID[raw.top] ? raw.top : null;
  const bottom =
    typeof raw.bottom === 'string' && BOTTOM_BY_ID[raw.bottom]
      ? raw.bottom
      : DEFAULT_SELECTION.bottom;
  const finalTouch =
    raw.finalTouch === null
      ? null
      : typeof raw.finalTouch === 'string' && FOOTWEAR_BY_ID[raw.finalTouch]
        ? raw.finalTouch
        : DEFAULT_SELECTION.finalTouch;
  const palette =
    typeof raw.palette === 'string' && PALETTE_BY_ID[raw.palette] ? raw.palette : null;
  return { top, bottom, finalTouch, palette };
}

function readStoredSelection() {
  try {
    const raw = window.sessionStorage.getItem(WARDROBE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SELECTION };
    return sanitizeSelection(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SELECTION };
  }
}

function isDefaultSelection(selection) {
  return (
    selection.top === DEFAULT_SELECTION.top &&
    selection.bottom === DEFAULT_SELECTION.bottom &&
    selection.finalTouch === DEFAULT_SELECTION.finalTouch &&
    selection.palette === DEFAULT_SELECTION.palette
  );
}

function persistSelection(selection) {
  try {
    if (isDefaultSelection(selection)) {
      window.sessionStorage.removeItem(WARDROBE_STORAGE_KEY);
      return;
    }
    window.sessionStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(selection));
  } catch {
    // Session storage is optional; private browsing or restricted contexts still work.
  }
}

const IDLE_EXPORT = { status: 'idle', url: null, blob: null, error: null };

export function useFittingRoom() {
  const [selection, setSelection] = useState(readStoredSelection);
  const [activeCategory, setActiveCategory] = useState('top');
  const [letterOpen, setLetterOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [exportState, setExportState] = useState(IDLE_EXPORT);
  const [announcement, setAnnouncement] = useState('');

  const surpriseCursorRef = useRef(0);
  const exportUrlRef = useRef(null);
  const renderGenerationRef = useRef(0);

  const revokeExportUrl = useCallback(() => {
    if (exportUrlRef.current && typeof URL?.revokeObjectURL === 'function') {
      URL.revokeObjectURL(exportUrlRef.current);
    }
    exportUrlRef.current = null;
  }, []);

  const invalidateExport = useCallback(() => {
    renderGenerationRef.current += 1;
    revokeExportUrl();
    setExportState(IDLE_EXPORT);
  }, [revokeExportUrl]);

  useEffect(() => {
    persistSelection(selection);
  }, [selection]);

  useEffect(() => {
    return () => {
      revokeExportUrl();
    };
  }, [revokeExportUrl]);

  const updateSelection = useCallback(
    (patch, nextAnnouncement) => {
      invalidateExport();
      setSelection(prev => {
        const next = sanitizeSelection({ ...prev, ...patch });
        if (nextAnnouncement) {
          setAnnouncement(nextAnnouncement(next));
        } else {
          setAnnouncement(`Napiling look: ${describeOutfit(next)}`);
        }
        return next;
      });
    },
    [invalidateExport],
  );

  const selectTop = useCallback(
    id => {
      if (!TOP_BY_ID[id]) return;
      updateSelection({ top: id }, next => `${TOP_BY_ID[id].name} pinili. ${describeOutfit(next)}`);
    },
    [updateSelection],
  );

  const selectBottom = useCallback(
    id => {
      if (!BOTTOM_BY_ID[id]) return;
      updateSelection(
        { bottom: id },
        next => `${BOTTOM_BY_ID[id].name} pinili. ${describeOutfit(next)}`,
      );
    },
    [updateSelection],
  );

  const selectFinalTouch = useCallback(
    id => {
      if (id !== null && !FOOTWEAR_BY_ID[id]) return;
      updateSelection(
        { finalTouch: id },
        next =>
          id === null
            ? `Keep it simple pinili. ${describeOutfit(next)}`
            : `${FOOTWEAR_BY_ID[id].name} pinili. ${describeOutfit(next)}`,
      );
    },
    [updateSelection],
  );

  const selectPalette = useCallback(
    id => {
      if (id !== null && !PALETTE_BY_ID[id]) return;
      updateSelection(
        { palette: id },
        next =>
          id === null
            ? 'Chico lang muna — walang matching palette na pinili.'
            : `Matching palette: ${PALETTE_BY_ID[id].name}. ${describeOutfit(next)}`,
      );
    },
    [updateSelection],
  );

  const surpriseLook = useCallback(() => {
    invalidateExport();
    setSelection(prev => {
      let chosen = SURPRISE_LOOKS[surpriseCursorRef.current % SURPRISE_LOOKS.length];
      if (
        chosen.top === prev.top &&
        chosen.bottom === prev.bottom &&
        chosen.finalTouch === prev.finalTouch &&
        chosen.palette === prev.palette
      ) {
        surpriseCursorRef.current += 1;
        chosen = SURPRISE_LOOKS[surpriseCursorRef.current % SURPRISE_LOOKS.length];
      }
      surpriseCursorRef.current += 1;
      const next = sanitizeSelection(chosen);
      setAnnouncement(`Surprise look napili: ${describeOutfit(next)}`);
      return next;
    });
  }, [invalidateExport]);

  const resetLook = useCallback(() => {
    invalidateExport();
    setSelection({ ...DEFAULT_SELECTION });
    setActiveCategory('top');
    setAnnouncement('Na-reset na ang look. Pwede ka ulit pumili ng top, ASAWAAAA.');
  }, [invalidateExport]);

  const openDirectLetter = useCallback(() => {
    setLetterOpen(true);
    setAnnouncement('Binuksan ang munting sulat sa pocket.');
  }, []);

  const openPocketLetter = useCallback(() => {
    setLetterOpen(true);
    setAnnouncement('Nabuksan ang munting sulat sa pocket.');
  }, []);

  const replayAll = useCallback(() => {
    invalidateExport();
    setSelection({ ...DEFAULT_SELECTION });
    setActiveCategory('top');
    setLetterOpen(false);
    setTagOpen(false);
    try {
      window.sessionStorage.removeItem(WARDROBE_STORAGE_KEY);
    } catch {
      // Ignore restricted storage errors.
    }
    setAnnouncement('Ulit tayo mula sa simula.');
  }, [invalidateExport]);

  const toggleTag = useCallback(() => {
    setTagOpen(prev => !prev);
  }, []);

  const generateKeepsake = useCallback(
    async ({ autoDownload = true } = {}) => {
      const generation = renderGenerationRef.current + 1;
      renderGenerationRef.current = generation;
      revokeExportUrl();
      setExportState({ status: 'rendering', url: null, blob: null, error: null });

      try {
        const blob = await renderKeepsakeBlob(selection);
        if (renderGenerationRef.current !== generation) {
          return { ok: false, stale: true };
        }
        const url =
          typeof URL?.createObjectURL === 'function' ? URL.createObjectURL(blob) : null;
        exportUrlRef.current = url;
        if (autoDownload && url) {
          triggerBlobDownload(url, KEEPSAKE_FILENAME);
        }
        setExportState({ status: 'ready', url, blob, error: null });
        setAnnouncement('Handa na ang Chica’s Choice lookbook card.');
        return { ok: true, blob, url };
      } catch (err) {
        if (renderGenerationRef.current !== generation) {
          return { ok: false, stale: true };
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Hindi muna nagawa ang PNG card. Pwede mo pa ring tingnan ang lookbook at buksan ang sulat.';
        setExportState({ status: 'error', url: null, blob: null, error: message });
        setAnnouncement(message);
        return { ok: false, error: message };
      }
    },
    [revokeExportUrl, selection],
  );

  const resolved = useMemo(() => resolveSelection(selection), [selection]);
  const summaryText = useMemo(() => describeOutfit(selection), [selection]);

  return {
    selection,
    resolved,
    summaryText,
    activeCategory,
    setActiveCategory,
    letterOpen,
    tagOpen,
    exportState,
    announcement,
    selectTop,
    selectBottom,
    selectFinalTouch,
    selectPalette,
    surpriseLook,
    resetLook,
    openDirectLetter,
    openPocketLetter,
    replayAll,
    toggleTag,
    generateKeepsake,
  };
}

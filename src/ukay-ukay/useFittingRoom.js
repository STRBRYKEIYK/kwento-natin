import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOTTOMS,
  BOTTOM_BY_ID,
  CHICA_BOTTOMS,
  CHICA_BOTTOM_BY_ID,
  CHICA_FINAL_TOUCH,
  CHICA_FINAL_TOUCH_BY_ID,
  CHICA_TOPS,
  CHICA_TOP_BY_ID,
  COUPLE_MATCH_FOR_TOP,
  DEFAULT_SELECTION,
  FOOTWEAR,
  FOOTWEAR_BY_ID,
  KEEPSAKE_CAPTIONS,
  KEEPSAKE_THEME_BY_ID,
  PALETTE_BY_ID,
  PALETTE_PRESETS,
  SURPRISE_LOOKS,
  TOPS,
  TOP_BY_ID,
  WARDROBE_STORAGE_KEY,
  WIZARD_STEP_BY_ID,
  describeOutfit,
  filterByPalette,
  isItemInPalette,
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

  const chicaTop =
    typeof raw.chicaTop === 'string' && CHICA_TOP_BY_ID[raw.chicaTop] ? raw.chicaTop : null;
  const chicaBottom =
    typeof raw.chicaBottom === 'string' && CHICA_BOTTOM_BY_ID[raw.chicaBottom]
      ? raw.chicaBottom
      : DEFAULT_SELECTION.chicaBottom;
  const chicaFinalTouch =
    raw.chicaFinalTouch === null
      ? null
      : typeof raw.chicaFinalTouch === 'string' && CHICA_FINAL_TOUCH_BY_ID[raw.chicaFinalTouch]
        ? raw.chicaFinalTouch
        : DEFAULT_SELECTION.chicaFinalTouch;

  return { top, bottom, finalTouch, palette, chicaTop, chicaBottom, chicaFinalTouch };
}

function alignSelectionToPalette(prev, paletteId) {
  const preset = PALETTE_PRESETS[paletteId];
  if (!preset) return { ...prev, palette: null };

  const top =
    prev.top && isItemInPalette(TOP_BY_ID[prev.top], paletteId)
      ? prev.top
      : prev.top
        ? preset.top
        : null;
  const bottom = isItemInPalette(BOTTOM_BY_ID[prev.bottom], paletteId)
    ? prev.bottom
    : preset.bottom;
  const finalTouch =
    prev.finalTouch === null
      ? null
      : isItemInPalette(FOOTWEAR_BY_ID[prev.finalTouch], paletteId)
        ? prev.finalTouch
        : preset.finalTouch;

  const chicaTop =
    prev.chicaTop && isItemInPalette(CHICA_TOP_BY_ID[prev.chicaTop], paletteId)
      ? prev.chicaTop
      : prev.chicaTop
        ? preset.chicaTop
        : null;
  const chicaBottom = isItemInPalette(CHICA_BOTTOM_BY_ID[prev.chicaBottom], paletteId)
    ? prev.chicaBottom
    : preset.chicaBottom;
  const chicaFinalTouch =
    prev.chicaFinalTouch === null
      ? null
      : isItemInPalette(CHICA_FINAL_TOUCH_BY_ID[prev.chicaFinalTouch], paletteId)
        ? prev.chicaFinalTouch
        : preset.chicaFinalTouch;

  return {
    top,
    bottom,
    finalTouch,
    palette: paletteId,
    chicaTop,
    chicaBottom,
    chicaFinalTouch,
  };
}

function isDefaultSelection(selection) {
  return (
    selection.top === DEFAULT_SELECTION.top &&
    selection.bottom === DEFAULT_SELECTION.bottom &&
    selection.finalTouch === DEFAULT_SELECTION.finalTouch &&
    selection.palette === DEFAULT_SELECTION.palette &&
    selection.chicaTop === DEFAULT_SELECTION.chicaTop &&
    selection.chicaBottom === DEFAULT_SELECTION.chicaBottom &&
    selection.chicaFinalTouch === DEFAULT_SELECTION.chicaFinalTouch
  );
}

function readStoredSelection() {
  try {
    const raw = window.sessionStorage.getItem(WARDROBE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SELECTION };
    const parsed = sanitizeSelection(JSON.parse(raw));
    if (parsed.palette) {
      return sanitizeSelection(alignSelectionToPalette(parsed, parsed.palette));
    }
    return parsed;
  } catch {
    return { ...DEFAULT_SELECTION };
  }
}

function readInitialStep(initialSelection) {
  try {
    const hash = (window.location.hash || '').replace(/^#/, '');
    if (!hash || !WIZARD_STEP_BY_ID[hash]) return 'invitation';
    if ((hash === 'reveal' || hash === 'keepsake') && !initialSelection.top) {
      return 'chico';
    }
    return hash;
  } catch {
    return 'invitation';
  }
}

function syncStepHash(stepId) {
  try {
    const targetHash = stepId === 'invitation' ? '' : `#${stepId}`;
    const currentHash = window.location.hash || '';
    if (currentHash === targetHash) return;
    const nextUrl = `${window.location.pathname}${window.location.search}${targetHash}`;
    window.history.pushState({ ukStep: stepId }, '', nextUrl);
  } catch {
    // History API may be restricted in sandboxed contexts; state still updates.
  }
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
  const [step, setStep] = useState(() => readInitialStep(selection));
  const [activeCategory, setActiveCategory] = useState('top');
  const [chicaActiveCategory, setChicaActiveCategory] = useState('top');
  const [showAllClothes, setShowAllClothes] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [keepsakeTheme, setKeepsakeThemeState] = useState('ivory');
  const [keepsakeCaption, setKeepsakeCaptionState] = useState(KEEPSAKE_CAPTIONS[0]);
  const [exportState, setExportState] = useState(IDLE_EXPORT);
  const [announcement, setAnnouncement] = useState('');

  const surpriseCursorRef = useRef(0);
  const chicaSurpriseCursorRef = useRef(0);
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
    const handlePopState = () => {
      try {
        const hash = (window.location.hash || '').replace(/^#/, '');
        if (!hash || !WIZARD_STEP_BY_ID[hash]) {
          setStep('invitation');
          return;
        }
        if ((hash === 'reveal' || hash === 'keepsake') && !selection.top) {
          setStep('chico');
          return;
        }
        setStep(hash);
      } catch {
        // Ignore restricted location access.
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selection.top]);

  useEffect(() => {
    return () => {
      revokeExportUrl();
    };
  }, [revokeExportUrl]);

  const canVisitStep = useCallback(
    targetId => {
      if (!WIZARD_STEP_BY_ID[targetId]) return false;
      if ((targetId === 'reveal' || targetId === 'keepsake') && !selection.top) return false;
      return true;
    },
    [selection.top],
  );

  const goToStep = useCallback(
    (targetId, { pushHistory = true, force = false } = {}) => {
      const meta = WIZARD_STEP_BY_ID[targetId];
      if (!meta) return false;
      if (!force && (targetId === 'reveal' || targetId === 'keepsake') && !selection.top) {
        return false;
      }
      setStep(targetId);
      setAnnouncement(
        meta.number > 0 ? `Step ${meta.number} of 6: ${meta.label}` : 'Ang Ukay-Ukay ni Chico',
      );
      if (pushHistory) syncStepHash(targetId);
      return true;
    },
    [selection.top],
  );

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

  const selectChicaTop = useCallback(
    id => {
      if (!CHICA_TOP_BY_ID[id]) return;
      updateSelection(
        { chicaTop: id },
        next => `${CHICA_TOP_BY_ID[id].name} pinili para kay Chica. ${describeOutfit(next)}`,
      );
    },
    [updateSelection],
  );

  const selectChicaBottom = useCallback(
    id => {
      if (!CHICA_BOTTOM_BY_ID[id]) return;
      updateSelection(
        { chicaBottom: id },
        next => `${CHICA_BOTTOM_BY_ID[id].name} pinili para kay Chica. ${describeOutfit(next)}`,
      );
    },
    [updateSelection],
  );

  const selectChicaFinalTouch = useCallback(
    id => {
      if (id !== null && !CHICA_FINAL_TOUCH_BY_ID[id]) return;
      updateSelection(
        { chicaFinalTouch: id },
        next =>
          id === null
            ? `Keep it simple pinili para kay Chica. ${describeOutfit(next)}`
            : `${CHICA_FINAL_TOUCH_BY_ID[id].name} pinili para kay Chica. ${describeOutfit(next)}`,
      );
    },
    [updateSelection],
  );

  const selectPalette = useCallback(
    id => {
      if (id !== null && !PALETTE_BY_ID[id]) return;
      invalidateExport();
      setShowAllClothes(false);
      setSelection(prev => {
        if (id === null) {
          setAnnouncement('Walang matching palette na pinili.');
          return sanitizeSelection({ ...prev, palette: null });
        }
        const next = sanitizeSelection(alignSelectionToPalette(prev, id));
        setAnnouncement(
          `Aligned sa ${PALETTE_BY_ID[id].name}. ${describeOutfit(next)}`,
        );
        return next;
      });
    },
    [invalidateExport],
  );

  const applyPalettePreset = useCallback(
    paletteId => {
      const preset = PALETTE_PRESETS[paletteId];
      if (!preset) return;
      setShowAllClothes(false);
      updateSelection(
        preset,
        next => `Auto-matched para sa ${PALETTE_BY_ID[paletteId].name}! ${describeOutfit(next)}`,
      );
    },
    [updateSelection],
  );

  const matchChicaToChico = useCallback(() => {
    invalidateExport();
    setSelection(prev => {
      const match =
        prev.palette && PALETTE_PRESETS[prev.palette]
          ? PALETTE_PRESETS[prev.palette]
          : COUPLE_MATCH_FOR_TOP[prev.top || 'navy'] || COUPLE_MATCH_FOR_TOP.navy;
      const next = sanitizeSelection({
        ...prev,
        top: prev.top || match.top || 'navy',
        chicaTop: match.chicaTop,
        chicaBottom: match.chicaBottom,
        chicaFinalTouch: match.chicaFinalTouch,
        palette: prev.palette || match.palette,
      });
      setAnnouncement(`Nag-match kay Chico! ${describeOutfit(next)}`);
      return next;
    });
  }, [invalidateExport]);

  const skipChicaLook = useCallback(() => {
    updateSelection({ chicaTop: null }, () => 'Chico lang muna — walang look ni Chica na pinili.');
  }, [updateSelection]);

  const surpriseLook = useCallback(() => {
    invalidateExport();
    setSelection(prev => {
      if (prev.palette && !showAllClothes) {
        const pTops = filterByPalette(TOPS, prev.palette);
        const pBots = filterByPalette(BOTTOMS, prev.palette);
        const pShoes = filterByPalette(FOOTWEAR, prev.palette);
        const cursor = surpriseCursorRef.current++;
        const next = sanitizeSelection({
          ...prev,
          top: pTops[cursor % pTops.length].id,
          bottom: pBots[cursor % pBots.length].id,
          finalTouch: pShoes[cursor % pShoes.length].id,
        });
        setAnnouncement(`Surprise look sa ${PALETTE_BY_ID[prev.palette].name}: ${describeOutfit(next)}`);
        return next;
      }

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
      const next = sanitizeSelection({
        ...prev,
        top: chosen.top,
        bottom: chosen.bottom,
        finalTouch: chosen.finalTouch,
        palette: chosen.palette,
      });
      setAnnouncement(`Surprise look napili: ${describeOutfit(next)}`);
      return next;
    });
  }, [invalidateExport, showAllClothes]);

  const surpriseChicaLook = useCallback(() => {
    invalidateExport();
    setSelection(prev => {
      if (prev.palette && !showAllClothes) {
        const pTops = filterByPalette(CHICA_TOPS, prev.palette);
        const pBots = filterByPalette(CHICA_BOTTOMS, prev.palette);
        const pFinals = filterByPalette(CHICA_FINAL_TOUCH, prev.palette);
        const cursor = chicaSurpriseCursorRef.current++;
        const next = sanitizeSelection({
          ...prev,
          chicaTop: pTops[cursor % pTops.length].id,
          chicaBottom: pBots[cursor % pBots.length].id,
          chicaFinalTouch: pFinals[cursor % pFinals.length].id,
        });
        setAnnouncement(`Surprise look para kay Chica! ${describeOutfit(next)}`);
        return next;
      }

      let chosen = SURPRISE_LOOKS[chicaSurpriseCursorRef.current % SURPRISE_LOOKS.length];
      if (
        chosen.chicaTop === prev.chicaTop &&
        chosen.chicaBottom === prev.chicaBottom &&
        chosen.chicaFinalTouch === prev.chicaFinalTouch
      ) {
        chicaSurpriseCursorRef.current += 1;
        chosen = SURPRISE_LOOKS[chicaSurpriseCursorRef.current % SURPRISE_LOOKS.length];
      }
      chicaSurpriseCursorRef.current += 1;
      const next = sanitizeSelection({
        ...prev,
        chicaTop: chosen.chicaTop,
        chicaBottom: chosen.chicaBottom,
        chicaFinalTouch: chosen.chicaFinalTouch,
      });
      setAnnouncement(`Surprise look para kay Chica! ${describeOutfit(next)}`);
      return next;
    });
  }, [invalidateExport, showAllClothes]);

  const resetLook = useCallback(() => {
    invalidateExport();
    setSelection({ ...DEFAULT_SELECTION });
    setActiveCategory('top');
    setChicaActiveCategory('top');
    setShowAllClothes(false);
    setAnnouncement('Na-reset na ang look. Pwede ka ulit pumili ng color palette, ASAWAAAA.');
  }, [invalidateExport]);

  const openDirectLetter = useCallback(() => {
    setLetterOpen(true);
    setStep('pocket');
    syncStepHash('pocket');
    setAnnouncement('Binuksan ang munting sulat sa pocket.');
  }, []);

  const openPocketLetter = useCallback(() => {
    setLetterOpen(true);
    setStep('pocket');
    syncStepHash('pocket');
    setAnnouncement('Nabuksan ang munting sulat sa pocket.');
  }, []);

  const setKeepsakeTheme = useCallback(
    id => {
      if (!KEEPSAKE_THEME_BY_ID[id]) return;
      invalidateExport();
      setKeepsakeThemeState(id);
      setAnnouncement(`Lookbook theme: ${KEEPSAKE_THEME_BY_ID[id].name}`);
    },
    [invalidateExport],
  );

  const setKeepsakeCaption = useCallback(
    text => {
      if (typeof text !== 'string' || !text.trim()) return;
      invalidateExport();
      setKeepsakeCaptionState(text);
    },
    [invalidateExport],
  );

  const replayAll = useCallback(() => {
    invalidateExport();
    setSelection({ ...DEFAULT_SELECTION });
    setActiveCategory('top');
    setChicaActiveCategory('top');
    setShowAllClothes(false);
    setLetterOpen(false);
    setTagOpen(false);
    setKeepsakeThemeState('ivory');
    setKeepsakeCaptionState(KEEPSAKE_CAPTIONS[0]);
    setStep('palette');
    syncStepHash('palette');
    try {
      window.sessionStorage.removeItem(WARDROBE_STORAGE_KEY);
    } catch {
      // Ignore restricted storage errors.
    }
    setAnnouncement('Ulit tayo mula sa Step 1: Color palette.');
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
        const blob = await renderKeepsakeBlob(selection, {
          theme: keepsakeTheme,
          caption: keepsakeCaption,
        });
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
    [revokeExportUrl, selection, keepsakeTheme, keepsakeCaption],
  );

  const resolved = useMemo(() => resolveSelection(selection), [selection]);
  const summaryText = useMemo(() => describeOutfit(selection), [selection]);

  return {
    step,
    goToStep,
    canVisitStep,
    selection,
    resolved,
    summaryText,
    activeCategory,
    setActiveCategory,
    chicaActiveCategory,
    setChicaActiveCategory,
    showAllClothes,
    setShowAllClothes,
    letterOpen,
    tagOpen,
    keepsakeTheme,
    setKeepsakeTheme,
    keepsakeCaption,
    setKeepsakeCaption,
    exportState,
    announcement,
    selectTop,
    selectBottom,
    selectFinalTouch,
    selectChicaTop,
    selectChicaBottom,
    selectChicaFinalTouch,
    selectPalette,
    applyPalettePreset,
    matchChicaToChico,
    skipChicaLook,
    surpriseLook,
    surpriseChicaLook,
    resetLook,
    openDirectLetter,
    openPocketLetter,
    replayAll,
    toggleTag,
    generateKeepsake,
  };
}

import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFittingRoom } from './useFittingRoom.js';
import { CHICA_BOTTOM_BY_ID, PALETTE_PRESETS, WARDROBE_STORAGE_KEY } from './wardrobeData.js';
import * as keepsakeExport from './keepsakeExport.js';

describe('useFittingRoom', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/ukay-ukay/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts on invitation step with neutral bottom/footwear and no top or Chica top selected', () => {
    const { result } = renderHook(() => useFittingRoom());
    expect(result.current.step).toBe('invitation');
    expect(result.current.selection).toEqual({
      top: null,
      bottom: 'taupe',
      finalTouch: 'white-sneakers',
      palette: null,
      chicaTop: null,
      chicaBottom: 'chica-skirt-ivory',
      chicaFinalTouch: 'chica-sneakers',
    });
    expect(result.current.resolved.chica.active).toBe(false);
    expect(result.current.letterOpen).toBe(false);
  });

  it('realigns stale off-palette sessionStorage selections on mount', () => {
    window.sessionStorage.setItem(
      WARDROBE_STORAGE_KEY,
      JSON.stringify({
        top: 'navy',
        bottom: 'taupe',
        finalTouch: 'white-sneakers',
        palette: 'olive-stone',
        chicaTop: 'chica-green-white',
        chicaBottom: 'chica-jeans',
        chicaFinalTouch: 'chica-sneakers',
      }),
    );

    const { result } = renderHook(() => useFittingRoom());
    expect(result.current.selection.palette).toBe('olive-stone');
    expect(result.current.resolved.top.palettes).toContain('olive-stone');
    expect(result.current.resolved.bottom.palettes).toContain('olive-stone');
    expect(result.current.resolved.chica.top.palettes).toContain('olive-stone');
    expect(result.current.resolved.chica.isOnePiece).toBe(true);
    expect(result.current.resolved.chica.bottom).toBeNull();
    expect(CHICA_BOTTOM_BY_ID[result.current.selection.chicaBottom].palettes).toContain('olive-stone');
  });

  it('enforces wizard step guards and syncs navigation cleanly', () => {
    const { result } = renderHook(() => useFittingRoom());
    expect(result.current.canVisitStep('palette')).toBe(true);
    expect(result.current.canVisitStep('chico')).toBe(true);
    expect(result.current.canVisitStep('reveal')).toBe(false);
    expect(result.current.canVisitStep('keepsake')).toBe(false);

    act(() => result.current.goToStep('reveal'));
    expect(result.current.step).toBe('invitation');

    act(() => result.current.goToStep('palette'));
    expect(result.current.step).toBe('palette');

    act(() => result.current.selectTop('forest'));
    expect(result.current.canVisitStep('reveal')).toBe(true);
    expect(result.current.canVisitStep('keepsake')).toBe(true);

    act(() => result.current.goToStep('reveal'));
    expect(result.current.step).toBe('reveal');

    act(() => result.current.openDirectLetter());
    expect(result.current.step).toBe('pocket');
    expect(result.current.letterOpen).toBe(true);
  });

  it('applies Step 1 Doomsday Green palette preset across both Chico and Chica', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.applyPalettePreset('doomsday-green'));

    expect(result.current.selection).toMatchObject(PALETTE_PRESETS['doomsday-green']);
    expect(result.current.resolved.top.id).toBe('doomsday-classic-polo');
    expect(result.current.resolved.bottom.id).toBe('ivory');
    expect(result.current.resolved.chica.active).toBe(true);
    expect(result.current.resolved.chica.top.id).toBe('chica-doomsday-classic-polo');
    expect(JSON.parse(window.sessionStorage.getItem(WARDROBE_STORAGE_KEY))).toEqual(
      result.current.selection,
    );
  });

  it('matches each Doomsday Green Chico style to its exact tailored Chica twin', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.selectTop('doomsday-corduroy'));
    act(() => result.current.matchChicaToChico());

    expect(result.current.selection.palette).toBe('doomsday-green');
    expect(result.current.resolved.chica.top.id).toBe('chica-doomsday-corduroy');
  });

  it('persists photoreal choices across category switches and handles Chica one-piece dress', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.selectTop('forest'));
    act(() => result.current.selectBottom('ivory'));
    act(() => result.current.selectFinalTouch(null));
    act(() => result.current.selectChicaTop('chica-dress'));
    act(() => result.current.selectChicaFinalTouch('chica-tote'));

    expect(result.current.resolved.finalTouch).toBeNull();
    expect(result.current.resolved.chica.active).toBe(true);
    expect(result.current.resolved.chica.isOnePiece).toBe(true);
    expect(result.current.resolved.chica.bottom).toBeNull();
    expect(result.current.resolved.chica.finalTouch.id).toBe('chica-tote');
  });

  it('populates Chico top when matchChicaToChico is used from an empty state and supports skipChicaLook', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.selectPalette('doomsday-green'));
    act(() => result.current.matchChicaToChico());

    expect(result.current.selection.top).not.toBeNull();
    expect(result.current.resolved.chica.active).toBe(true);
    expect(result.current.selection.palette).toBe('doomsday-green');
    expect(result.current.canVisitStep('reveal')).toBe(true);

    act(() => result.current.skipChicaLook());
    expect(result.current.resolved.chica.active).toBe(false);
    expect(result.current.selection.palette).toBe('doomsday-green');
  });

  it('realigns selected garments automatically when switching color palettes and keeps Surprise inside palette', () => {
    const { result } = renderHook(() => useFittingRoom());

    act(() => result.current.selectPalette('doomsday-green'));
    expect(result.current.selection.palette).toBe('doomsday-green');
    expect(result.current.selection.bottom).toBe('ivory');
    expect(result.current.selection.top).toBeNull();

    act(() => result.current.selectTop('forest'));
    act(() => result.current.selectChicaTop('chica-green-white'));

    act(() => result.current.selectPalette('coffee-cream'));
    expect(result.current.selection.top).toBe('mocha');
    expect(result.current.selection.chicaTop).toBe('chica-blouse');
    expect(result.current.resolved.finalTouch.palettes).toContain('coffee-cream');

    act(() => result.current.selectPalette('navy-oatmeal'));
    expect(result.current.selection.top).toBe('navy');
    expect(result.current.selection.chicaTop).toBe('chica-navy-knit');

    for (let i = 0; i < 4; i++) {
      act(() => result.current.surpriseLook());
      expect(result.current.selection.palette).toBe('navy-oatmeal');
      expect(result.current.resolved.top.palettes).toContain('navy-oatmeal');
      expect(result.current.resolved.bottom.palettes).toContain('navy-oatmeal');
    }
  });

  it('cycles valid coordinated looks on repeated Surprise me invocations', () => {
    const { result } = renderHook(() => useFittingRoom());
    const seen = new Set();
    for (let i = 0; i < 6; i++) {
      act(() => result.current.surpriseLook());
      seen.add(
        `${result.current.selection.top}:${result.current.selection.bottom}:${result.current.selection.finalTouch}:${result.current.selection.palette}`,
      );
      expect(result.current.resolved.top).not.toBeNull();
      expect(result.current.resolved.bottom).not.toBeNull();
    }
    expect(seen.size).toBe(6);
  });

  it('invalidates cached export whenever Chico OR Chica selection changes', async () => {
    const fakeBlob = new Blob(['png-bytes'], { type: 'image/png' });
    vi.spyOn(keepsakeExport, 'renderKeepsakeBlob').mockResolvedValue(fakeBlob);
    vi.spyOn(keepsakeExport, 'triggerBlobDownload').mockReturnValue(true);
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake-lookbook');

    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.selectTop('cream'));
    await act(async () => {
      await result.current.generateKeepsake({ autoDownload: true });
    });
    expect(result.current.exportState.status).toBe('ready');

    act(() => result.current.selectChicaTop('chica-blouse'));
    expect(result.current.exportState.status).toBe('idle');
    expect(result.current.exportState.url).toBeNull();
    expect(revokeSpy).toHaveBeenCalledWith('blob:fake-lookbook');

    // Theme & caption changes also invalidate cached export cleanly
    await act(async () => {
      await result.current.generateKeepsake({ autoDownload: false });
    });
    expect(result.current.exportState.status).toBe('ready');
    act(() => result.current.setKeepsakeTheme('noir'));
    expect(result.current.keepsakeTheme).toBe('noir');
    expect(result.current.exportState.status).toBe('idle');

    act(() => result.current.setKeepsakeCaption('Wed · Avengers: Doomsday Cinema Date'));
    expect(result.current.keepsakeCaption).toBe('Wed · Avengers: Doomsday Cinema Date');
  });

  it('reports honest error state when PNG rendering fails', async () => {
    vi.spyOn(keepsakeExport, 'renderKeepsakeBlob').mockRejectedValue(
      new Error('Hindi ma-load ang larawan.'),
    );
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.selectTop('olive'));
    await act(async () => {
      await result.current.generateKeepsake({ autoDownload: true });
    });
    expect(result.current.exportState.status).toBe('error');
    expect(result.current.exportState.error).toContain('Hindi ma-load');
  });

  it('resets state cleanly on resetLook and replayAll (returning to palette step)', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.openDirectLetter());
    expect(result.current.letterOpen).toBe(true);
    expect(result.current.step).toBe('pocket');
    expect(result.current.selection.top).toBeNull();

    act(() => result.current.applyPalettePreset('doomsday-green'));
    act(() => result.current.toggleTag());
    expect(result.current.tagOpen).toBe(true);

    act(() => result.current.resetLook());
    expect(result.current.selection.top).toBeNull();
    expect(result.current.selection.chicaTop).toBeNull();
    expect(result.current.selection.palette).toBeNull();
    expect(result.current.letterOpen).toBe(true);

    act(() => result.current.replayAll());
    expect(result.current.letterOpen).toBe(false);
    expect(result.current.tagOpen).toBe(false);
    expect(result.current.step).toBe('palette');
    expect(window.sessionStorage.getItem(WARDROBE_STORAGE_KEY)).toBeNull();
  });
});

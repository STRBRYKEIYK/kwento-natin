import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFittingRoom } from './useFittingRoom.js';
import { PALETTE_PRESETS, WARDROBE_STORAGE_KEY } from './wardrobeData.js';
import * as keepsakeExport from './keepsakeExport.js';

describe('useFittingRoom', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts with default neutral bottom/footwear and no top or Chica top selected', () => {
    const { result } = renderHook(() => useFittingRoom());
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

  it('applies Step 1 Doomsday Green palette preset across both Chico and Chica', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.applyPalettePreset('doomsday-green'));

    expect(result.current.selection).toMatchObject(PALETTE_PRESETS['doomsday-green']);
    expect(result.current.resolved.top.id).toBe('sage-polo');
    expect(result.current.resolved.bottom.id).toBe('ivory');
    expect(result.current.resolved.chica.active).toBe(true);
    expect(result.current.resolved.chica.top.id).toBe('chica-green-white');
    expect(JSON.parse(window.sessionStorage.getItem(WARDROBE_STORAGE_KEY))).toEqual(
      result.current.selection,
    );
  });

  it('persists choices across category switches and handles Chica one-piece dress', () => {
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

  it('supports matchChicaToChico and skipChicaLook (Chico lang muna)', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.selectTop('forest'));
    act(() => result.current.matchChicaToChico());

    expect(result.current.resolved.chica.active).toBe(true);
    expect(result.current.selection.palette).toBe('doomsday-green');

    act(() => result.current.skipChicaLook());
    expect(result.current.resolved.chica.active).toBe(false);
    expect(result.current.selection.palette).toBe('doomsday-green');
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

  it('resets state cleanly on resetLook and replayAll while keeping direct letter safe', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.openDirectLetter());
    expect(result.current.letterOpen).toBe(true);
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
    expect(window.sessionStorage.getItem(WARDROBE_STORAGE_KEY)).toBeNull();
  });
});

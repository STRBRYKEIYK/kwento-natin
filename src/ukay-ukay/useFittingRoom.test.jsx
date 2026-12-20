import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFittingRoom } from './useFittingRoom.js';
import { WARDROBE_STORAGE_KEY } from './wardrobeData.js';
import * as keepsakeExport from './keepsakeExport.js';

describe('useFittingRoom', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts with default neutral bottom/footwear and no top selected', () => {
    const { result } = renderHook(() => useFittingRoom());
    expect(result.current.selection).toEqual({
      top: null,
      bottom: 'taupe',
      finalTouch: 'white-sneakers',
      palette: null,
    });
    expect(result.current.letterOpen).toBe(false);
    expect(result.current.activeCategory).toBe('top');
  });

  it('persists choices across category switches and supports Keep it simple', () => {
    const { result } = renderHook(() => useFittingRoom());
    act(() => result.current.selectTop('navy'));
    act(() => result.current.setActiveCategory('bottom'));
    act(() => result.current.selectBottom('denim'));
    act(() => result.current.setActiveCategory('finalTouch'));
    act(() => result.current.selectFinalTouch(null));
    act(() => result.current.setActiveCategory('top'));

    expect(result.current.selection).toEqual({
      top: 'navy',
      bottom: 'denim',
      finalTouch: null,
      palette: null,
    });
    expect(result.current.resolved.finalTouch).toBeNull();
    expect(JSON.parse(window.sessionStorage.getItem(WARDROBE_STORAGE_KEY))).toEqual(
      result.current.selection,
    );
  });

  it('cycles valid coordinated looks on repeated Surprise me invocations', () => {
    const { result } = renderHook(() => useFittingRoom());
    const seen = new Set();
    for (let i = 0; i < 4; i++) {
      act(() => result.current.surpriseLook());
      seen.add(
        `${result.current.selection.top}:${result.current.selection.bottom}:${result.current.selection.finalTouch}:${result.current.selection.palette}`,
      );
      expect(result.current.resolved.top).not.toBeNull();
      expect(result.current.resolved.bottom).not.toBeNull();
    }
    expect(seen.size).toBe(4);
  });

  it('invalidates cached export whenever selection changes', async () => {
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

    act(() => result.current.selectTop('mocha'));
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

    act(() => result.current.selectTop('navy'));
    act(() => result.current.selectPalette('navy-oatmeal'));
    act(() => result.current.toggleTag());
    expect(result.current.tagOpen).toBe(true);

    act(() => result.current.resetLook());
    expect(result.current.selection.top).toBeNull();
    expect(result.current.selection.palette).toBeNull();
    expect(result.current.letterOpen).toBe(true);

    act(() => result.current.replayAll());
    expect(result.current.letterOpen).toBe(false);
    expect(result.current.tagOpen).toBe(false);
    expect(window.sessionStorage.getItem(WARDROBE_STORAGE_KEY)).toBeNull();
  });
});

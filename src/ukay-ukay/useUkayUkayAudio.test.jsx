import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useUkayUkayAudio } from './useUkayUkayAudio.js';

describe('useUkayUkayAudio', () => {
  let mockAudio;

  beforeEach(() => {
    mockAudio = {
      loop: false,
      preload: '',
      volume: 1,
      paused: true,
      onplaying: null,
      onpause: null,
      onerror: null,
      play: vi.fn(async () => {
        mockAudio.paused = false;
        mockAudio.onplaying?.();
      }),
      pause: vi.fn(() => {
        mockAudio.paused = true;
        mockAudio.onpause?.();
      }),
      removeAttribute: vi.fn(),
      load: vi.fn(),
    };
    vi.stubGlobal('Audio', function MockAudio() {
      return mockAudio;
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('attempts immediate autoplay on mount and loops gently', async () => {
    const { result } = renderHook(() => useUkayUkayAudio());
    await waitFor(() => expect(result.current.playing).toBe(true));

    expect(mockAudio.loop).toBe(true);
    expect(mockAudio.volume).toBeCloseTo(0.42);
    expect(mockAudio.play).toHaveBeenCalledTimes(1);
    expect(result.current.needsUnlock).toBe(false);
  });

  it('falls back to first user interaction when cold autoplay is blocked', async () => {
    mockAudio.play.mockRejectedValueOnce(new Error('NotAllowedError'));
    const { result } = renderHook(() => useUkayUkayAudio());

    await waitFor(() => expect(result.current.needsUnlock).toBe(true));
    expect(result.current.playing).toBe(false);

    // First tap anywhere unlocks and starts playback
    act(() => {
      window.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    });
    await waitFor(() => expect(result.current.playing).toBe(true));
    expect(result.current.needsUnlock).toBe(false);
    expect(mockAudio.play).toHaveBeenCalledTimes(2);
  });

  it('respects explicit pause and cleans up on unmount', async () => {
    const { result, unmount } = renderHook(() => useUkayUkayAudio());
    await waitFor(() => expect(result.current.playing).toBe(true));

    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.playing).toBe(false);
    expect(result.current.muted).toBe(true);

    // Subsequent page interactions must NOT override explicit pause
    act(() => {
      window.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    });
    expect(mockAudio.play).toHaveBeenCalledTimes(1);

    // Re-enabling works
    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.playing).toBe(true);

    unmount();
    expect(mockAudio.pause).toHaveBeenCalled();
    expect(mockAudio.removeAttribute).toHaveBeenCalledWith('src');
  });
});

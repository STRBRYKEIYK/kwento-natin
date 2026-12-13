import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAY_ILAW_MUSIC, useMayIlawAudio } from './useMayIlawAudio.js';

describe('May Ilaw recording', () => {
  let tracks;
  beforeEach(() => {
    tracks = [];
    vi.stubGlobal('Audio', class {
      constructor(src) {
        this.src = src;
        this.paused = true;
        this.currentTime = 0;
        this.play = vi.fn(async () => { this.paused = false; this.onplaying?.(); });
        this.pause = vi.fn(() => { this.paused = true; this.onpause?.(); });
        this.removeAttribute = vi.fn();
        this.load = vi.fn();
        tracks.push(this);
      }
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('waits for a gesture, loops the cover, and resumes without restarting', async () => {
    const { result, rerender, unmount } = renderHook(() => useMayIlawAudio());
    expect(tracks).toHaveLength(0);
    await act(async () => { expect(await result.current.start()).toBe(true); });
    const track = tracks[0];
    expect(track.src).toBe(MAY_ILAW_MUSIC.src);
    expect(track.src).toContain('firebasestorage.googleapis.com');
    expect(track.loop).toBe(true);
    expect(track.volume).toBe(0.45);
    expect(result.current.enabled).toBe(true);
    track.currentTime = 42;
    rerender();
    act(() => result.current.stop());
    expect(result.current.enabled).toBe(false);
    expect(track.paused).toBe(true);
    await act(async () => { await result.current.start(); });
    expect(tracks).toHaveLength(1);
    expect(track.currentTime).toBe(42);
    unmount();
    expect(track.paused).toBe(true);
    expect(track.removeAttribute).toHaveBeenCalledWith('src');
  });

  it('allows retry after a rejected play and reflects media errors', async () => {
    const { result } = renderHook(() => useMayIlawAudio());
    await act(async () => { await result.current.start(); });
    act(() => result.current.stop());
    tracks[0].play.mockRejectedValueOnce(new Error('Playback blocked'));
    await act(async () => { expect(await result.current.start()).toBe(false); });
    expect(result.current.enabled).toBe(false);
    await act(async () => { await result.current.start(); });
    expect(result.current.enabled).toBe(true);
    act(() => tracks[0].onerror());
    expect(result.current.enabled).toBe(false);
  });

  it('keeps a pending play from re-enabling sound after stop', async () => {
    const { result } = renderHook(() => useMayIlawAudio());
    await act(async () => { await result.current.start(); });
    act(() => result.current.stop());
    let finish;
    tracks[0].play.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    let pending;
    act(() => { pending = result.current.start(); });
    act(() => result.current.stop());
    await act(async () => { finish(); await pending; });
    expect(result.current.enabled).toBe(false);
    expect(tracks[0].paused).toBe(true);
  });
});

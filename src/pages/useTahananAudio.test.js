import { act, renderHook } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { currentAudio, audioInstances } from '../letter/test/setup.js';
import { useTahananAudio } from './useTahananAudio.js';

describe('Tahanan record player', () => {
  it('uses one silent player and never autoplays when selecting a track', () => {
    const { result } = renderHook(useTahananAudio);
    const audio = currentAudio();
    expect(audioInstances).toHaveLength(1);
    expect(audio.preload).toBe('none');
    expect(audio.playCalls).toBe(0);
    act(() => result.current.selectTrack('paru-paro'));
    expect(result.current.selectedTrack.id).toBe('paru-paro');
    expect(result.current.playing).toBe(false);
    expect(audio.playCalls).toBe(0);
    expect(audioInstances).toHaveLength(1);
  });

  it('plays only on request, clamps seeking, pauses and stops on navigation', async () => {
    const { result, unmount } = renderHook(useTahananAudio);
    const audio = currentAudio();
    await act(async () => result.current.togglePlayback());
    expect(result.current.playing).toBe(true);
    act(() => audio.emit('loadedmetadata'));
    expect(result.current.duration).toBe(180);
    act(() => result.current.seek(999));
    expect(audio.currentTime).toBe(180);
    act(() => result.current.seek(-5));
    expect(audio.currentTime).toBe(0);
    act(() => result.current.togglePlayback());
    expect(result.current.playing).toBe(false);
    await act(async () => result.current.togglePlayback());
    unmount();
    expect(audio.paused).toBe(true);
    expect(audio.src).toBe('');
  });

  it('shows load failures and retries without starting playback automatically', async () => {
    const { result } = renderHook(useTahananAudio);
    const audio = currentAudio();
    audio.failNext = new Error('Offline');
    await act(async () => result.current.togglePlayback());
    expect(result.current.status).toBe('error');
    expect(result.current.error).toMatch(/Hindi ma-play/);
    act(() => result.current.retry());
    expect(result.current.error).toBe('');
    expect(result.current.playing).toBe(false);
    expect(audio.playCalls).toBe(1);
    await act(async () => result.current.togglePlayback());
    expect(result.current.playing).toBe(true);
    act(() => audio.emit('error'));
    expect(result.current.status).toBe('error');
    expect(audio.paused).toBe(true);
  });

  it('ignores stale play completion after track changes and unmounting', async () => {
    const { result, unmount } = renderHook(useTahananAudio);
    const audio = currentAudio();
    let finish;
    audio.pendingNext = new Promise(resolve => { finish = resolve; });
    act(() => result.current.togglePlayback());
    expect(result.current.status).toBe('loading');
    act(() => result.current.selectTrack('tenerife-sea'));
    await act(async () => finish());
    expect(result.current.selectedTrack.id).toBe('tenerife-sea');
    expect(result.current.playing).toBe(false);
    expect(audio.paused).toBe(true);
    audio.pendingNext = new Promise(resolve => { finish = resolve; });
    act(() => result.current.togglePlayback());
    unmount();
    await act(async () => finish());
    expect(audio.paused).toBe(true);
  });
});

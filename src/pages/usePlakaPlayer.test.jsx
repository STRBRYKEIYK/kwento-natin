import React, { StrictMode } from 'react';
import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePlakaPlayer } from './usePlakaPlayer.js';

let player;
let audio;
let paused;
let ended;
let playMock;
let pauseMock;
let loadMock;
function Harness({ source = '/test-only-recording.mp3' }) {
  player = usePlakaPlayer({ audioSrc: source });
  return <audio ref={player.audioRef} src={source || undefined} />;
}
function emit(event) { act(() => audio.dispatchEvent(new Event(event))); }
function setup(source) {
  const view = render(<StrictMode><Harness source={source} /></StrictMode>);
  audio = view.container.querySelector('audio');
  Object.defineProperties(audio, {
    duration: { configurable: true, value: 180 },
    paused: { configurable: true, get: () => paused },
    ended: { configurable: true, get: () => ended },
  });
  return view;
}
function mount() {
  act(() => player.onSceneReady());
  act(() => player.openSleeve());
  act(() => player.mountRecord());
}
beforeEach(() => {
  sessionStorage.clear();
  paused = true;
  ended = false;
  playMock = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function () {
    paused = false;
    this.dispatchEvent(new Event('play'));
    this.dispatchEvent(new Event('playing'));
    return Promise.resolve();
  });
  pauseMock = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function () {
    paused = true;
    this.dispatchEvent(new Event('pause'));
  });
  loadMock = vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
});

describe('Chico Records playback and ritual', () => {
  it('allows a complete silent ritual and fallback with no invented audio', () => {
    const view = setup(null);
    expect(view.container.querySelectorAll('audio')).toHaveLength(1);
    expect(audio).not.toHaveAttribute('src');
    expect(player.phase).toBe('loading');
    act(() => { player.mountRecord(); player.lowerNeedle(); player.togglePlayback(); });
    expect(player.phase).toBe('loading');
    act(() => player.onSceneFallback());
    expect(player.phase).toBe('sealed');
    expect(player.sceneStatus).toBe('fallback');
    act(() => player.openSleeve());
    expect(player.phase).toBe('opened');
    act(() => player.mountRecord());
    act(() => player.lowerNeedle());
    expect(player.phase).toBe('ready');
    expect(player.audioStatus).toBe('pending');
    expect(player.needleDown).toBe(false);
    expect(playMock).not.toHaveBeenCalled();
  });

  it('uses actual media events for play, pause, seeking, completion and replay', async () => {
    const { unmount } = setup();
    emit('loadedmetadata');
    expect(player.duration).toBe(180);
    expect(playMock).not.toHaveBeenCalled();
    mount();
    await act(async () => player.lowerNeedle());
    expect(player.phase).toBe('playing');
    expect(player.needleDown).toBe(true);
    act(() => player.seek(999));
    expect(audio.currentTime).toBe(180);
    act(() => player.seek(-4));
    expect(player.currentTime).toBe(0);
    audio.currentTime = 64;
    emit('seeking');
    expect(player.currentTime).toBe(64);
    act(() => player.togglePlayback());
    expect(player.phase).toBe('paused');
    expect(player.needleDown).toBe(false);
    await act(async () => player.togglePlayback());
    ended = true;
    paused = true;
    audio.currentTime = 180;
    emit('ended');
    expect(player.phase).toBe('ended');
    expect(player.needleDown).toBe(false);
    await act(async () => player.togglePlayback());
    expect(audio.currentTime).toBe(0);
    expect(player.phase).toBe('playing');
    unmount();
    expect(paused).toBe(true);
    expect(pauseMock).toHaveBeenCalled();
  });

  it('does not infer playback from a resolved play promise', async () => {
    playMock.mockResolvedValue(undefined);
    setup();
    mount();
    await act(async () => player.lowerNeedle());
    expect(player.phase).toBe('ready');
    emit('playing');
    expect(player.phase).toBe('playing');
    emit('pause');
    expect(player.phase).toBe('paused');
  });

  it('recovers from rejected playback and media errors without autoplay on retry', async () => {
    setup();
    mount();
    playMock.mockRejectedValueOnce(new DOMException('Gesture required', 'NotAllowedError'));
    await act(async () => player.lowerNeedle());
    expect(player.phase).toBe('error');
    expect(player.error).toBeTruthy();
    expect(player.needleDown).toBe(false);
    await act(async () => player.togglePlayback());
    expect(player.phase).toBe('playing');
    emit('error');
    expect(player.audioStatus).toBe('error');
    expect(paused).toBe(true);
    const calls = playMock.mock.calls.length;
    act(() => player.retryAudio());
    expect(loadMock).toHaveBeenCalledOnce();
    expect(playMock).toHaveBeenCalledTimes(calls);
    expect(player.phase).toBe('ready');
    expect(player.error).toBeNull();
  });

  it('cancels a pending play on rapid repeat presses and ignores its late rejection', async () => {
    let reject;
    playMock.mockImplementationOnce(() => new Promise((_, no) => { reject = no; }));
    setup();
    mount();
    act(() => { player.lowerNeedle(); player.togglePlayback(); });
    expect(playMock).toHaveBeenCalledOnce();
    expect(player.busy).toBe(false);
    await act(async () => reject(new DOMException('Cancelled', 'AbortError')));
    expect(player.phase).toBe('ready');
    expect(player.error).toBeNull();
  });

  it('stops late playback after navigation and removes event listeners', async () => {
    let resolve;
    playMock.mockImplementationOnce(() => new Promise(yes => { resolve = yes; }));
    const { unmount } = setup();
    mount();
    act(() => player.lowerNeedle());
    unmount();
    paused = false;
    await act(async () => resolve());
    expect(paused).toBe(true);
    const phase = player.phase;
    emit('ended');
    expect(player.phase).toBe(phase);
  });

  it('changes volume without interrupting the song and remembers it for the session', async () => {
    setup();
    mount();
    await act(async () => player.lowerNeedle());
    pauseMock.mockClear();
    act(() => player.setVolume(0.35));
    expect(audio.volume).toBe(0.35);
    expect(sessionStorage.getItem('chico-records-volume')).toBe('0.35');
    expect(pauseMock).not.toHaveBeenCalled();
    expect(player.phase).toBe('playing');
  });
});

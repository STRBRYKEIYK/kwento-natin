import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { reservationCountdown, useReservationStory } from './useReservationStory.js';
import { SHOWTIME } from './content.js';

function Harness() {
  const story = useReservationStory();
  const location = useLocation();
  const navigate = useNavigate();
  return <>
    <h1 ref={story.headingRef} tabIndex={-1}>{story.scene.title}</h1>
    <output data-testid="hash">{location.hash}</output>
    <output data-testid="playing">{String(story.audio.playing)}</output>
    <output>{story.audio.error}</output>
    <output>{story.countdown.label}</output>
    <audio ref={story.audio.audioRef} src={story.audio.src} preload="none"
      onPlay={story.audio.onPlay} onPause={story.audio.onPause}
      onEnded={story.audio.onEnded} onError={story.audio.onError} />
    <button onClick={story.next}>Next</button>
    <button onClick={story.previous}>Previous</button>
    <button onClick={() => navigate(-1)}>Browser Back</button>
    <button onClick={story.replay}>Replay</button>
    <button onClick={story.audio.toggle}>Music</button>
  </>;
}

function mount(hash = '') {
  return render(<MemoryRouter initialEntries={[`/naka-reserve-sayo/${hash}`]}><Harness /></MemoryRouter>);
}

describe('reservation story behavior', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  });
  afterEach(() => { vi.useRealTimers(); });

  it('navigates through URL fragments, focuses headings and respects browser Back', () => {
    mount();
    fireEvent.click(screen.getByText('Next'));
    expect(screen.getByTestId('hash')).toHaveTextContent('#september-10');
    expect(screen.getByRole('heading')).toHaveFocus();
    fireEvent.click(screen.getByText('Next'));
    expect(screen.getByTestId('hash')).toHaveTextContent('#september-25');
    fireEvent.click(screen.getByText('Browser Back'));
    expect(screen.getByTestId('hash')).toHaveTextContent('#september-10');
    fireEvent.click(screen.getByText('Previous'));
    expect(screen.getByTestId('hash')).toHaveTextContent('#intro');
  });

  it('restores a direct scene URL and replay returns to the invitation', () => {
    mount('#letter');
    expect(screen.getByRole('heading')).toHaveTextContent('Hindi lang sa sinehan.');
    fireEvent.click(screen.getByText('Replay'));
    expect(screen.getByTestId('hash')).toHaveTextContent('#intro');
  });

  it('falls back to the introduction for an unknown fragment', () => {
    mount('#unknown');
    expect(screen.getByRole('heading')).toHaveTextContent("Naka-Reserve Sa'yo.");
  });

  it('starts silent and changes music state only from actual media events', async () => {
    const { container } = mount();
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    expect(screen.getByTestId('playing')).toHaveTextContent('false');
    const audio = container.querySelector('audio');
    await act(async () => { fireEvent.click(screen.getByText('Music')); });
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    expect(screen.getByTestId('playing')).toHaveTextContent('false');
    fireEvent.play(audio);
    expect(screen.getByTestId('playing')).toHaveTextContent('true');
    fireEvent.click(screen.getByText('Next'));
    fireEvent.click(screen.getByText('Replay'));
    expect(container.querySelector('audio')).toBe(audio);
    expect(screen.getByTestId('playing')).toHaveTextContent('true');
    fireEvent.pause(audio);
    expect(screen.getByTestId('playing')).toHaveTextContent('false');
  });

  it('keeps the story usable after playback rejection or media failure', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new Error('blocked'));
    const { container, unmount } = mount();
    await act(async () => { fireEvent.click(screen.getByText('Music')); });
    expect(screen.getByText(/Tahimik muna tayo/)).toBeInTheDocument();
    fireEvent.error(container.querySelector('audio'));
    fireEvent.click(screen.getByText('Next'));
    expect(screen.getByTestId('hash')).toHaveTextContent('#september-10');
    unmount();
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });

  it('updates at the exact showtime boundary', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.parse(SHOWTIME) - 1000));
    mount();
    expect(screen.getByText(/ang next date natin/)).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText(/Ang date na pinagplanuhan natin/)).toBeInTheDocument();
  });
});

describe('Manila showtime countdown', () => {
  it('uses an absolute timezone and returns nonnegative units', () => {
    const target = Date.parse('2026-12-23T06:45:00Z');
    expect(Date.parse(SHOWTIME)).toBe(target);
    expect(reservationCountdown(target - 90060000)).toMatchObject({ arrived: false, days: 1, hours: 1, minutes: 1 });
    expect(reservationCountdown(target - 1)).toMatchObject({ arrived: false, minutes: 1 });
    expect(reservationCountdown(target)).toMatchObject({ arrived: true, days: 0, hours: 0, minutes: 0 });
    expect(reservationCountdown(target + 86400000).label).toBe('Ang date na pinagplanuhan natin · December 23 · 2:45 PM');
  });
});

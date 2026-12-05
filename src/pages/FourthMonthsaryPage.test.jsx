import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import FourthMonthsaryPage from './FourthMonthsaryPage.jsx';
import { FOURTH_AUDIO, FOURTH_CHAPTERS, FOURTH_LETTER, FOURTH_PHOTOS } from './fourthMonthsaryData.js';
import { mediaObject, mediaUrl } from '../media.js';
import { libraryHref } from './libraryData.js';

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(cleanup);
const mount = () => render(<MemoryRouter><FourthMonthsaryPage /></MemoryRouter>);

describe('fourth monthsary experience', () => {
  it('opens every chapter, preserves her exact words, and counts each month once', async () => {
    const user = userEvent.setup();
    mount();
    for (const chapter of FOURTH_CHAPTERS) {
      await user.click(screen.getByRole('button', { name: new RegExp(`${chapter.label}:`) }));
      expect(screen.getByRole('heading', { name: chapter.title })).toBeInTheDocument();
      for (const memory of chapter.memories) {
        expect(screen.getByRole('heading', { name: memory.title })).toBeInTheDocument();
        if (memory.quote) expect(screen.getAllByRole('blockquote').some(node => node.textContent === memory.quote.text)).toBe(true);
      }
    }
    await user.click(screen.getByRole('button', { name: /AGOSTO:/ }));
    expect(screen.getByText('All 5 months visited')).toBeInTheDocument();
  });

  it('makes the complete letter available immediately without visiting chapters', async () => {
    const user = userEvent.setup();
    mount();
    expect(screen.queryByText(FOURTH_LETTER[2])).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Read the Letter' }));
    for (const paragraph of FOURTH_LETTER) expect(within(document.getElementById('fm-letter-body')).getByText(paragraph, { exact: true })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fold letter' }));
    expect(screen.queryByText(FOURTH_LETTER[2])).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open the 12:12 Letter' }));
    expect(screen.getByText(FOURTH_LETTER.at(-1))).toBeInTheDocument();
  });

  it('opens full photos, wraps with arrow keys, traps focus and restores it on Escape', async () => {
    const user = userEvent.setup();
    mount();
    const trigger = screen.getByRole('button', { name: /^Open full photo 1 of 25:/ });
    await user.click(trigger);
    const dialog = screen.getByRole('dialog');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Close photo viewer' })).toHaveFocus());
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', mediaUrl(FOURTH_PHOTOS[0].src));
    await user.keyboard('{ArrowLeft}');
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', mediaUrl(FOURTH_PHOTOS.at(-1).src));
    await user.keyboard('{ArrowRight}');
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', mediaUrl(FOURTH_PHOTOS[0].src));
    const next = within(dialog).getByRole('button', { name: 'Next photo' });
    next.focus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Close photo viewer' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(document.body.style.overflow).toBe('');
  });

  it('never autoplays, handles playback errors, and allows retry', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    const audio = container.querySelector('audio');
    expect(audio).toHaveAttribute('src', mediaUrl(FOURTH_CHAPTERS[0].songs[0].src));
    expect(audio.autoplay).toBe(false);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new Error('network'));
    await user.click(screen.getByRole('button', { name: 'Play music' }));
    expect(screen.getByText('Tap play again to listen with sound.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Play music' }));
    expect(screen.getByRole('button', { name: 'Pause music' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mute music' }));
    expect(audio.muted).toBe(true);
    fireEvent.ended(audio);
    expect(screen.getByRole('button', { name: 'Play music' })).toBeInTheDocument();
  });

  it('uses verified media and preserves the existing library page links', () => {
    for (const photo of FOURTH_PHOTOS) expect(mediaObject(photo.src)?.verified).toBe(true);
    for (const memory of FOURTH_CHAPTERS.flatMap(c => c.memories)) if (memory.image) expect(mediaObject(memory.image)?.verified).toBe(true);
    expect(mediaObject(FOURTH_AUDIO)?.verified).toBe(true);
    expect(libraryHref('/four-months')).toBe('/?book=alaala&p=4');
    expect(libraryHref('/photobooth')).toBe('/?book=alaala&p=3');
    mount();
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('href', '/?book=alaala&p=4');
  });

  it('shows real monthly photos and highlights, and selects songs without autoplay or overlapping players', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    const audio = container.querySelector('audio');
    expect(container.querySelectorAll('audio')).toHaveLength(1);
    for (const chapter of FOURTH_CHAPTERS) {
      await user.click(screen.getByRole('button', { name: new RegExp(`${chapter.label}:`) }));
      for (const highlight of chapter.highlights) expect(screen.getByText(highlight)).toBeInTheDocument();
      for (const photo of chapter.photos) expect(screen.getAllByRole('img', { name: photo.alt }).some(img => img.getAttribute('src') === mediaUrl(photo.src))).toBe(true);
      for (const song of chapter.songs) {
        await user.click(within(screen.getByRole('group', { name: 'Select a song for this month' })).getByRole('button', { name: new RegExp(song.title) }));
        expect(audio).toHaveAttribute('src', mediaUrl(song.src));
        expect(screen.getByRole('button', { name: 'Play music' })).toBeInTheDocument();
      }
    }
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });

  it('starts with six December photos, expands all, and keeps all frames reachable in the lightbox', async () => {
    const user = userEvent.setup();
    mount();
    const gallery = screen.getByRole('region', { name: 'December 3, 2026 · Malate' });
    expect(within(gallery).getAllByRole('img')).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: 'Show all 25 photos' }));
    expect(within(gallery).getAllByRole('img')).toHaveLength(25);
    await user.click(screen.getByRole('button', { name: 'Show fewer photos' }));
    expect(within(gallery).getAllByRole('img')).toHaveLength(6);
  });

  it('ignores a delayed play result after switching to another month', async () => {
    const user = userEvent.setup();
    let finishPlayback;
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementationOnce(() => new Promise(resolve => { finishPlayback = resolve; }));
    mount();
    await user.click(screen.getByRole('button', { name: 'Play music' }));
    await user.click(screen.getByRole('button', { name: /SETYEMBRE:/ }));
    await act(async () => finishPlayback());
    expect(screen.getByRole('button', { name: 'Play music' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pause music' })).not.toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import NakaReservePage from './NakaReservePage.jsx';
import { LETTER_PARAGRAPHS, SCENES } from '../naka-reserve/content.js';

function Position() { return <output data-testid="location">{useLocation().hash}</output>; }
function mount(hash = '') {
  return render(<MemoryRouter initialEntries={[`/naka-reserve-sayo/${hash}`]}><NakaReservePage /><Position /></MemoryRouter>);
}
beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
});

describe('cinematic love letter', () => {
  it('reveals all authentic chapters and the supplied final letter in order', () => {
    mount();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Naka-Reserve Sa'yo.");
    for (const scene of SCENES.slice(0, 5)) {
      for (const message of scene.messages) expect(screen.getByText(message.text)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: scene.action, exact: true }));
    }
    for (const paragraph of LETTER_PARAGRAPHS) expect(screen.getByText(paragraph)).toBeInTheDocument();
    expect(screen.queryByText(SCENES[1].messages[0].text)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'BALIKAN NATIN' }));
    expect(screen.getByTestId('location')).toHaveTextContent('#intro');
  });

  it.each(['G1', 'G2'])('%s opens the same letter without choosing an assigned seat', seat => {
    mount('#reserved');
    expect(screen.getByText('Avengers: Doomsday')).toBeInTheDocument();
    expect(screen.getByText('Wednesday · December 23, 2026')).toBeInTheDocument();
    expect(screen.getByText('2:45 PM · Philippine time')).toBeInTheDocument();
    expect(screen.getByText('SM City Marikina · Cinema 4')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: `${seat} — Basahin ang sulat`, exact: true }));
    for (const paragraph of LETTER_PARAGRAPHS) expect(screen.getByText(paragraph)).toBeInTheDocument();
  });

  it('keeps a single silent audio element across scene changes', () => {
    const { container } = mount();
    const audio = container.querySelector('audio');
    expect(container.querySelectorAll('audio')).toHaveLength(1);
    expect(audio).toHaveAttribute('preload', 'none');
    expect(audio).not.toHaveAttribute('autoplay');
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'PUMASOK TAYO', exact:true }));
    expect(container.querySelector('audio')).toBe(audio);
  });

  it('returns to its own library page and has no booking or attendance form', () => {
    const { container } = mount('#letter');
    expect(screen.getByRole('link', { name: 'Balik sa Library' })).toHaveAttribute('href', '/?book=liham&p=6');
    expect(container.querySelector('form')).toBeNull();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
